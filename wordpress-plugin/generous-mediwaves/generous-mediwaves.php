<?php
/**
 * Plugin Name: Generous Mediwaves Pharmacy Integration
 * Plugin URI: https://generousmediwaves.com
 * Description: Integrates Generous Mediwaves Pharmacy Ecommerce with WordPress. Provides REST API for products, orders, and user synchronization.
 * Version: 1.0.0
 * Author: Generous Mediwaves
 * Author URI: https://generousmediwaves.com
 * License: GPL v2 or later
 * Text Domain: generous-mediwaves
 * Domain Path: /languages
 */

// Prevent direct access
if (!defined('ABSPATH')) {
    exit;
}

// Define plugin constants
define('GMW_VERSION', '1.0.0');
define('GMW_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('GMW_PLUGIN_URL', plugin_dir_url(__FILE__));
define('GMW_API_VERSION', 'v1');
define('GMW_API_BASE', '/wp-json/gmw/' . GMW_API_VERSION);

// Autoload classes
spl_autoload_register(function ($class_name) {
    $class_map = [
        'GMW_API' => 'includes/class-api.php',
        'GMW_Products' => 'includes/class-products.php',
        'GMW_Orders' => 'includes/class-orders.php',
        'GMW_Users' => 'includes/class-users.php',
        'GMW_Settings' => 'includes/class-settings.php',
        'GMW_Shortcodes' => 'includes/class-shortcodes.php',
        'GMW_Admin' => 'admin/class-admin.php',
    ];

    if (isset($class_map[$class_name])) {
        require_once GMW_PLUGIN_DIR . $class_map[$class_name];
    }
});

// Initialize plugin
add_action('plugins_loaded', 'gmw_init');
function gmw_init() {
    // Load text domain for translations
    load_plugin_textdomain('generous-mediwaves', false, dirname(plugin_basename(__FILE__)) . '/languages');

    // Initialize core classes
    GMW_Settings::get_instance();
    GMW_Products::get_instance();
    GMW_Orders::get_instance();
    GMW_Users::get_instance();
    GMW_API::get_instance();
    GMW_Shortcodes::get_instance();

    if (is_admin()) {
        GMW_Admin::get_instance();
    }
}

// Activation hook
register_activation_hook(__FILE__, 'gmw_activate');
function gmw_activate() {
    // Create custom tables
    gmw_create_tables();
    
    // Flush rewrite rules
    flush_rewrite_rules();
    
    // Set default options
    gmw_set_default_options();
}

// Deactivation hook
register_deactivation_hook(__FILE__, 'gmw_deactivate');
function gmw_deactivate() {
    flush_rewrite_rules();
}

// Create custom database tables
function gmw_create_tables() {
    global $wpdb;
    
    $charset_collate = $wpdb->get_charset_collate();
    
    // Products table
    $table_products = $wpdb->prefix . 'gmw_products';
    $sql_products = "CREATE TABLE $table_products (
        id bigint(20) NOT NULL AUTO_INCREMENT,
        wp_post_id bigint(20) DEFAULT NULL,
        sku varchar(100) NOT NULL,
        name varchar(255) NOT NULL,
        slug varchar(255) NOT NULL,
        description longtext,
        short_description text,
        price decimal(10,2) NOT NULL,
        sale_price decimal(10,2) DEFAULT NULL,
        category_id bigint(20) DEFAULT NULL,
        images longtext,
        thumbnail varchar(500) DEFAULT NULL,
        stock int(11) DEFAULT 0,
        is_active tinyint(1) DEFAULT 1,
        is_featured tinyint(1) DEFAULT 0,
        requires_prescription tinyint(1) DEFAULT 0,
        dosage varchar(255) DEFAULT NULL,
        manufacturer varchar(255) DEFAULT NULL,
        expiry_date date DEFAULT NULL,
        meta_title varchar(255) DEFAULT NULL,
        meta_description text DEFAULT NULL,
        external_id varchar(100) DEFAULT NULL,
        created_at datetime DEFAULT CURRENT_TIMESTAMP,
        updated_at datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY sku (sku),
        UNIQUE KEY slug (slug),
        KEY category_id (category_id),
        KEY is_active (is_active),
        KEY is_featured (is_featured),
        KEY external_id (external_id)
    ) $charset_collate;";
    
    // Categories table
    $table_categories = $wpdb->prefix . 'gmw_categories';
    $sql_categories = "CREATE TABLE $table_categories (
        id bigint(20) NOT NULL AUTO_INCREMENT,
        wp_term_id bigint(20) DEFAULT NULL,
        name varchar(255) NOT NULL,
        slug varchar(255) NOT NULL,
        description longtext,
        image_url varchar(500) DEFAULT NULL,
        is_active tinyint(1) DEFAULT 1,
        sort_order int(11) DEFAULT 0,
        external_id varchar(100) DEFAULT NULL,
        created_at datetime DEFAULT CURRENT_TIMESTAMP,
        updated_at datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY slug (slug),
        KEY is_active (is_active),
        KEY external_id (external_id)
    ) $charset_collate;";
    
    // Orders table
    $table_orders = $wpdb->prefix . 'gmw_orders';
    $sql_orders = "CREATE TABLE $table_orders (
        id bigint(20) NOT NULL AUTO_INCREMENT,
        user_id bigint(20) DEFAULT NULL,
        order_number varchar(50) NOT NULL,
        status varchar(50) DEFAULT 'pending',
        payment_status varchar(50) DEFAULT 'pending',
        payment_method varchar(100) DEFAULT NULL,
        subtotal decimal(10,2) DEFAULT 0,
        tax decimal(10,2) DEFAULT 0,
        shipping decimal(10,2) DEFAULT 0,
        total decimal(10,2) DEFAULT 0,
        items longtext,
        shipping_address longtext,
        billing_address longtext,
        notes text,
        external_id varchar(100) DEFAULT NULL,
        created_at datetime DEFAULT CURRENT_TIMESTAMP,
        updated_at datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY order_number (order_number),
        KEY user_id (user_id),
        KEY status (status),
        KEY payment_status (payment_status),
        KEY external_id (external_id)
    ) $charset_collate;";
    
    // User sync table
    $table_user_sync = $wpdb->prefix . 'gmw_user_sync';
    $sql_user_sync = "CREATE TABLE $table_user_sync (
        id bigint(20) NOT NULL AUTO_INCREMENT,
        wp_user_id bigint(20) NOT NULL,
        external_user_id varchar(100) DEFAULT NULL,
        external_email varchar(255) DEFAULT NULL,
        sync_status varchar(50) DEFAULT 'pending',
        last_sync datetime DEFAULT NULL,
        created_at datetime DEFAULT CURRENT_TIMESTAMP,
        updated_at datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY wp_user_id (wp_user_id),
        KEY external_user_id (external_user_id)
    ) $charset_collate;";
    
    // Settings table
    $table_settings = $wpdb->prefix . 'gmw_settings';
    $sql_settings = "CREATE TABLE $table_settings (
        id bigint(20) NOT NULL AUTO_INCREMENT,
        setting_key varchar(100) NOT NULL,
        setting_value longtext,
        setting_type varchar(20) DEFAULT 'string',
        description text,
        created_at datetime DEFAULT CURRENT_TIMESTAMP,
        updated_at datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY setting_key (setting_key)
    ) $charset_collate;";
    
    require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
    dbDelta($sql_products);
    dbDelta($sql_categories);
    dbDelta($sql_orders);
    dbDelta($sql_user_sync);
    dbDelta($sql_settings);
}

