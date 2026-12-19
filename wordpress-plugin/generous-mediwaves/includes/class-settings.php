<?php
/**
 * GMW Settings Class
 * Handles plugin settings
 */

class GMW_Settings {
    private static $instance = null;
    
    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    private function __construct() {
        add_action('admin_init', [$this, 'register_settings']);
    }
    
    public function register_settings() {
        register_setting('gmw_settings', 'gmw_api_enabled');
        register_setting('gmw_settings', 'gmw_currency_symbol');
        register_setting('gmw_settings', 'gmw_tax_rate');
        register_setting('gmw_settings', 'gmw_free_shipping_threshold');
        register_setting('gmw_settings', 'gmw_shipping_cost');
        register_setting('gmw_settings', 'gmw_require_prescription');
        register_setting('gmw_settings', 'gmw_sync_users');
        register_setting('gmw_settings', 'gmw_external_api_url');
        register_setting('gmw_settings', 'gmw_external_api_key');
        register_setting('gmw_settings', 'gmw_cart_page_id');
        register_setting('gmw_settings', 'gmw_checkout_page_id');
        register_setting('gmw_settings', 'gmw_account_page_id');
        
        add_settings_section('gmw_general', __('General Settings', 'generous-mediwaves'), [$this, 'render_general_section'], 'gmw-settings');
        add_settings_section('gmw_commerce', __('Commerce Settings', 'generous-mediwaves'), [$this, 'render_commerce_section'], 'gmw-settings');
        add_settings_section('gmw_external', __('External API', 'generous-mediwaves'), [$this, 'render_external_section'], 'gmw-settings');
        add_settings_section('gmw_pages', __('Page Settings', 'generous-mediwaves'), [$this, 'render_pages_section'], 'gmw-settings');
        
        // General
        add_settings_field('gmw_api_enabled', __('Enable API', 'generous-mediwaves'), [$this, 'field_api_enabled'], 'gmw-settings', 'gmw_general');
        add_settings_field('gmw_currency_symbol', __('Currency Symbol', 'generous-mediwaves'), [$this, 'field_currency_symbol'], 'gmw-settings', 'gmw_general');
        
        // Commerce
        add_settings_field('gmw_tax_rate', __('Tax Rate (%)', 'generous-mediwaves'), [$this, 'field_tax_rate'], 'gmw-settings', 'gmw_commerce');
        add_settings_field('gmw_free_shipping_threshold', __('Free Shipping Threshold', 'generous-mediwaves'), [$this, 'field_free_shipping_threshold'], 'gmw-settings', 'gmw_commerce');
        add_settings_field('gmw_shipping_cost', __('Shipping Cost', 'generous-mediwaves'), [$this, 'field_shipping_cost'], 'gmw-settings', 'gmw_commerce');
        add_settings_field('gmw_require_prescription', __('Require Prescription for Rx Products', 'generous-mediwaves'), [$this, 'field_require_prescription'], 'gmw-settings', 'gmw_commerce');
        
        // External
        add_settings_field('gmw_external_api_url', __('External API URL', 'generous-mediwaves'), [$this, 'field_external_api_url'], 'gmw-settings', 'gmw_external');
        add_settings_field('gmw_external_api_key', __('External API Key', 'generous-mediwaves'), [$this, 'field_external_api_key'], 'gmw-settings', 'gmw_external');
        add_settings_field('gmw_sync_users', __('Sync Users with External API', 'generous-mediwaves'), [$this, 'field_sync_users'], 'gmw-settings', 'gmw_external');
        
        // Pages
        add_settings_field('gmw_cart_page_id', __('Cart Page', 'generous-mediwaves'), [$this, 'field_cart_page'], 'gmw-settings', 'gmw_pages');
        add_settings_field('gmw_checkout_page_id', __('Checkout Page', 'generous-mediwaves'), [$this, 'field_checkout_page'], 'gmw-settings', 'gmw_pages');
        add_settings_field('gmw_account_page_id', __('Account Page', 'generous-mediwaves'), [$this, 'field_account_page'], 'gmw-settings', 'gmw_pages');
    }
    
    // Section callbacks
    public function render_general_section() {
        echo '<p>' . __('General plugin settings.', 'generous-mediwaves') . '</p>';
    }
    
