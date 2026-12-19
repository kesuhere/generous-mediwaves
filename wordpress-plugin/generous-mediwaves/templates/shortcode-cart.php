<?php
/**
 * Cart Shortcode Template
 */
?>
<div class="gmw-cart" data-cart-url="<?php echo esc_url(rest_url('gmw/v1/cart')); ?>">
    <h2><?php _e('Shopping Cart', 'generous-mediwaves'); ?></h2>
    
    <div class="gmw-cart-items">
        <table class="gmw-cart-table">
            <thead>
                <tr>
                    <th><?php _e('Product', 'generous-mediwaves'); ?></th>
                    <th><?php _e('Price', 'generous-mediwaves'); ?></th>
                    <th><?php _e('Quantity', 'generous-mediwaves'); ?></th>
                    <th><?php _e('Total', 'generous-mediwaves'); ?></th>
                    <th><?php _e('Actions', 'generous-mediwaves'); ?></th>
                </tr>
            </thead>
            <tbody class="gmw-cart-items-body">
                <!-- Cart items loaded via AJAX -->
            </tbody>
        </table>
    </div>
    
    <div class="gmw-cart-summary">
        <h3><?php _e('Cart Summary', 'generous-mediwaves'); ?></h3>
        
        <div class="gmw-summary-row">
            <span><?php _e('Subtotal', 'generous-mediwaves'); ?></span>
            <span class="gmw-subtotal"><?php echo wc_price(0, ['currency' => get_option('gmw_currency_symbol', '₹')]); ?></span>
        </div>
        
        <div class="gmw-summary-row">
            <span><?php _e('Shipping', 'generous-mediwaves'); ?></span>
            <span class="gmw-shipping"><?php echo wc_price(0, ['currency' => get_option('gmw_currency_symbol', '₹')]); ?></span>
        </div>
        
        <div class="gmw-summary-row">
            <span><?php _e('Tax', 'generous-mediwaves'); ?></span>
            <span class="gmw-tax"><?php echo wc_price(0, ['currency' => get_option('gmw_currency_symbol', '₹')]); ?></span>
        </div>
        
        <div class="gmw-summary-row gmw-total">
            <span><?php _e('Total', 'generous-mediwaves'); ?></span>
            <span class="gmw-total-amount"><?php echo wc_price(0, ['currency' => get_option('gmw_currency_symbol', '₹')]); ?></span>
        </div>
        
        <a href="<?php echo esc_url(get_permalink(get_option('gmw_checkout_page_id'))); ?>" class="button button-primary button-large gmw-proceed-checkout">
            <?php _e('Proceed to Checkout', 'generous-mediwaves'); ?>
        </a>
        
        <p class="gmw-continue-shopping">
            <a href="<?php echo esc_url(get_permalink(get_option('gmw_shop_page_id'))); ?>">&larr; <?php _e('Continue Shopping', 'generous-mediwaves'); ?></a>
        </p>
    </div>
</div>