<?php
/**
 * Drinks: a simple content type. Order, name, short text, price and what is in the cup.
 *
 * @package Fluid
 */

defined( 'ABSPATH' ) || exit;

function fluid_parts() {
	return array(
		'coffee' => __( 'Coffee', 'fluid' ),
		'milk'   => __( 'Milk', 'fluid' ),
		'foam'   => __( 'Foam', 'fluid' ),
		'water'  => __( 'Water', 'fluid' ),
	);
}

function fluid_register_drinks() {
	register_post_type( 'fluid_drink', array(
		'labels'              => array(
			'name'          => __( 'Drinks', 'fluid' ),
			'singular_name' => __( 'Drink', 'fluid' ),
			'add_new'       => __( 'Add drink', 'fluid' ),
			'add_new_item'  => __( 'Add drink', 'fluid' ),
			'edit_item'     => __( 'Edit drink', 'fluid' ),
			'search_items'  => __( 'Search drinks', 'fluid' ),
			'not_found'     => __( 'No drinks yet.', 'fluid' ),
		),
		'public'              => false,
		'show_ui'             => true,
		'menu_icon'           => 'dashicons-coffee',
		'menu_position'       => 20,
		'supports'            => array( 'title', 'page-attributes' ),
	) );
}
add_action( 'init', 'fluid_register_drinks' );

/** Published drinks in their set order. */
function fluid_drinks() {
	return get_posts( array(
		'post_type'        => 'fluid_drink',
		'numberposts'      => 60,
		'orderby'          => array( 'menu_order' => 'ASC', 'date' => 'ASC' ),
		'suppress_filters' => false,
	) );
}

function fluid_drink_mix( $id ) {
	$mix = array();
	foreach ( array_keys( fluid_parts() ) as $part ) {
		$mix[] = absint( get_post_meta( $id, "_fluid_$part", true ) );
	}
	return array_sum( $mix ) ? $mix : array( 100, 0, 0, 0 );
}

add_action( 'add_meta_boxes_fluid_drink', function () {
	add_meta_box( 'fluid-drink', __( 'Drink details', 'fluid' ), 'fluid_drink_box', null, 'normal', 'high' );
} );

function fluid_drink_box( $post ) {
	wp_nonce_field( 'fluid_drink', 'fluid_drink_nonce' );
	$row = '<p><label for="fluid-%1$s"><strong>%2$s</strong></label><br><input id="fluid-%1$s" name="fluid[%1$s]" value="%3$s" %4$s></p>';
	printf( $row, 'text', esc_html__( 'Short description', 'fluid' ), esc_attr( get_post_meta( $post->ID, '_fluid_text', true ) ), 'type="text" class="widefat"' ); // phpcs:ignore WordPress.Security.EscapeOutput
	printf( $row, 'price', esc_html__( 'Price with currency (leave empty to hide)', 'fluid' ), esc_attr( get_post_meta( $post->ID, '_fluid_price', true ) ), 'type="text"' ); // phpcs:ignore WordPress.Security.EscapeOutput
	echo '<p>' . esc_html__( 'What is in the cup, in percent. This is what the 3D cup shows.', 'fluid' ) . '</p>';
	$new = 'auto-draft' === $post->post_status;
	foreach ( fluid_parts() as $part => $label ) {
		$value = $new ? ( 'coffee' === $part ? 100 : 0 ) : absint( get_post_meta( $post->ID, "_fluid_$part", true ) );
		printf( $row, esc_attr( $part ), esc_html( $label ), esc_attr( $value ), 'type="number" min="0" max="100"' ); // phpcs:ignore WordPress.Security.EscapeOutput
	}
	echo '<p class="description">' . esc_html__( 'Use the Order box to place the drink in the list. Lower numbers come first.', 'fluid' ) . '</p>';
}

