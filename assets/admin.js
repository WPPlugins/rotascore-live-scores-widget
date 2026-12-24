/**
 * Settings > Rotascore Widgets: a shortcode generator with live preview. It shares the
 * pickers, fields and preview with the block (assets/ui.js). Nothing is stored.
 */
( function ( wp ) {
	'use strict';

	const el = wp.element.createElement;
	const { useState } = wp.element;
	const { __ } = wp.i18n;
	const { Button } = wp.components;
	const ui = window.RotascoreLSW;
	const data = window.rotascoreLSW || {};

	function App() {
		const [ attrs, setAttrs ] = useState( Object.assign( {}, ui.DEFAULTS, { lang: data.defaultLang || 'en' } ) );
		const [ copied, setCopied ] = useState( false );
		const configured = ui.isConfigured( attrs );
		const shortcode = configured ? ui.buildShortcode( attrs ) : '';

		function set( patch ) {
			setCopied( false );
			setAttrs( ( previous ) => {
				const next = Object.assign( {}, previous, patch );
				// A different widget type needs a different kind of id.
				if ( patch.type && patch.type !== previous.type ) {
					next.id = '';
					next.leagues = '';
					next.highlight = '';
					next.x = {};
				}
				return next;
			} );
		}

		function copy() {
			const done = () => setCopied( true );
			if ( navigator.clipboard && navigator.clipboard.writeText ) {
				navigator.clipboard.writeText( shortcode ).then( done, () => {} );
				return;
			}
			const box = document.getElementById( 'rotascore-lsw-shortcode' );
			if ( box ) {
				box.select();
				if ( document.execCommand( 'copy' ) ) {
					done();
				}
			}
		}

		return el(
			'div',
			{ className: 'rotascore-lsw-admin' },
			el( 'div', { className: 'rotascore-lsw-admin-panel' }, el( ui.WidgetFields, { attrs, set } ) ),
			el(
				'div',
				{ className: 'rotascore-lsw-admin-panel' },
				el( 'h2', null, __( 'Your shortcode', 'rotascore-live-scores-widget' ) ),
				el( 'textarea', {
					id: 'rotascore-lsw-shortcode',
					className: 'rotascore-lsw-shortcode',
					readOnly: true,
					rows: 3,
					'aria-label': __( 'Shortcode', 'rotascore-live-scores-widget' ),
					value: shortcode || __( 'Choose a league or team to get your shortcode.', 'rotascore-live-scores-widget' ),
				} ),
				el(
					Button,
					{ variant: 'primary', disabled: ! configured, onClick: copy },
					copied ? __( 'Copied', 'rotascore-live-scores-widget' ) : __( 'Copy shortcode', 'rotascore-live-scores-widget' )
				),
				el( 'h2', null, __( 'Preview', 'rotascore-live-scores-widget' ) ),
				el( ui.Preview, {
					attrs,
					hostTheme: 'light',
					emptyText: __( 'The preview appears here once you have chosen a league or team.', 'rotascore-live-scores-widget' ),
				} )
			)
		);
	}

	const root = document.getElementById( 'rotascore-lsw-admin-root' );
	if ( root ) {
		if ( wp.element.createRoot ) {
			wp.element.createRoot( root ).render( el( App ) );
		} else {
			wp.element.render( el( App ), root );
		}
	}
}( window.wp ) );
