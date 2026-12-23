<?php
/**
 * Page head and site header.
 *
 * @package Fluid
 */

defined( 'ABSPATH' ) || exit;
$fluid_home = is_front_page() ? '' : home_url( '/' );
?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="skip" href="#main"><?php esc_html_e( 'Skip to content', 'fluid' ); ?></a>
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <symbol id="logo" viewBox="0 0 860 240">
    <g fill="none" stroke="currentColor" stroke-width="54" stroke-linecap="round" stroke-linejoin="round">
      <path d="M31 209V31H157M31 122H137"/><path d="M237 31V209H343"/><path d="M415 31V131a75 75 0 0 0 150 0V31"/><path d="M641 31V209"/><path d="M719 31H741a89 89 0 0 1 0 178H719Z"/>
    </g>
  </symbol>
</svg>
<?php if ( is_front_page() ) : ?>
<canvas id="scene" aria-hidden="true"></canvas>
<div class="ghost" id="ghost" aria-hidden="true"></div>
<noscript><style>#scene,.ghost{display:none}</style></noscript>
<?php endif; ?>
<header class="nav">
  <a class="nav-logo" href="<?php echo esc_url( $fluid_home . '#top' ); ?>" aria-label="<?php echo esc_attr( get_bloginfo( 'name' ) ); ?>"><svg aria-hidden="true"><use href="#logo"/></svg></a>
  <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-links" data-close="<?php esc_attr_e( 'Close', 'fluid' ); ?>"><?php esc_html_e( 'Menu', 'fluid' ); ?></button>
  <nav id="nav-links" aria-label="<?php esc_attr_e( 'Main', 'fluid' ); ?>">
    <?php
    fluid_links( 'primary', array(
      array( __( 'Story', 'fluid' ), $fluid_home . '#story' ),
      array( __( 'The day', 'fluid' ), $fluid_home . '#day' ),
      array( __( 'Drinks', 'fluid' ), $fluid_home . '#drinks' ),
      array( __( 'Mix yours', 'fluid' ), $fluid_home . '#mix' ),
      array( __( 'Visit', 'fluid' ), $fluid_home . '#visit' ),
    ), true );
    ?>
  </nav>
</header>
