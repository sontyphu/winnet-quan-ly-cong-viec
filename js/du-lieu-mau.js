/* Dữ liệu mẫu để bấm thử. Chỉ nạp khi người dùng bấm nút trong trang cài đặt.
   App không bao giờ tự nạp phần này khi mở lên.
*/

var DuLieuMau = (function () {
  'use strict';

  function ngayLuiLai(soNgay) {
    var d = new Date();
    d.setDate(d.getDate() - soNgay);
    return QuyTac.chuoiNgay(d);
  }

  function tao() {
    var d = LuuTru.duLieuRong();
    var son = d.nguoi[0], loc = d.nguoi[1], minh = d.nguoi[2], nhung = d.nguoi[3], viet = d.nguoi[4];
    var ds = [];

    function them(nguoiGiao, tt, luc) {
      var kq = HanhDong.giaoViec(nguoiGiao, tt, luc);
      if (kq.ok) ds.push(kq.viec);
      return kq.viec;
    }

    // 1. Việc quá hạn, chưa nộp
    them(son, { tenViec: 'Tạo mẫu video concept mới, 5 video', hangMuc: 'Marketing', nguoiPhuTrach: 'loc', han: ngayLuiLai(3) }, ngayLuiLai(8));

    // 2. Việc đã nộp, chờ anh Sơn duyệt, nộp từ 3 ngày trước nên có nhãn chờ duyệt lâu
    var v2 = them(son, { tenViec: 'Soạn đề cương buổi dạy cho khách doanh nghiệp', hangMuc: 'Đào tạo', nguoiPhuTrach: 'minh', han: ngayLuiLai(1) }, ngayLuiLai(7));
    HanhDong.moRa(minh, v2, ngayLuiLai(6));
    HanhDong.nop(minh, v2, 'https://docs.google.com/document/vi-du-de-cuong', 'Em gửi đề cương 3 buổi', ngayLuiLai(3));

    // 3. Việc bị bắt sửa, quá 1 ngày chưa nộp lại
    var v3 = them(son, { tenViec: 'Dựng bản tin tuần cho Fanpage', hangMuc: 'Marketing', nguoiPhuTrach: 'viet', han: ngayLuiLai(2) }, ngayLuiLai(9));
    HanhDong.moRa(viet, v3, ngayLuiLai(8));
    HanhDong.nop(viet, v3, 'https://canva.link/vi-du-ban-tin', 'Em gửi bản nháp', ngayLuiLai(4));
    HanhDong.yeuCauSua(son, v3, 'Phần mở đầu chưa đúng giọng, làm lại đoạn đầu', ngayLuiLai(3));

    // 4. Người 4 giao việc cho chủ, chủ đã nộp, chờ Người 4 duyệt
    var v4 = them(nhung, { tenViec: 'Duyệt bảng giá khoá tháng 1', hangMuc: 'Winnet Pro', nguoiPhuTrach: 'son', han: ngayLuiLai(0) }, ngayLuiLai(5));
    HanhDong.moRa(son, v4, ngayLuiLai(4));
    HanhDong.nop(son, v4, 'https://docs.google.com/spreadsheets/vi-du-bang-gia', 'Đã duyệt, xem bản này', ngayLuiLai(1));

    // 5. Việc đang làm, còn hạn
    var v5 = them(son, { tenViec: 'Chuẩn bị tài liệu bàn giao cho khách doanh nghiệp', hangMuc: 'Khách doanh nghiệp', nguoiPhuTrach: 'nhung', han: QuyTac.chuoiNgay(new Date(Date.now() + 4 * 86400000)) }, ngayLuiLai(2));
    HanhDong.moRa(nhung, v5, ngayLuiLai(1));

    // 6. Việc không đặt hạn
    them(loc, { tenViec: 'Gom tư liệu ảnh lớp học vào thư mục Drive', hangMuc: 'Marketing', nguoiPhuTrach: 'cuong' }, ngayLuiLai(6));

    // 7. Việc mới giao hôm nay
    them(minh, { tenViec: 'Rà lại danh sách học viên khoá tháng 12', hangMuc: 'Đào tạo', nguoiPhuTrach: 'loc', han: QuyTac.chuoiNgay(new Date(Date.now() + 2 * 86400000)) }, QuyTac.chuoiNgay(new Date()));

    // 8. Hai việc đã xong, để trang hiệu suất có số
    var v8 = them(son, { tenViec: 'Quay video giới thiệu khoá Second Brain', hangMuc: 'Marketing', nguoiPhuTrach: 'loc', han: ngayLuiLai(12) }, ngayLuiLai(20));
    HanhDong.moRa(loc, v8, ngayLuiLai(19));
    HanhDong.nop(loc, v8, 'https://drive.google.com/vi-du-video-1', 'Bản đầu', ngayLuiLai(14));
    HanhDong.yeuCauSua(son, v8, 'Cắt bớt đoạn mở đầu, dài quá', ngayLuiLai(13));
    HanhDong.nop(loc, v8, 'https://drive.google.com/vi-du-video-2', 'Đã cắt lại', ngayLuiLai(11));
    HanhDong.duyet(son, v8, 'Đạt', ngayLuiLai(10));

    var v9 = them(nhung, { tenViec: 'Dọn lại thư mục giáo trình trên Drive', hangMuc: 'Winnet Pro', nguoiPhuTrach: 'minh', han: ngayLuiLai(9) }, ngayLuiLai(15));
    HanhDong.moRa(minh, v9, ngayLuiLai(14));
    HanhDong.nop(minh, v9, 'https://drive.google.com/vi-du-thu-muc', 'Đã dọn xong', ngayLuiLai(10));
    HanhDong.duyet(nhung, v9, 'Đạt', ngayLuiLai(9));

    d.viecs = ds;
    return d;
  }

  return { tao: tao };
})();
