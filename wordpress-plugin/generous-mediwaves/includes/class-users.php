<?php
/**
 * GMW Users Class
 * Handles user synchronization
 */

class GMW_Users {
    private static $instance = null;
    
    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    private function __construct() {
        add_action('user_register', [$this, 'sync_new_user']);
        add_action('profile_update', [$this, 'sync_updated_user']);
        add_action('wp_login', [$this, 'sync_user_login'], 10, 2);
    }
    
    public function sync_new_user($user_id) {
        $this->sync_user($user_id, 'created');
    }
    
    public function sync_updated_user($user_id) {
        $this->sync_user($user_id, 'updated');
    }
    
    public function sync_user_login($user_login, $user) {
        $this->sync_user($user->ID, 'login');
    }
    
    private function sync_user($user_id, $action) {
        if (get_option('gmw_sync_users', '1') !== '1') return;
        
        $user = get_user_by('id', $user_id);
        if (!$user) return;
        
        $external_url = get_option('gmw_external_api_url');
        $api_key = get_option('gmw_external_api_key');
        
        if (!$external_url || !$api_key) return;
        
        $data = [
            'wp_user_id' => $user_id,
            'email' => $user->user_email,
            'name' => $user->display_name,
            'first_name' => $user->first_name,
            'last_name' => $user->last_name,
            'phone' => get_user_meta($user->ID, 'phone', true),
            'action' => 'sync',
        ];
        
        wp_remote_post(rtrim(get_option('gmw_external_api_url'), '/') . '/api/auth/sync', [
            'method' => 'POST',
            'headers' => [
                'Authorization' => 'Bearer ' . get_option('gmw_external_api_key'),
                'Content-Type' => 'application/json',
            ],
            'body' => wp_json_encode($data),
            'timeout' => 10,
            'blocking' => false,
        ]);
    }
}