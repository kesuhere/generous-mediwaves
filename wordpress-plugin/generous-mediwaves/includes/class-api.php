<?php
/**
 * GMW API Class
 * Handles REST API functionality
 */

class GMW_API {
    private static $instance = null;
    
    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }
    
    private function __construct() {
        // API initialization is handled in the main plugin file
    }
    
    /**
     * Generate JWT token for API authentication
     */
    public static function generate_jwt($user_id, $expiration = 3600) {
        $secret = get_option('gmw_jwt_secret', wp_generate_password(64, false));
        $issued_at = time();
        $expire = $issued_at + $expiration;
        
        $header = ['typ' => 'JWT', 'alg' => 'HS256'];
        $payload = [
            'iss' => get_site_url(),
            'iat' => $issued_at,
            'exp' => $expire,
            'nbf' => $issued_at,
            'sub' => $user_id,
            'scope' => 'gmw_api',
        ];
        
        $base64_header = self::base64url_encode(json_encode($header));
        $base64_payload = self::base64url_encode(json_encode($payload));
        $signature = self::base64url_encode(hash_hmac('sha256', $base64_header . '.' . $base64_payload, $secret, true));
        
        return $base64_header . '.' . $base64_payload . '.' . $signature;
    }
    
    /**
     * Validate JWT token
     */
    public static function validate_jwt($token) {
        $secret = get_option('gmw_jwt_secret', wp_generate_password(64, false));
        $parts = explode('.', $token);
        
        if (count($parts) !== 3) {
            return false;
        }
        
        list($header, $payload, $signature) = $parts;
        $expected_signature = self::base64url_encode(hash_hmac('sha256', $parts[0] . '.' . $parts[1], $secret, true));
        
        if (!hash_equals($signature, $expected_signature)) {
            return false;
        }
        
        $payload = json_decode(self::base64url_decode($payload), true);
        
        if (!$payload || !isset($payload['exp']) || $payload['exp'] < time()) {
            return false;
        }
        
        return $payload;
    }
    
    /**
     * Base64 URL encode
     */
    private static function base64url_encode($data) {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }
    
    /**
     * Base64 URL decode
     */
    private static function base64url_decode($data) {
        $remainder = strlen($data) % 4;
        if ($remainder) {
            $data .= str_repeat('=', 4 - $remainder);
        }
        return base64_decode(strtr($data, '-_', '+/'));
    }
    
    /**
     * Get authenticated user from JWT
     */
    public static function get_current_user_from_token() {
        $auth_header = isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '';
        
        if (preg_match('/Bearer\s+(.*)$/i', $auth_header, $matches)) {
            $token = $matches[1];
            $payload = self::validate_jwt($token);
            
            if ($payload && isset($payload['sub'])) {
                return get_user_by('id', $payload['sub']);
            }
        }
        
        return null;
    }
}