// Set default options
function gmw_set_default_options() {
    $defaults = [
        'gmw_api_enabled' => '1',
        'gmw_jwt_secret' => wp_generate_password(64, false),
        'gmw_currency_symbol' => '₹',
        'gmw_tax_rate' => '18',
        'gmw_free_shipping_threshold' => '500',
        'gmw_shipping_cost' => '50',
        'gmw_require_prescription' => '1',
        'gmw_sync_users' => '1',
        'gmw_external_api_url' => '',
        'gmw_external_api_key' => '',
    ];
    
    foreach ($defaults as $key => $value) {
        add_option($key, $value, '', 'no');
    }
}

// Register REST API routes
add_action('rest_api_init', 'gmw_register_rest_routes');
function gmw_register_rest_routes() {
    $namespace = 'gmw/' . GMW_API_VERSION;
    
    // Products
    register_rest_route($namespace, '/products', [
        'methods' => 'GET',
        'callback' => 'gmw_get_products',
        'permission_callback' => '__return_true',
    ]);
    
    register_rest_route($namespace, '/products/(?P<id>\d+)', [
        'methods' => 'GET',
        'callback' => 'gmw_get_product',
        'permission_callback' => '__return_true',
    ]);
    
    register_rest_route($namespace, '/products', [
        'methods' => 'POST',
        'callback' => 'gmw_create_product',
        'permission_callback' => 'gmw_check_admin_permission',
    ]);
    
    register_rest_route($namespace, '/products/(?P<id>\d+)', [
        'methods' => 'PUT',
        'callback' => 'gmw_update_product',
        'permission_callback' => 'gmw_check_admin_permission',
    ]);
    
    register_rest_route($namespace, '/products/(?P<id>\d+)', [
        'methods' => 'DELETE',
        'callback' => 'gmw_delete_product',
        'permission_callback' => 'gmw_check_admin_permission',
    ]);
    
    // Categories
    register_rest_route($namespace, '/categories', [
        'methods' => 'GET',
        'callback' => 'gmw_get_categories',
        'permission_callback' => '__return_true',
    ]);
    
    // Orders
    register_rest_route($namespace, '/orders', [
        'methods' => 'GET',
        'callback' => 'gmw_get_orders',
        'permission_callback' => 'gmw_check_user_permission',
    ]);
    
    register_rest_route($namespace, '/orders', [
        'methods' => 'POST',
        'callback' => 'gmw_create_order',
        'permission_callback' => 'gmw_check_user_permission',
    ]);
    
    register_rest_route($namespace, '/orders/(?P<id>\d+)', [
        'methods' => 'GET',
        'callback' => 'gmw_get_order',
        'permission_callback' => 'gmw_check_user_permission',
    ]);
    
    register_rest_route($namespace, '/orders/(?P<id>\d+)', [
        'methods' => 'PUT',
        'callback' => 'gmw_update_order',
        'permission_callback' => 'gmw_check_admin_permission',
    ]);
    
    // User sync
    register_rest_route($namespace, '/sync/user', [
        'methods' => 'POST',
        'callback' => 'gmw_sync_user',
        'permission_callback' => '__return_true',
    ]);
    
    // Settings
    register_rest_route($namespace, '/settings', [
        'methods' => 'GET',
        'callback' => 'gmw_get_settings',
        'permission_callback' => 'gmw_check_admin_permission',
    ]);
    
    register_rest_route($namespace, '/settings', [
        'methods' => 'POST',
        'callback' => 'gmw_update_settings',
        'permission_callback' => 'gmw_check_admin_permission',
    ]);
}

// Permission callbacks
function gmw_check_admin_permission($request) {
    return current_user_can('manage_options');
}

function gmw_check_user_permission($request) {
    return is_user_logged_in();
}