    public function render_commerce_section() {
        echo '<p>' . __('Commerce and pricing settings.', 'generous-mediwaves') . '</p>';
    }
    
    public function render_external_section() {
        echo '<p>' . __('External API integration settings for syncing with external pharmacy system.', 'generous-mediwaves') . '</p>';
    }
    
    public function render_pages_section() {
        echo '<p>' . __('Select pages for cart, checkout, and account. These pages should contain the appropriate shortcodes.', 'generous-mediwaves') . '</p>';
    }
    
    // Field callbacks
    public function field_api_enabled() {
        $value = get_option('gmw_api_enabled', '1');
        echo '<input type="checkbox" name="gmw_api_enabled" value="1" ' . checked($value, '1', false) . ' />';
        echo ' <label>' . __('Enable REST API', 'generous-mediwaves') . '</label>';
    }
    
    public function field_currency_symbol() {
        $value = get_option('gmw_currency_symbol', '₹');
        echo '<input type="text" name="gmw_currency_symbol" value="' . esc_attr($value) . '" class="small-text" />';
    }
    
    public function field_tax_rate() {
        $value = get_option('gmw_tax_rate', '18');
        echo '<input type="number" name="gmw_tax_rate" value="' . esc_attr($value) . '" step="0.01" min="0" max="100" class="small-text" /> %';
    }
    
    public function field_free_shipping_threshold() {
        $value = get_option('gmw_free_shipping_threshold', '500');
        echo '<input type="number" name="gmw_free_shipping_threshold" value="' . esc_attr($value) . '" min="0" step="1" class="small-text" />';
    }
    
    public function field_shipping_cost() {
        $value = get_option('gmw_shipping_cost', '50');
        echo '<input type="number" name="gmw_shipping_cost" value="' . esc_attr($value) . '" min="0" step="0.01" class="small-text" />';
    }
    
    public function field_require_prescription() {
        $value = get_option('gmw_require_prescription', '1');
        echo '<input type="checkbox" name="gmw_require_prescription" value="1" ' . checked($value, '1', false) . ' />';
        echo ' <label>' . __('Require prescription upload for prescription products', 'generous-mediwaves') . '</label>';
    }
    
    public function field_external_api_url() {
        $value = get_option('gmw_external_api_url', '');
        echo '<input type="url" name="gmw_external_api_url" value="' . esc_attr($value) . '" class="regular-text" placeholder="https://api.example.com" />';
        echo '<p class="description">' . __('Base URL of the external pharmacy API', 'generous-mediwaves') . '</p>';
    }
    
    public function field_external_api_key() {
        $value = get_option('gmw_external_api_key', '');
        echo '<input type="password" name="gmw_external_api_key" value="' . esc_attr($value) . '" class="regular-text" />';
        echo '<p class="description">' . __('API key for authenticating with external API', 'generous-mediwaves') . '</p>';
    }
    
    public function field_sync_users() {
        $value = get_option('gmw_sync_users', '1');
        echo '<input type="checkbox" name="gmw_sync_users" value="1" ' . checked($value, '1', false) . ' />';
        echo ' <label>' . __('Automatically sync WordPress users with external API', 'generous-mediwaves') . '</label>';
    }
    
    public function field_cart_page() {
        $value = get_option('gmw_cart_page_id', 0);
        wp_dropdown_pages([
            'name' => 'gmw_cart_page_id',
            'selected' => $value,
            'show_option_none' => __('Select a page', 'generous-mediwaves'),
            'option_none_value' => 0,
        ]);
    }
    
    public function field_checkout_page() {
        $value = get_option('gmw_checkout_page_id', 0);
        wp_dropdown_pages([
            'name' => 'gmw_checkout_page_id',
            'selected' => $value,
            'show_option_none' => __('Select a page', 'generous-mediwaves'),
            'option_none_value' => 0,
        ]);
    }
    
    public function field_account_page() {
        $value = get_option('gmw_account_page_id', 0);
        wp_dropdown_pages([
            'name' => 'gmw_account_page_id',
            'selected' => $value,
            'show_option_none' => __('Select a page', 'generous-mediwaves'),
            'option_none_value' => 0,
        ]);
    }
}