/**
 * NatWears Admin Dashboard - Complete JavaScript
 * 
 * ADMIN CREDENTIALS (Hardcoded):
 * Email: izoffun248@gmail.com
 * Password: Zoffun248
 * 
 * Admin Capabilities:
 * 1. Store and manage user data
 * 2. Confirm payment method before user can see their goods dashboard
 * 3. Notify users when order is approved and on the way
 * 4. Notify users when items arrive at provided address
 * 5. Send thank you messages for patronage
 * 
 * @version 2.0
 */

// ======================== ADMIN AUTHENTICATION ========================
const ADMIN_CREDENTIALS = {
    email: "izoffun248@gmail.com",
    password: "Zoffun248"
};

// Check if user is authenticated
function checkAdminAuth() {
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn') === 'true';
    const currentPage = window.location.pathname.split('/').pop();
    
    if (!isLoggedIn && currentPage === 'admin-dashboard.html') {
        window.location.href = 'admin-login.html';
    }
    
    if (isLoggedIn && currentPage === 'admin-login.html') {
        window.location.href = 'admin-dashboard.html';
    }
}

// Handle admin login
function initAdminLogin() {
    const loginForm = document.querySelector('.login-form');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('adminEmail')?.value.trim();
        const password = document.getElementById('adminPassword')?.value;
        const rememberMe = document.getElementById('rememberMe')?.checked;
        
        if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
            sessionStorage.setItem('adminLoggedIn', 'true');
            if (rememberMe) {
                localStorage.setItem('adminRemembered', 'true');
            }
            showNotification('✅ Login successful! Redirecting to dashboard...', 'success');
            setTimeout(() => {
                window.location.href = 'admin-dashboard.html';
            }, 1000);
        } else {
            showNotification('❌ Invalid email or password. Access denied.', 'error');
        }
    });
}

// Handle logout
function initAdminLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('adminLoggedIn');
            localStorage.removeItem('adminRemembered');
            showNotification('Logged out successfully', 'info');
            setTimeout(() => {
                window.location.href = 'admin-login.html';
            }, 500);
        });
    }
}

// ======================== DATA STORAGE MANAGEMENT ========================
// Initialize data stores
function initializeDataStores() {
    if (!localStorage.getItem('natwearsUsers')) {
        const defaultUsers = [
            {
                id: 'USR001',
                fullname: 'John Doe',
                email: 'john@example.com',
                phone: '+234 801 234 5678',
                address: '123 Fashion Avenue, Ikeja, Lagos',
                city: 'Lagos',
                postalCode: '100001',
                totalOrders: 2,
                totalSpent: 129.97,
                joinDate: '2025-04-15',
                orders: ['NW-20250415-001', 'NW-20250410-002']
            },
            {
                id: 'USR002',
                fullname: 'Jane Smith',
                email: 'jane@example.com',
                phone: '+234 802 345 6789',
                address: '45 Peace Street, Victoria Island, Lagos',
                city: 'Lagos',
                postalCode: '101233',
                totalOrders: 1,
                totalSpent: 89.99,
                joinDate: '2025-04-18',
                orders: ['NW-20250418-001']
            }
        ];
        localStorage.setItem('natwearsUsers', JSON.stringify(defaultUsers));
    }
    
    if (!localStorage.getItem('natwearsOrders')) {
        const defaultOrders = [
            {
                orderId: 'NW-20250421-001',
                customerName: 'John Doe',
                customerEmail: 'john@example.com',
                address: '123 Fashion Avenue, Ikeja, Lagos',
                city: 'Lagos',
                postalCode: '100001',
                items: [
                    { name: 'Oversized Cotton Tee', quantity: 2, price: 34.99 },
                    { name: 'Slim Fit Chinos', quantity: 1, price: 59.99 }
                ],
                total: 129.97,
                paymentStatus: 'pending',
                orderStatus: 'pending',
                paymentMethod: 'Bank Transfer (OPay)',
                bankAccount: '9045171759 (Idris Oyekunle Kazeem)',
                date: '2025-04-21T10:30:00',
                notifications: []
            },
            {
                orderId: 'NW-20250420-002',
                customerName: 'Jane Smith',
                customerEmail: 'jane@example.com',
                address: '45 Peace Street, Victoria Island, Lagos',
                city: 'Lagos',
                postalCode: '101233',
                items: [
                    { name: 'Classic Denim Jacket', quantity: 1, price: 89.99 }
                ],
                total: 89.99,
                paymentStatus: 'pending',
                orderStatus: 'pending',
                paymentMethod: 'Bank Transfer (OPay)',
                bankAccount: '9045171759 (Idris Oyekunle Kazeem)',
                date: '2025-04-20T15:45:00',
                notifications: []
            }
        ];
        localStorage.setItem('natwearsOrders', JSON.stringify(defaultOrders));
    }
    
    if (!localStorage.getItem('natwearsNotifications')) {
        localStorage.setItem('natwearsNotifications', JSON.stringify([]));
    }
}

// Get all users
function getAllUsers() {
    return JSON.parse(localStorage.getItem('natwearsUsers') || '[]');
}

