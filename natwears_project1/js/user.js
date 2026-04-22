/**
 * NatWears User Dashboard - Complete JavaScript
 * Handles: Dynamic order data, admin confirmation simulation, 
 *          notifications, address management, and all user interactions
 * 
 * FLOW:
 * 1. User completes checkout with bank transfer
 * 2. Admin verifies payment (simulated with "Confirm Order" button for demo)
 * 3. Dashboard displays order details with thank you modal
 * 4. User can manage notifications, addresses, and view order history
 */

// ======================== DOM ELEMENTS ========================
document.addEventListener('DOMContentLoaded', () => {
  // Load order data from localStorage (passed from checkout page)
  loadUserOrderData();
  
  // Initialize all dashboard features
  initDashboardFeatures();
  
  // Simulate admin confirmation check (in real scenario, this would be a backend call)
  checkAdminConfirmationStatus();
  
  // Initialize notification preferences
  loadNotificationPreferences();
  
  // Initialize saved addresses
  loadSavedAddresses();
});

// ======================== LOAD ORDER DATA FROM CHECKOUT ========================
function loadUserOrderData() {
  // Retrieve order data from localStorage (set during checkout)
  const orderData = localStorage.getItem('natwearsLastOrder');
  
  if (orderData) {
    const order = JSON.parse(orderData);
    
    // Populate user information in dashboard
    if (order.customer) {
      const userNameSpan = document.getElementById('userFullNameDisplay');
      if (userNameSpan) userNameSpan.textContent = order.customer;
      
      const displayName = document.getElementById('displayFullName');
      if (displayName) displayName.textContent = order.customer;
      
      // Update thank you message
      const thankYouMsg = document.getElementById('thankYouMessage');
      if (thankYouMsg) {
        thankYouMsg.innerHTML = `Thank you <strong>${order.customer}</strong> for shopping with NatWears! Your order has been received and is pending admin verification.`;
      }
    }
    
    // Populate address details
    if (order.address) {
      const addressLines = order.address.split(',');
      const addressSpan = document.getElementById('displayAddress');
      if (addressSpan) addressSpan.textContent = order.address;
      
      const citySpan = document.getElementById('displayCity');
      if (citySpan && order.city) citySpan.textContent = order.city;
      
      const postalSpan = document.getElementById('displayPostalCode');
      if (postalSpan && order.postalCode) postalSpan.textContent = order.postalCode;
    } else {
      // Fallback to form data if available
      const savedFormData = localStorage.getItem('natwearsCheckoutForm');
      if (savedFormData) {
        const formData = JSON.parse(savedFormData);
        const addressSpan = document.getElementById('displayAddress');
        if (addressSpan && formData.address) addressSpan.textContent = `${formData.address}, ${formData.city}, ${formData.postalCode}`;
        if (displayName && formData.fullname) displayName.textContent = formData.fullname;
        if (userNameSpan && formData.fullname) userNameSpan.textContent = formData.fullname;
      }
    }
    
    // Populate items purchased
    if (order.items && order.items.length > 0) {
      const itemsList = document.getElementById('itemsList');
      if (itemsList) {
        itemsList.innerHTML = order.items.map(item => `
          <div class="item-row">
            <span>${item.name}</span>
            <span>Qty: ${item.quantity}</span>
            <span>$${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        `).join('');
      }
      
      const totalSpan = document.getElementById('displayTotal');
      if (totalSpan && order.total) {
        totalSpan.textContent = `$${order.total.toFixed(2)}`;
      }
      
      // Update order count in recent orders
      const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
      const orderItemCountSpan = document.getElementById('orderItemCount');
      if (orderItemCountSpan) orderItemCountSpan.textContent = itemCount;
    }
    
    // Store order ID for admin confirmation
    if (order.orderId) {
      localStorage.setItem('pendingOrderId', order.orderId);
    }
  } else {
    // Demo data for testing (no order found)
    loadDemoOrderData();
  }
}

