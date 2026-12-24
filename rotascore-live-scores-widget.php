<?php
/**
 * Plugin Name:       Rotascore Live Scores Widget
 * Plugin URI:        https://www.rotascore.com/en/widgets
 * Description:       Embed free live football scores, standings and fixtures widgets from Rotascore with a block, a shortcode or a widget.
 * Version:           1.7.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            Rotascore
 * Author URI:        https://www.rotascore.com/
 * License:           GPL v2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       rotascore-live-scores-widget
 * Domain Path:       /languages
 *
 * @package Rotascore_Live_Scores_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ROTASCORE_LSW_VERSION', '1.7.0' );
define( 'ROTASCORE_LSW_FILE', __FILE__ );
define( 'ROTASCORE_LSW_DIR', plugin_dir_path( __FILE__ ) );
define( 'ROTASCORE_LSW_URL', plugin_dir_url( __FILE__ ) );
define( 'ROTASCORE_LSW_ORIGIN', 'https://www.rotascore.com' );

require_once ROTASCORE_LSW_DIR . 'includes/render.php';
require_once ROTASCORE_LSW_DIR . 'includes/players.php';
require_once ROTASCORE_LSW_DIR . 'includes/xtypes.php';
require_once ROTASCORE_LSW_DIR . 'includes/admin.php';
require_once ROTASCORE_LSW_DIR . 'includes/credit-notice.php';
require_once ROTASCORE_LSW_DIR . 'includes/widget.php';

/**
 * Registers the shared editor UI (pickers, fields, live preview) that the block and the
 * admin page build on. It carries the strings of both, so it gets its own translations.
 */
function rotascore_lsw_register_ui() {
	$data = array(
		'origin'      => ROTASCORE_LSW_ORIGIN,
		'defaultLang' => rotascore_lsw_locale_from_wp( get_user_locale() ),
		'timezone'    => wp_timezone_string(),
		'dates'       => array(
			'yesterday' => rotascore_lsw_day_date( 'yesterday' ),
			'today'     => rotascore_lsw_day_date( 'today' ),
			'tomorrow'  => rotascore_lsw_day_date( 'tomorrow' ),
		),
	);

	wp_register_script(
		'rotascore-lsw-ui',
		ROTASCORE_LSW_URL . 'assets/ui.js',
		array( 'wp-element', 'wp-components', 'wp-i18n' ),
		ROTASCORE_LSW_VERSION,
		true
	);
	wp_add_inline_script( 'rotascore-lsw-ui', 'window.rotascoreLSW = ' . wp_json_encode( $data ) . ';', 'before' );
	wp_set_script_translations( 'rotascore-lsw-ui', 'rotascore-live-scores-widget' );

	wp_register_style(
		'rotascore-lsw-ui',
		ROTASCORE_LSW_URL . 'assets/ui.css',
		array( 'wp-components' ),
		ROTASCORE_LSW_VERSION
	);
}
add_action( 'init', 'rotascore_lsw_register_ui', 9 );

/**
 * Registers the shortcode and the block. The block is rendered on the server
 * by the same function as the shortcode.
 */
function rotascore_lsw_init() {
	add_shortcode( 'rotascore', 'rotascore_lsw_shortcode' );

	register_block_type(
		ROTASCORE_LSW_DIR . 'block',
		array(
			'render_callback' => 'rotascore_lsw_render_block',
		)
	);
}
add_action( 'init', 'rotascore_lsw_init' );

/**
 * Registers the loader script that builds each widget from its container and
 * adapts it to the page (colors, width, text size, height). It is bundled with
 * the plugin and enqueued only when a widget is actually printed on the page.
 */
function rotascore_lsw_register_assets() {
	wp_register_script(
		'rotascore-lsw-loader',
		ROTASCORE_LSW_URL . 'assets/loader.js',
		array(),
		ROTASCORE_LSW_VERSION,
		true
	);
}
add_action( 'wp_enqueue_scripts', 'rotascore_lsw_register_assets' );
