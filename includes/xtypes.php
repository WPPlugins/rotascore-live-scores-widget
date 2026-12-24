<?php
/**
 * The newer widget types (players, transfers, analysis, card). They have no single
 * id: their options travel as data-* attributes that the loader passes to the
 * widget as written, so this file only validates the shape of each value and
 * drops everything it does not know.
 *
 * @package Rotascore_Live_Scores_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The newer types: their options (name => pattern), the options of which at
 * least one must be set (empty: none), and the height reserved before the
 * widget reports its own.
 *
 * @return array<string,array{options:array<string,string>,needs:string[],height:int}>
 */
function rotascore_lsw_x_types() {
	$id     = '[a-z0-9]{12,22}';
	$one    = '/^' . $id . '$/';
	$season = '/^\d{4}(?:-\d{4})?$/';
	$credit = array(
		'rel'  => '/^(?:nofollow|sponsored|ugc)$/',
		'cite' => '/^1$/',
	);
	return array(
		'players'   => array(
			'options' => rotascore_lsw_players_options(),
			'needs'   => array( 'nat', 'in', 'leagues', 'players' ),
			'height'  => 420,
		),
		'transfers' => array(
			'options' => array_merge(
				array(
					'team'    => $one,
					'league'  => $one,
					'country' => $one,
					'season'  => $season,
					'window'  => '/^(?:summer|winter)$/',
					'kinds'   => '/^(?:free|loan|permanent|return)(?:,(?:free|loan|permanent|return)){0,3}$/',
					'rumours' => '/^1$/',
					'page'    => '/^[1-5]$/',
					'rows'    => '/^(?:5|10|20)$/',
				),
				$credit
			),
			'needs'   => array(),
			'height'  => 480,
		),
		'analysis'  => array(
			'options' => array_merge(
				array(
					'match'   => $one,
					'modules' => '/^(?:score|momentum|xg|shots|stats)(?:,(?:score|momentum|xg|shots|stats)){0,4}$/',
				),
				$credit
			),
			'needs'   => array( 'match' ),
			'height'  => 420,
		),
		'card'      => array(
			'options' => array_merge(
				array(
					'kind'   => '/^(?:match|match-stats|player|compare)$/',
					'entity' => $one,
					'other'  => $one,
					'format' => '/^(?:landscape|square|portrait)$/',
					'league' => $one,
					'season' => $season,
				),
				$credit
			),
			'needs'   => array( 'entity' ),
			'height'  => 320,
		),
	);
}

/**
 * Accessible title of a newer widget type.
 *
 * @param string $type Widget type.
 * @return string
 */
function rotascore_lsw_x_title( $type ) {
	switch ( $type ) {
		case 'transfers':
			return __( 'Rotascore football transfer centre', 'rotascore-live-scores-widget' );
		case 'analysis':
			return __( 'Rotascore live football match analysis', 'rotascore-live-scores-widget' );
		case 'card':
			return __( 'Rotascore football share card', 'rotascore-live-scores-widget' );
		default:
			return __( 'Rotascore football player statistics table', 'rotascore-live-scores-widget' );
	}
}

/**
 * The match id of a bare id or a pasted Rotascore match link ('' otherwise).
 *
 * @param string $value Raw value.
 * @return string
 */
function rotascore_lsw_x_match_id( $value ) {
	$value = trim( (string) $value );
	if ( preg_match( '/^[a-z0-9]{12,22}$/', $value ) ) {
		return $value;
	}
	if ( preg_match( '#^https://(?:www\.)?rotascore\.com/(?:[^?\#]*/)?match/(?:[^/?\#]+/)?([a-z0-9]{12,22})/?(?:[?\#].*)?$#', $value, $found ) ) {
		return $found[1];
	}
	return '';
}

/**
 * Renders the container of a newer widget type.
 *
 * @param string $type Widget type (a key of rotascore_lsw_x_types()).
 * @param array  $atts Raw shortcode or block attributes.
 * @return string HTML (escaped).
 */
