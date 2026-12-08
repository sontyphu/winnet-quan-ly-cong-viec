/* Các động tác trên một việc: giao, mở ra, nộp, bắt sửa, duyệt, sửa, xoá.
   Mỗi động tác kiểm quyền trước, rồi đổi trạng thái và ghi một dòng vào trao đổi.
   Không có phần hiển thị, nên trang tự kiểm chạy lại được đúng các ca dùng thật.
*/

var HanhDong = (function () {
  'use strict';

  var TT = QuyTac.TRANG_THAI;

  function moId() {
    return 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function ghiTraoDoi(viec, luc, nguoiId, loai, noiDung, link) {
    viec.traoDoi = viec.traoDoi || [];
    viec.traoDoi.push({
      luc: luc, nguoi: nguoiId, loai: loai,
      noiDung: noiDung || '', link: link || ''
    });
  }

  /* Giao việc. Đối tác không giao được. */
  function giaoViec(nguoiGiao, thongTin, luc) {
    if (!QuyTac.taoViecDuoc(nguoiGiao)) {
      return { ok: false, loi: ['Đối tác không giao việc được'] };
    }
    var viec = {
      id: thongTin.id || moId(),
      tenViec: (thongTin.tenViec || '').trim(),
      hangMuc: (thongTin.hangMuc || '').trim(),
      nguoiGiao: nguoiGiao.id,
      nguoiPhuTrach: thongTin.nguoiPhuTrach || '',
      han: thongTin.han ? QuyTac.chuoiNgay(thongTin.han) : '',
      moTa: (thongTin.moTa || '').trim(),
      trangThai: TT.MOI,
      taoLuc: luc,
      capNhatLuc: luc,
      nopLuc: '',
      batSuaLuc: '',
      xongLuc: '',
      soVongSua: 0,
      link: '',
      daXoa: false,
      xoaLuc: '',
      traoDoi: []
    };
    var loi = QuyTac.loiKhiLuuViec(viec);
    if (loi.length) return { ok: false, loi: loi };
    ghiTraoDoi(viec, luc, nguoiGiao.id, 'giao',
      'Giao việc' + (viec.han ? ', hạn ' + QuyTac.ngayDoc(viec.han) : ', không đặt hạn'));
    return { ok: true, viec: viec };
  }

  /* Người phụ trách mở việc ra lần đầu: Mới giao thành Đang làm. */
  function moRa(nguoi, viec, luc) {
    if (!nguoi || !viec) return { ok: false, loi: ['Thiếu dữ liệu'] };
    if (viec.nguoiPhuTrach === nguoi.id && viec.trangThai === TT.MOI) {
      viec.trangThai = TT.DANG_LAM;
      viec.capNhatLuc = luc;
      return { ok: true, viec: viec, doi: true };
    }
    return { ok: true, viec: viec, doi: false };
  }

  /* Người phụ trách nộp kết quả. */
  function nop(nguoi, viec, link, loiNhan, luc) {
    var q = QuyTac.quyen(nguoi, viec);
    if (!q.nop) return { ok: false, loi: ['Người này không nộp được việc này'] };
    if (!link || !String(link).trim()) return { ok: false, loi: ['Chưa dán link kết quả'] };
    viec.link = String(link).trim();
    viec.trangThai = TT.DA_NOP;
    viec.nopLuc = luc;
    viec.capNhatLuc = luc;
    ghiTraoDoi(viec, luc, nguoi.id, 'nop', loiNhan || 'Đã nộp kết quả', viec.link);
    return { ok: true, viec: viec };
  }

  /* Người giao bắt sửa. Phải ghi rõ sửa gì. */
  function yeuCauSua(nguoi, viec, lyDo, luc) {
    var q = QuyTac.quyen(nguoi, viec);
    if (!q.duyet) return { ok: false, loi: ['Người này không duyệt được việc này'] };
    if (!lyDo || !String(lyDo).trim()) return { ok: false, loi: ['Chưa ghi cần sửa gì'] };
    viec.trangThai = TT.CAN_SUA;
    viec.batSuaLuc = luc;
    viec.capNhatLuc = luc;
    viec.soVongSua = (viec.soVongSua || 0) + 1;
    ghiTraoDoi(viec, luc, nguoi.id, 'batSua', String(lyDo).trim());
    return { ok: true, viec: viec };
  }

  /* Người giao bấm Đạt. */
  function duyet(nguoi, viec, loiNhan, luc) {
    var q = QuyTac.quyen(nguoi, viec);
    if (!q.duyet) return { ok: false, loi: ['Người này không duyệt được việc này'] };
    viec.trangThai = TT.XONG;
    viec.xongLuc = luc;
    viec.capNhatLuc = luc;
    var themGhi = (nguoi.id !== viec.nguoiGiao) ? ' (chủ duyệt thay người giao)' : '';
    ghiTraoDoi(viec, luc, nguoi.id, 'duyet', (loiNhan || 'Đạt') + themGhi);
    return { ok: true, viec: viec };
  }

  /* Người giao sửa việc: đổi tên, hạng mục, người phụ trách, hạn. Ghi lại chỗ đổi. */
  function suaViec(nguoi, viec, thayDoi, luc, dsNguoi) {
    var q = QuyTac.quyen(nguoi, viec);
    if (!q.sua) return { ok: false, loi: ['Người này không sửa được việc này'] };

    var ban = {
      tenViec: viec.tenViec, hangMuc: viec.hangMuc,
      nguoiPhuTrach: viec.nguoiPhuTrach, han: viec.han, moTa: viec.moTa
    };
    var moi = {
      tenViec: thayDoi.tenViec !== undefined ? String(thayDoi.tenViec).trim() : ban.tenViec,
      hangMuc: thayDoi.hangMuc !== undefined ? String(thayDoi.hangMuc).trim() : ban.hangMuc,
      nguoiPhuTrach: thayDoi.nguoiPhuTrach !== undefined ? thayDoi.nguoiPhuTrach : ban.nguoiPhuTrach,
      han: thayDoi.han !== undefined ? (thayDoi.han ? QuyTac.chuoiNgay(thayDoi.han) : '') : ban.han,
      moTa: thayDoi.moTa !== undefined ? String(thayDoi.moTa).trim() : ban.moTa
    };
    var loi = QuyTac.loiKhiLuuViec(moi);
    if (loi.length) return { ok: false, loi: loi };

    var ghi = [];
    function tenNguoi(id) {
      var tim = (dsNguoi || []).filter(function (n) { return n.id === id; })[0];
      return tim ? tim.ten : id;
    }
    if (moi.tenViec !== ban.tenViec) ghi.push('tên việc đổi thành "' + moi.tenViec + '"');
    if (moi.hangMuc !== ban.hangMuc) ghi.push('hạng mục đổi từ ' + ban.hangMuc + ' sang ' + moi.hangMuc);
    if (moi.nguoiPhuTrach !== ban.nguoiPhuTrach) {
      ghi.push('người phụ trách đổi từ ' + tenNguoi(ban.nguoiPhuTrach) + ' sang ' + tenNguoi(moi.nguoiPhuTrach));
    }
    if (moi.han !== ban.han) {
      ghi.push('hạn đổi từ ' + (ban.han ? QuyTac.ngayDoc(ban.han) : 'không có') +
        ' sang ' + (moi.han ? QuyTac.ngayDoc(moi.han) : 'không có'));
    }
    if (moi.moTa !== ban.moTa) ghi.push('sửa phần ghi chú');

    viec.tenViec = moi.tenViec;
    viec.hangMuc = moi.hangMuc;
    viec.nguoiPhuTrach = moi.nguoiPhuTrach;
    viec.han = moi.han;
    viec.moTa = moi.moTa;
    viec.capNhatLuc = luc;

    if (ghi.length) ghiTraoDoi(viec, luc, nguoi.id, 'sua', ghi.join('; '));
    return { ok: true, viec: viec, soChoDoi: ghi.length };
  }

  /* Ghi chú thường, không đổi trạng thái. */
  function ghiChu(nguoi, viec, noiDung, luc) {
    var q = QuyTac.quyen(nguoi, viec);
    if (!q.vietTraoDoi) return { ok: false, loi: ['Người này chỉ xem, không viết được'] };
    if (!noiDung || !String(noiDung).trim()) return { ok: false, loi: ['Chưa ghi gì'] };
    ghiTraoDoi(viec, luc, nguoi.id, 'ghichu', String(noiDung).trim());
    viec.capNhatLuc = luc;
    return { ok: true, viec: viec };
  }

  /* Xoá vào thùng rác, giữ 30 ngày. */
  function xoa(nguoi, viec, luc) {
    var q = QuyTac.quyen(nguoi, viec);
    if (!q.xoa) return { ok: false, loi: ['Người này không xoá được việc này'] };
    viec.daXoa = true;
    viec.xoaLuc = luc;
    viec.capNhatLuc = luc;
    ghiTraoDoi(viec, luc, nguoi.id, 'sua', 'Xoá vào thùng rác');
    return { ok: true, viec: viec };
  }

  function layLaiTuThungRac(nguoi, viec, luc) {
    if (!viec.daXoa) return { ok: false, loi: ['Việc này không nằm trong thùng rác'] };
    if (!(nguoi.id === viec.nguoiGiao || QuyTac.laChu(nguoi))) {
      return { ok: false, loi: ['Người này không lấy lại được việc này'] };
    }
    viec.daXoa = false;
    viec.xoaLuc = '';
    viec.capNhatLuc = luc;
    ghiTraoDoi(viec, luc, nguoi.id, 'sua', 'Lấy lại từ thùng rác');
    return { ok: true, viec: viec };
  }

  function quaHanThungRac(viec, homNay, soNgayGiu) {
    if (!viec.daXoa || !viec.xoaLuc) return false;
    return QuyTac.soNgay(viec.xoaLuc, homNay) > (soNgayGiu || 30);
  }

  return {
    moId: moId,
    giaoViec: giaoViec, moRa: moRa, nop: nop,
    yeuCauSua: yeuCauSua, duyet: duyet, suaViec: suaViec, ghiChu: ghiChu,
    xoa: xoa, layLaiTuThungRac: layLaiTuThungRac, quaHanThungRac: quaHanThungRac
  };
})();
