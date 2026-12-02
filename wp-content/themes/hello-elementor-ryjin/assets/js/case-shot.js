( function () {
	var stage = document.querySelector( '.rj-stage' );
	var shot = stage && stage.querySelector( '.rj-stage__shot' );
	if ( ! shot ) {
		return;
	}
	// Fade the logo into the screenshot as soon as the image is ready (if it never loads, the logo stays).
	function show() {
		stage.classList.add( 'is-shot' );
	}
	if ( shot.complete && shot.naturalWidth ) {
		show();
	} else {
		shot.addEventListener( 'load', show, { once: true } );
	}
} )();