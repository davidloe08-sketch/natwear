/**
 * NatWears - Complete E-commerce JavaScript
 * Handles: Cart functionality, checkout, mobile menu, product interactions
 * Fully responsive with touch-friendly events
 */

// ======================== PRODUCT DATA ========================
const products = [
  { id: 1, name: "Feraki armless", price: 34.99, image: "https://placehold.co/300x320/F0EDE8/1E2A5E?text=Feraki+armless" },
  { id: 2, name: "latita joggers", price: 59.99, image: "https://placehold.co/300x320/E9E4DB/1E2A5E?text=latita+joggers" },
  { id: 3, name: "Qi multi colar", price: 89.99, image: "https://placehold.co/300x320/EFEBE4/1E2A5E?text=multi+colar" },
  { id: 4, name: "Qi bull sheet", price: 49.99, image: "https://placehold.co/300x320/F5F0E8/1E2A5E?text=bull+sheet" },
  { id: 5, name: "Qi Track suit", price: 149.99, image: "https://placehold.co/300x320/E8E2D8/1E2A5E?text=Track+suit" },
  { id: 6, name: "Boughetto short", price: 64.99, image: "https://placehold.co/300x320/DED9D0/1E2A5E?Boughetto+short" }
];

// ======================== CART STATE ========================
let cart = [];
let cartCount = 0;
let cartTotal = 0;

// DOM Elements
const cartCountElement = document.getElementById('cartCount');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartItemsContainer = document.getElementById('cartItems');
const cartTotalElement = document.getElementById('cartTotalPrice');
const checkoutTotalElement = document.getElementById('checkoutTotal');
const orderItemCountElement = document.getElementById('orderItemCount');

// ======================== HELPER FUNCTIONS ========================
function saveCartToLocalStorage() {
  localStorage.setItem('natwearsCart', JSON.stringify(cart));
}

function loadCartFromLocalStorage() {
  const savedCart = localStorage.getItem('natwearsCart');
  if (savedCart) {
    cart = JSON.parse(savedCart);
    updateCartUI();
  }
}

