/* Phần hiển thị của app Winnet - Quản lý công việc.
   Mọi quy tắc nằm ở quy-tac.js và hanh-dong.js; tệp này chỉ vẽ ra màn hình và nhận cú bấm.
*/

(function () {
  'use strict';

  var KHOA_TOI = 'winnet-qlcv-nguoi-dang-dung';

  var trangTren = document.getElementById('thanh-tren');
  var than = document.getElementById('than');
  var oBao = document.getElementById('loi-bao');

  var s = {
    duLieu: LuuTru.doc(),
    toiId: '',
    trang: 'dangNhap',
    viecId: '',
    locNguoi: '',
    locHangMuc: '',
    xemXong: false
  };

  try { s.toiId = window.localStorage.getItem(KHOA_TOI) || ''; } catch (e) { s.toiId = ''; }

  // Đã nhớ người lần trước thì vào thẳng, không hỏi lại
  (function () {
    var co = s.duLieu.nguoi.filter(function (n) { return n.id === s.toiId && n.dangDung !== false; });
    if (co.length) {
      s.trang = (co[0].vai === QuyTac.VAI.DOI_TAC) ? 'viecCuaToi' : 'trangChinh';
    } else {
      s.toiId = '';
    }
  })();

  /* ----- Tiện ----- */

  function esc(x) {
    return String(x === undefined || x === null ? '' : x)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function homNay() { return QuyTac.chuoiNgay(new Date()); }
  function bayGio() { return new Date().toISOString(); }

  function gioDoc(luc) {
    var s1 = String(luc || '');
    var ng = QuyTac.ngayDoc(s1);
    if (s1.length >= 16 && s1.indexOf('T') === 10) return ng + ' ' + s1.slice(11, 16);
    return ng;
  }

  function nguoiTheoId(id) {
    var t = s.duLieu.nguoi.filter(function (n) { return n.id === id; });
    return t.length ? t[0] : null;
  }
  function tenNguoi(id) { var n = nguoiTheoId(id); return n ? n.ten : '(không rõ)'; }
  function toi() { return nguoiTheoId(s.toiId); }
  function viecTheoId(id) {
    var t = s.duLieu.viecs.filter(function (v) { return v.id === id; });
    return t.length ? t[0] : null;
  }

  function bao(loi, laLoi) {
    oBao.textContent = loi;
    oBao.className = 'hien' + (laLoi ? ' loi' : '');
    window.clearTimeout(bao.hen);
    bao.hen = window.setTimeout(function () { oBao.className = ''; }, laLoi ? 5000 : 2600);
  }

  function luu() {
    var kq = LuuTru.ghi(s.duLieu);
    if (!kq.ok) {
      bao(kq.loi + ' Chữ anh vừa gõ vẫn còn trên màn hình, bấm lưu lại một lần nữa.', true);
      return false;
    }
    return true;
  }

  /* ----- Mảnh dùng lại ----- */

  function nhanHTML(viec) {
    var h = '';
    var tt = viec.trangThai;
    h += '<span class="nhan tt ' + tt + '">' + esc(QuyTac.TEN_TRANG_THAI[tt]) + '</span>';
    QuyTac.nhanCuaViec(viec, s.duLieu.caiDat, homNay()).forEach(function (n) {
      var them = '';
      if (n === 'tre') them = ' ' + QuyTac.treBaoNhieuNgay(viec, homNay()) + ' ngày';
      h += '<span class="nhan ' + n + '">' + esc(QuyTac.TEN_NHAN[n]) + them + '</span>';
    });
    return h;
  }

  function dongViecHTML(viec) {
    var han = viec.han ? 'hạn ' + QuyTac.ngayDoc(viec.han) : 'không đặt hạn';
    return '<button class="dong-viec" data-hd="mo-viec" data-id="' + esc(viec.id) + '">' +
      '<span class="ten">' + esc(viec.tenViec) + '</span>' +
      '<span class="nho">' + esc(viec.hangMuc) + '</span>' +
      '<span class="nho">' + esc(tenNguoi(viec.nguoiPhuTrach)) + ' làm</span>' +
      '<span class="nho">' + esc(tenNguoi(viec.nguoiGiao)) + ' giao</span>' +
      '<span class="nho">' + esc(han) + '</span>' +
      nhanHTML(viec) +
      '</button>';
  }

  function dsViecHTML(ds, loiKhiRong) {
    if (!ds.length) return '<p class="rong">' + esc(loiKhiRong) + '</p>';
    return '<div class="ds-viec">' + ds.map(dongViecHTML).join('') + '</div>';
  }

  function oChonNguoi(id, chon, chiNguoiNhan) {
    var ds = QuyTac.nguoiNhanDuocViec(s.duLieu.nguoi);
    var h = '<select id="' + id + '"><option value="">Chọn người</option>';
    ds.forEach(function (n) {
      h += '<option value="' + esc(n.id) + '"' + (n.id === chon ? ' selected' : '') + '>' +
        esc(n.ten) + ' (' + esc(QuyTac.TEN_VAI[n.vai]) + ')</option>';
    });
    return h + '</select>';
  }

  function oChonHangMuc(id, chon) {
    var h = '<select id="' + id + '"><option value="">Chọn hạng mục</option>';
    (s.duLieu.caiDat.hangMuc || []).forEach(function (m) {
      h += '<option value="' + esc(m) + '"' + (m === chon ? ' selected' : '') + '>' + esc(m) + '</option>';
    });
    return h + '</select>';
  }

  function loiHTML(ds) {
    if (!ds || !ds.length) return '';
    return '<div class="loi-mau"><strong>Chưa lưu được, còn thiếu:</strong><ul>' +
      ds.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>';
  }

  /* ----- Bảng tính dùng chung ----- */

  var CHU_TRANG_THAI = {
    tat: '', cho: 'chưa đọc bảng tính',
    dangDay: 'đang đồng bộ', xong: 'đã đồng bộ', loi: 'đồng bộ lỗi'
  };

  function denDongBoHTML() {
    if (!LuuTru.dangDungBangTinh()) return '';
    var t = LuuTru.layTrangThai();
    var chu = CHU_TRANG_THAI[t.dang] || '';
    if (!chu) return '';
    return '<button class="dong-bo ' + t.dang + '" data-hd="tai-lai-sheet" title="' +
      esc(t.loi || 'Bấm để đọc lại bảng tính ngay') + '">' + esc(chu) + '</button>';
  }

  // Giữ lại người đang chọn và trang đang mở, chỉ thay dữ liệu
  function nhanDuLieuTuBangTinh(d) {
    s.duLieu = d;
    LuuTru.ghi(s.duLieu);
    ve();
  }

  function taiLaiTuBangTinh(hienBao) {
    if (!LuuTru.dangDungBangTinh()) return;
    LuuTru.taiTuBangTinh(function (kq) {
      if (!kq.ok) { if (hienBao) bao(kq.loi, true); else veThanhTren(); return; }
      nhanDuLieuTuBangTinh(kq.duLieu);
      if (hienBao) bao('Đã đọc lại bảng tính.');
    });
  }

  // Trang đang gõ dở thì không tự tải lại, để không mất chữ
  function trangChoTuTaiLai() {
    return ['trangChinh', 'viecCuaToi', 'hieuSuat'].indexOf(s.trang) >= 0;
  }

  /* ----- Thanh trên ----- */

  function veThanhTren() {
    var n = toi();
    if (!n) { trangTren.innerHTML = ''; return; }
    var trangs = [['trangChinh', 'Trang chính'], ['viecCuaToi', 'Việc của tôi']];
    if (QuyTac.xemHieuSuatDuoc(n)) trangs.push(['hieuSuat', 'Hiệu suất']);
    if (QuyTac.vaoCaiDatDuoc(n)) trangs.push(['caiDat', 'Cài đặt']);
    if (QuyTac.laDoiTac(n)) trangs = [['viecCuaToi', 'Việc của tôi']];

    var h = '<div class="thanh-tren"><span class="ten-app">Winnet - Quản lý công việc</span><nav>';
    trangs.forEach(function (t) {
      var dangMo = (s.trang === t[0]) || (s.trang === 'chiTiet' && t[0] === 'viecCuaToi' && QuyTac.laDoiTac(n));
      h += '<button data-hd="di" data-trang="' + t[0] + '" class="' + (dangMo ? 'dang-mo' : '') + '">' + esc(t[1]) + '</button>';
    });
    h += '</nav>' + denDongBoHTML() + '<span class="toi">' + esc(n.ten) +
      '<span class="vai">' + esc(QuyTac.TEN_VAI[n.vai]) + '</span>' +
      '<button data-hd="doi-nguoi">Đổi người</button></span></div>';
    trangTren.innerHTML = h;
  }

  /* ----- Màn hình đăng nhập ----- */

  function veDangNhap() {
    var h = '<div class="dang-nhap the">' +
      '<h1>Winnet - Quản lý công việc</h1>' +
      '<p class="phu">Chọn tên của anh hoặc chị để vào. App sẽ nhớ cho lần sau.</p>' +
      '<div class="ghi-nho">Phần mật khẩu chưa làm, theo quyết định ngày 08/12/2026 là chốt bảo mật sau khi app vào vận hành. Lúc này ai mở app trên máy này cũng chọn được tên bất kỳ.</div>' +
      '<div class="ds-nguoi">';
    s.duLieu.nguoi.filter(function (n) { return n.dangDung !== false; }).forEach(function (n) {
      h += '<button data-hd="vao" data-id="' + esc(n.id) + '">' + esc(n.ten) +
        '<span class="vai">' + esc(QuyTac.TEN_VAI[n.vai]) + '</span></button>';
    });
    h += '</div></div>';
    than.innerHTML = h;
  }

  /* ----- Trang chính ----- */

  function viecThayDuoc() {
    var n = toi();
    return s.duLieu.viecs.filter(function (v) {
      return !v.daXoa && QuyTac.xemDuocViec(n, v);
    });
  }

  function veTrangChinh() {
    var n = toi();
    var hn = homNay();
    var ds = viecThayDuoc();
    var ba = QuyTac.baHang(ds, n.id, s.duLieu.caiDat, hn);

    /* Mảng tranh đầu trang: chỉ là lớp trang trí, nút bên trong vẫn là nút cũ. */
    var h = '<div class="bia">' +
      '<h1>Trang chính</h1><p class="phu">Hôm nay ' + esc(QuyTac.ngayDoc(hn)) +
      '. Ba hàng dưới đây là việc liên quan tới ' + esc(n.ten) + '.</p>' +
      '<div class="hang-nut">' +
      '<button class="nut" data-hd="di" data-trang="giaoViec">Giao việc mới</button>' +
      '</div>' +
      '</div>';

    h += theHang('1. Việc tôi phụ trách đang quá hạn', ba.quaHan, 'do',
      'Không có việc nào của anh bị quá hạn.');
    h += theHang('2. Việc tôi giao, đang chờ tôi duyệt', ba.choToiDuyet, 'vang',
      'Không có việc nào chờ anh duyệt.');
    h += theHang('3. Việc tôi giao, đã bắt sửa mà chưa nộp lại', ba.batSuaChuaNop, 'vang',
      'Không có việc nào đang chờ người ta sửa.');

    h += '<h2>Toàn bộ việc đang chạy của công ty</h2>';
    h += '<div class="the">' + locHTML() + khoiToanCongTy(ds) + '</div>';
    than.innerHTML = h;
  }

  function theHang(tieuDe, ds, mau, loiRong) {
    var lop = ds.length ? (mau === 'do' ? 'canh-do' : 'canh-vang') : '';
    var demLop = ds.length ? (mau === 'do' ? 'do' : 'vang') : 'khong';
    return '<div class="the ' + lop + '">' +
      '<div class="dau-the"><h2>' + esc(tieuDe) + '</h2>' +
      '<span class="dem ' + demLop + '">' + ds.length + '</span></div>' +
      dsViecHTML(ds, loiRong) + '</div>';
  }

  function locHTML() {
    var h = '<div class="loc"><div><label>Lọc theo người phụ trách</label><select id="loc-nguoi">' +
      '<option value="">Tất cả</option>';
    s.duLieu.nguoi.forEach(function (n) {
      h += '<option value="' + esc(n.id) + '"' + (s.locNguoi === n.id ? ' selected' : '') + '>' + esc(n.ten) + '</option>';
    });
    h += '</select></div><div><label>Lọc theo hạng mục</label><select id="loc-hang-muc">' +
      '<option value="">Tất cả</option>';
    (s.duLieu.caiDat.hangMuc || []).forEach(function (m) {
      h += '<option value="' + esc(m) + '"' + (s.locHangMuc === m ? ' selected' : '') + '>' + esc(m) + '</option>';
    });
    h += '</select></div><div style="flex:0 0 auto">' +
      '<button class="nut phu" data-hd="ap-loc">Lọc</button></div>' +
      '<div style="flex:0 0 auto"><button class="nut phu" data-hd="doi-xem-xong">' +
      (s.xemXong ? 'Xem việc đang chạy' : 'Xem việc đã xong') + '</button></div></div>';
    return h;
  }

  function khoiToanCongTy(ds) {
    var loc = ds.filter(function (v) {
      if (s.xemXong) { if (v.trangThai !== QuyTac.TRANG_THAI.XONG) return false; }
      else { if (!QuyTac.dangChay(v)) return false; }
      if (s.locNguoi && v.nguoiPhuTrach !== s.locNguoi) return false;
      if (s.locHangMuc && v.hangMuc !== s.locHangMuc) return false;
      return true;
    });
    loc.sort(function (a, b) {
      var ta = QuyTac.treBaoNhieuNgay(b, homNay()) - QuyTac.treBaoNhieuNgay(a, homNay());
      if (ta !== 0) return ta;
      return String(b.capNhatLuc).localeCompare(String(a.capNhatLuc));
    });
    return '<div style="margin-top:12px">' +
      dsViecHTML(loc, s.xemXong ? 'Chưa có việc nào đã xong.' : 'Không có việc nào khớp với phần lọc.') +
      '</div>';
  }

  /* ----- Việc của tôi ----- */

  function veViecCuaToi() {
    var n = toi();
    var hn = homNay();
    var ds = s.duLieu.viecs.filter(function (v) {
      return !v.daXoa && v.nguoiPhuTrach === n.id && QuyTac.dangChay(v);
    });
    function diem(v) {
      var nhan = QuyTac.nhanCuaViec(v, s.duLieu.caiDat, hn);
      var d = 0;
      if (v.trangThai === QuyTac.TRANG_THAI.CAN_SUA) d += 1000;
      if (nhan.indexOf('tre') >= 0) d += 500 + QuyTac.treBaoNhieuNgay(v, hn);
      return d;
    }
    ds.sort(function (a, b) { return diem(b) - diem(a); });

    var daXong = s.duLieu.viecs.filter(function (v) {
      return !v.daXoa && v.nguoiPhuTrach === n.id && v.trangThai === QuyTac.TRANG_THAI.XONG;
    }).sort(function (a, b) { return String(b.xongLuc).localeCompare(String(a.xongLuc)); });

    var h = '<h1>Việc của tôi</h1><p class="phu">Hôm nay ' + esc(QuyTac.ngayDoc(hn)) +
      '. Việc bị bắt sửa và việc trễ xếp lên trên cùng.</p>';
    if (QuyTac.taoViecDuoc(n)) {
      h += '<div class="hang-nut" style="margin-bottom:16px">' +
        '<button class="nut" data-hd="di" data-trang="giaoViec">Giao việc mới</button></div>';
    }
    h += '<div class="the"><div class="dau-the"><h2>Đang làm</h2>' +
      '<span class="dem ' + (ds.length ? '' : 'khong') + '">' + ds.length + '</span></div>' +
      dsViecHTML(ds, 'Không có việc nào đang chờ anh hoặc chị làm.') + '</div>';
    h += '<div class="the"><div class="dau-the"><h2>Đã xong</h2>' +
      '<span class="dem ' + (daXong.length ? '' : 'khong') + '">' + daXong.length + '</span></div>' +
      dsViecHTML(daXong.slice(0, 30), 'Chưa có việc nào xong.') + '</div>';
    than.innerHTML = h;
  }

  /* ----- Giao việc mới ----- */

  // dagGo: chữ người dùng vừa gõ, giữ lại khi lưu không được
  function veGiaoViec(loi, daGo) {
    var n = toi();
    var g = daGo || { tenViec: '', hangMuc: '', nguoiPhuTrach: '', han: '', moTa: '' };
    if (!QuyTac.taoViecDuoc(n)) {
      than.innerHTML = '<div class="the"><h1>Không giao việc được</h1>' +
        '<p>Đối tác chỉ nhận việc và nộp kết quả.</p>' +
        '<div class="hang-nut"><button class="nut" data-hd="di" data-trang="viecCuaToi">Về việc của tôi</button></div></div>';
      return;
    }
    var h = '<h1>Giao việc mới</h1><p class="phu">Người giao là ' + esc(n.ten) +
      ', nên sau này cũng chính ' + esc(n.ten) + ' duyệt việc này.</p>' +
      '<div class="the">' + loiHTML(loi) +
      '<label for="g-ten">Tên việc</label>' +
      '<input type="text" id="g-ten" value="' + esc(g.tenViec) + '" placeholder="Ví dụ: Tạo mẫu video concept mới, 5 video">' +
      '<div class="hai-cot">' +
      '<div><label for="g-hang-muc">Hạng mục, bắt buộc chọn</label>' + oChonHangMuc('g-hang-muc', g.hangMuc) + '</div>' +
      '<div><label for="g-nguoi">Người phụ trách</label>' + oChonNguoi('g-nguoi', g.nguoiPhuTrach) + '</div>' +
      '<div><label for="g-han">Hạn, để trống thì việc không bị tính trễ</label>' +
      '<input type="date" id="g-han" value="' + esc(g.han) + '"></div>' +
      '</div>' +
      '<label for="g-mo-ta">Ghi chú thêm, không bắt buộc</label>' +
      '<textarea id="g-mo-ta" placeholder="Nói rõ cần gì, bao nhiêu, nộp dạng nào">' + esc(g.moTa) + '</textarea>' +
      '<div class="hang-nut"><button class="nut" data-hd="luu-giao">Giao việc</button>' +
      '<button class="nut phu" data-hd="di" data-trang="trangChinh">Thôi</button></div>' +
      '</div>';
    than.innerHTML = h;
  }

  function luuGiaoViec() {
    var n = toi();
    var tt = {
      tenViec: document.getElementById('g-ten').value,
      hangMuc: document.getElementById('g-hang-muc').value,
      nguoiPhuTrach: document.getElementById('g-nguoi').value,
      han: document.getElementById('g-han').value,
      moTa: document.getElementById('g-mo-ta').value
    };
    var kq = HanhDong.giaoViec(n, tt, bayGio());
    if (!kq.ok) { veGiaoViec(kq.loi, tt); return; }
    s.duLieu.viecs.push(kq.viec);
    if (!luu()) return;
    bao('Đã giao việc cho ' + tenNguoi(kq.viec.nguoiPhuTrach));
    s.viecId = kq.viec.id;
    s.trang = 'chiTiet';
    ve();
  }

  /* ----- Màn hình một việc ----- */

  // daGo: chữ người dùng vừa gõ ở các ô của màn hình này, giữ lại khi lưu không được
  function veChiTiet(loi, daGo) {
    var n = toi();
    var g = daGo || {};
    var v = viecTheoId(s.viecId);
    if (!v) { s.trang = 'trangChinh'; ve(); return; }
    var q = QuyTac.quyen(n, v);
    if (!q.xem) {
      than.innerHTML = '<div class="the"><h1>Không mở được việc này</h1>' +
        '<p>Đối tác chỉ thấy việc của chính mình.</p>' +
        '<div class="hang-nut"><button class="nut" data-hd="di" data-trang="viecCuaToi">Về việc của tôi</button></div></div>';
      return;
    }
    if (HanhDong.moRa(n, v, bayGio()).doi) luu();

    var h = '<div class="hang-nut" style="margin-bottom:12px">' +
      '<button class="nut phu" data-hd="quay-lai">Quay lại</button></div>';

    h += '<div class="the"><h1>' + esc(v.tenViec) + '</h1>' +
      '<p style="margin:6px 0 10px">' + nhanHTML(v) + '</p>' +
      '<div class="bang-cuon"><table>' +
      '<tr><th>Hạng mục</th><td>' + esc(v.hangMuc) + '</td></tr>' +
      '<tr><th>Người giao, cũng là người duyệt</th><td>' + esc(tenNguoi(v.nguoiGiao)) + '</td></tr>' +
      '<tr><th>Người phụ trách</th><td>' + esc(tenNguoi(v.nguoiPhuTrach)) + '</td></tr>' +
      '<tr><th>Hạn</th><td>' + (v.han ? esc(QuyTac.ngayDoc(v.han)) : 'không đặt hạn') + '</td></tr>' +
      '<tr><th>Số lần bị bắt sửa</th><td>' + (v.soVongSua || 0) + '</td></tr>' +
      (v.link ? '<tr><th>Link kết quả mới nhất</th><td class="dong-td"><a class="link" href="' + esc(v.link) + '" target="_blank" rel="noopener">' + esc(v.link) + '</a></td></tr>' : '') +
      (v.moTa ? '<tr><th>Ghi chú khi giao</th><td>' + esc(v.moTa) + '</td></tr>' : '') +
      '</table></div></div>';

    h += loiHTML(loi);

    if (q.nop) {
      h += '<div class="the canh-xanh"><h2 style="margin-top:0">Nộp kết quả</h2>' +
        '<label for="n-link">Link kết quả</label>' +
        '<input type="text" id="n-link" value="' + esc(g.nLink !== undefined ? g.nLink : v.link) + '" placeholder="Dán link Canva, Drive, Docs...">' +
        '<label for="n-loi">Một dòng trả lời</label>' +
        '<input type="text" id="n-loi" value="' + esc(g.nLoi || '') + '" placeholder="Ví dụ: Em gửi 5 video, bản chưa lồng tiếng">' +
        '<div class="hang-nut"><button class="nut xanh" data-hd="nop">Nộp cho ' +
        esc(tenNguoi(v.nguoiGiao)) + '</button></div></div>';
    }

    if (q.duyet) {
      var themGhi = (n.id !== v.nguoiGiao) ? '<div class="ghi-nho">Việc này do ' +
        esc(tenNguoi(v.nguoiGiao)) + ' giao. Anh là chủ nên gỡ được việc đang tắc, và app sẽ ghi lại là chủ duyệt thay.</div>' : '';
      h += '<div class="the canh-vang">' + themGhi +
        '<h2 style="margin-top:0">Xem và quyết</h2>' +
        '<label for="d-loi">Nhận xét, hoặc ghi rõ cần sửa gì</label>' +
        '<textarea id="d-loi" placeholder="Ví dụ: 5 video cơ mà ở đây có một video">' + esc(g.dLoi || '') + '</textarea>' +
        '<div class="hang-nut">' +
        '<button class="nut xanh" data-hd="duyet">Đạt</button>' +
        '<button class="nut do" data-hd="bat-sua">Yêu cầu sửa</button></div></div>';
    }

    if (q.vietTraoDoi && !q.nop && !q.duyet) {
      h += '<div class="the"><label for="gc-noi-dung">Ghi thêm một dòng</label>' +
        '<input type="text" id="gc-noi-dung" value="' + esc(g.gcNoiDung || '') + '" placeholder="Ghi chú, không đổi trạng thái việc">' +
        '<div class="hang-nut"><button class="nut phu" data-hd="ghi-chu">Ghi vào trao đổi</button></div></div>';
    }

    if (q.sua) {
      h += '<div class="the"><h2 style="margin-top:0">Sửa việc</h2>' +
        '<p class="phu">Mỗi lần sửa, app ghi một dòng vào trao đổi để sau không phải tranh nhau nhớ.</p>' +
        '<label for="s-ten">Tên việc</label><input type="text" id="s-ten" value="' + esc(g.sTen !== undefined ? g.sTen : v.tenViec) + '">' +
        '<div class="hai-cot">' +
        '<div><label for="s-hang-muc">Hạng mục</label>' + oChonHangMuc('s-hang-muc', g.sHangMuc !== undefined ? g.sHangMuc : v.hangMuc) + '</div>' +
        '<div><label for="s-nguoi">Người phụ trách</label>' + oChonNguoi('s-nguoi', g.sNguoi !== undefined ? g.sNguoi : v.nguoiPhuTrach) + '</div>' +
        '<div><label for="s-han">Hạn</label><input type="date" id="s-han" value="' + esc(g.sHan !== undefined ? g.sHan : v.han) + '"></div>' +
        '</div>' +
        '<div class="hang-nut"><button class="nut" data-hd="luu-sua">Lưu chỗ sửa</button>' +
        '<button class="nut do" data-hd="xoa-viec">Xoá việc vào thùng rác</button></div></div>';
    }

    h += '<div class="the"><h2 style="margin-top:0">Dòng trao đổi</h2>' +
      '<p class="phu">' + (v.traoDoi || []).length + ' dòng, xếp theo thời gian, không ghi đè lên nhau.</p>' +
      '<div class="trao-doi">';
    (v.traoDoi || []).forEach(function (t) {
      h += '<div class="dong-td ' + esc(t.loai) + '">' +
        '<div><span class="ai">' + esc(tenNguoi(t.nguoi)) + '</span> ' +
        '<span class="luc">' + esc(gioDoc(t.luc)) + ' - ' + esc(tenLoai(t.loai)) + '</span></div>' +
        '<div>' + esc(t.noiDung) + '</div>' +
        (t.link ? '<div><a class="link" href="' + esc(t.link) + '" target="_blank" rel="noopener">' + esc(t.link) + '</a></div>' : '') +
        '</div>';
    });
    h += '</div></div>';
    than.innerHTML = h;
  }

  function tenLoai(l) {
    var m = { giao: 'giao việc', nop: 'nộp kết quả', batSua: 'yêu cầu sửa', duyet: 'duyệt', sua: 'sửa việc', ghichu: 'ghi chú' };
    return m[l] || l;
  }

  /* ----- Hiệu suất ----- */

  function veHieuSuat() {
    var n = toi();
    if (!QuyTac.xemHieuSuatDuoc(n)) { s.trang = 'viecCuaToi'; ve(); return; }
    var hn = homNay();
    var hs = QuyTac.hieuSuat(viecThayDuoc(), s.duLieu.nguoi, s.duLieu.caiDat, hn);

    var h = '<h1>Hiệu suất</h1><p class="phu">Hôm nay ' + esc(QuyTac.ngayDoc(hn)) +
      '. Số đếm từ ngày bắt đầu dùng app, vì lịch sử cũ trên Google Sheet không chuyển vào.</p>' +
      '<div class="the"><div class="bang-cuon"><table><tr>' +
      '<th>Người</th><th>Vai</th><th class="so">Đang giữ</th><th class="so">Đang trễ</th>' +
      '<th class="so">Chờ duyệt</th><th class="so">Đang phải sửa</th>' +
      '<th class="so">Xong tháng này</th><th class="so">Vòng sửa trung bình</th>' +
      '<th class="so">Đang nợ duyệt</th></tr>';
    hs.forEach(function (d) {
      h += '<tr><td>' + esc(d.ten) + '</td><td>' + esc(QuyTac.TEN_VAI[d.vai]) + '</td>' +
        '<td class="so">' + d.dangGiu + '</td>' +
        '<td class="so">' + (d.tre ? '<strong style="color:#9a3412">' + d.tre + '</strong>' : 0) + '</td>' +
        '<td class="so">' + d.choDuyet + '</td>' +
        '<td class="so">' + d.canSua + '</td>' +
        '<td class="so">' + d.xongThangNay + '</td>' +
        '<td class="so">' + d.vongSuaTrungBinh + '</td>' +
        '<td class="so">' + (d.noDuyet ? '<strong style="color:#8a6410">' + d.noDuyet + '</strong>' : 0) + '</td></tr>';
    });
    h += '</table></div>';
    h += '<p class="phu" style="margin-top:12px">Đang nợ duyệt là việc người khác đã nộp mà người này chưa bấm Đạt hay Yêu cầu sửa. Đây là chỗ việc hay tắc.</p></div>';
    than.innerHTML = h;
  }

  /* ----- Cài đặt ----- */

  function veCaiDat() {
    var n = toi();
    if (!QuyTac.vaoCaiDatDuoc(n)) { s.trang = 'trangChinh'; ve(); return; }
    var cd = s.duLieu.caiDat;

    var h = '<h1>Cài đặt</h1><p class="phu">Chỉ chủ vào được trang này.</p>';

    h += '<div class="the"><h2 style="margin-top:0">Hai con số cảnh báo</h2>' +
      '<div class="hai-cot">' +
      '<div><label for="c-cho-duyet">Nộp rồi mà chưa duyệt quá bao nhiêu ngày thì cảnh báo</label>' +
      '<input type="number" id="c-cho-duyet" min="1" max="60" value="' + Number(cd.nguongChoDuyet) + '"></div>' +
      '<div><label for="c-chua-sua">Bắt sửa rồi mà chưa nộp lại quá bao nhiêu ngày thì cảnh báo</label>' +
      '<input type="number" id="c-chua-sua" min="1" max="60" value="' + Number(cd.nguongChuaSua) + '"></div>' +
      '</div><div class="hang-nut"><button class="nut" data-hd="luu-nguong">Lưu hai con số</button></div></div>';

    h += '<div class="the"><h2 style="margin-top:0">Hạng mục</h2>' +
      '<p class="phu">Mỗi việc bắt buộc chọn một hạng mục, nên phải có ít nhất một hạng mục.</p>' +
      '<div class="bang-cuon"><table><tr><th>Hạng mục</th><th style="width:120px">Việc</th></tr>';
    (cd.hangMuc || []).forEach(function (m) {
      var dung = s.duLieu.viecs.filter(function (v) { return !v.daXoa && v.hangMuc === m; }).length;
      h += '<tr><td>' + esc(m) + '</td><td>' +
        '<button class="nut phu nho" data-hd="xoa-hang-muc" data-ten="' + esc(m) + '">Bỏ</button>' +
        (dung ? ' <span class="nho">' + dung + ' việc đang dùng</span>' : '') + '</td></tr>';
    });
    h += '</table></div>' +
      '<label for="c-hang-muc-moi">Thêm hạng mục</label>' +
      '<input type="text" id="c-hang-muc-moi" placeholder="Ví dụ: Sản phẩm">' +
      '<div class="hang-nut"><button class="nut" data-hd="them-hang-muc">Thêm</button></div></div>';

    h += '<div class="the"><h2 style="margin-top:0">Người</h2>' +
      '<div class="bang-cuon"><table><tr><th>Tên</th><th>Vai</th><th>Đang dùng</th><th>Việc</th></tr>';
    s.duLieu.nguoi.forEach(function (ng) {
      var dangGiu = s.duLieu.viecs.filter(function (v) {
        return !v.daXoa && QuyTac.dangChay(v) && v.nguoiPhuTrach === ng.id;
      }).length;
      var noDuyet = s.duLieu.viecs.filter(function (v) {
        return !v.daXoa && v.nguoiGiao === ng.id && v.trangThai === QuyTac.TRANG_THAI.DA_NOP;
      }).length;
      h += '<tr><td>' + esc(ng.ten) + '</td>' +
        '<td><select data-hd="doi-vai" data-id="' + esc(ng.id) + '">' +
        ['chu', 'noiBo', 'doiTac'].map(function (v2) {
          return '<option value="' + v2 + '"' + (ng.vai === v2 ? ' selected' : '') + '>' + esc(QuyTac.TEN_VAI[v2]) + '</option>';
        }).join('') + '</select></td>' +
        '<td><button class="nut phu nho" data-hd="doi-dang-dung" data-id="' + esc(ng.id) + '">' +
        (ng.dangDung === false ? 'Đang tắt, bật lại' : 'Đang dùng, tắt đi') + '</button></td>' +
        '<td class="nho">' + dangGiu + ' việc đang giữ, ' + noDuyet + ' việc nợ duyệt</td></tr>';
    });
    h += '</table></div>' +
      '<label for="c-ten-moi">Thêm người</label>' +
      '<div class="hai-cot"><div><input type="text" id="c-ten-moi" placeholder="Tên người"></div>' +
      '<div><select id="c-vai-moi"><option value="noiBo">Nội bộ</option><option value="doiTac">Đối tác</option><option value="chu">Chủ</option></select></div></div>' +
      '<div class="hang-nut"><button class="nut" data-hd="them-nguoi">Thêm người</button></div></div>';

    var thungRac = s.duLieu.viecs.filter(function (v) { return v.daXoa; });
    h += '<div class="the"><h2 style="margin-top:0">Thùng rác</h2>' +
      '<p class="phu">Việc xoá nằm đây 30 ngày, lấy lại được.</p>';
    if (!thungRac.length) h += '<p class="rong">Thùng rác đang trống.</p>';
    else {
      h += '<div class="bang-cuon"><table><tr><th>Việc</th><th>Xoá ngày</th><th>Còn giữ</th><th></th></tr>';
      thungRac.forEach(function (v) {
        var conLai = 30 - QuyTac.soNgay(v.xoaLuc, homNay());
        h += '<tr><td>' + esc(v.tenViec) + '</td><td>' + esc(QuyTac.ngayDoc(v.xoaLuc)) + '</td>' +
          '<td>' + (conLai > 0 ? conLai + ' ngày' : 'đã hết hạn giữ') + '</td>' +
          '<td><button class="nut phu nho" data-hd="lay-lai" data-id="' + esc(v.id) + '">Lấy lại</button></td></tr>';
      });
      h += '</table></div>';
    }
    h += '</div>';

    var duongDan = LuuTru.layDuongDan();
    var tThai = LuuTru.layTrangThai();
    h += '<div class="the"><h2 style="margin-top:0">Bảng tính Google dùng chung</h2>' +
      '<p class="phu">Dán đường dẫn web app của bảng tính vào đây thì cả nhóm thấy cùng một dữ liệu. ' +
      'Để trống thì app chỉ lưu trong máy này. Cách lấy đường dẫn: xem tệp noi-google-sheet.md.</p>' +
      '<label for="c-duong-dan">Đường dẫn web app, kết thúc bằng /exec</label>' +
      '<input type="text" id="c-duong-dan" placeholder="https://script.google.com/macros/s/.../exec" value="' + esc(duongDan) + '">' +
      '<div class="hang-nut">' +
      '<button class="nut" data-hd="luu-duong-dan">Lưu và nối</button>' +
      (duongDan ? '<button class="nut phu" data-hd="tai-lai-sheet">Đọc lại bảng tính</button>' +
        '<button class="nut phu" data-hd="bo-duong-dan">Ngắt, chỉ lưu trong máy</button>' : '') +
      '</div>' +
      (duongDan ? '<p class="phu" style="margin-top:12px">Trạng thái: ' +
        esc(CHU_TRANG_THAI[tThai.dang] || 'chưa rõ') + (tThai.loi ? '. ' + esc(tThai.loi) : '.') + '</p>' : '') +
      '</div>';

    h += '<div class="the"><h2 style="margin-top:0">Sao lưu và dữ liệu thử</h2>' +
      '<p class="phu">Dữ liệu đang nằm trong trình duyệt của máy này. Sao lưu ra tệp để không mất.</p>' +
      '<div class="hang-nut">' +
      '<button class="nut" data-hd="sao-luu">Sao lưu ra tệp</button>' +
      '<button class="nut phu" data-hd="chon-tep">Nạp lại từ tệp</button>' +
      '<input type="file" id="tep-nap" accept="application/json" style="display:none">' +
      '</div>' +
      '<p class="phu" style="margin-top:16px">Dữ liệu mẫu chỉ để bấm thử. App không tự nạp phần này.</p>' +
      '<div class="hang-nut">' +
      '<button class="nut phu" data-hd="nap-mau">Nạp dữ liệu mẫu</button>' +
      '<button class="nut do" data-hd="xoa-het">Xoá sạch dữ liệu trong máy này</button>' +
      '</div></div>';

    than.innerHTML = h;
  }

  /* ----- Vẽ ----- */

  function ve() {
    if (!toi()) { s.trang = 'dangNhap'; }
    veThanhTren();
    if (s.trang === 'dangNhap') return veDangNhap();
    var n = toi();
    if (QuyTac.laDoiTac(n) && ['trangChinh', 'hieuSuat', 'caiDat', 'giaoViec'].indexOf(s.trang) >= 0) {
      s.trang = 'viecCuaToi';
      veThanhTren();
    }
    if (s.trang === 'trangChinh') return veTrangChinh();
    if (s.trang === 'viecCuaToi') return veViecCuaToi();
    if (s.trang === 'giaoViec') return veGiaoViec();
    if (s.trang === 'chiTiet') return veChiTiet();
    if (s.trang === 'hieuSuat') return veHieuSuat();
    if (s.trang === 'caiDat') return veCaiDat();
    s.trang = 'trangChinh';
    return veTrangChinh();
  }

  /* ----- Nhận cú bấm ----- */

  function nut(e) {
    var el = e.target.closest ? e.target.closest('[data-hd]') : null;
    if (!el) return;
    var hd = el.getAttribute('data-hd');
    if (el.tagName === 'SELECT') return;
    var n = toi();
    var v = s.viecId ? viecTheoId(s.viecId) : null;

    if (hd === 'vao') {
      s.toiId = el.getAttribute('data-id');
      try { window.localStorage.setItem(KHOA_TOI, s.toiId); } catch (e2) {}
      var ng = toi();
      s.trang = QuyTac.laDoiTac(ng) ? 'viecCuaToi' : 'trangChinh';
      ve(); return;
    }
    if (hd === 'doi-nguoi') {
      s.toiId = '';
      try { window.localStorage.removeItem(KHOA_TOI); } catch (e2) {}
      s.trang = 'dangNhap'; ve(); return;
    }
    if (hd === 'di') { s.trang = el.getAttribute('data-trang'); ve(); return; }
    if (hd === 'mo-viec') { s.viecId = el.getAttribute('data-id'); s.trang = 'chiTiet'; ve(); return; }
    if (hd === 'quay-lai') {
      s.trang = QuyTac.laDoiTac(n) ? 'viecCuaToi' : 'trangChinh'; ve(); return;
    }
    if (hd === 'ap-loc') {
      s.locNguoi = document.getElementById('loc-nguoi').value;
      s.locHangMuc = document.getElementById('loc-hang-muc').value;
      ve(); return;
    }
    if (hd === 'doi-xem-xong') { s.xemXong = !s.xemXong; ve(); return; }
    if (hd === 'luu-giao') { luuGiaoViec(); return; }

    if (hd === 'nop') {
      var nLink = document.getElementById('n-link').value;
      var nLoi = document.getElementById('n-loi').value;
      var kq = HanhDong.nop(n, v, nLink, nLoi, bayGio());
      if (!kq.ok) { veChiTiet(kq.loi, { nLink: nLink, nLoi: nLoi }); return; }
      if (!luu()) return;
      bao('Đã nộp. Việc chuyển sang chờ ' + tenNguoi(v.nguoiGiao) + ' duyệt.');
      ve(); return;
    }
    if (hd === 'duyet') {
      var dLoi2 = document.getElementById('d-loi').value;
      var kq2 = HanhDong.duyet(n, v, dLoi2 || 'Đạt', bayGio());
      if (!kq2.ok) { veChiTiet(kq2.loi, { dLoi: dLoi2 }); return; }
      if (!luu()) return;
      bao('Việc đã xong.');
      ve(); return;
    }
    if (hd === 'bat-sua') {
      var dLoi3 = document.getElementById('d-loi').value;
      var kq3 = HanhDong.yeuCauSua(n, v, dLoi3, bayGio());
      if (!kq3.ok) { veChiTiet(kq3.loi, { dLoi: dLoi3 }); return; }
      if (!luu()) return;
      bao('Đã gửi yêu cầu sửa cho ' + tenNguoi(v.nguoiPhuTrach) + '.');
      ve(); return;
    }
    if (hd === 'ghi-chu') {
      var gc4 = document.getElementById('gc-noi-dung').value;
      var kq4 = HanhDong.ghiChu(n, v, gc4, bayGio());
      if (!kq4.ok) { veChiTiet(kq4.loi, { gcNoiDung: gc4 }); return; }
      if (!luu()) return;
      bao('Đã ghi vào trao đổi.');
      ve(); return;
    }
    if (hd === 'luu-sua') {
      var sua5 = {
        tenViec: document.getElementById('s-ten').value,
        hangMuc: document.getElementById('s-hang-muc').value,
        nguoiPhuTrach: document.getElementById('s-nguoi').value,
        han: document.getElementById('s-han').value
      };
      var kq5 = HanhDong.suaViec(n, v, sua5, bayGio(), s.duLieu.nguoi);
      if (!kq5.ok) {
        veChiTiet(kq5.loi, { sTen: sua5.tenViec, sHangMuc: sua5.hangMuc, sNguoi: sua5.nguoiPhuTrach, sHan: sua5.han });
        return;
      }
      if (!luu()) return;
      bao(kq5.soChoDoi ? 'Đã lưu ' + kq5.soChoDoi + ' chỗ sửa.' : 'Không có gì thay đổi.');
      ve(); return;
    }
    if (hd === 'xoa-viec') {
      if (!window.confirm('Xoá việc này vào thùng rác? Giữ 30 ngày, lấy lại được.')) return;
      var kq6 = HanhDong.xoa(n, v, bayGio());
      if (!kq6.ok) { bao(kq6.loi.join('; '), true); return; }
      if (!luu()) return;
      bao('Đã xoá vào thùng rác.');
      s.trang = 'trangChinh'; ve(); return;
    }
    if (hd === 'lay-lai') {
      var v2 = viecTheoId(el.getAttribute('data-id'));
      var kq7 = HanhDong.layLaiTuThungRac(n, v2, bayGio());
      if (!kq7.ok) { bao(kq7.loi.join('; '), true); return; }
      if (!luu()) return;
      bao('Đã lấy lại việc.');
      ve(); return;
    }

    if (hd === 'luu-nguong') {
      var a = Number(document.getElementById('c-cho-duyet').value);
      var b = Number(document.getElementById('c-chua-sua').value);
      if (!(a >= 1) || !(b >= 1)) { bao('Hai con số phải từ 1 ngày trở lên.', true); return; }
      s.duLieu.caiDat.nguongChoDuyet = a;
      s.duLieu.caiDat.nguongChuaSua = b;
      if (!luu()) return;
      bao('Đã lưu. Nhãn cảnh báo tính lại theo con số mới.');
      ve(); return;
    }
    if (hd === 'them-hang-muc') {
      var ten = (document.getElementById('c-hang-muc-moi').value || '').trim();
      if (!ten) { bao('Chưa ghi tên hạng mục.', true); return; }
      if (s.duLieu.caiDat.hangMuc.indexOf(ten) >= 0) { bao('Hạng mục này đã có.', true); return; }
      s.duLieu.caiDat.hangMuc.push(ten);
      if (!luu()) return;
      bao('Đã thêm hạng mục ' + ten + '.');
      ve(); return;
    }
    if (hd === 'xoa-hang-muc') {
      var ten2 = el.getAttribute('data-ten');
      var dung = s.duLieu.viecs.filter(function (x) { return !x.daXoa && x.hangMuc === ten2; }).length;
      if (dung) { bao('Còn ' + dung + ' việc đang dùng hạng mục này, đổi hạng mục của chúng trước đã.', true); return; }
      if (s.duLieu.caiDat.hangMuc.length <= 1) { bao('Phải còn ít nhất một hạng mục.', true); return; }
      s.duLieu.caiDat.hangMuc = s.duLieu.caiDat.hangMuc.filter(function (m) { return m !== ten2; });
      if (!luu()) return;
      bao('Đã bỏ hạng mục ' + ten2 + '.');
      ve(); return;
    }
    if (hd === 'them-nguoi') {
      var tenN = (document.getElementById('c-ten-moi').value || '').trim();
      var vaiN = document.getElementById('c-vai-moi').value;
      if (!tenN) { bao('Chưa ghi tên người.', true); return; }
      s.duLieu.nguoi.push({ id: 'n' + Date.now().toString(36), ten: tenN, vai: vaiN, dangDung: true });
      if (!luu()) return;
      bao('Đã thêm ' + tenN + '.');
      ve(); return;
    }
    if (hd === 'doi-dang-dung') {
      var ngD = nguoiTheoId(el.getAttribute('data-id'));
      if (ngD.dangDung !== false) {
        var conViec = s.duLieu.viecs.filter(function (x) {
          return !x.daXoa && ((QuyTac.dangChay(x) && x.nguoiPhuTrach === ngD.id) ||
            (x.nguoiGiao === ngD.id && x.trangThai === QuyTac.TRANG_THAI.DA_NOP));
        }).length;
        if (conViec) {
          bao('Còn ' + conViec + ' việc đang gắn với ' + ngD.ten +
            ', chuyển sang người khác hoặc duyệt xong trước đã.', true);
          return;
        }
      }
      ngD.dangDung = (ngD.dangDung === false);
      if (!luu()) return;
      bao(ngD.dangDung ? 'Đã bật lại ' + ngD.ten + '.' : 'Đã tắt ' + ngD.ten + '.');
      ve(); return;
    }
    if (hd === 'tai-lai-sheet') { taiLaiTuBangTinh(true); return; }
    if (hd === 'luu-duong-dan') {
      var oDD = document.getElementById('c-duong-dan');
      var kqDD = LuuTru.datDuongDan(oDD ? oDD.value : '');
      if (!kqDD.ok) { bao(kqDD.loi, true); return; }
      if (!LuuTru.dangDungBangTinh()) { bao('Đã bỏ đường dẫn. App chỉ lưu trong máy này.'); ve(); return; }
      bao('Đã lưu đường dẫn, đang đọc bảng tính.');
      LuuTru.taiTuBangTinh(function (kq) {
        if (!kq.ok) { bao(kq.loi, true); ve(); return; }
        var coGi = (kq.duLieu.viecs || []).length;
        if (!coGi && (s.duLieu.viecs || []).length) {
          // Bảng tính trống mà máy này đang có việc: đẩy dữ liệu trong máy lên
          LuuTru.dayLenBangTinh(s.duLieu);
          bao('Bảng tính đang trống, app đang đẩy dữ liệu trong máy này lên đó.');
          ve(); return;
        }
        nhanDuLieuTuBangTinh(kq.duLieu);
        bao('Đã nối bảng tính, đọc được ' + coGi + ' việc.');
      });
      return;
    }
    if (hd === 'bo-duong-dan') {
      if (!window.confirm('Ngắt bảng tính? App sẽ chỉ lưu trong máy này, các máy khác không thấy việc anh làm nữa.')) return;
      LuuTru.datDuongDan('');
      bao('Đã ngắt bảng tính.');
      ve(); return;
    }
    if (hd === 'sao-luu') {
      var kq8 = LuuTru.saoLuuRaTep(s.duLieu);
      bao('Đã tải tệp sao lưu ' + kq8.ten + ' về máy.');
      return;
    }
    if (hd === 'chon-tep') { document.getElementById('tep-nap').click(); return; }
    if (hd === 'nap-mau') {
      if (LuuTru.dangDungBangTinh()) {
        bao('Đang nối bảng tính chung nên không nạp dữ liệu mẫu được. Dữ liệu giả sẽ lên bảng tính của cả nhóm. Muốn thử thì ngắt bảng tính trước.', true);
        return;
      }
      if (!window.confirm('Nạp dữ liệu mẫu sẽ thay toàn bộ dữ liệu đang có trong máy này. Làm tiếp?')) return;
      s.duLieu = DuLieuMau.tao();
      if (!luu()) return;
      bao('Đã nạp dữ liệu mẫu.');
      ve(); return;
    }
    if (hd === 'xoa-het') {
      if (!window.confirm('Xoá sạch toàn bộ dữ liệu trong máy này? Không lấy lại được, trừ khi anh đã sao lưu ra tệp.')) return;
      LuuTru.xoaSach();
      s.duLieu = LuuTru.duLieuRong();
      bao('Đã xoá sạch.');
      ve(); return;
    }
  }

  function doiVai(e) {
    var el = e.target;
    if (!el.getAttribute || el.getAttribute('data-hd') !== 'doi-vai') return;
    var ng = nguoiTheoId(el.getAttribute('data-id'));
    if (!ng) return;
    var cu = ng.vai;
    ng.vai = el.value;
    var conChu = s.duLieu.nguoi.filter(function (x) { return x.vai === 'chu' && x.dangDung !== false; }).length;
    if (!conChu) {
      ng.vai = cu;
      bao('Phải còn ít nhất một người giữ vai Chủ.', true);
      ve(); return;
    }
    if (!luu()) return;
    bao('Đã đổi vai của ' + ng.ten + ' thành ' + QuyTac.TEN_VAI[ng.vai] + '.');
    ve();
  }

  document.addEventListener('click', nut);
  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'tep-nap') {
      LuuTru.napTuTep(e.target.files[0], function (kq) {
        if (!kq.ok) { bao(kq.loi, true); return; }
        s.duLieu = kq.duLieu;
        if (!luu()) return;
        bao('Đã nạp lại dữ liệu từ tệp.');
        ve();
      });
      return;
    }
    doiVai(e);
  });

  LuuTru.datKhiDoiTrangThai(function () {
    if (toi()) veThanhTren();
  });

  ve();

  if (LuuTru.dangDungBangTinh()) {
    taiLaiTuBangTinh(false);
    window.setInterval(function () {
      if (trangChoTuTaiLai()) taiLaiTuBangTinh(false);
    }, 20000);
  }
})();