// API Callback functions
function gmw_get_products($request) {
    global $wpdb;
    $table = $wpdb->prefix . 'gmw_products';
    
    $params = $request->get_params();
    $page = isset($params['page']) ? max(1, intval($params['page'])) : 1;
    $per_page = isset($params['per_page']) ? min(100, max(1, intval($params['per_page']))) : 20;
    $search = isset($params['search']) ? sanitize_text_field($params['search']) : '';
    $category = isset($params['category']) ? intval($params['category']) : 0;
    $status = isset($params['status']) ? sanitize_text_field($params['status']) : '';
    $featured = isset($params['featured']) ? intval($params['featured']) : -1;
    
    $where = ['is_active = 1'];
    $params_sql = [];
    
    if ($search) {
        $where[] = '(name LIKE %s OR description LIKE %s OR sku LIKE %s)';
        $search_term = '%' . $wpdb->esc_like($search) . '%';
        $params_sql = array_merge($params_sql, [$search_term, $search_term, $search_term]);
    }
    
    if ($category) {
        $where[] = 'category_id = %d';
        $params_sql[] = $category;
    }
    
    if ($status) {
        $where[] = 'status = %s';
        $params_sql[] = $status;
    }
    
    if ($featured >= 0) {
        $where[] = 'is_featured = %d';
        $params_sql[] = $featured;
    }
    
    $where_clause = 'WHERE ' . implode(' AND ', $where);
    $offset = ($page - 1) * $per_page;
    
    $sql = "SELECT * FROM {$wpdb->prefix}gmw_products {$where_clause} ORDER BY is_featured DESC, created_at DESC LIMIT %d OFFSET %d";
    $params_sql = array_merge($params_sql, [$per_page, $offset]);
    
    $products = $wpdb->get_results($wpdb->prepare($sql, $params_sql));
    
    // Parse images JSON
    foreach ($products as $product) {
        $product->images = json_decode($product->images, true) ?: [];
    }
    
    // Get total count
    $count_sql = "SELECT COUNT(*) FROM {$wpdb->prefix}gmw_products {$where_clause}";
    $total = $wpdb->get_var($wpdb->prepare($count_sql, array_slice($params_sql, 0, -2)));
    
    return rest_ensure_response([
        'products' => $products,
        'total' => intval($total),
        'page' => $page,
        'per_page' => $per_page,
        'total_pages' => ceil($total / $per_page),
    ]);
}

function gmw_get_product($request) {
    global $wpdb;
    $id = intval($request['id']);
    
    $product = $wpdb->get_row($wpdb->prepare(
        "SELECT * FROM {$wpdb->prefix}gmw_products WHERE id = %d",
        $id
    ));
    
    if (!$product) {
        return new WP_Error('not_found', 'Product not found', ['status' => 404]);
    }
    
    $product->images = json_decode($product->images, true) ?: [];
    
    return rest_ensure_response($product);
}

function gmw_create_product($request) {
    global $wpdb;
    $data = $request->get_json_params();
    
    // Validate required fields
    $required = ['name', 'slug', 'price', 'sku'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return new WP_Error('missing_field', "Field '$field' is required", ['status' => 400]);
        }
    }
    
    // Check if slug or SKU already exists
    $existing = $wpdb->get_row($wpdb->prepare(
        "SELECT id FROM {$wpdb->prefix}gmw_products WHERE slug = %s OR sku = %s",
        $data['slug'], $data['sku']
    ));
    
    if ($existing) {
        return new WP_Error('duplicate', 'Product with this slug or SKU already exists', ['status' => 409]);
    }
    
    $insert_data = [
        'sku' => sanitize_text_field($data['sku']),
        'name' => sanitize_text_field($data['name']),
        'slug' => sanitize_title($data['slug']),
        'description' => isset($data['description']) ? wp_kses_post($data['description']) : '',
        'short_description' => isset($data['short_description']) ? sanitize_textarea_field($data['short_description']) : '',
        'price' => floatval($data['price']),
        'sale_price' => isset($data['sale_price']) ? floatval($data['sale_price']) : null,
        'category_id' => isset($data['category_id']) ? intval($data['category_id']) : null,
        'images' => isset($data['images']) ? wp_json_encode($data['images']) : '[]',
        'thumbnail' => isset($data['thumbnail']) ? esc_url_raw($data['thumbnail']) : null,
        'stock' => isset($data['stock']) ? intval($data['stock']) : 0,
        'is_active' => isset($data['is_active']) ? intval($data['is_active']) : 1,
        'is_featured' => isset($data['is_featured']) ? intval($data['is_featured']) : 0,
        'requires_prescription' => isset($data['requires_prescription']) ? intval($data['requires_prescription']) : 0,
        'dosage' => isset($data['dosage']) ? sanitize_text_field($data['dosage']) : '',
        'manufacturer' => isset($data['manufacturer']) ? sanitize_text_field($data['manufacturer']) : '',
        'expiry_date' => isset($data['expiry_date']) ? sanitize_text_field($data['expiry_date']) : null,
        'meta_title' => isset($data['meta_title']) ? sanitize_text_field($data['meta_title']) : '',
        'meta_description' => isset($data['meta_description']) ? sanitize_textarea_field($data['meta_description']) : '',
        'external_id' => isset($data['external_id']) ? sanitize_text_field($data['external_id']) : null,
    ];
    
    $wpdb->insert($wpdb->prefix . 'gmw_products', $insert_data);
    $id = $wpdb->insert_id;
    
    // Sync to external API if configured
    gmw_sync_product_to_external($id);
    
    return gmw_get_product(new WP_REST_Request('', '', ['id' => $id]));
}

