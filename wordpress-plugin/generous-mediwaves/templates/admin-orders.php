<?php
/**
 * Admin Orders Template
 */
global $wpdb;

// Handle status update
if (isset($_POST['gmw_update_order'])) {
    check_admin_referer('gmw_update_order_' . $_POST['order_id']);
    
    $order_id = intval($_POST['order_id']);
    $status = sanitize_text_field($_POST['status']);
    $payment_status = sanitize_text_field($_POST['payment_status']);
    
    $wpdb->update(
        $wpdb->prefix . 'gmw_orders',
        ['status' => $status, 'payment_status' => $payment_status],
        ['id' => $_POST['order_id']]
    );
    
    echo '<div class="notice notice-success is-dismissible"><p>' . __('Order updated.', 'generous-mediwaves') . '</p></div>';
}

// Pagination
$per_page = 20;
$page = max(1, intval($_GET['paged'] ?? 1));
$offset = ($page - 1) * 20;

$where = [];
$params = [];

if (isset($_GET['status'])) {
    $where[] = 'status = %s';
    $params[] = sanitize_text_field($_GET['status']);
}

if (isset($_GET['payment_status'])) {
    $where[] = 'payment_status = %s';
    $params[] = sanitize_text_field($_GET['payment_status']);
}

$where_clause = $where ? 'WHERE ' . implode(' AND ', $where) : '';

$total = $wpdb->get_var($wpdb->prepare(
    "SELECT COUNT(*) FROM {$wpdb->prefix}gmw_orders $where_clause",
    $params
));

$orders = $wpdb->get_results($wpdb->prepare(
    "SELECT o.*, u.user_email, u.display_name 
     FROM {$wpdb->prefix}gmw_orders o
     LEFT JOIN {$wpdb->users} u ON o.user_id = u.ID
     $where_clause
     ORDER BY o.created_at DESC LIMIT %d OFFSET %d",
    array_merge($params, [20, ($page - 1) * 20])
));

