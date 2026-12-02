/* Command palette, live performance readout, small interactive touches. No dependencies. */
( function () {
	'use strict';
	var D = window.rjData || {};
	var doc = document, root = doc.documentElement, shell = doc.querySelector( '.rj' );
	if ( ! shell ) { return; }
	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	var fine = window.matchMedia( '(hover: hover) and (pointer: fine)' ).matches;
	var conn = navigator.connection || {};
	var lite = reduce || ! fine || conn.saveData || ( navigator.deviceMemory && navigator.deviceMemory < 4 ) || ( navigator.hardwareConcurrency && navigator.hardwareConcurrency < 4 );
	root.classList.add( lite ? 'rj-lite' : 'rj-full' );
	if ( lite && ! reduce && ! conn.saveData ) { root.classList.add( 'rj-drift' ); }
	var isMac = /Mac|iPhone|iPad/.test( navigator.platform || '' );

	function el( tag, cls, text ) {
		var n = doc.createElement( tag );
		if ( cls ) { n.className = cls; }
		if ( text ) { n.textContent = text; }
		return n;
	}
	function copy( text, done ) {
		if ( navigator.clipboard && navigator.clipboard.writeText ) {
			navigator.clipboard.writeText( text ).then( function () { done( true ); }, function () { done( false ); } );
		} else { done( false ); }
	}

	/* ---------- Command palette ---------- */
	var onHome = !! doc.getElementById( 'work' );
	var items = [];
	( D.sections || [] ).forEach( function ( s ) {
		items.push( { g: 'Go to', t: s.t, k: 'Section', run: function () {
			var target = doc.getElementById( s.id );
			if ( onHome && target ) { target.scrollIntoView( { behavior: reduce ? 'auto' : 'smooth', block: 'start' } ); } else { location.href = D.home + '#' + s.id; }
		} } );
	} );
	( D.projects || [] ).forEach( function ( p ) {
		items.push( { g: 'Case studies', t: p.t, k: p.k || 'Project', run: function () { location.href = p.u; } } );
	} );
	if ( D.call ) { items.push( { g: 'Actions', t: 'Book a call', k: 'Opens Calendly', run: function () { window.open( D.call, '_blank', 'noopener' ); } } ); }
	if ( D.email ) {
		items.push( { g: 'Actions', t: 'Copy email address', k: D.email, keep: true, run: function ( row ) {
			copy( D.email, function ( ok ) { row.querySelector( '.rj-cmd__k' ).textContent = ok ? 'Copied to clipboard' : D.email; } );
		} } );
		items.push( { g: 'Actions', t: 'Send an email', k: 'Opens your mail app', run: function () { location.href = 'mailto:' + D.email; } } );
	}
	if ( ! onHome && D.home ) { items.unshift( { g: 'Go to', t: 'Home', k: 'Page', run: function () { location.href = D.home; } } ); }

	var dlg, input, list, rows = [], sel = 0;
	function build() {
		dlg = el( 'dialog', 'rj-cmd' );
		dlg.setAttribute( 'aria-label', 'Command menu' );
		var box = el( 'div', 'rj-cmd__box' );
		var top = el( 'div', 'rj-cmd__top' );
		input = el( 'input', 'rj-cmd__in' );
		input.type = 'text';
		input.placeholder = 'Jump to a section, a project, or an action';
		input.setAttribute( 'role', 'combobox' );
		input.setAttribute( 'aria-expanded', 'true' );
		input.setAttribute( 'aria-controls', 'rj-cmd-list' );
		input.setAttribute( 'aria-autocomplete', 'list' );
		input.setAttribute( 'aria-label', 'Search commands' );
		input.autocomplete = 'off';
		input.spellcheck = false;
		top.appendChild( input );
		top.appendChild( el( 'kbd', 'rj-cmd__esc', 'Esc' ) );
		list = el( 'div', 'rj-cmd__list' );
		list.id = 'rj-cmd-list';
		list.setAttribute( 'role', 'listbox' );
		var foot = el( 'div', 'rj-cmd__foot' );
		foot.innerHTML = '<span><kbd>&uarr;</kbd><kbd>&darr;</kbd> move</span><span><kbd>Enter</kbd> select</span><span><kbd>Esc</kbd> close</span>';
		box.appendChild( top ); box.appendChild( list ); box.appendChild( foot );
		dlg.appendChild( box );
		shell.appendChild( dlg );
		input.addEventListener( 'input', function () { render( input.value ); } );
		input.addEventListener( 'keydown', function ( e ) {
			if ( 'ArrowDown' === e.key ) { e.preventDefault(); mark( sel + 1 ); }
			else if ( 'ArrowUp' === e.key ) { e.preventDefault(); mark( sel - 1 ); }
			else if ( 'Enter' === e.key ) { e.preventDefault(); if ( rows[ sel ] ) { fire( rows[ sel ] ); } }
		} );
		dlg.addEventListener( 'click', function ( e ) { if ( e.target === dlg ) { dlg.close(); } } );
	}
	function fire( row ) {
		var it = row._it;
		if ( ! it.keep ) { dlg.close(); }
		it.run( row );
	}
	function mark( n ) {
		if ( ! rows.length ) { return; }
		sel = ( n + rows.length ) % rows.length;
		rows.forEach( function ( r, i ) { r.setAttribute( 'aria-selected', i === sel ? 'true' : 'false' ); } );
		input.setAttribute( 'aria-activedescendant', rows[ sel ].id );
		rows[ sel ].scrollIntoView( { block: 'nearest' } );
	}
	function render( q ) {
		var words = q.toLowerCase().split( /\s+/ ).filter( Boolean );
		list.textContent = '';
		rows = [];
		var group = '';
		items.forEach( function ( it ) {
			var hay = ( it.t + ' ' + it.g + ' ' + it.k ).toLowerCase();
			if ( ! words.every( function ( w ) { return hay.indexOf( w ) > -1; } ) ) { return; }
			if ( it.g !== group ) { group = it.g; list.appendChild( el( 'div', 'rj-cmd__g', group ) ); }
			var row = el( 'div', 'rj-cmd__row' );
			row.id = 'rj-cmd-o' + rows.length;
			row.setAttribute( 'role', 'option' );
			row._it = it;
			row.appendChild( el( 'span', 'rj-cmd__t', it.t ) );
			row.appendChild( el( 'span', 'rj-cmd__k', it.k ) );
			row.addEventListener( 'click', function () { fire( row ); } );
			row.addEventListener( 'mousemove', function () { var i = rows.indexOf( row ); if ( i !== sel ) { mark( i ); } } );
			list.appendChild( row );
			rows.push( row );
		} );
		if ( ! rows.length ) { list.appendChild( el( 'div', 'rj-cmd__none', 'Nothing matches that.' ) ); }
		sel = 0;
		mark( 0 );
	}
	function openCmd() {
		if ( ! items.length || typeof HTMLDialogElement === 'undefined' ) { return; }
		if ( ! dlg ) { build(); }
		if ( dlg.open ) { dlg.close(); return; }
		input.value = '';
		render( '' );
		dlg.showModal();
		input.focus();
	}
	doc.addEventListener( 'keydown', function ( e ) {
		if ( ( e.ctrlKey || e.metaKey ) && ! e.altKey && ! e.shiftKey && 'k' === e.key.toLowerCase() ) { e.preventDefault(); openCmd(); }
	} );
	var bar = doc.querySelector( '.rj-bar' );
	var cta = bar && bar.querySelector( '.rj-pill' );
	if ( bar && cta && items.length ) {
		var hint = el( 'button', 'rj-kbd' );
		hint.type = 'button';
		hint.title = 'Open command menu';
		hint.setAttribute( 'aria-keyshortcuts', isMac ? 'Meta+K' : 'Control+K' );
		hint.appendChild( el( 'span', '', 'Menu' ) );
		hint.appendChild( el( 'kbd', '', isMac ? '⌘K' : 'Ctrl K' ) );
		hint.addEventListener( 'click', openCmd );
		var end = el( 'span', 'rj-bar__end' );
		bar.insertBefore( end, cta );
		end.appendChild( hint );
		end.appendChild( cta );
	}

	/* ---------- Live performance readout ---------- */
	var perf = doc.querySelector( '[data-rj-perf]' );
	if ( perf && 'PerformanceObserver' in window && performance.getEntriesByType ) {
		var lcp = null, cls = 0, hasCls = false;
		var put = function ( k, v ) { var d = perf.querySelector( '[data-k="' + k + '"]' ); if ( d ) { d.textContent = v; } };
		var drop = function ( k ) { var c = perf.querySelector( '[data-c="' + k + '"]' ); if ( c ) { c.hidden = true; } };
		var paint = function () {
			if ( null !== lcp ) { put( 'lcp', ( lcp / 1000 ).toFixed( 2 ) + ' s' ); }
			if ( hasCls ) { put( 'cls', cls.toFixed( 2 ) ); }
			var res = performance.getEntriesByType( 'resource' ), nav = performance.getEntriesByType( 'navigation' )[0];
			var bytes = nav ? ( nav.encodedBodySize || 0 ) : 0;
			res.forEach( function ( r ) { bytes += r.encodedBodySize || 0; } );
			if ( bytes > 0 ) { put( 'kb', bytes > 1048576 ? ( bytes / 1048576 ).toFixed( 2 ) + ' MB' : Math.round( bytes / 1024 ) + ' KB' ); } else { drop( 'kb' ); }
			put( 'req', String( res.length + 1 ) );
			perf.hidden = false;
		};
		var obs = [];
		try {
			var o1 = new PerformanceObserver( function ( l ) { var e = l.getEntries(); if ( e.length ) { lcp = e[ e.length - 1 ].startTime; } } );
			o1.observe( { type: 'largest-contentful-paint', buffered: true } );
			obs.push( o1 );
		} catch ( e ) { drop( 'lcp' ); }
		try {
			var o2 = new PerformanceObserver( function ( l ) { l.getEntries().forEach( function ( e ) { if ( ! e.hadRecentInput ) { cls += e.value; } } ); } );
			o2.observe( { type: 'layout-shift', buffered: true } );
			obs.push( o2 );
			hasCls = true;
		} catch ( e ) { drop( 'cls' ); }
		// Snapshot once, shortly after load: this is the initial page load, before anything lazy-loads on scroll.
		var first = function () {
			setTimeout( function () {
				obs.forEach( function ( o ) { if ( o.takeRecords ) { o.takeRecords(); } o.disconnect(); } );
				if ( null === lcp ) { drop( 'lcp' ); }
				paint();
			}, 1200 );
		};
		if ( 'complete' === doc.readyState ) { first(); } else { window.addEventListener( 'load', first ); }
	}

	/* ---------- Local time, copy email ---------- */
	var clock = doc.querySelector( '[data-rj-clock]' );
	if ( clock && window.Intl ) {
		try {
			var fmt = new Intl.DateTimeFormat( 'en-US', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit' } );
			var tickClock = function () { clock.textContent = fmt.format( new Date() ); };
			tickClock();
			setInterval( tickClock, 30000 );
			doc.querySelector( '[data-rj-clock-wrap]' ).hidden = false;
		} catch ( e ) {}
	}
	var copyBtn = doc.querySelector( '[data-rj-copy]' );
	if ( copyBtn && D.email && navigator.clipboard ) {
		var lab = copyBtn.querySelector( '[data-rj-copy-label]' ), back;
		copyBtn.hidden = false;
		copyBtn.addEventListener( 'click', function () {
			copy( D.email, function ( ok ) {
				lab.textContent = ok ? 'Copied' : D.email;
				clearTimeout( back );
				back = setTimeout( function () { lab.textContent = 'Copy email'; }, 1800 );
			} );
		} );
	}

	/* ---------- Tabs (personal projects) ---------- */
	Array.prototype.forEach.call( doc.querySelectorAll( '[data-rj-tabs]' ), function ( box ) {
		var tabs = Array.prototype.slice.call( box.querySelectorAll( '[role="tab"]' ) );
		var show = function ( i, focus ) {
			i = ( i + tabs.length ) % tabs.length;
			tabs.forEach( function ( t, n ) {
				var on = n === i;
				t.classList.toggle( 'is-active', on );
				t.setAttribute( 'aria-selected', on ? 'true' : 'false' );
				t.tabIndex = on ? 0 : -1;
				var p = doc.getElementById( t.getAttribute( 'aria-controls' ) );
				if ( p ) { p.hidden = ! on; }
			} );
			if ( focus ) { tabs[ i ].focus(); }
		};
		tabs.forEach( function ( t, n ) {
			t.addEventListener( 'click', function () { show( n ); } );
			t.addEventListener( 'keydown', function ( e ) {
				if ( 'ArrowRight' === e.key ) { e.preventDefault(); show( n + 1, true ); }
				if ( 'ArrowLeft' === e.key ) { e.preventDefault(); show( n - 1, true ); }
			} );
		} );
	} );

	/* ---------- Phones: "Read more" on personal project cards; swipe hint under the Skills carousel ---------- */
	Array.prototype.forEach.call( doc.querySelectorAll( '.rj-lab' ), function ( card ) {
		var chips = card.querySelector( '.rj-chips' );
		if ( ! chips ) { return; }
		var more = el( 'button', 'rj-lab__more' );
		var lab = el( 'span', '', 'Read more' );
		more.type = 'button';
		more.setAttribute( 'aria-expanded', 'false' );
		more.appendChild( lab );
		more.addEventListener( 'click', function () {
			var open = card.classList.toggle( 'is-open' );
			more.setAttribute( 'aria-expanded', open ? 'true' : 'false' );
			lab.textContent = open ? 'Show less' : 'Read more';
		} );
		chips.parentNode.insertBefore( more, chips );
	} );
	var rail = doc.querySelector( '#skills .rj-g3' );
	if ( rail && rail.children.length > 2 ) {
		var pages = Math.ceil( rail.children.length / 2 );
		var hint = el( 'div', 'rj-swipe' );
		var dots = el( 'span', 'rj-swipe__dots' );
		hint.setAttribute( 'aria-hidden', 'true' );
		hint.appendChild( el( 'span', '', 'Swipe' ) );
		for ( var d = 0; d < pages; d++ ) { dots.appendChild( el( 'i', 0 === d ? 'is-on' : '' ) ); }
		hint.appendChild( dots );
		rail.parentNode.insertBefore( hint, rail.nextSibling );
		var rq = false;
		rail.addEventListener( 'scroll', function () {
			if ( rq ) { return; }
			rq = true;
			requestAnimationFrame( function () {
				rq = false;
				var max = rail.scrollWidth - rail.clientWidth;
				var i = max > 0 ? Math.round( ( rail.scrollLeft / max ) * ( pages - 1 ) ) : 0;
				Array.prototype.forEach.call( dots.children, function ( n, k ) { n.classList.toggle( 'is-on', k === i ); } );
			} );
		}, { passive: true } );
	}

	/* ---------- Run looping animations only while their section is on screen ---------- */
	if ( 'IntersectionObserver' in window ) {
		var live = new IntersectionObserver( function ( en ) {
			en.forEach( function ( e ) { e.target.classList.toggle( 'is-live', e.isIntersecting ); } );
		}, { threshold: 0.15 } );
		[ 'systems', 'lab' ].forEach( function ( id ) { var s = doc.getElementById( id ); if ( s ) { live.observe( s ); } } );
		var heroLive = doc.querySelector( '.rj-hero' );
		if ( heroLive ) { live.observe( heroLive ); }
	}

	/* ---------- Case study link: let the preview frame morph into the case page ---------- */
	doc.addEventListener( 'click', function ( e ) {
		var go = e.target.closest && e.target.closest( '.rj-wk__go' );
		if ( ! go ) { return; }
		var frame = go.closest( '.rj-wk__panel' ).querySelector( '.rj-wk__frame' );
		if ( frame ) { frame.classList.add( 'is-vt' ); }
	} );
	window.addEventListener( 'pageshow', function () {
		Array.prototype.forEach.call( doc.querySelectorAll( '.rj-wk__frame.is-vt' ), function ( f ) { f.classList.remove( 'is-vt' ); } );
	} );

	/* ---------- Pointer effects (capable desktops only) ---------- */
	if ( ! lite ) {
		var hero = doc.querySelector( '.rj-hero' );
		if ( hero ) {
			var hx = 0, hy = 0, hq = false;
			hero.addEventListener( 'pointermove', function ( e ) {
				var r = hero.getBoundingClientRect(), z = r.width / hero.offsetWidth || 1;
				hx = ( e.clientX - r.left ) / z; hy = ( e.clientY - r.top ) / z;
				if ( ! hq ) {
					hq = true;
					requestAnimationFrame( function () {
						hq = false;
						hero.style.setProperty( '--mx', hx.toFixed( 0 ) + 'px' );
						hero.style.setProperty( '--my', hy.toFixed( 0 ) + 'px' );
						hero.style.setProperty( '--nx', ( hx / hero.offsetWidth - 0.5 ).toFixed( 3 ) );
						hero.style.setProperty( '--ny', ( hy / hero.offsetHeight - 0.5 ).toFixed( 3 ) );
						hero.classList.add( 'is-lit' );
					} );
				}
			} );
			hero.addEventListener( 'pointerleave', function () { hero.classList.remove( 'is-lit' ); hero.style.removeProperty( '--nx' ); hero.style.removeProperty( '--ny' ); } );
		}
		Array.prototype.forEach.call( doc.querySelectorAll( '.rj-hero .rj-pill, .rj-slab .rj-pill' ), function ( b ) {
			b.classList.add( 'rj-mag' );
			b.addEventListener( 'pointermove', function ( e ) {
				var r = b.getBoundingClientRect();
				var dx = ( e.clientX - ( r.left + r.width / 2 ) ) / r.width, dy = ( e.clientY - ( r.top + r.height / 2 ) ) / r.height;
				b.style.translate = ( dx * 10 ).toFixed( 1 ) + 'px ' + ( dy * 8 ).toFixed( 1 ) + 'px';
			} );
			b.addEventListener( 'pointerleave', function () { b.style.translate = ''; } );
		} );
	}

	/* ---------- For the curious ---------- */
	if ( window.console && console.log ) {
		console.log( '%cRyjin.%c  Hand-written WordPress theme. No page builder on this page, no JS framework, no animation library.\nPress ' + ( isMac ? 'Cmd' : 'Ctrl' ) + '+K for the command menu.', 'font:700 22px system-ui;color:#5E8DFF', 'font:13px system-ui;color:inherit' );
	}
} )();