function gmw_update_product($request) {
    global $wpdb;
    $id = intval($request['id']);
    $data = $request->get_json_params();
    
    $product = $wpdb->get_row($wpdb->prepare(
        "SELECT * FROM {$wpdb->prefix}gmw_products WHERE id = %d",
        $id
    ));
    
    if (!$product) {
        return new WP_Error('not_found', 'Product not found', ['status' => 404]);
    }
    
    // Check for duplicate slug/SKU
    if (isset($data['slug']) || isset($data['sku'])) {
        $slug = isset($data['slug']) ? sanitize_title($data['slug']) : $product->slug;
        $sku = isset($data['sku']) ? sanitize_text_field($data['sku']) : $product->sku;
        
        $existing = $wpdb->get_row($wpdb->prepare(
            "SELECT id FROM {$wpdb->prefix}gmw_products WHERE (slug = %s OR sku = %s) AND id != %d",
            $slug, $sku, $id
        ));
        
        if ($existing) {
            return new WP_Error('duplicate', 'Product with this slug or SKU already exists', ['status' => 409]);
        }
    }
    
    $update_data = [];
    $allowed_fields = [
        'sku', 'name', 'slug', 'description', 'short_description',
        'price', 'sale_price', 'category_id', 'stock', 'is_active',
        'is_featured', 'requires_prescription', 'dosage', 'manufacturer',
        'expiry_date', 'meta_title', 'meta_description', 'external_id'
    ];
    
    foreach ($allowed_fields as $field) {
        if (isset($data[$field])) {
            switch ($field) {
                case 'price':
                case 'sale_price':
                    $update_data[$field] = floatval($data[$field]);
                    break;
                case 'category_id':
                case 'stock':
                case 'is_active':
                case 'is_featured':
                case 'requires_prescription':
                    $update_data[$field] = intval($data[$field]);
                    break;
                case 'description':
                    $update_data[$field] = wp_kses_post($data[$field]);
                    break;
                case 'short_description':
                case 'meta_description':
                    $update_data[$field] = sanitize_textarea_field($data[$field]);
                    break;
                case 'images':
                    $update_data[$field] = wp_json_encode($data[$field]);
                    break;
                case 'thumbnail':
                    $update_data[$field] = esc_url_raw($data[$field]);
                    break;
                default:
                    $update_data[$field] = sanitize_text_field($data[$field]);
            }
        }
    }
    
    if (!empty($update_data)) {
        $wpdb->update(
            $wpdb->prefix . 'gmw_products',
            $update_data,
            ['id' => $id]
        );
        
        // Sync to external API
        gmw_sync_product_to_external($id);
    }
    
    return gmw_get_product(new WP_REST_Request('', '', ['id' => $id]));
}

function gmw_delete_product($request) {
    global $wpdb;
    $id = intval($request['id']);
    
    $wpdb->delete($wpdb->prefix . 'gmw_products', ['id' => $id]);
    
    return rest_ensure_response(['success' => true, 'message' => 'Product deleted']);
}

function gmw_get_categories($request) {
    global $wpdb;
    $categories = $wpdb->get_results(
        "SELECT * FROM {$wpdb->prefix}gmw_categories WHERE is_active = 1 ORDER BY sort_order, name"
    );
    
    return rest_ensure_response($categories);
}

function gmw_get_orders($request) {
    global $wpdb;
    $current_user = wp_get_current_user();
    $is_admin = current_user_can('manage_options');
    
    $params = $request->get_params();
    $page = isset($params['page']) ? max(1, intval($params['page'])) : 1;
    $per_page = isset($params['per_page']) ? min(100, max(1, intval($params['per_page']))) : 20;
    $status = isset($params['status']) ? sanitize_text_field($params['status']) : '';
    
    $where = [];
    $params_sql = [];
    
    if (!$is_admin) {
        $where[] = 'user_id = %d';
        $params_sql[] = get_current_user_id();
    }
    
    if ($status) {
        $where[] = 'status = %s';
        $params_sql[] = $status;
    }
    
    $where_clause = $where ? 'WHERE ' . implode(' AND ', $where) : '';
    $offset = ($page - 1) * $per_page;
    
    $sql = "SELECT * FROM {$wpdb->prefix}gmw_orders {$where_clause} ORDER BY created_at DESC LIMIT %d OFFSET %d";
    $params_sql = array_merge($params_sql, [$per_page, $offset]);
    
    $orders = $wpdb->get_results($wpdb->prepare($sql, $params_sql));
    
    foreach ($orders as $order) {
        $order->items = json_decode($order->items, true) ?: [];
        $order->shipping_address = json_decode($order->shipping_address, true) ?: [];
        $order->billing_address = json_decode($order->billing_address, true) ?: [];
    }
    
    $count_sql = "SELECT COUNT(*) FROM {$wpdb->prefix}gmw_orders {$where_clause}";
    $total = $wpdb->get_var($wpdb->prepare($count_sql, array_slice($params_sql, 0, -2)));
    
    return rest_ensure_response([
        'orders' => $orders,
        'total' => intval($total),
        'page' => $page,
        'per_page' => $per_page,
        'total_pages' => ceil($total / $per_page),
    ]);
}

function gmw_get_order($request) {
    global $wpdb;
    $id = intval($request['id']);
    $current_user = wp_get_current_user();
    $is_admin = current_user_can('manage_options');
    
    $where = ['id = %d'];
    $params = [$id];
    
    if (!$is_admin) {
        $where[] = 'user_id = %d';
        $params[] = get_current_user_id();
    }
    
    $order = $wpdb->get_row($wpdb->prepare(
        "SELECT * FROM {$wpdb->prefix}gmw_orders WHERE " . implode(' AND ', $where),
        $params
    ));
    
    if (!$order) {
        return new WP_Error('not_found', 'Order not found', ['status' => 404]);
    }
    
    $order->items = json_decode($order->items, true) ?: [];
    $order->shipping_address = json_decode($order->shipping_address, true) ?: [];
    $order->billing_address = json_decode($order->billing_address, true) ?: [];
    
    return rest_ensure_response($order);
}

