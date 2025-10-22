// Thêm 'stock' (tồn kho) vào sản phẩm mặc định
const DEFAULT_PRODUCTS = [
    { id: 1, name: "GeForce RTX 5080", price: 32990000, image: "card2.webp", description: "Card màn hình MSI GeForce RTX 5080 16G VENTUS 3X OC White", rating: 5, stock: 50 },
    { id: 2, name: "RTX 4090", price: 32990000, image: "4090.jpeg", description: "Card đồ họa mạnh mẽ cho game thủ.", rating: 5, stock: 40 },
    { id: 3, name: "RTX 4080Super", price: 29800000, image: "4080super.jpeg", description: "Card đồ họa hiệu suất cao.", rating: 4.7, stock: 60 },
    { id: 4, name: "RTX RTX 3050", price: 4690000, image: "card4.webp", description: "Card màn hình ASUS RTX 3050 OC Edition 6GB GDDR6", rating: 4.9, stock: 150 },
    { id: 5, name: "RTX 4080ti", price: 31000000, image: "4080ti.png", description: "Card đồ họa cho các tác vụ nặng.", rating: 4.8, stock: 30 },
];

const USERS_API_URL = 'http://localhost:3000/users';
// (MỚI) API cho Đơn hàng
const ORDERS_API_URL = 'http://localhost:3000/orders'; 

let currentProducts = [];
let currentUsers = [];
let currentOrders = []; // (MỚI) State cho Đơn hàng

document.addEventListener('DOMContentLoaded', () => {
    // 1. Khởi tạo sản phẩm (từ localStorage)
    initializeProducts();
    loadProducts();

    // 2. Tải người dùng (từ API)
    loadUsers();

    // 3. (MỚI) Tải đơn hàng (từ API)
    loadOrders();

    // 4. Gán sự kiện
    setupTabs();
    document.getElementById('add-product-form').addEventListener('submit', addProduct);
    document.getElementById('add-user-form').addEventListener('submit', addUser);
    document.getElementById('edit-form').addEventListener('submit', handleEditSubmit);
    document.getElementById('logout-admin').addEventListener('click', () => {
        alert('Đăng xuất admin thành công!');
        window.location.href = 'index.html';
    });
    document.body.addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-delete')) handleDeleteClick(e.target);
        if (e.target.classList.contains('btn-edit')) handleEditClick(e.target);
    });
    document.querySelector('.close-modal').addEventListener('click', closeModal);

    // (MỚI) Gán sự kiện cho việc thay đổi status đơn hàng
    // Dùng event delegation vì select được tạo động
    document.getElementById('admin-order-list').addEventListener('change', (e) => {
        if (e.target.classList.contains('order-status-select')) {
            handleOrderStatusChange(e.target);
        }
    });
});

// ===== HÀM GỌI API (CHUNG) =====
async function apiRequest(url, method = 'GET', body = null) {
    try {
        const options = {
            method,
            headers: { 'Content-Type': 'application/json' },
        };
        if (body) {
            options.body = JSON.stringify(body);
        }
        const response = await fetch(url, options);
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || `Lỗi ${response.status}`);
        }
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") !== -1) {
            return response.json();
        } else {
            return true; // Cho các request DELETE thành công
        }
    } catch (error) {
        console.error(`Lỗi API (${method} ${url}):`, error);
        alert(`Đã xảy ra lỗi API: ${error.message}.`);
        throw error;
    }
}

// ===== KHỞI TẠO SẢN PHẨM (ĐÃ CẬP NHẬT KIỂM TRA 'STOCK') =====
function initializeProducts() {
    let needsInitialization = false;
    const productsRaw = localStorage.getItem('products');
    
    if (!productsRaw) {
        needsInitialization = true;
        console.log('Chưa có "products" trong localStorage, tiến hành khởi tạo...');
    } else {
        try {
            const products = JSON.parse(productsRaw);
            // Kiểm tra xem có sản phẩm nào HOẶC sản phẩm đầu tiên không có 'stock'
            if (products.length > 0 && products[0].stock === undefined) {
                needsInitialization = true;
                console.log('Phát hiện dữ liệu sản phẩm cũ (thiếu stock). Tiến hành ghi đè...');
            } else if (products.length === 0) {
                needsInitialization = true;
                console.log('localStorage "products" là mảng rỗng. Tiến hành khởi tạo...');
            }
        } catch (e) {
            needsInitialization = true;
            console.log('Dữ liệu sản phẩm bị hỏng (lỗi JSON). Tiến hành ghi đè...');
        }
    }

    if (needsInitialization) {
        console.log('Khởi tạo/Ghi đè sản phẩm bằng dữ liệu mặc định (DEFAULT_PRODUCTS)...');
        saveProducts(DEFAULT_PRODUCTS);
    } else {
        console.log('Dữ liệu sản phẩm (có stock) đã tồn tại. Bỏ qua khởi tạo.');
    }
}


