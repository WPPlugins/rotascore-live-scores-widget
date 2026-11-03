<?php
/**
 * Removes the plugin's options when it is deleted.
 *
 * @package Rotascore_Live_Scores_Widget
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'rotascore_lsw_show_credit' );
delete_option( 'rotascore_lsw_installed_at' );
delete_option( 'rotascore_lsw_credit_notice_dismissed' );
