# Feedback Lớp Đánh giá tác động (NCS) 🌸

Web nhận feedback của nghiên cứu sinh sau lớp Đánh giá tác động.

- `index.html`: form gửi feedback (có thể ẩn danh), gồm đánh giá 1–5 và 3 ô góp ý.
- `admin.html`: nhập mật khẩu để đọc feedback. Mật khẩu được kiểm tra trên Apps Script, không nằm trong code web.
- Dữ liệu lưu ở Google Sheet, qua Apps Script (`apps-script/Code.gs`).

## Kết nối Google Sheet (làm một lần)

1. Tạo một Google Sheet mới, ví dụ "Feedback Đánh giá tác động".
2. Vào **Extensions → Apps Script**, xóa code mặc định, dán toàn bộ `apps-script/Code.gs`.
3. Sửa dòng `const PASSWORD = '...'` thành mật khẩu thật. Không commit mật khẩu thật lên repo.
4. **Deploy → New deployment → Web app**: Execute as **Me**, Who has access **Anyone**. Cấp quyền khi được hỏi.
5. Copy URL Web app (đuôi `/exec`), dán vào `config.js`: `window.SCRIPT_URL = 'https://script.google.com/macros/s/.../exec';` rồi commit.
6. Bật GitHub Pages: **Settings → Pages → Deploy from a branch → main / (root)**.

Khi sửa `Code.gs` sau này, cần **Deploy → Manage deployments → Edit → Version: New version** để URL cũ nhận code mới.
