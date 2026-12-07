/**
 * SNIPERS — Database Spreadsheet (Google Apps Script Web App)
 * -----------------------------------------------------------
 * Backend database untuk SNIPERS Web (versi Cloudflare).
 * Protokol sama persis dengan aplikasi Android SNIPERS (GasApiClient):
 *   GET  ?action=ping&secret=KEY           -> tes koneksi
 *   GET  ?action=pullState&secret=KEY      -> ambil semua data dari Spreadsheet
 *   POST {action:"syncFullState", secret, pegawai[], layanan[],
 *         bezeting[], pltList[], holidays[], config} -> simpan semua data
 *   POST {action:"sendEmail", secret, to, subject, body} -> kirim email (opsional)
 *
 * Data disimpan di Spreadsheet ini pada sheet:
 *   Pegawai | Layanan | Bezeting | Plt | Holidays | Config | Log
 *
 * Cara pasang: lihat PANDUAN.md (ringkas: Extensions > Apps Script,
 * hapus isi editor, paste file ini, Deploy > Web app,
 * Execute as: Me, Who has access: Anyone, salin URL /exec).
 */

// Ganti dengan kunci rahasia Anda sendiri, lalu isi kunci yang SAMA
// di SNIPERS Web: Pusat Utilitas > Sinkronisasi Spreadsheet.
var SECRET_KEY = 'SIASN-SECRET-2026';

var SHEETS = {
  pegawai: 'Pegawai',
  layanan: 'Layanan',
  bezeting: 'Bezeting',
  pltList: 'Plt',
  holidays: 'Holidays'
};

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.secret !== SECRET_KEY) return jsonOut({ ok: false, error: 'Secret Key tidak cocok.' });
  if (p.action === 'ping') {
    return jsonOut({ ok: true, message: 'Koneksi Web App GAS aktif! Spreadsheet: ' + SpreadsheetApp.getActiveSpreadsheet().getName() });
  }
  if (p.action === 'pullState') {
    return jsonOut(readAll_());
  }
  return jsonOut({ ok: false, error: 'Action tidak dikenal: ' + p.action });
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonOut({ ok: false, error: 'Body bukan JSON valid.' });
  }
  if (body.secret !== SECRET_KEY) return jsonOut({ ok: false, error: 'Secret Key tidak cocok.' });

  if (body.action === 'syncFullState') {
    writeCollection_(SHEETS.pegawai, body.pegawai || []);
    writeCollection_(SHEETS.layanan, body.layanan || []);
    writeCollection_(SHEETS.bezeting, body.bezeting || []);
    writeCollection_(SHEETS.pltList, body.pltList || []);
    writeCollection_(SHEETS.holidays, body.holidays || []);
    writeConfig_(body.config || {});
    log_('syncFullState: ' + (body.pegawai || []).length + ' pegawai, ' +
         (body.layanan || []).length + ' layanan, ' +
         (body.bezeting || []).length + ' bezeting, ' +
         (body.pltList || []).length + ' plt, ' +
         (body.holidays || []).length + ' holidays');
    return jsonOut({ ok: true, message: 'Data berhasil disimpan ke Google Sheets!' });
  }

  if (body.action === 'sendEmail') {
    if (!body.to || !body.subject) return jsonOut({ ok: false, error: 'to/subject kosong.' });
    MailApp.sendEmail(body.to, body.subject, body.body || '');
    log_('sendEmail ke ' + body.to + ': ' + body.subject);
    return jsonOut({ ok: true, message: 'Email terkirim.' });
  }

  return jsonOut({ ok: false, error: 'Action tidak dikenal: ' + body.action });
}

/* ---------------- penyimpanan ---------------- */

function sheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  return sh;
}

// Tulis ulang satu sheet dari array objek. Header = gabungan kunci objek,
// urutan mengikuti kemunculan pertama. Baris pertama selalu header.
function writeCollection_(name, rows) {
  var sh = sheet_(name);
  sh.clearContents();
  if (!rows || rows.length === 0) return;
  var headers = [];
  rows.forEach(function (r) {
    Object.keys(r).forEach(function (k) { if (headers.indexOf(k) === -1) headers.push(k); });
  });
  var values = [headers];
  rows.forEach(function (r) {
    values.push(headers.map(function (h) {
      var v = r[h];
      if (v === null || v === undefined) return '';
      if (typeof v === 'object') return JSON.stringify(v);
      return v;
    }));
  });
  sh.getRange(1, 1, values.length, headers.length).setValues(values);
  sh.setFrozenRows(1);
}

function readCollection_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  var data = sh.getDataRange().getValues();
  var headers = data[0];
  var out = [];
  for (var i = 1; i < data.length; i++) {
    var obj = {};
    headers.forEach(function (h, j) { if (h) obj[h] = data[i][j]; });
    out.push(obj);
  }
  return out;
}

function writeConfig_(config) {
  var sh = sheet_('Config');
  sh.clearContents();
  var rows = [['key', 'value']];
  Object.keys(config).forEach(function (k) {
    var v = config[k];
    rows.push([k, (v !== null && typeof v === 'object') ? JSON.stringify(v) : v]);
  });
  sh.getRange(1, 1, rows.length, 2).setValues(rows);
  sh.setFrozenRows(1);
}

function readConfig_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Config');
  if (!sh || sh.getLastRow() < 2) return {};
  var data = sh.getDataRange().getValues();
  var cfg = {};
  for (var i = 1; i < data.length; i++) {
    var raw = data[i][1];
    try { cfg[data[i][0]] = JSON.parse(raw); } catch (e) { cfg[data[i][0]] = raw; }
  }
  return cfg;
}

function readAll_() {
  return {
    ok: true,
    message: 'Data diambil dari Google Sheets.',
    pegawai: readCollection_(SHEETS.pegawai),
    layanan: readCollection_(SHEETS.layanan),
    bezeting: readCollection_(SHEETS.bezeting),
    pltList: readCollection_(SHEETS.pltList),
    holidays: readCollection_(SHEETS.holidays),
    config: readConfig_()
  };
}

function log_(msg) {
  var sh = sheet_('Log');
  sh.appendRow([new Date(), msg]);
}

/* ---------------- util ---------------- */

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
