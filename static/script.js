// Cart functionality
let cartCount = 0;

// Update cart count on page load
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    
    // Add fade-in animation to page
    document.body.style.opacity = '0';
    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s';
        document.body.style.opacity = '1';
    }, 100);
});

async function updateCartCount() {
    try {
        const response = await fetch('/api/cart-count');
        const data = await response.json();
        cartCount = data.count || 0;
        
        const badge = document.getElementById('cart-badge');
        if (badge) {
            if (cartCount > 0) {
                badge.textContent = cartCount;
                badge.style.display = 'flex';
            } else {
                badge.style.display = 'none';
            }
        }
    } catch (error) {
        console.error('Error updating cart count:', error);
    }
}

async function addToCart(productId, quantity = 1) {
    // Check if user is logged in
    const isLoggedIn = document.body.dataset.userId !== undefined;
    
    if (!isLoggedIn) {
        if (confirm('Please login to add items to cart. Would you like to go to login page?')) {
            window.location.href = '/login';
        }
        return;
    }
    
    try {
        const response = await fetch('/api/add-to-cart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                product_id: productId,
                quantity: parseInt(quantity)
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage('Item added to cart!', 'success');
            updateCartCount();
            
            // Add visual feedback
            const button = event.target;
            const originalText = button.textContent;
            button.textContent = 'Added!';
            button.style.background = 'linear-gradient(135deg, #4caf50, #45a049)';
            
            setTimeout(() => {
                button.textContent = originalText;
                button.style.background = '';
            }, 2000);
        } else {
            showMessage(data.message || 'Failed to add item to cart', 'error');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        showMessage('An error occurred. Please try again.', 'error');
    }
}

async function updateCartQuantity(cartId, newQuantity) {
    const quantity = Math.max(1, parseInt(newQuantity) || 1);
    
    try {
        const response = await fetch('/api/update-cart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                cart_id: cartId,
                quantity: quantity
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Reload cart page to show updated quantities
            window.location.reload();
        }
    } catch (error) {
        console.error('Error updating cart:', error);
        showMessage('An error occurred. Please try again.', 'error');
    }
}

async function removeFromCart(cartId) {
    if (!confirm('Are you sure you want to remove this item from cart?')) {
        return;
    }
    
    try {
        const response = await fetch('/api/remove-from-cart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                cart_id: cartId
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            // Remove item from DOM with animation
            const item = document.querySelector(`[data-cart-id="${cartId}"]`);
            if (item) {
                item.style.transition = 'all 0.3s';
                item.style.opacity = '0';
                item.style.transform = 'translateX(-100%)';
                
                setTimeout(() => {
                    window.location.reload();
                }, 300);
            }
        }
    } catch (error) {
        console.error('Error removing from cart:', error);
        showMessage('An error occurred. Please try again.', 'error');
    }
}

function showMessage(message, type = 'success') {
    // Remove existing messages
    const existing = document.querySelector('.message');
    if (existing) {
        existing.remove();
    }
    
    // Create message element
    const messageEl = document.createElement('div');
    messageEl.className = `message ${type}`;
    messageEl.textContent = message;
    
    // Insert at top of main or body
    const main = document.querySelector('main') || document.body;
    main.insertBefore(messageEl, main.firstChild);
    
    // Remove after 5 seconds
    setTimeout(() => {
        messageEl.style.transition = 'opacity 0.5s';
        messageEl.style.opacity = '0';
        setTimeout(() => messageEl.remove(), 500);
    }, 5000);
}

// Login form handling
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    try {
        const formData = new FormData();
        formData.append('email', email);
        formData.append('password', password);
        
        const response = await fetch('/login', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage('Login successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        } else {
            showMessage(data.message || 'Invalid email or password', 'error');
        }
    } catch (error) {
        console.error('Error during login:', error);
        showMessage('An error occurred. Please try again.', 'error');
    }
}

// Register form handling
async function handleRegister(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const name = document.getElementById('name')?.value || '';
    
    if (password.length < 6) {
        showMessage('Password must be at least 6 characters', 'error');
        return;
    }
    
    try {
        const formData = new FormData();
        formData.append('email', email);
        formData.append('password', password);
        if (name) formData.append('name', name);
        
        const response = await fetch('/register', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            showMessage('Registration successful! Redirecting...', 'success');
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        } else {
            showMessage(data.message || 'Registration failed', 'error');
        }
    } catch (error) {
        console.error('Error during registration:', error);
        showMessage('An error occurred. Please try again.', 'error');
    }
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add loading state to buttons
document.querySelectorAll('button[type="submit"], .btn').forEach(button => {
    button.addEventListener('click', function() {
        if (!this.dataset.loading) {
            this.dataset.loading = 'true';
            const originalText = this.textContent;
            this.textContent = 'Loading...';
            this.disabled = true;
            
            // Reset after 5 seconds if not manually reset
            setTimeout(() => {
                if (this.dataset.loading === 'true') {
                    this.dataset.loading = 'false';
                    this.textContent = originalText;
                    this.disabled = false;
                }
            }, 5000);
        }
    });
});

