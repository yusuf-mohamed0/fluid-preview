<?php
/**
 * Bottom line of the footer.
 *
 * @package Fluid
 */

defined( 'ABSPATH' ) || exit;
?>
<div class="foot-row<?php echo is_front_page() ? '' : ' plain'; ?>"><span>© <?php echo esc_html( wp_date( 'Y' ) . ' ' . get_bloginfo( 'name' ) ); ?></span><?php fluid_footer_links(); ?><a href="#top"><?php esc_html_e( 'Back to top', 'fluid' ); ?></a></div>
