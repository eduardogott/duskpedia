/**
 * Confere que as folhas de scripts/ estão bem formadas, podem ser salvas na wiki sem
 * que nada seja expandido e que as cores das paletas têm contraste suficiente.
 */
'use strict';

const test = require( 'node:test' );
const assert = require( 'node:assert' );
const fs = require( 'fs' );
const path = require( 'path' );

const RAIZ = path.join( __dirname, '..' );
const ler = ( f ) => fs.readFileSync( path.join( RAIZ, f ), 'utf8' );
const css = ler( 'scripts/Duskpedia.css' );
const tirarComentarios = ( s ) => s.replace( /\/\*[\s\S]*?\*\//g, '' );
const semComentarios = tirarComentarios( css );
const ronda = ler( 'scripts/Ronda-Dusk.css' );
const rondaSemComentarios = tirarComentarios( ronda );

const lum = ( hex ) => [ 1, 3, 5 ]
	.map( ( i ) => parseInt( hex.slice( i, i + 2 ), 16 ) / 255 )
	.map( ( v ) => v <= 0.03928 ? v / 12.92 : Math.pow( ( v + 0.055 ) / 1.055, 2.4 ) )
	.reduce( ( s, v, i ) => s + v * [ 0.2126, 0.7152, 0.0722 ][ i ], 0 );
const contraste = ( a, b ) => ( Math.max( lum( a ), lum( b ) ) + 0.05 ) / ( Math.min( lum( a ), lum( b ) ) + 0.05 );

[ [ 'Duskpedia', css, semComentarios ], [ 'Ronda-Dusk', ronda, rondaSemComentarios ] ].forEach( ( [ nome, bruto, folha ] ) => {
	test( nome + ': chaves, parênteses e colchetes fechados', () => {
		const pares = { '}': '{', ')': '(', ']': '[' };
		const pilha = [];

		assert.ok( !/\/\*|\*\//.test( folha ), 'comentário mal fechado' );
		for ( const c of folha.replace( /"[^"\n]*"/g, '""' ) ) {
			if ( '{(['.includes( c ) ) {
				pilha.push( c );
			} else if ( pares[ c ] ) {
				assert.strictEqual( pilha.pop(), pares[ c ] );
			}
		}
		assert.strictEqual( pilha.length, 0 );
	} );

	test( nome + ': cada declaração tem a forma "propriedade: valor;"', () => {
		for ( const m of folha.matchAll( /\{([^{}]*)\}/g ) ) {
			const linhas = m[ 1 ].split( '\n' ).map( ( l ) => l.trim() ).filter( Boolean );

			assert.ok( linhas.length, 'regra vazia' );
			linhas.forEach( ( l ) => assert.match( l, /^(?:--)?[a-z][a-z0-9-]*: [^;]+;$/ ) );
		}
	} );

	test( nome + ': pode ser salvo na wiki', () => {
		assert.ok( bruto.includes( '/*<nowiki>*/' ) && bruto.trimEnd().endsWith( '/*</nowiki>*/' ) );
		assert.ok( !/~~~/.test( bruto ) );
		assert.ok( !/\{\{/.test( bruto ) );
		assert.ok( !/\[\[\s*(?:categoria|category)\s*:/i.test( bruto ) );
	} );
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

	[ 'fundo', 'superficie', 'elevado', 'tom' ].forEach( ( f ) => {
		[ 'texto', 'titulo', 'suave', 'link', 'visitado', 'novo' ].forEach( ( t ) => {
			const r = contraste( cor( t ), cor( f ) );

			assert.ok( r >= 4.5, t + ' sobre ' + f + ': ' + r.toFixed( 2 ) );
		} );
	} );
} );

test( 'Ronda-Dusk: toda regra fica restrita ao Ronda', () => {
	for ( const m of rondaSemComentarios.matchAll( /([^{}]+)\{/g ) ) {
		m[ 1 ].split( /,\s*\n/ ).forEach( ( s ) => {
			assert.match( s.trim(), /^html:is\( \.ronda-tema-personalizado, \.ronda-tema-dusk \) (?:#ronda-toolbar|\.ronda-)/ );
		} );
	}
} );

test( 'Ronda-Dusk: contraste da paleta (WCAG AA: 4,5:1)', () => {
	const cor = ( n ) => {
		const v = new RegExp( '\\s--' + n + ': #([0-9a-f]{6}|[0-9a-f]{3});' ).exec( ronda )[ 1 ];

		return '#' + ( v.length === 3 ? v.replace( /./g, '$&$&' ) : v );
	};
	const confere = ( textos, fundos ) => fundos.forEach( ( f ) => textos.forEach( ( t ) => {
		const r = contraste( cor( 'color-' + t ), cor( 'background-color-' + f ) );

		assert.ok( r >= 4.5, t + ' sobre ' + f + ': ' + r.toFixed( 2 ) );
	} ) );

	confere( [ 'base', 'emphasized', 'subtle', 'progressive', 'visited', 'destructive', 'error', 'warning', 'success' ],
		[ 'base', 'neutral', 'neutral-subtle' ] );
	confere( [ 'inverted-fixed' ], [ 'progressive', 'destructive', 'error' ] );
} );