function updateCartUI() {
  // Update cart count badge
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount = totalItems;
  if (cartCountElement) cartCountElement.textContent = cartCount;
  
  // Update cart items display
  if (cartItemsContainer) {
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<div class="empty-cart"><i class="fas fa-shopping-bag" style="font-size: 48px; opacity: 0.5;"></i><p style="margin-top: 16px;">Your cart is empty</p><p style="font-size: 0.85rem;">Add some stylish pieces!</p></div>';
    } else {
      cartItemsContainer.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
          <div class="cart-item-img" style="background-image: url('${item.image}'); background-size: cover; background-position: center;"></div>
          <div class="cart-item-details">
            <div class="cart-item-title">${item.name}</div>
            <div class="cart-item-price">$${item.price.toFixed(2)}</div>
            <div class="cart-qty">
              <button class="qty-decrease" data-id="${item.id}">-</button>
              <span>${item.quantity}</span>
              <button class="qty-increase" data-id="${item.id}">+</button>
              <button class="remove-item" data-id="${item.id}">Remove</button>
            </div>
          </div>
        </div>
      `).join('');
    }
    
    // Attach event listeners to cart item buttons
    document.querySelectorAll('.qty-decrease').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(btn.dataset.id);
        updateQuantity(id, -1);
      });
    });
    
    document.querySelectorAll('.qty-increase').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(btn.dataset.id);
        updateQuantity(id, 1);
      });
    });
    
    document.querySelectorAll('.remove-item').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(btn.dataset.id);
        removeFromCart(id);
      });
    });
  }
  
  // Update total price
  cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  if (cartTotalElement) cartTotalElement.textContent = cartTotal.toFixed(2);
  if (checkoutTotalElement) checkoutTotalElement.textContent = `$${cartTotal.toFixed(2)}`;
  if (orderItemCountElement) orderItemCountElement.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  
  // Update cart table in main cart section
  updateMainCartTable();
  
  saveCartToLocalStorage();
}

function updateMainCartTable() {
  const cartTableBody = document.querySelector('.cart-table tbody');
  if (!cartTableBody) return;
  
  if (cart.length === 0) {
    cartTableBody.innerHTML = '<tr class="cart-empty-row"><td colspan="5">Your cart is empty. Add some stylish pieces!</td></tr>';
  } else {
    cartTableBody.innerHTML = cart.map(item => `
      <tr data-cart-id="${item.id}">
        <td style="display: flex; align-items: center; gap: 12px;">
          <img src="${item.image}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 12px;">
          <span>${item.name}</span>
        </td>
        <td>$${item.price.toFixed(2)}</td>
        <td>
          <div style="display: flex; align-items: center; gap: 8px;">
            <button class="table-qty-decrease" data-id="${item.id}" style="padding: 4px 10px; border-radius: 20px; border: 1px solid #ddd; background: white; cursor: pointer;">-</button>
            <span>${item.quantity}</span>
            <button class="table-qty-increase" data-id="${item.id}" style="padding: 4px 10px; border-radius: 20px; border: 1px solid #ddd; background: white; cursor: pointer;">+</button>
          </div>
        </td>
        <td>$${(item.price * item.quantity).toFixed(2)}</td>
        <td><button class="table-remove" data-id="${item.id}" style="background: none; border: none; color: #C44545; cursor: pointer;">🗑️ Remove</button></td>
      </tr>
    `).join('');
    
    // Add event listeners for table buttons
    document.querySelectorAll('.table-qty-decrease').forEach(btn => {
      btn.addEventListener('click', () => updateQuantity(parseInt(btn.dataset.id), -1));
    });
    document.querySelectorAll('.table-qty-increase').forEach(btn => {
      btn.addEventListener('click', () => updateQuantity(parseInt(btn.dataset.id), 1));
    });
    document.querySelectorAll('.table-remove').forEach(btn => {
      btn.addEventListener('click', () => removeFromCart(parseInt(btn.dataset.id)));
    });
  }
}

function addToCart(productId, size = null) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1
    });
  }
  
  updateCartUI();
  showNotification(`${product.name} added to cart!`);
  
  // Animate cart icon
  if (cartCountElement) {
    cartCountElement.style.transform = 'scale(1.2)';
    setTimeout(() => {
      if (cartCountElement) cartCountElement.style.transform = 'scale(1)';
    }, 200);
  }
}

function updateQuantity(productId, change) {
  const itemIndex = cart.findIndex(item => item.id === productId);
  if (itemIndex === -1) return;
  
  const newQuantity = cart[itemIndex].quantity + change;
  if (newQuantity <= 0) {
    removeFromCart(productId);
  } else {
    cart[itemIndex].quantity = newQuantity;
    updateCartUI();
  }
}

function removeFromCart(productId) {
  const removedItem = cart.find(item => item.id === productId);
  cart = cart.filter(item => item.id !== productId);
  updateCartUI();
  if (removedItem) {
    showNotification(`${removedItem.name} removed from cart`);
  }
}

function showNotification(message) {
  // Create notification element
  const notification = document.createElement('div');
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: #1E2A5E;
    color: white;
    padding: 12px 24px;
    border-radius: 50px;
    font-size: 0.9rem;
    z-index: 1000;
    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    animation: slideUp 0.3s ease;
  `;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideDown 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 2000);
}

// Add CSS animations for notification
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes slideUp {
    from { opacity: 0; transform: translateX(-50%) translateY(20px); }
    to { opacity: 1; transform: translateX(-50%) translateY(0); }
  }
  @keyframes slideDown {
    from { opacity: 1; transform: translateX(-50%) translateY(0); }
    to { opacity: 0; transform: translateX(-50%) translateY(20px); }
  }