function gmw_create_order($request) {
    global $wpdb;
    $data = $request->get_json_params();
    $user_id = get_current_user_id();
    
    // Validate required fields
    if (empty($data['items']) || !is_array($data['items']) || count($data['items']) === 0) {
        return new WP_Error('empty_cart', 'Cart is empty', ['status' => 400]);
    }
    
    // Validate shipping address
    $required_address = ['first_name', 'last_name', 'address', 'city', 'state', 'postcode', 'phone', 'email'];
    foreach ($required_address as $field) {
        if (empty($data['shipping_address'][$field])) {
            return new WP_Error('missing_address', "Shipping address field '$field' is required", ['status' => 400]);
        }
    }
    
    // Calculate totals
    $subtotal = 0;
    $order_items = [];
    
    foreach ($data['items'] as $item) {
        $product_id = intval($item['product_id']);
        $quantity = intval($item['quantity']);
        
        $product = $wpdb->get_row($wpdb->prepare(
            "SELECT * FROM {$wpdb->prefix}gmw_products WHERE id = %d AND is_active = 1",
            $product_id
        ));
        
        if (!$product) {
            return new WP_Error('invalid_product', "Product ID $product_id not found or inactive", ['status' => 400]);
        }
        
        if ($product->stock > 0 && $product->stock < $quantity) {
            return new WP_Error('insufficient_stock', "Insufficient stock for {$product->name}", ['status' => 400]);
        }
        
        $price = $product->sale_price > 0 ? $product->sale_price : $product->price;
        $item_total = $price * $quantity;
        $subtotal += $item_total;
        
        $order_items[] = [
            'product_id' => $product_id,
            'name' => $product->name,
            'price' => $price,
            'quantity' => $quantity,
            'total' => $item_total,
            'requires_prescription' => $product->requires_prescription,
        ];
        
        // Update stock
        $wpdb->update(
            $wpdb->prefix . 'gmw_products',
            ['stock' => $product->stock - $quantity],
            ['id' => $product_id]
        );
    }
    
    $tax_rate = floatval(get_option('gmw_tax_rate', 18));
    $tax = $subtotal * ($tax_rate / 100);
    $shipping_threshold = floatval(get_option('gmw_free_shipping_threshold', 500));
    $shipping = $subtotal >= $shipping_threshold ? 0 : floatval(get_option('gmw_shipping_cost', 50));
    $total = $subtotal + $tax + $shipping;
    
    $order_number = 'GMW-' . strtoupper(wp_generate_password(8, false));
    
    $insert_data = [
        'user_id' => $user_id,
        'order_number' => $order_number,
        'status' => 'pending',
        'payment_status' => 'pending',
        'payment_method' => isset($data['payment_method']) ? sanitize_text_field($data['payment_method']) : 'cod',
        'subtotal' => $subtotal,
        'tax' => $tax,
        'shipping' => $shipping,
        'total' => $total,
        'items' => wp_json_encode($order_items),
        'shipping_address' => wp_json_encode($data['shipping_address']),
        'billing_address' => wp_json_encode($data['billing_address'] ?? $data['shipping_address']),
        'notes' => isset($data['notes']) ? sanitize_textarea_field($data['notes']) : '',
    ];
    
    $wpdb->insert($wpdb->prefix . 'gmw_orders', $insert_data);
    $id = $wpdb->insert_id;
    
    // Send email notification
    gmw_send_order_email($id);
    
    return gmw_get_order(new WP_REST_Request('', '', ['id' => $id]));
}

function gmw_update_order($request) {
    global $wpdb;
    $id = intval($request['id']);
    $data = $request->get_json_params();
    
    $order = $wpdb->get_row($wpdb->prepare(
        "SELECT * FROM {$wpdb->prefix}gmw_orders WHERE id = %d",
        $id
    ));
    
    if (!$order) {
        return new WP_Error('not_found', 'Order not found', ['status' => 404]);
    }
    
    $allowed_fields = ['status', 'payment_status', 'payment_method', 'notes'];
    $update_data = [];
    
    foreach ($allowed_fields as $field) {
        if (isset($data[$field])) {
            $update_data[$field] = sanitize_text_field($data[$field]);
        }
    }
    
    if (!empty($update_data)) {
        $wpdb->update(
            $wpdb->prefix . 'gmw_orders',
            $update_data,
            ['id' => $id]
        );
    }
    
    return gmw_get_order(new WP_REST_Request('', '', ['id' => $id]));
}

function gmw_sync_user($request) {
    global $wpdb;
    $data = $request->get_json_params();
    
    $user_id = get_current_user_id();
    if (!$user_id) {
        return new WP_Error('not_logged_in', 'User not logged in', ['status' => 401]);
    }
    
    $user = get_user_by('id', $user_id);
    
    $sync_data = [
        'wp_user_id' => $user_id,
        'external_user_id' => isset($data['external_id']) ? sanitize_text_field($data['external_id']) : null,
        'external_email' => isset($data['external_email']) ? sanitize_email($data['external_email']) : $user->user_email,
        'sync_status' => 'synced',
        'last_sync' => current_time('mysql'),
    ];
    
    $existing = $wpdb->get_row($wpdb->prepare(
        "SELECT id FROM {$wpdb->prefix}gmw_user_sync WHERE wp_user_id = %d",
        $user_id
    ));
    
    if ($existing) {
        $wpdb->update(
            $wpdb->prefix . 'gmw_user_sync',
            $sync_data,
            ['wp_user_id' => $user_id]
        );
    } else {
        $wpdb->insert($wpdb->prefix . 'gmw_user_sync', $sync_data);
    }
    
    return rest_ensure_response(['success' => true, 'message' => 'User synced']);
}

function gmw_get_settings($request) {
    $settings = [
        'api_enabled' => get_option('gmw_api_enabled', '1'),
        'currency_symbol' => get_option('gmw_currency_symbol', '₹'),
        'tax_rate' => get_option('gmw_tax_rate', '18'),
        'free_shipping_threshold' => get_option('gmw_free_shipping_threshold', '500'),
        'shipping_cost' => get_option('gmw_shipping_cost', '50'),
        'require_prescription' => get_option('gmw_require_prescription', '1'),
        'sync_users' => get_option('gmw_sync_users', '1'),
        'external_api_url' => get_option('gmw_external_api_url', ''),
        'currency_symbol' => get_option('gmw_currency_symbol', '₹'),
    ];
    
    return rest_ensure_response($settings);
}

