// Dữ liệu sản phẩm
const products = [
    { name: "Akko MOD007B-HE", price: 2090000, image: "ban1.jpg", description: "Akko MOD007B-HE PC Tokyo Sakura Pink Magnetic Switch là một chiếc bàn phím cơ không dây mang phong cách tinh tế, lấy cảm hứng từ sắc hồng dịu dàng của hoa anh đào. ", rating: 4.8 },
    { name: "Akko 3098 Neon", price: 850000, image: "ban2.jpg", description: "là một lựa chọn độc đáo mang lại trải nghiệm gõ phím đầy cảm hứng, với thiết kế màu sắc từ những gam màu nổi bật. ", rating: 4.9 },
    { name: "Zadez G-850K", price: 300000, image: "ban3.jpg", description: "sở hữu thiết kế đẹp mắt, cá tính, phù hợp với mọi không gian nội thất", rating: 4.5 },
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
function changeBannerImage(imagePath) {
    const bannerImage = document.getElementById('banner-image');
    bannerImage.style.opacity = 0;
    setTimeout(() => {
        bannerImage.src = imagePath;
        bannerImage.style.opacity = 1;
    }, 200);
}

// ===== ĐĂNG XUẤT =====
function logout() {
    localStorage.removeItem('users');
    alert('Bạn đã đăng xuất thành công!');
    window.location.href = 'index.html';
}
document.getElementById('logout-button').addEventListener('click', logout);
