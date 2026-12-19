<?php
/**
 * Categories Shortcode Template
 */
?>
<div class="gmw-categories">
    <?php if (empty($categories)): ?>
        <p class="gmw-no-categories"><?php _e('No categories found.', 'generous-mediwaves'); ?></p>
    <?php else: ?>
        <div class="gmw-categories-grid">
            <?php foreach ($categories as $category): ?>
                <a href="<?php echo add_query_arg('category', $category->slug, get_permalink(get_option('gmw_shop_page_id', 0))); ?>" class="gmw-category-card">
                    <?php if ($category->image_url): ?>
                        <div class="gmw-category-image">
                            <img src="<?php echo esc_url($category->image_url); ?>" alt="<?php echo esc_attr($category->name); ?>" loading="lazy" />
                        </div>
                    <?php else: ?>
                        <div class="gmw-category-image gmw-placeholder">
                            <span class="dashicons dashicons-tag"></span>
                        </div>
                    <?php endif; ?>
                    <div class="gmw-category-info">
                        <h3><?php echo esc_html($category->name); ?></h3>
                        <?php if ($category->description): ?>
                            <p><?php echo esc_html(wp_trim_words($category->description, 15)); ?></p>
                        <?php endif; ?>
                    </div>
                </a>
            <?php endforeach; ?>
        </div>
    <?php endif; ?>
</div>

<style>
.gmw-categories-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; }
.gmw-category-card { display: block; text-decoration: none; color: inherit; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); transition: transform 0.2s, box-shadow 0.2s; }
.gmw-category-card:hover { transform: translateY(-4px); box-shadow: 0 8px 20px rgba(0,0,0,0.15); }
.gmw-category-image { height: 150px; overflow: hidden; background: #f5f5f5; }
.gmw-category-image img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s; }
.gmw-category-card:hover .gmw-category-image img { transform: scale(1.05); }
.gmw-category-image.gmw-placeholder { display: flex; align-items: center; justify-content: center; background: #f0f0f1; color: #ccc; font-size: 48px; }
.gmw-category-info { padding: 20px; }
.gmw-category-info h3 { margin: 0 0 8px; font-size: 18px; }
.gmw-category-info p { margin: 0; color: #666; font-size: 14px; }
@media (max-width: 768px) {
    .gmw-categories-grid { grid-template-columns: 1fr; }
}
</style>