// Get all orders
function getAllOrders() {
    return JSON.parse(localStorage.getItem('natwearsOrders') || '[]');
}

// Save orders
function saveOrders(orders) {
    localStorage.setItem('natwearsOrders', JSON.stringify(orders));
}

// Save users
function saveUsers(users) {
    localStorage.setItem('natwearsUsers', JSON.stringify(users));
}

// ======================== DASHBOARD UI UPDATES ========================
function updateDashboardStats() {
    const orders = getAllOrders();
    const users = getAllUsers();
    
    const pendingOrders = orders.filter(o => o.paymentStatus === 'pending' || o.orderStatus === 'pending').length;
    const awaitingPayment = orders.filter(o => o.paymentStatus === 'pending').length;
    const deliveredToday = orders.filter(o => {
        const orderDate = new Date(o.date);
        const today = new Date();
        return o.orderStatus === 'delivered' && 
               orderDate.toDateString() === today.toDateString();
    }).length;
    
    // Update sidebar stats
    const totalUsersElem = document.getElementById('totalUsersCount');
    const pendingOrdersElem = document.getElementById('pendingOrdersCount');
    const awaitingPaymentElem = document.getElementById('awaitingPaymentCount');
    const deliveredTodayElem = document.getElementById('deliveredTodayCount');
    
    if (totalUsersElem) totalUsersElem.textContent = users.length;
    if (pendingOrdersElem) pendingOrdersElem.textContent = pendingOrders;
    if (awaitingPaymentElem) awaitingPaymentElem.textContent = awaitingPayment;
    if (deliveredTodayElem) deliveredTodayElem.textContent = deliveredToday;
    
    // Update main stats cards
    const statTotalUsers = document.getElementById('statTotalUsers');
    const statPendingOrders = document.getElementById('statPendingOrders');
    const statAwaitingPayment = document.getElementById('statAwaitingPayment');
    const statOutForDelivery = document.getElementById('statOutForDelivery');
    
    if (statTotalUsers) statTotalUsers.textContent = users.length;
    if (statPendingOrders) statPendingOrders.textContent = pendingOrders;
    if (statAwaitingPayment) statAwaitingPayment.textContent = awaitingPayment;
    
    const outForDelivery = orders.filter(o => o.orderStatus === 'shipped').length;
    if (statOutForDelivery) statOutForDelivery.textContent = outForDelivery;
    
    // Update analytics
    const totalRevenue = orders.filter(o => o.paymentStatus === 'confirmed' || o.orderStatus === 'delivered')
        .reduce((sum, o) => sum + o.total, 0);
    const totalOrdersCount = orders.length;
    const avgOrderValue = totalOrdersCount > 0 ? totalRevenue / totalOrdersCount : 0;
    
    const totalRevenueElem = document.getElementById('totalRevenue');
    const totalOrdersCountElem = document.getElementById('totalOrdersCount');
    const avgOrderValueElem = document.getElementById('avgOrderValue');
    
    if (totalRevenueElem) totalRevenueElem.textContent = `$${totalRevenue.toFixed(2)}`;
    if (totalOrdersCountElem) totalOrdersCountElem.textContent = totalOrdersCount;
    if (avgOrderValueElem) avgOrderValueElem.textContent = `$${avgOrderValue.toFixed(2)}`;
}

// Render orders table
function renderOrdersTable(filter = 'all', search = '') {
    let orders = getAllOrders();
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) return;
    
    // Apply filters
    if (filter !== 'all') {
        orders = orders.filter(o => o.orderStatus === filter || o.paymentStatus === filter);
    }
    
    if (search) {
        orders = orders.filter(o => 
            o.orderId.toLowerCase().includes(search.toLowerCase()) ||
            o.customerName.toLowerCase().includes(search.toLowerCase()) ||
            o.customerEmail.toLowerCase().includes(search.toLowerCase())
        );
    }
    
    if (orders.length === 0) {
        tbody.innerHTML = '<tr class="empty-row"><td colspan="9">No orders found</td></tr>';
        return;
    }
    
    tbody.innerHTML = orders.map(order => `
        <tr data-order-id="${order.orderId}">
            <td><strong>${order.orderId}</strong></td>
            <td>${order.customerName}</td>
            <td>${order.customerEmail}</td>
            <td>${order.address.substring(0, 30)}...</td>
            <td>${order.items.reduce((sum, i) => sum + i.quantity, 0)} items</td>
            <td>$${order.total.toFixed(2)}</td>
            <td>
                <span class="status-badge ${order.paymentStatus === 'confirmed' ? 'confirmed' : 'pending'}">
                    ${order.paymentStatus === 'confirmed' ? '✅ Confirmed' : '⏳ Pending'}
                </span>
            </td>
            <td>
                <span class="status-badge ${order.orderStatus}">
                    ${getOrderStatusText(order.orderStatus)}
                </span>
            </td>
            <td>
                <button class="action-btn view-order" data-id="${order.orderId}">👁️ View</button>
                ${order.paymentStatus === 'pending' ? 
                    `<button class="action-btn confirm-payment" data-id="${order.orderId}">💰 Confirm Payment</button>` : ''}
                <button class="action-btn update-status" data-id="${order.orderId}">📦 Update</button>
            </td>
        </tr>
    `).join('');
    
    // Attach event listeners to buttons
    document.querySelectorAll('.confirm-payment').forEach(btn => {
        btn.addEventListener('click', () => confirmPayment(btn.dataset.id));
    });
    document.querySelectorAll('.update-status').forEach(btn => {
        btn.addEventListener('click', () => openUpdateStatusModal(btn.dataset.id));
    });
    document.querySelectorAll('.view-order').forEach(btn => {
        btn.addEventListener('click', () => viewOrderDetails(btn.dataset.id));
    });
}

