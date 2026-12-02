( function () {
	var dlg = document.getElementById( 'rj-modal' );
	var data = document.getElementById( 'rj-projects' );
	if ( ! dlg || ! data || typeof dlg.showModal !== 'function' ) {
		return;
	}
	var projects = [];
	try {
		projects = JSON.parse( data.textContent );
	} catch ( e ) {
		return;
	}
	var body = document.getElementById( 'rj-modal-body' );
	var opener = null;
	var fromGallery = false;

	function el( tag, cls, text ) {
		var n = document.createElement( tag );
		if ( cls ) {
			n.className = cls;
		}
		if ( text ) {
			n.textContent = text;
		}
		return n;
	}

	function showGallery() {
		fromGallery = true;
		body.textContent = '';
		dlg.classList.add( 'is-gallery' );
		var head = el( 'div', 'rj-modal__head' );
		var h = el( 'h2', 'rj-modal__title', 'All projects' );
		h.id = 'rj-modal-title';
		head.appendChild( h );
		var count = el( 'span', 'rj-modal__count' );
		head.appendChild( count );
		body.appendChild( head );
		var grid = el( 'div', 'rj-modal__grid' );
		var n = 0;
		projects.forEach( function ( p ) {
			if ( ! p.desc && ! p.link ) {
				return;
			}
			var b = el( 'button', 'rj-tile' );
			b.style.setProperty( '--i', n++ );
			b.type = 'button';
			b.setAttribute( 'data-id', p.id );
			if ( p.img ) {
				var plate = el( 'span', 'rj-plate rj-plate--tile' );
				var im = el( 'img' );
				im.src = p.img;
				im.alt = '';
				im.loading = 'lazy';
				plate.appendChild( im );
				plate.appendChild( el( 'span', 'rj-tile__n', ( n < 10 ? '0' : '' ) + n ) );
				plate.appendChild( el( 'span', 'rj-tile__go', '↗' ) );
				b.appendChild( plate );
			}
			b.appendChild( el( 'span', 'rj-tile__title', p.title ) );
			if ( p.subhead ) {
				b.appendChild( el( 'span', 'rj-tile__sub', p.subhead ) );
			}
			grid.appendChild( b );
		} );
		count.textContent = n + ' projects';
		body.appendChild( grid );
	}

	// Turns "<strong>The Brief:</strong> text<br><br><strong>The Engineering:</strong> text" into labelled blocks.
	function buildBlocks( html ) {
		var wrap = el( 'div', 'rj-blocks' );
		html.split( /<br\s*\/?>\s*<br\s*\/?>/i ).forEach( function ( seg ) {
			seg = seg.trim();
			if ( ! seg ) {
				return;
			}
			var block = el( 'div', 'rj-block' );
			var m = seg.match( /^<strong>\s*([^<]+?)\s*:?\s*<\/strong>\s*([\s\S]*)$/i );
			var p = el( 'p' );
			if ( m ) {
				block.appendChild( el( 'span', 'rj-block__label', m[ 1 ] ) );
				p.innerHTML = m[ 2 ]; // sanitised with wp_kses on the server
			} else {
				p.innerHTML = seg;
			}
			block.appendChild( p );
			wrap.appendChild( block );
		} );
		return wrap;
	}

	function showProject( id ) {
		var p = projects.filter( function ( x ) {
			return x.id === id;
		} )[ 0 ];
		if ( ! p ) {
			return;
		}
		body.textContent = '';
		dlg.classList.remove( 'is-gallery' );
		if ( fromGallery ) {
			var back = el( 'button', 'rj-modal__back', '\u2190 All projects' );
			back.type = 'button';
			back.addEventListener( 'click', showGallery );
			body.appendChild( back );
		}
		var detail = el( 'div', 'rj-detail' );
		var side = el( 'div', 'rj-detail__side' );
		if ( p.img ) {
			var plate = el( 'div', 'rj-plate' );
			var im = el( 'img' );
			im.src = p.img;
			im.alt = p.alt;
			plate.appendChild( im );
			side.appendChild( plate );
		}
		if ( p.url ) {
			var f = el( 'a', 'rj-pill rj-pill--line', 'Full case study →' );
			f.href = p.url;
			side.appendChild( f );
		}
		if ( p.link ) {
			var a = el( 'a', 'rj-pill rj-pill--white', 'Visit website \u2197' );
			a.href = p.link;
			a.target = '_blank';
			a.rel = 'noopener noreferrer';
			side.appendChild( a );
		}
		var main = el( 'div', 'rj-detail__main' );
		if ( p.type ) {
			main.appendChild( el( 'span', 'rj-eyebrow', p.type ) );
		}
		var h = el( 'h2', 'rj-modal__title', p.title );
		h.id = 'rj-modal-title';
		main.appendChild( h );
		if ( p.subhead ) {
			main.appendChild( el( 'p', 'rj-modal__sub', p.subhead ) );
		}
		if ( p.desc ) {
			main.appendChild( buildBlocks( p.desc ) );
		}
		detail.appendChild( side );
		detail.appendChild( main );
		body.appendChild( detail );
	}


	function open( id, trigger ) {
		opener = trigger;
		fromGallery = false;
		if ( 'all' === id ) {
			showGallery();
		} else {
			showProject( id );
		}
		dlg.showModal();
		document.documentElement.style.overflow = 'hidden';
		dlg.scrollTop = 0;
		dlg.querySelector( '.rj-modal__close' ).focus();
	}

	document.addEventListener( 'click', function ( e ) {
		var t = e.target.closest( '[data-rj-open]' );
		if ( t ) {
			open( t.getAttribute( 'data-rj-open' ), t );
			return;
		}
		var tile = e.target.closest( '.rj-tile' );
		if ( tile && dlg.contains( tile ) ) {
			fromGallery = true;
			showProject( tile.getAttribute( 'data-id' ) );
			dlg.scrollTop = 0;
			dlg.querySelector( '.rj-modal__close' ).focus();
			return;
		}
		if ( e.target === dlg || e.target.closest( '.rj-modal__close' ) ) {
			closeAnimated();
		}
	} );

	// Outro: play the exit animation, then really close. Esc, the x button and a click outside all use it.
	var closing = false;
	function closeAnimated() {
		if ( ! dlg.open || closing ) {
			return;
		}
		if ( window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) {
			dlg.close();
			return;
		}
		closing = true;
		dlg.classList.add( 'is-closing' );
		var finished = false;
		function finish() {
			if ( finished ) {
				return;
			}
			finished = true;
			dlg.removeEventListener( 'animationend', onEnd );
			dlg.classList.remove( 'is-closing' );
			closing = false;
			if ( dlg.open ) {
				dlg.close();
			}
		}
		function onEnd( ev ) {
			if ( ev.target === dlg ) {
				finish();
			}
		}
		dlg.addEventListener( 'animationend', onEnd );
		setTimeout( finish, 400 );
	}
	dlg.addEventListener( 'cancel', function ( e ) {
		e.preventDefault();
		closeAnimated();
	} );

	dlg.addEventListener( 'close', function () {
		document.documentElement.style.overflow = '';
		if ( opener ) {
			opener.focus();
		}
	} );
} )();
