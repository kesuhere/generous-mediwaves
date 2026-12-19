<?php
/**
 * Checkout Shortcode Template
 */
?>
<div class="gmw-checkout" data-checkout-url="<?php echo esc_url(rest_url('gmw/v1/orders')); ?>">
    <h2><?php _e('Checkout', 'generous-mediwaves'); ?></h2>
    
    <form class="gmw-checkout-form" method="post">
        <?php wp_nonce_field('gmw_checkout'); ?>
        
        <div class="gmw-checkout-grid">
            <div class="gmw-checkout-left">
                <section class="gmw-checkout-section">
                    <h3><?php _e('Billing Details', 'generous-mediwaves'); ?></h3>
                    
                    <div class="gmw-form-row">
                        <div class="gmw-form-group">
                            <label for="billing_first_name"><?php _e('First Name', 'generous-mediwaves'); ?> <span class="required">*</span></label>
                            <input type="text" name="billing_first_name" id="billing_first_name" required />
                        </div>
                        <div class="gmw-form-group">
                            <label for="billing_last_name"><?php _e('Last Name', 'generous-mediwaves'); ?> <span class="required">*</span></label>
                            <input type="text" name="billing_last_name" id="billing_last_name" required />
                        </div>
                    </div>
                    
                    <div class="gmw-form-group">
                        <label for="billing_email"><?php _e('Email', 'generous-mediwaves'); ?> <span class="required">*</span></label>
                        <input type="email" name="billing_email" id="billing_email" required />
                    </div>
                    
                    <div class="gmw-form-group">
                        <label for="billing_phone"><?php _e('Phone', 'generous-mediwaves'); ?> <span class="required">*</span></label>
                        <input type="tel" name="billing_phone" id="billing_phone" required />
                    </div>
                    
                    <div class="gmw-form-group">
                        <label for="billing_address"><?php _e('Address', 'generous-mediwaves'); ?> <span class="required">*</span></label>
                        <input type="text" name="billing_address" id="billing_address" required />
                    </div>
                    
                    <div class="gmw-form-row">
                        <div class="gmw-form-group">
                            <label for="billing_city"><?php _e('City', 'generous-mediwaves'); ?> <span class="required">*</span></label>
                            <input type="text" name="billing_city" id="billing_city" required />
                        </div>
                        <div class="gmw-form-group">
                            <label for="billing_state"><?php _e('State', 'generous-mediwaves'); ?> <span class="required">*</span></label>
                            <input type="text" name="billing_state" id="billing_state" required />
                        </div>
                    </div>
                    
                    <div class="gmw-form-group">
                        <label for="billing_postcode"><?php _e('Postal Code', 'generous-mediwaves'); ?> <span class="required">*</span></label>
                        <input type="text" name="billing_postcode" id="billing_postcode" required />
                    </div>
                </section>
                
                <section class="gmw-checkout-section">
                    <h3><?php _e('Shipping Address', 'generous-mediwaves'); ?></h3>
                    
                    <label class="gmw-checkbox-group">
                        <input type="checkbox" name="ship_to_different" id="ship_to_different" />
                        <span><?php _e('Ship to a different address?', 'generous-mediwaves'); ?></span>
                    </label>
                    
                    <div id="shipping-address-fields" style="display:none;">
                        <div class="gmw-form-row">
                            <div class="gmw-form-group">
                                <label for="shipping_first_name"><?php _e('First Name', 'generous-mediwaves'); ?> <span class="required">*</span></label>
                                <input type="text" name="shipping_first_name" id="shipping_first_name" />
                            </div>
                            <div class="gmw-form-group">
                                <label for="shipping_last_name"><?php _e('Last Name', 'generous-mediwaves'); ?> <span class="required">*</span></label>
                                <input type="text" name="shipping_last_name" id="shipping_last_name" />
                            </div>
                        </div>
                        
                        <div class="gmw-form-group">
                            <label for="shipping_address"><?php _e('Address', 'generous-mediwaves'); ?></label>
                            <input type="text" name="shipping_address" id="shipping_address" />
                        </div>
                        
                        <div class="gmw-form-row">
                            <div class="gmw-form-group">
                                <label for="shipping_city"><?php _e('City', 'generous-mediwaves'); ?></label>
                                <input type="text" name="shipping_city" id="shipping_city" />
                            </div>
                            <div class="gmw-form-group">
                                <label for="shipping_state"><?php _e('State', 'generous-mediwaves'); ?></label>
                                <input type="text" name="shipping_state" id="shipping_state" />
                            </div>
                        </div>
                        
                        <div class="gmw-form-group">
                            <label for="shipping_postcode"><?php _e('Postal Code', 'generous-mediwaves'); ?></label>
                            <input type="text" name="shipping_postcode" id="shipping_postcode" />
                        </div>
                    </div>
                </section>
            </div>
            
            <div class="gmw-checkout-right">
                <section class="gmw-checkout-section gmw-order-summary">
                    <h3><?php _e('Order Summary', 'generous-mediwaves'); ?></h3>
                    
                    <div class="gmw-order-items">
                        <!-- Order items loaded via AJAX -->
                    </div>
                    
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
                    
                    <section class="gmw-checkout-section gmw-payment-methods">
                        <h3><?php _e('Payment Method', 'generous-mediwaves'); ?></h3>
                        
                        <div class="gmw-payment-options">
                            <label class="gmw-payment-option">
                                <input type="radio" name="payment_method" value="cod" checked />
                                <span class="gmw-payment-label">
                                    <strong><?php _e('Cash on Delivery', 'generous-mediwaves'); ?></span>
                                    <small><?php _e('Pay when you receive your order', 'generous-mediwaves'); ?></small>
                                </span>
                            </label>
                            
                            <label class="gmw-payment-option">
                                <input type="radio" name="payment_method" value="online" />
                                <span class="gmw-payment-label">
                                    <strong><?php _e('Online Payment', 'generous-mediwaves'); ?></span>
                                    <small><?php _e('Pay securely via card/UPI', 'generous-mediwaves'); ?></small>
                                </span>
                            </label>
                        </div>
                    </section>
                    
                    <section class="gmw-checkout-section gmw-prescription-upload">
                        <h3><?php _e('Prescription Upload', 'generous-mediwaves'); ?></h3>
                        <p><?php _e('If any items in your cart require a prescription, please upload it here.', 'generous-mediwaves'); ?></p>
                        <input type="file" name="prescription" id="prescription_upload" accept="image/*,application/pdf" multiple />
                        <p class="description"><?php _e('Accepted formats: JPG, PNG, PDF. Max 10MB per file.', 'generous-mediwaves'); ?></p>
                    </section>
                    
                    <div class="gmw-checkout-actions">
                        <button type="submit" class="button button-primary button-large gmw-place-order">
                            <?php _e('Place Order', 'generous-mediwaves'); ?>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </form>
</div>