`;
document.head.appendChild(styleSheet);

// ======================== CART SIDEBAR FUNCTIONS ========================
function openCartSidebar() {
  if (cartSidebar && cartOverlay) {
    document.body.classList.add('cart-open');
  }
}

function closeCartSidebar() {
  if (cartSidebar && cartOverlay) {
    document.body.classList.remove('cart-open');
  }
}

// ======================== MOBILE MENU ========================
function initMobileMenu() {
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const mobileMenuIcon = document.querySelector('.mobile-menu-icon');
  
  const toggleMenu = () => {
    if (navLinks) {
      navLinks.classList.toggle('show');
    }
  };
  
  if (menuToggle) {
    menuToggle.addEventListener('click', toggleMenu);
  }
  
  if (mobileMenuIcon) {
    mobileMenuIcon.addEventListener('click', toggleMenu);
  }
  
  // Close menu when clicking a link (mobile)
  if (navLinks) {
    const links = navLinks.querySelectorAll('a');
    links.forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('show');
      });
    });
  }
}

// ======================== CHECKOUT WITH PAYMENT SCREENSHOT UPLOAD ========================
let pendingOrderData = null;
let uploadedImageData = null;

function initCheckout() {
  const checkoutBtn = document.getElementById('checkoutBtn');
  const checkoutBtns = document.querySelectorAll('.checkout-btn');
  const placeOrderBtn = document.getElementById('placeOrderBtn');
  const checkoutForm = document.querySelector('.checkout-form');
  
  // Handle all checkout buttons
  const handleCheckout = (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      showNotification('Your cart is empty! Add some items first.');
      return;
    }
    
    // Scroll to checkout section smoothly
    const checkoutSection = document.getElementById('checkout');
    if (checkoutSection) {
      checkoutSection.scrollIntoView({ behavior: 'smooth' });
      closeCartSidebar();
    }
  };
  
  if (checkoutBtn) checkoutBtn.addEventListener('click', handleCheckout);
  document.querySelectorAll('.checkout-btn').forEach(btn => {
    btn.addEventListener('click', handleCheckout);
  });
  
  // Handle place order button - opens upload modal
  if (placeOrderBtn) {
    placeOrderBtn.addEventListener('click', (e) => {
      e.preventDefault();
      
      const fullname = document.getElementById('fullname')?.value;
      const email = document.getElementById('email')?.value;
      const address = document.getElementById('address')?.value;
      const city = document.getElementById('city')?.value;
      const zip = document.getElementById('zip')?.value;
      
      if (!fullname || !email || !address || !city || !zip) {
        showNotification('❌ Please fill in all required fields!');
        return;
      }
      
      if (cart.length === 0) {
        showNotification('❌ Your cart is empty!');
        return;
      }
      
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showNotification('❌ Please enter a valid email address!');
        return;
      }
      
      // Save order data temporarily
      pendingOrderData = {
        orderId: 'NW-' + Date.now(),
        customer: fullname,
        email: email,
        address: `${address}, ${city}, ${zip}`,
        city: city,
        postalCode: zip,
        items: [...cart],
        total: cartTotal,
        paymentMethod: 'Bank Transfer (OPay)',
        bankAccount: {
          bank: 'OPay Digital Bank',
          accountName: 'Idris Oyekunle Kazeem',
          accountNumber: '9045171759'
        },
        date: new Date().toISOString(),
        paymentStatus: 'pending',
        orderStatus: 'pending'
      };
      
      // Show upload modal
      showUploadModal();
    });
  }
  
  // Promo code button
  const promoBtn = document.querySelector('.promo-input button');
  if (promoBtn) {
    promoBtn.addEventListener('click', () => {
      const promoInput = document.getElementById('promo');
      if (promoInput && promoInput.value.toUpperCase() === 'NATWEARS10') {
        const discount = cartTotal * 0.1;
        const newTotal = cartTotal - discount;
        cartTotal = newTotal;
        if (cartTotalElement) cartTotalElement.textContent = newTotal.toFixed(2);
        if (checkoutTotalElement) checkoutTotalElement.textContent = `$${newTotal.toFixed(2)}`;
        showNotification('🎉 Promo code applied! 10% discount');
        promoInput.value = '';
      } else if (promoInput && promoInput.value) {
        showNotification('❌ Invalid promo code. Try NATWEARS10');
      } else {
        showNotification('Please enter a promo code');
      }
    });
  }
}

function showUploadModal() {
  const modal = document.getElementById('paymentUploadModal');
  const totalSpan = document.getElementById('modalTotalAmount');
  if (totalSpan) totalSpan.textContent = `$${pendingOrderData.total.toFixed(2)}`;
  if (modal) modal.style.display = 'flex';
  
  // Initialize upload functionality
  initUploadFunctionality();
}

function initUploadFunctionality() {
  const uploadArea = document.getElementById('uploadArea');
  const fileInput = document.getElementById('paymentScreenshot');
  const selectFileBtn = document.querySelector('.select-file-btn');
  const previewDiv = document.getElementById('uploadPreview');
  const previewImg = document.getElementById('previewImage');
  const removeBtn = document.querySelector('.remove-image');
  const submitBtn = document.getElementById('submitPaymentBtn');
  const cancelBtn = document.querySelector('.cancel-upload-btn');
  const closeBtn = document.querySelector('.close-upload-modal');
  
  const closeModal = () => {
    const modal = document.getElementById('paymentUploadModal');
    if (modal) modal.style.display = 'none';
    uploadedImageData = null;
    if (previewDiv) previewDiv.style.display = 'none';
    if (fileInput) fileInput.value = '';
  };
  
  // Click to select file
  const triggerFileInput = () => fileInput?.click();
  if (uploadArea) uploadArea.addEventListener('click', triggerFileInput);
  if (selectFileBtn) selectFileBtn.addEventListener('click', triggerFileInput);
  
  // Handle file selection
  if (fileInput) {
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file && file.type.startsWith('image/')) {
        if (file.size > 5 * 1024 * 1024) {
          showNotification('File too large! Max 5MB.', 'error');
          return;
        }
        
        const reader = new FileReader();
        reader.onload = (event) => {
          uploadedImageData = event.target.result;
          if (previewImg) previewImg.src = uploadedImageData;
          if (previewDiv) previewDiv.style.display = 'block';
          if (uploadArea) uploadArea.style.display = 'none';
        };
        reader.readAsDataURL(file);
      } else {
        showNotification('Please select a valid image file.', 'error');
      }
    });
  }
  
  // Remove image
  if (removeBtn) {
    removeBtn.addEventListener('click', () => {
      uploadedImageData = null;
      if (previewDiv) previewDiv.style.display = 'none';
      if (uploadArea) uploadArea.style.display = 'block';
      if (fileInput) fileInput.value = '';
    });
  }
  
  // Submit payment proof
  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      if (!uploadedImageData) {
        showNotification('Please upload a payment screenshot first!', 'error');
        return;
      }
      
      // Save order with screenshot to localStorage
      pendingOrderData.screenshot = uploadedImageData;
      pendingOrderData.paymentStatus = 'pending';
      pendingOrderData.orderStatus = 'pending';
      
      // Get existing orders
      const orders = JSON.parse(localStorage.getItem('natwearsOrders') || '[]');
      orders.push(pendingOrderData);
      localStorage.setItem('natwearsOrders', JSON.stringify(orders));
      
      // Save current order for dashboard
      localStorage.setItem('natwearsLastOrder', JSON.stringify(pendingOrderData));
      
      // Save user data
      const users = JSON.parse(localStorage.getItem('natwearsUsers') || '[]');
      const existingUser = users.find(u => u.email === pendingOrderData.email);
      if (!existingUser) {
        users.push({
          id: 'USR' + Date.now(),
          fullname: pendingOrderData.customer,
          email: pendingOrderData.email,
          address: pendingOrderData.address,
          city: pendingOrderData.city,
          postalCode: pendingOrderData.postalCode,
          totalOrders: 1,
          totalSpent: pendingOrderData.total,
          joinDate: new Date().toISOString().split('T')[0],
          orders: [pendingOrderData.orderId]
        });
        localStorage.setItem('natwearsUsers', JSON.stringify(users));
      }
      
      // Clear cart
      cart = [];
      updateCartUI();
      
      showNotification('✅ Payment proof submitted! Redirecting to dashboard...', 'success');
      closeModal();
      
      // Redirect to user dashboard
      setTimeout(() => {
        window.location.href = './user-dashboard.html';
      }, 1500);
    });
  }
  
  // Cancel/Close
  if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
}


// ======================== PRODUCT BUTTONS ========================
function initProductButtons() {
  const addToCartButtons = document.querySelectorAll('.add-to-cart');
  
  addToCartButtons.forEach((button, index) => {
    // Map button to product based on order (1-6)
    const productId = index + 1;
    if (productId <= products.length) {
      // Remove any existing listeners by cloning
      const newButton = button.cloneNode(true);
      button.parentNode.replaceChild(newButton, button);
      
      newButton.addEventListener('click', (e) => {
        e.preventDefault();
        // Get selected size if exists
        const productCard = newButton.closest('.product-card');
        let selectedSize = null;
        if (productCard) {
          const select = productCard.querySelector('select');
          if (select) selectedSize = select.value;
        }
        addToCart(productId, selectedSize);
      });
    }
  });
  
  // Hero shop button
  const shopHeroBtn = document.getElementById('shopHeroBtn');
  if (shopHeroBtn) {
    shopHeroBtn.addEventListener('click', () => {
      const featuredSection = document.getElementById('featured');
      if (featuredSection) {
        featuredSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }
  
  // Continue shopping button
  const continueShoppingBtn = document.querySelector('.continue-shopping');
  if (continueShoppingBtn) {
    continueShoppingBtn.addEventListener('click', () => {
      const featuredSection = document.getElementById('featured');
      if (featuredSection) {
        featuredSection.scrollIntoView({ behavior: 'smooth' });
        closeCartSidebar();
      }
    });
  }
  
  // Category links
  const categoryLinks = document.querySelectorAll('.category-link');
  categoryLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      showNotification('✨ Browse our full collection! (More items coming soon)');
    });
  });
  
  // Newsletter subscription
  const newsletterForm = document.querySelector('.newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = newsletterForm.querySelector('input[type="email"]');
      if (emailInput && emailInput.value) {
        showNotification(`📧 Thanks for subscribing! 10% off code sent to ${emailInput.value}`);
        emailInput.value = '';
      } else {
        showNotification('Please enter a valid email address');
      }
    });
  }
}

// ======================== CART ICON & SIDEBAR ========================
function initCartSidebar() {
  const cartIcon = document.getElementById('cartIcon');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartOverlayEl = document.getElementById('cartOverlay');
  
  if (cartIcon) {
    cartIcon.addEventListener('click', (e) => {
      e.preventDefault();
      openCartSidebar();
    });
  }
  
  if (closeCartBtn) {
    closeCartBtn.addEventListener('click', closeCartSidebar);
  }
  
  if (cartOverlayEl) {
    cartOverlayEl.addEventListener('click', closeCartSidebar);
  }
  
  // Close on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('cart-open')) {
      closeCartSidebar();
    }
  });
}

// ======================== SMOOTH SCROLL FOR NAVIGATION ========================
function initSmoothScroll() {
  const navLinks = document.querySelectorAll('.nav-links a, .footer-column a, .category-link');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) {
      link.addEventListener('click', (e) => {
        const targetId = href.substring(1);
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({ behavior: 'smooth' });
          // Close mobile menu if open
          const navLinksContainer = document.getElementById('navLinks');
          if (navLinksContainer) navLinksContainer.classList.remove('show');
        }
      });
    }
  });
}

// ======================== RESPONSIVE TOUCH HANDLING ========================
function initResponsiveFeatures() {
  // Make buttons larger for touch on mobile
  if ('ontouchstart' in window) {
    const allButtons = document.querySelectorAll('button, .add-to-cart, .checkout-btn, .category-link');
    allButtons.forEach(btn => {
      btn.style.minHeight = '44px';
    });
  }
  
  // Adjust cart table for mobile (add data labels)
  function adjustCartTableForMobile() {
    if (window.innerWidth <= 640) {
      const cartTableRows = document.querySelectorAll('.cart-table tbody tr');
      cartTableRows.forEach(row => {
        if (!row.classList.contains('cart-empty-row')) {
          const cells = row.querySelectorAll('td');
          if (cells.length >= 4) {
            cells[0].setAttribute('data-label', 'Product');
            cells[1].setAttribute('data-label', 'Price');
            cells[2].setAttribute('data-label', 'Quantity');
            cells[3].setAttribute('data-label', 'Subtotal');
          }
        }
      });
    }
  }
  
  adjustCartTableForMobile();
  window.addEventListener('resize', adjustCartTableForMobile);
}

// ======================== INITIALIZE ALL ========================
document.addEventListener('DOMContentLoaded', () => {
  loadCartFromLocalStorage();
  initMobileMenu();
  initCartSidebar();
  initProductButtons();
  initCheckout();
  initSmoothScroll();
  initResponsiveFeatures();
  
  // Update cart table on load
  updateMainCartTable();
  
  // Add cart sidebar HTML if not exists
  if (!document.getElementById('cartSidebar')) {
    const sidebarHTML = `
      <div id="cartOverlay" class="cart-overlay"></div>
      <div id="cartSidebar" class="cart-sidebar">
        <div class="cart-header">
          <h3><i class="fas fa-shopping-bag"></i> Your Cart</h3>
          <button id="closeCartBtn" class="close-cart">&times;</button>
        </div>
        <div id="cartItems" class="cart-items">
          <div class="empty-cart">Your cart is empty</div>
        </div>
        <div class="cart-footer">
          <div class="cart-total">
            <span>Total:</span>
            <span id="cartTotalPrice">0.00</span>
          </div>
          <button id="checkoutBtn" class="checkout-btn">Proceed to Checkout →</button>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', sidebarHTML);
    
    // Re-initialize cart sidebar elements
    const newCartIcon = document.getElementById('cartIcon');
    if (newCartIcon) {
      newCartIcon.addEventListener('click', openCartSidebar);
    }
    const newCloseBtn = document.getElementById('closeCartBtn');
    if (newCloseBtn) newCloseBtn.addEventListener('click', closeCartSidebar);
    const newOverlay = document.getElementById('cartOverlay');
    if (newOverlay) newOverlay.addEventListener('click', closeCartSidebar);
    
    // Update cart items container reference
    window.cartItemsContainer = document.getElementById('cartItems');
    window.cartTotalElement = document.getElementById('cartTotalPrice');
    updateCartUI();
  }
});