// ===== CÁC HÀM TRUY XUẤT LOCALSTORAGE (SẢN PHẨM) =====
function getProducts() {
    return JSON.parse(localStorage.getItem('products')) || [];
}
function saveProducts(products) {
    localStorage.setItem('products', JSON.stringify(products));
    currentProducts = products; // Cập nhật trạng thái
}

// ===== QUẢN LÝ TAB =====
function setupTabs() {
    const tabButtons = document.querySelectorAll('.admin-tab-button');
    const tabContents = document.querySelectorAll('.admin-tab-content');
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tabId = button.dataset.tab;
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            button.classList.add('active');
            document.getElementById(`tab-${tabId}`).classList.add('active');

            // (MỚI) Khi chuyển qua tab thống kê, tính toán lại
            if (tabId === 'stats') {
                updateStatistics();
            }
        });
    });
}

// ========== PHẦN QUẢN LÝ SẢN PHẨM (CẬP NHẬT 'STOCK') ==========

// 1. TẢI (READ)
function loadProducts() {
    currentProducts = getProducts();
    renderAdminProducts(currentProducts);
}

// 2. HIỂN THỊ (CẬP NHẬT 'STOCK')
function renderAdminProducts(products) {
    const productList = document.getElementById('admin-product-list');
    productList.innerHTML = ""; 
    products.forEach(p => {
        if (!p) return; 
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>${p.price.toLocaleString()} VNĐ</td>
            <td><img src="${p.image}" alt="${p.name}"></td>
            <td>${p.rating} ★</td>
            <td>${p.stock}</td> <td>
                <button class="btn-edit" data-id="${p.id}" data-type="product">Sửa</button>
                <button class="btn-delete" data-id="${p.id}" data-type="product">Xóa</button>
            </td>
        `;
        productList.appendChild(row);
    });
}

// 3. THÊM (CREATE) (CẬP NHẬT 'STOCK')
function addProduct(e) {
    e.preventDefault();
    const products = getProducts();
    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    const newProduct = {
        id: newId,
        name: document.getElementById('product-name').value,
        price: parseFloat(document.getElementById('product-price').value),
        image: document.getElementById('product-image').value,
        description: document.getElementById('product-desc').value,
        rating: parseFloat(document.getElementById('product-rating').value),
        stock: parseInt(document.getElementById('product-stock').value, 10) // MỚI
    };
    
    products.push(newProduct);
    saveProducts(products);
    
    alert('Thêm sản phẩm thành công!');
    e.target.reset();
    loadProducts(); // Tải lại danh sách
}

// ========== PHẦN QUẢN LÝ NGƯỜI DÙNG (API) ==========
// (Giữ nguyên)
async function loadUsers() {
    try {
        currentUsers = await apiRequest(USERS_API_URL);
        renderAdminUsers(currentUsers);
    } catch (error) {
        // Lỗi đã được xử lý trong apiRequest
    }
}

function renderAdminUsers(users) {
    const userList = document.getElementById('admin-user-list');
    userList.innerHTML = ""; 
    users.forEach(user => {
        if (!user) return;
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td>${user.role || 'Customer'}</td>
            <td>
                <button class="btn-edit" data-id="${user.id}" data-type="user">Sửa</button>
                <button class="btn-delete" data-id="${user.id}" data-type="user">Xóa</button>
            </td>
        `;
        userList.appendChild(row);
    });
}

async function addUser(e) {
    e.preventDefault();
    const newUser = {
        username: document.getElementById('user-username').value,
        email: document.getElementById('user-email').value,
        password: document.getElementById('user-password').value,
        role: document.getElementById('user-role').value,
    };

    try {
        await apiRequest(USERS_API_URL, 'POST', newUser);
        alert('Thêm người dùng thành công!');
        e.target.reset();
        loadUsers(); 
    } catch (error) {
        alert('Thêm người dùng thất bại.');
    }
}


// ========== (MỚI) PHẦN QUẢN LÝ ĐƠN HÀNG (API) ==========

