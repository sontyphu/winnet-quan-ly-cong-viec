/* Lớp lưu dữ liệu. Tách riêng để đổi chỗ lưu mà không phải sửa phần còn lại của app.
   Hai chỗ lưu chạy cùng lúc:
   1. Trình duyệt của máy đang mở app. Luôn bật. Mở app là có dữ liệu ngay, không chờ mạng.
   2. Bảng tính Google, khi anh dán đường dẫn web app vào trang Cài đặt.
      Bảng tính là bản chung của cả nhóm. App đọc nó lúc mở và cứ 20 giây đọc lại một lần,
      ghi lên nó ngay sau mỗi lần có thay đổi, và chỉ ghi đúng dòng việc vừa đổi.
*/

var LuuTru = (function () {
  'use strict';

  var KHOA = 'winnet-qlcv-v1';

  function duLieuRong() {
    return {
      phienBan: 1,
      cachLuu: 'trinh-duyet',
      /* Danh sách khởi đầu, chỉ dùng khi app chưa nối bảng tính. Tên thật của
         nhóm nằm trong bảng tính dùng chung, không nằm trong mã này. */
      nguoi: [
        { id: 'son', ten: 'Người 1', vai: 'chu', dangDung: true },
        { id: 'loc', ten: 'Người 2', vai: 'noiBo', dangDung: true },
        { id: 'minh', ten: 'Người 3', vai: 'noiBo', dangDung: true },
        { id: 'nhung', ten: 'Người 4', vai: 'noiBo', dangDung: true },
        { id: 'viet', ten: 'Đối tác 1', vai: 'doiTac', dangDung: true },
        { id: 'cuong', ten: 'Đối tác 2', vai: 'doiTac', dangDung: true }
      ],
      caiDat: {
        nguongChoDuyet: 2,
        nguongChuaSua: 1,
        hangMuc: ['Marketing', 'Winnet Pro', 'Đào tạo', 'Khách doanh nghiệp']
      },
      viecs: []
    };
  }

  function vaLai(d) {
    var r = duLieuRong();
    if (!d || typeof d !== 'object') return r;
    if (Array.isArray(d.nguoi) && d.nguoi.length) r.nguoi = d.nguoi;
    if (d.caiDat) {
      r.caiDat.nguongChoDuyet = Number(d.caiDat.nguongChoDuyet) || r.caiDat.nguongChoDuyet;
      r.caiDat.nguongChuaSua = Number(d.caiDat.nguongChuaSua) || r.caiDat.nguongChuaSua;
      if (Array.isArray(d.caiDat.hangMuc)) r.caiDat.hangMuc = d.caiDat.hangMuc;
    }
    if (Array.isArray(d.viecs)) r.viecs = d.viecs;
    return r;
  }

  function doc() {
    try {
      var s = window.localStorage.getItem(KHOA);
      if (!s) return duLieuRong();
      return vaLai(JSON.parse(s));
    } catch (e) {
      return duLieuRong();
    }
  }

  // Trả về { ok: true } hoặc { ok: false, loi: 'lời giải thích cho người dùng' }
  // Ghi vào máy xong là trả về luôn. Việc đẩy lên bảng tính chạy tiếp ở phía sau.
  function ghi(duLieu) {
    var kq;
    try {
      window.localStorage.setItem(KHOA, JSON.stringify(duLieu));
      kq = { ok: true };
    } catch (e) {
      kq = { ok: false, loi: 'Chưa lưu được vào máy. Trình duyệt đang chặn hoặc hết chỗ.' };
    }
    dayLenBangTinh(duLieu);
    return kq;
  }

  function xoaSach() {
    try { window.localStorage.removeItem(KHOA); return { ok: true }; }
    catch (e) { return { ok: false, loi: 'Chưa xoá được.' }; }
  }

  /* ----- Bảng tính Google: bản dùng chung của cả nhóm ----- */

  var KHOA_DUONG_DAN = 'winnet-qlcv-duong-dan';
  var banDaDay = null;   // ảnh chụp lần đẩy gần nhất, để biết dòng nào vừa đổi
  var dangDay = false;   // đang có lượt đẩy chạy, lượt mới xếp hàng chờ
  var conChoDay = null;  // dữ liệu của lượt xếp hàng

  // App gán hai hàm này để hiện trạng thái cho người dùng. Mặc định không làm gì.
  var khiDoiTrangThai = function () {};
  var trangThai = { dang: 'tat', loi: '' };  // tat | cho | dangDay | xong | loi

  function datKhiDoiTrangThai(f) { khiDoiTrangThai = f || function () {}; }
  function layTrangThai() { return { dang: trangThai.dang, loi: trangThai.loi }; }

  function datTrangThai(dang, loi) {
    trangThai.dang = dang;
    trangThai.loi = loi || '';
    try { khiDoiTrangThai(layTrangThai()); } catch (e) {}
  }

  function layDuongDan() {
    try { return window.localStorage.getItem(KHOA_DUONG_DAN) || ''; }
    catch (e) { return ''; }
  }

  // Trả về { ok: true } hoặc { ok: false, loi }
  function datDuongDan(url) {
    var u = String(url || '').trim();
    if (u && !/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec/.test(u)) {
      return { ok: false, loi: 'Đường dẫn chưa đúng. Nó phải bắt đầu bằng https://script.google.com/macros/s/ và kết thúc bằng /exec.' };
    }
    try {
      if (u) window.localStorage.setItem(KHOA_DUONG_DAN, u);
      else window.localStorage.removeItem(KHOA_DUONG_DAN);
    } catch (e) {
      return { ok: false, loi: 'Chưa lưu được đường dẫn vào máy.' };
    }
    banDaDay = null;
    datTrangThai(u ? 'cho' : 'tat', '');
    return { ok: true };
  }

  function dangDungBangTinh() { return !!layDuongDan(); }

  function anhChup(d) {
    var m = { viecs: {}, nguoi: JSON.stringify(d.nguoi || []), caiDat: JSON.stringify(d.caiDat || {}) };
    (d.viecs || []).forEach(function (v) { m.viecs[v.id] = JSON.stringify(v); });
    return m;
  }

  function goi(yeuCau) {
    var url = layDuongDan();
    if (!url) return Promise.reject(new Error('Chưa có đường dẫn bảng tính.'));
    var tuyChon = { method: 'GET', redirect: 'follow' };
    if (yeuCau) {
      tuyChon = {
        method: 'POST',
        redirect: 'follow',
        // Để nguyên text/plain cho trình duyệt gửi thẳng, không hỏi trước.
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(yeuCau)
      };
    }
    return window.fetch(url, tuyChon).then(function (p) {
      if (!p.ok) throw new Error('Bảng tính trả về mã ' + p.status);
      return p.json();
    }).then(function (o) {
      if (!o || o.ok !== true) throw new Error((o && o.loi) || 'Bảng tính trả về kết quả lạ.');
      return o;
    });
  }

  function loiNguoiDoc(e) {
    var t = String((e && e.message) || e || '');
    if (/Failed to fetch|NetworkError|Load failed/i.test(t)) {
      return 'Không nối được tới bảng tính. Kiểm tra mạng, hoặc đường dẫn web app đã hết hiệu lực.';
    }
    if (/mã 40|mã 30/.test(t)) {
      return 'Bảng tính từ chối. Khi xuất bản web app, phần Người có quyền truy cập phải chọn Bất kỳ ai.';
    }
    return t;
  }

  // goiLai({ ok: true, duLieu }) hoặc goiLai({ ok: false, loi })
  function taiTuBangTinh(goiLai) {
    if (!dangDungBangTinh()) { goiLai({ ok: false, loi: 'Chưa nối bảng tính.' }); return; }
    datTrangThai('dangDay', '');
    goi(null).then(function (o) {
      var d = vaLai(o.duLieu);
      banDaDay = anhChup(d);
      datTrangThai('xong', '');
      goiLai({ ok: true, duLieu: d });
    }).catch(function (e) {
      datTrangThai('loi', loiNguoiDoc(e));
      goiLai({ ok: false, loi: loiNguoiDoc(e) });
    });
  }

  function viecCanDay(d) {
    var moi = anhChup(d);
    var ds = [];
    if (!banDaDay) {
      // Chưa biết bảng tính đang có gì: đẩy tất cho chắc.
      ds.push({ viecCan: 'luuNguoi', nguoi: d.nguoi });
      ds.push({ viecCan: 'luuCaiDat', caiDat: d.caiDat });
      if ((d.viecs || []).length) ds.push({ viecCan: 'luuNhieuViec', viecs: d.viecs });
      return { ds: ds, moi: moi };
    }
    if (moi.nguoi !== banDaDay.nguoi) ds.push({ viecCan: 'luuNguoi', nguoi: d.nguoi });
    if (moi.caiDat !== banDaDay.caiDat) ds.push({ viecCan: 'luuCaiDat', caiDat: d.caiDat });
    var doi = (d.viecs || []).filter(function (v) { return moi.viecs[v.id] !== banDaDay.viecs[v.id]; });
    if (doi.length) ds.push({ viecCan: 'luuNhieuViec', viecs: doi });
    Object.keys(banDaDay.viecs).forEach(function (id) {
      if (!moi.viecs[id]) ds.push({ viecCan: 'xoaHanViec', id: id });
    });
    return { ds: ds, moi: moi };
  }

  function dayLenBangTinh(duLieu) {
    if (!dangDungBangTinh()) return;
    if (dangDay) { conChoDay = duLieu; return; }
    var r = viecCanDay(duLieu);
    if (!r.ds.length) { datTrangThai('xong', ''); return; }
    dangDay = true;
    datTrangThai('dangDay', '');
    var chuoi = Promise.resolve();
    r.ds.forEach(function (yc) { chuoi = chuoi.then(function () { return goi(yc); }); });
    chuoi.then(function () {
      banDaDay = r.moi;
      datTrangThai('xong', '');
    }).catch(function (e) {
      datTrangThai('loi', loiNguoiDoc(e));
    }).then(function () {
      dangDay = false;
      if (conChoDay) {
        var tiep = conChoDay;
        conChoDay = null;
        dayLenBangTinh(tiep);
      }
    });
  }

  /* ----- Sao lưu ra tệp và nạp lại từ tệp ----- */

  function tenTepSaoLuu() {
    var d = new Date();
    function hai(x) { return (x < 10 ? '0' : '') + x; }
    return 'winnet-cong-viec-' + d.getFullYear() + hai(d.getMonth() + 1) + hai(d.getDate()) +
      '-' + hai(d.getHours()) + hai(d.getMinutes()) + '.json';
  }

  function saoLuuRaTep(duLieu) {
    var vanBan = JSON.stringify(duLieu, null, 2);
    var khoi = new Blob([vanBan], { type: 'application/json' });
    var url = URL.createObjectURL(khoi);
    var a = document.createElement('a');
    a.href = url;
    a.download = tenTepSaoLuu();
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    return { ok: true, ten: a.download };
  }

  // goiLai(ketQua) với ketQua = { ok, duLieu } hoặc { ok: false, loi }
  function napTuTep(tep, goiLai) {
    if (!tep) { goiLai({ ok: false, loi: 'Chưa chọn tệp nào.' }); return; }
    var doc1 = new FileReader();
    doc1.onload = function () {
      try {
        var d = vaLai(JSON.parse(String(doc1.result)));
        goiLai({ ok: true, duLieu: d });
      } catch (e) {
        goiLai({ ok: false, loi: 'Tệp này không phải bản sao lưu của app, hoặc đã bị sửa hỏng.' });
      }
    };
    doc1.onerror = function () { goiLai({ ok: false, loi: 'Không đọc được tệp.' }); };
    doc1.readAsText(tep);
  }

  return {
    duLieuRong: duLieuRong,
    doc: doc, ghi: ghi, xoaSach: xoaSach,
    saoLuuRaTep: saoLuuRaTep, napTuTep: napTuTep,
    tenTepSaoLuu: tenTepSaoLuu,
    layDuongDan: layDuongDan, datDuongDan: datDuongDan,
    dangDungBangTinh: dangDungBangTinh,
    taiTuBangTinh: taiTuBangTinh,
    dayLenBangTinh: dayLenBangTinh,
    layTrangThai: layTrangThai, datKhiDoiTrangThai: datKhiDoiTrangThai
  };
})();
