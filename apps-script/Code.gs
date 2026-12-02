/**
 * Backend cho web Feedback Lớp Đánh giá tác động (NCS).
 * Dán file này vào Extensions > Apps Script của Google Sheet lưu feedback,
 * rồi Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 *
 * Mật khẩu chỉ nằm ở đây (phía server), không nằm trong code web công khai.
 */
const PASSWORD = 'DAT_MAT_KHAU_O_DAY'; // đổi thành mật khẩu thật khi dán vào Apps Script, KHÔNG commit mật khẩu thật
const SHEET_NAME = 'Feedback';
const HEADERS = [
  'Thời gian', 'Tên', 'Ẩn danh', 'Đánh giá (1-5)',
  'Điều hữu ích nhất', 'Điều cần cải thiện', 'Góp ý khác'
];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Cắt độ dài. Cột được đặt định dạng text (@) nên không bị hiểu thành công thức/ngày.
function clean_(v, max) {
  return String(v == null ? '' : v).trim().slice(0, max);
}

function doGet() {
  return json_({ ok: true, msg: 'Feedback API is running' });
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad_json' });
  }
  if (!body || typeof body !== 'object') return json_({ ok: false, error: 'bad_json' });

  // ---- Đọc feedback (cần mật khẩu) ----
  if (body.action === 'read') {
    if (body.password !== PASSWORD) {
      Utilities.sleep(800); // làm chậm đoán mật khẩu
      return json_({ ok: false, error: 'wrong_password' });
    }
    const sh = getSheet_();
    const n = sh.getLastRow();
    const rows = n > 1 ? sh.getRange(2, 1, n - 1, HEADERS.length).getValues() : [];
    const items = rows.map(function (r) {
      return {
        time: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
        name: String(r[1]),
        anonymous: r[2] === 'Có',
        rating: r[3] === '' ? null : Number(r[3]),
        useful: String(r[4]),
        improve: String(r[5]),
        other: String(r[6])
      };
    });
    return json_({ ok: true, items: items });
  }

  // ---- Gửi feedback ----
  const name = clean_(body.name, 100);
  const anonymous = body.anonymous === true || !name;
  let rating = Math.round(Number(body.rating));
  if (!(rating >= 1 && rating <= 5)) rating = '';
  const useful = clean_(body.useful, 5000);
  const improve = clean_(body.improve, 5000);
  const other = clean_(body.other, 5000);
  if (!useful && !improve && !other && rating === '') {
    return json_({ ok: false, error: 'empty' });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = getSheet_();
    const r = sh.getLastRow() + 1;
    sh.getRange(r, 1).setValue(new Date());
    sh.getRange(r, 2, 1, 6).setNumberFormat('@').setValues([[
      anonymous ? 'Ẩn danh' : name,
      anonymous ? 'Có' : 'Không',
      String(rating), useful, improve, other
    ]]);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}
