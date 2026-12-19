/**
 * Generous Mediwaves - Frontend JavaScript
 */

(function($) {
    'use strict';
    
    var gmw = window.gmwFrontend;
    
    $(document).ready(function() {
        // Initialize cart
        initCart();
        
        // Initialize product gallery
        initProductGallery();
        
        // Initialize quantity selectors
        initQuantitySelectors();
        
        // Initialize add to cart forms
        initAddToCart();
        
        // Initialize checkout
        initCheckout();
        
        // Initialize account tabs
        initAccountTabs();
        
        // Initialize address form
        initAddressForm();
        
        // Initialize prescription upload
        initPrescriptionUpload();
    });
    
    function initCart() {
        if (!$('.gmw-cart').length) return;
        
        loadCart();
        
        // Update quantity
        $(document).on('click', '.gmw-qty-btn', function() {
            var $input = $(this).siblings('.gmw-qty-input');
            var current = parseInt($input.val()) || 1;
            var max = parseInt($input.attr('max')) || 99;
            var min = parseInt($input.attr('min')) || 1;
            
            if ($(this).hasClass('gmw-qty-plus')) {
                if (current < max) {
                    $input.val(current + 1).trigger('change');
                }
            } else {
                if (current > min) {
                    $input.val(current - 1).trigger('change');
                }
            }
        });
        
        // Direct input change
        $(document).on('change', '.gmw-qty-input', function() {
            var $row = $(this).closest('tr');
            var productId = $row.data('product-id');
            var quantity = parseInt($(this).val()) || 1;
            
            updateCartItem(productId, quantity);
        });
        
        // Remove item
        $(document).on('click', '.gmw-cart-item-remove', function() {
            if (confirm(gmwFrontend.strings.removeFromCart)) {
                var $row = $(this).closest('tr');
                var productId = $row.data('product-id');
                removeCartItem(productId);
            }
        });
        
        // Proceed to checkout
        $('.gmw-proceed-checkout').on('click', function(e) {
            e.preventDefault();
            window.location.href = gmwFrontend.checkoutUrl;
        });
    }
    
    function loadCart() {
        $.ajax({
            url: gmw.apiUrl + '/cart',
            method: 'GET',
            beforeSend: function(xhr) {
                xhr.setRequestHeader('X-WP-Nonce', gmw.nonce);
            },
            success: function(response) {
                renderCart(response);
            }
        });
    }
    
    function renderCart(cart) {
        var $tbody = $('.gmw-cart-items-body');
        var html = '';
        
        if (cart.items && cart.items.length > 0) {
            cart.items.forEach(function(item) {
                html += '<tr data-product-id="' + item.product_id + '">';
                html += '<td>';
                html += '<div class="gmw-cart-item">';
                if (item.thumbnail) {
                    html += '<img src="' + item.thumbnail + '" alt="" class="gmw-cart-item-image" />';
                }
                html += '<div class="gmw-cart-item-details">';
                html += '<div class="gmw-cart-item-name">' + item.name + '</div>';
                if (item.requires_prescription) {
                    html += '<span class="gmw-badge gmw-prescription">Rx Required</span>';
                }
                html += '</div></div></td>';
                html += '<td>' + formatPrice(item.price) + '</td>';
                html += '<td><div class="gmw-cart-qty"><button type="button" class="gmw-qty-btn gmw-qty-minus">-</button><input type="number" class="gmw-qty-input" value="' + item.quantity + '" min="1" max="' + (item.stock || 99) + '" /><button type="button" class="gmw-qty-btn gmw-qty-plus">+</button></div></td>';
                html += '<td class="gmw-cart-item-total">' + formatPrice(item.price * item.quantity) + '</td>';
                html += '<td><button type="button" class="gmw-cart-item-remove" aria-label="Remove"><span class="dashicons dashicons-trash"></span></button></td>';
                html += '</tr>';
            });
        } else {
            html = '<tr><td colspan="5" class="gmw-empty-cart"><span class="dashicons dashicons-cart"></span><p>Your cart is empty</p><a href="' + gmwFrontend.cartUrl + '" class="button button-primary">' + gmwFrontend.strings.continueShopping + '</a></td></tr>';
        }
        
        $tbody.html(html);
        
        // Update summary
        if (window.gmwCart) {
            updateCartSummary(window.gmwCart);
        }
    }
    
    function updateCartItem(productId, quantity) {
        $.ajax({
            url: gmw.apiUrl + '/cart/items/' + productId,
            method: 'PUT',
            beforeSend: function(xhr) {
                xhr.setRequestHeader('X-WP-Nonce', gmw.nonce);
            },
            contentType: 'application/json',
            data: JSON.stringify({ quantity: quantity }),
            success: function(response) {
                if (response.success) {
                    loadCart();
                } else {
                    alert(response.data.message);
                    loadCart(); // Reload to reset
                }
            }
        });
    }
    
    function removeCartItem(productId) {
        $.ajax({
            url: gmw.apiUrl + '/cart/items/' + productId,
            method: 'DELETE',
            beforeSend: function(xhr) {
                xhr.setRequestHeader('X-WP-Nonce', gmw.nonce);
            },
            success: function(response) {
                if (response.success) {
                    loadCart();
                } else {
                    alert(response.data.message);
                }
            }
        });
    }
    
    function updateCartSummary(cart) {
        $('.gmw-subtotal').text(formatPrice(cart.subtotal));
        $('.gmw-shipping').text(formatPrice(cart.shipping));
        $('.gmw-tax').text(formatPrice(cart.tax));
        $('.gmw-total-amount').text(formatPrice(cart.total));
    }
    
    function formatPrice(amount) {
        var symbol = gmw.currencySymbol || '₹';
        return symbol + parseFloat(amount).toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
    }
    
    function initProductGallery() {
        // Thumbnail click
        $(document).on('click', '.gmw-thumbnails img', function() {
            var $main = $(this).closest('.gmw-product-gallery').find('.gmw-main-image img');
            var $thumbs = $(this).closest('.gmw-thumbnails').find('img');
            
            $main.attr('src', $(this).attr('src'));
            $thumbs.removeClass('active');
            $(this).addClass('active');
        });
        
        // Touch swipe for main image
        var touchStartX = 0;
        var touchEndX = 0;
        
        $('.gmw-main-image').on('touchstart', function(e) {
            touchStartX = e.originalEvent.touches[0].clientX;
        });
        
        $('.gmw-main-image').on('touchend', function(e) {
            touchEndX = e.originalEvent.changedTouches[0].clientX;
            handleSwipe();
        });
        
        function handleSwipe() {
            var diff = touchStartX - touchEndX;
            var $thumbs = $('.gmw-thumbnails img');
            var $active = $('.gmw-thumbnails img.active');
            var index = $thumbs.index($active);
            
            if (Math.abs(diff) > 50) {
                if (diff > 0 && index < $('.gmw-thumbnails img').length - 1) {
                    // Swipe left - next image
                    $('.gmw-thumbnails img').eq(index + 1).click();
                } else if (diff < 0 && index > 0) {
                    // Swipe right - previous image
                    $('.gmw-thumbnails img').eq(index - 1).click();
                }
            }
        }
    }
    
    function initQuantitySelectors() {
        $(document).on('click', '.gmw-qty-btn', function() {
            var $input = $(this).siblings('.gmw-qty-input');
            var current = parseInt($input.val()) || 1;
            var max = parseInt($input.attr('max')) || 99;
            var min = parseInt($input.attr('min')) || 1;
            
            if ($(this).hasClass('gmw-qty-plus')) {
                if (current < max) {
                    $input.val(current + 1).trigger('change');
                }
            } else {
                if (current > min) {
                    $input.val(current - 1).trigger('change');
                }
            }
        });
        
        // Direct input change
        $(document).on('change', '.gmw-qty-input', function() {
            var val = parseInt($(this).val()) || 1;
            var max = parseInt($(this).attr('max')) || 99;
            var min = parseInt($(this).attr('min')) || 1;
            
            if (val > max) $(this).val(max);
            if (val < min) $(this).val(min);
            
            $(this).trigger('gmw:quantitychange');
        });
    }
    
    function initAddToCart() {
        $(document).on('submit', '.gmw-add-to-cart-form', function(e) {
            e.preventDefault();
            
            var $form = $(this);
            var productId = $form.data('product-id');
            var quantity = parseInt($form.find('.gmw-qty-input').val()) || 1;
            var $btn = $form.find('.gmw-add-to-cart');
            
            $btn.prop('disabled', true).text(gmwFrontend.strings.addingToCart || 'Adding...');
            
            $.ajax({
                url: gmw.apiUrl + '/cart/items',
                method: 'POST',
                beforeSend: function(xhr) {
                    xhr.setRequestHeader('X-WP-Nonce', gmw.nonce);
                },
                contentType: 'application/json',
                data: JSON.stringify({
                    product_id: productId,
                    quantity: quantity
                }),
                success: function(response) {
                    if (response.success) {
                        // Show success message
                        showNotification(gmwFrontend.strings.addedToCart, 'success');
                        
                        // Update cart count
                        updateCartCount(response.data.cart_count);
                        
                        // Reload cart if on cart page
                        if ($('.gmw-cart').length) {
                            loadCart();
                        }
                    } else {
                        alert(response.data.message);
                    }
                },
                error: function() {
                    alert(gmwFrontend.strings.error || 'Failed to add to cart');
                },
                complete: function() {
                    $btn.prop('disabled', false).text(gmwFrontend.strings.addToCart);
                }
            });
        });
    }
    
    function initCheckout() {
        if (!$('.gmw-checkout-form').length) return;
        
        // Shipping address toggle
        $('#ship_to_different').on('change', function() {
            $('#shipping-address-fields').toggle(this.checked);
        });
        
        // Prescription upload preview
        $('#prescription_upload').on('change', function() {
            var preview = $('#prescription-preview');
            if (!preview.length) {
                preview = $('<div id="prescription-preview" class="gmw-prescription-preview"></div>');
                $(this).after(preview);
            }
            
            preview.empty();
            
            for (var i = 0; i < this.files.length; i++) {
                var file = this.files[i];
                var reader = new FileReader();
                
                reader.onload = function(e) {
                    var div = $('<div class="gmw-prescription-preview-item"></div>');
                    if (this.file.type.startsWith('image/')) {
                        div.append('<img src="' + e.target.result + '" alt="Prescription preview" style="max-width: 200px; max-height: 200px;">');
                    } else {
                        div.append('<div class="gmw-file-icon dashicons dashicons-media-document"></div>');
                    }
                    div.append('<span>' + this.file.name + '</span>');
                    $('#prescription-preview').append(div);
                }.bind({file: file});
                
                reader.readAsDataURL(file);
            });
        });
        
        // Shipping address same as billing toggle
        $('#ship_to_different').on('change', function() {
            $('#shipping-address-fields').slideToggle(this.checked);
        });
        
        // Form submission
        $('.gmw-checkout-form').on('submit', function(e) {
            e.preventDefault();
            
            var $form = $(this);
            var $btn = $form.find('.gmw-place-order');
            
            // Validate required fields
            var requiredFields = $form.find('[required]');
            var valid = true;
            
            requiredFields.each(function() {
                if (!$(this).val()) {
                    $(this).addClass('gmw-error');
                    valid = false;
                } else {
                    $(this).removeClass('gmw-error');
                }
            });
            
            if (!valid) {
                alert(gmwFrontend.strings.fillRequiredFields || 'Please fill all required fields');
                return;
            }
            
            var $btn = $form.find('.gmw-place-order');
            $btn.prop('disabled', true).text(gmw.strings.placingOrder || 'Placing Order...');
            
            var formData = new FormData(this);
            formData.append('action', 'gmw_checkout');
            formData.append('nonce', gmw.nonce);
            
            $.ajax({
                url: gmw.apiUrl + '/orders',
                method: 'POST',
                beforeSend: function(xhr) {
                    xhr.setRequestHeader('X-WP-Nonce', gmw.nonce);
                },
                data: formData,
                processData: false,
                contentType: false,
                success: function(response) {
                    if (response.success) {
                        window.location.href = gmwFrontend.checkoutUrl + '?order_id=' + response.data.order_id + '&success=1';
                    } else {
                        alert(response.data.message);
                        $btn.prop('disabled', false).text(gmw.strings.placeOrder);
                    }
                },
                error: function() {
                    alert(gmwFrontend.strings.error || 'Failed to place order');
                    $btn.prop('disabled', false).text(gmw.strings.placeOrder);
                }
            });
        });
    }
    
    function initAccountTabs() {
        $('.gmw-nav-item[data-tab]').on('click', function(e) {
            e.preventDefault();
            
            var tab = $(this).data('tab');
            
            $('.gmw-nav-item').removeClass('active');
            $(this).addClass('active');
            
            $('.gmw-tab-panel').removeClass('active');
            $('#' + tab).addClass('active');
        });
        
        // Address form
        $(document).on('click', '.gmw-add-address', function() {
            $('#gmw-address-form').slideToggle();
        });
        
        $(document).on('click', '.gmw-edit-address', function() {
            var index = $(this).data('index');
            editAddress(index);
        });
        
        function editAddress(index) {
            // Implementation would load address data into form
            console.log('Edit address:', index);
        }
        
        $(document).on('click', '.gmw-delete-address', function() {
            if (confirm(gmwFrontend.strings.confirmDelete)) {
                var index = $(this).data('index');
                deleteAddress(index);
            }
        });
        
        function deleteAddress(index) {
            // Implementation for deleting address
        }
        
        // Prescription upload
        $('#prescription_upload').on('change', function() {
            var preview = $('#prescription-preview');
            if (!preview.length) {
                preview = $('<div id="prescription-preview" class="gmw-prescription-preview"></div>');
                $(this).after(preview);
            }
            
            preview.empty();
            
            for (var i = 0; i < this.files.length; i++) {
                var file = this.files[i];
                var reader = new FileReader();
                
                reader.onload = function(e) {
                    var div = $('<div class="gmw-prescription-preview-item"></div>');
                    if (this.file.type.startsWith('image/')) {
                        div.append('<img src="' + e.target.result + '" alt="Prescription preview" style="max-width: 200px; max-height: 200px;">');
                    } else {
                        div.append('<div class="gmw-file-icon dashicons dashicons-media-document"></div>');
                    }
                    div.append('<span>' + this.file.name + '</span>');
                    $('#prescription-preview').append(div);
                }.bind({file: file});
                
                reader.readAsDataURL(file);
            });
        });
        
        // Prescription upload form
        $('.gmw-upload-prescription-form').on('submit', function(e) {
            e.preventDefault();
            
            var formData = new FormData(this);
            formData.append('action', 'gmw_upload_prescription');
            formData.append('nonce', gmw.nonce);
            
            $.ajax({
                url: gmw.apiUrl + '/prescriptions',
                method: 'POST',
                beforeSend: function(xhr) {
                    xhr.setRequestHeader('X-WP-Nonce', gmw.nonce);
                },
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
            if (confirm(gmwFrontend.strings.confirmDelete)) {
                var id = $(this).data('id');
                
                $.ajax({
                    url: gmw.apiUrl + '/prescriptions/' + id,
                    method: 'DELETE',
                    beforeSend: function(xhr) {
                        xhr.setRequestHeader('X-WP-Nonce', gmw.nonce);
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
    }
    
    function initAddressForm() {
        // Toggle shipping address fields
        $('#ship_to_different').on('change', function() {
            $('#shipping-address-fields').slideToggle(this.checked);
        });
    }
    
    function initPrescriptionUpload() {
        // Handled in initCheckout and initAccountTabs
    }
    
    function updateCartCount(count) {
        $('.gmw-cart-count').text(count);
    }
    
    function showNotification(message, type) {
        type = type || 'success';
        
        var notification = $('<div class="gmw-notification gmw-' + type + '">' + message + '</div>');
        $('body').append(notification);
        
        notification.fadeIn(200);
        
        setTimeout(function() {
            notification.fadeOut(200, function() {
                $(this).remove();
            });
        }, 3000);
    }
    
    // Global functions
    window.gmwFrontend = {
        showNotification: showNotification,
        loadCart: loadCart,
        formatPrice: formatPrice
    };
    
})(jQuery);