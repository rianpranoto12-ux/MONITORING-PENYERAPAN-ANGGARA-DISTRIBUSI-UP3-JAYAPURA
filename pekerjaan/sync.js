const SHEET_CONFIG_KEY='angdist-sheet-pekerjaan-manual-v1';
let sheetConfig=null,sheetPreview=null;
try{sheetConfig=JSON.parse(localStorage.getItem(SHEET_CONFIG_KEY)||'null');if(sheetConfig)sheetConfig={...sheetConfig,enabled:false}}catch{}
function syncStatus(t){$('sheetSyncStatus').textContent=t}
function readSheetConfig(){return {url:$('sheetUrl').value.trim(),gid:$('sheetGid').value.trim(),sheet:$('sheetTab').value.trim(),mode:$('sheetMode').value,enabled:false}}
function validateSheetConfig(c){SheetLink.normalize(c.url,c.gid);if(!['upsert','replace'].includes(c.mode))throw Error('Mode pembaruan tidak valid.');return c}
function mergeSheet(records,config){const next=structuredClone(db),old=new Map(db.records.map(r=>[r.id,r]));
 const merged=records.map(r=>{const x={...r};for(const k of ['analysis','evaluation','action','pic','due'])if(!x[k])x[k]=old.get(r.id)?.[k]||'';return x});
 if(config.mode==='replace')next.records=merged;else{const m=new Map(db.records.map(r=>[r.id,r]));for(const r of merged)m.set(r.id,r);next.records=[...m.values()]}
 validateRecords(next.records);next.source='Spreadsheet online';return next;
}
async function getSheetRows(c){const url=SheetLink.normalize(c.url,c.gid);let response;
 try{response=await fetch(!localMode&&new URL(url).hostname==='docs.google.com'?'/api/sheet-source?url='+encodeURIComponent(url):url,{cache:'no-store',...((!localMode&&new URL(url).hostname==='docs.google.com')?{}:{credentials:'omit'}),signal:AbortSignal.timeout(25000)})}catch{throw Error('Link tidak dapat diakses. Periksa akses file dan CORS. Coba link CSV terpublikasi atau hosting Node.js.');}
 if(!response.ok){const detail=!localMode?await response.text():'';throw Error('Sumber gagal (HTTP '+response.status+'). '+(detail.slice(0,300)||'Periksa akses tanpa login dan GID tab.'));}
 if(Number(response.headers.get('content-length')||0)>10000000)throw Error('Ukuran sumber melebihi 10 MB.');
 const reader=response.body.getReader();let chunks=[],size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>10000000){await reader.cancel();throw Error('Ukuran sumber melebihi 10 MB.')}chunks.push(value)}const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
 if(/\.xlsx(?:\?|$)/i.test(url)||response.headers.get('content-type')?.includes('spreadsheetml')){const sheets=await readXlsx(bytes.buffer);const name=c.sheet||(Object.keys(sheets).includes('DATA_TAGIHAN')?'DATA_TAGIHAN':Object.keys(sheets).includes('Template_Import_Kosong')?'Template_Import_Kosong':Object.keys(sheets).includes('Sheet1')?'Sheet1':Object.keys(sheets)[0]);if(!sheets[name])throw Error('Nama sheet XLSX tidak ditemukan: '+name);return rowsToRecords(sheets[name]);}
 let text;try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}catch{text=new TextDecoder('windows-1252').decode(bytes)}if(/^\s*(?:<!doctype|<html)/i.test(text))throw Error('Link mengembalikan halaman HTML/login. Gunakan link unduh CSV yang bisa diakses.');return rowsToRecords(parseCSV(text));
}

function openSheetSettings(){const c=sheetConfig||{url:'',gid:'',sheet:'DATA_TAGIHAN',mode:'upsert'};$('sheetUrl').value=c.url;$('sheetGid').value=c.gid;$('sheetTab').value=c.sheet;$('sheetPreview').textContent='Klik Ambil data & pratinjau. Data dashboard belum berubah sampai Anda menekan Terapkan pembaruan.';sheetPreview=null;$('sheetMode').value=c.mode;$('sheetApply').disabled=true;$('sheetDialog').showModal()}
$('sheetSettingsBtn').onclick=openSheetSettings;
$('sheetRefresh').onclick=()=>{openSheetSettings();if(sheetConfig)$('sheetTest').click()};
for(const id of ['sheetUrl','sheetGid','sheetTab','sheetMode'])$(id).addEventListener('input',()=>{sheetPreview=null;$('sheetApply').disabled=true});
$('sheetTest').onclick=async()=>{const button=$('sheetTest');button.disabled=true;$('sheetApply').disabled=true;try{const c=validateSheetConfig(readSheetConfig()),rows=await getSheetRows(c),next=mergeSheet(rows,c),s=stats(next.records);sheetPreview={config:c,rows};$('sheetPreview').textContent='Sumber valid: '+rows.length+' pekerjaan. Setelah pembaruan: '+s.count+' pekerjaan, '+rp(s.total)+'. '+(c.mode==='replace'?'ID yang tidak ada di sumber akan dihapus. ':'ID lama yang tidak ada di sumber tetap disimpan. ')+'Catatan manual yang kosong di sumber dipertahankan. Periksa pratinjau lalu tekan Terapkan pembaruan.';$('sheetApply').disabled=false}catch(e){sheetPreview=null;$('sheetPreview').textContent=e.message}finally{button.disabled=false}};
$('sheetApply').onclick=async()=>{if(!sheetPreview)return;$('sheetApply').disabled=true;try{const c=sheetPreview.config;if(!localMode){const current=await dataRequest();db=current.data;revision=current.revision}const next=mergeSheet(sheetPreview.rows,c);await save(next,'Update manual dari spreadsheet / '+c.mode);sheetConfig=c;localStorage.setItem(SHEET_CONFIG_KEY,JSON.stringify(c));$('sheetDialog').close();render();syncStatus('Terakhir diperbarui manual: '+new Date().toLocaleString('id-ID',{timeZone:'Asia/Jayapura'})+' WIT');toast('Data dari link berhasil diterapkan.')}catch(e){toast(e.message);$('sheetApply').disabled=false}};
syncStatus(sheetConfig?'Link tersimpan. Klik Update dari link untuk mengambil data terbaru.':'Update manual. Link belum diatur.');
