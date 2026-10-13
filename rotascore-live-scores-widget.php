<?php
/**
 * Plugin Name:       Rotascore Live Scores Widget
 * Plugin URI:        https://www.rotascore.com/en/widgets
 * Description:       Embed free live football scores, standings and fixtures widgets from Rotascore with a shortcode or a Gutenberg block.
 * Version:           1.1.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            Rotascore
 * Author URI:        https://www.rotascore.com/
 * License:           GPL v2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       rotascore-live-scores-widget
 *
 * @package Rotascore_Live_Scores_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ROTASCORE_LSW_VERSION', '1.1.0' );
define( 'ROTASCORE_LSW_DIR', plugin_dir_path( __FILE__ ) );
define( 'ROTASCORE_LSW_URL', plugin_dir_url( __FILE__ ) );
define( 'ROTASCORE_LSW_ORIGIN', 'https://www.rotascore.com' );

require_once ROTASCORE_LSW_DIR . 'includes/render.php';

/**
 * Registers the shortcode and the block. The block is rendered on the server
 * by the same function as the shortcode.
 */
function rotascore_lsw_init() {
	add_shortcode( 'rotascore', 'rotascore_lsw_shortcode' );

	register_block_type(
		ROTASCORE_LSW_DIR . 'block',
		array(
			'render_callback' => 'rotascore_lsw_render',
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
