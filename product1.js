 // Danh sách sản phẩm
    const products = [
      { name: "G102 LightSync Black", 
        price: 649000, 
        image: "logitect1.webp", 
        description: "Chọn một màu hay trộn 3 màu, hiệu ứng có sẵn hay tạo hiệu ứng của riêng bạn.", 
        rating: 5 },
      { name: "G402 Hyperion Fury", price: 529000, image: "logitect2.png", description: "Kích thước chuột lớn giúp việc rê chuột, click chuột thêm phần chuẩn xác.", rating: 4.5 },
      { name: "Signature M650", price: 849000, image: "logitect3.jpeg", description: "Tính năng cuộn SmartWheel đem đến độ chính xác hoặc tốc độ ngay khi bạn cần.", rating: 4.8 },
    ];

    // Hiển thị sản phẩm
    const productList = document.getElementById('product-list');

    products.forEach(p => {
      const div = document.createElement('div');
      div.classList.add('product');
      div.setAttribute('data-name', p.name);
      div.setAttribute('data-price', p.price);
      div.setAttribute('data-description', p.description);
      div.setAttribute('data-rating', p.rating);
      div.innerHTML = `
        <img src="${p.image}" alt="${p.name}" class="product-image clickable">
        <h2>${p.name}</h2>
        <p>Giá: ${p.price.toLocaleString()} VNĐ</p>
        <p class="description" style="display:none;">${p.description}</p>
        <button class="show-description">Mô tả</button>
        <p class="rating">Đánh giá: ${p.rating} <span class="star">★</span></p>
        <button class="add-to-cart">Thêm vào giỏ</button>
      `;
      productList.appendChild(div);
    });

    // Ảnh banner thay đổi
    function changeBannerImage(imagePath) {
      const bannerImage = document.getElementById('banner-image');
      bannerImage.style.opacity = 0;
      setTimeout(() => {
        bannerImage.src = imagePath;
        bannerImage.style.opacity = 1;
      }, 200);
    }

    // Thêm vào giỏ
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      btn.addEventListener('click', e => {
        const productDiv = e.target.closest('.product');
        const product = {
          name: productDiv.dataset.name,
          price: productDiv.dataset.price,
          description: productDiv.dataset.description,
          rating: productDiv.dataset.rating,
          image: productDiv.querySelector('img').src
        };

        const users = JSON.parse(localStorage.getItem('users')) || [];
        if (users.length === 0) {
          alert('Bạn cần đăng nhập để thêm sản phẩm vào giỏ hàng!');
          return;
        }

        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        cart.push(product);
        localStorage.setItem('cart', JSON.stringify(cart));
        alert(`${product.name} đã được thêm vào giỏ hàng!`);
      });
    });

    // Mô tả ẩn/hiện
    document.querySelectorAll('.show-description').forEach(btn => {
      btn.addEventListener('click', e => {
        const desc = e.target.parentElement.querySelector('.description');
        if (desc.style.display === 'none') {
          desc.style.display = 'block';
          e.target.textContent = 'Ẩn mô tả';
        } else {
          desc.style.display = 'none';
          e.target.textContent = 'Mô tả';
        }
      });
    });

    // Click ảnh → sang trang chi tiết
    document.querySelectorAll('.product-image.clickable').forEach(img => {
      img.addEventListener('click', e => {
        const productDiv = e.target.closest('.product');
        const product = {
          name: productDiv.dataset.name,
          price: productDiv.dataset.price,
          description: productDiv.dataset.description,
          rating: productDiv.dataset.rating,
          image: e.target.src
        };
        localStorage.setItem('selectedProduct', JSON.stringify(product));
        window.location.href = 'detail.html';
      });
    });

    // Đăng xuất
    document.getElementById('logout-button').addEventListener('click', () => {
      localStorage.removeItem('users');
      alert('Bạn đã đăng xuất thành công!');
      window.location.reload();
    });