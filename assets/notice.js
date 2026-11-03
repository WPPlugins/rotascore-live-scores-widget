/* Stores the permanent dismissal when the X of the Rotascore admin notice is clicked. */
( function () {
	'use strict';
	document.addEventListener( 'click', function ( event ) {
		var button = event.target.closest ? event.target.closest( '.rotascore-lsw-credit-notice .notice-dismiss' ) : null;
		if ( ! button || typeof window.ajaxurl === 'undefined' ) {
			return;
		}
		var notice = button.closest( '.rotascore-lsw-credit-notice' );
		var body = new URLSearchParams();
		body.set( 'action', 'rotascore_lsw_credit_notice' );
		body.set( 'nonce', notice.getAttribute( 'data-nonce' ) || '' );
		fetch( window.ajaxurl, { method: 'POST', credentials: 'same-origin', body: body } );
	} );
}() );
