<?php
/**
 * Fluid theme setup.
 *
 * @package Fluid
 */

defined( 'ABSPATH' ) || exit;

require get_template_directory() . '/inc/content.php';
require get_template_directory() . '/inc/drinks.php';

add_action( 'after_setup_theme', function () {
	load_theme_textdomain( 'fluid', get_template_directory() . '/languages' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
	register_nav_menus( array(
		'primary' => __( 'Header', 'fluid' ),
		'footer'  => __( 'Footer', 'fluid' ),
	) );
} );

add_action( 'wp_enqueue_scripts', function () {
	$uri     = get_template_directory_uri() . '/assets';
	$version = wp_get_theme( get_template() )->get( 'Version' );
	wp_enqueue_style( 'fluid', "$uri/css/fluid.css", array(), $version );
	wp_add_inline_style( 'fluid', '.admin-bar .nav{top:32px}@media (max-width:782px){.admin-bar .nav{top:46px}}' );
	$script = is_front_page() ? 'main' : 'nav';
	wp_enqueue_script_module( "fluid-$script", "$uri/js/$script.js", array(), $version );
} );

add_action( 'wp_head', function () {
	$uri = get_template_directory_uri() . '/assets';
	echo "<script>document.documentElement.classList.add('js')</script>\n";
	printf( "<link rel=\"preload\" href=\"%s\" as=\"font\" type=\"font/woff2\" crossorigin>\n", esc_url( "$uri/fonts/archivo.woff2" ) );
	echo "<meta name=\"theme-color\" content=\"#15100d\">\n";
	if ( ! has_site_icon() ) {
		printf( "<link rel=\"icon\" href=\"%s\" type=\"image/svg+xml\">\n", esc_url( "$uri/img/icon.svg" ) );
	}
	// An SEO plugin, when there is one, writes these itself.
	if ( is_front_page() && ! defined( 'WPSEO_VERSION' ) && ! defined( 'RANK_MATH_VERSION' ) && ! defined( 'AIOSEO_VERSION' ) ) {
		$description = fluid_get( 'seo_description' );
		printf( "<meta name=\"description\" content=\"%s\">\n", esc_attr( $description ) );
		printf( "<meta property=\"og:title\" content=\"%s\">\n", esc_attr( wp_get_document_title() ) );
		printf( "<meta property=\"og:description\" content=\"%s\">\n", esc_attr( $description ) );
		printf( "<meta property=\"og:image\" content=\"%s\">\n", esc_url( "$uri/img/og.jpg" ) );
		printf( "<meta property=\"og:url\" content=\"%s\">\n<meta property=\"og:type\" content=\"website\">\n", esc_url( home_url( '/' ) ) );
	}
}, 5 );

/** Prints the links of a menu location, or the given defaults when no menu is assigned. */
function fluid_links( $location, $defaults, $pill = false ) {
	$locations = get_nav_menu_locations();
	$items     = empty( $locations[ $location ] ) ? array() : wp_get_nav_menu_items( $locations[ $location ] );
	$links     = array();
	foreach ( (array) $items as $item ) {
		if ( $item && ! $item->menu_item_parent ) {
			$links[] = array( $item->title, $item->url, $item->target );
		}
	}
	$links = $links ? $links : $defaults;
	foreach ( $links as $i => $link ) {
		printf(
			'<a href="%s"%s%s>%s</a>',
			esc_url( $link[1] ),
			$pill && count( $links ) - 1 === $i ? ' class="pill"' : '',
			empty( $link[2] ) ? '' : ' target="' . esc_attr( $link[2] ) . '" rel="noopener"',
			esc_html( $link[0] )
		);
	}
}

function fluid_footer_links() {
	$defaults = array();
	if ( get_privacy_policy_url() ) {
		$defaults[] = array( __( 'Privacy', 'fluid' ), get_privacy_policy_url() );
	}
	fluid_links( 'footer', $defaults );
}
