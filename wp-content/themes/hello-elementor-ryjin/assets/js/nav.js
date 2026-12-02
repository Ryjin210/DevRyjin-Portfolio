( function () {
	'use strict';
	var bar = document.querySelector( '.rj-bar' );
	if ( ! bar ) { return; }
	var btn = bar.querySelector( '.rj-burger' );
	var nav = document.getElementById( 'rj-nav' );
	var prog = bar.querySelector( '.rj-bar__progress i' );

	/* Mobile menu */
	function set( open ) {
		if ( ! nav || ! btn ) { return; }
		nav.classList.toggle( 'is-open', open );
		btn.setAttribute( 'aria-expanded', open ? 'true' : 'false' );
	}
	if ( nav && btn ) {
		btn.addEventListener( 'click', function () { set( btn.getAttribute( 'aria-expanded' ) !== 'true' ); } );
		document.addEventListener( 'keydown', function ( e ) {
			if ( 'Escape' === e.key && btn.getAttribute( 'aria-expanded' ) === 'true' ) { set( false ); btn.focus(); }
		} );
		nav.addEventListener( 'click', function ( e ) { if ( e.target.closest( 'a' ) ) { set( false ); } } );
		document.addEventListener( 'click', function ( e ) {
			if ( btn.getAttribute( 'aria-expanded' ) === 'true' && ! bar.contains( e.target ) ) { set( false ); }
		} );
	}

	/* Section tracking + sliding indicator (offset* values are layout units, so CSS zoom does not skew them) */
	var links = nav ? Array.prototype.slice.call( nav.querySelectorAll( 'a[href*="#"]' ) ) : [];
	var targets = links.map( function ( a ) {
		var h = a.getAttribute( 'href' );
		var id = h.slice( h.indexOf( '#' ) + 1 );
		return id ? document.getElementById( id ) : null;
	} );
	var ind = null, active = -1;
	if ( links.length ) {
		ind = document.createElement( 'span' );
		ind.className = 'rj-nav__ind';
		ind.setAttribute( 'aria-hidden', 'true' );
		nav.insertBefore( ind, nav.firstChild );
	}
	function place( a ) {
		if ( ! ind ) { return; }
		if ( ! a ) { ind.classList.remove( 'is-on' ); return; }
		var x = a.offsetLeft, y = a.offsetTop;
		var p = a.offsetParent;
		while ( p && p !== nav ) { x += p.offsetLeft; y += p.offsetTop; p = p.offsetParent; }
		ind.style.width = a.offsetWidth + 'px';
		ind.style.height = a.offsetHeight + 'px';
		ind.style.transform = 'translate(' + x + 'px,' + y + 'px)';
		ind.classList.add( 'is-on' );
	}
	function setActive( i ) {
		if ( i === active ) { return; }
		active = i;
		links.forEach( function ( a, n ) {
			a.classList.toggle( 'is-active', n === i );
			if ( n === i ) { a.setAttribute( 'aria-current', 'location' ); } else { a.removeAttribute( 'aria-current' ); }
		} );
		place( i >= 0 ? links[ i ] : null );
	}
	if ( ind ) {
		links.forEach( function ( a ) {
			a.addEventListener( 'mouseenter', function () { place( a ); } );
			a.addEventListener( 'focus', function () { place( a ); } );
		} );
		nav.addEventListener( 'mouseleave', function () { place( active >= 0 ? links[ active ] : null ); } );
		window.addEventListener( 'resize', function () { place( active >= 0 ? links[ active ] : null ); } );
		if ( document.fonts && document.fonts.ready ) { document.fonts.ready.then( function () { place( active >= 0 ? links[ active ] : null ); } ); }
	}

	/* Scroll: compact pill, read progress, current section */
	var ticking = false;
	function update() {
		ticking = false;
		var y = window.pageYOffset || document.documentElement.scrollTop;
		bar.classList.toggle( 'is-compact', y > 40 );
		if ( prog ) {
			var max = document.documentElement.scrollHeight - window.innerHeight;
			prog.parentNode.style.opacity = max > 0 ? '1' : '0';
			prog.style.setProperty( '--p', max > 0 ? Math.min( 1, Math.max( 0, y / max ) ).toFixed(4) : 0 );
		}
		if ( links.length ) {
			var line = window.innerHeight * 0.4, cur = -1;
			targets.forEach( function ( t, n ) { if ( t && t.getBoundingClientRect().top <= line ) { cur = n; } } );
			setActive( cur );
		}
	}
	function onScroll() { if ( ! ticking ) { ticking = true; requestAnimationFrame( update ); } }
	window.addEventListener( 'scroll', onScroll, { passive: true } );
	window.addEventListener( 'resize', onScroll );
	update();

	/* Smooth scroll for in-page anchors (nav, buttons, footer). Instant when reduced motion is on. */
	var mqRm = window.matchMedia( '(prefers-reduced-motion: reduce)' );
	document.addEventListener( 'click', function ( e ) {
		if ( e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ) { return; }
		var a = e.target.closest && e.target.closest( 'a[href*="#"]' );
		if ( ! a || ( a.target && a.target !== '_self' ) ) { return; }
		var u;
		try { u = new URL( a.href, location.href ); } catch ( err ) { return; }
		if ( u.origin !== location.origin || u.pathname !== location.pathname || u.search !== location.search || u.hash.length < 2 ) { return; }
		var t = document.getElementById( decodeURIComponent( u.hash.slice( 1 ) ) );
		if ( ! t ) { return; }
		e.preventDefault();
		var off = parseFloat( getComputedStyle( t ).scrollMarginTop ) || 0;
		var top = t.getBoundingClientRect().top + ( window.pageYOffset || document.documentElement.scrollTop ) - off;
		window.scrollTo( { top: Math.max( 0, top ), behavior: mqRm.matches ? 'auto' : 'smooth' } );
		if ( history.pushState && location.hash !== u.hash ) { history.pushState( null, '', u.hash ); }
		if ( ! t.hasAttribute( 'tabindex' ) ) { t.setAttribute( 'tabindex', '-1' ); }
		try { t.focus( { preventScroll: true } ); } catch ( err2 ) {}
	} );
} )();
