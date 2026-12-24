/**
 * Shared editor UI of the Rotascore Live Scores Widget: the block sidebar and the
 * Settings > Rotascore Widgets page use the same pickers, fields, live preview and
 * shortcode builder. No build step: plain wp.element.createElement, human-readable source.
 *
 * Server data arrives in window.rotascoreLSW (see rotascore_lsw_register_ui() in PHP).
 */
( function ( wp ) {
	'use strict';

	const el = wp.element.createElement;
	const { useState, useEffect, useRef } = wp.element;
	const { __ } = wp.i18n;
	const { Button, SelectControl, TextControl, ToggleControl, Spinner } = wp.components;
	const data = window.rotascoreLSW || {};
	const ORIGIN = data.origin || 'https://www.rotascore.com';
	const DOMAIN_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

	// Native language names, as in the Rotascore site's own language list.
	const LOCALES = [
		[ 'ar', 'العربية' ], [ 'az', 'Azərbaycanca' ], [ 'bg', 'Български' ], [ 'bn', 'বাংলা' ], [ 'ca', 'Català' ], [ 'cs', 'Čeština' ], [ 'da', 'Dansk' ], [ 'de', 'Deutsch' ], [ 'el', 'Ελληνικά' ], [ 'en', 'English' ], [ 'es', 'Español' ], [ 'es-419', 'Español (Latinoamérica)' ], [ 'fa', 'فارسی' ], [ 'fi', 'Suomi' ], [ 'fil', 'Filipino' ], [ 'fr', 'Français' ], [ 'he', 'עברית' ], [ 'hi', 'हिन्दी' ], [ 'hr', 'Hrvatski' ], [ 'hu', 'Magyar' ], [ 'id', 'Indonesia' ], [ 'it', 'Italiano' ], [ 'ja', '日本語' ], [ 'ka', 'ქართული' ], [ 'kk', 'Қазақша' ], [ 'km', 'ខ្មែរ' ], [ 'kn', 'ಕನ್ನಡ' ], [ 'ko', '한국어' ], [ 'lo', 'ລາວ' ], [ 'ms', 'Bahasa Melayu' ], [ 'my', 'မြန်မာ' ], [ 'nb', 'Norsk bokmål' ], [ 'nl', 'Nederlands' ], [ 'pl', 'Polski' ], [ 'pt', 'Português' ], [ 'pt-PT', 'Português (Portugal)' ], [ 'ro', 'Română' ], [ 'ru', 'Русский' ], [ 'sk', 'Slovenčina' ], [ 'sl', 'Slovenščina' ], [ 'sq', 'Shqip' ], [ 'sr', 'Srpski' ], [ 'sv', 'Svenska' ], [ 'sw', 'Kiswahili' ], [ 'ta', 'தமிழ்' ], [ 'te', 'తెలుగు' ], [ 'th', 'ไทย' ], [ 'tr', 'Türkçe' ], [ 'uk', 'Українська' ], [ 'ur', 'اردو' ], [ 'vi', 'Tiếng Việt' ], [ 'zh', '简体中文' ], [ 'zh-Hant', '繁體中文' ]
	];

	const DEFAULTS = {
		type: 'standings',
		id: '',
		leagues: '',
		theme: 'auto',
		lang: 'en',
		width: '',
		height: 0,
		rows: 0,
		highlight: '',
		logos: true,
		live: false,
		controls: true,
		day: 'today',
		names: {},
		x: {},
	};

	const MIN_HEIGHT = { standings: 380, scorers: 380, matches: 400, match: 420, team: 360 };
	const TYPES = [ 'standings', 'scorers', 'matches', 'match', 'team' ];

	/**
	 * The newer types have no single id: each keeps its options in `attrs.x` under the names
	 * the widget reads (the same names as the shortcode attributes). `needs` lists the options
	 * of which one must be set; includes/xtypes.php validates the same shapes on the server.
	 */
	const ID_PATTERN = /^[a-z0-9]{12,22}$/;
	const XTYPES = {
		players: { height: 420, options: [ 'nat', 'in', 'leagues', 'season', 'cols', 'sort', 'dir', 'rows', 'played', 'rel', 'cite' ], needs: [ 'nat', 'in', 'leagues' ] },
		transfers: { height: 480, options: [ 'team', 'league', 'season', 'window', 'kinds', 'rumours', 'rows', 'rel', 'cite' ], needs: [] },
		analysis: { height: 420, options: [ 'match', 'modules', 'rel', 'cite' ], needs: [ 'match' ] },
		card: { height: 320, options: [ 'kind', 'entity', 'other', 'format', 'league', 'season', 'rel', 'cite' ], needs: [ 'entity' ] },
	};

	function isX( type ) {
		return Object.prototype.hasOwnProperty.call( XTYPES, type );
	}

	/** The options of a newer type that are set, in a stable order, as [ name, value ] pairs. */
	function xOptions( attrs ) {
		const x = attrs.x || {};
		const pairs = [];
		XTYPES[ attrs.type ].options.forEach( ( name ) => {
			let value = typeof x[ name ] === 'string' ? x[ name ].trim() : '';
			if ( name === 'other' && x.kind !== 'compare' ) {
				value = '';
			}
			if ( name === 'match' || ( name === 'entity' && x.kind !== 'player' && x.kind !== 'compare' ) ) {
				value = ID_PATTERN.test( matchId( value ) ) ? matchId( value ) : '';
			}
			if ( value !== '' && value.length <= 600 && ! /["\[\]<>]/.test( value ) ) {
				pairs.push( [ name, value ] );
			}
		} );
		return pairs;
	}

	function noMargin( props ) {
		return Object.assign( { __nextHasNoMarginBottom: true, __next40pxDefaultSize: true }, props );
	}

	function splitIds( value ) {
		return String( value || '' )
			.split( ',' )
			.map( ( part ) => part.trim() )
			.filter( ( part, index, all ) => DOMAIN_PATTERN.test( part ) && all.indexOf( part ) === index );
	}

	/** The league ids a fixtures widget shows (the single `id` of older content still counts). */
	function leagueIds( attrs ) {
		const ids = splitIds( attrs.leagues );
		return ids.length ? ids : splitIds( attrs.id );
	}

	/** The match id of a bare id or a pasted Rotascore match link ('' when it is neither). */
	function matchId( value ) {
		const text = String( value || '' ).trim();
		if ( DOMAIN_PATTERN.test( text ) ) {
			return text;
		}
		let path = '';
		try {
			path = new URL( text, ORIGIN ).pathname;
		} catch ( e ) {
			return '';
		}
		const segments = path.split( '/' ).filter( Boolean );
		const marker = segments.indexOf( 'match' );
		const id = marker >= 0 ? segments[ marker + 2 ] : '';
		return id && DOMAIN_PATTERN.test( id ) ? id : '';
	}

	/** True when the widget has what it needs to render. */
	function isConfigured( attrs ) {
		if ( isX( attrs.type ) ) {
			const set = xOptions( attrs ).map( ( pair ) => pair[ 0 ] );
			const needs = XTYPES[ attrs.type ].needs;
			// A card is one kind of one entity. A player card also needs its league and season;
			// a comparison card needs those and a second, different player.
			if ( attrs.type === 'card' ) {
				const cx = attrs.x || {};
				const seasonal = cx.kind === 'player' || cx.kind === 'compare';
				if ( set.indexOf( 'kind' ) === -1 || ( seasonal && ( set.indexOf( 'league' ) === -1 || set.indexOf( 'season' ) === -1 ) ) ) {
					return false;
				}
				if ( cx.kind === 'compare' && ( set.indexOf( 'other' ) === -1 || cx.other === cx.entity ) ) {
					return false;
				}
			}
			return ! needs.length || needs.some( ( name ) => set.indexOf( name ) !== -1 );
		}
		if ( attrs.type === 'matches' ) {
			return leagueIds( attrs ).length > 0;
		}
		if ( attrs.type === 'match' ) {
			return matchId( attrs.id ) !== '';
		}
		return DOMAIN_PATTERN.test( attrs.id || '' );
	}

	/**
	 * The iframe URL, built exactly like assets/loader.js and includes/render.php do. The
	 * loader additionally reads the host page's colors; the preview uses the editor's mode.
	 */
	function buildSrc( attrs, hostTheme ) {
		if ( isX( attrs.type ) ) {
			const xLocale = LOCALES.some( ( item ) => item[ 0 ] === attrs.lang ) ? attrs.lang : 'en';
			const xTheme = attrs.theme === 'light' || attrs.theme === 'dark' ? attrs.theme : 'auto';
			const parts = xOptions( attrs ).map( ( pair ) => pair[ 0 ] + '=' + encodeURIComponent( pair[ 1 ] ) );
			parts.push( 'theme=' + xTheme );
			if ( xTheme === 'auto' ) {
				parts.push( 'host=' + ( hostTheme === 'dark' ? 'dark' : 'light' ) );
			}
			if ( attrs.logos === false ) {
				parts.push( 'logos=0' );
			}
			return ORIGIN + '/' + xLocale + '/embed/' + attrs.type + '?' + parts.join( '&' );
		}
		const type = TYPES.indexOf( attrs.type ) === -1 ? 'standings' : attrs.type;
		const locale = LOCALES.some( ( item ) => item[ 0 ] === attrs.lang ) ? attrs.lang : 'en';
		const query = [];
		const put = ( key, value ) => {
			if ( value !== '' && value !== null && value !== undefined ) {
				query.push( key + '=' + encodeURIComponent( value ) );
			}
		};
		let path = '/' + locale + '/embed/' + type;
		if ( type === 'matches' ) {
			put( 'leagues', leagueIds( attrs ).join( ',' ) );
		} else {
			path += '/' + encodeURIComponent( type === 'match' ? matchId( attrs.id ) : attrs.id );
		}
		const theme = attrs.theme === 'light' || attrs.theme === 'dark' ? attrs.theme : 'auto';
		put( 'theme', theme );
		if ( theme === 'auto' ) {
			put( 'host', hostTheme === 'dark' ? 'dark' : 'light' );
		}
		let tz = '';
		try {
			tz = attrs.tz || ( data.timezone && data.timezone.indexOf( '/' ) !== -1 ? data.timezone : Intl.DateTimeFormat().resolvedOptions().timeZone ) || '';
		} catch ( e ) {
			tz = '';
		}
		put( 'tz', tz );
		if ( type === 'matches' && attrs.live === true ) {
			// Live means now: no fixed day.
			put( 'live', '1' );
		} else if ( type === 'matches' ) {
			const dates = data.dates || {};
			put( 'date', attrs.date || ( attrs.day !== 'today' ? dates[ attrs.day ] : '' ) );
		}
		if ( attrs.controls === false ) {
			put( 'controls', '0' );
		}
		put( 'rows', attrs.rows > 0 && attrs.rows <= 30 ? attrs.rows : '' );
		put( 'highlight', DOMAIN_PATTERN.test( attrs.highlight || '' ) ? attrs.highlight : '' );
		if ( attrs.logos === false ) {
			put( 'logos', '0' );
		}
		return ORIGIN + path + ( query.length ? '?' + query.join( '&' ) : '' );
	}

	/** The shortcode for the current settings, leaving out everything that is at its default. */
	function buildShortcode( attrs ) {
		const parts = [ 'type="' + attrs.type + '"' ];
		if ( isX( attrs.type ) ) {
			xOptions( attrs ).forEach( ( pair ) => parts.push( pair[ 0 ] + '="' + pair[ 1 ] + '"' ) );
			if ( attrs.theme && attrs.theme !== 'auto' ) {
				parts.push( 'theme="' + attrs.theme + '"' );
			}
			if ( attrs.lang && attrs.lang !== 'en' ) {
				parts.push( 'lang="' + attrs.lang + '"' );
			}
			if ( attrs.width ) {
				parts.push( 'width="' + attrs.width + '"' );
			}
			if ( attrs.logos === false ) {
				parts.push( 'logos="0"' );
			}
			if ( attrs.height > 0 ) {
				parts.push( 'height="' + attrs.height + '"' );
			}
			return '[rotascore ' + parts.join( ' ' ) + ']';
		}
		if ( attrs.type === 'matches' ) {
			parts.push( 'leagues="' + leagueIds( attrs ).join( ',' ) + '"' );
		} else {
			parts.push( 'id="' + ( attrs.type === 'match' ? matchId( attrs.id ) : attrs.id || '' ) + '"' );
		}
		if ( attrs.theme && attrs.theme !== 'auto' ) {
			parts.push( 'theme="' + attrs.theme + '"' );
		}
		if ( attrs.lang && attrs.lang !== 'en' ) {
			parts.push( 'lang="' + attrs.lang + '"' );
		}
		if ( attrs.width ) {
			parts.push( 'width="' + attrs.width + '"' );
		}
		if ( attrs.rows > 0 ) {
			parts.push( 'rows="' + attrs.rows + '"' );
		}
		if ( attrs.highlight ) {
			parts.push( 'highlight="' + attrs.highlight + '"' );
		}
		if ( attrs.logos === false ) {
			parts.push( 'logos="0"' );
		}
		if ( attrs.controls === false ) {
			parts.push( 'controls="0"' );
		}
		if ( attrs.type === 'matches' && attrs.live === true ) {
			parts.push( 'live="1"' );
		}
		if ( attrs.type === 'matches' && attrs.live !== true && attrs.day && attrs.day !== 'today' ) {
			parts.push( 'day="' + attrs.day + '"' );
		}
		if ( attrs.height > 0 ) {
			parts.push( 'height="' + attrs.height + '"' );
		}
		return '[rotascore ' + parts.join( ' ' ) + ']';
	}

	function useDebounced( value, delay ) {
		const [ debounced, setDebounced ] = useState( value );
		useEffect( () => {
			const timer = setTimeout( () => setDebounced( value ), delay );
			return () => clearTimeout( timer );
		}, [ value, delay ] );
		return debounced;
	}

	function Logo( props ) {
		if ( ! props.src ) {
			return el( 'span', { className: 'rotascore-lsw-logo is-empty', 'aria-hidden': 'true' } );
		}
		return el( 'img', { className: 'rotascore-lsw-logo', src: props.src, alt: '', width: 24, height: 24, loading: 'lazy' } );
	}

	const searchCache = {};

	/** Text only, ids that fit the embed contract, logos only over https. */
	function cleanRow( id, name, logo, subtitle ) {
		if ( typeof id !== 'string' || ! DOMAIN_PATTERN.test( id ) || typeof name !== 'string' || ! name.trim() ) {
			return null;
		}
		return {
			id,
			name: name.trim().slice( 0, 120 ),
			logo: typeof logo === 'string' && logo.indexOf( 'https://' ) === 0 ? logo : '',
			subtitle: typeof subtitle === 'string' ? subtitle.slice( 0, 120 ) : '',
		};
	}

	/**
	 * Lists leagues or teams from rotascore.com straight from the editor's browser (no cookies,
	 * nothing goes through the site's server). Answers are kept in memory for this page view.
	 */
	function searchRotascore( kind, query, locale, signal ) {
		const key = kind + '|' + locale + '|' + query.toLowerCase();
		if ( searchCache[ key ] ) {
			return Promise.resolve( searchCache[ key ] );
		}
		// One public endpoint for all pickers; popular leagues are the league search without q.
		let url = kind === 'players' ? ORIGIN + '/api/embed/x/search?kind=player' : ORIGIN + '/api/embed/search?kind=' + ( kind === 'teams' ? 'team' : 'league' );
		if ( kind !== 'leagues' || query.length >= 2 ) {
			url += '&q=' + encodeURIComponent( query );
		}
		url += '&locale=' + encodeURIComponent( locale );
		return fetch( url, { credentials: 'omit', signal, headers: { Accept: 'application/json' } } )
			.then( ( response ) => {
				if ( ! response.ok ) {
					throw new Error( 'search failed' );
				}
				return response.json();
			} )
			.then( ( body ) => {
				const rows = [];
				( ( body && body.results ) || [] ).forEach( ( item ) => {
					const row = item ? cleanRow( item.id, item.name, item.imageUrl, item.subtitle ) : null;
					if ( row && rows.length < 30 ) {
						rows.push( row );
					}
				} );
				searchCache[ key ] = rows;
				return rows;
			} );
	}

	/**
	 * Searchable picker of leagues or teams by name. `value` is the list of selected ids,
	 * `names` maps an id to { name, logo } so selected items keep their label.
	 */
	function EntityPicker( props ) {
		const kind = props.kind;
		const [ query, setQuery ] = useState( '' );
		// A single-select list closes after a choice and opens again when the user types.
		const [ open, setOpen ] = useState( true );
		const debounced = useDebounced( query.trim(), 250 );
		const [ state, setState ] = useState( { items: [], loading: false, error: false } );
		const selected = props.value || [];
		const names = props.names || {};

		useEffect( () => {
			if ( kind !== 'leagues' && debounced.length < 2 ) {
				setState( { items: [], loading: false, error: false } );
				return undefined;
			}
			if ( kind === 'leagues' && debounced.length === 1 ) {
				return undefined;
			}
			const controller = new AbortController();
			setState( ( previous ) => Object.assign( {}, previous, { loading: true, error: false } ) );
			searchRotascore( kind, debounced, props.locale, controller.signal )
				.then( ( items ) => {
					setState( { items, loading: false, error: false } );
				} )
				.catch( ( error ) => {
					if ( ! error || error.name !== 'AbortError' ) {
						setState( { items: [], loading: false, error: true } );
					}
				} );
			return () => controller.abort();
		}, [ kind, debounced, props.locale ] );

		function commit( ids, nextNames ) {
			props.onChange( ids, nextNames );
		}

		function toggle( item ) {
			const nextNames = Object.assign( {}, names, { [ item.id ]: { name: item.name, logo: item.logo } } );
			if ( selected.indexOf( item.id ) !== -1 ) {
				commit( selected.filter( ( id ) => id !== item.id ), nextNames );
			} else if ( props.multiple ) {
				if ( selected.length < ( props.max || 10 ) ) {
					commit( selected.concat( item.id ), nextNames );
				}
			} else {
				commit( [ item.id ], nextNames );
				setQuery( '' );
				setOpen( false );
			}
		}

		const chips = selected.map( ( id ) => {
			const info = names[ id ] || {};
			return el(
				'li',
				{ key: id, className: 'rotascore-lsw-chip' },
				el( Logo, { src: info.logo } ),
				el( 'span', { className: 'rotascore-lsw-chip-name' }, info.name || id ),
				el( Button, {
					icon: 'no-alt',
					isSmall: true,
					label: __( 'Remove', 'rotascore-live-scores-widget' ),
					onClick: () => commit( selected.filter( ( other ) => other !== id ), names ),
				} )
			);
		} );

		let hint = null;
		if ( ! open ) {
			hint = null;
		} else if ( state.loading ) {
			hint = el( 'p', { className: 'rotascore-lsw-hint' }, el( Spinner ), ' ', __( 'Searching…', 'rotascore-live-scores-widget' ) );
		} else if ( state.error ) {
			hint = el( 'p', { className: 'rotascore-lsw-hint' }, __( 'The Rotascore search is not reachable right now. Please try again in a moment.', 'rotascore-live-scores-widget' ) );
		} else if ( kind !== 'leagues' && debounced.length < 2 ) {
			hint = el( 'p', { className: 'rotascore-lsw-hint' }, kind === 'players' ? __( 'Type at least 2 letters of the player name.', 'rotascore-live-scores-widget' ) : __( 'Type at least 2 letters of the team name.', 'rotascore-live-scores-widget' ) );
		} else if ( ! state.items.length && debounced.length >= 2 ) {
			hint = el( 'p', { className: 'rotascore-lsw-hint' }, __( 'Nothing found.', 'rotascore-live-scores-widget' ) );
		}

		return el(
			'div',
			{ className: 'rotascore-lsw-picker' },
			el( 'span', { className: 'rotascore-lsw-picker-label' }, props.label ),
			chips.length ? el( 'ul', { className: 'rotascore-lsw-chips' }, chips ) : null,
			el(
				TextControl,
				noMargin( {
					label: props.searchLabel,
					hideLabelFromVision: true,
					placeholder: props.placeholder,
					type: 'search',
					value: query,
					onChange: ( value ) => {
						setQuery( value );
						setOpen( true );
					},
				} )
			),
			hint,
			el(
				'ul',
				{ className: 'rotascore-lsw-results' },
				( open ? state.items : [] ).map( ( item ) => {
					const isSelected = selected.indexOf( item.id ) !== -1;
					return el(
						'li',
						{ key: item.id },
						el(
							'button',
							{
								type: 'button',
								className: 'rotascore-lsw-result' + ( isSelected ? ' is-selected' : '' ),
								'aria-pressed': isSelected,
								onClick: () => toggle( item ),
							},
							el( Logo, { src: item.logo } ),
							el(
								'span',
								{ className: 'rotascore-lsw-result-text' },
								el( 'span', { className: 'rotascore-lsw-result-name' }, item.name ),
								item.subtitle ? el( 'span', { className: 'rotascore-lsw-result-sub' }, item.subtitle ) : null
							)
						)
					);
				} )
			)
		);
	}

	/**
	 * Live preview: the real widget in an iframe, rebuilt (debounced) when the settings
	 * change. It listens for the height the widget reports, like the front-end loader does.
	 */
	function Preview( props ) {
		const attrs = props.attrs;
		const src = useDebounced( isConfigured( attrs ) ? buildSrc( attrs, props.hostTheme ) : '', 500 );
		const frame = useRef( null );
		const [ height, setHeight ] = useState( 0 );
		const reserved = attrs.height > 0 ? attrs.height : ( isX( attrs.type ) ? XTYPES[ attrs.type ].height : MIN_HEIGHT[ attrs.type ] ) || 380;

		useEffect( () => {
			const view = ( frame.current && frame.current.ownerDocument.defaultView ) || window;
			function onMessage( event ) {
				if ( event.origin !== ORIGIN || ! frame.current || event.source !== frame.current.contentWindow ) {
					return;
				}
				const message = event.data;
				if ( message && message.type === 'rotascore:height' && typeof message.height === 'number' && isFinite( message.height ) ) {
					setHeight( Math.max( 0, Math.min( 5000, Math.round( message.height ) ) ) );
				}
			}
			view.addEventListener( 'message', onMessage );
			return () => view.removeEventListener( 'message', onMessage );
		}, [ src ] );

		useEffect( () => {
			setHeight( 0 );
		}, [ src ] );

		if ( ! src ) {
			return el( 'p', { className: 'rotascore-lsw-empty' }, props.emptyText );
		}

		const style = { maxWidth: /^\d+$/.test( attrs.width || '' ) ? attrs.width + 'px' : '100%' };
		return el(
			'div',
			{ className: 'rotascore-lsw-preview', style },
			el( 'iframe', {
				ref: frame,
				key: src,
				src,
				title: __( 'Rotascore widget preview', 'rotascore-live-scores-widget' ),
				loading: 'lazy',
				sandbox: 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox',
				referrerPolicy: 'strict-origin-when-cross-origin',
				style: { height: ( height || reserved ) + 'px' },
			} ),
			// A click on an unselected block selects the block instead of reaching the widget.
			props.interactive === false ? el( 'div', { className: 'rotascore-lsw-shield' } ) : null
		);
	}

	const countryCache = {};

	/** The countries of the players table, from the public catalogue of rotascore.com. */
	function useCountries( locale, enabled ) {
		const [ list, setList ] = useState( countryCache[ locale ] || [] );
		useEffect( () => {
			if ( ! enabled ) {
				return undefined;
			}
			if ( countryCache[ locale ] ) {
				setList( countryCache[ locale ] );
				return undefined;
			}
			const controller = new AbortController();
			fetch( ORIGIN + '/api/embed/x/players/options?locale=' + encodeURIComponent( locale ), { credentials: 'omit', signal: controller.signal, headers: { Accept: 'application/json' } } )
				.then( ( response ) => ( response.ok ? response.json() : { countries: [] } ) )
				.then( ( body ) => {
					const rows = [];
					( ( body && body.countries ) || [] ).forEach( ( item ) => {
						if ( item && typeof item.id === 'string' && ID_PATTERN.test( item.id ) && typeof item.name === 'string' && rows.length < 300 ) {
							rows.push( { value: item.id, label: item.name.slice( 0, 80 ) } );
						}
					} );
					countryCache[ locale ] = rows;
					setList( rows );
				} )
				.catch( () => {} );
			return () => controller.abort();
		}, [ locale, enabled ] );
		return list;
	}

	function listHas( value, item ) {
		return String( value || '' ).split( ',' ).indexOf( item ) !== -1;
	}

	/** Adds or removes one item of a comma separated option, keeping the order of `all`. */
	function listToggle( value, item, on, all ) {
		return all.filter( ( name ) => ( name === item ? on : listHas( value, name ) ) ).join( ',' );
	}

	/** The options of the newer types (players, transfers, analysis, card). */
	function XFields( props ) {
		const attrs = props.attrs;
		const type = attrs.type;
		const x = attrs.x || {};
		const names = attrs.names || {};
		const put = ( patch, nextNames ) => props.set( Object.assign( { x: Object.assign( {}, x, patch ) }, nextNames ? { names: nextNames } : {} ) );
		const countries = useCountries( attrs.lang, type === 'players' );
		const any = { value: '', label: __( 'Any', 'rotascore-live-scores-widget' ) };
		const fields = [];
		const select = ( name, label, options, help ) => el( SelectControl, noMargin( { key: name, label, help, value: x[ name ] || '', options, onChange: ( value ) => put( { [ name ]: value } ) } ) );
		const toggle = ( key, label, checked, onChange, help ) => el( ToggleControl, noMargin( { key, label, help, checked, onChange } ) );
		const season = el( TextControl, noMargin( {
			key: 'season',
			label: __( 'Season', 'rotascore-live-scores-widget' ),
			help: __( 'For example 2026-2027. Empty shows the current season.', 'rotascore-live-scores-widget' ),
			value: x.season || '',
			onChange: ( value ) => put( { season: value.trim() } ),
		} ) );

		if ( type === 'players' ) {
			fields.push(
				select( 'nat', __( 'Nationality of the players', 'rotascore-live-scores-widget' ), [ any ].concat( countries ) ),
				el( EntityPicker, {
					key: 'x-leagues',
					kind: 'leagues',
					multiple: true,
					max: 10,
					label: __( 'Leagues (up to 10)', 'rotascore-live-scores-widget' ),
					searchLabel: __( 'Search leagues', 'rotascore-live-scores-widget' ),
					placeholder: __( 'Search a league, for example Premier League', 'rotascore-live-scores-widget' ),
					locale: attrs.lang,
					value: splitIds( x.leagues ),
					names,
					onChange: ( ids, nextNames ) => put( { leagues: ids.join( ',' ) }, nextNames ),
				} ),
				season,
				select( 'sort', __( 'Sort by', 'rotascore-live-scores-widget' ), [
					{ value: '', label: __( 'Goals', 'rotascore-live-scores-widget' ) },
					{ value: 'assists', label: __( 'Assists', 'rotascore-live-scores-widget' ) },
					{ value: 'apps', label: __( 'Appearances', 'rotascore-live-scores-widget' ) },
					{ value: 'min', label: __( 'Minutes', 'rotascore-live-scores-widget' ) },
					{ value: 'rating', label: __( 'Rating', 'rotascore-live-scores-widget' ) },
					{ value: 'name', label: __( 'Name', 'rotascore-live-scores-widget' ) },
				] ),
				select( 'rows', __( 'Rows', 'rotascore-live-scores-widget' ), [ { value: '', label: '20' }, { value: '5', label: '5' }, { value: '10', label: '10' }, { value: '50', label: '50' } ] ),
				toggle( 'played', __( 'Only players who have played', 'rotascore-live-scores-widget' ), x.played === '1', ( value ) => put( { played: value ? '1' : '' } ) )
			);
		} else if ( type === 'transfers' ) {
			const kinds = [ 'free', 'loan', 'permanent', 'return' ];
			const kindLabels = {
				free: __( 'Free transfers', 'rotascore-live-scores-widget' ),
				loan: __( 'Loans', 'rotascore-live-scores-widget' ),
				permanent: __( 'Permanent transfers', 'rotascore-live-scores-widget' ),
				return: __( 'Loan returns', 'rotascore-live-scores-widget' ),
			};
			fields.push(
				el( EntityPicker, {
					key: 'x-team',
					kind: 'teams',
					multiple: false,
					label: __( 'Team (optional)', 'rotascore-live-scores-widget' ),
					searchLabel: __( 'Search teams', 'rotascore-live-scores-widget' ),
					placeholder: __( 'Search a team, for example Arsenal', 'rotascore-live-scores-widget' ),
					locale: attrs.lang,
					value: x.team ? [ x.team ] : [],
					names,
					onChange: ( ids, nextNames ) => put( { team: ids[ 0 ] || '' }, nextNames ),
				} ),
				el( EntityPicker, {
					key: 'x-league',
					kind: 'leagues',
					multiple: false,
					label: __( 'League (optional)', 'rotascore-live-scores-widget' ),
					searchLabel: __( 'Search leagues', 'rotascore-live-scores-widget' ),
					placeholder: __( 'Search a league, for example Premier League', 'rotascore-live-scores-widget' ),
					locale: attrs.lang,
					value: x.league ? [ x.league ] : [],
					names,
					onChange: ( ids, nextNames ) => put( { league: ids[ 0 ] || '' }, nextNames ),
				} ),
				season,
				select( 'window', __( 'Transfer window', 'rotascore-live-scores-widget' ), [
					any,
					{ value: 'summer', label: __( 'Summer', 'rotascore-live-scores-widget' ) },
					{ value: 'winter', label: __( 'Winter', 'rotascore-live-scores-widget' ) },
				] )
			);
			kinds.forEach( ( kind ) => fields.push( toggle( 'kind-' + kind, kindLabels[ kind ], listHas( x.kinds, kind ), ( value ) => put( { kinds: listToggle( x.kinds, kind, value, kinds ) } ) ) ) );
			fields.push(
				toggle( 'rumours', __( 'Show rumours instead of confirmed transfers', 'rotascore-live-scores-widget' ), x.rumours === '1', ( value ) => put( { rumours: value ? '1' : '' } ), __( 'Rumours are always shown separately and marked as rumours.', 'rotascore-live-scores-widget' ) ),
				select( 'rows', __( 'Rows', 'rotascore-live-scores-widget' ), [ { value: '', label: '5' }, { value: '10', label: '10' }, { value: '20', label: '20' } ] )
			);
		} else if ( type === 'card' ) {
			fields.push( el( SelectControl, noMargin( {
				key: 'kind',
				label: __( 'Card', 'rotascore-live-scores-widget' ),
				value: x.kind || '',
				options: [
					{ value: '', label: __( 'Choose a card', 'rotascore-live-scores-widget' ) },
					{ value: 'match', label: __( 'Match result', 'rotascore-live-scores-widget' ) },
					{ value: 'match-stats', label: __( 'Match statistics', 'rotascore-live-scores-widget' ) },
					{ value: 'player', label: __( 'Player season', 'rotascore-live-scores-widget' ) },
					{ value: 'compare', label: __( 'Two players compared', 'rotascore-live-scores-widget' ) },
				],
				// A match and a player are different kinds of id.
				onChange: ( value ) => put( { kind: value, entity: '', other: '', league: '', season: '' } ),
			} ) ) );
			if ( x.kind === 'player' || x.kind === 'compare' ) {
				fields.push(
					el( EntityPicker, {
						key: 'x-player',
						kind: 'players',
						multiple: false,
						label: __( 'Player', 'rotascore-live-scores-widget' ),
						searchLabel: __( 'Search players', 'rotascore-live-scores-widget' ),
						placeholder: __( 'Search a player by name', 'rotascore-live-scores-widget' ),
						locale: attrs.lang,
						value: x.entity ? [ x.entity ] : [],
						names,
						onChange: ( ids, nextNames ) => put( { entity: ids[ 0 ] || '' }, nextNames ),
					} ),
					x.kind === 'compare'
						? el( EntityPicker, {
							key: 'x-other',
							kind: 'players',
							multiple: false,
							label: __( 'Second player (a different one)', 'rotascore-live-scores-widget' ),
							searchLabel: __( 'Search players', 'rotascore-live-scores-widget' ),
							placeholder: __( 'Search a player by name', 'rotascore-live-scores-widget' ),
							locale: attrs.lang,
							value: x.other ? [ x.other ] : [],
							names,
							// The same player twice is not a comparison.
							onChange: ( ids, nextNames ) => put( { other: ids[ 0 ] && ids[ 0 ] !== x.entity ? ids[ 0 ] : '' }, nextNames ),
						} )
						: null,
					el( EntityPicker, {
						key: 'x-card-league',
						kind: 'leagues',
						multiple: false,
						label: __( 'League', 'rotascore-live-scores-widget' ),
						searchLabel: __( 'Search leagues', 'rotascore-live-scores-widget' ),
						placeholder: __( 'Search a league, for example Premier League', 'rotascore-live-scores-widget' ),
						locale: attrs.lang,
						value: x.league ? [ x.league ] : [],
						names,
						onChange: ( ids, nextNames ) => put( { league: ids[ 0 ] || '' }, nextNames ),
					} ),
					el( TextControl, noMargin( {
						key: 'card-season',
						label: __( 'Season', 'rotascore-live-scores-widget' ),
						help: __( 'For example 2026-2027.', 'rotascore-live-scores-widget' ),
						value: x.season || '',
						onChange: ( value ) => put( { season: value.trim() } ),
					} ) )
				);
			} else if ( x.kind ) {
				fields.push( el( TextControl, noMargin( {
					key: 'card-match',
					label: __( 'Match link or ID', 'rotascore-live-scores-widget' ),
					help: __( 'Open the match on Rotascore and paste its address here.', 'rotascore-live-scores-widget' ),
					value: x.entity || '',
					onChange: ( value ) => put( { entity: value.trim() } ),
				} ) ) );
			}
			fields.push( select( 'format', __( 'Shape', 'rotascore-live-scores-widget' ), [
				{ value: '', label: __( 'Landscape', 'rotascore-live-scores-widget' ) },
				{ value: 'square', label: __( 'Square', 'rotascore-live-scores-widget' ) },
				{ value: 'portrait', label: __( 'Portrait', 'rotascore-live-scores-widget' ) },
			] ) );
		} else {
			const modules = [ 'score', 'momentum', 'xg', 'shots', 'stats' ];
			const moduleLabels = {
				score: __( 'Score', 'rotascore-live-scores-widget' ),
				momentum: __( 'Attack momentum', 'rotascore-live-scores-widget' ),
				xg: __( 'Expected goals (xG)', 'rotascore-live-scores-widget' ),
				shots: __( 'Shot map', 'rotascore-live-scores-widget' ),
				stats: __( 'Statistics', 'rotascore-live-scores-widget' ),
			};
			fields.push( el( TextControl, noMargin( {
				key: 'match',
				label: __( 'Match link or ID', 'rotascore-live-scores-widget' ),
				help: __( 'Open the match on Rotascore and paste its address here.', 'rotascore-live-scores-widget' ),
				value: x.match || '',
				onChange: ( value ) => put( { match: value.trim() } ),
			} ) ) );
			// No module chosen means all of them, so an empty list shows every switch on.
			modules.forEach( ( name ) => fields.push( toggle( 'module-' + name, moduleLabels[ name ], ! x.modules || listHas( x.modules, name ), ( value ) => {
				const next = listToggle( x.modules || modules.join( ',' ), name, value, modules );
				put( { modules: next === modules.join( ',' ) ? '' : next } );
			} ) ) );
		}

		fields.push(
			select( 'rel', __( 'Source link', 'rotascore-live-scores-widget' ), [
				{ value: '', label: __( 'Normal link', 'rotascore-live-scores-widget' ) },
				{ value: 'nofollow', label: 'nofollow' },
				{ value: 'sponsored', label: 'sponsored' },
				{ value: 'ugc', label: 'ugc' },
			], __( 'The widget always names Rotascore as its source. You choose how the link is marked.', 'rotascore-live-scores-widget' ) ),
			toggle( 'cite', __( 'Show a "cite" button', 'rotascore-live-scores-widget' ), x.cite === '1', ( value ) => put( { cite: value ? '1' : '' } ) )
		);
		return el( wp.element.Fragment, null, fields );
	}

	/** Every option of the widget. Used inside the block sidebar and on the admin page. */
	function WidgetFields( props ) {
		const attrs = props.attrs;
		const set = props.set;
		const type = attrs.type;
		const names = attrs.names || {};

		const widthOptions = [
			{ value: '', label: __( 'Auto (fills the content area)', 'rotascore-live-scores-widget' ) },
			{ value: '320', label: '320 px' },
			{ value: '400', label: '400 px' },
			{ value: '480', label: '480 px' },
			{ value: '720', label: '720 px' },
			{ value: 'full', label: __( 'Full width', 'rotascore-live-scores-widget' ) },
		];

		return el(
			wp.element.Fragment,
			null,
			el(
				SelectControl,
				noMargin( {
					label: __( 'Widget', 'rotascore-live-scores-widget' ),
					value: type,
					options: [
						{ value: 'standings', label: __( 'League standings', 'rotascore-live-scores-widget' ) },
						{ value: 'scorers', label: __( 'Top scorers', 'rotascore-live-scores-widget' ) },
						{ value: 'matches', label: __( 'Fixtures and live scores', 'rotascore-live-scores-widget' ) },
						{ value: 'match', label: __( 'Single match', 'rotascore-live-scores-widget' ) },
						{ value: 'team', label: __( 'Team matches', 'rotascore-live-scores-widget' ) },
						{ value: 'players', label: __( 'Player statistics table', 'rotascore-live-scores-widget' ) },
						{ value: 'transfers', label: __( 'Transfer centre', 'rotascore-live-scores-widget' ) },
						{ value: 'analysis', label: __( 'Live match analysis', 'rotascore-live-scores-widget' ) },
						{ value: 'card', label: __( 'Share card', 'rotascore-live-scores-widget' ) },
					],
					// The options of the newer types belong to one type.
					onChange: ( value ) => set( { type: value, x: {} } ),
				} )
			),
			isX( type )
				? el( XFields, { key: 'x-' + type, attrs, set } )
				: type === 'matches'
				? el( EntityPicker, {
					key: 'leagues-multi',
					kind: 'leagues',
					multiple: true,
					max: 10,
					label: __( 'Leagues (up to 10)', 'rotascore-live-scores-widget' ),
					searchLabel: __( 'Search leagues', 'rotascore-live-scores-widget' ),
					placeholder: __( 'Search a league, for example Premier League', 'rotascore-live-scores-widget' ),
					locale: attrs.lang,
					value: leagueIds( attrs ),
					names,
					onChange: ( ids, nextNames ) => set( { leagues: ids.join( ',' ), id: '', names: nextNames } ),
				} )
				: type === 'match'
					? el(
						TextControl,
						noMargin( {
							key: 'match-id',
							label: __( 'Match link or ID', 'rotascore-live-scores-widget' ),
							help: __( 'Open the match on Rotascore and paste its address here.', 'rotascore-live-scores-widget' ),
							value: attrs.id || '',
							onChange: ( value ) => set( { id: value.trim() } ),
						} )
					)
				: type === 'standings' || type === 'scorers'
					? el( EntityPicker, {
						key: 'league-single',
						kind: 'leagues',
						multiple: false,
						label: __( 'League', 'rotascore-live-scores-widget' ),
						searchLabel: __( 'Search leagues', 'rotascore-live-scores-widget' ),
						placeholder: __( 'Search a league, for example Premier League', 'rotascore-live-scores-widget' ),
						locale: attrs.lang,
						value: attrs.id ? [ attrs.id ] : [],
						names,
						onChange: ( ids, nextNames ) => set( { id: ids[ 0 ] || '', names: nextNames } ),
					} )
					: el( EntityPicker, {
						key: 'team-single',
						kind: 'teams',
						multiple: false,
						label: __( 'Team', 'rotascore-live-scores-widget' ),
						searchLabel: __( 'Search teams', 'rotascore-live-scores-widget' ),
						placeholder: __( 'Search a team, for example Arsenal', 'rotascore-live-scores-widget' ),
						locale: attrs.lang,
						value: attrs.id ? [ attrs.id ] : [],
						names,
						onChange: ( ids, nextNames ) => set( { id: ids[ 0 ] || '', names: nextNames } ),
					} ),
			type === 'matches' && attrs.live !== true
				? el(
					SelectControl,
					noMargin( {
						label: __( 'Day', 'rotascore-live-scores-widget' ),
						help: __( 'Today follows each visitor. Yesterday and tomorrow are fixed when the page is generated, so a cached page can show an outdated day.', 'rotascore-live-scores-widget' ),
						value: attrs.day,
						options: [
							{ value: 'today', label: __( 'Today', 'rotascore-live-scores-widget' ) },
							{ value: 'yesterday', label: __( 'Yesterday', 'rotascore-live-scores-widget' ) },
							{ value: 'tomorrow', label: __( 'Tomorrow', 'rotascore-live-scores-widget' ) },
						],
						onChange: ( value ) => set( { day: value } ),
					} )
				)
				: null,
			el(
				SelectControl,
				noMargin( {
					label: __( 'Language', 'rotascore-live-scores-widget' ),
					value: attrs.lang,
					options: LOCALES.map( ( item ) => ( { value: item[ 0 ], label: item[ 1 ] } ) ),
					onChange: ( value ) => set( { lang: value } ),
				} )
			),
			el(
				SelectControl,
				noMargin( {
					label: __( 'Theme', 'rotascore-live-scores-widget' ),
					value: attrs.theme,
					options: [
						{ value: 'auto', label: __( 'Auto (follows your site)', 'rotascore-live-scores-widget' ) },
						{ value: 'light', label: __( 'Light', 'rotascore-live-scores-widget' ) },
						{ value: 'dark', label: __( 'Dark', 'rotascore-live-scores-widget' ) },
					],
					onChange: ( value ) => set( { theme: value } ),
				} )
			),
			el(
				SelectControl,
				noMargin( {
					label: __( 'Width', 'rotascore-live-scores-widget' ),
					value: attrs.width || '',
					options: widthOptions,
					onChange: ( value ) => set( { width: value } ),
				} )
			),
			! isX( type ) && type !== 'matches' && type !== 'match'
				? el(
					TextControl,
					noMargin( {
						label: type === 'scorers' ? __( 'Rows (0 = 10)', 'rotascore-live-scores-widget' ) : __( 'Rows (0 = all)', 'rotascore-live-scores-widget' ),
						type: 'number',
						min: 0,
						max: 30,
						value: attrs.rows,
						onChange: ( value ) => set( { rows: Math.max( 0, Math.min( 30, parseInt( value, 10 ) || 0 ) ) } ),
					} )
				)
				: null,
			type === 'standings' || type === 'team'
				? el( EntityPicker, {
					key: 'highlight',
					kind: 'teams',
					multiple: false,
					label: __( 'Highlight a team', 'rotascore-live-scores-widget' ),
					searchLabel: __( 'Search teams to highlight', 'rotascore-live-scores-widget' ),
					placeholder: __( 'Search a team to draw in bold', 'rotascore-live-scores-widget' ),
					locale: attrs.lang,
					value: attrs.highlight ? [ attrs.highlight ] : [],
					names,
					onChange: ( ids, nextNames ) => set( { highlight: ids[ 0 ] || '', names: nextNames } ),
				} )
				: null,
			type !== 'match'
				? el(
					ToggleControl,
					noMargin( {
						label: isX( type ) ? __( 'Show player and team images', 'rotascore-live-scores-widget' ) : __( 'Show team logos', 'rotascore-live-scores-widget' ),
						checked: attrs.logos !== false,
						onChange: ( value ) => set( { logos: value } ),
					} )
				)
				: null,
			type === 'matches'
				? el(
					ToggleControl,
					noMargin( {
						label: __( 'Live matches only', 'rotascore-live-scores-widget' ),
						help: __( 'Shows only the matches being played right now, and hides the day buttons.', 'rotascore-live-scores-widget' ),
						checked: attrs.live === true,
						onChange: ( value ) => set( { live: value } ),
					} )
				)
				: null,
			isX( type )
				? null
				: el(
					ToggleControl,
					noMargin( {
						label: __( 'Let visitors change language, league and theme', 'rotascore-live-scores-widget' ),
						checked: attrs.controls !== false,
						onChange: ( value ) => set( { controls: value } ),
					} )
				)
		);
	}

	window.RotascoreLSW = {
		LOCALES,
		DEFAULTS,
		XTYPES,
		isX,
		xOptions,
		buildSrc,
		buildShortcode,
		isConfigured,
		matchId,
		leagueIds,
		EntityPicker,
		Preview,
		WidgetFields,
		noMargin,
	};
}( window.wp ) );
