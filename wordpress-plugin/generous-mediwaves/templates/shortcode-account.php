<?php
/**
 * Account Shortcode Template
 */
global $wpdb;
$user_id = get_current_user_id();
$user = get_user_by('id', $user_id);

$orders = $wpdb->get_results($wpdb->prepare(
    "SELECT * FROM {$wpdb->prefix}gmw_orders WHERE user_id = %d ORDER BY created_at DESC",
    $user_id
));

$addresses = get_user_meta($user_id, 'addresses', true) ?: [];
?>
<div class="gmw-account">
    <div class="gmw-account-grid">
        <aside class="gmw-account-sidebar">
            <div class="gmw-account-header">
                <div class="gmw-account-avatar">
                    <?php echo get_avatar($user_id, 80); ?>
                </div>
                <h3><?php echo esc_html($user->display_name); ?></h3>
                <p><?php echo esc_html($user->user_email); ?></p>
            </div>
            
            <nav class="gmw-account-nav">
                <a href="#orders" class="gmw-nav-item active" data-tab="orders">
                    <span class="dashicons dashicons-cart"></span>
                    <?php _e('My Orders', 'generous-mediwaves'); ?>
                    <span class="gmw-count"><?php echo count($orders); ?></span>
                </a>
                <a href="#addresses" class="gmw-nav-item" data-tab="addresses">
                    <span class="dashicons dashicons-location"></span>
                    <?php _e('Addresses', 'generous-mediwaves'); ?>
                    <span class="gmw-count"><?php echo count($addresses); ?></span>
                </a>
                <a href="#profile" class="gmw-nav-item" data-tab="profile">
                    <span class="dashicons dashicons-admin-users"></span>
                    <?php _e('Profile', 'generous-mediwaves'); ?>
                </a>
                <a href="#prescriptions" class="gmw-nav-item" data-tab="prescriptions">
                    <span class="dashicons dashicons-media-document"></span>
                    <?php _e('Prescriptions', 'generous-mediwaves'); ?>
                </a>
                <a href="<?php echo wp_logout_url(get_permalink()); ?>" class="gmw-nav-item gmw-logout">
                    <span class="dashicons dashicons-exit"></span>
                    <?php _e('Logout', 'generous-mediwaves'); ?>
                </a>
            </nav>
        </aside>
        
        <main class="gmw-account-content">
            <section id="orders" class="gmw-tab-panel active">
                <div class="gmw-section-header">
                    <h2><?php _e('My Orders', 'generous-mediwaves'); ?></h2>
                </div>
                
                <?php if (empty($orders)): ?>
                    <div class="gmw-empty-state">
                        <span class="dashicons dashicons-cart"></span>
                        <h3><?php _e('No orders yet', 'generous-mediwaves'); ?></h3>
                        <p><?php _e('When you place an order, it will appear here.', 'generous-mediwaves'); ?></p>
                        <a href="<?php echo esc_url(get_permalink(get_option('gmw_shop_page_id'))); ?>" class="button button-primary">
                            <?php _e('Start Shopping', 'generous-mediwaves'); ?>
                        </a>
                    </div>
                <?php else: ?>
                    <div class="gmw-orders-list">
                        <?php foreach ($orders as $order): 
                            $items = json_decode($order->items, true) ?: [];
                        ?>
                        <article class="gmw-order-card">
                            <header class="gmw-order-header">
                                <div class="gmw-order-info">
                                    <h3><?php echo esc_html($order->order_number); ?></h3>
                                    <time><?php echo date_i18n(get_option('date_format'), strtotime($order->created_at)); ?></time>
                                </div>
                                <div class="gmw-order-status">
                                    <span class="gmw-status gmw-<?php echo esc_attr($order->status); ?>">
                                        <?php echo esc_html(ucfirst($order->status)); ?>
                                    </span>
                                    <span class="gmw-payment-status gmw-<?php echo esc_attr($order->payment_status); ?>">
                                        <?php echo esc_html(ucfirst($order->payment_status)); ?>
                                    </span>
                                </div>
                            </header>
                            
                            <div class="gmw-order-items">
                                <?php foreach ($items as $item): ?>
                                <div class="gmw-order-item">
                                    <img src="<?php echo esc_url($item['thumbnail'] ?? ''); ?>" alt="" class="gmw-order-item-image" />
                                    <div class="gmw-order-item-details">
                                        <h4><?php echo esc_html($item['name']); ?></h4>
                                        <span class="gmw-order-item-qty"><?php echo intval($item['quantity']); ?> × <?php echo wc_price($item['price'], ['currency' => get_option('gmw_currency_symbol', '₹')]); ?></span>
                                    </div>
                                    <span class="gmw-order-item-total"><?php echo wc_price($item['total'], ['currency' => get_option('gmw_currency_symbol', '₹')]); ?></span>
                                </div>
                                <?php endforeach; ?>
                            </div>
                            
                            <footer class="gmw-order-footer">
                                <div class="gmw-order-total">
                                    <strong><?php _e('Total:', 'generous-mediwaves'); ?></strong>
                                    <span><?php echo wc_price($order->total, ['currency' => get_option('gmw_currency_symbol', '₹')]); ?></span>
                                </div>
                                <a href="<?php echo add_query_arg('order_id', $order->id, get_permalink()); ?>" class="button button-secondary">
                                    <?php _e('View Details', 'generous-mediwaves'); ?>
                                </a>
                            </footer>
                        </article>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>
            </section>
            
            <section id="addresses" class="gmw-tab-panel">
                <div class="gmw-section-header">
                    <h2><?php _e('My Addresses', 'generous-mediwaves'); ?></h2>
                    <button type="button" class="button button-primary gmw-add-address"><?php _e('Add New Address', 'generous-mediwaves'); ?></button>
                </div>
                
                <?php if (empty($addresses)): ?>
                    <p><?php _e('You have no saved addresses.', 'generous-mediwaves'); ?></p>
                <?php else: ?>
                    <div class="gmw-addresses-grid">
                        <?php foreach ($addresses as $index => $address): ?>
                        <article class="gmw-address-card">
                            <header>
                                <h3><?php echo esc_html($address['type'] ?? 'Address'); ?></h3>
                                <?php if (!empty($address['is_default'])): ?>
                                    <span class="gmw-badge gmw-default"><?php _e('Default', 'generous-mediwaves'); ?></span>
                                <?php endif; ?>
                            </header>
                            <address>
                                <?php echo esc_html($address['name'] ?? ''); ?><br>
                                <?php echo esc_html($address['address'] ?? ''); ?><br>
                                <?php echo esc_html($address['city'] ?? ''); ?>, <?php echo esc_html($address['state'] ?? ''); ?> <?php echo esc_html($address['postcode'] ?? ''); ?><br>
                                <?php echo esc_html($address['country'] ?? 'India'); ?><br>
                                <?php _e('Phone:', 'generous-mediwaves'); ?> <?php echo esc_html($address['phone'] ?? ''); ?>
                            </address>
                            <footer>
                                <button type="button" class="button button-secondary gmw-edit-address" data-index="<?php echo $index; ?>"><?php _e('Edit', 'generous-mediwaves'); ?></button>
                                <button type="button" class="button button-link-delete gmw-delete-address" data-index="<?php echo $index; ?>"><?php _e('Delete', 'generous-mediwaves'); ?></button>
                            </footer>
                        </article>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>
            </section>
            
            <section id="profile" class="gmw-tab-panel">
                <h2><?php _e('Profile Settings', 'generous-mediwaves'); ?></h2>
                
                <form method="post" action="<?php echo esc_url(admin_url('profile.php')); ?>" class="gmw-profile-form">
                    <?php wp_nonce_field('gmw_profile_update'); ?>
                    
                    <table class="form-table">
                        <tr>
                            <th><label for="first_name"><?php _e('First Name', 'generous-mediwaves'); ?></label></th>
                            <td><input type="text" name="first_name" value="<?php echo esc_attr($user->first_name); ?>" class="regular-text" /></td>
                        </tr>
                        <tr>
                            <th><label for="last_name"><?php _e('Last Name', 'generous-mediwaves'); ?></label></th>
                            <td><input type="text" name="last_name" value="<?php echo esc_attr($user->last_name); ?>" class="regular-text" /></td>
                        </tr>
                        <tr>
                            <th><label for="email"><?php _e('Email', 'generous-mediwaves'); ?></label></th>
                            <td><input type="email" name="email" value="<?php echo esc_attr($user->user_email); ?>" class="regular-text" disabled /></td>
                        </tr>
                        <tr>
                            <th><label for="phone"><?php _e('Phone', 'generous-mediwaves'); ?></label></th>
                            <td><input type="tel" name="phone" value="<?php echo esc_attr(get_user_meta($user_id, 'phone', true)); ?>" class="regular-text" /></td>
                        </tr>
                    </table>
                    
                    <h3><?php _e('Change Password', 'generous-mediwaves'); ?></h3>
                    <p><?php _e('Leave blank to keep current password.', 'generous-mediwaves'); ?></p>
                    <table class="form-table">
                        <tr>
                            <th><label for="new_password"><?php _e('New Password', 'generous-mediwaves'); ?></label></th>
                            <td><input type="password" name="new_password" id="new_password" class="regular-text" autocomplete="new-password" /></td>
                        </tr>
                        <tr>
                            <th><label for="confirm_password"><?php _e('Confirm Password', 'generous-mediwaves'); ?></label></th>
                            <td><input type="password" name="confirm_password" id="confirm_password" class="regular-text" autocomplete="new-password" /></td>
                        </tr>
                    </table>
                    
                    <?php submit_button(__('Save Changes', 'generous-mediwaves')); ?>
                </form>
            </section>
            
            <section id="prescriptions" class="gmw-tab-panel">
                <div class="gmw-section-header">
                    <h2><?php _e('My Prescriptions', 'generous-mediwaves'); ?></h2>
                    <button type="button" class="button button-primary gmw-upload-prescription"><?php _e('Upload Prescription', 'generous-mediwaves'); ?></button>
                </div>
                
                <div class="gmw-prescriptions-list">
                    <?php
                    $prescriptions = get_user_meta($user_id, 'prescriptions', true) ?: [];
                    if (empty($prescriptions)): ?>
                        <p><?php _e('No prescriptions uploaded yet.', 'generous-mediwaves'); ?></p>
                    <?php else: ?>
                        <ul>
                            <?php foreach ($prescriptions as $prescription): ?>
                            <li class="gmw-prescription-item">
                                <div class="gmw-prescription-info">
                                    <h4><?php echo esc_html($prescription['name'] ?? 'Prescription'); ?></p>
                                    <time><?php echo date_i18n(get_option('date_format'), strtotime($prescription['uploaded_at'])); ?></time>
                                </div>
                                <div class="gmw-prescription-actions">
                                    <a href="<?php echo esc_url($prescription['url']); ?>" target="_blank" class="button button-secondary"><?php _e('View', 'generous-mediwaves'); ?></a>
                                    <button type="button" class="button button-link-delete gmw-delete-prescription" data-id="<?php echo esc_attr($prescription['id']); ?>"><?php _e('Delete', 'generous-mediwaves'); ?></button>
                                </div>
                            </li>
                            <?php endforeach; ?>
                        </ul>
                    <?php endif; ?>
                </div>
            </section>
        </main>
    </div>