function getOrderStatusText(status) {
    const statusMap = {
        'pending': '⏳ Pending',
        'confirmed': '✅ Confirmed',
        'processing': '⚙️ Processing Your Order',
        'shipped': '🚚 We have shipped your order',
        'delivered': '📦 Delivered to your doorstep'
    };
    return statusMap[status] || status;
}

// Render users table
function renderUsersTable(search = '', sort = 'recent') {
    let users = getAllUsers();
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    
    if (search) {
        users = users.filter(u => 
            u.fullname.toLowerCase().includes(search.toLowerCase()) ||
            u.email.toLowerCase().includes(search.toLowerCase())
        );
    }
    
    if (sort === 'recent') {
        users.sort((a, b) => new Date(b.joinDate) - new Date(a.joinDate));
    } else if (sort === 'oldest') {
        users.sort((a, b) => new Date(a.joinDate) - new Date(b.joinDate));
    } else if (sort === 'orders') {
        users.sort((a, b) => b.totalOrders - a.totalOrders);
    }
    
    if (users.length === 0) {
        tbody.innerHTML = '<tr class="empty-row"><td colspan="9">No users found</td></tr>';
        return;
    }
    
    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.id}</td>
            <td>${user.fullname}</td>
            <td>${user.email}</td>
            <td>${user.phone}</td>
            <td>${user.address.substring(0, 25)}...</td>
            <td>${user.totalOrders}</td>
            <td>$${user.totalSpent.toFixed(2)}</td>
            <td>${user.joinDate}</td>
            <td>
                <button class="action-btn view-user" data-email="${user.email}">👁️ View</button>
                <button class="action-btn notify-user" data-email="${user.email}">📧 Notify</button>
            </td>
        </tr>
    `).join('');
    
    document.querySelectorAll('.view-user').forEach(btn => {
        btn.addEventListener('click', () => viewUserDetails(btn.dataset.email));
    });
    document.querySelectorAll('.notify-user').forEach(btn => {
        btn.addEventListener('click', () => openNotifyModal(btn.dataset.email));
    });
}

// Render pending payments
function renderPendingPayments() {
    const orders = getAllOrders();
    const pendingPayments = orders.filter(o => o.paymentStatus === 'pending');
    const container = document.getElementById('pendingPaymentsList');
    if (!container) return;
    
    if (pendingPayments.length === 0) {
        container.innerHTML = '<p>✅ No pending payments. All caught up!</p>';
        return;
    }
    
    container.innerHTML = pendingPayments.map(order => `
        <div class="payment-card" data-order-id="${order.orderId}">
            <div class="payment-info">
                <strong>Order #${order.orderId}</strong>
                <span>Customer: ${order.customerName}</span>
                <span>Amount: $${order.total.toFixed(2)}</span>
                <span>Bank: OPay Digital Bank</span>
                <span>Account: 9045171759 (Idris Oyekunle Kazeem)</span>
                <span>Date: ${new Date(order.date).toLocaleString()}</span>
            </div>
            <div class="payment-actions">
                <button class="confirm-payment-btn" data-order="${order.orderId}">✅ Confirm Payment</button>
                <button class="reject-payment-btn" data-order="${order.orderId}">❌ Reject</button>
            </div>
        </div>
    `).join('');
    
    document.querySelectorAll('.confirm-payment-btn').forEach(btn => {
        btn.addEventListener('click', () => confirmPayment(btn.dataset.order));
    });
    document.querySelectorAll('.reject-payment-btn').forEach(btn => {
        btn.addEventListener('click', () => rejectPayment(btn.dataset.order));
    });
}

// ======================== VIEW PAYMENT SCREENSHOT ========================
function viewPaymentScreenshot(orderId) {
  const orders = getAllOrders();
  const order = orders.find(o => o.orderId === orderId);
  
  if (order && order.screenshot) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-content" style="max-width: 600px;">
        <div class="modal-header">
          <h3>Payment Screenshot - ${orderId}</h3>
          <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body" style="text-align: center;">
          <img src="${order.screenshot}" alt="Payment Screenshot" style="max-width: 100%; border-radius: 12px;">
          <p style="margin-top: 16px;"><strong>Customer:</strong> ${order.customerName}</p>
          <p><strong>Amount:</strong> $${order.total.toFixed(2)}</p>
          <p><strong>Date:</strong> ${new Date(order.date).toLocaleString()}</p>
        </div>
        <div class="modal-footer">
          <button class="modal-close-btn">Close</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    const closeModal = () => modal.remove();
    modal.querySelectorAll('.modal-close, .modal-close-btn').forEach(btn => {
      btn.addEventListener('click', closeModal);
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  } else {
    showNotification('No screenshot available for this order.', 'info');
  }
}

// Update the pending payments render to include view screenshot button
function renderPendingPayments() {
  const orders = getAllOrders();
  const pendingPayments = orders.filter(o => o.paymentStatus === 'pending');
  const container = document.getElementById('pendingPaymentsList');
  if (!container) return;
  
  if (pendingPayments.length === 0) {
    container.innerHTML = '<p>✅ No pending payments. All caught up!</p>';
    return;
  }
  
  container.innerHTML = pendingPayments.map(order => `
    <div class="payment-card" data-order-id="${order.orderId}">
      <div class="payment-info">
        <strong>Order #${order.orderId}</strong>
        <span>Customer: ${order.customerName}</span>
        <span>Email: ${order.customerEmail}</span>
        <span>Amount: $${order.total.toFixed(2)}</span>
        <span>Bank: OPay Digital Bank</span>
        <span>Account: 9045171759 (Idris Oyekunle Kazeem)</span>
        <span>Date: ${new Date(order.date).toLocaleString()}</span>
        ${order.screenshot ? '<span class="screenshot-tag">📸 Screenshot uploaded</span>' : '<span class="no-screenshot">⚠️ No screenshot</span>'}
      </div>
      <div class="payment-actions">
        ${order.screenshot ? `<button class="view-screenshot-btn" data-order="${order.orderId}">📸 View Screenshot</button>` : ''}
        <button class="confirm-payment-btn" data-order="${order.orderId}">✅ Confirm Payment</button>
        <button class="reject-payment-btn" data-order="${order.orderId}">❌ Reject</button>
      </div>
    </div>
  `).join('');
  
  document.querySelectorAll('.confirm-payment-btn').forEach(btn => {
    btn.addEventListener('click', () => confirmPayment(btn.dataset.order));
  });
  document.querySelectorAll('.reject-payment-btn').forEach(btn => {
    btn.addEventListener('click', () => rejectPayment(btn.dataset.order));
  });
  document.querySelectorAll('.view-screenshot-btn').forEach(btn => {
    btn.addEventListener('click', () => viewPaymentScreenshot(btn.dataset.order));
  });
}

// ======================== PAYMENT CONFIRMATION ========================
function confirmPayment(orderId) {
    const orders = getAllOrders();
    const orderIndex = orders.findIndex(o => o.orderId === orderId);
    
    if (orderIndex !== -1) {
        orders[orderIndex].paymentStatus = 'confirmed';
        orders[orderIndex].orderStatus = 'confirmed';
        
        // Add notification to user
        const notification = {
            orderId: orderId,
            type: 'payment_confirmed',
            message: `✅ Your payment for order #${orderId} has been confirmed! Your items are now being processed.`,
            timestamp: new Date().toISOString(),
            read: false
        };
        
        if (!orders[orderIndex].notifications) orders[orderIndex].notifications = [];
        orders[orderIndex].notifications.push(notification);
        
        saveOrders(orders);
        
        // Update user stats
        updateUserOrderStats(orders[orderIndex].customerEmail, orders[orderIndex].total);
        
        showNotification(`✅ Payment confirmed for order ${orderId}. User can now access dashboard.`, 'success');
        
        // Send email notification (simulated)
        sendUserNotification(orders[orderIndex].customerEmail, notification.message);
        
        // Refresh UI
        renderOrdersTable();
        renderPendingPayments();
        updateDashboardStats();
        addActivityLog(`Confirmed payment for order ${orderId}`);
    }
}

