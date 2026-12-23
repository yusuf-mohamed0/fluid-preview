<?php
/**
 * Closes the page.
 *
 * @package Fluid
 */

defined( 'ABSPATH' ) || exit;
if ( ! is_front_page() ) {
	echo '<footer>';
	get_template_part( 'parts/foot-row' );
	echo '</footer>';
}
wp_footer();
?>
</body>
</html>
