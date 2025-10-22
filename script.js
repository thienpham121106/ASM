// ===== DANH SÁCH SẢN PHẨM =====
const products = [
    { name: "GeForce RTX 5080", price: 32990000, image: "card2.webp", description: "Card màn hình MSI GeForce RTX 5080 16G VENTUS 3X OC White", rating: 5 },
    { name: "RTX 4090", price: 32990000, image: "4090.jpeg", description: "Card đồ họa mạnh mẽ cho game thủ.", rating: 5 },
    { name: "RTX 4080Super", price: 29800000, image: "4080super.jpeg", description: "Card đồ họa hiệu suất cao.", rating: 4.7 },
    { name: "RTX RTX 3050", price: 4690000, image: "card4.webp", description: "Card màn hình ASUS RTX 3050 OC Edition 6GB GDDR6", rating: 4.9 },
    { name: "RTX 4080ti", price: 31000000, image: "4080ti.png", description: "Card đồ họa cho các tác vụ nặng.", rating: 4.8 },
];

// ===== THÊM SẢN PHẨM VÀO TRANG =====
function addProductToDOM(product) {
    const productList = document.getElementById('product-list');
    
    const productDiv = document.createElement('div');
    productDiv.classList.add('product');
    productDiv.innerHTML = `
        <img src="${product.image}" alt="${product.name}" class="product-image" data-name="${product.name}">
        <h2>${product.name}</h2>
        <p>Giá: ${product.price.toLocaleString()} VNĐ</p>
        <p class="rating">Đánh giá: ${product.rating} ★</p>
        <button class="add-to-cart">Thêm vào giỏ</button>
    `;
    
    productList.appendChild(productDiv);
}
products.forEach(addProductToDOM);

// ===== KHI CLICK VÀO ẢNH -> MỞ TRANG CHI TIẾT =====
document.addEventListener('click', (event) => {
    if (event.target.classList.contains('product-image')) {
        const productName = event.target.dataset.name;
        const selectedProduct = products.find(p => p.name === productName);
        localStorage.setItem('selectedProduct', JSON.stringify(selectedProduct));
        window.location.href = 'detail.html';
    }
});

// ===== HÀM THÊM VÀO GIỎ =====
function addToCart(event) {
    const button = event.target;
    const productName = button.parentElement.querySelector('h2').textContent;
    const product = products.find(p => p.name === productName);

    let users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.length === 0) {
        alert('Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng!');
        return;
    }

    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.push(product);
    localStorage.setItem('cart', JSON.stringify(cart));
    alert(`${productName} đã được thêm vào giỏ hàng!`);
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.add-to-cart').forEach(btn => btn.addEventListener('click', addToCart));
});

// ===== HÀM THAY ĐỔI BANNER =====
document.addEventListener('DOMContentLoaded', function () {

    // --- 1. LẤY CÁC THÀNH PHẦN TỪ HTML ---
    // Lấy các element cần thiết một lần duy nhất để tăng hiệu suất
    const bannerImage = document.getElementById('banner-image');
    const thumbnailsContainer = document.querySelector('.thumbnails');
    const thumbnails = document.querySelectorAll('.thumbnail');

    // Kiểm tra xem các element có tồn tại không để tránh lỗi
    if (!bannerImage || !thumbnailsContainer || thumbnails.length === 0) {
        console.error('Không tìm thấy các thành phần của banner. Vui lòng kiểm tra lại ID và class trong HTML.');
        return; // Dừng thực thi nếu không có element
    }

    let currentImageIndex = 0;
    let slideInterval; // Biến để lưu trữ bộ đếm thời gian tự động

    // --- 2. HÀM CHÍNH ĐỂ THAY ĐỔI BANNER VÀ THUMBNAIL ---
    const updateBanner = (newIndex) => {
        // Nếu chỉ số mới hợp lệ
        if (newIndex >= 0 && newIndex < thumbnails.length) {
            const newThumbnail = thumbnails[newIndex];
            const newImagePath = newThumbnail.src; // Giả sử ảnh thumbnail và banner có cùng src

            // Tải trước ảnh mới để tránh bị giật hình
            const tempImage = new Image();
            tempImage.src = newImagePath;
            tempImage.onload = () => {
                // Bắt đầu hiệu ứng mờ đi
                bannerImage.style.opacity = 0;

                setTimeout(() => {
                    // Thay đổi ảnh sau khi hiệu ứng mờ kết thúc
                    bannerImage.src = newImagePath;
                    // Hiển thị lại ảnh mới
                    bannerImage.style.opacity = 1;
                }, 300); // 300ms, nên khớp với thời gian transition trong CSS của bạn

                // Cập nhật trạng thái 'active' cho thumbnail
                thumbnails.forEach(thumb => thumb.classList.remove('active'));
                newThumbnail.classList.add('active');

                // Cập nhật lại chỉ số ảnh hiện tại
                currentImageIndex = newIndex;
            };
        }
    };

    // --- 3. TÍNH NĂNG TỰ ĐỘNG CHUYỂN SLIDE ---
    const startSlideshow = () => {
        // Xóa interval cũ trước khi tạo cái mới để tránh chạy song song
        clearInterval(slideInterval);
        slideInterval = setInterval(() => {
            // Chuyển đến ảnh tiếp theo, quay về 0 nếu hết danh sách
            let nextIndex = (currentImageIndex + 1) % thumbnails.length;
            updateBanner(nextIndex);
        }, 5000); // Đổi ảnh mỗi 5 giây (5000ms)
    };

    // --- 4. XỬ LÝ KHI NGƯỜI DÙNG CLICK VÀO THUMBNAIL ---
    thumbnailsContainer.addEventListener('click', (event) => {
        // Chỉ hoạt động nếu phần tử được click có class 'thumbnail'
        if (event.target.classList.contains('thumbnail')) {
            // Tìm chỉ số của thumbnail được click
            const clickedIndex = Array.from(thumbnails).indexOf(event.target);
            updateBanner(clickedIndex);

            // Reset lại bộ đếm thời gian khi người dùng tương tác
            startSlideshow();
        }
    });

    // --- 5. KHỞI TẠO BANNER ---
    // Hiển thị banner đầu tiên và bắt đầu slideshow
    updateBanner(0);
    startSlideshow();
});
// ===== ĐĂNG XUẤT =====
function logout() {
    localStorage.removeItem('users');
    alert('Bạn đã đăng xuất thành công!');
    window.location.href = 'index.html';
}
document.getElementById('logout-button').addEventListener('click', logout);

