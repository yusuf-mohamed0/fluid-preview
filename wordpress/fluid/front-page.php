<?php
/**
 * Home page. Texts come from the Customizer, drinks from the Drinks menu.
 *
 * @package Fluid
 */

defined( 'ABSPATH' ) || exit;
get_header();

$fluid_t = function ( $id ) {
	echo fluid_accent( fluid_get( $id ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escaped in fluid_accent().
};
$fluid_drinks = fluid_drinks();
?>
<main id="main">
  <section class="hero" id="top" data-pose="hero" data-bg="#15100d">
    <h1 class="sr"><?php echo esc_html( get_bloginfo( 'name' ) . ' — ' . str_replace( '*', '', fluid_get( 'tagline' ) ) ); ?></h1>
    <svg class="wordmark" viewBox="0 0 860 240" aria-hidden="true">
      <defs><mask id="letters" maskUnits="userSpaceOnUse" x="0" y="0" width="860" height="240"><use href="#logo" width="860" height="240" color="#fff"/></mask></defs>
      <g mask="url(#letters)">
        <rect width="860" height="240" fill="#4a2c1b"/>
        <g class="rise"><path class="wave wave-b" fill="#c98a4f" d="M-430 14q107.500-28 215 0t215 0 215 0 215 0 215 0 215 0V400H-430Z"/><path class="wave" fill="#f3e6d2" d="M-430 26q107.500 28 215 0t215 0 215 0 215 0 215 0 215 0V400H-430Z"/></g>
      </g>
    </svg>
    <div class="hero-foot">
      <p class="tagline"><?php $fluid_t( 'tagline' ); ?></p>
      <?php if ( $fluid_drinks && fluid_get( 'hero_button' ) ) : ?><a class="pill" href="#drinks"><?php echo esc_html( fluid_get( 'hero_button' ) ); ?></a><?php endif; ?>
    </div>
  </section>

  <section class="story" id="story" data-pose="story" data-bg="#15100d">
    <div class="col">
      <p class="big" data-words><?php $fluid_t( 'story_lead' ); ?></p>
      <p class="body"><?php $fluid_t( 'story_body' ); ?></p>
    </div>
  </section>

  <?php if ( $fluid_drinks ) : ?>
  <div class="marquee" aria-hidden="true">
    <?php
    // Repeat short lists so the band is always wider than the screen.
    $fluid_names = wp_list_pluck( $fluid_drinks, 'post_title' );
    if ( count( $fluid_names ) % 2 ) {
      $fluid_names = array_merge( $fluid_names, $fluid_names );
    }
    while ( count( $fluid_names ) < 8 ) {
      $fluid_names = array_merge( $fluid_names, $fluid_names );
    }
    for ( $i = 0; $i < 2; $i++ ) {
      echo '<div>';
      foreach ( $fluid_names as $k => $name ) {
        echo $k % 2 ? '<em>' . esc_html( $name ) . '</em>' : '<span>' . esc_html( $name ) . '</span>';
      }
      echo '</div>';
    }
    ?>
  </div>
  <?php endif; ?>

  <section class="day" id="day" aria-label="<?php esc_attr_e( 'The day', 'fluid' ); ?>">
    <div class="day-pin">
      <?php for ( $n = 1; $n <= 4; $n++ ) : ?>
      <article class="chapter" data-hour="<?php echo esc_attr( fluid_get( "day{$n}_hour" ) ); ?>"><p class="time"><?php $fluid_t( "day{$n}_label" ); ?></p><h2 class="h"><?php $fluid_t( "day{$n}_title" ); ?></h2><p><?php $fluid_t( "day{$n}_text" ); ?></p></article>
      <?php endfor; ?>
      <div class="track" aria-hidden="true"><i id="day-bar"></i><?php for ( $n = 1; $n <= 4; $n++ ) { echo '<b>' . esc_html( fluid_get( "day{$n}_hour" ) ) . '</b>'; } ?></div>
    </div>
  </section>

  <section class="drinks" id="drinks" data-pose="drinks" data-bg="#15100d" aria-labelledby="drinks-title">
    <div class="col">
      <h2 id="drinks-title"><?php $fluid_t( 'drinks_title' ); ?></h2>
      <p class="body"><?php $fluid_t( 'drinks_text' ); ?></p>
      <ul class="list" id="drink-list">
        <?php foreach ( $fluid_drinks as $drink ) : $price = get_post_meta( $drink->ID, '_fluid_price', true ); ?>
        <li><button type="button" data-mix="<?php echo esc_attr( implode( ',', fluid_drink_mix( $drink->ID ) ) ); ?>"><span class="n"><?php echo esc_html( $drink->post_title ); ?></span><span class="d"><?php echo esc_html( get_post_meta( $drink->ID, '_fluid_text', true ) ); ?></span><?php if ( '' !== $price ) : ?><span class="p"><?php echo esc_html( $price ); ?></span><?php endif; ?></button></li>
        <?php endforeach; ?>
      </ul>
    </div>
  </section>

  <section class="mix" id="mix" data-pose="mix" data-bg="#2a1610" aria-labelledby="mix-title">
    <div class="col">
      <h2 id="mix-title"><?php $fluid_t( 'mix_title' ); ?></h2>
      <form id="mixer" onsubmit="return false">
        <label><?php esc_html_e( 'Coffee', 'fluid' ); ?> <output for="m-coffee"></output><input id="m-coffee" type="range" min="1" max="10" value="4"></label>
        <label><?php esc_html_e( 'Milk', 'fluid' ); ?> <output for="m-milk"></output><input id="m-milk" type="range" min="0" max="10" value="5"></label>
        <label><?php esc_html_e( 'Foam', 'fluid' ); ?> <output for="m-foam"></output><input id="m-foam" type="range" min="0" max="10" value="1"></label>
        <label><?php esc_html_e( 'Water', 'fluid' ); ?> <output for="m-water"></output><input id="m-water" type="range" min="0" max="10" value="0"></label>
      </form>
      <p class="result" aria-live="polite"><span><?php esc_html_e( 'Closest to', 'fluid' ); ?></span> <strong id="mix-name"></strong></p>
    </div>
  </section>

  <section class="visit" id="visit" data-pose="visit" data-bg="#15100d" aria-labelledby="visit-title">
    <h2 id="visit-title"><?php $fluid_t( 'visit_title' ); ?></h2>
    <dl>
      <?php
      $fluid_phone = fluid_get( 'phone' );
      $fluid_rows  = array(
        array( __( 'Address', 'fluid' ), fluid_get( 'address' ), fluid_get( 'map_url' ) ),
        array( __( 'Hours', 'fluid' ), fluid_get( 'hours' ), '' ),
        array( __( 'Phone', 'fluid' ), $fluid_phone, $fluid_phone ? 'tel:' . preg_replace( '/[^0-9+]/', '', $fluid_phone ) : '' ),
        array( __( 'Instagram', 'fluid' ), fluid_get( 'instagram' ), fluid_get( 'instagram_url' ) ),
      );
      foreach ( $fluid_rows as $row ) {
        if ( '' === trim( $row[1] ) ) {
          continue;
        }
        $value = nl2br( esc_html( $row[1] ) );
        echo '<div><dt>' . esc_html( $row[0] ) . '</dt><dd>' . ( $row[2] ? '<a href="' . esc_url( $row[2] ) . '">' . $value . '</a>' : $value ) . '</dd></div>'; // phpcs:ignore WordPress.Security.EscapeOutput
      }
      ?>
    </dl>
  </section>
</main>

<footer class="foot" data-pose="foot" data-bg="#15100d">
  <p class="tagline"><?php $fluid_t( 'foot_title' ); ?></p>
  <svg class="wordmark" viewBox="0 0 860 240" aria-hidden="true"><use href="#logo"/></svg>
  <?php get_template_part( 'parts/foot-row' ); ?>
</footer>
<?php
get_footer();