// 1. TẢI (READ)
async function loadOrders() {
    try {
        currentOrders = await apiRequest(ORDERS_API_URL); // Tải từ API
        renderAdminOrders(currentOrders);
        updateStatistics(); // Cập nhật thống kê sau khi tải đơn
    } catch (error) {
        console.error("Lỗi tải đơn hàng:", error);
    }
}

// 2. HIỂN THỊ
function renderAdminOrders(orders) {
    const orderList = document.getElementById('admin-order-list');
    orderList.innerHTML = ""; 
    orders.forEach(order => {
        if (!order) return;

        // Hiển thị chi tiết các sản phẩm trong đơn
        const itemsHtml = order.items.map(item => 
            `<li>${item.quantity} x ${item.name} (@ ${item.price.toLocaleString()} VNĐ)</li>`
        ).join('');

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${order.userId || 'Khách'}</td>
            <td>${new Date(order.date).toLocaleString('vi-VN')}</td>
            <td>${order.total.toLocaleString()} VNĐ</td>
            <td><ul style="margin:0; padding-left: 20px;">${itemsHtml}</ul></td>
            <td>
                <select class="order-status-select" data-id="${order.id}">
                    <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Chờ xử lý</option>
                    <option value="Processing" ${order.status === 'Processing' ? 'selected' : ''}>Đang xử lý</option>
                    <option value="Completed" ${order.status === 'Completed' ? 'selected' : ''}>Hoàn thành</option>
                    <option value="Cancelled" ${order.status === 'Cancelled' ? 'selected' : ''}>Đã hủy</option>
                </select>
            </td>
            <td>
                <button class="btn-delete" data-id="${order.id}" data-type="order">Xóa</button>
            </td>
        `;
        orderList.appendChild(row);
    });
}

// 3. CẬP NHẬT TRẠNG THÁI (UPDATE STATUS)
async function handleOrderStatusChange(selectElement) {
    const orderId = selectElement.dataset.id;
    const newStatus = selectElement.value;
    // Tìm đơn hàng gốc trong state để giữ lại các thông tin khác
    const order = currentOrders.find(o => o.id == orderId);
    
    if (!order) return;

    // Chỉ cập nhật trạng thái
    const updatedOrderData = { ...order, status: newStatus };

    try {
        await apiRequest(`${ORDERS_API_URL}/${orderId}`, 'PUT', updatedOrderData);
        alert(`Cập nhật trạng thái đơn hàng ${orderId} thành công!`);
        // Tải lại đơn hàng VÀ cập nhật thống kê
        // Cần tải lại cả sản phẩm vì tồn kho có thể bị ảnh hưởng (nếu logic phức tạp hơn)
        loadOrders(); 
    } catch (error) {
        alert(`Cập nhật trạng thái thất bại: ${error.message}`);
        // Đặt lại giá trị cũ nếu thất bại
        selectElement.value = order.status;
    }
}


// ========== (MỚI) PHẦN THỐNG KÊ ==========

// 1. HÀM TÍNH TOÁN VÀ CẬP NHẬT CHÍNH
function updateStatistics() {
    const orders = currentOrders;
    const products = currentProducts; 

    // --- 1. Thống kê nhanh (Doanh thu, S_lượng bán, Tổng đơn) ---
    let totalRevenue = 0;
    let totalSoldItems = 0;
    let totalOrders = 0;
    
    // Tạo một Map để đếm số lượng bán của từng SP
    // Key: product.id, Value: totalQuantitySold
    const soldCountMap = new Map();

    orders.forEach(order => {
        // Chỉ tính doanh thu và số lượng bán cho các đơn không bị hủy
        if (order.status !== 'Cancelled') {
            totalRevenue += order.total;
            totalOrders++; // Đếm là đơn hàng (không bị hủy)

            order.items.forEach(item => {
                totalSoldItems += item.quantity;
                
                // Cập nhật map đếm
                const currentSold = soldCountMap.get(item.id) || 0;
                soldCountMap.set(item.id, currentSold + item.quantity);
            });
        }
    });

    // Hiển thị thống kê nhanh
    document.getElementById('stats-total-revenue').textContent = `${totalRevenue.toLocaleString()} VNĐ`;
    document.getElementById('stats-total-sold').textContent = totalSoldItems.toLocaleString();
    document.getElementById('stats-total-orders').textContent = totalOrders.toLocaleString();

    // --- 2. Thống kê hàng tồn kho ---
    renderInventoryStats(products, soldCountMap);
}

// 2. HÀM HIỂN THỊ THỐNG KÊ HÀNG TỒN
function renderInventoryStats(products, soldCountMap) {
    const inventoryList = document.getElementById('stats-inventory-list');
    inventoryList.innerHTML = "";

    if (!products || products.length === 0) {
        inventoryList.innerHTML = '<tr><td colspan="5">Không có dữ liệu sản phẩm.</td></tr>';
        return;
    }

    products.forEach(p => {
        if (!p) return; // Bỏ qua sản phẩm lỗi

        const initialStock = p.stock || 0; // Tồn kho ban đầu từ localStorage
        const totalSold = soldCountMap.get(p.id) || 0; // Lấy số lượng đã bán từ map
        const remainingStock = initialStock - totalSold;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>${initialStock.toLocaleString()}</td>
            <td>${totalSold.toLocaleString()}</td>
            <td>${remainingStock.toLocaleString()}</td>
        `;
        
        // Cảnh báo nếu hết hàng hoặc sắp hết hàng
        if (remainingStock <= 0) {
            row.style.backgroundColor = '#fbebeb'; // Đỏ nhạt
            row.style.color = '#dc3545';
            row.style.fontWeight = 'bold';
        } else if (remainingStock < 10) {
            row.style.backgroundColor = '#fff9e6'; // Vàng nhạt
        }
        
        inventoryList.appendChild(row);
    });
}


