<?php
/**
 * Pages, posts, lists and anything without its own template.
 *
 * @package Fluid
 */

defined( 'ABSPATH' ) || exit;
get_header();
?>
<main class="doc" id="main">
	<?php if ( ! is_singular() ) : ?>
		<h1><?php echo esc_html( is_search() ? __( 'Search results', 'fluid' ) : ( is_archive() ? wp_strip_all_tags( get_the_archive_title() ) : __( 'News', 'fluid' ) ) ); ?></h1>
	<?php endif; ?>
	<?php if ( ! have_posts() ) : ?>
		<p><?php esc_html_e( 'Nothing here yet.', 'fluid' ); ?></p>
	<?php endif; ?>
	<?php while ( have_posts() ) : the_post(); ?>
		<?php if ( is_singular() ) : ?>
			<h1><?php the_title(); ?></h1>
			<?php
			the_post_thumbnail( 'large' );
			the_content();
			wp_link_pages();
			?>
		<?php else : ?>
			<article><h2><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h2><?php the_excerpt(); ?></article>
		<?php endif; ?>
	<?php endwhile; ?>
	<?php the_posts_pagination(); ?>
</main>
<?php
get_footer();
