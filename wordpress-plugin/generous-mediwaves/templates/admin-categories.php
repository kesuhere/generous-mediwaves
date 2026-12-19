<?php
/**
 * Admin Categories Template
 */
global $wpdb;

// Handle actions
if (isset($_GET['action']) && isset($_GET['id'])) {
    $id = intval($_GET['id']);
    
    if ($_GET['action'] === 'delete') {
        check_admin_referer('gmw_delete_category_' . $id);
        $wpdb->delete($wpdb->prefix . 'gmw_categories', ['id' => $id]);
        echo '<div class="notice notice-success is-dismissible"><p>' . __('Category deleted.', 'generous-mediwaves') . '</p></div>';
    } elseif ($_GET['action'] === 'toggle') {
        check_admin_referer('gmw_toggle_category_' . $id);
        $category = $wpdb->get_row($wpdb->prepare("SELECT is_active FROM {$wpdb->prefix}gmw_categories WHERE id = %d", $_GET['id']));
        $new_status = $category->is_active ? 0 : 1;
        $wpdb->update($wpdb->prefix . 'gmw_categories', ['is_active' => $new_status], ['id' => $id]);
    }
}

// Handle form submission
if (isset($_POST['gmw_save_category'])) {
    check_admin_referer('gmw_save_category');
    
    $data = [
        'name' => sanitize_text_field($_POST['name']),
        'slug' => sanitize_title($_POST['slug']),
        'description' => sanitize_textarea_field($_POST['description']),
        'image_url' => esc_url_raw($_POST['image_url']),
        'is_active' => isset($_POST['is_active']) ? 1 : 0,
        'sort_order' => intval($_POST['sort_order']),
        'external_id' => sanitize_text_field($_POST['external_id']),
    ];
    
    if (isset($_POST['category_id']) && $_POST['category_id']) {
        $wpdb->update($wpdb->prefix . 'gmw_categories', $data, ['id' => intval($_POST['category_id'])]);
        echo '<div class="notice notice-success is-dismissible"><p>' . __('Category updated.', 'generous-mediwaves') . '</p></div>';
    } else {
        $data['wp_term_id'] = 0;
        $wpdb->insert($wpdb->prefix . 'gmw_categories', $data);
        echo '<div class="notice notice-success is-dismissible"><p>' . __('Category created.', 'generous-mediwaves') . '</p></div>';
    }
}

// Get categories
$categories = $wpdb->get_results(
    "SELECT * FROM {$wpdb->prefix}gmw_categories ORDER BY sort_order, name"
);