// ========== CHỨC NĂNG CHUNG: SỬA VÀ XÓA (ĐÃ CẬP NHẬT) ==========

// 4. XÓA (DELETE) (CẬP NHẬT THÊM 'order')
async function handleDeleteClick(button) {
    const id = button.dataset.id;
    const type = button.dataset.type; // 'product', 'user', hoặc 'order'
    
    if (id === 'undefined' || !id) {
        alert('Lỗi: Không thể xóa đối tượng vì không có ID.');
        return;
    }

    let friendlyName = '';
    if (type === 'product') friendlyName = 'sản phẩm';
    else if (type === 'user') friendlyName = 'người dùng';
    else if (type === 'order') friendlyName = 'đơn hàng';

    if (!confirm(`Bạn có chắc chắn muốn xóa ${friendlyName} này (ID: ${id})?`)) {
        return;
    }

    try {
        if (type === 'product') {
            // Logic Xóa Product (localStorage)
            let products = getProducts();
            products = products.filter(p => p.id.toString() !== id);
            saveProducts(products);
            loadProducts();
            updateStatistics(); // (MỚI) Cập nhật thống kê tồn kho
        } 
        else if (type === 'user') {
            // Logic Xóa User (API)
            const url = `${USERS_API_URL}/${id}`;
            await apiRequest(url, 'DELETE');
            loadUsers(); // Tải lại từ API
        }
        else if (type === 'order') {
            // (MỚI) Logic Xóa Order (API)
            const url = `${ORDERS_API_URL}/${id}`;
            await apiRequest(url, 'DELETE');
            loadOrders(); // Tải lại từ API (sẽ tự động cập nhật thống kê)
        }
        
        alert(`Đã xóa ${friendlyName} thành công.`);
    } catch (error) {
        alert(`Xóa ${friendlyName} thất bại: ${error.message}`);
    }
}