function rejectPayment(orderId) {
    if (confirm(`Are you sure you want to reject payment for order ${orderId}?`)) {
        showNotification(`❌ Payment rejected for order ${orderId}. User will be notified.`, 'error');
        addActivityLog(`Rejected payment for order ${orderId}`);
    }
}

function updateUserOrderStats(userEmail, orderTotal) {
    const users = getAllUsers();
    const userIndex = users.findIndex(u => u.email === userEmail);
    
    if (userIndex !== -1) {
        users[userIndex].totalOrders += 1;
        users[userIndex].totalSpent += orderTotal;
        saveUsers(users);
    }
}

// ======================== ORDER STATUS UPDATES ========================
function openUpdateStatusModal(orderId) {
    const orders = getAllOrders();
    const order = orders.find(o => o.orderId === orderId);
    
    if (!order) return;
    
    const modalHtml = `
        <div class="modal-overlay" id="statusModal">
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Update Order Status - ${orderId}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <p><strong>Customer:</strong> ${order.customerName}</p>
                    <p><strong>Address:</strong> ${order.address}</p>
                    <div class="form-group">
                        <label>Order Status:</label>
                        <select id="newOrderStatus">
                            <option value="pending" ${order.orderStatus === 'pending' ? 'selected' : ''}>Pending</option>
                            <option value="confirmed" ${order.orderStatus === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                            <option value="processing" ${order.orderStatus === 'processing' ? 'selected' : ''}>Processing</option>
                            <option value="shipped" ${order.orderStatus === 'shipped' ? 'selected' : ''}>On The Way</option>
                            <option value="delivered" ${order.orderStatus === 'delivered' ? 'selected' : ''}>Delivered</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Optional Message to User:</label>
                        <textarea id="statusMessage" rows="3" placeholder="Add a custom message for the user..."></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="modal-cancel">Cancel</button>
                    <button class="modal-confirm" data-id="${orderId}">Update Status</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modal = document.getElementById('statusModal');
    const closeModal = () => modal.remove();
    
    modal.querySelector('.modal-close')?.addEventListener('click', closeModal);
    modal.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    
    modal.querySelector('.modal-confirm')?.addEventListener('click', () => {
        const newStatus = document.getElementById('newOrderStatus').value;
        const customMessage = document.getElementById('statusMessage').value;
        updateOrderStatus(orderId, newStatus, customMessage);
        closeModal();
    });
}

function updateOrderStatus(orderId, newStatus, customMessage = '') {
    const orders = getAllOrders();
    const orderIndex = orders.findIndex(o => o.orderId === orderId);
    
    if (orderIndex !== -1) {
        const oldStatus = orders[orderIndex].orderStatus;
        orders[orderIndex].orderStatus = newStatus;
        
        let notificationMessage = '';
        
        switch(newStatus) {
            case 'confirmed':
                notificationMessage = customMessage || `✅ Order #${orderId} has been confirmed! We are preparing your items for shipment.`;
                break;
            case 'shipped':
                notificationMessage = customMessage || `🚚 Great news! Order #${orderId} is on the way to your address. You should receive it within 24 hours.`;
                break;
            case 'delivered':
                notificationMessage = customMessage || `📦 Order #${orderId} has arrived at your provided address! Thank you for shopping with NatWears. We look forward to your next order!`;
                break;
            case 'processing':
                notificationMessage = customMessage || `⚙️ Order #${orderId} is now being processed. We'll notify you once it ships.`;
                break;
            default:
                notificationMessage = customMessage || `Order #${orderId} status updated to: ${newStatus}`;
        }
        
        // Add notification
        if (!orders[orderIndex].notifications) orders[orderIndex].notifications = [];
        orders[orderIndex].notifications.push({
            orderId: orderId,
            type: 'status_update',
            message: notificationMessage,
            timestamp: new Date().toISOString(),
            read: false
        });
        
        saveOrders(orders);
        
        // Send notification to user
        sendUserNotification(orders[orderIndex].customerEmail, notificationMessage);
        
        showNotification(`✅ Order ${orderId} status updated to ${newStatus}`, 'success');
        addActivityLog(`Updated order ${orderId} from ${oldStatus} to ${newStatus}`);
        
        // Refresh UI
        renderOrdersTable();
        updateDashboardStats();
    }
}