// Demo order data for testing when no real order exists
function loadDemoOrderData() {
  const demoOrder = {
    customer: "Idris Oyekunle Kazeem",
    address: "123 Fashion Avenue, Ikeja, Lagos State",
    city: "Lagos",
    postalCode: "100001",
    items: [
      { name: "Oversized Cotton Tee", quantity: 2, price: 34.99 },
      { name: "Slim Fit Chinos", quantity: 1, price: 59.99 }
    ],
    total: 129.97,
    orderId: "NW-DEMO-001"
  };
  
  const userNameSpan = document.getElementById('userFullNameDisplay');
  if (userNameSpan) userNameSpan.textContent = demoOrder.customer;
  
  const displayName = document.getElementById('displayFullName');
  if (displayName) displayName.textContent = demoOrder.customer;
  
  const addressSpan = document.getElementById('displayAddress');
  if (addressSpan) addressSpan.textContent = demoOrder.address;
  
  const citySpan = document.getElementById('displayCity');
  if (citySpan) citySpan.textContent = demoOrder.city;
  
  const postalSpan = document.getElementById('displayPostalCode');
  if (postalSpan) postalSpan.textContent = demoOrder.postalCode;
  
  const itemsList = document.getElementById('itemsList');
  if (itemsList) {
    itemsList.innerHTML = demoOrder.items.map(item => `
      <div class="item-row">
        <span>${item.name}</span>
        <span>Qty: ${item.quantity}</span>
        <span>$${(item.price * item.quantity).toFixed(2)}</span>
      </div>
    `).join('');
  }
  
  const totalSpan = document.getElementById('displayTotal');
  if (totalSpan) totalSpan.textContent = `$${demoOrder.total.toFixed(2)}`;
}

// ======================== ADMIN CONFIRMATION SIMULATION ========================
function checkAdminConfirmationStatus() {
  // In production, this would be an API call to check if admin has confirmed the payment
  // For demo purposes, we check localStorage for admin confirmation flag
  const isConfirmed = localStorage.getItem('orderConfirmedByAdmin') === 'true';
  const pendingStatus = document.getElementById('adminStatus');
  const confirmedSection = document.getElementById('confirmedSection');
  
  if (isConfirmed) {
    if (pendingStatus) pendingStatus.style.display = 'none';
    if (confirmedSection) confirmedSection.style.display = 'block';
    
    // Update delivery estimate
    const deliveryDateSpan = document.getElementById('deliveryDate');
    if (deliveryDateSpan) {
      const deliveryDate = new Date();
      deliveryDate.setHours(deliveryDate.getHours() + 24);
      deliveryDateSpan.textContent = `By ${deliveryDate.toLocaleDateString()} at 6:00 PM`;
    }
    
    // Show success notification
    showDashboardNotification('✅ Your order has been confirmed by admin! You will receive your items within 24 hours.', 'success');
  } else {
    if (pendingStatus) pendingStatus.style.display = 'block';
    if (confirmedSection) confirmedSection.style.display = 'none';
    
    // Auto-check for admin confirmation every 10 seconds (simulating backend polling)
    startAdminConfirmationPolling();
  }
}

// Poll for admin confirmation (simulates backend checking)
let pollingInterval;
function startAdminConfirmationPolling() {
  if (pollingInterval) clearInterval(pollingInterval);
  
  pollingInterval = setInterval(() => {
    const isConfirmed = localStorage.getItem('orderConfirmedByAdmin') === 'true';
    if (isConfirmed) {
      clearInterval(pollingInterval);
      const pendingStatus = document.getElementById('adminStatus');
      const confirmedSection = document.getElementById('confirmedSection');
      if (pendingStatus) pendingStatus.style.display = 'none';
      if (confirmedSection) confirmedSection.style.display = 'block';
      
      showDashboardNotification('🎉 Great news! Your payment has been verified by admin. Your order is now being processed!', 'success');
      
      // Update recent orders table
      updateRecentOrdersStatus();
    }
  }, 10000); // Check every 10 seconds
}

// Update recent orders status after admin confirmation
function updateRecentOrdersStatus() {
  const statusBadges = document.querySelectorAll('.status-badge.pending');
  statusBadges.forEach(badge => {
    if (badge.textContent.includes('Pending')) {
      badge.textContent = 'Confirmed';
      badge.className = 'status-badge shipped';
    }
  });
}

// ======================== DASHBOARD FEATURES INITIALIZATION ========================
function initDashboardFeatures() {
  initLogoutHandler();
  initNotificationSubscription();
  initSaveSettings();
  initAddressManagement();
  initOrderTracking();
  initSidebarNavigation();
  initOrderActions();
  initDeliveryDateDisplay();
}

// Logout Handler
function initLogoutHandler() {
  const logoutLink = document.querySelector('.logout-link');
  if (logoutLink) {
    logoutLink.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Are you sure you want to logout?')) {
        // Clear session data but keep order history
        localStorage.removeItem('natwearsLastOrder');
        localStorage.removeItem('natwearsCheckoutForm');
        window.location.href = 'index.html';
      }
    });
  }
}

