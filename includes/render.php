<?php
/**
 * Rendering and sanitizing of the Rotascore widget container.
 *
 * The container is a plain div; assets/loader.js (bundled with the plugin,
 * WordPress.org does not allow loading remote JavaScript) turns it into the
 * widget iframe from rotascore.com and adapts it to the page.
 *
 * @package Rotascore_Live_Scores_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Widget types, mirroring EMBED_TYPES in the Rotascore embed contract.
 *
 * @return string[]
 */
function rotascore_lsw_types() {
	return array( 'standings', 'scorers', 'matches', 'match', 'team' );
}

/**
 * Title and source sentence per widget language and type, the same words the
 * Rotascore site uses. widget-words.json is generated from the site catalogs
 * (web/src/lib/embed/widget-words.ts); never edit it by hand.
 *
 * @return array<string,array<string,array{title:string,credit:string}>>
 */
function rotascore_lsw_words() {
	static $words = null;
	if ( null === $words ) {
		$words = (array) json_decode( (string) file_get_contents( __DIR__ . '/widget-words.json' ), true );
	}
	return $words;
}

/**
 * Supported widget locales (the Rotascore site locales).
 *
 * @return string[]
 */
function rotascore_lsw_locales() {
	return array_keys( rotascore_lsw_words() );
}

/**
 * Maps a WordPress locale (tr_TR, pt_BR, zh_TW ...) to the closest widget locale.
 * Used only to preselect the language in the editor; unknown locales give "en".
 *
 * @param string $wp_locale WordPress locale.
 * @return string
 */
function rotascore_lsw_locale_from_wp( $wp_locale ) {
	$tag     = strtolower( str_replace( '_', '-', (string) $wp_locale ) );
	$locales = rotascore_lsw_locales();
	foreach ( $locales as $locale ) {
		if ( strtolower( $locale ) === $tag ) {
			return $locale;
		}
	}
	if ( 'pt-pt' === $tag || 'pt-pt-ao90' === $tag ) {
		return 'pt-PT';
	}
	if ( 0 === strpos( $tag, 'zh-' ) ) {
		return preg_match( '/^zh-(tw|hk|mo|hant)/', $tag ) ? 'zh-Hant' : 'zh';
	}
	if ( preg_match( '/^es-(mx|ar|co|cl|pe|ve|uy|gt|cr|ec|pr)/', $tag ) ) {
		return 'es-419';
	}
	if ( 0 === strpos( $tag, 'nn' ) || 0 === strpos( $tag, 'no' ) ) {
		return 'nb';
	}
	$primary = explode( '-', $tag )[0];
	foreach ( $locales as $locale ) {
		if ( strtolower( $locale ) === $primary ) {
			return $locale;
		}
	}
	return 'en';
}

/**
 * Relative days of the fixtures widget.
 *
 * @return string[]
 */
function rotascore_lsw_days() {
	return array( 'today', 'yesterday', 'tomorrow' );
}

/**
 * Calendar date (YYYY-MM-DD) of a relative day in the site's time zone.
 *
 * @param string $day One of rotascore_lsw_days().
 * @return string
 */
function rotascore_lsw_day_date( $day ) {
	$offsets = array(
		'yesterday' => '-1 day',
		'today'     => 'now',
		'tomorrow'  => '+1 day',
	);
	$offset  = isset( $offsets[ $day ] ) ? $offsets[ $day ] : 'now';
	$date    = new DateTimeImmutable( 'now', wp_timezone() );
	return $date->modify( $offset )->format( 'Y-m-d' );
}

/**
 * Space reserved per widget type before the widget reports its real height,
 * so the page does not jump when it loads.
 *
 * @return array<string,int>
 */
function rotascore_lsw_default_heights() {
	return array(
		'standings' => 380,
		'scorers'   => 380,
		'matches'   => 400,
		'match'     => 420,
		'team'      => 360,
	);
}

/**
 * Sanitizes a comma separated id list against the embed contract: valid ids
 * only, no duplicates, at most 10.
 *
 * @param string $value Raw list.
 * @return string[]
 */
function rotascore_lsw_sanitize_ids( $value ) {
	$ids = array();
	foreach ( explode( ',', (string) $value ) as $part ) {
		$part = trim( $part );
		// Same rule as EMBED_ID_PATTERN in the embed contract: /^[A-Za-z0-9_-]{1,64}$/.
		if ( preg_match( '/^[A-Za-z0-9_-]{1,64}$/', $part ) && ! in_array( $part, $ids, true ) ) {
			$ids[] = $part;
		}
		if ( count( $ids ) >= 10 ) {
			break;
		}
	}
	return $ids;
}

