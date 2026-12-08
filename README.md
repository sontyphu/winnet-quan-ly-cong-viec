# Winnet - Quản lý công việc

App quản lý công việc nội bộ, chạy thẳng trên trình duyệt, không cần cài gì.

## Dùng thế nào

Mở đường link của app, chọn tên mình, rồi giao việc và theo dõi việc. Hướng dẫn đầy đủ ở [huong-dan.md](huong-dan.md).

## Lưu dữ liệu

App ghi vào trình duyệt của từng máy trước nên bấm xong là xong, sau đó đẩy nền lên một bảng tính Google dùng chung. Đường dẫn bảng tính do người quản trị dán vào trang Cài đặt trên từng máy, không nằm trong mã này.

## Kho này chứa gì

| Tệp | Việc của nó |
| --- | --- |
| `index.html` | trang duy nhất của app |
| `css/giao-dien.css` | toàn bộ phần nhìn |
| `js/quy-tac.js` | luật việc: trễ, chờ duyệt lâu, chưa sửa lâu, ai thấy việc nào |
| `js/hanh-dong.js` | giao việc, nộp, duyệt, bắt sửa |
| `js/luu-tru.js` | lưu vào máy và đồng bộ với bảng tính |
| `js/du-lieu-mau.js` | dữ liệu mẫu để bấm thử |
| `js/app.js` | vẽ màn hình và bắt sự kiện bấm |