function rotascore_lsw_render_x( $type, $atts ) {
	$types = rotascore_lsw_x_types();
	if ( ! isset( $types[ $type ] ) ) {
		return '';
	}
	$atts = (array) $atts;
	// The block keeps the options of these types together.
	if ( isset( $atts['x'] ) && is_array( $atts['x'] ) ) {
		$atts = array_merge( $atts, $atts['x'] );
	}
	if ( 'analysis' === $type && isset( $atts['match'] ) && is_scalar( $atts['match'] ) ) {
		$atts['match'] = rotascore_lsw_x_match_id( $atts['match'] );
	}

	// A match card takes the match link like the match widgets do.
	if ( 'card' === $type && isset( $atts['entity'] ) && is_scalar( $atts['entity'] ) && ( ! isset( $atts['kind'] ) || ! in_array( $atts['kind'], array( 'player', 'compare' ), true ) ) ) {
		$atts['entity'] = rotascore_lsw_x_match_id( $atts['entity'] );
	}

	$options = array();
	foreach ( $types[ $type ]['options'] as $name => $pattern ) {
		$value = isset( $atts[ $name ] ) && is_scalar( $atts[ $name ] ) ? preg_replace( '/\s+/', '', (string) $atts[ $name ] ) : '';
		if ( '' !== $value && preg_match( $pattern, $value ) ) {
			$options[ $name ] = $value;
		}
	}

	// A card is one kind of one entity. A player card also needs its league and
	// season; a comparison card needs those and a second, different player.
	if ( 'card' === $type ) {
		$kind     = isset( $options['kind'] ) ? $options['kind'] : '';
		$seasonal = 'player' === $kind || 'compare' === $kind;
		if ( '' === $kind
			|| ( $seasonal && ( ! isset( $options['league'] ) || ! isset( $options['season'] ) ) )
			|| ( 'compare' === $kind && ( ! isset( $options['other'] ) || ! isset( $options['entity'] ) || $options['other'] === $options['entity'] ) )
		) {
			unset( $options['entity'] );
		}
		if ( 'compare' !== $kind ) {
			unset( $options['other'] );
		}
	}

	$needs = $types[ $type ]['needs'];
	if ( $needs && ! array_intersect( $needs, array_keys( $options ) ) ) {
		if ( current_user_can( 'edit_posts' ) ) {
			if ( 'card' === $type ) {
				return '<p>' . esc_html__( 'Rotascore share card: please set its kind (match, match-stats, player or compare) and entity; a player card also needs league and season, a comparison card also a second, different player (other).', 'rotascore-live-scores-widget' ) . '</p>';
			}
			if ( 'analysis' === $type ) {
				return '<p>' . esc_html__( 'Rotascore match analysis widget: please set a match (match), as its Rotascore link or id.', 'rotascore-live-scores-widget' ) . '</p>';
			}
			return '<p>' . esc_html__( 'Rotascore players widget: please set a nationality (nat), leagues or players. The builder on rotascore.com/widgets writes the shortcode for you.', 'rotascore-live-scores-widget' ) . '</p>';
		}
		return '';
	}

	$lang = isset( $atts['lang'] ) ? (string) $atts['lang'] : 'en';
	if ( ! in_array( $lang, rotascore_lsw_locales(), true ) ) {
		$lang = 'en';
	}
	$theme = isset( $atts['theme'] ) ? (string) $atts['theme'] : 'auto';
	if ( ! in_array( $theme, array( 'auto', 'light', 'dark' ), true ) ) {
		$theme = 'auto';
	}
	$width = isset( $atts['width'] ) ? trim( (string) $atts['width'] ) : '';
	if ( 'full' !== $width && ! preg_match( '/^[1-9][0-9]{1,3}$/', $width ) ) {
		$width = '';
	}
	$height = isset( $atts['height'] ) ? absint( $atts['height'] ) : 0;
	if ( $height < 100 || $height > 5000 ) {
		$height = $types[ $type ]['height'];
	}

	wp_enqueue_script( 'rotascore-lsw-loader' );

	$title      = rotascore_lsw_x_title( $type );
	$attributes = array(
		'class'       => 'rotascore-widget',
		'data-type'   => $type,
		'data-locale' => $lang,
		'data-title'  => $title,
		'data-height' => (string) $height,
	);
	foreach ( $options as $name => $value ) {
		$attributes[ 'data-' . $name ] = $value;
	}
	if ( 'auto' !== $theme ) {
		$attributes['data-theme'] = $theme;
	}
	if ( isset( $atts['logos'] ) && ( false === $atts['logos'] || '0' === (string) $atts['logos'] ) ) {
		$attributes['data-logos'] = '0';
	}
	if ( 'full' === $width ) {
		$attributes['style'] = 'max-width:100%';
	} elseif ( '' !== $width ) {
		$attributes['style'] = 'max-width:' . $width . 'px';
	}

	$html = '';
	foreach ( $attributes as $name => $value ) {
		$html .= sprintf( ' %1$s="%2$s"', $name, esc_attr( $value ) );
	}

	return sprintf(
		'<div%1$s><noscript><a href="%2$s">%3$s</a></noscript></div>%4$s',
		$html,
		esc_url( ROTASCORE_LSW_ORIGIN . '/' . $lang ),
		esc_html( $title ),
		rotascore_lsw_credit_html( $lang )
	);
}

/**
 * Block render callback: the newer types have their own options, the first
 * five go through the same function as before.
 *
 * @param array $attributes Block attributes.
 * @return string
 */
function rotascore_lsw_render_block( $attributes ) {
	$attributes = (array) $attributes;
	$type       = isset( $attributes['type'] ) ? sanitize_key( (string) $attributes['type'] ) : '';
	if ( isset( rotascore_lsw_x_types()[ $type ] ) ) {
		return rotascore_lsw_render_x( $type, $attributes );
	}
	return rotascore_lsw_render( $attributes );
}
