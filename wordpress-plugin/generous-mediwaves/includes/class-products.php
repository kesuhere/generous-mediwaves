<?php
/**
 * GMW Products Class
 * Handles product management
 */

class GMW_Products {
    private static $instance = null;
    
    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    private function __construct() {
        add_action('init', [$this, 'register_post_type']);
        add_action('save_post_gmw_product', [$this, 'sync_product_meta']);
        add_filter('manage_gmw_product_posts_columns', [$this, 'add_admin_columns']);
        add_action('manage_gmw_product_posts_custom_column', [$this, 'render_admin_columns'], 10, 2);
    }
    
    /**
     * Register custom post type for products
     */
    public function register_post_type() {
        $labels = [
            'name' => __('Products', 'generous-mediwaves'),
            'singular_name' => __('Product', 'generous-mediwaves'),
            'add_new' => __('Add New', 'generous-mediwaves'),
            'add_new_item' => __('Add New Product', 'generous-mediwaves'),
            'edit_item' => __('Edit Product', 'generous-mediwaves'),
            'new_item' => __('New Product', 'generous-mediwaves'),
            'view_item' => __('View Product', 'generous-mediwaves'),
            'search_items' => __('Search Products', 'generous-mediwaves'),
            'not_found' => __('No products found', 'generous-mediwaves'),
            'not_found_in_trash' => __('No products found in trash', 'generous-mediwaves'),
        ];
        
        $args = [
            'labels' => $labels,
            'public' => true,
            'has_archive' => true,
            'show_in_rest' => true,
            'supports' => ['title', 'editor', 'thumbnail', 'excerpt', 'custom-fields'],
            'taxonomies' => ['gmw_category'],
            'menu_icon' => 'dashicons-cart',
            'menu_position' => 20,
            'show_in_menu' => 'generous-mediwaves',
            'rewrite' => ['slug' => 'product', 'with_front' => false],
        ];
        
        register_post_type('gmw_product', $args);
    }
    
    /**
     * Save product meta
     */
    public function sync_product_meta($post_id) {
        if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
        if (!current_user_can('edit_post', $post_id)) return;
        
        $fields = [
            'gmw_sku' => 'sku',
            'gmw_price' => 'price',
            'gmw_sale_price' => 'sale_price',
            'gmw_stock' => 'stock',
            'gmw_dosage' => 'dosage',
            'gmw_manufacturer' => 'manufacturer',
            'gmw_expiry_date' => 'expiry_date',
            'gmw_requires_prescription' => 'requires_prescription',
            'gmw_is_featured' => 'is_featured',
            'gmw_external_id' => 'external_id',
        ];
        
        global $wpdb;
        $table = $wpdb->prefix . 'gmw_products';
        
        $data = [];
        foreach ($fields as $meta_key => $db_field) {
            if (isset($_POST[$meta_key])) {
                $value = sanitize_text_field($_POST[$meta_key]);
                if ($db_field === 'price' || $db_field === 'sale_price') {
                    $data[$db_field] = floatval($value);
                } elseif (in_array($db_field, ['stock', 'requires_prescription', 'is_featured'])) {
                    $data[$db_field] = intval($value);
                } else {
                    $data[$db_field] = $value;
                }
            }
        }
        
        if (!empty($data)) {
            $existing = $wpdb->get_row($wpdb->prepare(
                "SELECT id FROM {$wpdb->prefix}gmw_products WHERE wp_post_id = %d",
                get_the_ID()
            ));
            
            if ($existing) {
                $wpdb->update($wpdb->prefix . 'gmw_products', $data, ['id' => $existing->id]);
            } else {
                $data['wp_post_id'] = get_the_ID();
                $data['name'] = get_the_title();
                $data['slug'] = get_post_field('post_name', get_the_ID());
                $wpdb->insert($wpdb->prefix . 'gmw_products', $data);
            }
        }
    }
    
    /**
     * Add admin columns
     */
    public function add_admin_columns($columns) {
        $new_columns = [];
        foreach ($columns as $key => $value) {
            $new_columns[$key] = $value;
            if ($key === 'title') {
                $new_columns['sku'] = __('SKU', 'generous-mediwaves');
                $new_columns['price'] = __('Price', 'generous-mediwaves');
                $new_columns['stock'] = __('Stock', 'generous-mediwaves');
                $new_columns['status'] = __('Status', 'generous-mediwaves');
            }
        }
        return $new_columns;
    }
    
    /**
     * Render admin columns
     */
    public function render_admin_columns($column, $post_id) {
        global $wpdb;
        $product = $wpdb->get_row($wpdb->prepare(
            "SELECT * FROM {$wpdb->prefix}gmw_products WHERE wp_post_id = %d",
            $post_id
        ));
        
        if (!$product) return;
        
        switch ($column) {
            case 'sku':
                echo esc_html($product->sku);
                break;
            case 'price':
                $price = $product->sale_price > 0 ? $product->sale_price : $product->price;
                echo wc_price($price, ['currency' => get_option('gmw_currency_symbol', '₹')]);
                break;
            case 'stock':
                $stock = $product->stock;
                $color = $stock === 0 ? 'red' : ($stock <= 10 ? 'orange' : 'green');
                echo '<span style="color:' . $color . ';font-weight:bold;">' . esc_html($stock) . '</span>';
                break;
            case 'status':
                $status = $product->is_active ? 'active' : 'inactive';
                echo '<span class="gmw-status gmw-' . $status . '">' . ucfirst($status) . '</span>';
                break;
        }
    }
}