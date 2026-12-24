/**
 * Editor UI of the rotascore/widget block. No build step: plain wp.element.createElement
 * on top of the shared pickers, fields and live preview in assets/ui.js. The front end is
 * rendered on the server (PHP), the editor shows the real widget in an iframe.
 */
( function ( wp ) {
	'use strict';

	const el = wp.element.createElement;
	const { __ } = wp.i18n;
	const { InspectorControls, useBlockProps } = wp.blockEditor;
	const { PanelBody } = wp.components;
	const ui = window.RotascoreLSW;

	/**
	 * Maps one [rotascore ...] attribute to a block attribute. The shortcode converter hands
	 * the callback { named, numeric }.
	 */
	function fromShortcode( type, read ) {
		return {
			type,
			shortcode: ( shortcode ) => read( shortcode.named || {} ),
		};
	}

	const SHORTCODE_ATTRIBUTES = {
		type: fromShortcode( 'string', ( named ) => ( [ 'standings', 'scorers', 'matches', 'match', 'team', 'players', 'transfers', 'analysis', 'card' ].indexOf( named.type ) !== -1 ? named.type : 'standings' ) ),
		id: fromShortcode( 'string', ( named ) => named.id || '' ),
		leagues: fromShortcode( 'string', ( named ) => named.leagues || '' ),
		theme: fromShortcode( 'string', ( named ) => ( [ 'light', 'dark' ].indexOf( named.theme ) !== -1 ? named.theme : 'auto' ) ),
		lang: fromShortcode( 'string', ( named ) => named.lang || 'en' ),
		width: fromShortcode( 'string', ( named ) => named.width || '' ),
		height: fromShortcode( 'number', ( named ) => parseInt( named.height, 10 ) || 0 ),
		rows: fromShortcode( 'number', ( named ) => parseInt( named.rows, 10 ) || 0 ),
		highlight: fromShortcode( 'string', ( named ) => named.highlight || '' ),
		logos: fromShortcode( 'boolean', ( named ) => named.logos !== '0' ),
		live: fromShortcode( 'boolean', ( named ) => named.live === '1' ),
		controls: fromShortcode( 'boolean', ( named ) => named.controls !== '0' ),
		day: fromShortcode( 'string', ( named ) => ( [ 'yesterday', 'tomorrow' ].indexOf( named.day ) !== -1 ? named.day : 'today' ) ),
		tz: fromShortcode( 'string', ( named ) => named.tz || '' ),
		date: fromShortcode( 'string', ( named ) => named.date || '' ),
		// The options of the newer types keep their shortcode names; the server validates each.
		x: fromShortcode( 'object', ( named ) => {
			const x = {};
			const info = ui.XTYPES[ named.type ];
			( info ? info.options : [] ).forEach( ( name ) => {
				if ( typeof named[ name ] === 'string' && named[ name ] !== '' ) {
					x[ name ] = named[ name ];
				}
			} );
			return x;
		} ),
	};

	function editorHostTheme() {
		return window.matchMedia && window.matchMedia( '(prefers-color-scheme: dark)' ).matches ? 'dark' : 'light';
	}

	wp.blocks.registerBlockType( 'rotascore/widget', {
		variations: [
			{
				name: 'standings',
				title: __( 'Rotascore Standings', 'rotascore-live-scores-widget' ),
				description: __( 'The table of a football league, updated automatically.', 'rotascore-live-scores-widget' ),
				icon: 'awards',
				keywords: [ __( 'table', 'rotascore-live-scores-widget' ), __( 'league', 'rotascore-live-scores-widget' ) ],
				attributes: { type: 'standings' },
				isActive: [ 'type' ],
				scope: [ 'inserter', 'transform' ],
			},
			{
				name: 'matches',
				title: __( 'Rotascore Live Scores', 'rotascore-live-scores-widget' ),
				description: __( 'Fixtures, results and live scores of one or more leagues.', 'rotascore-live-scores-widget' ),
				icon: 'calendar-alt',
				keywords: [ __( 'fixtures', 'rotascore-live-scores-widget' ), __( 'results', 'rotascore-live-scores-widget' ) ],
				attributes: { type: 'matches' },
				isActive: [ 'type' ],
				scope: [ 'inserter', 'transform' ],
			},
			{
				name: 'scorers',
				title: __( 'Rotascore Top Scorers', 'rotascore-live-scores-widget' ),
				description: __( 'The top scorers, assists and cards of a football league this season.', 'rotascore-live-scores-widget' ),
				icon: 'star-filled',
				keywords: [ __( 'goals', 'rotascore-live-scores-widget' ), __( 'assists', 'rotascore-live-scores-widget' ) ],
				attributes: { type: 'scorers' },
				isActive: [ 'type' ],
				scope: [ 'inserter', 'transform' ],
			},
			{
				name: 'match',
				title: __( 'Rotascore Match', 'rotascore-live-scores-widget' ),
				description: __( 'One football match with its score, minute and events.', 'rotascore-live-scores-widget' ),
				icon: 'clock',
				keywords: [ __( 'score', 'rotascore-live-scores-widget' ), __( 'events', 'rotascore-live-scores-widget' ) ],
				attributes: { type: 'match' },
				isActive: [ 'type' ],
				scope: [ 'inserter', 'transform' ],
			},
			{
				name: 'team',
				title: __( 'Rotascore Team Matches', 'rotascore-live-scores-widget' ),
				description: __( 'The next and the recent matches of a football team.', 'rotascore-live-scores-widget' ),
				icon: 'groups',
				keywords: [ __( 'club', 'rotascore-live-scores-widget' ), __( 'team', 'rotascore-live-scores-widget' ) ],
				attributes: { type: 'team' },
				isActive: [ 'type' ],
				scope: [ 'inserter', 'transform' ],
			},
			{
				name: 'players',
				title: __( 'Rotascore Player Statistics', 'rotascore-live-scores-widget' ),
				description: __( 'A table of players by nationality and league with their season numbers.', 'rotascore-live-scores-widget' ),
				icon: 'id',
				keywords: [ __( 'players', 'rotascore-live-scores-widget' ), __( 'statistics', 'rotascore-live-scores-widget' ) ],
				attributes: { type: 'players' },
				isActive: [ 'type' ],
				scope: [ 'inserter', 'transform' ],
			},
			{
				name: 'transfers',
				title: __( 'Rotascore Transfer Centre', 'rotascore-live-scores-widget' ),
				description: __( 'The latest football transfers, with rumours kept separate.', 'rotascore-live-scores-widget' ),
				icon: 'randomize',
				keywords: [ __( 'transfers', 'rotascore-live-scores-widget' ), __( 'loans', 'rotascore-live-scores-widget' ) ],
				attributes: { type: 'transfers' },
				isActive: [ 'type' ],
				scope: [ 'inserter', 'transform' ],
			},
			{
				name: 'analysis',
				title: __( 'Rotascore Match Analysis', 'rotascore-live-scores-widget' ),
				description: __( 'Momentum, expected goals, shot map and statistics of one match.', 'rotascore-live-scores-widget' ),
				icon: 'chart-bar',
				keywords: [ __( 'xG', 'rotascore-live-scores-widget' ), __( 'momentum', 'rotascore-live-scores-widget' ) ],
				attributes: { type: 'analysis' },
				isActive: [ 'type' ],
				scope: [ 'inserter', 'transform' ],
			},
			{
				name: 'card',
				title: __( 'Rotascore Share Card', 'rotascore-live-scores-widget' ),
				description: __( 'A card of a match result, match statistics or a player season, with the Rotascore logo.', 'rotascore-live-scores-widget' ),
				icon: 'share',
				keywords: [ __( 'card', 'rotascore-live-scores-widget' ), __( 'share', 'rotascore-live-scores-widget' ) ],
				attributes: { type: 'card' },
				isActive: [ 'type' ],
				scope: [ 'inserter', 'transform' ],
			},
		],
		transforms: {
			from: [
				{
					type: 'shortcode',
					tag: 'rotascore',
					attributes: SHORTCODE_ATTRIBUTES,
				},
			],
		},
		edit: function ( props ) {
			const attrs = props.attributes;
			const set = props.setAttributes;

			return el(
				'div',
				useBlockProps(),
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: __( 'Widget settings', 'rotascore-live-scores-widget' ), initialOpen: true },
						el( ui.WidgetFields, { attrs, set } )
					)
				),
				el( ui.Preview, {
					attrs,
					hostTheme: editorHostTheme(),
					interactive: props.isSelected,
					emptyText: __( 'Rotascore widget: choose a league, team or match in the block settings.', 'rotascore-live-scores-widget' ),
				} )
			);
		},
		save: function () {
			return null;
		},
	} );
}( window.wp ) );