// Notification Subscription (Get notified for new designs)
function initNotificationSubscription() {
  const notifyForm = document.querySelector('.notify-form');
  if (notifyForm) {
    notifyForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = notifyForm.querySelector('input[type="email"]');
      const email = emailInput.value.trim();
      
      if (email && validateEmail(email)) {
        // Save subscription to localStorage
        const subscriptions = JSON.parse(localStorage.getItem('natwearsSubscriptions') || '[]');
        if (!subscriptions.includes(email)) {
          subscriptions.push(email);
          localStorage.setItem('natwearsSubscriptions', JSON.stringify(subscriptions));
        }
        
        showDashboardNotification(`📧 Thanks! ${email} will receive updates on new designs.`, 'success');
        emailInput.value = '';
      } else if (email) {
        showDashboardNotification('❌ Please enter a valid email address.', 'error');
      } else {
        showDashboardNotification('❌ Please enter your email address.', 'error');
      }
    });
  }
}

// Email validation helper
function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// Save Notification Settings
function initSaveSettings() {
  const saveBtn = document.querySelector('.save-settings');
  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      const emailNotify = document.getElementById('emailNotify')?.checked || false;
      const smsNotify = document.getElementById('smsNotify')?.checked || false;
      const designAlert = document.getElementById('designAlert')?.checked || false;
      
      const preferences = { emailNotify, smsNotify, designAlert };
      localStorage.setItem('natwearsNotificationPrefs', JSON.stringify(preferences));
      
      showDashboardNotification('✅ Notification preferences saved successfully!', 'success');
    });
  }
}

// Load saved notification preferences
function loadNotificationPreferences() {
  const prefs = localStorage.getItem('natwearsNotificationPrefs');
  if (prefs) {
    const { emailNotify, smsNotify, designAlert } = JSON.parse(prefs);
    if (document.getElementById('emailNotify')) document.getElementById('emailNotify').checked = emailNotify;
    if (document.getElementById('smsNotify')) document.getElementById('smsNotify').checked = smsNotify;
    if (document.getElementById('designAlert')) document.getElementById('designAlert').checked = designAlert;
  }
}

// Address Management
function initAddressManagement() {
  const addAddressBtn = document.querySelector('.add-address-btn');
  if (addAddressBtn) {
    addAddressBtn.addEventListener('click', () => {
      showAddressModal();
    });
  }
  
  // Edit address handlers
  document.querySelectorAll('.address-actions a').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const action = link.textContent.trim().toLowerCase();
      const addressCard = link.closest('.address-card');
      
      if (action === 'edit') {
        editAddress(addressCard);
      } else if (action === 'delete') {
        deleteAddress(addressCard);
      }
    });
  });
}

function loadSavedAddresses() {
  const savedAddresses = localStorage.getItem('natwearsAddresses');
  if (savedAddresses) {
    const addresses = JSON.parse(savedAddresses);
    const addressContainer = document.querySelector('.address-cards');
    if (addressContainer && addresses.length > 0) {
      // Only replace if there are saved addresses (but keep default if none)
      const defaultAddressCard = addressContainer.querySelector('.address-card');
      if (defaultAddressCard && addresses.length > 0) {
        addressContainer.innerHTML = addresses.map((addr, idx) => `
          <div class="address-card" data-address-idx="${idx}">
            <div class="address-type">${idx === 0 ? 'Default Address' : 'Saved Address'}</div>
            <p><strong>${addr.fullname || 'Idris Oyekunle Kazeem'}</strong></p>
            <p>${addr.address}<br>${addr.city}, ${addr.state || ''} ${addr.postalCode}<br>Nigeria</p>
            <p>📞 ${addr.phone || '+234 901 234 5678'}</p>
            <div class="address-actions">
              <a href="#">Edit</a> | <a href="#">Delete</a>
            </div>
          </div>
        `).join('');
        
        // Reattach event listeners
        document.querySelectorAll('.address-actions a').forEach(link => {
          link.addEventListener('click', (e) => {
            e.preventDefault();
            const action = link.textContent.trim().toLowerCase();
            const addressCard = link.closest('.address-card');
            if (action === 'edit') {
              editAddress(addressCard);
            } else if (action === 'delete') {
              deleteAddress(addressCard);
            }
          });
        });
      }
    }
  }
}

