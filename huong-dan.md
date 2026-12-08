# Hướng dẫn dùng app Winnet - Quản lý công việc

Ngày 08/12/2026.

## Mở app thế nào

Bấm đúp tệp `index.html` trong thư mục `E:\Web-Projects\winnet-quan-ly-cong-viec`. App mở ra trong trình duyệt, không cần cài gì, không cần mạng.

Sau khi đưa lên mạng ở bước 8, mọi người mở bằng một đường link, cả trên máy tính lẫn điện thoại.

## Vào app

Màn hình đầu tiên là chọn tên. Bấm tên của mình là vào. App nhớ cho lần sau, muốn đổi thì bấm nút Đổi người ở góc phải.

Phần mật khẩu chưa làm, theo quyết định ngày 08/12/2026 là chốt bảo mật sau khi app vào vận hành.

## Mỗi màn hình dùng làm gì

**Trang chính.** Người nội bộ thấy trang này. Ba hàng trên cùng là việc liên quan tới chính mình:

1. Việc tôi phụ trách đang quá hạn, trễ nhiều nhất lên trên.
2. Việc tôi giao, người ta đã nộp, đang chờ tôi duyệt.
3. Việc tôi giao, tôi đã bắt sửa mà chưa thấy nộp lại.

Dưới ba hàng đó là toàn bộ việc đang chạy của công ty, lọc được theo người và theo hạng mục. Nút Xem việc đã xong để nhìn lại việc đã đóng.

**Giao việc mới.** Gõ tên việc, chọn hạng mục (bắt buộc), chọn một người phụ trách, chọn hạn. Hạn để trống được, khi đó việc không bị tính trễ. Ai giao thì người đó duyệt, kể cả nhân viên giao việc cho cấp trên.

**Việc của tôi.** Việc mình đang phụ trách. Việc bị bắt sửa và việc trễ xếp lên trên cùng. Đối tác mở app ra chỉ thấy trang này.

**Màn hình một việc.** Mở một việc ra thấy đủ thông tin và dòng trao đổi theo thời gian.

- Người phụ trách: dán link kết quả, ghi một dòng trả lời, bấm Nộp.
- Người giao: đọc, rồi bấm Đạt, hoặc ghi rõ cần sửa gì rồi bấm Yêu cầu sửa. Cũng sửa được tên việc, hạng mục, người phụ trách, hạn, và xoá việc.
- Người thứ ba chỉ xem.

Việc chỉ tính là xong khi người giao bấm Đạt.

**Hiệu suất.** Mỗi người một dòng: đang giữ bao nhiêu việc, đang trễ mấy việc, chờ duyệt, đang phải sửa, xong tháng này, trung bình mấy vòng sửa, và đang nợ duyệt bao nhiêu việc của người khác. Cột cuối là chỗ việc hay tắc nhất.

**Cài đặt.** Chỉ người giữ vai Chủ vào được. Sửa hai con số cảnh báo, danh sách hạng mục, danh sách người và vai của họ, xem thùng rác, sao lưu dữ liệu.

## Ba nhãn app tự gắn

- **Trễ**: quá ngày hạn mà việc chưa xong.
- **Chờ duyệt lâu**: đã nộp quá 2 ngày mà người giao chưa duyệt.
- **Chưa sửa**: bị bắt sửa quá 1 ngày mà chưa nộp lại.

Hai con số 2 ngày và 1 ngày sửa được trong trang Cài đặt.

## Bảng tính dùng chung

App lưu dữ liệu ở hai chỗ cùng lúc. Một là trình duyệt của máy đang mở app, luôn bật, nên mở app ra là có dữ liệu ngay kể cả khi mạng chậm. Hai là một bảng tính Google, bản chung của cả nhóm.

Bảng tính đang dùng tên `Winnet - Quan ly cong viec (du lieu)`, nằm trên tài khoản `winnetpro1@gmail.com`. Cách nối một máy mới vào: xem tệp `noi-google-sheet.md`.

Nối rồi thì trên thanh trên hiện một nút nhỏ báo trạng thái:

- **đã đồng bộ**: mọi thứ anh vừa làm đã nằm trên bảng tính.
- **đang đồng bộ**: đang gửi lên, chờ vài giây.
- **đồng bộ lỗi**: chưa gửi được. Rê chuột lên nút để đọc lý do. Dữ liệu vẫn còn nguyên trong máy, nối lại mạng rồi bấm nút đó là gửi tiếp.

Bấm nút trạng thái là đọc lại bảng tính ngay. App cũng tự đọc lại 20 giây một lần khi anh đang ở trang chính, trang việc của tôi, hoặc trang hiệu suất. Khi đang gõ dở một việc thì app không tự đọc lại, để không mất chữ.

Anh ghi thẳng vào bảng tính cũng được, app sẽ đọc lên. Nhưng phải giữ đúng dòng tiêu đề và đúng mã việc ở cột đầu, nếu không app không nhận ra dòng đó.

## Sao lưu

Trong trang Cài đặt:

- **Sao lưu ra tệp**: tải về máy một tệp chứa toàn bộ dữ liệu. Nên làm mỗi tuần một lần trong giai đoạn dữ liệu còn nằm trong máy.
- **Nạp lại từ tệp**: chọn tệp đã sao lưu, dữ liệu quay về như lúc sao lưu.
- **Nạp dữ liệu mẫu**: dữ liệu giả để bấm thử. App không bao giờ tự nạp phần này. Đang nối bảng tính mà bấm nút này thì dữ liệu giả cũng lên bảng tính, nên chỉ bấm khi chưa nối.
- **Xoá sạch dữ liệu trong máy này**: xoá hết, chỉ lấy lại được nếu đã sao lưu ra tệp.

## Xoá nhầm thì làm sao

Việc xoá nằm trong thùng rác ở trang Cài đặt, giữ 30 ngày, bấm Lấy lại là về chỗ cũ.

## Mất mạng giữa chừng

Việc anh vừa làm được ghi vào máy trước, nên mất mạng vẫn bấm được bình thường. Nút trạng thái trên thanh trên chuyển sang **đồng bộ lỗi**; có mạng lại thì bấm nút đó, app gửi nốt phần chưa lên bảng tính.

Hai người cùng sửa hai việc khác nhau thì không đụng nhau, vì app chỉ ghi đúng dòng việc vừa đổi. Hai người cùng sửa đúng một việc trong vài giây thì bản gửi lên sau thắng.

## Tệp nào làm gì

| Tệp | Làm gì |
| --- | --- |
| `index.html` | App chính, mở bằng tệp này |
| `kiem.html` | Trang tự kiểm, chạy lại các ca thử bằng máy |
| `js/quy-tac.js` | Quy tắc tính nhãn, ba hàng, ai bấm được gì |
| `js/hanh-dong.js` | Các động tác: giao, nộp, bắt sửa, duyệt, sửa, xoá |
| `js/luu-tru.js` | Chỗ lưu dữ liệu: trình duyệt, bảng tính Google, và sao lưu ra tệp |
| `js/du-lieu-mau.js` | Dữ liệu mẫu để bấm thử |
| `js/app.js` | Phần hiển thị |
| `css/giao-dien.css` | Màu sắc, bố cục |
| `apps-script.gs` | Mã dán vào Google Apps Script, bản gốc của mã đang chạy trên bảng tính |
| `noi-google-sheet.md` | Cách nối app vào bảng tính, và cách cập nhật mã sau này |
| `yeu-cau.md`, `dinh-hinh.md`, `dinh-hinh.html`, `ke-hoach.md` | Hồ sơ nhu cầu và kế hoạch |
