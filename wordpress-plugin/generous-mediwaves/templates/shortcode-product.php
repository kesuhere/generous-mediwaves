<?php
/**
 * Single Product Shortcode Template
 */
$product->images = json_decode($product->images, true) ?: [];
?>
<div class="gmw-single-product">
    <div class="gmw-product-gallery">
        <?php if ($product->images): ?>
            <div class="gmw-main-image">
                <img src="<?php echo esc_url($product->images[0] ?? $product->thumbnail); ?>" alt="<?php echo esc_attr($product->name); ?>" />
            </div>
            <?php if (count($product->images) > 1): ?>
                <div class="gmw-thumbnails">
                    <?php foreach ($product->images as $index => $image): ?>
                        <img src="<?php echo esc_url($image); ?>" alt="<?php echo esc_attr($product->name); ?> - <?php echo $index + 1; ?>" data-index="<?php echo $index; ?>" />
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>
        <?php elseif ($product->thumbnail): ?>
            <div class="gmw-main-image">
                <img src="<?php echo esc_url($product->thumbnail); ?>" alt="<?php echo esc_attr($product->name); ?>" />
            </div>
        <?php endif; ?>
    </div>
    
    <div class="gmw-product-details">
        <h1><?php echo esc_html($product->name); ?></h1>
        
        <div class="gmw-product-meta">
            <span class="gmw-sku"><?php _e('SKU:', 'generous-mediwaves'); ?> <?php echo esc_html($product->sku); ?></span>
            <?php if ($product->manufacturer): ?>
                <span class="gmw-manufacturer"><?php _e('Manufacturer:', 'generous-mediwaves'); ?> <?php echo esc_html($product->manufacturer); ?></span>
            <?php endif; ?>
            <?php if ($product->dosage): ?>
                <span class="gmw-dosage"><?php _e('Dosage:', 'generous-mediwaves'); ?> <?php echo esc_html($product->dosage); ?></span>
            <?php endif; ?>
        </div>
        
        <div class="gmw-product-badges">
            <?php if ($product->is_featured): ?>
                <span class="gmw-badge gmw-featured"><?php _e('Featured', 'generous-mediwaves'); ?></span>
            <?php endif; ?>
            <?php if ($product->sale_price > 0 && $product->sale_price < $product->price): ?>
                <span class="gmw-badge gmw-sale"><?php echo round((($product->price - $product->sale_price) / $product->price) * 100); ?>% <?php _e('OFF', 'generous-mediwaves'); ?></span>
            <?php endif; ?>
            <?php if ($product->requires_prescription): ?>
                <span class="gmw-badge gmw-prescription"><?php _e('Rx Required', 'generous-mediwaves'); ?></span>
            <?php endif; ?>
        </div>
        
        <div class="gmw-product-price">
            <?php 
            $price = $product->sale_price > 0 ? $product->sale_price : $product->price;
            echo wc_price($price, ['currency' => get_option('gmw_currency_symbol', '₹')]);
            if ($product->sale_price > 0 && $product->sale_price < $product->price): ?>
                <span class="gmw-original-price"><?php echo wc_price($product->price, ['currency' => get_option('gmw_currency_symbol', '₹')]); ?></span>
            <?php endif; ?>
        </div>
        
        <?php if ($product->short_description): ?>
            <div class="gmw-product-short-description">
                <?php echo wp_kses_post($product->short_description); ?>
            </div>
        <?php endif; ?>
        
        <?php if ($product->description): ?>
            <div class="gmw-product-description">
                <?php echo wp_kses_post($product->description); ?>
            </div>
        <?php endif; ?>
        
        <div class="gmw-product-actions">
            <form class="gmw-add-to-cart-form" data-product-id="<?php echo esc_attr($product->id); ?>">
                <div class="gmw-quantity">
                    <label for="gmw-qty-<?php echo esc_attr($product->id); ?>"><?php _e('Quantity:', 'generous-mediwaves'); ?></label>
                    <input type="number" name="quantity" id="gmw-qty-<?php echo esc_attr($product->id); ?>" value="1" min="1" max="<?php echo esc_attr($product->stock); ?>" class="gmw-qty-input" />
                </div>
                
                <button type="submit" class="button button-primary button-large gmw-add-to-cart" data-product-id="<?php echo esc_attr($product->id); ?>">
                    <?php _e('Add to Cart', 'generous-mediwaves'); ?>
                </button>
            </form>
            
            <div class="gmw-product-stock">
                <?php if ($product->stock <= 0): ?>
                    <span class="gmw-out-of-stock"><?php _e('Out of Stock', 'generous-mediwaves'); ?></span>
                <?php elseif ($product->stock <= 10): ?>
                    <span class="gmw-low-stock"><?php printf(__('Only %d left in stock', 'generous-mediwaves'), $product->stock); ?></span>
                <?php else: ?>
                    <span class="gmw-in-stock"><?php _e('In Stock', 'generous-mediwaves'); ?></span>
                <?php endif; ?>
            </div>
        </div>
        
        <?php if ($product->requires_prescription): ?>
            <div class="gmw-prescription-notice">
                <span class="dashicons dashicons-warning"></span>
                <p><?php _e('This product requires a valid prescription. Please upload your prescription during checkout.', 'generous-mediwaves'); ?></p>
            </div>
        <?php endif; ?>
    </div>
</div>

<style>
.gmw-single-product { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; max-width: 1200px; margin: 0 auto; }
.gmw-main-image img { width: 100%; border-radius: 8px; }
.gmw-thumbnails { display: flex; gap: 10px; margin-top: 10px; }
.gmw-thumbnails img { width: 80px; height: 80px; object-fit: cover; border-radius: 4px; cursor: pointer; opacity: 0.6; }
.gmw-thumbnails img.active { opacity: 1; border: 2px solid #2271b1; }
.gmw-product-price { font-size: 28px; font-weight: bold; color: #2271b1; margin: 20px 0; }
.gmw-original-price { text-decoration: line-through; color: #999; font-size: 18px; margin-left: 10px; }
.gmw-product-actions { margin-top: 30px; }
.gmw-quantity { margin-bottom: 15px; }
.gmw-qty-input { width: 80px; padding: 8px; font-size: 16px; }
.gmw-add-to-cart { width: 100%; padding: 15px; font-size: 16px; }
.gmw-out-of-stock { color: #dc3232; font-weight: bold; }
.gmw-low-stock { color: #ffb900; font-weight: bold; }
.gmw-in-stock { color: #46b450; font-weight: bold; }
.gmw-prescription-notice { background: #fff3cd; border: 1px solid #ffc107; border-radius: 4px; padding: 15px; margin-top: 20px; display: flex; align-items: flex-start; gap: 10px; }
.gmw-prescription-notice .dashicons { color: #ffc107; font-size: 24px; margin-top: 2px; }
@media (max-width: 768px) {
    .gmw-single-product { grid-template-columns: 1fr; }
}
</style>