function showAddressModal() {
  // Create modal for adding new address
  const modal = document.createElement('div');
  modal.className = 'address-modal';
  modal.innerHTML = `
    <div class="address-modal-content">
      <div class="address-modal-header">
        <h3>Add New Address</h3>
        <button class="close-modal">&times;</button>
      </div>
      <div class="address-modal-body">
        <input type="text" id="newFullName" placeholder="Full Name" value="Idris Oyekunle Kazeem">
        <input type="text" id="newAddress" placeholder="Street Address">
        <input type="text" id="newCity" placeholder="City">
        <input type="text" id="newState" placeholder="State">
        <input type="text" id="newPostalCode" placeholder="Postal Code">
        <input type="tel" id="newPhone" placeholder="Phone Number">
      </div>
      <div class="address-modal-footer">
        <button class="cancel-btn">Cancel</button>
        <button class="save-address-btn">Save Address</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Add styles for modal
  const style = document.createElement('style');
  style.textContent = `
    .address-modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.3s ease;
    }
    .address-modal-content {
      background: white;
      border-radius: 28px;
      width: 90%;
      max-width: 500px;
      max-height: 85vh;
      overflow-y: auto;
    }
    .address-modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid #EFEBE4;
    }
    .address-modal-header h3 {
      color: #1E2A5E;
    }
    .close-modal {
      background: none;
      border: none;
      font-size: 28px;
      cursor: pointer;
    }
    .address-modal-body {
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .address-modal-body input {
      padding: 12px 16px;
      border-radius: 30px;
      border: 1px solid #E0DBD2;
    }
    .address-modal-footer {
      padding: 20px 24px;
      border-top: 1px solid #EFEBE4;
      display: flex;
      gap: 12px;
      justify-content: flex-end;
    }
    .address-modal-footer button {
      padding: 10px 24px;
      border-radius: 40px;
      cursor: pointer;
    }
    .cancel-btn {
      background: #F0EDE8;
      border: none;
    }
    .save-address-btn {
      background: #1E2A5E;
      color: white;
      border: none;
    }
  `;
  document.head.appendChild(style);
  
  // Modal event handlers
  const closeModal = () => modal.remove();
  modal.querySelector('.close-modal')?.addEventListener('click', closeModal);
  modal.querySelector('.cancel-btn')?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  
  modal.querySelector('.save-address-btn')?.addEventListener('click', () => {
    const newAddress = {
      fullname: document.getElementById('newFullName')?.value || '',
      address: document.getElementById('newAddress')?.value || '',
      city: document.getElementById('newCity')?.value || '',
      state: document.getElementById('newState')?.value || '',
      postalCode: document.getElementById('newPostalCode')?.value || '',
      phone: document.getElementById('newPhone')?.value || ''
    };
    
    if (newAddress.address && newAddress.city) {
      const addresses = JSON.parse(localStorage.getItem('natwearsAddresses') || '[]');
      addresses.push(newAddress);
      localStorage.setItem('natwearsAddresses', JSON.stringify(addresses));
      loadSavedAddresses();
      showDashboardNotification('✅ New address added successfully!', 'success');
      closeModal();
    } else {
      showDashboardNotification('❌ Please fill in address and city fields.', 'error');
    }
  });
}

function editAddress(addressCard) {
  // Simple edit functionality - can be expanded
  showDashboardNotification('✏️ Edit feature - Click save after making changes in the address card.', 'info');
  const addressText = addressCard.querySelector('p:nth-of-type(2)')?.innerHTML || '';
  const newAddress = prompt('Edit your address:', addressText.replace(/<br>/g, ', '));
  if (newAddress && addressCard.querySelector('p:nth-of-type(2)')) {
    addressCard.querySelector('p:nth-of-type(2)').innerHTML = newAddress.replace(/, /g, '<br>');
    showDashboardNotification('✅ Address updated successfully!', 'success');
  }
}

function deleteAddress(addressCard) {
  if (confirm('Are you sure you want to delete this address?')) {
    addressCard.remove();
    showDashboardNotification('🗑️ Address deleted.', 'info');
  }
}

// Order Tracking
function initOrderTracking() {
  const trackLinks = document.querySelectorAll('.orders-table td a');
  trackLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const row = link.closest('tr');
      const orderId = row?.querySelector('td:first-child')?.textContent || 'Unknown';
      showOrderTrackingModal(orderId);
    });
  });
}

function showOrderTrackingModal(orderId) {
  const modal = document.createElement('div');
  modal.className = 'tracking-modal';
  modal.innerHTML = `
    <div class="tracking-modal-content">
      <div class="tracking-modal-header">
        <h3>📦 Track Order #${orderId}</h3>
        <button class="close-tracking">&times;</button>
      </div>
      <div class="tracking-modal-body">
        <div class="tracking-steps">
          <div class="tracking-step completed">Order Placed</div>
          <div class="tracking-step ${orderId.includes('DEMO') ? 'active' : 'completed'}">Payment Verified</div>
          <div class="tracking-step">Processing</div>
          <div class="tracking-step">Shipped</div>
          <div class="tracking-step">Out for Delivery</div>
          <div class="tracking-step">Delivered</div>
        </div>
        <p class="tracking-info">Estimated delivery: Within 24 hours of admin confirmation</p>
      </div>
      <div class="tracking-modal-footer">
        <button class="close-track-btn">Close</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Add styles for tracking modal
  const style = document.createElement('style');
  style.textContent = `
    .tracking-modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      animation: fadeIn 0.3s ease;
    }
    .tracking-modal-content {
      background: white;
      border-radius: 28px;
      width: 90%;
      max-width: 450px;
    }
    .tracking-modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid #EFEBE4;
    }
    .tracking-modal-header h3 {
      color: #1E2A5E;
    }
    .close-tracking {
      background: none;
      border: none;
      font-size: 28px;
      cursor: pointer;
    }
    .tracking-modal-body {
      padding: 24px;
    }
    .tracking-steps {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .tracking-step {
      padding: 10px 16px;
      background: #F0EDE8;
      border-radius: 30px;
      color: #999;
    }
    .tracking-step.completed {
      background: #2E7D32;
      color: white;
    }
    .tracking-step.active {
      background: #E6B422;
      color: #1E2A5E;
    }
    .tracking-info {
      margin-top: 20px;
      padding: 12px;
      background: #FFF8E7;
      border-radius: 16px;
      text-align: center;
    }
    .tracking-modal-footer {
      padding: 20px 24px;
      border-top: 1px solid #EFEBE4;
      text-align: center;
    }
    .close-track-btn {
      background: #1E2A5E;
      color: white;
      border: none;
      padding: 10px 28px;
      border-radius: 40px;
      cursor: pointer;
    }
  `;
  document.head.appendChild(style);
  
  const closeModal = () => modal.remove();
  modal.querySelector('.close-tracking')?.addEventListener('click', closeModal);
  modal.querySelector('.close-track-btn')?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
}