// ======================== SEND NOTIFICATIONS ========================
function sendUserNotification(userEmail, message) {
    // Store notification in global notifications store
    const notifications = JSON.parse(localStorage.getItem('natwearsNotifications') || '[]');
    notifications.push({
        userEmail: userEmail,
        message: message,
        timestamp: new Date().toISOString(),
        read: false
    });
    localStorage.setItem('natwearsNotifications', JSON.stringify(notifications));
    
    console.log(`📧 Notification sent to ${userEmail}: ${message}`);
}

function initNotificationSending() {
    // Send notification buttons
    document.querySelectorAll('.send-notif-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const type = btn.dataset.type;
            const selectedUser = document.getElementById('notifyUserSelect')?.value || 'all';
            sendBulkNotification(type, selectedUser);
        });
    });
    
    // Custom notification
    const sendCustomBtn = document.getElementById('sendCustomNotification');
    if (sendCustomBtn) {
        sendCustomBtn.addEventListener('click', () => {
            const subject = document.getElementById('notifySubject')?.value;
            const message = document.getElementById('notifyMessage')?.value;
            const userSelect = document.getElementById('notifyUserSelect')?.value;
            
            if (!message) {
                showNotification('Please enter a message', 'error');
                return;
            }
            
            sendBulkNotification('custom', userSelect, message, subject);
            
            // Clear form
            if (document.getElementById('notifySubject')) document.getElementById('notifySubject').value = '';
            if (document.getElementById('notifyMessage')) document.getElementById('notifyMessage').value = '';
        });
    }
}

