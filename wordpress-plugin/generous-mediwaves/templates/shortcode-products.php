<?php
/**
 * Products Shortcode Template
 */
$columns = intval($atts['columns']);
$column_class = 'gmw-col-' . $columns;
?>
<div class="gmw-products gmw-grid <?php echo esc_attr($column_class); ?>">
    <?php foreach ($products as $product): ?>
        <article class="gmw-product-card">
            <?php if ($product->thumbnail): ?>
                <div class="gmw-product-image">
                    <img src="<?php echo esc_url($product->thumbnail); ?>" alt="<?php echo esc_attr($product->name); ?>" loading="lazy" />
                </div>
            <?php else: ?>
                <div class="gmw-product-image gmw-placeholder">
                    <span class="dashicons dashicons-cart"></span>
                </div>
            <?php endif; ?>
            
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
            
            <div class="gmw-product-info">
                <h3 class="gmw-product-name"><?php echo esc_html($product->name); ?></h3>
                
                <div class="gmw-product-price">
                    <?php 
                    $price = $product->sale_price > 0 ? $product->sale_price : $product->price;
                    echo wc_price($price, ['currency' => get_option('gmw_currency_symbol', '₹')]);
                    if ($product->sale_price > 0 && $product->sale_price < $product->price): ?>
                        <span class="gmw-original-price"><?php echo wc_price($product->price, ['currency' => get_option('gmw_currency_symbol', '₹')]); ?></span>
                    <?php endif; ?>
                </div>
                
                <?php if ($product->short_description): ?>
                    <p class="gmw-product-excerpt"><?php echo esc_html(wp_trim_words($product->short_description, 20)); ?></p>
                <?php endif; ?>
                
                <div class="gmw-product-actions">
                    <a href="<?php echo get_permalink(get_option('gmw_product_page_id', 0)) . '?product=' . $product->slug; ?>" class="button button-primary gmw-add-to-cart" data-product-id="<?php echo esc_attr($product->id); ?>">
                        <?php _e('Add to Cart', 'generous-mediwaves'); ?>
                    </a>
                    <a href="<?php echo get_permalink(get_option('gmw_product_page_id', 0)) . '?product=' . $product->slug; ?>" class="button button-secondary">
                        <?php _e('View Details', 'generous-mediwaves'); ?>
                    </a>
                </div>
            </div>
        </article>
    <?php endforeach; ?>
</div>

<?php if (empty($products)): ?>
    <p class="gmw-no-products"><?php _e('No products found.', 'generous-mediwaves'); ?></p>
<?php endif; ?>