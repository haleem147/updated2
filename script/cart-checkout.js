(function() {
  // --- Orders Button & Modal Logic ---
  document.addEventListener('DOMContentLoaded', function() {
    // Add orders button beside cart button if not present
    let cartBtn = document.getElementById('cart-btn');
    if (cartBtn && !document.getElementById('orders-btn')) {
      const ordersBtn = document.createElement('button');
      ordersBtn.id = 'orders-btn';
      ordersBtn.className = cartBtn.className;
      ordersBtn.style.marginLeft = '10px';
      ordersBtn.textContent = 'Orders';
      cartBtn.parentNode.insertBefore(ordersBtn, cartBtn.nextSibling);
    }
    // Add orders modal if not present
    if (!document.getElementById('orders-modal')) {
      const modal = document.createElement('div');
      modal.id = 'orders-modal';
      modal.style.cssText = 'display:none; position:fixed; top:60px; right:20px; width:350px; background:#fff; box-shadow:0 2px 12px #0002; border-radius:8px; z-index:1000; padding:20px;';
      modal.innerHTML = `
        <div style="font-size:20px; font-weight:700; margin-bottom:10px;">Your Orders</div>
        <div id="orders-list"></div>
        <button id="close-orders-modal" style="margin-top:10px;">Close</button>
      `;
      document.body.appendChild(modal);
    }
    // Orders button click logic: go to orders.html
    
   
  });
  // Suggestion popup for products not in cart
  document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('cart-search-input');
    const suggestionsPopup = document.getElementById('cart-suggestions-popup');
    if (searchInput && suggestionsPopup) {
      // Load all products
      let allProducts = [];
      if (window.maleProducts) allProducts = allProducts.concat(window.maleProducts);
      if (window.femaleProducts) allProducts = allProducts.concat(window.femaleProducts);
      if (window.decorationProducts) allProducts = allProducts.concat(window.decorationProducts);
      searchInput.addEventListener('input', function() {
        const filter = searchInput.value.trim().toLowerCase();
        if (!filter) {
          suggestionsPopup.style.display = 'none';
          suggestionsPopup.innerHTML = '';
          return;
        }
        // Get cart product ids
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const cartIds = cart.map(item => item.productId);
        // Filter products not in cart and matching search
        const suggestions = allProducts.filter(p =>
          !cartIds.includes(p.id) && p.name.toLowerCase().includes(filter)
        ).slice(0, 5);
        if (suggestions.length === 0) {
          suggestionsPopup.style.display = 'none';
          suggestionsPopup.innerHTML = '';
          return;
        }
        suggestionsPopup.innerHTML = suggestions.map(p => `
          <div style="padding:10px; border-bottom:1px solid #eee; display:flex; align-items:center; cursor:pointer;" class="cart-suggestion-item" data-product-id="${p.id}">
            <img src="${p.image}" style="width:40px; height:40px; object-fit:cover; border-radius:4px; margin-right:10px;" />
            <span style="font-weight:500;">${p.name}</span>
            <span style="margin-left:auto; color:#888;">${p.price}</span>
          </div>
        `).join('');
        suggestionsPopup.style.display = 'block';
      });
      // Hide popup on blur
      searchInput.addEventListener('blur', function() {
        setTimeout(() => { suggestionsPopup.style.display = 'none'; }, 200);
      });
      // Show popup on focus if there are suggestions
      searchInput.addEventListener('focus', function() {
        if (suggestionsPopup.innerHTML) suggestionsPopup.style.display = 'block';
      });
      // Optionally: clicking a suggestion could add it to cart or go to product page
      suggestionsPopup.addEventListener('mousedown', function(e) {
        const item = e.target.closest('.cart-suggestion-item');
        if (item) {
          // Add to cart on click
          const productId = item.getAttribute('data-product-id');
          let cart = JSON.parse(localStorage.getItem('cart')) || [];
          cart.push({ productId, quantity: 1 });
          localStorage.setItem('cart', JSON.stringify(cart));
          suggestionsPopup.style.display = 'none';
          location.reload();
        }
      });
    }
  });
  // Search/filter feature for cart items
  document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('cart-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', function() {
        const filter = searchInput.value.trim().toLowerCase();
        const cartItemEls = document.querySelectorAll('.cart-item-container');
        cartItemEls.forEach(el => {
          const name = el.querySelector('.product-name')?.textContent?.toLowerCase() || '';
          if (name.includes(filter)) {
            el.style.display = '';
          } else {
            el.style.display = 'none';
          }
        });
      });
    }
  });
  // Add event listener for reset cart button
  document.addEventListener('DOMContentLoaded', function() {
    const resetBtn = document.getElementById('reset-cart-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function() {
        localStorage.removeItem('cart');
        location.reload();
      });
    }
  });
  // Import product data
  let allProducts = [];
  if (window.maleProducts) allProducts = allProducts.concat(window.maleProducts);
  if (window.femaleProducts) allProducts = allProducts.concat(window.femaleProducts);
  if (window.decorationProducts) allProducts = allProducts.concat(window.decorationProducts);
  if (window.decorationProducts) allProducts = allProducts.concat(window.decorationProducts);

  if (allProducts.length === 0) {
    console.error('No products loaded. Check that product files are included before this script.');
  }

  // Load cart from localStorage
  const cart = JSON.parse(localStorage.getItem('cart')) || [];

  let cartHTML = '';