function gmw_update_settings($request) {
    $data = $request->get_json_params();
    
    $allowed_settings = [
        'gmw_api_enabled',
        'gmw_currency_symbol',
        'gmw_tax_rate',
        'gmw_free_shipping_threshold',
        'gmw_shipping_cost',
        'gmw_require_prescription',
        'gmw_sync_users',
        'gmw_external_api_url',
        'gmw_external_api_key',
    ];
    
    foreach ($allowed_settings as $setting) {
        if (isset($data[$setting])) {
            update_option($setting, sanitize_text_field($data[$setting]));
        }
    }
    
    return gmw_get_settings(new WP_REST_Request());
}

// Sync product to external API
function gmw_sync_product_to_external($product_id) {
    $external_url = get_option('gmw_external_api_url');
    $api_key = get_option('gmw_external_api_key');
    
    if (!$external_url || !$api_key) {
        return;
    }
    
    global $wpdb;
    $product = $wpdb->get_row($wpdb->prepare(
        "SELECT * FROM {$wpdb->prefix}gmw_products WHERE id = %d",
        $product_id
    ));
    
    if (!$product) return;
    
    $data = [
        'id' => $product->external_id ?: $product->id,
        'name' => $product->name,
        'slug' => $product->slug,
        'description' => $product->description,
        'short_description' => $product->short_description,
        'price' => $product->price,
        'sale_price' => $product->sale_price,
        'sku' => $product->sku,
        'category_id' => $product->category_id,
        'images' => json_decode($product->images, true) ?: [],
        'thumbnail' => $product->thumbnail,
        'stock' => $product->stock,
        'is_active' => (bool)$product->is_active,
        'is_featured' => (bool)$product->is_featured,
        'requires_prescription' => (bool)$product->requires_prescription,
        'dosage' => $product->dosage,
        'manufacturer' => $product->manufacturer,
        'expiry_date' => $product->expiry_date,
        'meta_title' => $product->meta_title,
        'meta_description' => $product->meta_description,
    ];
    
    $response = wp_remote_post(rtrim($external_url, '/') . '/api/admin/products', [
        'method' => $product->external_id ? 'PUT' : 'POST',
        'headers' => [
            'Authorization' => 'Bearer ' . get_option('gmw_external_api_key'),
            'Content-Type' => 'application/json',
        ],
        'body' => wp_json_encode($data),
        'timeout' => 30,
    ]);
    
    if (!is_wp_error($response) && $response['response']['code'] === 200) {
        $response_data = json_decode($response['body'], true);
        if (isset($response_data['id']) && !$product->external_id) {
            global $wpdb;
            $wpdb->update(
                $wpdb->prefix . 'gmw_products',
                ['external_id' => $response_data['id']],
                ['id' => $product->id]
            );
        }
    }
}

// Send order email
function gmw_send_order_email($order_id) {
    global $wpdb;
    $order = $wpdb->get_row($wpdb->prepare(
        "SELECT * FROM {$wpdb->prefix}gmw_orders WHERE id = %d",
        $order_id
    ));
    
    if (!$order) return;
    
    $user = get_user_by('id', $order->user_id);
    $items = json_decode($order->items, true);
    
    $subject = sprintf(__('Order Confirmation - %s', 'generous-mediwaves'), $order->order_number);
    
    $message = sprintf(
        __("Hello %s,\n\nThank you for your order %s!\n\nOrder Details:\n", 'generous-mediwaves'),
        $user->display_name,
        $order->order_number
    );
    
    foreach (json_decode($order->items, true) as $item) {
        $message .= sprintf("%s x %d - %s\n", $item['name'], $item['quantity'], wc_price($item['total']));
    }
    
    $message .= sprintf(
        "\nSubtotal: %s\nTax: %s\nShipping: %s\nTotal: %s\n\n",
        wc_price($order->subtotal),
        wc_price($order->tax),
        wc_price($order->shipping),
        wc_price($order->total)
    );
    
    $message .= __("We'll notify you when your order ships.\n\nThank you for shopping with Generous Mediwaves!", 'generous-mediwaves');
    
    wp_mail($user->user_email, $subject, $message);
    
    // Admin notification
    $admin_email = get_option('admin_email');
    wp_mail($admin_email, sprintf(__('New Order: %s', 'generous-mediwaves'), $order->order_number), $message);
}

// Enqueue admin assets
add_action('admin_enqueue_scripts', 'gmw_admin_enqueue_scripts');
function gmw_admin_enqueue_scripts($hook) {
    if (strpos($hook, 'gmw') !== false || strpos($hook, 'generous-mediwaves') !== false) {
        wp_enqueue_style('gmw-admin', GMW_PLUGIN_URL . 'assets/admin.css', [], GMW_VERSION);
        wp_enqueue_script('gmw-admin', GMW_PLUGIN_URL . 'assets/admin.js', ['jquery', 'wp-api'], GMW_VERSION, true);
        
        wp_localize_script('gmw-admin', 'gmwAdmin', [
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('gmw_nonce'),
            'apiUrl' => rest_url('gmw/' . GMW_API_VERSION),
            'strings' => [
                'confirmDelete' => __('Are you sure you want to delete this item?', 'generous-mediwaves'),
                'confirmSync' => __('Sync with external API?', 'generous-mediwaves'),
            ],
        ]);
    }
}

