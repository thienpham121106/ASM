document.getElementById('login-form').addEventListener('submit', function(event) {
    event.preventDefault(); // Ngăn hành động mặc định của form

    // Lấy thông tin từ form
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    // ==== KIỂM TRA TÀI KHOẢN ADMIN ====
    if (username === 'admin' && password === '123') {
        alert('Đăng nhập quản trị thành công!');
        window.location.href = 'admin.html'; // Chuyển đến trang admin
        return; // Dừng hàm ở đây, không kiểm tra user thường nữa
    }

    // ==== KIỂM TRA NGƯỜI DÙNG THƯỜNG ====
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        alert('Đăng nhập thành công!');
        // Lưu người dùng vào localStorage để ghi nhớ
        localStorage.setItem('currentUser', JSON.stringify(user));
        window.location.href = 'index.html'; // Chuyển đến trang chính
    } else {
        document.getElementById('login-error').style.display = 'block'; // Hiện thông báo lỗi
    }
});
