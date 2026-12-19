<?php
/**
 * Admin Settings Template
 */
?>
<div class="wrap gmw-admin">
    <h1><?php echo esc_html(get_admin_page_title()); ?></h1>
    
    <form method="post" action="options.php">
        <?php settings_fields('gmw_settings'); ?>
        <?php do_settings_sections('gmw-settings'); ?>
        
        <?php submit_button(); ?>
    </form>
</div>