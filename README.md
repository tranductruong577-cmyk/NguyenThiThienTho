# Gửi Thiên Thơ ✦

Trang web nhỏ tặng bài thơ cho Nguyễn Thị Thiên Thơ (HTML/CSS/JS thuần, không cần cài gì), hiển thị tốt trên điện thoại và máy tính.

Cách chạy: màn nhung đỏ với vương miện tự vẽ → bấm **Mở màn** → tấm màn mở ra, tên gõ chữ cùng ảnh khung vòm (bấm 4 viên bên dưới để xem toàn cảnh, vương miện, nụ cười, mái tóc) → bấm **Nhận lời khen** → sao vàng rơi xuống, chạm vào một ngôi sao → bài thơ hiện dần từng chữ. Có nhạc nền và nút bật/tắt nhạc ở góc trên bên phải.

## Đưa lên GitHub Pages
1. Tạo repo mới trên GitHub, upload **toàn bộ nội dung bên trong thư mục này** (`index.html` phải nằm ở gốc repo).
2. Vào **Settings → Pages → Build and deployment → Source: Deploy from a branch**, chọn nhánh `main`, thư mục `/ (root)`, bấm Save.
3. Đợi 1–2 phút, link sẽ là `https://<tên-github>.github.io/<tên-repo>/`

## Sửa chữ
Mở `app.js`, sửa khối `CONFIG` ở đầu file:
- `nameSmall`, `nameBig`: tên hiển thị.
- `captions`: 4 dòng dưới ảnh (Toàn cảnh / Vương miện / Nụ cười / Mái tóc).
- `letterTitle`: tên bài thơ.
- `poem`: bài thơ, mỗi nhóm `[ ... ]` là một khổ, mỗi chuỗi là một dòng.
- `signature`: chữ ký cuối bài thơ.
- `loadingMs`: thời gian màn chờ (mili-giây).

## Đổi ảnh
Các ảnh nằm trong `image/`: `toancanh.jpg`, `vuongmien.jpg`, `nucuoi.jpg`, `mattoc.jpg`. Thay bằng ảnh khác, giữ nguyên tên file. Khung vòm tỉ lệ khoảng 4:5 (rộng:cao), ảnh khác tỉ lệ sẽ tự cắt giữa.

## Nhạc nền
- File: `audio/nhac-nen.mp3` (cùng bài với bản mẫu). Muốn đổi bài, thay file này, giữ nguyên tên.
- Nhạc bắt đầu khi bấm **Mở màn** (trình duyệt chỉ cho phát nhạc sau khi người xem chạm vào trang). Nhạc tự tạm dừng khi khoá màn hình hoặc chuyển tab.

## Font chữ
Dùng Google Fonts (Cormorant Garamond + Be Vietnam Pro), cần có mạng để hiện đúng kiểu chữ. Không có mạng thì trang vẫn chạy với font serif mặc định của máy.