// Edit mode
$edit_category = null;
if (isset($_GET['edit'])) {
    $edit_category = $wpdb->get_row($wpdb->prepare(
        "SELECT * FROM {$wpdb->prefix}gmw_categories WHERE id = %d",
        intval($_GET['edit'])
    ));
}
?>
<div class="wrap gmw-admin">
    <h1><?php echo esc_html(get_admin_page_title()); ?></h1>
    
    <div class="gmw-form-container">
        <h2><?php echo $edit_category ? __('Edit Category', 'generous-mediwaves') : __('Add New Category', 'generous-mediwaves'); ?></h2>
        
        <form method="post" class="gmw-form">
            <?php wp_nonce_field('gmw_save_category'); ?>
            <input type="hidden" name="category_id" value="<?php echo esc_attr($edit_category->id ?? ''); ?>" />
            
            <table class="form-table">
                <tr>
                    <th><label for="name"><?php _e('Name', 'generous-mediwaves'); ?></label></th>
                    <td><input type="text" name="name" id="name" value="<?php echo esc_attr($edit_category->name ?? ''); ?>" class="regular-text" required /></td>
                </tr>
                <tr>
                    <th><label for="slug"><?php _e('Slug', 'generous-mediwaves'); ?></label></th>
                    <td><input type="text" name="slug" id="slug" value="<?php echo esc_attr($edit_category->slug ?? ''); ?>" class="regular-text" required /></td>
                </tr>
                <tr>
                    <th><label for="description"><?php _e('Description', 'generous-mediwaves'); ?></label></th>
                    <td><textarea name="description" id="description" rows="3" class="large-text"><?php echo esc_textarea($edit_category->description ?? ''); ?></textarea></td>
                </tr>
                <tr>
                    <th><label for="image_url"><?php _e('Image URL', 'generous-mediwaves'); ?></label></th>
                    <td><input type="url" name="image_url" id="image_url" value="<?php echo esc_attr($edit_category->image_url ?? ''); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th><label for="sort_order"><?php _e('Sort Order', 'generous-mediwaves'); ?></label></th>
                    <td><input type="number" name="sort_order" id="sort_order" value="<?php echo esc_attr($edit_category->sort_order ?? 0); ?>" class="small-text" min="0" /></td>
                </tr>
                <tr>
                    <th><label for="external_id"><?php _e('External ID', 'generous-mediwaves'); ?></label></th>
                    <td><input type="text" name="external_id" id="external_id" value="<?php echo esc_attr($edit_category->external_id ?? ''); ?>" class="regular-text" /></td>
                </tr>
                <tr>
                    <th><?php _e('Status', 'generous-mediwaves'); ?></th>
                    <td>
                        <label>
                            <input type="checkbox" name="is_active" value="1" <?php checked($edit_category->is_active ?? 1, 1); ?> />
                            <?php _e('Active', 'generous-mediwaves'); ?>
                        </label>
                    </td>
                </tr>
            </table>
            
            <?php submit_button($edit_category ? __('Update Category', 'generous-mediwaves') : __('Add Category', 'generous-mediwaves')); ?>
            <?php if ($edit_category): ?>
                <a href="<?php echo admin_url('admin.php?page=gmw-categories'); ?>" class="button"><?php _e('Cancel', 'generous-mediwaves'); ?></a>
            <?php endif; ?>
        </form>
    </div>
    
    <hr />
    
    <h2><?php _e('Categories', 'generous-mediwaves'); ?></h2>
    
    <table class="wp-list-table widefat fixed striped">
        <thead>
            <tr>
                <th><?php _e('Name', 'generous-mediwaves'); ?></th>
                <th><?php _e('Slug', 'generous-mediwaves'); ?></th>
                <th><?php _e('Sort Order', 'generous-mediwaves'); ?></th>
                <th><?php _e('Status', 'generous-mediwaves'); ?></th>
                <th><?php _e('External ID', 'generous-mediwaves'); ?></th>
                <th><?php _e('Actions', 'generous-mediwaves'); ?></th>
            </tr>
        </thead>
        <tbody>
            <?php foreach ($categories as $category): 
                $delete_nonce = wp_create_nonce('gmw_delete_category_' . $category->id);
                $toggle_nonce = wp_create_nonce('gmw_toggle_category_' . $category->id);
            ?>
            <tr>
                <td>
                    <strong><?php echo esc_html($category->name); ?></strong>
                    <?php if ($category->description): ?>
                        <br><small><?php echo esc_html(wp_trim_words($category->description, 20)); ?></small>
                    <?php endif; ?>
                </td>
                <td><?php echo esc_html($category->slug); ?></td>
                <td><?php echo esc_html($category->sort_order); ?></td>
                <td>
                    <span class="gmw-status gmw-<?php echo $category->is_active ? 'active' : 'inactive'; ?>">
                        <?php echo $category->is_active ? __('Active', 'generous-mediwaves') : __('Inactive', 'generous-mediwaves'); ?>
                    </span>
                </td>
                <td><?php echo esc_html($category->external_id ?? '-'); ?></td>
                <td>
                    <a href="<?php echo admin_url('admin.php?page=gmw-categories&edit=' . $category->id); ?>" class="button button-small"><?php _e('Edit', 'generous-mediwaves'); ?></a>
                    <a href="<?php echo wp_nonce_url(admin_url('admin.php?page=gmw-categories&action=toggle&id=' . $category->id), 'gmw_toggle_category_' . $category->id); ?>" class="button button-small">
                        <?php echo $category->is_active ? __('Deactivate', 'generous-mediwaves') : __('Activate', 'generous-mediwaves'); ?>
                    </a>
                    <a href="<?php echo wp_nonce_url(admin_url('admin.php?page=gmw-categories&action=delete&id=' . $category->id), 'gmw_delete_category_' . $category->id); ?>" class="button button-small gmw-delete" style="color:red;"><?php _e('Delete', 'generous-mediwaves'); ?></a>
                </td>
            </tr>
            <?php endforeach; ?>
        </tbody>
    </table>
</div>