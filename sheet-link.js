(function(root){
function normalize(value,gid=''){
 const u=new URL(String(value).trim());if(u.protocol!=='https:'||u.username||u.password)throw Error('Gunakan link HTTPS tanpa username/password.');
 if(u.hostname==='docs.google.com'){
  const pub=u.pathname.match(/^\/spreadsheets\/d\/e\/([\w-]+)\/(?:pubhtml|pub)$/);
  const doc=u.pathname.match(/^\/spreadsheets\/d\/([\w-]+)(?:\/|$)/);
  const selected=String(gid).trim()||u.searchParams.get('gid')||new URLSearchParams(u.hash.slice(1)).get('gid')||'0';
  if(!/^\d+$/.test(selected))throw Error('GID sheet harus angka.');
  if(pub)return 'https://docs.google.com/spreadsheets/d/e/'+pub[1]+'/pub?output=csv&single=true&gid='+selected;
  if(doc)return 'https://docs.google.com/spreadsheets/d/'+doc[1]+'/export?format=csv&gid='+selected;
  throw Error('Link Google Sheets tidak dikenali.');
 }
 if(!/\.(csv|xlsx)$/i.test(u.pathname))throw Error('Untuk sumber lain gunakan link langsung berakhiran .csv atau .xlsx, bukan halaman preview.');
 return u.href;
}
root.SheetLink={normalize};
})(globalThis);