// Delivery note element (will be inserted above product cards)
function renderDeliveryNote() {
  const existing = document.getElementById('delivery-days-note');
  if (existing) existing.remove();
  if (document.querySelector('input[name="delivery-method"]:checked')?.value === 'delivery') {
    const note = document.createElement('div');
    note.id = 'delivery-days-note';
    note.style.cssText = 'color:#27ae60;font-size:22px;font-weight:700;padding:18px 0 18px 0;margin:10px 0 22px 0;text-align:center;letter-spacing:0.5px;';
    note.innerText = 'Delivery will take 3 to 6 days.';
    const grid = document.querySelector('.products-grid, .order-summary');
    if (grid && grid.parentNode) {
      grid.parentNode.insertBefore(note, grid);
    }
  }
}

cart.forEach((cartItem) => {
  // Find product details by id
  const product = allProducts.find(p => p.id === cartItem.productId);
  if (!product) return;
    const priceNum = Number((product.price || '').replace(/[^\d.]/g, ''));
    let totalLine = '';
    if (cartItem.quantity > 1) {
      const total = priceNum * cartItem.quantity;
      totalLine = `<div class="product-total" style="color:#f57c00;font-weight:600;">Total: ₦${total.toLocaleString()}</div>`;
    }
    cartHTML += `
      <div class="cart-item-container">
        <div class="cart-item-details-grid">
          <img class="product-image" src="${product.image}" />
          <div class="cart-item-details">
            <div class="product-name">${product.name}</div>
            <div class="product-price" style="color:#27ae60;font-weight:600;">${product.price}</div>
            ${totalLine}
            <div class="product-quantity">
              <span> Quantity: <span class="quantity-label">${cartItem.quantity}</span> </span>
              <span class="delete-quantity-link link-primary" data-product-id="${cartItem.productId}" style="margin-left:10px;margin-top:10px;display:inline-block;">Remove</span>
            </div>
          </div>
        </div>
      </div>
    `;
});

  // Render cart items to the page
  const cartContainer = document.querySelector('.order-summary');
  if (cartContainer) {
    if (cartHTML) {
      cartContainer.innerHTML = cartHTML;
    } else if (allProducts.length === 0) {
      cartContainer.innerHTML = '<div style="color:red;">No products loaded. Check that product files are included before this script.</div>';
    } else {
      cartContainer.innerHTML = '<div style="color:gray;">Your cart is empty.</div>';
    }
    // Use event delegation for delete buttons
    cartContainer.addEventListener('click', function(e) {
      if (e.target && e.target.classList.contains('delete-quantity-link')) {
        const productId = e.target.getAttribute('data-product-id');
        if (productId) {
          let cart = JSON.parse(localStorage.getItem('cart')) || [];
          const idx = cart.findIndex(item => item.productId == productId);
          if (idx !== -1) {
            if (cart[idx].quantity > 1) {
              cart[idx].quantity -= 1;
            } else {
              cart.splice(idx, 1);
            }
            localStorage.setItem('cart', JSON.stringify(cart));
            location.reload();
          }
        }
      }
    });
    // Render delivery note above product cards
    renderDeliveryNote();
  }
  let totalItems = 0;
  let subtotal = 0;
  cart.forEach((cartItem) => {
    // Find product details by id
    const product = allProducts.find(p => p.id === cartItem.productId);
    if (!product) return;
    const priceNum = Number((product.price || '').replace(/[^\d.]/g, ''));
    totalItems += cartItem.quantity;
    subtotal += priceNum * cartItem.quantity;
    cartHTML += `
      <div class="cart-item-container">
        <!-- Delivery date removed from above product -->
        <div class="cart-item-details-grid">
          <img class="product-image" src="${product.image}" />
          <div class="cart-item-details">
            <div class="product-name">${product.name}</div>
            <div class="product-quantity">
              <span> Quantity: <span class="quantity-label">${cartItem.quantity}</span> </span>
              <span class="update-quantity-link link-primary">Update</span>
              <span class="delete-quantity-link link-primary">Delete</span>
            </div>
          </div>
          <div class="delivery-options">
            <div class="delivery-options-title">Choose a delivery option:</div>
            <div class="delivery-option">
              <input type="radio" checked class="delivery-option-input" name="delivery-option-${cartItem.productId}" />
              <div>
                <!-- Delivery option date removed -->
                <div class="delivery-option-price" style="color:#27ae60;font-weight:600;">FREE</div>
              </div>
            </div>
            <div class="delivery-option">
              <input type="radio" class="delivery-option-input" name="delivery-option-${cartItem.productId}" />
              <div></div>
            </div>
          </div>
        </div>
      </div>
    `;
  });

  // Render payment summary
  const paymentSummary = document.querySelector('.payment-summary');
  if (paymentSummary) {
    const shipping = 0; // Shipping is always FREE
    const orderTotal = subtotal + shipping;
    paymentSummary.innerHTML = `
      <div class="payment-summary-title">Order Summary</div>
      <div class="payment-summary-row">
        <div>Items (${totalItems}):</div>
        <div class="payment-summary-money">₦${subtotal.toLocaleString()}</div>
      </div>
      <div class="payment-summary-row">
        <div>Shipping &amp; handling:</div>
        <div class="payment-summary-money" style="color:#27ae60;font-weight:600;">FREE</div>
      </div>
      <div class="payment-summary-row total-row">
        <div>Order total:</div>
        <div class="payment-summary-money" id="order-total">₦${orderTotal.toLocaleString()}</div>
      </div>
      <button class="flutterwave-btn button-primary" style="
        margin-top:22px;
        width:100%;
        background: linear-gradient(90deg, #f57c00 0%, #ff9800 100%);
        color: #fff;
        font-size: 1.25rem;
        font-weight: bold;
        border: none;
        border-radius: 8px;
        box-shadow: 0 4px 16px #f57c0033;
        padding: 16px 0;
        letter-spacing: 1px;
        transition: background 0.2s, transform 0.2s;
        cursor: pointer;
      "
      onmouseover="this.style.background='linear-gradient(90deg,#ff9800 0%,#f57c00 100%)';this.style.transform='scale(1.03)';"
      onmouseout="this.style.background='linear-gradient(90deg,#f57c00 0%,#ff9800 100%)';this.style.transform='scale(1)';"
      >
        <img src="images/images.jpg" alt="Flutterwave" style="height:28px;width:28px;vertical-align:middle;margin-right:10px;border-radius:50%;box-shadow:0 2px 8px #0002;">Pay with Flutterwave
      </button>
    `;
    // Flutterwave payment integration
    const fwBtn = paymentSummary.querySelector('.flutterwave-btn');
    if (fwBtn) {
      fwBtn.onclick = async function() {
        // Validate required fields for delivery
        const deliveryMethod = document.querySelector('input[name="delivery-method"]:checked')?.value || 'delivery';
        const fullName = document.getElementById('customer-fullname')?.value.trim() || '';
        const phone = document.getElementById('customer-phone')?.value.trim() || '';
        const address = document.getElementById('delivery-address')?.value.trim() || '';
        const landmark = document.getElementById('delivery-landmark')?.value.trim() || '';
        if (deliveryMethod === 'delivery' && (!fullName || !phone || !address)) {
          alert('Please fill in all required delivery information (Full Name, Phone, Address).');
          return;
        }
        // Get order total
        const orderTotalText = document.getElementById('order-total');
        let orderTotal = 0;
        if (orderTotalText) {
          orderTotal = Number(orderTotalText.textContent.replace(/[^\d.]/g, ''));
        }
        // Get customer info
        const name = fullName;
        const email = 'customer@email.com'; // You can add an email field if needed
        // Flutterwave inline payment
        FlutterwaveCheckout({
          public_key: 'FLWPUBK_TEST-321e3166e7bae2bb874407c5d4de3187-X', // Replace with your Flutterwave public key
          tx_ref: 'hera-' + Date.now(),
          amount: orderTotal,
          currency: 'NGN',
          payment_options: 'card,banktransfer',
          customer: {
            email: email,
            phonenumber: phone,
            name: name
          },
          customizations: {
            title: 'Hera Collection',
            description: 'Order Payment',
            logo: 'images/images.jpg'
          },
          callback: function(response) {
            console.log('Flutterwave payment response:', response);
            // Accept both 'successful' and 'completed' as successful statuses from response.status or response.data.status
            var status = (response.status || '').toLowerCase();
            var dataStatus = (response.data && response.data.status) ? response.data.status.toLowerCase() : '';
            if (
              status === 'successful' || status === 'completed' ||
              dataStatus === 'successful' || dataStatus === 'completed'
            ) {
              // Place order logic after successful payment
              const now = new Date();
              const deliveryDate = now.toISOString().slice(0, 10);
              const deliveryTime = now.toTimeString().slice(0, 5); // HH:MM
              let cart = JSON.parse(localStorage.getItem('cart')) || [];
              let allProducts = [];
              if (window.maleProducts) allProducts = allProducts.concat(window.maleProducts);
              if (window.femaleProducts) allProducts = allProducts.concat(window.femaleProducts);
             if (window.decorationProducts) allProducts = allProducts.concat(window.decorationProducts);
              let cartDetails = cart.map(item => {
                const product = allProducts.find(p => p.id === item.productId);
                return product ? `${product.name} (x${item.quantity})` : '';
              }).filter(Boolean).join(', ');
              // Save order for driver dashboard
              let driverOrders = JSON.parse(localStorage.getItem('driver_orders') || '[]');
              cart.forEach(item => {
                const product = allProducts.find(p => p.id === item.productId);
                if (product) {
                  driverOrders.push({
                    product_id: product.id,
                    product_name: product.name,
                    product_image: product.image,
                    customer_name: fullName,
                    customer_phone: phone,
                    customer_address: address,
                    delivery_date: deliveryDate,
                    delivery_time: deliveryTime,
                    delivered: false
                  });
                }
              });
              localStorage.setItem('driver_orders', JSON.stringify(driverOrders));
              // Prepare email params
              const emailParams = {
                customer_name: fullName,
                customer_phone: phone,
                customer_address: address,
                customer_landmark: landmark,
                delivery_date: deliveryDate,
                delivery_time: deliveryTime,
                cart_details: cartDetails,
                order_total: orderTotal,
                to_email: 'abdulhaleemabdullahi80@gmail.com'
              };
              // Send email via EmailJS
              if (window.emailjs) {
                emailjs.init('w4XSrszOojx7EiAc0');
                emailjs.send('service_47so6lt', 'template_kczi2ur', emailParams)
                  .then(function() {
                    alert('Order sent to admin/driver!');
                  }, function(error) {
                    alert('Failed to send order email: ' + error.text);
                  });
              }
              // Notify product pages to update stock only after payment
              const paidProductIds = cart.map(item => item.productId);
              window.dispatchEvent(new CustomEvent('hera_payment_success', { detail: { productIds: paidProductIds } }));
              // Clear cart and reload
              localStorage.removeItem('cart');
              window.location.reload();
            } else {
              alert('Payment not completed. Status: ' + (response.status || (response.data && response.data.status)));
              // For debugging, log the full response and both status fields
              console.warn('Flutterwave payment not completed. Full response:', response);
              console.warn('Checked status:', status, 'Checked data.status:', dataStatus);
            }
          },
          onclose: function() {
            // Optional: handle modal close
          }
        });
      };
    }
  }
})();


