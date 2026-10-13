/**
 * Editor UI of the rotascore/widget block. No build step: plain
 * wp.element.createElement. Output is rendered on the server (PHP).
 */
( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var __ = wp.i18n.__;
	var InspectorControls = wp.blockEditor.InspectorControls;
	var useBlockProps = wp.blockEditor.useBlockProps;
	var PanelBody = wp.components.PanelBody;
	var SelectControl = wp.components.SelectControl;
	var TextControl = wp.components.TextControl;
	var ToggleControl = wp.components.ToggleControl;
	var ServerSideRender = wp.serverSideRender;
	var domain = 'rotascore-live-scores-widget';

	// Native language names, as in the Rotascore site's own language list.
	var LOCALES = [
		['ar','العربية'],['az','Azərbaycanca'],['bg','Български'],['bn','বাংলা'],['ca','Català'],['cs','Čeština'],['da','Dansk'],['de','Deutsch'],['el','Ελληνικά'],['en','English'],['es','Español'],['es-419','Español (Latinoamérica)'],['fa','فارسی'],['fi','Suomi'],['fil','Filipino'],['fr','Français'],['he','עברית'],['hi','हिन्दी'],['hr','Hrvatski'],['hu','Magyar'],['id','Indonesia'],['it','Italiano'],['ja','日本語'],['ka','ქართული'],['kk','Қазақша'],['km','ខ្មែរ'],['kn','ಕನ್ನಡ'],['ko','한국어'],['lo','ລາວ'],['ms','Bahasa Melayu'],['my','မြန်မာ'],['nb','Norsk bokmål'],['nl','Nederlands'],['pl','Polski'],['pt','Português'],['pt-PT','Português (Portugal)'],['ro','Română'],['ru','Русский'],['sk','Slovenčina'],['sl','Slovenščina'],['sq','Shqip'],['sr','Srpski'],['sv','Svenska'],['sw','Kiswahili'],['ta','தமிழ்'],['te','తెలుగు'],['th','ไทย'],['tr','Türkçe'],['uk','Українська'],['ur','اردو'],['vi','Tiếng Việt'],['zh','简体中文'],['zh-Hant','繁體中文']
	];

	var languageOptions = LOCALES.map( function ( item ) {
		return { value: item[ 0 ], label: item[ 1 ] };
	} );

	wp.blocks.registerBlockType( 'rotascore/widget', {
		edit: function ( props ) {
			var attrs = props.attributes;
			var set = props.setAttributes;

			return el(
				'div',
				useBlockProps(),
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: __( 'Widget settings', domain ), initialOpen: true },
						el( SelectControl, {
							label: __( 'Type', domain ),
							value: attrs.type,
							options: [
								{ value: 'standings', label: __( 'League standings', domain ) },
								{ value: 'matches', label: __( 'League fixtures and live scores', domain ) },
								{ value: 'team', label: __( 'Team', domain ) }
							],
							onChange: function ( value ) { set( { type: value } ); }
						} ),
						attrs.type === 'matches'
							? el( TextControl, {
								label: __( 'League ids (comma separated, up to 10)', domain ),
								help: __( 'Find the ids on rotascore.com/widgets', domain ),
								value: attrs.leagues || attrs.id,
								onChange: function ( value ) {
									set( { leagues: value.replace( /[^A-Za-z0-9_,-]/g, '' ).slice( 0, 700 ), id: '' } );
								}
							} )
							: el( TextControl, {
								label: __( 'League or team id', domain ),
								help: __( 'Find the id on rotascore.com/widgets', domain ),
								value: attrs.id,
								onChange: function ( value ) {
									set( { id: value.replace( /[^A-Za-z0-9_-]/g, '' ).slice( 0, 64 ) } );
								}
							} ),
						el( SelectControl, {
							label: __( 'Theme', domain ),
							value: attrs.theme,
							options: [
								{ value: 'auto', label: __( 'Auto (follows your site)', domain ) },
								{ value: 'light', label: __( 'Light', domain ) },
								{ value: 'dark', label: __( 'Dark', domain ) }
							],
							onChange: function ( value ) { set( { theme: value } ); }
						} ),
						el( SelectControl, {
							label: __( 'Language', domain ),
							value: attrs.lang,
							options: languageOptions,
							onChange: function ( value ) { set( { lang: value } ); }
						} ),
						el( ToggleControl, {
							label: __( 'Let visitors change language, league and theme', domain ),
							checked: attrs.controls,
							onChange: function ( value ) { set( { controls: value } ); }
						} ),
						el( TextControl, {
							label: __( 'Rows (standings and team, 0 = all)', domain ),
							type: 'number',
							value: attrs.rows,
							onChange: function ( value ) { set( { rows: parseInt( value, 10 ) || 0 } ); }
						} ),
						el( TextControl, {
							label: __( 'Height (px)', domain ),
							type: 'number',
							value: attrs.height,
							onChange: function ( value ) { set( { height: parseInt( value, 10 ) || 0 } ); }
						} )
					)
				),
				( attrs.id || attrs.leagues )
					? el( ServerSideRender, { block: 'rotascore/widget', attributes: attrs } )
					: el( 'p', null, __( 'Rotascore widget: enter a league or team id in the block settings.', domain ) )
			);
		},
		save: function () {
			return null;
		}
	} );
}( window.wp ) );