// Add admin menu
add_action('admin_menu', 'gmw_add_admin_menu');
function gmw_admin_menu() {
    add_menu_page(
        __('Generous Mediwaves', 'generous-mediwaves'),
        __('Mediwaves', 'generous-mediwaves'),
        'manage_options',
        'generous-mediwaves',
        'gmw_admin_dashboard',
        'dashicons-cart',
        56
    );
    
    add_submenu_page(
        'generous-mediwaves',
        __('Products', 'generous-mediwaves'),
        __('Products', 'generous-mediwaves'),
        'manage_options',
        'gmw-products',
        'gmw_admin_products'
    );
    
    add_submenu_page(
        'generous-mediwaves',
        __('Orders', 'generous-mediwaves'),
        __('Orders', 'generous-mediwaves'),
        'manage_options',
        'gmw-orders',
        'gmw_admin_orders'
    );
    
    add_submenu_page(
        'generous-mediwaves',
        __('Categories', 'generous-mediwaves'),
        __('Categories', 'generous-mediwaves'),
        'manage_options',
        'gmw-categories',
        'gmw_admin_categories'
    );
    
    add_submenu_page(
        'generous-mediwaves',
        __('Settings', 'generous-mediwaves'),
        __('Settings', 'generous-mediwaves'),
        'manage_options',
        'gmw-settings',
        'gmw_admin_settings'
    );
}

// Dashboard page
function gmw_admin_dashboard() {
    global $wpdb;
    
    $stats = [
        'products' => $wpdb->get_var("SELECT COUNT(*) FROM {$wpdb->prefix}gmw_products WHERE is_active = 1"),
        'orders' => $wpdb->get_var("SELECT COUNT(*) FROM {$wpdb->prefix}gmw_orders"),
        'pending_orders' => $wpdb->get_var("SELECT COUNT(*) FROM {$wpdb->prefix}gmw_orders WHERE status = 'pending'"),
        'revenue' => $wpdb->get_var("SELECT SUM(total) FROM {$wpdb->prefix}gmw_orders WHERE payment_status = 'paid'"),
        'low_stock' => $wpdb->get_var("SELECT COUNT(*) FROM {$wpdb->prefix}gmw_products WHERE stock > 0 AND stock <= 10 AND is_active = 1"),
    ];
    
    include GMW_PLUGIN_DIR . 'templates/admin-dashboard.php';
}

// Products admin page
function gmw_admin_products() {
    include GMW_PLUGIN_DIR . 'templates/admin-products.php';
}

// Orders admin page
function gmw_admin_orders() {
    include GMW_PLUGIN_DIR . 'templates/admin-orders.php';
}

// Categories admin page
function gmw_admin_categories() {
    include GMW_PLUGIN_DIR . 'templates/admin-categories.php';
}

// Settings page
function gmw_admin_settings() {
    if (isset($_POST['gmw_save_settings'])) {
        check_admin_referer('gmw_settings_nonce');
        
        $settings = [
            'gmw_api_enabled' => isset($_POST['gmw_api_enabled']) ? '1' : '0',
            'gmw_currency_symbol' => sanitize_text_field($_POST['gmw_currency_symbol']),
            'gmw_tax_rate' => sanitize_text_field($_POST['gmw_tax_rate']),
            'gmw_free_shipping_threshold' => sanitize_text_field($_POST['gmw_free_shipping_threshold']),
            'gmw_shipping_cost' => sanitize_text_field($_POST['gmw_shipping_cost']),
            'gmw_require_prescription' => isset($_POST['gmw_require_prescription']) ? '1' : '0',
            'gmw_sync_users' => isset($_POST['gmw_sync_users']) ? '1' : '0',
            'gmw_external_api_url' => esc_url_raw($_POST['gmw_external_api_url']),
            'gmw_external_api_key' => sanitize_text_field($_POST['gmw_external_api_key']),
        ];
        
        foreach ($settings as $key => $value) {
            update_option($key, $value);
        }
        
        echo '<div class="notice notice-success is-dismissible"><p>' . __('Settings saved.', 'generous-mediwaves') . '</p></div>';
    }
    
    include GMW_PLUGIN_DIR . 'templates/admin-settings.php';
}

// Register shortcodes
add_action('init', 'gmw_register_shortcodes');
function gmw_register_shortcodes() {
    add_shortcode('gmw_products', 'gmw_shortcode_products');
    add_shortcode('gmw_product', 'gmw_shortcode_product');
    add_shortcode('gmw_categories', 'gmw_shortcode_categories');
    add_shortcode('gmw_cart', 'gmw_shortcode_cart');
    add_shortcode('gmw_checkout', 'gmw_shortcode_checkout');
    add_shortcode('gmw_account', 'gmw_shortcode_account');
}

// Products shortcode
function gmw_shortcode_products($atts) {
    $atts = shortcode_atts([
        'limit' => '8',
        'category' => '',
        'featured' => 'false',
        'columns' => '4',
    ], $atts);
    
    global $wpdb;
    
    $where = ['is_active = 1'];
    $params = [];
    
    if ($atts['category']) {
        $where[] = 'category_id = %d';
        $params[] = intval($atts['category']);
    }
    
    if ($atts['featured'] === 'true') {
        $where[] = 'is_featured = 1';
    }
    
    $where_clause = 'WHERE ' . implode(' AND ', $where);
    $limit = intval($atts['limit']);
    
    $sql = "SELECT * FROM {$wpdb->prefix}gmw_products WHERE {$where_clause} ORDER BY is_featured DESC, created_at DESC LIMIT %d";
    $params = array_merge($params, [$limit]);
    
    $products = $wpdb->get_results($wpdb->prepare($sql, $params));
    
    foreach ($products as $product) {
        $product->images = json_decode($product->images, true) ?: [];
    }
    
    ob_start();
    include GMW_PLUGIN_DIR . 'templates/shortcode-products.php';
    return ob_get_clean();
}

