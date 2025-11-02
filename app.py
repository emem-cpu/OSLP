from flask import Flask, render_template, request, redirect, url_for, session, jsonify
from models import (
    init_db, create_user, verify_user, get_products, get_product,
    add_to_cart, get_cart, update_cart_item, remove_from_cart, clear_cart
)

app = Flask(__name__, template_folder='template', static_folder='static')
app.secret_key = 'your-secret-key-change-this-in-production'

# Initialize database
init_db()

@app.route('/')
def home():
    """Home page route"""
    return render_template('perfume.html', user=session.get('user'))

@app.route('/shop')
def shop():
    """Shop page route"""
    products = get_products()
    return render_template('shop.html', products=products, user=session.get('user'))

@app.route('/aboutus')
def aboutus():
    """About Us page route"""
    return render_template('aboutus.html', user=session.get('user'))

@app.route('/contactus')
def contactus():
    """Contact Us page route"""
    return render_template('contactus.html', user=session.get('user'))

@app.route('/login', methods=['GET', 'POST'])
def login():
    """Login page route"""
    if request.method == 'POST':
        email = request.form.get('email')
        password = request.form.get('password')
        
        user = verify_user(email, password)
        if user:
            session['user'] = {
                'id': user['id'],
                'email': user['email'],
                'name': user.get('name', user['email'])
            }
            return jsonify({'success': True, 'message': 'Login successful'})
        else:
            return jsonify({'success': False, 'message': 'Invalid email or password'})
    
    return render_template('login.html', user=session.get('user'))

@app.route('/register', methods=['GET', 'POST'])
def register():
    """Register page route"""
    if request.method == 'POST':
        email = request.form.get('email')
        password = request.form.get('password')
        name = request.form.get('name', '')
        
        user_id = create_user(email, password, name)
        if user_id:
            session['user'] = {
                'id': user_id,
                'email': email,
                'name': name or email
            }
            return jsonify({'success': True, 'message': 'Registration successful'})
        else:
            return jsonify({'success': False, 'message': 'Email already exists'})
    
    return render_template('register.html', user=session.get('user'))

@app.route('/logout')
def logout():
    """Logout route"""
    session.pop('user', None)
    return redirect(url_for('home'))

@app.route('/cart')
def cart():
    """Cart page route"""
    if 'user' not in session:
        return redirect(url_for('login'))
    
    user_id = session['user']['id']
    cart_items = get_cart(user_id)
    total = sum(item['price'] * item['quantity'] for item in cart_items)
    
    return render_template('cart.html', cart_items=cart_items, total=total, user=session.get('user'))

@app.route('/api/add-to-cart', methods=['POST'])
def api_add_to_cart():
    """API endpoint to add item to cart"""
    if 'user' not in session:
        return jsonify({'success': False, 'message': 'Please login first'})
    
    data = request.get_json()
    product_id = data.get('product_id')
    quantity = int(data.get('quantity', 1))
    
    user_id = session['user']['id']
    add_to_cart(user_id, product_id, quantity)
    
    return jsonify({'success': True, 'message': 'Item added to cart'})

@app.route('/api/update-cart', methods=['POST'])
def api_update_cart():
    """API endpoint to update cart item"""
    if 'user' not in session:
        return jsonify({'success': False, 'message': 'Please login first'})
    
    data = request.get_json()
    cart_id = data.get('cart_id')
    quantity = int(data.get('quantity', 1))
    
    user_id = session['user']['id']
    update_cart_item(cart_id, quantity, user_id)
    
    return jsonify({'success': True})

@app.route('/api/remove-from-cart', methods=['POST'])
def api_remove_from_cart():
    """API endpoint to remove item from cart"""
    if 'user' not in session:
        return jsonify({'success': False, 'message': 'Please login first'})
    
    data = request.get_json()
    cart_id = data.get('cart_id')
    
    user_id = session['user']['id']
    remove_from_cart(cart_id, user_id)
    
    return jsonify({'success': True})

@app.route('/api/cart-count')
def api_cart_count():
    """API endpoint to get cart item count"""
    if 'user' not in session:
        return jsonify({'count': 0})
    
    user_id = session['user']['id']
    cart_items = get_cart(user_id)
    count = sum(item['quantity'] for item in cart_items)
    
    return jsonify({'count': count})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)