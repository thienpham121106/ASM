document.getElementById('register-form').addEventListener('submit', function(event) {
    event.preventDefault(); // Ngăn chặn hành động mặc định của form

    // Lấy thông tin từ form
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    // Ẩn thông báo lỗi trước khi kiểm tra
    document.getElementById('register-username-error').style.display = 'none';
    document.getElementById('register-password-error').style.display = 'none';

    // Kiểm tra xem mật khẩu có khớp không
    if (password !== confirmPassword) {
        document.getElementById('register-password-error').style.display = 'block'; // Hiện thông báo lỗi
        return; // Dừng lại nếu mật khẩu không khớp
    }

    // Kiểm tra xem người dùng đã tồn tại chưa
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const userExists = users.some(user => user.username === username);

    if (userExists) {
        document.getElementById('register-username-error').style.display = 'block'; // Hiện thông báo lỗi
    } else {
        // Thêm người dùng mới vào danh sách
        users.push({ username, password }); // Không cần lưu email
        localStorage.setItem('users', JSON.stringify(users)); // Lưu vào localStorage

        alert('Đăng ký thành công! Bạn có thể đăng nhập ngay bây giờ.');
        window.location.href = 'login.html'; // Chuyển hướng đến trang đăng nhập
    }
});