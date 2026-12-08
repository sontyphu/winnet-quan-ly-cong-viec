/* Quy tắc của app Winnet - Quản lý công việc
   Tệp này là ruột của app: tính nhãn cảnh báo, tính ba hàng trên trang chính,
   và quyết ai được bấm nút gì. Không có phần hiển thị trong đây, nên kiểm được bằng máy.
   Mọi hàm nhận "homNay" từ bên ngoài đưa vào, để trang tự kiểm đẩy ngày đi mà thử.
*/

var QuyTac = (function () {
  'use strict';

  var TRANG_THAI = {
    MOI: 'moi',             // mới giao, người phụ trách chưa mở
    DANG_LAM: 'dangLam',    // đã mở ra, đang làm
    DA_NOP: 'daNop',        // đã nộp, chờ người giao duyệt
    CAN_SUA: 'canSua',      // người giao bắt sửa
    XONG: 'xong'            // người giao đã bấm Đạt
  };

  var TEN_TRANG_THAI = {
    moi: 'Mới giao',
    dangLam: 'Đang làm',
    daNop: 'Đã nộp, chờ duyệt',
    canSua: 'Cần sửa',
    xong: 'Xong'
  };

  var VAI = {
    CHU: 'chu',         // anh Sơn: thêm quyền cài đặt và quyền gỡ việc tắc
    NOI_BO: 'noiBo',
    DOI_TAC: 'doiTac'
  };

  var TEN_VAI = { chu: 'Chủ', noiBo: 'Nội bộ', doiTac: 'Đối tác' };

  /* ----- Ngày tháng ----- */

  // Đổi mọi thứ về dạng năm-tháng-ngày, bỏ giờ, để so sánh theo ngày.
  function veNgay(x) {
    if (!x) return null;
    if (x instanceof Date) {
      return new Date(x.getFullYear(), x.getMonth(), x.getDate());
    }
    var s = String(x).slice(0, 10);
    var p = s.split('-');
    if (p.length !== 3) return null;
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    return isNaN(d.getTime()) ? null : d;
  }

  function chuoiNgay(x) {
    var d = veNgay(x);
    if (!d) return '';
    var th = String(d.getMonth() + 1);
    var ng = String(d.getDate());
    if (th.length < 2) th = '0' + th;
    if (ng.length < 2) ng = '0' + ng;
    return d.getFullYear() + '-' + th + '-' + ng;
  }

  // Ngày kiểu người Việt đọc: 11/12/2026
  function ngayDoc(x) {
    var d = veNgay(x);
    if (!d) return '';
    var th = String(d.getMonth() + 1);
    var ng = String(d.getDate());
    if (th.length < 2) th = '0' + th;
    if (ng.length < 2) ng = '0' + ng;
    return ng + '/' + th + '/' + d.getFullYear();
  }

  // Số ngày từ a tới b, tính theo ngày, không tính giờ.
  function soNgay(a, b) {
    var x = veNgay(a), y = veNgay(b);
    if (!x || !y) return 0;
    return Math.round((y - x) / 86400000);
  }

  /* ----- Ba nhãn app tự gắn ----- */

  // Trả về danh sách nhãn của một việc: 'tre', 'choDuyetLau', 'chuaSua'
  function nhanCuaViec(viec, caiDat, homNay) {
    var nhan = [];
    if (!viec || viec.daXoa) return nhan;
    var nguongChoDuyet = (caiDat && caiDat.nguongChoDuyet) || 2;
    var nguongChuaSua = (caiDat && caiDat.nguongChuaSua) || 1;

    if (viec.trangThai !== TRANG_THAI.XONG && viec.han) {
      if (soNgay(viec.han, homNay) > 0) nhan.push('tre');
    }
    if (viec.trangThai === TRANG_THAI.DA_NOP && viec.nopLuc) {
      if (soNgay(viec.nopLuc, homNay) >= nguongChoDuyet) nhan.push('choDuyetLau');
    }
    if (viec.trangThai === TRANG_THAI.CAN_SUA && viec.batSuaLuc) {
      if (soNgay(viec.batSuaLuc, homNay) >= nguongChuaSua) nhan.push('chuaSua');
    }
    return nhan;
  }

  var TEN_NHAN = {
    tre: 'Trễ',
    choDuyetLau: 'Chờ duyệt lâu',
    chuaSua: 'Chưa sửa'
  };

  function treBaoNhieuNgay(viec, homNay) {
    if (!viec || !viec.han) return 0;
    var moc = viec.trangThai === TRANG_THAI.XONG ? (viec.xongLuc || homNay) : homNay;
    var n = soNgay(viec.han, moc);
    return n > 0 ? n : 0;
  }

  /* ----- Ba hàng trên trang chính, tính theo vai người đang mở app ----- */

  function dangChay(viec) {
    return viec && !viec.daXoa && viec.trangThai !== TRANG_THAI.XONG;
  }

  function baHang(viecs, nguoiId, caiDat, homNay) {
    var quaHan = [], choToiDuyet = [], batSuaChuaNop = [];
    (viecs || []).forEach(function (v) {
      if (!dangChay(v)) return;
      var nhan = nhanCuaViec(v, caiDat, homNay);
      if (v.nguoiPhuTrach === nguoiId && nhan.indexOf('tre') >= 0) quaHan.push(v);
      if (v.nguoiGiao === nguoiId && v.trangThai === TRANG_THAI.DA_NOP) choToiDuyet.push(v);
      if (v.nguoiGiao === nguoiId && v.trangThai === TRANG_THAI.CAN_SUA) batSuaChuaNop.push(v);
    });

    // Trễ nhiều nhất lên trên cùng
    quaHan.sort(function (a, b) { return treBaoNhieuNgay(b, homNay) - treBaoNhieuNgay(a, homNay); });
    // Nộp lâu nhất lên trên cùng
    choToiDuyet.sort(function (a, b) { return soNgay(b.nopLuc, homNay) - soNgay(a.nopLuc, homNay); });
    batSuaChuaNop.sort(function (a, b) { return soNgay(b.batSuaLuc, homNay) - soNgay(a.batSuaLuc, homNay); });

    return { quaHan: quaHan, choToiDuyet: choToiDuyet, batSuaChuaNop: batSuaChuaNop };
  }

  /* ----- Ai thấy gì, ai bấm được gì ----- */

  function laChu(nguoi) { return !!nguoi && nguoi.vai === VAI.CHU; }
  function laDoiTac(nguoi) { return !!nguoi && nguoi.vai === VAI.DOI_TAC; }

  function xemDuocViec(nguoi, viec) {
    if (!nguoi || !viec) return false;
    if (laDoiTac(nguoi)) return viec.nguoiPhuTrach === nguoi.id;
    return true;
  }

  function quyen(nguoi, viec) {
    var q = { xem: false, nop: false, duyet: false, sua: false, xoa: false, vietTraoDoi: false };
    if (!nguoi || !viec || viec.daXoa) return q;

    q.xem = xemDuocViec(nguoi, viec);
    if (!q.xem) return q;

    var laPhuTrach = viec.nguoiPhuTrach === nguoi.id;
    var laNguoiGiao = viec.nguoiGiao === nguoi.id;
    var chuaXong = viec.trangThai !== TRANG_THAI.XONG;

    // Người phụ trách nộp kết quả khi việc chưa xong và chưa nằm chờ duyệt
    q.nop = laPhuTrach && chuaXong && viec.trangThai !== TRANG_THAI.DA_NOP;

    // Người giao duyệt. Chủ gỡ được việc tắc: duyệt cả việc người khác giao.
    q.duyet = (laNguoiGiao || laChu(nguoi)) && viec.trangThai === TRANG_THAI.DA_NOP;

    // Người giao sửa và xoá việc mình giao. Chủ sửa được để chuyển người khi có người rời công ty.
    q.sua = (laNguoiGiao || laChu(nguoi)) && chuaXong;
    q.xoa = (laNguoiGiao || laChu(nguoi));

    q.vietTraoDoi = laPhuTrach || laNguoiGiao || laChu(nguoi);
    return q;
  }

  function taoViecDuoc(nguoi) { return !!nguoi && !laDoiTac(nguoi); }
  function xemToanCongTyDuoc(nguoi) { return !!nguoi && !laDoiTac(nguoi); }
  function xemHieuSuatDuoc(nguoi) { return !!nguoi && !laDoiTac(nguoi); }
  function vaoCaiDatDuoc(nguoi) { return laChu(nguoi); }

  // Ai được chọn làm người phụ trách: mọi người còn đang dùng
  function nguoiNhanDuocViec(dsNguoi) {
    return (dsNguoi || []).filter(function (n) { return n.dangDung !== false; });
  }

  /* ----- Kiểm trước khi lưu một việc ----- */

  function loiKhiLuuViec(viec) {
    var loi = [];
    if (!viec.tenViec || !String(viec.tenViec).trim()) loi.push('Chưa ghi tên việc');
    if (!viec.hangMuc || !String(viec.hangMuc).trim()) loi.push('Chưa chọn hạng mục');
    if (!viec.nguoiPhuTrach) loi.push('Chưa chọn người phụ trách');
    if (viec.han && !veNgay(viec.han)) loi.push('Hạn không đúng dạng ngày');
    return loi;
  }

  /* ----- Hiệu suất từng người ----- */

  function hieuSuat(viecs, dsNguoi, caiDat, homNay) {
    var thang = veNgay(homNay) ? veNgay(homNay).getMonth() : 0;
    var nam = veNgay(homNay) ? veNgay(homNay).getFullYear() : 0;

    return (dsNguoi || []).map(function (n) {
      var d = {
        nguoiId: n.id, ten: n.ten, vai: n.vai,
        dangGiu: 0, tre: 0, choDuyet: 0, canSua: 0,
        xongThangNay: 0, noDuyet: 0, tongVongSua: 0, soViecDaXong: 0
      };
      (viecs || []).forEach(function (v) {
        if (v.daXoa) return;
        var nhan = nhanCuaViec(v, caiDat, homNay);
        if (v.nguoiPhuTrach === n.id) {
          if (dangChay(v)) {
            d.dangGiu++;
            if (nhan.indexOf('tre') >= 0) d.tre++;
            if (v.trangThai === TRANG_THAI.DA_NOP) d.choDuyet++;
            if (v.trangThai === TRANG_THAI.CAN_SUA) d.canSua++;
          } else if (v.trangThai === TRANG_THAI.XONG) {
            d.soViecDaXong++;
            d.tongVongSua += (v.soVongSua || 0);
            var x = veNgay(v.xongLuc);
            if (x && x.getMonth() === thang && x.getFullYear() === nam) d.xongThangNay++;
          }
        }
        if (v.nguoiGiao === n.id && v.trangThai === TRANG_THAI.DA_NOP) d.noDuyet++;
      });
      d.vongSuaTrungBinh = d.soViecDaXong ? Math.round((d.tongVongSua / d.soViecDaXong) * 10) / 10 : 0;
      return d;
    });
  }

  return {
    TRANG_THAI: TRANG_THAI, TEN_TRANG_THAI: TEN_TRANG_THAI,
    VAI: VAI, TEN_VAI: TEN_VAI, TEN_NHAN: TEN_NHAN,
    veNgay: veNgay, chuoiNgay: chuoiNgay, ngayDoc: ngayDoc, soNgay: soNgay,
    nhanCuaViec: nhanCuaViec, treBaoNhieuNgay: treBaoNhieuNgay,
    dangChay: dangChay, baHang: baHang,
    quyen: quyen, xemDuocViec: xemDuocViec,
    laChu: laChu, laDoiTac: laDoiTac,
    taoViecDuoc: taoViecDuoc, xemToanCongTyDuoc: xemToanCongTyDuoc,
    xemHieuSuatDuoc: xemHieuSuatDuoc, vaoCaiDatDuoc: vaoCaiDatDuoc,
    nguoiNhanDuocViec: nguoiNhanDuocViec,
    loiKhiLuuViec: loiKhiLuuViec, hieuSuat: hieuSuat
  };
})();
