<?php
/**
 * Every editable text on the home page, shown in Appearance > Customize > Fluid.
 *
 * @package Fluid
 */

defined( 'ABSPATH' ) || exit;

/** Sections => fields: id => [ label, default, type ]. */
function fluid_fields() {
	static $fields = null;
	if ( null !== $fields ) {
		return $fields;
	}
	$soon   = __( 'Announced soon', 'fluid' );
	$fields = array(
		'hero'   => array( __( 'Opening', 'fluid' ), array(
			'tagline'         => array( __( 'Tagline', 'fluid' ), __( 'Coffee that moves *with you.*', 'fluid' ), 'text' ),
			'hero_button'     => array( __( 'Button text', 'fluid' ), __( 'See the drinks', 'fluid' ), 'text' ),
			'seo_description' => array( __( 'Description for search engines', 'fluid' ), __( 'Fluid is a coffee bar that follows the rhythm of your day, from the first espresso to the last slow cup.', 'fluid' ), 'textarea' ),
		) ),
		'story'  => array( __( 'Story', 'fluid' ), array(
			'story_lead' => array( __( 'Large text', 'fluid' ), __( 'No two days pour the same. So we never locked ours into one shape. Come in fast, stay slow, sit alone, leave with *friends.*', 'fluid' ), 'textarea' ),
			'story_body' => array( __( 'Small text', 'fluid' ), __( 'Fluid is a coffee bar built around how you actually move through a day. The counter is quick when you are late. The corner table is quiet when you are not. The cup is right either way.', 'fluid' ), 'textarea' ),
		) ),
		'day'    => array( __( 'The day', 'fluid' ), array() ),
		'drinks' => array( __( 'Drinks and mixer', 'fluid' ), array(
			'drinks_title' => array( __( 'Drinks heading', 'fluid' ), __( 'Pick one. *Watch it pour.*', 'fluid' ), 'text' ),
			'drinks_text'  => array( __( 'Drinks text', 'fluid' ), __( 'Choose a drink and the cup changes with it.', 'fluid' ), 'text' ),
			'mix_title'    => array( __( 'Mixer heading', 'fluid' ), __( 'Or mix *your own.*', 'fluid' ), 'text' ),
		) ),
		'visit'  => array( __( 'Visit and footer', 'fluid' ), array(
			'visit_title'   => array( __( 'Heading', 'fluid' ), __( 'Drop in. *Stay loose.*', 'fluid' ), 'text' ),
			'address'       => array( __( 'Address (empty hides it)', 'fluid' ), $soon, 'text' ),
			'map_url'       => array( __( 'Google Maps link', 'fluid' ), '', 'url' ),
			'hours'         => array( __( 'Opening hours, one line each', 'fluid' ), $soon, 'textarea' ),
			'phone'         => array( __( 'Phone (empty hides it)', 'fluid' ), '', 'text' ),
			'instagram'     => array( __( 'Instagram name', 'fluid' ), $soon, 'text' ),
			'instagram_url' => array( __( 'Instagram link', 'fluid' ), '', 'url' ),
			'foot_title'    => array( __( 'Footer line', 'fluid' ), __( 'See you *in the flow.*', 'fluid' ), 'text' ),
		) ),
	);
	$chapters = array(
		array( '07', __( 'Morning', 'fluid' ), __( 'First *pour*', 'fluid' ), __( 'The city is still quiet. One short espresso at the counter, and the day has a direction.', 'fluid' ) ),
		array( '12', __( 'Midday', 'fluid' ), __( 'Sun *break*', 'fluid' ), __( 'Ten minutes outside with a flat white. Everything on your list will still be there.', 'fluid' ) ),
		array( '18', __( 'Evening', 'fluid' ), __( 'After *hours*', 'fluid' ), __( 'Laptops close, chairs move closer. A cappuccino turns into a second one.', 'fluid' ) ),
		array( '22', __( 'Night', 'fluid' ), __( 'Slow *finish*', 'fluid' ), __( 'Lights low, music up a little. Something milky, and nowhere else to be.', 'fluid' ) ),
	);
	foreach ( $chapters as $i => $c ) {
		$n = $i + 1;
		/* translators: %d: chapter number, 1 to 4. */
		$fields['day'][1] += array(
			"day{$n}_hour"  => array( sprintf( __( '%d. Hour', 'fluid' ), $n ), $c[0], 'text' ),
			"day{$n}_label" => array( sprintf( __( '%d. Time of day', 'fluid' ), $n ), $c[1], 'text' ),
			"day{$n}_title" => array( sprintf( __( '%d. Heading', 'fluid' ), $n ), $c[2], 'text' ),
			"day{$n}_text"  => array( sprintf( __( '%d. Text', 'fluid' ), $n ), $c[3], 'textarea' ),
		);
	}
	return $fields;
}

/** Saved value of a field, or its default. */
function fluid_get( $id ) {
	foreach ( fluid_fields() as $section ) {
		if ( isset( $section[1][ $id ] ) ) {
			return (string) get_theme_mod( "fluid_$id", $section[1][ $id ][1] );
		}
	}
	return '';
}

/** Escapes a text and turns *stars* into the serif accent. */
function fluid_accent( $text ) {
	return preg_replace( '/\*([^*]+)\*/', '<em>$1</em>', esc_html( $text ) );
}

add_action( 'customize_register', function ( $wp_customize ) {
	$wp_customize->add_panel( 'fluid', array(
		'title'       => __( 'Fluid', 'fluid' ),
		'description' => __( 'Put *stars* around words to show them in the accent style.', 'fluid' ),
		'priority'    => 20,
	) );
	$sanitize = array(
		'text'     => 'sanitize_text_field',
		'textarea' => 'sanitize_textarea_field',
		'url'      => 'esc_url_raw',
	);
	foreach ( fluid_fields() as $key => $section ) {
		$wp_customize->add_section( "fluid_$key", array( 'title' => $section[0], 'panel' => 'fluid' ) );
		foreach ( $section[1] as $id => $field ) {
			$wp_customize->add_setting( "fluid_$id", array( 'default' => $field[1], 'sanitize_callback' => $sanitize[ $field[2] ] ) );
			$wp_customize->add_control( "fluid_$id", array( 'label' => $field[0], 'section' => "fluid_$key", 'type' => $field[2] ) );
		}
	}
} );
