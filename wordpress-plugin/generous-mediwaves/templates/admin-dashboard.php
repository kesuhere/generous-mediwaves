<?php
/**
 * Admin Dashboard Template
 */
?>
<div class="wrap gmw-admin">
    <h1><?php echo esc_html(get_admin_page_title()); ?></h1>
    
    <div class="gmw-dashboard-widgets">
        <div class="gmw-stats-grid">
            <div class="gmw-stat-card">
                <h3><?php _e('Active Products', 'generous-mediwaves'); ?></h3>
                <div class="gmw-stat-number"><?php echo number_format($stats['products']); ?></div>
                <a href="<?php echo admin_url('admin.php?page=gmw-products'); ?>" class="button button-secondary">
                    <?php _e('Manage Products', 'generous-mediwaves'); ?>
                </a>
            </div>
            
            <div class="gmw-stat-card">
                <h3><?php _e('Total Orders', 'generous-mediwaves'); ?></h3>
                <div class="gmw-stat-number"><?php echo number_format($stats['orders']); ?></div>
                <a href="<?php echo admin_url('admin.php?page=gmw-orders'); ?>" class="button button-secondary">
                    <?php _e('View Orders', 'generous-mediwaves'); ?>
                </a>
            </div>
            
            <div class="gmw-stat-card warning">
                <h3><?php _e('Pending Orders', 'generous-mediwaves'); ?></h3>
                <div class="gmw-stat-number"><?php echo number_format($stats['pending_orders']); ?></div>
                <a href="<?php echo admin_url('admin.php?page=gmw-orders&status=pending'); ?>" class="button button-secondary">
                    <?php _e('View Pending', 'generous-mediwaves'); ?>
                </a>
            </div>
            
            <div class="gmw-stat-card success">
                <h3><?php _e('Revenue (Paid)', 'generous-mediwaves'); ?></h3>
                <div class="gmw-stat-number"><?php echo wc_price($stats['revenue'] ?? 0, ['currency' => get_option('gmw_currency_symbol', '₹')]); ?></div>
            </div>
            
            <div class="gmw-stat-card warning">
                <h3><?php _e('Low Stock', 'generous-mediwaves'); ?></h3>
                <div class="gmw-stat-number"><?php echo number_format($stats['low_stock']); ?></div>
                <a href="<?php echo admin_url('admin.php?page=gmw-products&stock=low'); ?>" class="button button-secondary">
                    <?php _e('View Low Stock', 'generous-mediwaves'); ?>
                </a>
            </div>
        </div>
        
        <div class="gmw-recent-orders">
            <h2><?php _e('Recent Orders', 'generous-mediwaves'); ?></h2>
            <?php
            global $wpdb;
            $recent_orders = $wpdb->get_results("
                SELECT o.*, u.user_email, u.display_name 
                FROM {$wpdb->prefix}gmw_orders o
                LEFT JOIN {$wpdb->users} u ON o.user_id = u.ID
                ORDER BY o.created_at DESC LIMIT 10
            ");
            ?>
            <table class="wp-list-table widefat fixed striped">
                <thead>
                    <tr>
                        <th><?php _e('Order #', 'generous-mediwaves'); ?></th>
                        <th><?php _e('Customer', 'generous-mediwaves'); ?></th>
                        <th><?php _e('Status', 'generous-mediwaves'); ?></th>
                        <th><?php _e('Payment', 'generous-mediwaves'); ?></th>
                        <th><?php _e('Total', 'generous-mediwaves'); ?></th>
                        <th><?php _e('Date', 'generous-mediwaves'); ?></th>
                        <th><?php _e('Actions', 'generous-mediwaves'); ?></th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($recent_orders as $order): ?>
                    <tr>
                        <td><?php echo esc_html($order->order_number); ?></td>
                        <td>
                            <?php echo esc_html($order->display_name); ?>
                            <br><small><?php echo esc_html($order->user_email); ?></small>
                        </td>
                        <td>
                            <span class="gmw-status gmw-<?php echo esc_attr($order->status); ?>">
                                <?php echo esc_html(ucfirst($order->status)); ?>
                            </span>
                        </td>
                        <td>
                            <span class="gmw-status gmw-<?php echo esc_attr($order->payment_status); ?>">
                                <?php echo esc_html(ucfirst($order->payment_status)); ?>
                            </span>
                        </td>
                        <td><?php echo wc_price($order->total, ['currency' => get_option('gmw_currency_symbol', '₹')]); ?></td>
                        <td><?php echo date_i18n(get_option('date_format'), strtotime($order->created_at)); ?></td>
                        <td>
                            <a href="<?php echo admin_url('admin.php?page=gmw-orders&action=edit&id=' . $order->id); ?>" class="button button-small">
                                <?php _e('View', 'generous-mediwaves'); ?>
                            </a>
                        </td>
                    </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    </div>
</div>

<style>
.gmw-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 30px; }
.gmw-stat-card { background: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); border-left: 4px solid #2271b1; }
.gmw-stat-card.warning { border-left-color: #ffb900; }
.gmw-stat-card.success { border-left-color: #00a32a; }
.gmw-stat-card h3 { margin: 0 0 10px; font-size: 14px; color: #666; text-transform: uppercase; }
.gmw-stat-number { font-size: 32px; font-weight: bold; color: #222; margin: 10px 0; }
.gmw-stat-card .button { margin-top: 15px; }
.gmw-status { display: inline-block; padding: 3px 8px; border-radius: 3px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
.gmw-status.gmw-pending { background: #fff3cd; color: #856404; }
.gmw-status.gmw-confirmed { background: #d1ecf1; color: #0c5460; }
.gmw-status.gmw-shipped { background: #cce5ff; color: #004085; }
.gmw-status.gmw-delivered { background: #d4edda; color: #155724; }
.gmw-status.gmw-cancelled { background: #f8d7da; color: #721c24; }
.gmw-status.gmw-active { background: #d4edda; color: #155724; }
.gmw-status.gmw-inactive { background: #f8d7da; color: #721c24; }
</style>