function sendBulkNotification(type, userGroup, customMessage = '', subject = '') {
    const users = getAllUsers();
    let targetUsers = [];
    
    if (userGroup === 'all') {
        targetUsers = users;
    } else if (userGroup === 'pending') {
        const orders = getAllOrders();
        const pendingUserEmails = orders.filter(o => o.orderStatus === 'pending').map(o => o.customerEmail);
        targetUsers = users.filter(u => pendingUserEmails.includes(u.email));
    } else if (userGroup === 'delivered') {
        const orders = getAllOrders();
        const deliveredUserEmails = orders.filter(o => o.orderStatus === 'delivered').map(o => o.customerEmail);
        targetUsers = users.filter(u => deliveredUserEmails.includes(u.email));
    }
    
    let message = '';
    
    switch(type) {
        case 'approved':
            message = customMessage || `✅ Your order has been APPROVED! We're now processing your items for shipment. Thank you for shopping with NatWears!`;
            break;
        case 'ontheway':
            message = customMessage || `🚚 Your order is ON THE WAY to your provided address! Expected delivery within 24 hours. Track your package for updates.`;
            break;
        case 'delivered':
            message = customMessage || `📦 Your items have ARRIVED at your address! Thank you for your patronage. We look forward to serving you with more amazing designs!`;
            break;
        case 'thankyou':
            message = customMessage || `🙏 Thank you for your patronage! We truly appreciate your business and look forward to more orders from you. Stay stylish with NatWears! 🎉`;
            break;
        default:
            message = customMessage;
    }
    
    targetUsers.forEach(user => {
        sendUserNotification(user.email, message);
    });
    
    showNotification(`✅ Notification sent to ${targetUsers.length} user(s)`, 'success');
    addActivityLog(`Sent ${type} notification to ${targetUsers.length} users`);
}

// ======================== DELIVERY UPDATES ========================
function initDeliveryUpdates() {
    const updateBtn = document.getElementById('updateDeliveryStatus');
    if (updateBtn) {
        updateBtn.addEventListener('click', () => {
            const orderSelect = document.getElementById('deliveryOrderSelect');
            const statusSelect = document.getElementById('deliveryStatusSelect');
            const deliveryNote = document.getElementById('deliveryNote');
            
            const orderId = orderSelect?.value;
            const newStatus = statusSelect?.value;
            const note = deliveryNote?.value;
            
            if (!orderId) {
                showNotification('Please select an order', 'error');
                return;
            }
            
            updateOrderStatus(orderId, newStatus, note);
        });
    }
    
    // Populate delivery order select
    populateDeliveryOrderSelect();
}

function populateDeliveryOrderSelect() {
    const select = document.getElementById('deliveryOrderSelect');
    if (!select) return;
    
    const orders = getAllOrders();
    const activeOrders = orders.filter(o => o.orderStatus !== 'delivered');
    
    select.innerHTML = '<option value="">Select an order</option>' +
        activeOrders.map(order => `<option value="${order.orderId}">${order.orderId} - ${order.customerName}</option>`).join('');
}

// ======================== ACTIVITY LOG ========================
function addActivityLog(action) {
    const activityList = document.getElementById('activityList');
    if (!activityList) return;
    
    const activityItem = document.createElement('div');
    activityItem.className = 'activity-item';
    activityItem.innerHTML = `
        <span>🕐 ${new Date().toLocaleTimeString()}</span>
        <span>${action}</span>
    `;
    
    activityList.insertBefore(activityItem, activityList.firstChild);
    
    // Keep only last 10 activities
    while (activityList.children.length > 10) {
        activityList.removeChild(activityList.lastChild);
    }
}

// ======================== MODAL FUNCTIONS ========================
function viewOrderDetails(orderId) {
    const orders = getAllOrders();
    const order = orders.find(o => o.orderId === orderId);
    
    if (!order) return;
    
    const modalHtml = `
        <div class="modal-overlay" id="detailsModal">
            <div class="modal-content" style="max-width: 600px;">
                <div class="modal-header">
                    <h3>Order Details - ${orderId}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="details-section">
                        <h4>Customer Information</h4>
                        <p><strong>Name:</strong> ${order.customerName}</p>
                        <p><strong>Email:</strong> ${order.customerEmail}</p>
                        <p><strong>Address:</strong> ${order.address}</p>
                        <p><strong>City:</strong> ${order.city}</p>
                        <p><strong>Postal Code:</strong> ${order.postalCode}</p>
                    </div>
                    <div class="details-section">
                        <h4>Order Items</h4>
                        ${order.items.map(item => `
                            <p>${item.name} x ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}</p>
                        `).join('')}
                        <p><strong>Total: $${order.total.toFixed(2)}</strong></p>
                    </div>
                    <div class="details-section">
                        <h4>Payment Information</h4>
                        <p><strong>Method:</strong> ${order.paymentMethod}</p>
                        <p><strong>Bank Account:</strong> ${order.bankAccount}</p>
                        <p><strong>Status:</strong> ${order.paymentStatus}</p>
                    </div>
                    <div class="details-section">
                        <h4>Order Status</h4>
                        <p><strong>Current Status:</strong> ${order.orderStatus}</p>
                        <p><strong>Date Placed:</strong> ${new Date(order.date).toLocaleString()}</p>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="modal-close-btn">Close</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modal = document.getElementById('detailsModal');
    const closeModal = () => modal.remove();
    
    modal.querySelectorAll('.modal-close, .modal-close-btn').forEach(btn => {
        btn.addEventListener('click', closeModal);
    });
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
}

function viewUserDetails(userEmail) {
    const users = getAllUsers();
    const user = users.find(u => u.email === userEmail);
    const orders = getAllOrders();
    const userOrders = orders.filter(o => o.customerEmail === userEmail);
    
    if (!user) return;
    
    const modalHtml = `
        <div class="modal-overlay" id="detailsModal">
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h3>User Details - ${user.fullname}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <p><strong>User ID:</strong> ${user.id}</p>
                    <p><strong>Full Name:</strong> ${user.fullname}</p>
                    <p><strong>Email:</strong> ${user.email}</p>
                    <p><strong>Phone:</strong> ${user.phone}</p>
                    <p><strong>Address:</strong> ${user.address}</p>
                    <p><strong>Total Orders:</strong> ${user.totalOrders}</p>
                    <p><strong>Total Spent:</strong> $${user.totalSpent.toFixed(2)}</p>
                    <p><strong>Join Date:</strong> ${user.joinDate}</p>
                    <h4>Order History:</h4>
                    ${userOrders.map(o => `<p>${o.orderId} - $${o.total.toFixed(2)} - ${o.orderStatus}</p>`).join('')}
                </div>
                <div class="modal-footer">
                    <button class="modal-close-btn">Close</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modal = document.getElementById('detailsModal');
    const closeModal = () => modal.remove();
    
    modal.querySelectorAll('.modal-close, .modal-close-btn').forEach(btn => {
        btn.addEventListener('click', closeModal);
    });
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
}

