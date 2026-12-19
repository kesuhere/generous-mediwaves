/**
 * Generous Mediwaves - Admin JavaScript
 */

(function($) {
    'use strict';
    
    $(document).ready(function() {
        // Delete confirmation
        $(document).on('click', '.gmw-delete', function(e) {
            if (!confirm(gmwAdmin.strings.confirmDelete)) {
                e.preventDefault();
                return false;
            }
        });
        
        // Toggle product/category status
        $(document).on('click', '[data-action="toggle"]', function(e) {
            e.preventDefault();
            var $link = $(this);
            var url = $link.attr('href');
            
            $.ajax({
                url: url,
                method: 'GET',
                success: function(response) {
                    location.reload();
                }
            });
        });
        
        // View order details
        $(document).on('click', '.gmw-view-order', function() {
            var orderId = $(this).data('order-id');
            showOrderModal(orderId);
        });
        
        function showOrderModal(orderId) {
            $.ajax({
                url: gmwAdmin.apiUrl + '/orders/' + orderId,
                method: 'GET',
                beforeSend: function(xhr) {
                    xhr.setRequestHeader('X-WP-Nonce', gmwAdmin.nonce);
                },
                success: function(response) {
                    showOrderModalContent(response);
                }
            });
        }
        
        function showOrderModalContent(order) {
            var modal = $('<div class="gmw-modal-overlay"><div class="gmw-modal"><div class="gmw-modal-header"><h3>' + gmwAdmin.strings.orderDetails + ' #' + order.order_number + '</h3><button class="gmw-modal-close">&times;</button></div><div class="gmw-modal-body"></div></div></div>');
            
            var body = modal.find('.gmw-modal-body');
            var items = order.items || [];
            
            var html = '<table class="wp-list-table widefat fixed striped"><thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>';
            
            items.forEach(function(item) {
                var total = item.price * item.quantity;
                html += '<tr><td>' + item.name + '</td><td>' + item.quantity + '</td><td>' + formatPrice(item.price) + '</td><td>' + formatPrice(total) + '</td></tr>';
            });
            
            html += '</tbody></table>';
            
            html += '<div class="gmw-order-summary">';
            html += '<div class="gmw-summary-row"><span>Subtotal</span><span>' + formatPrice(order.subtotal) + '</span></div>';
            html += '<div class="gmw-summary-row"><span>Shipping</span><span>' + formatPrice(order.shipping) + '</span></div>';
            html += '<div class="gmw-summary-row"><span>Tax</span><span>' + formatPrice(order.tax) + '</span></div>';
            html += '<div class="gmw-summary-row gmw-total"><span>Total</span><span>' + formatPrice(order.total) + '</span></div>';
            html += '</div>';
            
            body.html(html);
            
            $('body').append(modal);
            modal.fadeIn(200);
            
            modal.find('.gmw-modal-close, .gmw-modal-overlay').on('click', function(e) {
                if (e.target === this) {
                    modal.fadeOut(200, function() { modal.remove(); });
                }
            });
        }
        
        function formatPrice(amount) {
            var symbol = gmwAdmin.strings.currencySymbol || '₹';
            return symbol + parseFloat(amount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
        }
        
        // Toggle shipping address fields
        $('#ship_to_different').on('change', function() {
            $('#shipping-address-fields').toggle(this.checked);
        });
        
        // Prescription upload preview
        $('#prescription_upload').on('change', function() {
            var files = this.files;
            var preview = $('#prescription-preview');
            
            if (!preview.length) {
                preview = $('<div id="prescription-preview" class="gmw-prescription-preview"></div>');
                $('#prescription_upload').after(preview);
            }
            
            preview.empty();
            
            for (var i = 0; i < this.files.length; i++) {
                var file = this.files[i];
                var reader = new FileReader();
                
                reader.onload = function(e) {
                    var div = $('<div class="gmw-prescription-preview-item"></div>');
                    if (file.type.startsWith('image/')) {
                        div.append('<img src="' + e.target.result + '" alt="Prescription preview" style="max-width: 200px; max-height: 200px;">');
                    } else {
                        div.append('<div class="gmw-file-icon dashicons dashicons-media-document"></div>');
                    }
                    div.append('<span>' + this.files[i].name + '</span>');
                    preview.append(div);
                }.bind({files: this.files});
                
                reader.readAsDataURL(file);
            }
        });
        
        // Address form toggle
        $(document).on('click', '.gmw-add-address', function() {
            $('#gmw-address-form').slideToggle();
        });
        
        $(document).on('click', '.gmw-edit-address', function() {
            var index = $(this).data('index');
            editAddress(index);
        });
        
        function editAddress(index) {
            // Implementation for editing address
            console.log('Edit address:', index);
        }
        
        $(document).on('click', '.gmw-delete-address', function() {
            if (confirm(gmwAdmin.strings.confirmDelete)) {
                var index = $(this).data('index');
                deleteAddress(index);
            }
        });
        
        function deleteAddress(index) {
            // Implementation for deleting address
            console.log('Delete address:', index);
        }
        
        // Prescription upload
        $(document).on('click', '.gmw-upload-prescription', function() {
            $('#prescription_upload').click();
        });
        
        $(document).on('click', '.gmw-delete-prescription', function() {
            if (confirm(gmwAdmin.strings.confirmDelete)) {
                var id = $(this).data('id');
                deletePrescription(id);
            }
        });
        
        function deletePrescription(id) {
            // Implementation for deleting prescription
            console.log('Delete prescription:', id);
        }
        
        // Tab switching
        $('.gmw-nav-item[data-tab]').on('click', function(e) {
            e.preventDefault();
            
            var tab = $(this).data('tab');
            
            $('.gmw-nav-item').removeClass('active');
            $(this).addClass('active');
            
            $('.gmw-tab-panel').removeClass('active');
            $('#' + tab).addClass('active');
        });
        
        // Address form submission
        $('#gmw-address-form form').on('submit', function(e) {
            e.preventDefault();
            
            var formData = $(this).serialize();
            
            $.ajax({
                url: gmwAdmin.ajaxUrl,
                method: 'POST',
                data: formData + '&action=gmw_save_address&nonce=' + gmwAdmin.nonce,
                success: function(response) {
                    if (response.success) {
                        location.reload();
                    } else {
                        alert(response.data.message);
                    }
                }
            });
        });
        
        // Profile form submission
        $('.gmw-profile-form').on('submit', function(e) {
            // Let WordPress handle this normally
        });
        
        // Prescription upload form
        $('.gmw-upload-prescription-form').on('submit', function(e) {
            e.preventDefault();
            
            var formData = new FormData(this);
            formData.append('action', 'gmw_upload_prescription');
            formData.append('nonce', gmwAdmin.nonce);
            
            $.ajax({
                url: gmwAdmin.ajaxUrl,
                method: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function(response) {
                    if (response.success) {
                        location.reload();
                    } else {
                        alert(response.data.message);
                    }
                }
            });
        });
        
        // Delete prescription
        $(document).on('click', '.gmw-delete-prescription', function() {
            if (confirm(gmwAdmin.strings.confirmDelete)) {
                var id = $(this).data('id');
                
                $.ajax({
                    url: gmwAdmin.ajaxUrl,
                    method: 'POST',
                    data: {
                        action: 'gmw_delete_prescription',
                        prescription_id: id,
                        nonce: gmwAdmin.nonce
                    },
                    success: function(response) {
                        if (response.success) {
                            location.reload();
                        } else {
                            alert(response.data.message);
                        }
                    }
                });
            }
        });
        
        // Order status update
        $(document).on('click', '.gmw-update-order', function() {
            var $form = $(this).closest('form');
            var orderId = $form.find('[name="order_id"]').val();
            var status = $form.find('[name="status"]').val();
            var paymentStatus = $form.find('[name="payment_status"]').val();
            
            $.ajax({
                url: gmwAdmin.apiUrl + '/orders/' + orderId,
                method: 'PUT',
                beforeSend: function(xhr) {
                    xhr.setRequestHeader('X-WP-Nonce', gmwAdmin.nonce);
                },
                contentType: 'application/json',
                data: JSON.stringify({
                    status: status,
                    payment_status: paymentStatus
                }),
                success: function(response) {
                    location.reload();
                }
            });
        });
        
        // Category toggle
        $(document).on('click', '[data-action="toggle-category"]', function(e) {
            e.preventDefault();
            var $link = $(this);
            var url = $link.attr('href');
            
            $.ajax({
                url: url,
                method: 'GET',
                success: function() {
                    location.reload();
                }
            });
        });
        
        // Image upload preview
        $('input[type="file"][accept*="image"]').on('change', function() {
            var file = this.files[0];
            if (file) {
                var reader = new FileReader();
                reader.onload = function(e) {
                    var preview = $('#image-preview');
                    if (!preview.length) {
                        preview = $('<img id="image-preview" style="max-width: 200px; max-height: 200px; margin-top: 10px; display: block;">');
                        $(this).after(preview);
                    }
                    preview.attr('src', e.target.result);
                }.bind(this);
                reader.readAsDataURL(file);
            }
        });
        
        // Sync with external API
        $('.gmw-sync-external').on('click', function() {
            if (confirm(gmwAdmin.strings.confirmSync)) {
                var $btn = $(this);
                var id = $btn.data('id');
                var type = $btn.data('type'); // product, order, user
                
                $.ajax({
                    url: gmwAdmin.ajaxUrl,
                    method: 'POST',
                    data: {
                        action: 'gmw_sync_external',
                        id: id,
                        type: type,
                        nonce: gmwAdmin.nonce
                    },
                    success: function(response) {
                        if (response.success) {
                            alert('Synced successfully');
                        } else {
                            alert(response.data.message);
                        }
                    }
                });
            }
        });
    });
    
    // Global functions
    window.gmwAdmin = {
        showNotice: function(message, type) {
            type = type || 'success';
            var notice = $('<div class="notice notice-' + type + ' is-dismissible"><p>' + message + '</p></div>');
            $('.wrap h1').after(notice);
        }
    };
    
})(jQuery);