<?php
/**
 * Classic widget (Appearance > Widgets) for themes and builders without the block editor.
 * It prints through the same function as the shortcode and the block.
 *
 * @package Rotascore_Live_Scores_Widget
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Rotascore widget for widget areas.
 */
class Rotascore_LSW_Widget extends WP_Widget {

	/**
	 * Sets up the widget.
	 */
	public function __construct() {
		parent::__construct(
			'rotascore_lsw_widget',
			__( 'Rotascore Football Widget', 'rotascore-live-scores-widget' ),
			array(
				'classname'   => 'rotascore_lsw_widget',
				'description' => __( 'Football standings, fixtures with live scores, or team matches.', 'rotascore-live-scores-widget' ),
			)
		);
	}

	/**
	 * Field defaults.
	 *
	 * @return array
	 */
	private function defaults() {
		return array(
			'title'     => '',
			'type'      => 'standings',
			'id'        => '',
			'leagues'   => '',
			'theme'     => 'auto',
			'lang'      => 'en',
			'rows'      => 0,
			'highlight' => '',
			'logos'     => 1,
			'controls'  => 1,
			'day'       => 'today',
		);
	}

	/**
	 * Front-end output.
	 *
	 * @param array $args     Widget area arguments.
	 * @param array $instance Saved settings.
	 */
	public function widget( $args, $instance ) {
		$instance = wp_parse_args( (array) $instance, $this->defaults() );
		$html     = rotascore_lsw_render(
			array(
				'type'      => $instance['type'],
				'id'        => $instance['id'],
				'leagues'   => $instance['leagues'],
				'theme'     => $instance['theme'],
				'lang'      => $instance['lang'],
				'rows'      => $instance['rows'],
				'highlight' => $instance['highlight'],
				'logos'     => empty( $instance['logos'] ) ? '0' : '1',
				'controls'  => empty( $instance['controls'] ) ? '0' : '1',
				'day'       => $instance['day'],
			)
		);
		if ( '' === $html ) {
			return;
		}

		echo wp_kses_post( $args['before_widget'] );
		if ( '' !== $instance['title'] ) {
			echo wp_kses_post( $args['before_title'] ) . esc_html( apply_filters( 'widget_title', $instance['title'], $instance, $this->id_base ) ) . wp_kses_post( $args['after_title'] );
		}
		// Escaped inside rotascore_lsw_render().
		echo $html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		echo wp_kses_post( $args['after_widget'] );
	}

