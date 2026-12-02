( function () {
	var root = document.documentElement;
	var SEL = '.rj-sec .rj-wrap > .rj-eyebrow,.rj-sec .rj-wrap > .rj-h2,.rj-sec .rj-wrap > .rj-also,.rj-sec .rj-wrap > .rj-pill,.rj-sec .rj-wrap > .rj-wk-track,.rj-sec .rj-wrap > .rj-all,.rj-g3 > *,.rj-about__photo,.rj-about > div:last-child > *,.rj-row,.rj-slab,.rj-strip__inner';
	var fine = window.matchMedia( '(min-width: 981px) and (hover: hover) and (pointer: fine)' );

	// Scroll reveals (the head script only sets .rj-js when this is allowed).
	if ( root.classList.contains( 'rj-js' ) && 'IntersectionObserver' in window ) {
		var els = document.querySelectorAll( SEL );
		els.forEach( function ( el ) {
			var parent = el.parentElement;
			var i = 0;
			if ( parent && ( parent.classList.contains( 'rj-g3' ) || parent.classList.contains( 'rj-log' ) || parent.parentElement && parent.parentElement.classList.contains( 'rj-about' ) ) ) {
				i = Array.prototype.indexOf.call( parent.children, el );
			}
			if ( i ) {
				el.style.setProperty( '--d', Math.min( i * 0.09, 0.45 ) + 's' );
			}
		} );
		var io = new IntersectionObserver( function ( entries ) {
			entries.forEach( function ( e ) {
				if ( e.isIntersecting ) {
					e.target.classList.add( 'is-in' );
					io.unobserve( e.target );
				}
			} );
		}, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' } );
		els.forEach( function ( el ) { io.observe( el ); } );
	}

	// Subtle parallax on the hero cutout (desktop, motion allowed).
	var cut = document.querySelector( '.rj-panel__cutout' );
	var reduce = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
	if ( cut && ! reduce ) {
		var ticking = false;
		var update = function () {
			ticking = false;
			if ( ! fine.matches ) {
				cut.style.removeProperty( '--rj-py' );
				return;
			}
			var y = Math.min( window.scrollY, 700 );
			cut.style.setProperty( '--rj-py', ( y * 0.06 ).toFixed( 1 ) + 'px' );
		};
		window.addEventListener( 'scroll', function () {
			if ( ! ticking ) {
				ticking = true;
				window.requestAnimationFrame( update );
			}
		}, { passive: true } );
	}

	// Scroll-linked: headings fill in word by word; the Work preview frame grows into place.
	if ( root.classList.contains( 'rj-js' ) ) {
		var heads = [];
		document.querySelectorAll( '.rj-sec .rj-h2' ).forEach( function ( h ) {
			var words = h.textContent.trim().split( /\s+/ );
			if ( words.length < 2 ) { return; }
			h.setAttribute( 'aria-label', words.join( ' ' ) );
			h.textContent = '';
			var spans = words.map( function ( w, i ) {
				var s = document.createElement( 'span' );
				s.className = 'rj-w';
				s.setAttribute( 'aria-hidden', 'true' );
				s.textContent = w;
				h.appendChild( s );
				if ( i < words.length - 1 ) { h.appendChild( document.createTextNode( ' ' ) ); }
				return s;
			} );
			heads.push( { el: h, words: spans } );
		} );
		var stage = document.querySelector( '.rj-wk__stage' );
		var wkEl = document.querySelector( '.rj-wk' );
		var busy = false;
		var tick = function () {
			busy = false;
			var vh = window.innerHeight;
			heads.forEach( function ( o ) {
				var p = ( vh * 0.92 - o.el.getBoundingClientRect().top ) / ( vh * 0.45 );
				var lit = Math.max( 0, Math.min( 1, p ) ) * o.words.length;
				o.words.forEach( function ( w, i ) { w.classList.toggle( 'is-lit', i < lit ); } );
			} );
			if ( stage && wkEl ) {
				var t = stage.getBoundingClientRect().top;
				var v = Math.max( 0, Math.min( 1, ( vh - t ) / ( vh * 0.55 ) ) );
				wkEl.style.setProperty( '--rv', v.toFixed( 3 ) );
			}
		};
		var req = function () { if ( ! busy ) { busy = true; window.requestAnimationFrame( tick ); } };
		window.addEventListener( 'scroll', req, { passive: true } );
		window.addEventListener( 'resize', req );
		tick();
	}
} )();