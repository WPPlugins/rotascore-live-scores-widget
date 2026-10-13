<?php
/**
 * Settings > Rotascore Widgets: a shortcode generator with live preview. The page stores
 * nothing; the generator itself is assets/admin.js on top of the shared assets/ui.js.
 *
 * @package Rotascore_Live_Scores_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Adds the page under Settings.
 */
function rotascore_lsw_admin_menu() {
	add_options_page(
		__( 'Rotascore Widgets', 'rotascore-live-scores-widget' ),
		__( 'Rotascore Widgets', 'rotascore-live-scores-widget' ),
		'manage_options',
		'rotascore-live-scores-widget',
		'rotascore_lsw_admin_page'
	);
}
add_action( 'admin_menu', 'rotascore_lsw_admin_menu' );

/**
 * Loads the generator only on its own page.
 *
 * @param string $hook_suffix Current admin page.
 */
function rotascore_lsw_admin_assets( $hook_suffix ) {
	if ( 'settings_page_rotascore-live-scores-widget' !== $hook_suffix ) {
		return;
	}
	wp_enqueue_style( 'rotascore-lsw-ui' );
	wp_enqueue_script(
		'rotascore-lsw-admin',
		ROTASCORE_LSW_URL . 'assets/admin.js',
		array( 'rotascore-lsw-ui' ),
		ROTASCORE_LSW_VERSION,
		true
	);
	wp_set_script_translations( 'rotascore-lsw-admin', 'rotascore-live-scores-widget' );
}
add_action( 'admin_enqueue_scripts', 'rotascore_lsw_admin_assets' );

/**
 * Adds a Settings link to the plugin's row on the Plugins screen.
 *
 * @param string[] $links Existing action links.
 * @return string[]
 */
function rotascore_lsw_action_links( $links ) {
	$url = admin_url( 'options-general.php?page=rotascore-live-scores-widget' );
	array_unshift( $links, '<a href="' . esc_url( $url ) . '">' . esc_html__( 'Shortcode generator', 'rotascore-live-scores-widget' ) . '</a>' );
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( ROTASCORE_LSW_FILE ), 'rotascore_lsw_action_links' );

/**
 * Renders the page shell; the generator mounts into #rotascore-lsw-admin-root.
 */
function rotascore_lsw_admin_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	?>
	<div class="wrap">
		<h1><?php echo esc_html__( 'Rotascore Widgets', 'rotascore-live-scores-widget' ); ?></h1>
		<p>
			<?php echo esc_html__( 'Free football widgets: league standings, fixtures with live scores, and team matches. No account and no API key. Choose a league or team below, check the preview, then copy the shortcode into any post, page or page builder. In the block editor you can also use the "Rotascore" blocks, which have the same options.', 'rotascore-live-scores-widget' ); ?>
		</p>
		<noscript>
			<p><?php echo esc_html__( 'The generator needs JavaScript. Without it you can write the shortcode by hand, see the documentation.', 'rotascore-live-scores-widget' ); ?></p>
		</noscript>
		<div id="rotascore-lsw-admin-root"></div>
		<p class="rotascore-lsw-links">
			<a href="<?php echo esc_url( 'https://wordpress.org/plugins/rotascore-live-scores-widget/#faq' ); ?>" target="_blank" rel="noopener"><?php echo esc_html__( 'Documentation and FAQ', 'rotascore-live-scores-widget' ); ?></a>
			&middot;
			<a href="<?php echo esc_url( ROTASCORE_LSW_ORIGIN . '/en/widgets' ); ?>" target="_blank" rel="noopener"><?php echo esc_html__( 'Rotascore widget builder', 'rotascore-live-scores-widget' ); ?></a>
			&middot;
			<a href="<?php echo esc_url( 'mailto:help@rotascore.com' ); ?>"><?php echo esc_html__( 'Support: help@rotascore.com', 'rotascore-live-scores-widget' ); ?></a>
		</p>
	</div>
	<?php
}