/**
 * The match id of what an editor enters: the bare id, or a Rotascore match link
 * (/{locale}/match/{slug}/{id}, any section after the id). Empty when it is neither.
 *
 * @param string $value Raw id or link.
 * @return string
 */
function rotascore_lsw_parse_match_id( $value ) {
	$value = trim( (string) $value );
	if ( preg_match( '/^[A-Za-z0-9_-]{1,64}$/', $value ) ) {
		return $value;
	}
	$path     = (string) wp_parse_url( $value, PHP_URL_PATH );
	$segments = array_values( array_filter( explode( '/', $path ), 'strlen' ) );
	$marker   = array_search( 'match', $segments, true );
	if ( false === $marker || ! isset( $segments[ $marker + 2 ] ) ) {
		return '';
	}
	return preg_match( '/^[A-Za-z0-9_-]{1,64}$/', $segments[ $marker + 2 ] ) ? $segments[ $marker + 2 ] : '';
}

/**
 * Sanitizes raw attributes against the embed contract. Invalid values fall
 * back to safe defaults; a missing or invalid id yields an empty id list
 * (nothing rendered).
 *
 * @param array $atts Raw attributes.
 * @return array Clean attributes.
 */
function rotascore_lsw_sanitize_atts( $atts ) {
	$atts = wp_parse_args(
		(array) $atts,
		array(
			'type'      => 'standings',
			'id'        => '',
			'leagues'   => '',
			'theme'     => 'auto',
			'lang'      => 'en',
			'width'     => '',
			'height'    => '',
			'tz'        => '',
			'date'      => '',
			'controls'  => '1',
			'rows'      => '',
			'highlight' => '',
			'group'     => '',
			'logos'     => '1',
			'live'      => '0',
			'day'       => 'today',
		)
	);

	$type = sanitize_key( (string) $atts['type'] );
	if ( ! in_array( $type, rotascore_lsw_types(), true ) ) {
		$type = 'standings';
	}

	// Matches take a league set; the single id of older shortcodes still works.
	$ids = rotascore_lsw_sanitize_ids( '' !== trim( (string) $atts['leagues'] ) ? $atts['leagues'] : $atts['id'] );
	if ( 'matches' !== $type ) {
		$ids = array_slice( $ids, 0, 1 );
	}
	// A single match is entered as its link or id.
	if ( 'match' === $type ) {
		$match_id = rotascore_lsw_parse_match_id( '' !== trim( (string) $atts['id'] ) ? $atts['id'] : $atts['leagues'] );
		$ids      = '' === $match_id ? array() : array( $match_id );
	}

	// Older shortcodes used theme="light" as the default; the new default follows the host page.
	$theme = (string) $atts['theme'];
	if ( ! in_array( $theme, array( 'auto', 'light', 'dark' ), true ) ) {
		$theme = 'auto';
	}

	$lang = (string) $atts['lang'];
	if ( ! in_array( $lang, rotascore_lsw_locales(), true ) ) {
		$lang = 'en';
	}

	// A pixel maximum width. Empty or "auto" fills the container, "full" says so explicitly.
	$width = trim( (string) $atts['width'] );
	if ( 'full' !== $width && ! preg_match( '/^[1-9][0-9]{1,3}$/', $width ) ) {
		$width = '';
	}

	$heights = rotascore_lsw_default_heights();
	$height  = absint( $atts['height'] );
	if ( $height < 100 || $height > 5000 ) {
		$height = $heights[ $type ];
	}

	// IANA zone names only (e.g. Europe/Istanbul); empty lets the visitor's own zone apply.
	$tz = trim( (string) $atts['tz'] );
	if ( ! preg_match( '#^[A-Za-z0-9_+/-]{1,64}$#', $tz ) ) {
		$tz = '';
	}

	$date = trim( (string) $atts['date'] );
	if ( ! preg_match( '/^\d{4}-\d{2}-\d{2}$/', $date ) ) {
		$date = '';
	}

	// "yesterday"/"tomorrow" stay a marker (data-day): the loader turns it into a date in the
	// visitor's browser when the page runs. A date computed here would be frozen by every full-page
	// cache (hours to days old). An explicit date wins. Today stays unset so the widget keeps
	// following the visitor's own today (and its live polling).
	$day = sanitize_key( (string) $atts['day'] );
	if ( ! in_array( $day, rotascore_lsw_days(), true ) ) {
		$day = 'today';
	}
	// Live-only is off unless explicitly on (block boolean or shortcode "1"), and only the
	// fixtures widget has it. It always shows "now", so it never needs a fixed day.
	$live = ( 'matches' === $type && ( true === $atts['live'] || '1' === (string) $atts['live'] ) ) ? '1' : '0';
	if ( 'matches' !== $type || '' !== $date || '0' !== $live ) {
		$day = 'today';
	} elseif ( 'today' !== $day && '' === $tz && false !== strpos( wp_timezone_string(), '/' ) ) {
		// The day is a calendar day of the site, so the loader reads it in the site's zone too.
		$tz = wp_timezone_string();
	}

	// The block passes real booleans, the shortcode strings.
	$controls = ( false === $atts['controls'] || '0' === (string) $atts['controls'] ) ? '0' : '1';
	$logos    = ( false === $atts['logos'] || '0' === (string) $atts['logos'] ) ? '0' : '1';

	$rows = absint( $atts['rows'] );
	if ( $rows < 1 || $rows > 30 ) {
		$rows = 0;
	}

	$highlight = trim( (string) $atts['highlight'] );
	if ( ! preg_match( '/^[A-Za-z0-9_-]{1,64}$/', $highlight ) ) {
		$highlight = '';
	}

	// The group tab a standings widget opens on (a league with several groups).
	$group = trim( (string) $atts['group'] );
	if ( 'standings' !== $type || ! preg_match( '/^[A-Za-z0-9_-]{1,64}$/', $group ) ) {
		$group = '';
	}

	return compact( 'type', 'ids', 'theme', 'lang', 'width', 'height', 'tz', 'date', 'controls', 'rows', 'highlight', 'group', 'logos', 'live', 'day' );
}