$total_pages = ceil($total / 20);
?>
<div class="wrap gmw-admin">
    <h1><?php echo esc_html(get_admin_page_title()); ?></h1>
    
    <form method="get" class="gmw-filters">
        <input type="hidden" name="page" value="gmw-orders" />
        
        <select name="status">
            <option value=""><?php _e('All Statuses', 'generous-mediwaves'); ?></option>
            <option value="pending" <?php selected($_GET['status'] ?? '', 'pending'); ?>><?php _e('Pending', 'generous-mediwaves'); ?></option>
            <option value="confirmed" <?php selected($_GET['status'] ?? '', 'confirmed'); ?>><?php _e('Confirmed', 'generous-mediwaves'); ?></option>
            <option value="shipped" <?php selected($_GET['status'] ?? '', 'shipped'); ?>><?php _e('Shipped', 'generous-mediwaves'); ?></option>
            <option value="delivered" <?php selected($_GET['status'] ?? '', 'delivered'); ?>><?php _e('Delivered', 'generous-mediwaves'); ?></option>
            <option value="cancelled" <?php selected($_GET['status'] ?? '', 'cancelled'); ?>><?php _e('Cancelled', 'generous-mediwaves'); ?></option>
        </select>
        
        <select name="payment_status">
            <option value=""><?php _e('All Payment Statuses', 'generous-mediwaves'); ?></option>
            <option value="pending" <?php selected($_GET['payment_status'] ?? '', 'pending'); ?>><?php _e('Pending', 'generous-mediwaves'); ?></option>
            <option value="paid" <?php selected($_GET['payment_status'] ?? '', 'paid'); ?>><?php _e('Paid', 'generous-mediwaves'); ?></option>
            <option value="failed" <?php selected($_GET['payment_status'] ?? '', 'failed'); ?>><?php _e('Failed', 'generous-mediwaves'); ?></option>
            <option value="refunded" <?php selected($_GET['payment_status'] ?? '', 'refunded'); ?>><?php _e('Refunded', 'generous-mediwaves'); ?></option>
        </select>
        
        <input type="submit" class="button" value="<?php _e('Filter', 'generous-mediwaves'); ?>" />
    </form>
    
    <table class="wp-list-table widefat fixed striped">
        <thead>
            <tr>
                <th><?php _e('Order #', 'generous-mediwaves'); ?></th>
                <th><?php _e('Customer', 'generous-mediwaves'); ?></th>
                <th><?php _e('Items', 'generous-mediwaves'); ?></th>
                <th><?php _e('Status', 'generous-mediwaves'); ?></th>
                <th><?php _e('Payment', 'generous-mediwaves'); ?></th>
                <th><?php _e('Total', 'generous-mediwaves'); ?></th>
                <th><?php _e('Date', 'generous-mediwaves'); ?></th>
                <th><?php _e('Actions', 'generous-mediwaves'); ?></th>
            </tr>
        </thead>
        <tbody>
            <?php foreach ($orders as $order): 
                $items = json_decode($order->items, true) ?: [];
            ?>
            <tr>
                <td>
                    <strong><?php echo esc_html($order->order_number); ?></strong>
                    <?php if ($order->external_id): ?>
                        <br><small><?php _e('Ext:', 'generous-mediwaves'); ?> <?php echo esc_html($order->external_id); ?></small>
                    <?php endif; ?>
                </td>
                <td>
                    <strong><?php echo esc_html($order->display_name); ?></strong>
                    <br><small><?php echo esc_html($order->user_email); ?></small>
                </td>
                <td>
                    <?php foreach ($items as $item): ?>
                        <div><?php echo esc_html($item['name']); ?> × <?php echo intval($item['quantity']); ?></div>
                    <?php endforeach; ?>
                </td>
                <td>
                    <form method="post" style="display:inline;">
                        <input type="hidden" name="order_id" value="<?php echo esc_attr($order->id); ?>" />
                        <?php wp_nonce_field('gmw_update_order_' . $order->id); ?>
                        <select name="status" style="width:auto;">
                            <option value="pending" <?php selected($order->status, 'pending'); ?>><?php _e('Pending', 'generous-mediwaves'); ?></option>
                            <option value="confirmed" <?php selected($order->status, 'confirmed'); ?>><?php _e('Confirmed', 'generous-mediwaves'); ?></option>
                            <option value="shipped" <?php selected($order->status, 'shipped'); ?>><?php _e('Shipped', 'generous-mediwaves'); ?></option>
                            <option value="delivered" <?php selected($order->status, 'delivered'); ?>><?php _e('Delivered', 'generous-mediwaves'); ?></option>
                            <option value="cancelled" <?php selected($order->status, 'cancelled'); ?>><?php _e('Cancelled', 'generous-mediwaves'); ?></option>
                        </select>
                        <input type="submit" name="gmw_update_order" class="button button-small" value="<?php _e('Update', 'generous-mediwaves'); ?>" />
                    </form>
                </td>
                <td>
                    <form method="post" style="display:inline;">
                        <input type="hidden" name="order_id" value="<?php echo esc_attr($order->id); ?>" />
                        <?php wp_nonce_field('gmw_update_order_' . $order->id); ?>
                        <select name="payment_status" style="width:auto;">
                            <option value="pending" <?php selected($order->payment_status, 'pending'); ?>><?php _e('Pending', 'generous-mediwaves'); ?></option>
                            <option value="paid" <?php selected($order->payment_status, 'paid'); ?>><?php _e('Paid', 'generous-mediwaves'); ?></option>
                            <option value="failed" <?php selected($order->payment_status, 'failed'); ?>><?php _e('Failed', 'generous-mediwaves'); ?></option>
                            <option value="refunded" <?php selected($order->payment_status, 'refunded'); ?>><?php _e('Refunded', 'generous-mediwaves'); ?></option>
                        </select>
                        <input type="submit" name="gmw_update_order" class="button button-small" value="<?php _e('Update', 'generous-mediwaves'); ?>" />
                    </form>
                </td>
                <td><?php echo wc_price($order->total, ['currency' => get_option('gmw_currency_symbol', '₹')]); ?></td>
                <td><?php echo date_i18n(get_option('date_format'), strtotime($order->created_at)); ?></td>
                <td>
                    <button type="button" class="button button-small gmw-view-order" data-order-id="<?php echo esc_attr($order->id); ?>">
                        <?php _e('View', 'generous-mediwaves'); ?>
                    </a>
                </td>
            </tr>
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