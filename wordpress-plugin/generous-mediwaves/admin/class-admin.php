<?php
/**
 * GMW Admin Class
 * Handles admin interface
 */

class GMW_Admin {
    private static $instance = null;
    
    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    private function __construct() {
        // Admin initialization handled in main plugin file
    }
}