function openNotifyModal(userEmail) {
    const modalHtml = `
        <div class="modal-overlay" id="notifyModal">
            <div class="modal-content" style="max-width: 450px;">
                <div class="modal-header">
                    <h3>Send Notification to User</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label>Message:</label>
                        <textarea id="userNotificationMessage" rows="4" placeholder="Type your message here..."></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="modal-cancel">Cancel</button>
                    <button class="modal-send" data-email="${userEmail}">Send</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    const modal = document.getElementById('notifyModal');
    const closeModal = () => modal.remove();
    
    modal.querySelector('.modal-close')?.addEventListener('click', closeModal);
    modal.querySelector('.modal-cancel')?.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    
    modal.querySelector('.modal-send')?.addEventListener('click', () => {
        const message = document.getElementById('userNotificationMessage')?.value;
        if (message) {
            sendUserNotification(userEmail, message);
            showNotification('Notification sent successfully!', 'success');
            closeModal();
        } else {
            showNotification('Please enter a message', 'error');
        }
    });
}

// ======================== NOTIFICATION SYSTEM ========================
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `admin-notification ${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button class="notification-close">&times;</button>
    `;
    
    document.body.appendChild(notification);
    
    // Add styles if not exists
    if (!document.querySelector('#notificationStyles')) {
        const styles = document.createElement('style');
        styles.id = 'notificationStyles';
        styles.textContent = `
            .admin-notification {
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: #1E2A5E;
                color: white;
                padding: 12px 20px;
                border-radius: 12px;
                display: flex;
                align-items: center;
                gap: 12px;
                z-index: 10000;
                animation: slideInRight 0.3s ease;
                box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            }
            .admin-notification.success { background: #2E7D32; }
            .admin-notification.error { background: #C44545; }
            .admin-notification.info { background: #1E2A5E; }
            .notification-close {
                background: none;
                border: none;
                color: white;
                font-size: 18px;
                cursor: pointer;
            }
            @keyframes slideInRight {
                from { opacity: 0; transform: translateX(100%); }
                to { opacity: 1; transform: translateX(0); }
            }
        `;
        document.head.appendChild(styles);
    }
    
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn?.addEventListener('click', () => notification.remove());
    
    setTimeout(() => notification.remove(), 5000);
}

// ======================== SIDEBAR NAVIGATION ========================
function initSidebarNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = ['overview', 'orders', 'users', 'payments', 'notifications', 'delivery', 'analytics', 'settings'];
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            
            // Update active class
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Show selected section
            sections.forEach(sec => {
                const sectionElem = document.getElementById(`${sec}-section`);
                if (sectionElem) {
                    sectionElem.classList.remove('active');
                }
            });
            
            const activeSection = document.getElementById(`${section}-section`);
            if (activeSection) {
                activeSection.classList.add('active');
            }
            
            // Refresh data when switching to certain sections
            if (section === 'orders') renderOrdersTable();
            if (section === 'users') renderUsersTable();
            if (section === 'payments') renderPendingPayments();
            if (section === 'delivery') populateDeliveryOrderSelect();
        });
    });
}

// ======================== EXPORT DATA ========================
function initExport() {
    const exportBtn = document.getElementById('exportUsersBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            const users = getAllUsers();
            const dataStr = JSON.stringify(users, null, 2);
            const blob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `natwears_users_${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            showNotification('Users data exported successfully!', 'success');
        });
    }
}

// ======================== INITIALIZE EVENT LISTENERS ========================
function initEventListeners() {
    // Order filter
    const orderFilter = document.getElementById('orderStatusFilter');
    if (orderFilter) {
        orderFilter.addEventListener('change', () => {
            const search = document.getElementById('orderSearch')?.value || '';
            renderOrdersTable(orderFilter.value, search);
        });
    }
    
    // Order search
    const orderSearch = document.getElementById('orderSearch');
    if (orderSearch) {
        orderSearch.addEventListener('input', () => {
            const filter = document.getElementById('orderStatusFilter')?.value || 'all';
            renderOrdersTable(filter, orderSearch.value);
        });
    }
    
    // User search
    const userSearch = document.getElementById('userSearch');
    if (userSearch) {
        userSearch.addEventListener('input', () => {
            const sort = document.getElementById('userSort')?.value || 'recent';
            renderUsersTable(userSearch.value, sort);
        });
    }
    
    // User sort
    const userSort = document.getElementById('userSort');
    if (userSort) {
        userSort.addEventListener('change', () => {
            const search = document.getElementById('userSearch')?.value || '';
            renderUsersTable(search, userSort.value);
        });
    }
    
    // Quick action buttons
    document.querySelectorAll('.quick-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            if (action === 'verify-payments') {
                document.querySelector('[data-section="payments"]')?.click();
            } else if (action === 'confirm-orders') {
                document.querySelector('[data-section="orders"]')?.click();
            } else if (action === 'send-updates') {
                document.querySelector('[data-section="notifications"]')?.click();
            } else if (action === 'view-users') {
                document.querySelector('[data-section="users"]')?.click();
            }
        });
    });
}