add_action( 'save_post_fluid_drink', function ( $id ) {
	if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE )
		|| ! isset( $_POST['fluid_drink_nonce'], $_POST['fluid'] )
		|| ! is_array( $_POST['fluid'] )
		|| ! wp_verify_nonce( sanitize_key( $_POST['fluid_drink_nonce'] ), 'fluid_drink' )
		|| ! current_user_can( 'edit_post', $id ) ) {
		return;
	}
	$in = wp_unslash( $_POST['fluid'] ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput -- sanitized per field below.
	foreach ( array( 'text', 'price' ) as $key ) {
		update_post_meta( $id, "_fluid_$key", wp_slash( sanitize_text_field( $in[ $key ] ?? '' ) ) );
	}
	foreach ( array_keys( fluid_parts() ) as $part ) {
		update_post_meta( $id, "_fluid_$part", min( 100, absint( $in[ $part ] ?? 0 ) ) );
	}
} );

add_filter( 'manage_fluid_drink_posts_columns', function ( $columns ) {
	return array(
		'cb'          => $columns['cb'],
		'title'       => __( 'Drink', 'fluid' ),
		'fluid_price' => __( 'Price', 'fluid' ),
		'fluid_mix'   => __( 'In the cup', 'fluid' ),
		'fluid_order' => __( 'Order', 'fluid' ),
	);
} );
add_action( 'manage_fluid_drink_posts_custom_column', function ( $column, $id ) {
	if ( 'fluid_price' === $column ) {
		echo esc_html( get_post_meta( $id, '_fluid_price', true ) );
	} elseif ( 'fluid_order' === $column ) {
		echo (int) get_post_field( 'menu_order', $id );
	} elseif ( 'fluid_mix' === $column ) {
		$out = array();
		foreach ( array_combine( fluid_parts(), fluid_drink_mix( $id ) ) as $label => $value ) {
			if ( $value ) {
				$out[] = "$label $value%";
			}
		}
		echo esc_html( implode( ', ', $out ) );
	}
}, 10, 2 );
add_action( 'pre_get_posts', function ( $query ) {
	if ( is_admin() && $query->is_main_query() && 'fluid_drink' === $query->get( 'post_type' ) && ! $query->get( 'orderby' ) ) {
		$query->set( 'orderby', array( 'menu_order' => 'ASC', 'date' => 'ASC' ) );
	}
} );

/** Adds the starting drinks once, the first time the theme is switched on. */
add_action( 'after_switch_theme', function () {
	if ( get_option( 'fluid_seeded' ) ) {
		return;
	}
	update_option( 'fluid_seeded', 1, false );
	fluid_register_drinks();
	$drinks = array(
		array( __( 'Espresso', 'fluid' ), __( 'Short, dark, straight to the point', 'fluid' ), array( 100, 0, 0, 0 ) ),
		array( __( 'Macchiato', 'fluid' ), __( 'Espresso with a spoon of foam', 'fluid' ), array( 80, 0, 20, 0 ) ),
		array( __( 'Cortado', 'fluid' ), __( 'Half coffee, half warm milk', 'fluid' ), array( 50, 45, 5, 0 ) ),
		array( __( 'Flat white', 'fluid' ), __( 'Double shot under thin, silky milk', 'fluid' ), array( 35, 57, 8, 0 ) ),
		array( __( 'Cappuccino', 'fluid' ), __( 'Equal parts coffee, milk and foam', 'fluid' ), array( 33, 33, 34, 0 ) ),
		array( __( 'Latte', 'fluid' ), __( 'Mostly milk, very patient', 'fluid' ), array( 20, 70, 10, 0 ) ),
		array( __( 'Americano', 'fluid' ), __( 'Espresso, opened up with hot water', 'fluid' ), array( 30, 0, 0, 70 ) ),
	);
	foreach ( $drinks as $i => $d ) {
		$meta = array( '_fluid_text' => $d[1] );
		foreach ( array_keys( fluid_parts() ) as $k => $part ) {
			$meta[ "_fluid_$part" ] = $d[2][ $k ];
		}
		wp_insert_post( array(
			'post_type'   => 'fluid_drink',
			'post_status' => 'publish',
			'post_title'  => $d[0],
			'menu_order'  => ( $i + 1 ) * 10,
			'meta_input'  => $meta,
		) );
	}
} );