// Single product shortcode
function gmw_shortcode_product($atts) {
    $atts = shortcode_atts(['id' => '', 'slug' => ''], $atts);
    
    global $wpdb;
    
    if ($atts['id']) {
        $product = $wpdb->get_row($wpdb->prepare(
            "SELECT * FROM {$wpdb->prefix}gmw_products WHERE id = %d AND is_active = 1",
            intval($atts['id'])
        ));
    } elseif ($atts['slug']) {
        $product = $wpdb->get_row($wpdb->prepare(
            "SELECT * FROM {$wpdb->prefix}gmw_products WHERE slug = %s AND is_active = 1",
            sanitize_title($atts['slug'])
        ));
    } else {
        return '<p class="gmw-error">' . __('Product not specified', 'generous-mediwaves') . '</p>';
    }
    
    if (!$product) {
        return '<p class="gmw-error">' . __('Product not found', 'generous-mediwaves') . '</p>';
    }
    
    $product->images = json_decode($product->images, true) ?: [];
    
    ob_start();
    include GMW_PLUGIN_DIR . 'templates/shortcode-product.php';
    return ob_get_clean();
}

// Categories shortcode
function gmw_shortcode_categories($atts) {
    global $wpdb;
    
    $categories = $wpdb->get_results(
        "SELECT * FROM {$wpdb->prefix}gmw_categories WHERE is_active = 1 ORDER BY sort_order, name"
    );
    
    ob_start();
    include GMW_PLUGIN_DIR . 'templates/shortcode-categories.php';
    return ob_get_clean();
}

// Cart shortcode
function gmw_shortcode_cart($atts) {
    if (!is_user_logged_in()) {
        return '<p class="gmw-notice">' . sprintf(
            __('<a href="%s">Log in</a> to view your cart', 'generous-mediwaves'),
            wp_login_url(get_permalink())
        ) . '</p>';
    }
    
    ob_start();
    include GMW_PLUGIN_DIR . 'templates/shortcode-cart.php';
    return ob_get_clean();
}

// Checkout shortcode
function gmw_shortcode_checkout($atts) {
    if (!is_user_logged_in()) {
        return '<p class="gmw-notice">' . sprintf(
            __('<a href="%s">Log in</a> to checkout', 'generous-mediwaves'),
            wp_login_url(get_permalink())
        ) . '</p>';
    }
    
    ob_start();
    include GMW_PLUGIN_DIR . 'templates/shortcode-checkout.php';
    return ob_get_clean();
}

// Account shortcode
function gmw_shortcode_account($atts) {
    if (!is_user_logged_in()) {
        return '<p class="gmw-notice">' . sprintf(
            __('<a href="%s">Log in</a> to view your account', 'generous-mediwaves'),
            wp_login_url(get_permalink())
        ) . '</p>';
    }
    
    ob_start();
    include GMW_PLUGIN_DIR . 'templates/shortcode-account.php';
    return ob_get_clean();
}

// Enqueue frontend assets
add_action('wp_enqueue_scripts', 'gmw_enqueue_frontend_scripts');
function gmw_enqueue_frontend_scripts() {
    if (is_page() || is_single()) {
        wp_enqueue_style('gmw-frontend', GMW_PLUGIN_URL . 'assets/frontend.css', [], GMW_VERSION);
        wp_enqueue_script('gmw-frontend', GMW_PLUGIN_URL . 'assets/frontend.js', ['jquery'], GMW_VERSION, true);
        
        wp_localize_script('gmw-frontend', 'gmwFrontend', [
            'apiUrl' => rest_url('gmw/' . GMW_API_VERSION),
            'nonce' => wp_create_nonce('wp_rest'),
            'cartUrl' => get_permalink(get_option('gmw_cart_page_id')),
            'checkoutUrl' => get_permalink(get_option('gmw_checkout_page_id')),
            'accountUrl' => get_permalink(get_option('gmw_account_page_id')),
            'strings' => [
                'addToCart' => __('Add to Cart', 'generous-mediwaves'),
                'addedToCart' => __('Added to cart!', 'generous-mediwaves'),
                'removeFromCart' => __('Remove from cart', 'generous-mediwaves'),
                'updateCart' => __('Update Cart', 'generous-mediwaves'),
                'proceedToCheckout' => __('Proceed to Checkout', 'generous-mediwaves'),
                'cartEmpty' => __('Your cart is empty', 'generous-mediwaves'),
            ],
        ]);
    }
}

// Add plugin settings link
add_filter('plugin_action_links_' . plugin_basename(__FILE__), 'gmw_plugin_action_links');
function gmw_plugin_action_links($links) {
    $settings_link = '<a href="' . admin_url('admin.php?page=gmw-settings') . '">' . __('Settings', 'generous-mediwaves') . '</a>';
    array_unshift($links, $settings_link);
    return $links;
}

// Sync user on login
add_action('wp_login', 'gmw_sync_user_on_login', 10, 2);
function gmw_sync_user_on_login($user_login, $user) {
    if (get_option('gmw_sync_users', '1') === '1') {
        gmw_sync_user_to_external($user);
    }
}

// Sync user to external API
function gmw_sync_user_to_external($user) {
    $external_url = get_option('gmw_external_api_url');
    $api_key = get_option('gmw_external_api_key');
    
    if (!$external_url || !$api_key) return;
    
    $data = [
        'id' => $user->ID,
        'email' => $user->user_email,
        'name' => $user->display_name,
        'first_name' => $user->first_name,
        'last_name' => $user->last_name,
        'phone' => get_user_meta($user->ID, 'phone', true),
    ];
    
    wp_remote_post(rtrim(get_option('gmw_external_api_url'), '/') . '/api/auth/sync', [
        'method' => 'POST',
        'headers' => [
            'Authorization' => 'Bearer ' . get_option('gmw_external_api_key'),
            'Content-Type' => 'application/json',
        ],
        'body' => wp_json_encode($data),
        'timeout' => 10,
    ]);
}