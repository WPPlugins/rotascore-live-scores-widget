<?php
/**
 * Script dependencies of block/editor.js (read by register_block_type()).
 * wp-i18n makes the editor strings translatable; rotascore-lsw-ui is the shared UI in assets/ui.js.
 *
 * @package Rotascore_Live_Scores_Widget
 */

return array(
	'dependencies' => array( 'wp-blocks', 'wp-block-editor', 'wp-components', 'wp-element', 'wp-i18n', 'rotascore-lsw-ui' ),
	'version'      => '1.7.1',
);
