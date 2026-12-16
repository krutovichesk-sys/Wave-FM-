/**
 * Приём голосов Wave TOP 40 · Итоги года 2026
 * Куда вставлять: Google Таблицы → Расширения → Apps Script → вставить этот код.
 * ВАЖНО: замените ПАРОЛЬ на свой длинный пароль — по нему вы увидите количество голосов.
 */
var KEY = 'ЗАМЕНИТЕ_НА_СВОЙ_ПАРОЛЬ';

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('votes');
  if (!sh) { sh = ss.insertSheet('votes'); sh.appendRow(['visitor', 'track', 'value', 'time']); }
  return sh;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Голос посетителя: один голос за трек с одного устройства, повторное нажатие снимает голос
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents);
    var v = String(d.v || '').slice(0, 40), t = parseInt(d.t, 10), x = d.x ? 1 : 0;
    if (!v || !(t >= 1 && t <= 100)) return out_({ ok: false });
    var sh = sheet_(), vals = sh.getDataRange().getValues(), row = -1;
    for (var i = 1; i < vals.length; i++) {
      if (vals[i][0] === v && Number(vals[i][1]) === t) { row = i + 1; break; }
    }
    if (row > 0) sh.getRange(row, 3, 1, 2).setValues([[x, new Date()]]);
    else sh.appendRow([v, t, x, new Date()]);
    return out_({ ok: true });
  } finally { lock.releaseLock(); }
}

// Итоги видны только с паролем: ?action=stats&key=ПАРОЛЬ
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action !== 'stats' || p.key !== KEY) return out_({ ok: false });
  var vals = sheet_().getDataRange().getValues(), c = {}, total = 0;
  for (var i = 1; i < vals.length; i++) {
    if (Number(vals[i][2]) === 1) { c[vals[i][1]] = (c[vals[i][1]] || 0) + 1; total++; }
  }
  return out_({ ok: true, total: total, counts: c });
}
