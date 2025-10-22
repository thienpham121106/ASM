// Hàm để hiển thị giỏ hàng
function displayCart() {
    const cartItems = JSON.parse(localStorage.getItem('cart')) || [];
    const cartList = document.getElementById('cart-items');
    const totalPriceElement = document.getElementById('total-price');
    let totalPrice = 0;

    cartItems.forEach(item => {
        if (item.price) {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-details">
                        <h3>${item.name}</h3>
                        <p>Giá: ${item.price.toLocaleString()} VNĐ</p>
                        <p class="description">Mô tả: ${item.description}</p>
                        <p class="rating">Đánh giá: ${item.rating} <span class="star">★</span></p>
                    </div>
                </div>
            `;
            cartList.appendChild(li);
            totalPrice += parseInt(item.price);
        }
    });

    totalPriceElement.textContent = `Tổng giá: ${totalPrice.toLocaleString()} VNĐ`;
}

// Hàm để xử lý thanh toán
document.getElementById('checkout-button').addEventListener('click', () => {
    alert('Cảm ơn bạn đã thanh toán!');
    localStorage.removeItem('cart'); // Xóa giỏ hàng sau khi thanh toán
    window.location.href = 'index.html'; // Quay lại trang chính
});

// Hiển thị giỏ hàng khi trang được tải
document.addEventListener('DOMContentLoaded', displayCart);