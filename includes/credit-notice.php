<?php
/**
 * One-time, permanently dismissible admin notice that asks the site owner to turn on the
 * optional "Rotascore" link below widgets. Kept to WordPress.org guideline 11: shown only to
 * administrators, only while the link is off, only on the Dashboard, the Plugins screen and the
 * plugin's own page, only 3 days after the plugin was installed, and never again once dismissed.
 *
 * @package Rotascore_Live_Scores_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ROTASCORE_LSW_NOTICE_DELAY', 3 * DAY_IN_SECONDS );

/**
 * Remembers when the plugin was first seen on this site (option is never overwritten).
 */
function rotascore_lsw_record_install_time() {
	if ( ! get_option( 'rotascore_lsw_installed_at' ) ) {
		add_option( 'rotascore_lsw_installed_at', time(), '', false );
	}
}
register_activation_hook( ROTASCORE_LSW_FILE, 'rotascore_lsw_record_install_time' );

/*
 * Sites that updated without activating the plugin again get their timestamp on the first admin
 * load, so the notice also waits 3 days for them.
 */
add_action( 'admin_init', 'rotascore_lsw_record_install_time' );

/**
 * Whether the notice may be printed on the given screen right now.
 *
 * @param string $screen_id        Current screen id.
 * @param bool   $is_block_editor  Whether the screen is the block editor.
 * @return bool
 */
function rotascore_lsw_credit_notice_visible( $screen_id, $is_block_editor = false ) {
	if ( ! current_user_can( 'manage_options' ) || $is_block_editor ) {
		return false;
	}
	if ( ! in_array( $screen_id, array( 'dashboard', 'plugins', 'settings_page_rotascore-live-scores-widget' ), true ) ) {
		return false;
	}
	if ( rotascore_lsw_credit_enabled() || get_option( 'rotascore_lsw_credit_notice_dismissed' ) ) {
		return false;
	}
	$installed_at = (int) get_option( 'rotascore_lsw_installed_at' );
	return $installed_at > 0 && ( time() - $installed_at ) >= ROTASCORE_LSW_NOTICE_DELAY;
}

/**
 * Prints the notice.
 */
function rotascore_lsw_credit_notice() {
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( ! $screen || ! rotascore_lsw_credit_notice_visible( $screen->id, method_exists( $screen, 'is_block_editor' ) && $screen->is_block_editor() ) ) {
		return;
	}
	wp_enqueue_script(
		'rotascore-lsw-notice',
		ROTASCORE_LSW_URL . 'assets/notice.js',
		array(),
		ROTASCORE_LSW_VERSION,
		true
	);
	?>
	<div class="notice notice-info is-dismissible rotascore-lsw-credit-notice" data-nonce="<?php echo esc_attr( wp_create_nonce( 'rotascore_lsw_credit_notice' ) ); ?>">
		<p>
			<?php echo esc_html__( 'Thanks for using the Rotascore Live Scores Widget! The widgets are free. If you like them, you can show a small "Rotascore" link below each widget. It helps keep the service free, and you can turn it off any time in Settings > Rotascore Widgets.', 'rotascore-live-scores-widget' ); ?>
		</p>
		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="rotascore_lsw_credit_notice" />
			<?php wp_nonce_field( 'rotascore_lsw_credit_notice', '_wpnonce', true ); ?>
			<p>
				<button type="submit" name="rotascore_lsw_choice" value="enable" class="button button-primary"><?php echo esc_html__( 'Show the Rotascore link', 'rotascore-live-scores-widget' ); ?></button>
				<button type="submit" name="rotascore_lsw_choice" value="dismiss" class="button"><?php echo esc_html__( 'No thanks', 'rotascore-live-scores-widget' ); ?></button>
			</p>
		</form>
	</div>
	<?php
}
add_action( 'admin_notices', 'rotascore_lsw_credit_notice' );

/**
 * Handles the two buttons of the notice. Both end the notice for good; "enable" also turns the
 * link on.
 */
function rotascore_lsw_credit_notice_post() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to do this.', 'rotascore-live-scores-widget' ), '', array( 'response' => 403 ) );
	}
	check_admin_referer( 'rotascore_lsw_credit_notice' );

	$choice = isset( $_POST['rotascore_lsw_choice'] ) ? sanitize_key( wp_unslash( $_POST['rotascore_lsw_choice'] ) ) : '';
	if ( 'enable' === $choice ) {
		update_option( 'rotascore_lsw_show_credit', '1' );
	}
	update_option( 'rotascore_lsw_credit_notice_dismissed', time(), false );

	$back = wp_get_referer();
	wp_safe_redirect( $back ? $back : admin_url( 'options-general.php?page=rotascore-live-scores-widget' ) );
	exit;
}
add_action( 'admin_post_rotascore_lsw_credit_notice', 'rotascore_lsw_credit_notice_post' );

/**
 * AJAX handler for the notice's X button.
 */
function rotascore_lsw_credit_notice_ajax() {
	check_ajax_referer( 'rotascore_lsw_credit_notice', 'nonce' );
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_send_json_error( null, 403 );
	}
	update_option( 'rotascore_lsw_credit_notice_dismissed', time(), false );
	wp_send_json_success();
}
add_action( 'wp_ajax_rotascore_lsw_credit_notice', 'rotascore_lsw_credit_notice_ajax' );
