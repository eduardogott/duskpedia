/**
 * Confere que scripts/Duskpedia.css está bem formado, pode ser salvo na wiki sem
 * que nada seja expandido e que as cores da paleta têm contraste suficiente.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const fs = require( 'fs' );
const path = require( 'path' );

const RAIZ = path.join( __dirname, '..' );
const ler = ( f ) => fs.readFileSync( path.join( RAIZ, f ), 'utf8' );
const css = ler( 'scripts/Duskpedia.css' );
const semComentarios = css.replace( /\/\*[\s\S]*?\*\//g, '' );

test( 'chaves, parênteses e colchetes fechados', () => {
	const pares = { '}': '{', ')': '(', ']': '[' };
	const pilha = [];

	assert.ok( !/\/\*|\*\//.test( semComentarios ), 'comentário mal fechado' );
	for ( const c of semComentarios.replace( /"[^"\n]*"/g, '""' ) ) {
		if ( '{(['.includes( c ) ) {
			pilha.push( c );
		} else if ( pares[ c ] ) {
			assert.strictEqual( pilha.pop(), pares[ c ] );
		}
	}
	assert.strictEqual( pilha.length, 0 );
} );

test( 'cada declaração tem a forma "propriedade: valor;"', () => {
	for ( const m of semComentarios.matchAll( /\{([^{}]*)\}/g ) ) {
		const linhas = m[ 1 ].split( '\n' ).map( ( l ) => l.trim() ).filter( Boolean );

		assert.ok( linhas.length, 'regra vazia' );
		linhas.forEach( ( l ) => assert.match( l, /^(?:--)?[a-z][a-z0-9-]*: [^;]+;$/ ) );
	}
} );

test( 'tudo dentro de @media screen (a impressão continua clara)', () => {
	const t = semComentarios.trim();
	let nivel = 0, blocos = 0;

	assert.ok( t.startsWith( '@media screen {' ) );
	for ( const c of t ) {
		nivel += c === '{' ? 1 : c === '}' ? -1 : 0;
		blocos += c === '}' && nivel === 0 ? 1 : 0;
	}
	assert.strictEqual( blocos, 1 );
} );

test( 'pode ser salvo na wiki', () => {
	assert.ok( css.includes( '/*<nowiki>*/' ) && css.trimEnd().endsWith( '/*</nowiki>*/' ) );
	assert.ok( !/~~~/.test( css ) );
	assert.ok( !/\{\{/.test( css ) );
	assert.ok( !/\[\[\s*(?:categoria|category)\s*:/i.test( css ) );
} );

test( 'versão igual no CSS e no package.json; documentação publicável', () => {
	const doc = ler( 'docs/Duskpedia.wiki' );

	assert.strictEqual( /^ \* Versão: (\S+)/m.exec( css )[ 1 ], JSON.parse( ler( 'package.json' ) ).version );
	assert.match( css, /^ \* Documentação: \[\[[^\]|]+\]\]/m );
	assert.match( doc, /^\|\s*versão\s*=/m );
	assert.ok( doc.includes( 'Usuário:Hyperxzy/Scripts/Duskpedia.css' ) );
} );

test( 'toda variável --dusk-* usada está definida', () => {
	const definidas = new Set( [ ...css.matchAll( /^\s*(--dusk-[a-z]+):/gm ) ].map( ( m ) => m[ 1 ] ) );

	for ( const m of css.matchAll( /var\((--dusk-[a-z]+)/g ) ) {
		assert.ok( definidas.has( m[ 1 ] ), m[ 1 ] );
	}
} );

test( 'contraste da paleta (WCAG AA: 4,5:1)', () => {
	const cor = ( n ) => new RegExp( '--dusk-' + n + ': (#[0-9a-f]{6})' ).exec( css )[ 1 ];
	const lum = ( hex ) => [ 1, 3, 5 ]
		.map( ( i ) => parseInt( hex.slice( i, i + 2 ), 16 ) / 255 )
		.map( ( v ) => v <= 0.03928 ? v / 12.92 : Math.pow( ( v + 0.055 ) / 1.055, 2.4 ) )
		.reduce( ( s, v, i ) => s + v * [ 0.2126, 0.7152, 0.0722 ][ i ], 0 );

	[ 'fundo', 'superficie', 'elevado', 'tom' ].forEach( ( f ) => {
		[ 'texto', 'titulo', 'suave', 'link', 'visitado', 'novo' ].forEach( ( t ) => {
			const r = ( lum( cor( t ) ) + 0.05 ) / ( lum( cor( f ) ) + 0.05 );

			assert.ok( r >= 4.5, t + ' sobre ' + f + ': ' + r.toFixed( 2 ) );
		} );
	} );
} );