	/**
	 * Settings form. Ids come from the shortcode generator under Settings > Rotascore Widgets.
	 *
	 * @param array $instance Saved settings.
	 * @return string
	 */
	public function form( $instance ) {
		$instance = wp_parse_args( (array) $instance, $this->defaults() );
		$types    = array(
			'standings' => __( 'League standings', 'rotascore-live-scores-widget' ),
			'scorers'   => __( 'Top scorers', 'rotascore-live-scores-widget' ),
			'matches'   => __( 'Fixtures and live scores', 'rotascore-live-scores-widget' ),
			'match'     => __( 'Single match', 'rotascore-live-scores-widget' ),
			'team'      => __( 'Team matches', 'rotascore-live-scores-widget' ),
		);
		$themes   = array(
			'auto'  => __( 'Auto (follows your site)', 'rotascore-live-scores-widget' ),
			'light' => __( 'Light', 'rotascore-live-scores-widget' ),
			'dark'  => __( 'Dark', 'rotascore-live-scores-widget' ),
		);
		$days     = array(
			'today'     => __( 'Today', 'rotascore-live-scores-widget' ),
			'yesterday' => __( 'Yesterday', 'rotascore-live-scores-widget' ),
			'tomorrow'  => __( 'Tomorrow', 'rotascore-live-scores-widget' ),
		);
		?>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'title' ) ); ?>"><?php echo esc_html__( 'Title', 'rotascore-live-scores-widget' ); ?></label>
			<input class="widefat" type="text" id="<?php echo esc_attr( $this->get_field_id( 'title' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'title' ) ); ?>" value="<?php echo esc_attr( $instance['title'] ); ?>">
		</p>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'type' ) ); ?>"><?php echo esc_html__( 'Widget', 'rotascore-live-scores-widget' ); ?></label>
			<select class="widefat" id="<?php echo esc_attr( $this->get_field_id( 'type' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'type' ) ); ?>">
				<?php foreach ( $types as $value => $label ) : ?>
					<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $instance['type'], $value ); ?>><?php echo esc_html( $label ); ?></option>
				<?php endforeach; ?>
			</select>
		</p>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'id' ) ); ?>"><?php echo esc_html__( 'League id (standings, top scorers), team id (team matches) or match link / id (single match)', 'rotascore-live-scores-widget' ); ?></label>
			<input class="widefat" type="text" id="<?php echo esc_attr( $this->get_field_id( 'id' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'id' ) ); ?>" value="<?php echo esc_attr( $instance['id'] ); ?>">
		</p>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'leagues' ) ); ?>"><?php echo esc_html__( 'League ids for fixtures (comma separated, up to 10)', 'rotascore-live-scores-widget' ); ?></label>
			<input class="widefat" type="text" id="<?php echo esc_attr( $this->get_field_id( 'leagues' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'leagues' ) ); ?>" value="<?php echo esc_attr( $instance['leagues'] ); ?>">
		</p>
		<p class="description">
			<?php
			printf(
				/* translators: %s: link to the Settings > Rotascore Widgets page. */
				esc_html__( 'Not sure about the ids? Pick your league or team by name in the %s; the shortcode it creates contains them.', 'rotascore-live-scores-widget' ),
				'<a href="' . esc_url( admin_url( 'options-general.php?page=rotascore-live-scores-widget' ) ) . '">' . esc_html__( 'shortcode generator', 'rotascore-live-scores-widget' ) . '</a>'
			);
			?>
		</p>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'theme' ) ); ?>"><?php echo esc_html__( 'Theme', 'rotascore-live-scores-widget' ); ?></label>
			<select class="widefat" id="<?php echo esc_attr( $this->get_field_id( 'theme' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'theme' ) ); ?>">
				<?php foreach ( $themes as $value => $label ) : ?>
					<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $instance['theme'], $value ); ?>><?php echo esc_html( $label ); ?></option>
				<?php endforeach; ?>
			</select>
		</p>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'lang' ) ); ?>"><?php echo esc_html__( 'Language code (for example en, tr, de, pt-PT)', 'rotascore-live-scores-widget' ); ?></label>
			<input class="widefat" type="text" id="<?php echo esc_attr( $this->get_field_id( 'lang' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'lang' ) ); ?>" value="<?php echo esc_attr( $instance['lang'] ); ?>">
		</p>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'day' ) ); ?>"><?php echo esc_html__( 'Day (fixtures only)', 'rotascore-live-scores-widget' ); ?></label>
			<select class="widefat" id="<?php echo esc_attr( $this->get_field_id( 'day' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'day' ) ); ?>">
				<?php foreach ( $days as $value => $label ) : ?>
					<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $instance['day'], $value ); ?>><?php echo esc_html( $label ); ?></option>
				<?php endforeach; ?>
			</select>
		</p>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'rows' ) ); ?>"><?php echo esc_html__( 'Rows (0 = all)', 'rotascore-live-scores-widget' ); ?></label>
			<input class="tiny-text" type="number" min="0" max="30" id="<?php echo esc_attr( $this->get_field_id( 'rows' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'rows' ) ); ?>" value="<?php echo esc_attr( (string) (int) $instance['rows'] ); ?>">
		</p>
		<p>
			<label for="<?php echo esc_attr( $this->get_field_id( 'highlight' ) ); ?>"><?php echo esc_html__( 'Highlight a team (team id)', 'rotascore-live-scores-widget' ); ?></label>
			<input class="widefat" type="text" id="<?php echo esc_attr( $this->get_field_id( 'highlight' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'highlight' ) ); ?>" value="<?php echo esc_attr( $instance['highlight'] ); ?>">
		</p>
		<p>
			<input type="checkbox" id="<?php echo esc_attr( $this->get_field_id( 'logos' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'logos' ) ); ?>" value="1" <?php checked( ! empty( $instance['logos'] ) ); ?>>
			<label for="<?php echo esc_attr( $this->get_field_id( 'logos' ) ); ?>"><?php echo esc_html__( 'Show team logos', 'rotascore-live-scores-widget' ); ?></label>
			<br>
			<input type="checkbox" id="<?php echo esc_attr( $this->get_field_id( 'controls' ) ); ?>" name="<?php echo esc_attr( $this->get_field_name( 'controls' ) ); ?>" value="1" <?php checked( ! empty( $instance['controls'] ) ); ?>>
			<label for="<?php echo esc_attr( $this->get_field_id( 'controls' ) ); ?>"><?php echo esc_html__( 'Let visitors change language, league and theme', 'rotascore-live-scores-widget' ); ?></label>
		</p>
		<?php
		return '';
	}

	/**
	 * Sanitizes the settings on save.
	 *
	 * @param array $new_instance New settings.
	 * @param array $old_instance Previous settings.
	 * @return array
	 */
	public function update( $new_instance, $old_instance ) {
		unset( $old_instance );
		$clean = rotascore_lsw_sanitize_atts(
			array(
				'type'      => isset( $new_instance['type'] ) ? $new_instance['type'] : '',
				'id'        => isset( $new_instance['id'] ) ? $new_instance['id'] : '',
				'leagues'   => isset( $new_instance['leagues'] ) ? $new_instance['leagues'] : '',
				'theme'     => isset( $new_instance['theme'] ) ? $new_instance['theme'] : '',
				'lang'      => isset( $new_instance['lang'] ) ? $new_instance['lang'] : '',
				'rows'      => isset( $new_instance['rows'] ) ? $new_instance['rows'] : 0,
				'highlight' => isset( $new_instance['highlight'] ) ? $new_instance['highlight'] : '',
				'day'       => isset( $new_instance['day'] ) ? $new_instance['day'] : '',
			)
		);

		return array(
			'title'     => isset( $new_instance['title'] ) ? sanitize_text_field( $new_instance['title'] ) : '',
			'type'      => $clean['type'],
			'id'        => 'matches' === $clean['type'] ? '' : implode( ',', $clean['ids'] ),
			'leagues'   => 'matches' === $clean['type'] ? implode( ',', $clean['ids'] ) : '',
			'theme'     => $clean['theme'],
			'lang'      => $clean['lang'],
			'rows'      => $clean['rows'],
			'highlight' => $clean['highlight'],
			'logos'     => empty( $new_instance['logos'] ) ? 0 : 1,
			'controls'  => empty( $new_instance['controls'] ) ? 0 : 1,
			'day'       => $clean['day'],
		);
	}
}

/**
 * Registers the classic widget.
 */
function rotascore_lsw_register_widget() {
	register_widget( 'Rotascore_LSW_Widget' );
}
add_action( 'widgets_init', 'rotascore_lsw_register_widget' );
