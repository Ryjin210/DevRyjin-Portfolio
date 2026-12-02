/* Work showcase: a numbered project index on the left drives a large website preview on the right. */
( function () {
	'use strict';
	var root = document.querySelector( '[data-rj-wk]' );
	if ( ! root ) { return; }
	var tabs = Array.prototype.slice.call( root.querySelectorAll( '.rj-wk__tab' ) );
	var panels = Array.prototype.slice.call( root.querySelectorAll( '.rj-wk__panel' ) );
	var counter = root.querySelector( '[data-rj-wk-n]' );
	var playBtn = root.querySelector( '[data-rj-wk-play]' );
	if ( ! tabs.length ) { return; }

	var mqSmall = window.matchMedia( '(max-width: 980px)' );
	var mqReduce = window.matchMedia( '(prefers-reduced-motion: reduce)' );
	var pinEl = root.parentNode && root.parentNode.classList.contains( 'rj-wk-pin' ) ? root.parentNode : null;
	var track = pinEl && pinEl.parentNode.hasAttribute( 'data-rj-wk-track' ) ? pinEl.parentNode : null;
	var mqPin = window.matchMedia( '(min-width: 981px) and (min-height: 720px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)' );
	var STEP = 0.36, TOP = 104;
	function place() {
		var h = pinEl.getBoundingClientRect().height, z = h / ( pinEl.offsetHeight || h ) || 1;
		TOP = Math.max( 92, Math.round( ( window.innerHeight - h ) / 2 ) );
		track.style.setProperty( '--pin-top', ( TOP / z ) + 'px' );
		track.style.setProperty( '--pin-h', ( h + tabs.length * STEP * window.innerHeight ) + 'px' );
	}
	var current = 0, manualPause = false, hover = false, away = false, pinned = false;

	function still() { return mqSmall.matches || mqReduce.matches || pinned; }
	function sync() {
		root.classList.toggle( 'is-still', still() );
		root.classList.toggle( 'is-paused', manualPause || hover || away || document.hidden );
	}
	function load( n ) {
		var p = panels[ ( n + panels.length ) % panels.length ];
		var img = p && p.querySelector( 'img[data-src]' );
		if ( img ) { img.src = img.getAttribute( 'data-src' ); img.removeAttribute( 'data-src' ); }
	}
	function restartRail( tab ) {
		var rail = tab.querySelector( '.rj-wk__rail i' );
		if ( ! rail ) { return; }
		rail.style.animation = 'none';
		void rail.offsetWidth;
		rail.style.animation = '';
	}
	function select( i, focus, user ) {
		i = ( i + tabs.length ) % tabs.length;
		tabs.forEach( function ( t, n ) {
			var on = n === i;
			t.classList.toggle( 'is-active', on );
			t.setAttribute( 'aria-selected', on ? 'true' : 'false' );
			t.tabIndex = on ? 0 : -1;
			if ( panels[ n ] ) { panels[ n ].classList.toggle( 'is-active', on ); }
		} );
		current = i;
		if ( counter ) { counter.textContent = ( '0' + ( i + 1 ) ).slice( -2 ); }
		load( i ); load( i + 1 );
		restartRail( tabs[ i ] );
		if ( focus ) { tabs[ i ].focus(); }
		if ( user && mqSmall.matches ) {
			var list = tabs[ i ].parentNode;
			list.scrollTo( { left: tabs[ i ].offsetLeft - ( list.clientWidth - tabs[ i ].offsetWidth ) / 2, behavior: mqReduce.matches ? 'auto' : 'smooth' } );
		}
	}

	function span() { return track.getBoundingClientRect().height - pinEl.getBoundingClientRect().height; }
	function go( i, focus ) {
		i = ( i + tabs.length ) % tabs.length;
		if ( ! pinned ) { select( i, focus, true ); return; }
		var top = track.getBoundingClientRect().top + window.pageYOffset - TOP;
		window.scrollTo( { top: top + ( ( i + 0.5 ) / tabs.length ) * span(), behavior: 'smooth' } );
		if ( focus ) { tabs[ i ].focus( { preventScroll: true } ); }
	}
	function pinUpdate() {
		if ( ! pinned ) { return; }
		var total = span();
		var raw = ( TOP - track.getBoundingClientRect().top ) / total;
		var p = Math.max( 0, Math.min( 0.9999, raw ) );
		var i = Math.floor( p * tabs.length );
		if ( i !== current ) { select( i, false, false ); }
		root.style.setProperty( '--pp', ( p * tabs.length - i ).toFixed( 3 ) );
	}
	function setPin() {
		var want = !! track && mqPin.matches;
		if ( want === pinned ) { if ( pinned ) { place(); } return; }
		pinned = want;
		root.classList.toggle( 'is-pin', want );
		if ( track ) { track.classList.toggle( 'is-pin', want ); }
		if ( want ) { place(); pinUpdate(); }
		else { root.style.removeProperty( '--pp' ); if ( track ) { track.style.removeProperty( '--pin-h' ); track.style.removeProperty( '--pin-top' ); } }
		sync();
	}

	tabs.forEach( function ( t, n ) {
		t.addEventListener( 'click', function () { go( n, false ); } );
		t.addEventListener( 'mouseenter', function () { load( n ); } );
		t.addEventListener( 'focus', function () { load( n ); } );
		t.addEventListener( 'keydown', function ( e ) {
			var k = e.key, d = 0;
			if ( 'ArrowDown' === k || 'ArrowRight' === k ) { d = 1; } else if ( 'ArrowUp' === k || 'ArrowLeft' === k ) { d = -1; }
			if ( d ) { e.preventDefault(); go( n + d, true ); }
			if ( 'Home' === k ) { e.preventDefault(); go( 0, true ); }
			if ( 'End' === k ) { e.preventDefault(); go( tabs.length - 1, true ); }
		} );
		var rail = t.querySelector( '.rj-wk__rail i' );
		if ( rail ) {
			rail.addEventListener( 'animationend', function () { if ( t.classList.contains( 'is-active' ) && ! still() ) { select( n + 1, false, false ); } } );
		}
	} );

	if ( playBtn ) {
		playBtn.addEventListener( 'click', function () {
			manualPause = ! manualPause;
			playBtn.setAttribute( 'aria-pressed', manualPause ? 'true' : 'false' );
			playBtn.setAttribute( 'aria-label', manualPause ? 'Start automatic rotation' : 'Pause automatic rotation' );
			sync();
		} );
	}
	root.addEventListener( 'mouseenter', function () { hover = true; sync(); } );
	root.addEventListener( 'mouseleave', function () { hover = false; sync(); } );
	root.addEventListener( 'focusin', function () { hover = true; sync(); } );
	root.addEventListener( 'focusout', function () { hover = false; sync(); } );
	document.addEventListener( 'visibilitychange', sync );
	if ( mqSmall.addEventListener ) { mqSmall.addEventListener( 'change', sync ); mqReduce.addEventListener( 'change', sync ); }
	if ( 'IntersectionObserver' in window ) {
		new IntersectionObserver( function ( en ) {
			away = ! en[0].isIntersecting;
			if ( ! away ) { restartRail( tabs[ current ] ); }
			sync();
		}, { threshold: 0.3 } ).observe( root );
	}
	if ( 'IntersectionObserver' in window ) {
		var once = new IntersectionObserver( function ( en ) {
			if ( en[0].isIntersecting ) { load( 1 ); once.disconnect(); }
		}, { rootMargin: '300px' } );
		once.observe( root );
	}
	sync();
	if ( track ) {
		mqPin.addEventListener && mqPin.addEventListener( 'change', setPin );
		window.addEventListener( 'resize', setPin );
		window.addEventListener( 'scroll', pinUpdate, { passive: true } );
		setPin();
	}
} )();