</div>

<style>
.gmw-account { display: grid; grid-template-columns: 250px 1fr; gap: 30px; max-width: 1200px; margin: 0 auto; padding: 20px 0; }
.gmw-account-sidebar { background: #fff; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); overflow: hidden; height: fit-content; position: sticky; top: 32px; }
.gmw-account-header { padding: 20px; text-align: center; border-bottom: 1px solid #eee; }
.gmw-account-avatar { margin-bottom: 15px; }
.gmw-account-header h3 { margin: 0 0 5px; font-size: 18px; }
.gmw-account-header p { margin: 0; color: #666; font-size: 14px; }
.gmw-account-nav { padding: 10px; }
.gmw-nav-item { display: flex; align-items: center; gap: 10px; padding: 12px 15px; border-radius: 6px; color: #333; text-decoration: none; transition: background 0.2s; margin-bottom: 4px; }
.gmw-nav-item:hover, .gmw-nav-item.active { background: #f0f0f1; color: #2271b1; }
.gmw-nav-item .dashicons { font-size: 20px; width: 20px; height: 20px; }
.gmw-count { background: #2271b1; color: #fff; border-radius: 10px; padding: 0 6px; font-size: 11px; font-weight: bold; margin-left: auto; }
.gmw-nav-item.gmw-logout { color: #dc3232; border-top: 1px solid #eee; margin-top: 10px; padding-top: 15px; }
.gmw-nav-item.gmw-logout:hover { background: #fcf0f0; color: #dc3232; }
.gmw-account-content { background: #fff; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); padding: 30px; }
.gmw-tab-panel { display: none; }
.gmw-tab-panel.active { display: block; }
.gmw-section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 1px solid #eee; }
.gmw-section-header h2 { margin: 0; }
.gmw-empty-state { text-align: center; padding: 60px 20px; color: #666; }
.gmw-empty-state .dashicons { font-size: 64px; margin-bottom: 15px; opacity: 0.5; }
.gmw-orders-list { display: flex; flex-direction: column; gap: 20px; }
.gmw-order-card { border: 1px solid #ddd; border-radius: 8px; overflow: hidden; }
.gmw-order-header { display: flex; justify-content: space-between; align-items: center; padding: 15px 20px; background: #fafafa; border-bottom: 1px solid #eee; }
.gmw-order-info h3 { margin: 0; font-size: 16px; }
.gmw-order-info time { font-size: 13px; color: #666; }
.gmw-order-status { display: flex; gap: 10px; }
.gmw-order-items { padding: 20px; border-bottom: 1px solid #eee; }
.gmw-order-item { display: flex; align-items: center; gap: 15px; padding: 10px 0; border-bottom: 1px solid #f0f0f0; }
.gmw-order-item:last-child { border-bottom: none; }
.gmw-order-item-image { width: 50px; height: 50px; object-fit: cover; border-radius: 4px; }
.gmw-order-item-details { flex: 1; }
.gmw-order-item-details h4 { margin: 0 0 4px; font-size: 14px; }
.gmw-order-item-qty { font-size: 13px; color: #666; }
.gmw-order-item-total { font-weight: bold; color: #2271b1; }
.gmw-order-footer { display: flex; justify-content: space-between; align-items: center; padding: 15px 20px; background: #fafafa; }
.gmw-order-total strong { font-size: 16px; }
.gmw-addresses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
.gmw-address-card { border: 1px solid #ddd; border-radius: 8px; padding: 20px; }
.gmw-address-card header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.gmw-address-card address { margin: 0; font-style: normal; line-height: 1.6; color: #333; }
.gmw-address-card footer { display: flex; gap: 10px; margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee; }
.gmw-profile-form .form-table th { width: 200px; }
.gmw-prescription-item { display: flex; justify-content: space-between; align-items: center; padding: 15px; border-bottom: 1px solid #eee; }
.gmw-prescription-info h4 { margin: 0 0 4px; }
.gmw-prescription-info time { font-size: 13px; color: #666; }
.gmw-prescription-actions { display: flex; gap: 10px; }
@media (max-width: 768px) {
    .gmw-account { grid-template-columns: 1fr; }
    .gmw-account-sidebar { position: static; }
}
</style>