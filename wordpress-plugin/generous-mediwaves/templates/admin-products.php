<?php
/**
 * Admin Products Template
 */
global $wpdb;

// Handle actions
if (isset($_GET['action']) && isset($_GET['id'])) {
    $id = intval($_GET['id']);
    
    if ($_GET['action'] === 'delete') {
        check_admin_referer('gmw_delete_product_' . $id);
        $wpdb->delete($wpdb->prefix . 'gmw_products', ['id' => $id]);
        echo '<div class="notice notice-success is-dismissible"><p>' . __('Product deleted.', 'generous-mediwaves') . '</p></div>';
    } elseif ($_GET['action'] === 'toggle') {
        check_admin_referer('gmw_toggle_product_' . $id);
        $product = $wpdb->get_row($wpdb->prepare("SELECT is_active FROM {$wpdb->prefix}gmw_products WHERE id = %d", $_GET['id']));
        $new_status = $product->is_active ? 0 : 1;
        $wpdb->update($wpdb->prefix . 'gmw_products', ['is_active' => $new_status], ['id' => $id]);
    }
}

// Pagination
$per_page = 20;
$page = max(1, intval($_GET['paged'] ?? 1));
$offset = ($page - 1) * 20;

$where = [];
$params = [];

if (isset($_GET['status'])) {
    if ($_GET['status'] === 'active') $where[] = 'is_active = 1';
    elseif ($_GET['status'] === 'inactive') $where[] = 'is_active = 0';
    elseif ($_GET['status'] === 'low') $where[] = 'stock > 0 AND stock <= 10';
    elseif ($_GET['status'] === 'out') $where[] = 'stock = 0';
}

if (!empty($_GET['s'])) {
    $search = '%' . $wpdb->esc_like($_GET['s']) . '%';
    $where[] = '(name LIKE %s OR sku LIKE %s OR description LIKE %s)';
    $search_params = [$params['s'], $params['s'], $params['s']];
}

$where_clause = $where ? 'WHERE ' . implode(' AND ', $where) : '';

$total = $wpdb->get_var($wpdb->prepare(
    "SELECT COUNT(*) FROM {$wpdb->prefix}gmw_products $where_clause",
    $params
));

$products = $wpdb->get_results($wpdb->prepare(
    "SELECT * FROM {$wpdb->prefix}gmw_products $where_clause ORDER BY created_at DESC LIMIT %d OFFSET %d",
    array_merge($params, [20, ($page - 1) * 20])
));