// 5. SỬA (UPDATE) - Bước 1: Mở modal (CẬP NHẬT 'stock' CHO SẢN PHẨM)
function handleEditClick(button) {
    const id = button.dataset.id;
    const type = button.dataset.type;
    
    if (id === 'undefined' || !id) {
        alert('Lỗi: Không thể sửa đối tượng vì không có ID.');
        return;
    }

    const modalTitle = document.getElementById('edit-modal-title');
    const form = document.getElementById('edit-form');
    
    form.dataset.id = id;
    form.dataset.type = type;

    // Ẩn tất cả các trường (bao gồm cả trường 6 mới)
    for (let i = 1; i <= 6; i++) {
        const field = document.getElementById(`edit-field-${i}`);
        if(field) field.style.display = 'none';
    }

    if (type === 'product') {
        const p = currentProducts.find(prod => prod.id == id); 
        if (!p) return alert('Không tìm thấy sản phẩm!');
        
        modalTitle.textContent = `Sửa sản phẩm (ID: ${p.id})`;
        
        // Hiển thị các trường cho sản phẩm
        document.getElementById('edit-label-1').textContent = 'Tên sản phẩm';
        document.getElementById('edit-input-1').value = p.name;
        document.getElementById('edit-field-1').style.display = 'block';

        document.getElementById('edit-label-2').textContent = 'Giá (VNĐ)';
        document.getElementById('edit-input-2').value = p.price;
        document.getElementById('edit-input-2').type = 'number';
        document.getElementById('edit-field-2').style.display = 'block';

        document.getElementById('edit-label-3').textContent = 'Link hình ảnh';
        document.getElementById('edit-input-3').value = p.image;
        document.getElementById('edit-input-3').type = 'text';
        document.getElementById('edit-field-3').style.display = 'block';

        document.getElementById('edit-label-4').textContent = 'Mô tả';
        document.getElementById('edit-input-4').value = p.description;
        document.getElementById('edit-field-4').style.display = 'block';

        document.getElementById('edit-label-5').textContent = 'Đánh giá';
        document.getElementById('edit-input-5').value = p.rating;
        document.getElementById('edit-input-5').type = 'number';
        document.getElementById('edit-field-5').style.display = 'block';
        
        // (MỚI) Hiển thị trường Tồn kho
        document.getElementById('edit-label-6').textContent = 'Tồn kho';
        document.getElementById('edit-input-6').value = p.stock;
        document.getElementById('edit-field-6').style.display = 'block';

    } else if (type === 'user') {
        const user = currentUsers.find(u => u.id == id);
        if (!user) return alert('Không tìm thấy người dùng!');

        modalTitle.textContent = `Sửa người dùng (ID: ${user.id})`;

        // Hiển thị các trường cho người dùng
        document.getElementById('edit-label-1').textContent = 'Tên đăng nhập';
        document.getElementById('edit-input-1').value = user.username;
        document.getElementById('edit-field-1').style.display = 'block';

        document.getElementById('edit-label-2').textContent = 'Email';
        document.getElementById('edit-input-2').value = user.email;
        document.getElementById('edit-input-2').type = 'email';
        document.getElementById('edit-field-2').style.display = 'block';

        document.getElementById('edit-label-3').textContent = 'Vai trò (Role)';
        document.getElementById('edit-input-3').value = user.role;
        document.getElementById('edit-input-3').type = 'text';
        document.getElementById('edit-field-3').style.display = 'block';
    }

    openModal();
}

// 5. SỬA (UPDATE) - Bước 2: Submit (CẬP NHẬT 'stock' CHO SẢN PHẨM)
async function handleEditSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const id = form.dataset.id;
    const type = form.dataset.type;

    const friendlyName = (type === 'product') ? 'sản phẩm' : 'người dùng';

    try {
        if (type === 'product') {
            let products = getProducts();
            const index = products.findIndex(p => p.id == id);
            if (index === -1) throw new Error('Không tìm thấy sản phẩm');

            const updatedProduct = {
                ...products[index],
                name: document.getElementById('edit-input-1').value,
                price: parseFloat(document.getElementById('edit-input-2').value),
                image: document.getElementById('edit-input-3').value,
                description: document.getElementById('edit-input-4').value,
                rating: parseFloat(document.getElementById('edit-input-5').value),
                stock: parseInt(document.getElementById('edit-input-6').value, 10) // (MỚI)
            };
            products[index] = updatedProduct;
            saveProducts(products);
            loadProducts(); // Tải lại
            updateStatistics(); // (MỚI) Cập nhật thống kê tồn kho

        } else if (type === 'user') {
            const url = `${USERS_API_URL}/${id}`;
            const currentUserData = currentUsers.find(u => u.id == id);
            const body = {
                ...currentUserData, // Giữ lại các trường cũ như password
                username: document.getElementById('edit-input-1').value,
                email: document.getElementById('edit-input-2').value,
                role: document.getElementById('edit-input-3').value,
            };
            
            await apiRequest(url, 'PUT', body);
            loadUsers(); // Tải lại từ API
        }

        alert(`Cập nhật ${friendlyName} thành công!`);
        closeModal();
        
    } catch (error) {
        alert(`Cập nhật ${friendlyName} thất bại: ${error.message}`);
    }
}


// ========== QUẢN LÝ MODAL (Giữ nguyên) ==========
const modal = document.getElementById('edit-modal');
function openModal() {
    modal.style.display = 'block';
}
function closeModal() {
    modal.style.display = 'none';
}
window.onclick = function(event) {
    if (event.target == modal) {
        closeModal();
    }
}