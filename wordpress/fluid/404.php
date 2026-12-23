<?php
/**
 * Page not found.
 *
 * @package Fluid
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<main class="doc" id="main">
	<h1><?php esc_html_e( 'This page has moved on.', 'fluid' ); ?></h1>
	<p><?php esc_html_e( 'The address may be old or mistyped.', 'fluid' ); ?></p>
	<p><a href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Go to the home page', 'fluid' ); ?></a></p>
</main>
<?php
get_footer();
