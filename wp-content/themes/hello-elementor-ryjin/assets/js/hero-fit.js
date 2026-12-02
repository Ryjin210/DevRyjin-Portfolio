( function () {
	// Make header + hero + tag strip exactly fill the first screen (desktop). Measures the real layout, so it does
	// not depend on how a browser treats vh inside the zoomed page. The CSS min-height is the no-JS fallback.
	var hero = document.querySelector( '.rj-hero' );
	var strip = document.querySelector( '.rj-strip' );
	var PAD = 60; // leave a little room so the strip is never clipped (the gap below is the empty top of the About section)
	var mq = window.matchMedia( '(min-width: 981px) and (min-height: 560px)' );
	if ( ! hero || ! strip ) {
		return;
	}
	function bottom() {
		return strip.getBoundingClientRect().bottom + window.pageYOffset;
	}
	function fit() {
		if ( ! mq.matches ) {
			hero.style.minHeight = '';
			return;
		}
		hero.style.minHeight = '2000px';
		var a = bottom();
		hero.style.minHeight = '2100px';
		var b = bottom();
		var k = ( b - a ) / 100; // rendered pixels per unit of min-height (the page zoom)
		if ( k < 0.2 ) {
			hero.style.minHeight = '';
			return;
		}
		var m = 2000 + ( window.innerHeight - PAD - a ) / k;
		hero.style.minHeight = Math.max( 0, Math.min( 1600, m ) ).toFixed( 1 ) + 'px';
	}
	var timer;
	function later() {
		clearTimeout( timer );
		timer = setTimeout( fit, 120 );
	}
	fit();
	window.addEventListener( 'resize', later );
	window.addEventListener( 'load', fit );
	if ( document.fonts && document.fonts.ready ) {
		document.fonts.ready.then( fit );
	}
} )();