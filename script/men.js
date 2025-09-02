// Initialize cart from localStorage or as empty array
let cart = JSON.parse(localStorage.getItem('cart')) || [];

let productsHTML = '';


const products = window.maleProducts || [];
function renderProducts(filter = '') {
  productsHTML = '';
  let inStockCount = 0;
  products.forEach((product) => {
    if (product.available > 0 && product.name.toLowerCase().includes(filter)) {
      inStockCount++;
      productsHTML +=  `
       <div class="product-container">
            <div class="product-image-container">
              <img class="product-image" src="${product.image}" ; />
            </div>
            <div class="product-name limit-text-to-2-lines">${product.name}</div>
            <div class="product-color"><p>Color: ${product.color}</p></div>
            <div class="product-quantity-container">
              <p>Size: ${product.size}</p>
              <div class="product-spacer"></div>
            </div>
            <div class="product-price">${product.price}</div>
            <div class="added-to-cart js-added-to-cart-${product.id}">
              <img class="checkmark" src="icons/checkmark.png"/>
              <p>Added</p>
            </div>
            <button class="add-to-cart-button button-primary js-add-to-cart" data-product-id="${product.id}">Add to Cart</button>
        </div>`;
    }
  });
  if (inStockCount === 0) {
    window.location.href = 'out-of-stock.html';
    return;
  }
  document.querySelector('.js-products-grid').innerHTML = productsHTML;
  // Only attach listeners after rendering, not redundantly elsewhere
  attachAddToCartListeners();
}

document.querySelectorAll('.filter-button button').forEach(btn => btn.classList.remove('active-filter'));
// On page load, show all products and clear filter button states
renderProducts();
document.querySelectorAll('.filter-button button').forEach(btn => btn.classList.remove('active-filter'));

// Update cart quantity badge on page load
function updateCartQuantityBadge() {
  let cart = JSON.parse(localStorage.getItem('cart')) || [];
  let cartQuantity = 0;
  cart.forEach((item) => {
    cartQuantity += item.quantity;
  });
  const badge = document.querySelector('.js-cart-quantity');
  if (badge) badge.textContent = cartQuantity;
}
updateCartQuantityBadge();

// Toggle filter: clicking a filter button again restores all products
document.querySelectorAll('.filter-button button').forEach(btn => {
  btn.addEventListener('click', function() {
    const allBtns = document.querySelectorAll('.filter-button button');
    const isActive = btn.classList.contains('active-filter');
    allBtns.forEach(b => b.classList.remove('active-filter'));
    if (!isActive) {
      const filterText = btn.textContent.trim().toLowerCase();
      productsHTML = '';
      products.forEach((product) => {
        if (product.id.toLowerCase().includes(filterText)) {
          productsHTML +=  `
           <div class="product-container">
                <div class="product-image-container">
                  <img class="product-image" src="${product.image}" ; />
                </div>
                <div class="product-name limit-text-to-2-lines">${product.name}</div>
                <div class="product-color"><p>Color: ${product.color}</p></div>
                <div class="product-quantity-container">
                  <p>Size: ${product.size}</p>
                  <div class="product-spacer"></div>
                </div>
                <div class="product-price">${product.price}</div>
                <div class="added-to-cart js-added-to-cart-${product.id}">
                  <img class="checkmark" src="icons/checkmark.png"/>
                  <p>Added</p>
                </div>
                <button class="add-to-cart-button button-primary js-add-to-cart" data-product-id="${product.id}">Add to Cart</button>
                </div>`;
        }
      });
  document.querySelector('.js-products-grid').innerHTML = productsHTML;
  // Only attach listeners after rendering, not redundantly elsewhere
  attachAddToCartListeners();
  btn.classList.add('active-filter');
    } else {
      renderProducts();
    }
  });
});

// Use the header search bar for filtering
const headerSearchInput = document.querySelector('.search-bar');
if (headerSearchInput) {
  headerSearchInput.addEventListener('input', function() {
    renderProducts(headerSearchInput.value.trim().toLowerCase());
    // Do not call attachAddToCartListeners here; renderProducts already does it
  });
}


function attachAddToCartListeners() {
  document.querySelectorAll('.js-add-to-cart')
    .forEach((button, idx) => {
      button.addEventListener('click', () => {
        const productId = button.dataset.productId;
        const product = products.find(p => p.id === productId);
        let matchingItem = cart.find(item => item.productId === productId);
        // If product only allows 1, prevent adding more than one
        if (product && product.available === 1 && matchingItem && matchingItem.quantity >= 1) {
          // Optionally show a message or disable the button
          button.disabled = true;
          return;
        }
        if (matchingItem) {
          matchingItem.quantity += 1;
        } else {
          cart.push({ productId, quantity: 1 });
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        // Show 'Added' message (only once, with fade-out)
        const productContainer = button.closest('.product-container');
        const addedMessage = productContainer.querySelector('.added-to-cart');
        if (addedMessage) {
          addedMessage.classList.add('added-to-cart-visible');
          setTimeout(() => {
            addedMessage.classList.remove('added-to-cart-visible');
          }, 1500);
        }
        updateCartQuantityBadge();
      });
    });
}

// Listen for payment success event from cart-checkout.js
window.addEventListener('hera_payment_success', function(e) {
  // e.detail.productIds is an array of product ids that were paid for
  if (!e.detail || !Array.isArray(e.detail.productIds)) return;
  e.detail.productIds.forEach(productId => {
    const product = products.find(p => p.id === productId);
    if (product && product.available > 0) {
      product.available -= 1;
    }
  });
  renderProducts();
  // If all products are out of stock, redirect
  let allOut = products.every(p => p.available === 0);
  if (allOut) {
    window.location.href = 'out-of-stock.html';
  }
});