$total_pages = ceil($total / 20);
?>
<div class="wrap gmw-admin">
    <h1><?php echo esc_html(get_admin_page_title()); ?>
        <a href="<?php echo admin_url('post-new.php?post_type=gmw_product'); ?>" class="add-new-h2"><?php _e('Add New', 'generous-mediwaves'); ?></a>
    </h1>
    
    <form method="get" class="gmw-filters">
        <input type="hidden" name="page" value="gmw-products" />
        
        <input type="search" name="s" value="<?php echo esc_attr($_GET['s'] ?? ''); ?>" placeholder="<?php _e('Search products...', 'generous-mediwaves'); ?>" />
        
        <select name="status">
            <option value=""><?php _e('All Statuses', 'generous-mediwaves'); ?></option>
            <option value="active" <?php selected($_GET['status'] ?? '', 'active'); ?>><?php _e('Active', 'generous-mediwaves'); ?></option>
            <option value="inactive"><?php _e('Inactive', 'generous-mediwaves'); ?></option>
            <option value="low"><?php _e('Low Stock', 'generous-mediwaves'); ?></option>
            <option value="out"><?php _e('Out of Stock', 'generous-mediwaves'); ?></option>
        </select>
        
        <input type="submit" class="button" value="<?php _e('Filter', 'generous-mediwaves'); ?>" />
    </form>
    
    <table class="wp-list-table widefat fixed striped">
        <thead>
            <tr>
                <th><?php _e('Product', 'generous-mediwaves'); ?></th>
                <th><?php _e('SKU', 'generous-mediwaves'); ?></th>
                <th><?php _e('Price', 'generous-mediwaves'); ?></th>
                <th><?php _e('Stock', 'generous-mediwaves'); ?></th>
                <th><?php _e('Status', 'generous-mediwaves'); ?></th>
                <th><?php _e('Featured', 'generous-mediwaves'); ?></th>
                <th><?php _e('Prescription', 'generous-mediwaves'); ?></th>
                <th><?php _e('Actions', 'generous-mediwaves'); ?></th>
            </tr>
        </thead>
        <tbody>
            <?php foreach ($products as $product): 
                $edit_url = admin_url('post.php?post=' . $product->wp_post_id . '&action=edit');
                $delete_nonce = wp_create_nonce('gmw_delete_product_' . $product->id);
                $toggle_nonce = wp_create_nonce('gmw_toggle_product_' . $product->id);
            ?>
            <tr>
                <td>
                    <strong><a href="<?php echo esc_url($edit_url); ?>"><?php echo esc_html($product->name); ?></a></strong>
                    <?php if ($product->external_id): ?>
                        <br><small><?php _e('External ID:', 'generous-mediwaves'); ?> <?php echo esc_html($product->external_id); ?></small>
                    <?php endif; ?>
                </td>
                <td><?php echo esc_html($product->sku); ?></td>
                <td>
                    <?php 
                    $price = $product->sale_price > 0 ? $product->sale_price : $product->price;
                    echo wc_price($price, ['currency' => get_option('gmw_currency_symbol', '₹')]);
                    if ($product->sale_price > 0) {
                        echo ' <del>' . wc_price($product->price, ['currency' => get_option('gmw_currency_symbol', '₹')]) . '</del>';
                    }
                    ?>
                </td>
                <td>
                    <?php 
                    $stock = $product->stock;
                    $color = $stock === 0 ? '#dc3232' : ($stock <= 10 ? '#ffb900' : '#46b450');
                    echo '<span style="color:' . $color . ';font-weight:bold;">' . esc_html($stock) . '</span>';
                    ?>
                </td>
                <td>
                    <span class="gmw-status gmw-<?php echo $product->is_active ? 'active' : 'inactive'; ?>">
                        <?php echo $product->is_active ? __('Active', 'generous-mediwaves') : __('Inactive', 'generous-mediwaves'); ?>
                    </span>
                </td>
                <td><?php echo $product->is_featured ? '<span class="dashicons dashicons-yes" style="color:green;"></span>' : '<span class="dashicons dashicons-no" style="color:#ccc;"></span>'; ?></td>
                <td><?php echo $product->requires_prescription ? '<span class="dashicons dashicons-yes" style="color:#dc3232;"></span>' : '<span class="dashicons dashicons-no" style="color:#ccc;"></span>'; ?></td>
                <td>
                    <a href="<?php echo esc_url($edit_url); ?>" class="button button-small"><?php _e('Edit', 'generous-mediwaves'); ?></a>
                    <a href="<?php echo wp_nonce_url(admin_url('admin.php?page=gmw-products&action=toggle&id=' . $product->id), 'gmw_toggle_product_' . $product->id); ?>" class="button button-small">
                        <?php echo $product->is_active ? __('Deactivate', 'generous-mediwaves') : __('Activate', 'generous-mediwaves'); ?>
                    </a>
                    <a href="<?php echo wp_nonce_url(admin_url('admin.php?page=gmw-products&action=delete&id=' . $product->id), 'gmw_delete_product_' . $product->id); ?>" class="button button-small gmw-delete" style="color:red;"><?php _e('Delete', 'generous-mediwaves'); ?></a>
                </td>
            </tr>
            <?php endforeach; ?>
        </tbody>
    </table>
    
    <?php if ($total_pages > 1): ?>
    <div class="tablenav">
        <div class="tablenav-pages">
            <?php 
            $base_url = add_query_arg('paged', '%#%');
            echo paginate_links([
                'base' => $base_url,
                'format' => '',
                'current' => $page,
                'total' => $total_pages,
            ]);
            ?>
        </div>
    </div>
    <?php endif; ?>
</div>