/**
 * Iframe title of a widget type, in the widget's language.
 *
 * @param string $kind Widget type.
 * @param string $lang Widget locale.
 * @return string
 */
function rotascore_lsw_title( $kind, $lang ) {
	$words = rotascore_lsw_words();
	return $words[ $lang ][ $kind ]['title'];
}

/**
 * The visible source line: a sentence in the widget's language that says what
 * is shown, then a link to the Rotascore home of that language. The link text
 * is the brand alone.
 *
 * @param string $kind Widget type.
 * @param string $lang Widget locale.
 * @param string $rel  The publisher's chosen rel ('' for a standard link).
 * @return string HTML (escaped).
 */
function rotascore_lsw_source_line( $kind, $lang, $rel = '' ) {
	$words = rotascore_lsw_words();
	return sprintf(
		'%1$s: <a href="%2$s"%3$s>Rotascore</a>',
		esc_html( $words[ $lang ][ $kind ]['credit'] ),
		esc_url( ROTASCORE_LSW_ORIGIN . '/' . $lang ),
		'' === $rel ? '' : ' rel="' . esc_attr( $rel ) . '"'
	);
}

/**
 * Whether the site owner opted in to the small "Rotascore" link below widgets.
 * Off unless the owner ticks it on Settings > Rotascore Widgets (WordPress.org
 * guideline 10: no front-end credit without explicit opt-in).
 *
 * @return bool
 */
function rotascore_lsw_credit_enabled() {
	return '1' === (string) get_option( 'rotascore_lsw_show_credit', '0' );
}

/**
 * The opt-in credit: the source line in the host page, after the widget. It
 * inherits the theme colors; the plugin only knows ids, so it points at the
 * Rotascore home of the widget language.
 *
 * @param string $kind Widget type.
 * @param string $lang Widget locale.
 * @param string $rel  The publisher's chosen rel ('' for a standard link).
 * @return string HTML (escaped); empty when the owner did not opt in.
 */
function rotascore_lsw_credit_html( $kind, $lang, $rel = '' ) {
	if ( ! rotascore_lsw_credit_enabled() ) {
		return '';
	}
	return '<p class="rotascore-credit" style="margin:4px 0 0;font-size:12px;line-height:1.4;text-align:right">' . rotascore_lsw_source_line( $kind, $lang, $rel ) . '</p>';
}