// --- Delivery System Logic with Google Maps Distance Matrix API ---
document.addEventListener('DOMContentLoaded', function() {
  const deliverySection = document.querySelector('.delivery-section');
  if (!deliverySection) return;
  const addressFields = document.getElementById('delivery-address-fields');
  const fullNameInput = document.getElementById('customer-fullname');
  const phoneInput = document.getElementById('customer-phone');
  const addressInput = document.getElementById('delivery-address');
  const landmarkInput = document.getElementById('delivery-landmark');
  // Delivery date/time fields removed from DOM. Will be auto-generated.
  const trackingDiv = document.getElementById('delivery-tracking');
  const statusText = document.getElementById('delivery-status-text');
  let deliveryMethod = 'delivery';
  let deliveryCost = 0;
  let lastDistance = 0;

  // Replace with your real OpenRouteService API key
  const ORS_API_KEY = 'eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImNiZGM3NjU3NzRkMzQxYWU5YTRkMDUwOTU3Y2JmMjE2IiwiaCI6Im11cm11cjY0In0=';
  // Set your store's fixed address (can be city, postal code, or full address)
  const STORE_ADDRESS = 'Hera Collections, Abuja, Nigeria';

  // Helper: Geocode address to [lon, lat]
  async function geocodeAddress(address) {
    const url = `https://api.openrouteservice.org/geocode/search?api_key=${ORS_API_KEY}&text=${encodeURIComponent(address)}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.features && data.features.length > 0) {
      return data.features[0].geometry.coordinates; // [lon, lat]
    }
    throw new Error('Address not found');
  }

  // Helper: Get distance (in km) between two [lon, lat] points
  async function getDistanceKm(from, to) {
    const url = `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${ORS_API_KEY}`;
    const body = {
      coordinates: [from, to]
    };
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (data.routes && data.routes[0] && data.routes[0].summary) {
      return data.routes[0].summary.distance / 1000; // meters to km
    }
    throw new Error('Route not found');
  }

  // Show/hide address fields based on method
  deliverySection.querySelectorAll('input[name="delivery-method"]').forEach(radio => {
    radio.addEventListener('change', function() {
      deliveryMethod = this.value;
      if (deliveryMethod === 'delivery') {
        addressFields.style.display = '';
      } else {
        addressFields.style.display = 'none';
      }
      updateSummary();
    });
  });

  // Calculate delivery cost using OpenRouteService
  async function calcDeliveryCost() {
    if (deliveryMethod === 'pickup') return 0;
    const val = addressInput.value.trim();
    if (!val) return 0;
    try {
      // Geocode store and destination
      const [storeLon, storeLat] = await geocodeAddress(STORE_ADDRESS);
      const [destLon, destLat] = await geocodeAddress(val);
      // Get driving distance
      lastDistance = await getDistanceKm([storeLon, storeLat], [destLon, destLat]);
      // Example: ₦500 base + ₦100 per km
      return 500 + Math.round(lastDistance * 100);
    } catch (e) {
      return 1000; // fallback on error
    }
  }

  // Update summary with delivery cost
  async function updateSummary() {
    deliveryCost = await calcDeliveryCost();
    const paymentSummary = document.querySelector('.payment-summary');
    if (!paymentSummary) return;
    // Get subtotal and items from previous calculation
    let subtotal = 0, totalItems = 0;
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    let allProducts = [];
    if (window.maleProducts) allProducts = allProducts.concat(window.maleProducts);
    if (window.femaleProducts) allProducts = allProducts.concat(window.femaleProducts);
    if (window.decorationProducts) allProducts = allProducts.concat(window.decorationProducts);
    cart.forEach((cartItem) => {
      const product = allProducts.find(p => p.id === cartItem.productId);
      if (!product) return;
      const priceNum = Number((product.price || '').replace(/[^\d.]/g, ''));
      totalItems += cartItem.quantity;
      subtotal += priceNum * cartItem.quantity;
    });
    const shipping = 0;
    const orderTotal = subtotal + shipping;
    let distanceInfo = '';
    if (deliveryMethod === 'delivery' && addressInput.value.trim()) {
      distanceInfo = `<div style="font-size:13px;color:#555;">Distance: ${lastDistance ? lastDistance.toFixed(2) : '?'} km</div>`;
    }
    paymentSummary.innerHTML = `
      <div class="payment-summary-title">Order Summary</div>
      <div class="payment-summary-row">
        <div>Items (${totalItems}):</div>
        <div class="payment-summary-money">₦${subtotal.toLocaleString()}</div>
      </div>
      <div class="payment-summary-row">
        <div>Shipping &amp; handling:</div>
        <div class="payment-summary-money">₦${shipping.toLocaleString()}</div>
      </div>
      ${distanceInfo}
      <div class="payment-summary-row total-row">
        <div>Order total:</div>
        <div class="payment-summary-money" id="order-total">₦${orderTotal.toLocaleString()}</div>
      </div>
      <button class="flutterwave-btn button-primary" style="
        margin-top:22px;
        width:100%;
        background: linear-gradient(90deg, #f57c00 0%, #ff9800 100%);
        color: #fff;
        font-size: 1.25rem;
        font-weight: bold;
        border: none;
        border-radius: 8px;
        box-shadow: 0 4px 16px #f57c0033;
        padding: 16px 0;
        letter-spacing: 1px;
        transition: background 0.2s, transform 0.2s;
        cursor: pointer;
      "
      onmouseover="this.style.background='linear-gradient(90deg,#ff9800 0%,#f57c00 100%)';this.style.transform='scale(1.03)';"
      onmouseout="this.style.background='linear-gradient(90deg,#f57c00 0%,#ff9800 100%)';this.style.transform='scale(1)';"
      >
        <img src="images/images.jpg" alt="Flutterwave" style="height:28px;width:28px;vertical-align:middle;margin-right:10px;border-radius:50%;box-shadow:0 2px 8px #0002;">Pay with Flutterwave
      </button>
    `;
    // Attach Flutterwave payment logic
    const fwBtn = paymentSummary.querySelector('.flutterwave-btn');
    if (fwBtn) {
      fwBtn.onclick = async function() {
        // Validate required fields for delivery
        const deliveryMethod = document.querySelector('input[name="delivery-method"]:checked')?.value || 'delivery';
        const fullName = document.getElementById('customer-fullname')?.value.trim() || '';
        const phone = document.getElementById('customer-phone')?.value.trim() || '';
        const address = document.getElementById('delivery-address')?.value.trim() || '';
        const landmark = document.getElementById('delivery-landmark')?.value.trim() || '';
        const email = document.getElementById('customer-email')?.value.trim() || '';
        if (deliveryMethod === 'delivery' && (!fullName || !phone || !address)) {
          alert('Please fill in all required delivery information (Full Name, Phone, Address).');
          return;
        }
        // Get order total
        const orderTotalText = document.getElementById('order-total');
        let orderTotal = 0;
        if (orderTotalText) {
          orderTotal = Number(orderTotalText.textContent.replace(/[^\d.]/g, ''));
        }
        // Get customer info
        const name = fullName;
        // Flutterwave inline payment
        FlutterwaveCheckout({
          public_key: 'FLWPUBK-2b32cc82458f9e634b6661f2cfa1f4c7-X', // Replace with your Flutterwave public key
          tx_ref: 'hera-' + Date.now(),
          amount: orderTotal,
          currency: 'NGN',
          payment_options: 'card,banktransfer',
          customer: {
            email: email,
            phonenumber: phone,
            name: name
          },
          customizations: {
            title: 'Hera Collection',
            description: 'Order Payment',
            logo: 'images/images.jpg'
          },
          callback: function(response) {
            console.log('Flutterwave payment response:', response);
            // Accept both 'successful' and 'completed' as successful statuses from response.status or response.data.status
            var status = (response.status || '').toLowerCase();
            var dataStatus = (response.data && response.data.status) ? response.data.status.toLowerCase() : '';
            if (
              status === 'successful' || status === 'completed' ||
              dataStatus === 'successful' || dataStatus === 'completed'
            ) {
              // Place order logic after successful payment
              const now = new Date();
              const deliveryDate = now.toISOString().slice(0, 10);
              const deliveryTime = now.toTimeString().slice(0, 5); // HH:MM
              let cart = JSON.parse(localStorage.getItem('cart')) || [];
              let allProducts = [];
              if (window.maleProducts) allProducts = allProducts.concat(window.maleProducts);
              if (window.femaleProducts) allProducts = allProducts.concat(window.femaleProducts);
              if (window.decorationProducts) allProducts = allProducts.concat(window.decorationProducts);
              let cartDetails = cart.map(item => {
                const product = allProducts.find(p => p.id === item.productId);
                return product ? `${product.name} (x${item.quantity})` : '';
              }).filter(Boolean).join(', ');
              // Save order for driver dashboard
              let driverOrders = JSON.parse(localStorage.getItem('driver_orders') || '[]');
              cart.forEach(item => {
                const product = allProducts.find(p => p.id === item.productId);
                if (product) {
                  driverOrders.push({
                    product_id: product.id,
                    product_name: product.name,
                    product_image: product.image,
                    customer_name: fullName,
                    customer_phone: phone,
                    customer_address: address,
                    delivery_date: deliveryDate,
                    delivery_time: deliveryTime,
                    delivered: false
                  });
                }
              });
              localStorage.setItem('driver_orders', JSON.stringify(driverOrders));
              // Prepare email params
              const emailParams = {
                customer_name: fullName,
                customer_phone: phone,
                customer_address: address,
                customer_landmark: landmark,
                delivery_date: deliveryDate,
                delivery_time: deliveryTime,
                cart_details: cartDetails,
                order_total: orderTotal,
                to_email: 'abdulhaleemabdullahi80@gmail.com'
              };
              // Send email via EmailJS
              if (window.emailjs) {
                emailjs.init('w4XSrszOojx7EiAc0');
                emailjs.send('service_47so6lt', 'template_kczi2ur', emailParams)
                  .then(function() {
                    alert('Order sent to admin/driver!');
                  }, function(error) {
                    alert('Failed to send order email: ' + error.text);
                  });
              }
              // Clear cart and reload
              localStorage.removeItem('cart');
              window.location.reload();
            } else {
              alert('Payment not completed. Status: ' + (response.status || (response.data && response.data.status)));
              // For debugging, log the full response and both status fields
              console.warn('Flutterwave payment not completed. Full response:', response);
              console.warn('Checked status:', status, 'Checked data.status:', dataStatus);
            }
          },
          onclose: function() {
            // Optional: handle modal close
          }
        });
      };
    }
  }

  // Update on address/date/time change
  addressInput.addEventListener('input', updateSummary);

  // Initial summary update
  updateSummary();
});