// Sidebar Navigation
function initSidebarNavigation() {
  const navLinks = document.querySelectorAll('.sidebar-nav a');
  const sections = ['dashboard-overview', 'my-orders', 'profile-settings', 'saved-addresses', 'payment-history', 'wishlist', 'notifications', 'help-center'];
  
  navLinks.forEach((link, index) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Remove active class from all
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      
      // Scroll to relevant section (simple implementation)
      if (index === 0) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (index === 1) {
        document.querySelector('.recent-orders')?.scrollIntoView({ behavior: 'smooth' });
      } else if (index === 2) {
        document.querySelector('.notification-settings')?.scrollIntoView({ behavior: 'smooth' });
      } else if (index === 3) {
        document.querySelector('.saved-addresses')?.scrollIntoView({ behavior: 'smooth' });
      } else if (index === 4) {
        showDashboardNotification('💳 Payment history feature coming soon!', 'info');
      } else if (index === 5) {
        showDashboardNotification('⭐ Wishlist feature coming soon!', 'info');
      } else if (index === 6) {
        showDashboardNotification('🔔 You have 1 new notification about your order.', 'info');
      } else if (index === 7) {
        showDashboardNotification('📞 Contact support at support@natwears.com', 'info');
      }
    });
  });
}

// Order Actions (Reorder, etc.)
function initOrderActions() {
  const reorderLinks = document.querySelectorAll('.orders-table td a');
  reorderLinks.forEach(link => {
    if (link.textContent === 'Reorder') {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        showDashboardNotification('🛍️ Redirecting to shop to reorder...', 'success');
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 1500);
      });
    }
  });
}

