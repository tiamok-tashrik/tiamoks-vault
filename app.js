'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const csv = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
const seven = v => [...new Set(String(v).match(/\b\d{7}\b/g) || [])];
const dateLabel = v => { const d = new Date(v); return Number.isNaN(d.getTime()) ? 'Unknown date' : d.toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'}); };
let db, search = '', toastTimer, ocrPromise;

function toast(message) {
  const el = $('#toast'); el.textContent = message; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}
function setTheme(value) {
  document.documentElement.dataset.theme = value;
  try { localStorage.setItem('tiamok-vault-theme', value); } catch {}
  $('#theme-label').textContent = value === 'dark' ? 'Dark' : 'Light';
}
function openDB() {
  return new Promise((resolve,reject) => {
    const req = indexedDB.open('tiamoks_vault',1);
    req.onupgradeneeded = () => {
      const d = req.result;
      if (!d.objectStoreNames.contains('bonds')) d.createObjectStore('bonds',{keyPath:'num'});
      if (!d.objectStoreNames.contains('draws')) d.createObjectStore('draws',{keyPath:'id',autoIncrement:true});
    };
    req.onsuccess = () => { db = req.result; db.onversionchange = () => db.close(); resolve(db); };
    req.onerror = () => reject(req.error || new Error('Could not open local storage.'));
    req.onblocked = () => reject(new Error('Close other TIAMOK VAULT tabs and reload.'));
  });
}
function readAll(name) {
  return new Promise((resolve,reject) => {
    const req = db.transaction(name,'readonly').objectStore(name).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}
function write(stores, action) {
  return new Promise((resolve,reject) => {
    const tx = db.transaction(stores,'readwrite');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Storage operation failed.'));
    tx.onabort = () => reject(tx.error || new Error('Storage operation cancelled.'));
    action(tx);
  });
}
const findMatches = (results,bonds) => {
  const saved = new Set(bonds.map(x => x.num));
  return results.filter(x => saved.has(x.num));
};
async function updateStats() {
  const [bonds,draws] = await Promise.all([readAll('bonds'),readAll('draws')]);
  $('#stat-bonds').textContent = bonds.length.toLocaleString();
  $('#stat-draws').textContent = draws.length.toLocaleString();
  $('#stat-matches').textContent = draws.reduce((n,d) => n + findMatches(d.results || [],bonds).length,0).toLocaleString();
}
const heading = (title,desc) => '<div class="panel-head"><div><h2>' + esc(title) + '</h2><p class="sub">' + esc(desc) + '</p></div></div>';

function paintBondList(bonds) {
  const items = bonds.filter(x => x.num.includes(search));
  $('#bond-list').innerHTML = items.length
    ? items.map(x => '<span class="bond-chip">' + esc(x.num) + '<button class="chip-delete" type="button" data-remove="' + esc(x.num) + '" aria-label="Delete bond ' + esc(x.num) + '">×</button></span>').join('')
    : '<div class="empty">No saved bonds match this search.</div>';
  $$('[data-remove]').forEach(button => button.onclick = async () => {
    const num = button.dataset.remove;
    if (!confirm('Delete bond ' + num + '?')) return;
    try { await write('bonds',tx => tx.objectStore('bonds').delete(num)); toast('Bond deleted.'); await showBonds(); await updateStats(); }
    catch (e) { toast(e.message || 'Could not delete this bond.'); }
  });
}
async function showBonds() {
  const bonds = (await readAll('bonds')).sort((a,b) => a.num.localeCompare(b.num));
  $('#view').innerHTML =
    '<section class="panel">' + heading('Add bond numbers','Enter one or more seven-digit numbers. Duplicate numbers are ignored.') +
    '<label for="bond-input">Bond numbers</label><textarea id="bond-input" inputmode="numeric" placeholder="1234567&#10;7654321"></textarea>' +
    '<div class="actions"><button class="btn" id="save-bonds" type="button">＋ Save bond numbers</button></div>' +
    '<p class="sub">Your numbers are stored in this browser on this device.</p></section>' +
    '<section class="panel">' + heading('Your bond collection',bonds.length.toLocaleString() + ' saved number(s)') +
    '<label for="bond-search">Search bond numbers</label><input id="bond-search" type="search" inputmode="numeric" placeholder="Enter digits to filter" value="' + esc(search) + '">' +
    '<div class="bond-list" id="bond-list"></div></section>';
  paintBondList(bonds);
  $('#bond-search').oninput = e => {
    search = e.target.value.replace(/\D/g,''); const pos = e.target.selectionStart;
    paintBondList(bonds); $('#bond-search').focus(); $('#bond-search').setSelectionRange(pos,pos);
  };
  $('#save-bonds').onclick = async () => {
    const tokens = $('#bond-input').value.match(/\d+/g) || [];
    const valid = [...new Set(tokens.filter(n => /^\d{7}$/.test(n)))];
    const saved = new Set(bonds.map(x => x.num));
    const fresh = valid.filter(n => !saved.has(n));
    if (!fresh.length) return toast('Enter new seven-digit bond numbers to save.');
    try {
      await write('bonds',tx => fresh.forEach(num => tx.objectStore('bonds').put({num,added:Date.now()})));
      search = ''; toast('Saved ' + fresh.length + ' bond number(s).'); await showBonds(); await updateStats();
    } catch (e) { toast(e.message || 'Could not save bond numbers.'); }
  };
}

async function recognizeImage(file,status) {
  if (!window.Tesseract) {
    if (!ocrPromise) ocrPromise = new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
      script.onload = () => resolve(window.Tesseract);
      script.onerror = () => reject(new Error('OCR needs internet access the first time. You can type the numbers instead.'));
      document.head.appendChild(script);
    });
    await ocrPromise;
  }
  const worker = await window.Tesseract.createWorker('eng',1,{logger:m => {
    if (m.status === 'recognizing text') status.textContent = 'Reading image… ' + Math.round(m.progress * 100) + '%';
  }});
  try {
    await worker.setParameters({tessedit_char_whitelist:'0123456789 ',tessedit_pageseg_mode:'6'});
    return (await worker.recognize(file)).data.text || '';
  } finally { await worker.terminate(); }
}
async function showCheck() {
  $('#view').innerHTML =
    '<section class="panel">' + heading('Check a prize bond draw','Paste winning numbers or import an image, text, or CSV file.') +
    '<label for="draw-input">Winning numbers</label><textarea id="draw-input" placeholder="Paste seven-digit winning numbers, one per line"></textarea>' +
    '<label for="draw-files">Import result file or image</label><input id="draw-files" type="file" accept="image/*,.txt,.csv,text/plain" multiple>' +
    '<p class="sub" id="ocr-status" aria-live="polite">OCR runs in your browser. Review extracted numbers before checking.</p>' +
    '<div class="actions"><button class="btn" id="run-check" type="button">⌕ Check my bonds</button></div></section><section id="draw-result" aria-live="polite"></section>';
  $('#draw-files').onchange = async e => {
    let text = $('#draw-input').value; const files = [...e.target.files]; const status = $('#ocr-status');
    for (const file of files) {
      try {
        text += '\n' + (file.type.startsWith('image/') ? await recognizeImage(file,status) : await file.text());
      } catch (error) { status.textContent = error.message || 'Could not read this file.'; }
    }
    $('#draw-input').value = text;
    if (files.length) status.textContent += ' Review the extracted numbers before checking.';
    e.target.value = '';
  };
  $('#run-check').onclick = async () => {
    const numbers = seven($('#draw-input').value);
    if (!numbers.length) { $('#draw-result').innerHTML = '<div class="panel"><div class="notice warning">No seven-digit numbers were found.</div></div>'; return; }
    try {
      const bonds = await readAll('bonds');
      const found = findMatches(numbers.map(num => ({num})),bonds);
      const draw = {name:'Draw checked ' + dateLabel(Date.now()),date:new Date().toISOString().slice(0,10),results:numbers.map(num => ({num})),created:Date.now()};
      await write('draws',tx => tx.objectStore('draws').add(draw));
      $('#draw-result').innerHTML = '<section class="panel"><div class="notice ' + (found.length ? 'success' : '') + '">' +
        (found.length ? '✓ ' + found.length + ' matching bond number(s) found.' : 'No matches found in your saved bonds.') +
        ' Checked ' + numbers.length + ' unique number(s).</div>' +
        found.map(x => '<div class="result"><span class="result-number">' + esc(x.num) + '</span><span class="result-prize">Match in your collection</span></div>').join('') +
        '<p class="sub">Saved to your local history. Confirm all winning numbers with the official draw publication.</p></section>';
      toast('Draw check saved.'); await updateStats();
    } catch (e) { toast(e.message || 'Could not save this draw check.'); }
  };
}
function download(name,content,type) {
  const url = URL.createObjectURL(new Blob([content],{type}));
  const link = document.createElement('a'); link.href = url; link.download = name;
  document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url),1000);
}
async function showHistory() {
  const [draws,bonds] = await Promise.all([readAll('draws'),readAll('bonds')]);
  draws.sort((a,b) => (b.created || 0) - (a.created || 0));
  $('#view').innerHTML = '<section class="panel">' + heading('Draw history','Previous checks saved on this device.') +
    (draws.length ? draws.map(draw => {
      const found = findMatches(draw.results || [],bonds);
      return '<article class="history-card"><div class="history-title"><span>' + esc(draw.name || 'Prize bond draw') + '</span><span>' + esc(dateLabel(draw.created || draw.date)) + '</span></div>' +
        '<div class="history-meta">' + (draw.results || []).length + ' winning number(s) · ' + found.length + ' current match(es)</div>' +
        found.map(x => '<div class="result"><span class="result-number">' + esc(x.num) + '</span><span class="result-prize">Saved bond</span></div>').join('') +
        '<div class="actions"><button class="btn secondary" data-export="' + Number(draw.id) + '" type="button">Export CSV</button><button class="btn danger" data-delete="' + Number(draw.id) + '" type="button">Delete</button></div></article>';
    }).join('') : '<div class="empty">No draw checks yet.</div>') + '</section>';
  $$('[data-delete]').forEach(button => button.onclick = async () => {
    if (!confirm('Delete this draw record?')) return;
    try { await write('draws',tx => tx.objectStore('draws').delete(Number(button.dataset.delete))); toast('Draw deleted.'); await showHistory(); await updateStats(); }
    catch (e) { toast(e.message || 'Could not delete this draw.'); }
  });
  $$('[data-export]').forEach(button => button.onclick = () => {
    const draw = draws.find(x => x.id === Number(button.dataset.export)); if (!draw) return;
    const saved = new Set(bonds.map(x => x.num));
    const rows = [['Number','In my collection'],...(draw.results || []).map(x => [x.num,saved.has(x.num) ? 'YES' : 'NO'])];
    download('tiamok-vault-draw-' + draw.id + '.csv',rows.map(row => row.map(csv).join(',')).join('\n'),'text/csv;charset=utf-8');
  });
}
function validateBackup(data) {
  if (!data || data.v !== 1 || !Array.isArray(data.bonds) || !Array.isArray(data.draws)) throw new Error('Unsupported TIAMOK VAULT backup file.');
  const bonds = data.bonds.map(item => {
    if (!item || !/^\d{7}$/.test(String(item.num || ''))) throw new Error('Backup contains an invalid bond number.');
    return {num:String(item.num),added:Number(item.added) || Date.now()};
  });
  const draws = data.draws.map(item => {
    if (!item || !Array.isArray(item.results)) throw new Error('Backup contains an invalid draw record.');
    const results = item.results.map(result => {
      if (!result || !/^\d{7}$/.test(String(result.num || ''))) throw new Error('Backup contains an invalid draw number.');
      return {num:String(result.num)};
    });
    return {...(Number.isInteger(item.id) && item.id > 0 ? {id:item.id} : {}),name:String(item.name || 'Imported draw').slice(0,120),date:String(item.date || '').slice(0,10),results,created:Number(item.created) || Date.now()};
  });
  return {bonds:[...new Map(bonds.map(item => [item.num,item])).values()],draws};
}
async function showBackup() {
  $('#view').innerHTML =
    '<section class="panel">' + heading('Backup your vault','Download a copy of your bond list and draw history.') +
    '<div class="notice warning">Your records stay in this browser. Clearing site data or changing devices can remove them. Make backups regularly.</div>' +
    '<div class="actions"><button class="btn" id="backup-json" type="button">↓ Download JSON backup</button><button class="btn secondary" id="backup-csv" type="button">Export bonds CSV</button></div></section>' +
    '<section class="panel">' + heading('Restore from backup','Restoring replaces the current bond list and draw history.') +
    '<label for="restore-file">Choose a backup JSON file</label><input id="restore-file" type="file" accept=".json,application/json"><p class="sub">Only import a backup file you trust.</p></section>' +
    '<section class="panel">' + heading('Clear local data','Permanently remove all bond numbers and draw history from this browser.') +
    '<button class="btn danger" id="clear-vault" type="button">Erase all vault data</button></section>';
  $('#backup-json').onclick = async () => {
    const [bonds,draws] = await Promise.all([readAll('bonds'),readAll('draws')]);
    download('tiamok-vault-backup.json',JSON.stringify({v:1,exportedAt:new Date().toISOString(),bonds,draws},null,2),'application/json');
    toast('Backup downloaded.');
  };
  $('#backup-csv').onclick = async () => {
    const bonds = (await readAll('bonds')).sort((a,b) => a.num.localeCompare(b.num));
    download('tiamok-vault-bonds.csv',['Number',...bonds.map(x => x.num)].map(csv).join('\n'),'text/csv;charset=utf-8');
    toast('Bond list exported.');
  };
  $('#restore-file').onchange = async e => {
    const file = e.target.files?.[0]; if (!file) return;
    try {
      const data = validateBackup(JSON.parse(await file.text()));
      if (!confirm('Restore this backup? Your current vault data will be replaced.')) return;
      await write(['bonds','draws'],tx => {
        const b = tx.objectStore('bonds'), d = tx.objectStore('draws');
        b.clear(); d.clear(); data.bonds.forEach(x => b.put(x)); data.draws.forEach(x => d.put(x));
      });
      toast('Backup restored.'); await updateStats(); await showBackup();
    } catch (error) { toast(error.message || 'Could not restore this backup.'); }
    finally { e.target.value = ''; }
  };
  $('#clear-vault').onclick = async () => {
    if (!confirm('Erase all saved bonds and draw records? This cannot be undone.')) return;
    try {
      await write(['bonds','draws'],tx => { tx.objectStore('bonds').clear(); tx.objectStore('draws').clear(); });
      search = ''; toast('Vault data erased.'); await updateStats(); await showBackup();
    } catch (e) { toast(e.message || 'Could not clear local data.'); }
  };
}
async function navigate(tab) {
  $$('.tab').forEach(button => button.setAttribute('aria-selected',String(button.dataset.tab === tab)));
  try {
    if (tab === 'bonds') await showBonds();
    else if (tab === 'check') await showCheck();
    else if (tab === 'history') await showHistory();
    else if (tab === 'backup') await showBackup();
    await updateStats();
  } catch (e) { $('#view').innerHTML = '<section class="panel"><div class="notice warning">' + esc(e.message || 'Could not load the vault.') + '</div></section>'; }
}
$$('.tab').forEach(button => button.addEventListener('click',() => navigate(button.dataset.tab)));
$('#theme-toggle').addEventListener('click',() => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
let savedTheme; try { savedTheme = localStorage.getItem('tiamok-vault-theme'); } catch {}
setTheme(savedTheme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
(async () => {
  try { await openDB(); await navigate('bonds'); if (navigator.storage?.persist) navigator.storage.persist().catch(() => {}); }
  catch (e) { $('#view').innerHTML = '<section class="panel"><h2>Could not open your vault</h2><p class="sub">' + esc(e.message || 'This browser may not support local storage.') + '</p><p class="sub">Try a current browser over HTTPS or localhost.</p></section>'; }
})();
if ('serviceWorker' in navigator && location.protocol === 'https:') window.addEventListener('load',() => navigator.serviceWorker.register('./sw.js').catch(() => {}));
