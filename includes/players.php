<?php
/**
 * The "players" widget: a custom player statistics table (players of a
 * nationality in the leagues you choose, with their season numbers).
 *
 * It has no single id. Its options travel as data-* attributes that the loader
 * passes to the widget as written, so this file only validates their shape.
 *
 * @package Rotascore_Live_Scores_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Options of the players widget and the pattern each value must match.
 * Lists are comma separated Rotascore ids (lowercase letters and digits).
 *
 * @return array<string,string> Shortcode attribute => regular expression.
 */
function rotascore_lsw_players_options() {
	$id   = '[a-z0-9]{12,22}';
	$list = '/^' . $id . '(?:,' . $id . '){0,59}$/';
	return array(
		'nat'     => '/^' . $id . '$/',
		'in'      => '/^' . $id . '$/',
		'leagues' => $list,
		'groups'  => $list,
		'season'  => '/^\d{4}(?:-\d{4})?$/',
		'players' => $list,
		'exclude' => $list,
		'cols'    => '/^(?:team|league|apps|min|goals|assists|rating)(?:,(?:team|league|apps|min|goals|assists|rating)){0,6}$/',
		'sort'    => '/^(?:goals|assists|apps|min|rating|name)$/',
		'dir'     => '/^(?:asc|desc)$/',
		'rows'    => '/^(?:5|10|20|50)$/',
		'played'  => '/^1$/',
		'rel'     => '/^(?:nofollow|sponsored|ugc)$/',
		'cite'    => '/^1$/',
	);
}

/**
 * Renders the players widget container.
 *
 * @param array $atts Raw shortcode attributes.
 * @return string HTML (escaped).
 */
function rotascore_lsw_render_players( $atts ) {
	return rotascore_lsw_render_x( 'players', $atts );
}