// ======================== TEMPLATE MANAGEMENT ========================
function initTemplateManagement() {
    const saveTemplatesBtn = document.getElementById('saveTemplatesBtn');
    if (saveTemplatesBtn) {
        saveTemplatesBtn.addEventListener('click', () => {
            const templates = {
                approved: document.getElementById('approvedTemplate')?.value || '',
                ontheway: document.getElementById('onthewayTemplate')?.value || '',
                delivered: document.getElementById('deliveredTemplate')?.value || '',
                thankyou: document.getElementById('thankyouTemplate')?.value || ''
            };
            localStorage.setItem('natwearsNotificationTemplates', JSON.stringify(templates));
            showNotification('Templates saved successfully!', 'success');
        });
    }
    
    // Load saved templates
    const savedTemplates = localStorage.getItem('natwearsNotificationTemplates');
    if (savedTemplates) {
        const templates = JSON.parse(savedTemplates);
        if (document.getElementById('approvedTemplate')) document.getElementById('approvedTemplate').value = templates.approved || '';
        if (document.getElementById('onthewayTemplate')) document.getElementById('onthewayTemplate').value = templates.ontheway || '';
        if (document.getElementById('deliveredTemplate')) document.getElementById('deliveredTemplate').value = templates.delivered || '';
        if (document.getElementById('thankyouTemplate')) document.getElementById('thankyouTemplate').value = templates.thankyou || '';
    }
}

// ======================== PASSWORD CHANGE ========================
function initPasswordChange() {
    const changeBtn = document.getElementById('changePasswordBtn');
    if (changeBtn) {
        changeBtn.addEventListener('click', () => {
            const newPassword = document.getElementById('newPassword')?.value;
            const confirmPassword = document.getElementById('confirmPassword')?.value;
            
            if (!newPassword || !confirmPassword) {
                showNotification('Please fill in both password fields', 'error');
                return;
            }
            
            if (newPassword !== confirmPassword) {
                showNotification('Passwords do not match', 'error');
                return;
            }
            
            if (newPassword.length < 6) {
                showNotification('Password must be at least 6 characters', 'error');
                return;
            }
            
            // In a real system, this would update the backend
            // For demo, we'll just show success
            showNotification('Password updated successfully! (Demo - actual change would require backend)', 'success');
            
            document.getElementById('newPassword').value = '';
            document.getElementById('confirmPassword').value = '';
        });
    }
}

// ======================== INITIALIZE DASHBOARD ========================
document.addEventListener('DOMContentLoaded', () => {
    checkAdminAuth();
    initializeDataStores();
    updateDashboardStats();
    renderOrdersTable();
    renderUsersTable();
    renderPendingPayments();
    initSidebarNavigation();
    initEventListeners();
    initNotificationSending();
    initDeliveryUpdates();
    initExport();
    initTemplateManagement();
    initPasswordChange();
    initAdminLogout();
    
    // Add demo activity
    addActivityLog('Admin dashboard loaded');
});

// Initialize login page separately
if (window.location.pathname.includes('admin-login.html')) {
    document.addEventListener('DOMContentLoaded', initAdminLogin);
}

// ======================== EXPORT GLOBAL FUNCTIONS ========================
window.NatWearsAdmin = {
    confirmPayment,
    updateOrderStatus,
    sendUserNotification,
    getAllUsers,
    getAllOrders,
    refreshData: () => {
        updateDashboardStats();
        renderOrdersTable();
        renderUsersTable();
        renderPendingPayments();
        showNotification('Dashboard refreshed!', 'success');
    }
};