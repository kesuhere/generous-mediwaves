<?php
/**
 * GMW Orders Class
 * Handles order management
 */

class GMW_Orders {
    private static $instance = null;
    
    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    private function __construct() {
        add_action('init', [$this, 'register_post_type']);
        add_action('wp_ajax_gmw_update_order_status', [$this, 'ajax_update_order_status']);
        add_action('wp_ajax_nopriv_gmw_update_order_status', [$this, 'ajax_update_order_status']);
    }
    
    public function register_post_type() {
        $labels = [
            'name' => __('Orders', 'generous-mediwaves'),
            'singular_name' => __('Order', 'generous-mediwaves'),
        ];
        
        $args = [
            'labels' => $labels,
            'public' => false,
            'show_ui' => true,
            'show_in_menu' => 'generous-mediwaves',
            'capability_type' => 'post',
            'map_meta_cap' => true,
            'supports' => ['title'],
            'show_in_rest' => false,
        ];
        
        register_post_type('gmw_order', $args);
    }
    
    public function ajax_update_order_status() {
        check_ajax_referer('gmw_nonce', 'nonce');
        
        if (!current_user_can('manage_options')) {
            wp_send_json_error(['message' => __('Permission denied', 'generous-mediwaves')]);
        }
        
        $order_id = intval($_POST['order_id']);
        $status = sanitize_text_field($_POST['status']);
        $payment_status = isset($_POST['payment_status']) ? sanitize_text_field($_POST['payment_status']) : '';
        
        global $wpdb;
        $update = ['status' => $status];
        if ($payment_status) {
            $update['payment_status'] = $payment_status;
        }
        
        $result = $wpdb->update(
            $wpdb->prefix . 'gmw_orders',
            $update,
            ['id' => $order_id]
        );
        
        if ($result !== false) {
            wp_send_json_success(['message' => __('Order updated', 'generous-mediwaves')]);
        } else {
            wp_send_json_error(['message' => __('Failed to update order', 'generous-mediwaves')]);
        }
    }
}