// Delivery date display
function initDeliveryDateDisplay() {
  const deliverySpan = document.getElementById('deliveryDate');
  if (deliverySpan) {
    const deliveryDate = new Date();
    deliveryDate.setHours(deliveryDate.getHours() + 24);
    const options = { weekday: 'long', month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric' };
    deliverySpan.textContent = `By ${deliveryDate.toLocaleDateString()} at 6:00 PM`;
  }
}


// ======================== CHECK PENDING PAYMENT STATUS ========================
function checkPaymentStatus() {
  const orderData = localStorage.getItem('natwearsLastOrder');
  if (orderData) {
    const order = JSON.parse(orderData);
    const pendingStatus = document.getElementById('adminStatus');
    const confirmedSection = document.getElementById('confirmedSection');
    const paymentPendingMessage = document.getElementById('paymentPendingMessage');
    
    if (order.paymentStatus === 'pending') {
      if (pendingStatus) {
        pendingStatus.style.display = 'block';
        // Update message to show screenshot uploaded
        const statusText = document.querySelector('#adminStatus .status-pending p');
        if (statusText) {
          statusText.innerHTML = 'Your payment screenshot has been uploaded and is awaiting admin verification. Once confirmed, you will receive a confirmation email and your order will be processed immediately.';
        }
      }
      if (confirmedSection) confirmedSection.style.display = 'none';
    } else if (order.paymentStatus === 'confirmed') {
      if (pendingStatus) pendingStatus.style.display = 'none';
      if (confirmedSection) confirmedSection.style.display = 'block';
    }
  }
}

// Call this in DOMContentLoaded
// Add to your existing DOMContentLoaded:
// checkPaymentStatus();

// ======================== NOTIFICATION SYSTEM ========================
function showDashboardNotification(message, type = 'info') {
  // Remove existing notification
  const existingNotification = document.querySelector('.dashboard-notification');
  if (existingNotification) existingNotification.remove();
  
  const notification = document.createElement('div');
  notification.className = 'dashboard-notification';
  notification.innerHTML = `
    <div class="notification-content ${type}">
      <span>${message}</span>
      <button class="notification-close">&times;</button>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // Add styles for notification
  const style = document.createElement('style');
  style.textContent = `
    .dashboard-notification {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 10000;
      animation: slideInRight 0.3s ease;
    }
    .notification-content {
      background: #1E2A5E;
      color: white;
      padding: 14px 20px;
      border-radius: 50px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    }
    .notification-content.success {
      background: #2E7D32;
    }
    .notification-content.error {
      background: #C44545;
    }
    .notification-content.info {
      background: #1E2A5E;
    }
    .notification-close {
      background: none;
      border: none;
      color: white;
      font-size: 20px;
      cursor: pointer;
      padding: 0 4px;
    }
    @keyframes slideInRight {
      from {
        opacity: 0;
        transform: translateX(100%);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
  `;
  document.head.appendChild(style);
  
  const closeBtn = notification.querySelector('.notification-close');
  closeBtn?.addEventListener('click', () => notification.remove());
  
  setTimeout(() => {
    notification.remove();
  }, 5000);
}

// ======================== ADMIN SIMULATION BUTTON (FOR DEMO) ========================
// This simulates admin confirming the order. In production, this would be an admin panel action.
// Add this to browser console to simulate admin confirmation:
// localStorage.setItem('orderConfirmedByAdmin', 'true'); location.reload();

// For demo purposes, create a floating admin button if user is admin (can be removed in production)
if (window.location.href.includes('dashboard')) {
  const adminSimulateBtn = document.createElement('button');
  adminSimulateBtn.innerHTML = '👑 Simulate Admin Confirmation (Demo)';
  adminSimulateBtn.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 20px;
    background: #E6B422;
    color: #1E2A5E;
    border: none;
    padding: 10px 18px;
    border-radius: 40px;
    font-weight: bold;
    cursor: pointer;
    z-index: 999;
    font-size: 12px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  `;
  adminSimulateBtn.onclick = () => {
    localStorage.setItem('orderConfirmedByAdmin', 'true');
    showDashboardNotification('👑 Admin has confirmed the order! Page will refresh.', 'success');
    setTimeout(() => location.reload(), 1500);
  };
  document.body.appendChild(adminSimulateBtn);
}

// ======================== EXPORT FUNCTIONS FOR GLOBAL USE ========================
window.NatWearsDashboard = {
  refreshOrderData: loadUserOrderData,
  confirmOrderByAdmin: () => {
    localStorage.setItem('orderConfirmedByAdmin', 'true');
    location.reload();
  },
  clearOrderData: () => {
    localStorage.removeItem('natwearsLastOrder');
    localStorage.removeItem('orderConfirmedByAdmin');
    location.reload();
  }
};