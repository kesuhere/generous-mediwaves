<?php
/**
 * GMW Shortcodes Class
 * Handles shortcode registration and rendering
 */

class GMW_Shortcodes {
    private static $instance = null;
    
    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    private function __construct() {
        // Shortcodes are registered in the main plugin file
    }
}