/**
 * Renders the widget container. Used by the shortcode and the block.
 *
 * @param array $atts Raw attributes.
 * @return string HTML (escaped).
 */
function rotascore_lsw_render( $atts = array() ) {
	$clean = rotascore_lsw_sanitize_atts( $atts );

	if ( empty( $clean['ids'] ) ) {
		if ( current_user_can( 'edit_posts' ) ) {
			return '<p>' . esc_html__( 'Rotascore widget: please choose a league, team or match in the widget settings.', 'rotascore-live-scores-widget' ) . '</p>';
		}
		return '';
	}

	wp_enqueue_script( 'rotascore-lsw-loader' );

	$attributes = array(
		'class'       => 'rotascore-widget',
		'data-type'   => $clean['type'],
		'data-locale' => $clean['lang'],
		'data-title'  => rotascore_lsw_title( $clean['type'], $clean['lang'] ),
		'data-height' => (string) $clean['height'],
	);
	if ( 'matches' === $clean['type'] ) {
		$attributes['data-leagues'] = implode( ',', $clean['ids'] );
	} else {
		$attributes['data-id'] = $clean['ids'][0];
	}
	if ( 'auto' !== $clean['theme'] ) {
		$attributes['data-theme'] = $clean['theme'];
	}
	if ( '' !== $clean['tz'] ) {
		$attributes['data-tz'] = $clean['tz'];
	}
	if ( '' !== $clean['date'] ) {
		$attributes['data-date'] = $clean['date'];
	} elseif ( 'today' !== $clean['day'] ) {
		$attributes['data-day'] = $clean['day'];
	}
	if ( '0' === $clean['controls'] ) {
		$attributes['data-controls'] = '0';
	}
	if ( $clean['rows'] > 0 ) {
		$attributes['data-rows'] = (string) $clean['rows'];
	}
	if ( '' !== $clean['group'] ) {
		$attributes['data-group'] = $clean['group'];
	}
	if ( '' !== $clean['highlight'] ) {
		$attributes['data-highlight'] = $clean['highlight'];
	}
	if ( '0' === $clean['logos'] ) {
		$attributes['data-logos'] = '0';
	}
	if ( '1' === $clean['live'] ) {
		$attributes['data-live'] = '1';
	}
	if ( 'full' === $clean['width'] ) {
		$attributes['style'] = 'max-width:100%';
	} elseif ( '' !== $clean['width'] ) {
		$attributes['style'] = 'max-width:' . $clean['width'] . 'px';
	}

	$html = '';
	foreach ( $attributes as $name => $value ) {
		$html .= sprintf( ' %1$s="%2$s"', $name, esc_attr( $value ) );
	}

	// Without JavaScript the visitor still gets a link to the same content.
	return sprintf(
		'<div%1$s><noscript>%2$s</noscript></div>%3$s',
		$html,
		rotascore_lsw_source_line( $clean['type'], $clean['lang'] ),
		rotascore_lsw_credit_html( $clean['type'], $clean['lang'] )
	);
}

/**
 * Shortcode callback:
 * [rotascore type="standings" id="..." theme="auto" lang="en" width="480" height="600" tz="" controls="1" rows="10" highlight="" group="" logos="1" live="0" day="today"]
 * for fixtures, leagues="id1,id2" instead of id; type="scorers" takes a league id,
 * type="match" a match id or a Rotascore match link.
 *
 * @param array|string $atts Shortcode attributes.
 * @return string
 */
function rotascore_lsw_shortcode( $atts ) {
	// The newer types (players, transfers, analysis) have their own options.
	if ( is_array( $atts ) && isset( $atts['type'] ) && isset( rotascore_lsw_x_types()[ sanitize_key( (string) $atts['type'] ) ] ) ) {
		return rotascore_lsw_render_x( sanitize_key( (string) $atts['type'] ), $atts );
	}
	return rotascore_lsw_render(
		shortcode_atts(
			array(
				'type'      => 'standings',
				'id'        => '',
				'leagues'   => '',
				'theme'     => 'auto',
				'lang'      => 'en',
				'width'     => '',
				'height'    => '',
				'tz'        => '',
				'date'      => '',
				'controls'  => '1',
				'rows'      => '',
				'highlight' => '',
				'group'     => '',
				'logos'     => '1',
				'live'      => '0',
				'day'       => 'today',
			),
			$atts,
			'rotascore'
		)
	);
}
