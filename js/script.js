const KELAS = ['X RPL 1','X RPL 2','XI TKJ 1','XI TKJ 2','XII MM 1','XII MM 2'];
const POIN = {'Terlambat':5,'Bermain HP':10,'Tidak Memakai Seragam':15,'Membolos':20,'Perkelahian':50};

const AWAL = {
 masalah:[
  ['MK-041','2026-09-18','XI TKJ 1','Fasilitas','Proyektor kelas buram dan berkedip saat digunakan','Pak Hendra (Wali Kelas)','Proses'],
  ['MK-040','2026-09-17','XII MM 2','Disiplin','Siswa berisik di jam kosong mata pelajaran Matematika','Bu Retno','Selesai'],
  ['MK-039','2026-09-16','X RPL 2','Fasilitas','Pendingin ruangan (AC) bocor air menetes ke lantai','Rian (Ketua Kelas)','Menunggu'],
  ['MK-038','2026-09-15','XI TKJ 2','Kurikulum','Buku paket jaringan komputer kurang 5 eksemplar','Pak Ahmad','Selesai'],
  ['MK-037','2026-09-14','XII MM 1','Kebersihan','Tempat sampah pecah dan mengeluarkan bau kurang sedap','Siti (Seksi Kebersihan)','Proses']],
 pengaduan:[
  ['PD-082','2026-09-18','Aditya Pratama','XI TKJ 2','Sarpras','Kursi di baris belakang goyang dan paku menonjol membahayakan','Baru'],
  ['PD-081','2026-09-17','Siti Aminah','XII MM 1','Akademik','Jadwal ujian praktikum bentrok dengan kegiatan magang industri','Diproses'],
  ['PD-080','2026-09-15','Budi Santoso','X RPL 1','Lingkungan','Parkiran sepeda motor sangat padat dan tidak teratur menyulitkan keluar','Selesai'],
  ['PD-079','2026-09-14','Dewi Lestari','XI TKJ 1','Keamanan','Helm di area parkir timur dilaporkan hilang saat jam pulang','Diproses']],
 pelanggaran:[
  ['PL-102','2026-09-18','Farhan Hakim','XI TKJ 1','Membolos',20,'Pak Bambang (BK)'],
  ['PL-101','2026-09-17','Rizky Ramadhan','X RPL 2','Terlambat',5,'Bu Sri (Piket)'],
  ['PL-100','2026-09-16','Doni Setiawan','XII MM 2','Bermain HP',10,'Pak Ahmad'],
  ['PL-099','2026-09-15','Gilang Permana','XI TKJ 2','Perkelahian',50,'Pak Bambang (BK)'],
  ['PL-098','2026-09-14','Arya Wiguna','X RPL 1','Tidak Memakai Seragam',15,'Bu Sri (Piket)']],
 catatan:[
  ['CT-054','2026-09-18','Tindak Lanjut AC Bocor X RPL 2','Sudah dipanggil teknisi luar, perbaikan dijadwalkan sabtu ini.','Tindak Lanjut','Pak Hendra'],
  ['CT-053','2026-09-17','Sosialisasi Poin Pelanggaran','Dilakukan pengarahan khusus saat upacara senin mengenai akumulasi poin.','Umum','Bu Wahyu (Kepsek)'],
  ['CT-052','2026-09-16','Pengadaan Kursi Baru XI TKJ 2','3 unit kursi rusak berat dipindahkan ke gudang, diganti cadangan.','Fasilitas','Pak Sarpras'],
  ['CT-051','2026-09-15','Mediasi Pengaduan Helm Hilang','CCTV parkiran diperiksa, koordinasi dengan pihak penjaga gerbang parkir.','Pengaduan','Pak Bambang (BK)']]
};

const KEY = 'sistemkelas-v1';
let db = JSON.parse(JSON.stringify(AWAL));
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) db = s; } catch(e) {}
const simpan = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch(e) {} };

const $ = s => document.querySelector(s);
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tgl = d => new Date(d+'T00:00').toLocaleDateString('id-ID',{day:'2-digit',month:'short',year:'numeric'});
const hariIni = () => { const d=new Date(); return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10); };
const badge = (t,c) => `<span class="badge ${c}">${esc(t)}</span>`;
const warnaStatus = {Menunggu:'gray',Baru:'red',Proses:'amber',Diproses:'amber',Selesai:'green'};
const risiko = p => p>=50?'red':p>=25?'orange':p>=10?'amber':'green';
const PERSON = ['Pak Bambang (BK)','Bu Sri (Piket)','Pak Ahmad','Pak Hendra','Bu Wahyu (Kepsek)','Pak Sarpras'];
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2000)}
function idBaru(jenis,awalan){
  const n = Math.max(0,...db[jenis].map(r=>+r[0].split('-')[1]))+1;
  return awalan+'-'+String(n).padStart(3,'0');
}

const PAGES = {
 masalah:{judul:'Masalah Kelas',ket:'Pencatatan dan pemantauan permasalahan sarana prasarana serta kondisi di lingkungan kelas.',tombol:'Tambah Masalah',awalan:'MK',
  filter:['Semua','Menunggu','Proses','Selesai'],kolom:6,
  head:['ID','Tanggal','Kelas','Jenis Masalah','Deskripsi','Dilaporkan','Status'],status:['Menunggu','Proses','Selesai']},
 pengaduan:{judul:'Pengaduan Siswa',ket:'Keluhan dan laporan aspirasi resmi dari siswa yang memerlukan tindak lanjut cepat sekolah.',tombol:'Tambah Pengaduan',awalan:'PD',
  filter:['Semua','Baru','Ditindaklanjuti','Selesai'],kolom:6,
  head:['ID','Tanggal','Nama Siswa','Kelas','Kategori','Deskripsi Laporan','Status'],status:['Baru','Diproses','Selesai']},
 pelanggaran:{judul:'Pelanggaran Siswa',ket:'Sistem poin pelanggaran dan pendataan catatan indisipliner penunjang karakter siswa.',tombol:'Catat Pelanggaran',awalan:'PL',
  filter:['Semua','Terlambat','Membolos','Bermain HP','Tidak Memakai Seragam','Perkelahian'],kolom:4,
  head:['ID','Tanggal','Nama Siswa','Kelas','Jenis Pelanggaran','Poin','Guru Pelapor']},
 catatan:{judul:'Catatan Dokumentasi',ket:'Penyimpanan arsip digital memo tindak lanjut, instruksi kepemimpinan, dan riwayat mediasi.',tombol:'Buat Catatan',awalan:'CT',
  filter:['Semua','Fasilitas','Umum','Tindak Lanjut','Pengaduan','Pelanggaran'],kolom:4,
  head:['ID','Tanggal','Judul Catatan','Isi Ringkasan Catatan','Kategori','Penulis']}
};
let filterAktif = 'Semua';

const header = (j,k,extra='') => `<div class="head"><div><h1>${j}</h1><p>${k}</p></div>${extra}</div>`;

function dashboard(){
  // Angka dasar mengikuti desain; data baru / perubahan status dihitung di atasnya
  const hitung = (d,j,f) => d[j].filter(f).length;
  const selisih = (j,f=()=>true) => hitung(db,j,f) - hitung(AWAL,j,f);
  const aktif = 5 + selisih('masalah', r=>r[6]!=='Selesai');
  const totalM = 7 + selisih('masalah');
  const baru = 3 + selisih('pengaduan', r=>r[6]==='Baru');
  const jmlP = 8 + selisih('pelanggaran');
  const poin = d => d.pelanggaran.reduce((a,r)=>a+Number(r[5]),0);
  const totalPoin = 130 + poin(db) - poin(AWAL);

  // Nilai dasar grafik mengikuti desain, ditambah data yang ditambahkan pengguna
  const dasar = [[4,4.5],[2.2,2.7],[3.3,3.3],[1.5,2.2],[5.1,3.9],[2.7,3.3]];
  const data = KELAS.map((k,i)=>[dasar[i][0]+db.masalah.filter(r=>r[2]===k).length-AWAL.masalah.filter(r=>r[2]===k).length,
                                 dasar[i][1]+db.pelanggaran.filter(r=>r[3]===k).length-AWAL.pelanggaran.filter(r=>r[3]===k).length]);
  const max = Math.max(8,Math.ceil(Math.max(...data.flat())/2)*2);
  const bar = (n,c) => `<div class="bar" style="height:${n/max*100}%;background:${c}" title="${n}"></div>`;
  const ticks = [0,1,2,3,4].map(i=>`<span>${max/4*i}</span>`).join('');

  const dist = [['Masalah Kelas',5+selisih('masalah'),'#1e3a8a'],['Pengaduan',3+selisih('pengaduan'),'#3b82f6'],['Pelanggaran',2+selisih('pelanggaran'),'#64748b']];
  const jml = dist.reduce((a,d)=>a+d[1],0);
  let p = 0;
  const gradasi = dist.map(d=>{const a=p;p+=d[1]/jml*100;return `${d[2]} ${a}% ${p}%`}).join(',');

  const stat = (l,n,s,w='') => `<div class="card"><div class="label">${l}</div><div class="num ${w}">${n}</div><div class="sub">${s}</div></div>`;
  return header('Dashboard Ringkasan','Status pemantauan kelas, pengaduan siswa, dan analisis poin pelanggaran terkini.') +
  `<div class="stats">
    ${stat('MASALAH KELAS AKTIF',aktif,`Dari ${totalM} Total Laporan`)}
    ${stat('PENGADUAN BARU',baru,'Belum Ditindaklanjuti','b')}
    ${stat('PELANGGARAN BULAN INI',jmlP,`Total point terakumulasi: ${totalPoin}`,'r')}
    ${stat('CATATAN DIBUAT',db.catatan.length,'Sejak awal semester ganjil')}
  </div>
  <div class="charts">
    <div class="card"><h3>Masalah &amp; pelanggaran per kelas</h3>
      <div class="legend"><span><i class="dot" style="background:#1e3a8a"></i>Masalah</span><span><i class="dot" style="background:#64748b"></i>Pelanggaran</span></div>
      <div class="chart"><div class="yax">${ticks}</div><div><div class="bars">${data.map(d=>`<div class="group">${bar(d[0],'#1e3a8a')}${bar(d[1],'#64748b')}</div>`).join('')}</div>
      <div class="xlabels">${KELAS.map(k=>`<span>${k}</span>`).join('')}</div></div></div>
    </div>
    <div class="card"><h3>Distribusi Laporan</h3>
      <div class="donut" style="background:conic-gradient(${gradasi})"></div>
      ${dist.map(d=>`<div class="row"><span><i class="dot" style="background:${d[2]}"></i>${d[0]}</span><b>${Math.round(d[1]/jml*100)}%</b></div>`).join('')}
    </div>
  </div>`;
}

function baris(jenis,r){
  const sel = () => `<select class="badge ${warnaStatus[r[6]]}" data-status="${esc(r[0])}" aria-label="Status ${esc(r[0])}">${PAGES[jenis].status.map(s=>`<option ${s===r[6]?'selected':''}>${s}</option>`).join('')}</select>`;
  return '<tr>' + r.map((v,i)=>{
    if(i===1) return `<td class="nowrap">${tgl(v)}</td>`;
    if(PAGES[jenis].status && i===6) return `<td>${sel()}</td>`;
    if(jenis==='pelanggaran' && i===2) return `<td style="font-weight:700"><i class="pt" style="background:var(--${risiko(+r[5])==='amber'?'amberc':risiko(+r[5])+'c'})"></i>${esc(v)}</td>`;
    if(jenis==='pelanggaran' && i===5) return `<td class="poin c-${risiko(+v)}">${v}</td>`;
    if(jenis==='masalah' && i===2 || jenis==='pengaduan' && i===2) return `<td style="font-weight:700">${esc(v)}</td>`;
    if(jenis==='catatan' && i===2) return `<td style="font-weight:700">${esc(v)}</td>`;
    if(jenis==='catatan' && i===4) return `<td>${badge(v,'blue')}</td>`;
    return `<td>${esc(v)}</td>`;
  }).join('') + '</tr>';
}

function halaman(jenis){
  const c = PAGES[jenis];
  const cocok = r => {
    if(filterAktif==='Semua') return true;
    const nilai = c.status ? r[6] : r[4];
    return nilai === (filterAktif==='Ditindaklanjuti' ? 'Diproses' : filterAktif);
  };
  const rows = db[jenis].filter(cocok);
  const tombol = jenis==='catatan' ? `<a class="btn" style="text-decoration:none" href="#buat">＋ ${c.tombol}</a>` : `<button class="btn" data-tambah="${jenis}">＋ ${c.tombol}</button>`;
  const dt=(c,t)=>`<span><i class="pt" style="background:var(--${c}c);margin-right:6px"></i>${t}</span>`;
  const legenda = jenis==='pelanggaran' ? `<div class="card risk" style="padding:16px 20px;gap:22px"><b>Kategori Risiko:</b>${dt('green','Rendah (1-9)')}${dt('amber','Sedang (10-24)')}${dt('orange','Tinggi (25-49)')}<b class="c-red">${dt('red','Kritis (≥50)')}</b></div>` : '';
  return header(c.judul,c.ket,tombol) +
   `<div class="filters">${c.filter.map(f=>`<button data-filter="${f}" class="${f===filterAktif?'active':''}">${f}</button>`).join('')}</div>${legenda}
    <div class="card table"><table><thead><tr>${c.head.map(h=>`<th>${h}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r=>baris(jenis,r)).join('') || `<tr><td colspan="${c.head.length}">Belum ada data.</td></tr>`}</tbody></table></div>`;
}

const opsi = a => a.map(x=>`<option>${x}</option>`).join('');
const input = (l,n,attr='') => `<label>${l} *<input name="${n}" required ${attr}></label>`;
const pilih = (l,n,a) => `<label>${l} *<select name="${n}" required>${opsi(a)}</select></label>`;
const area = (l,n,ph='') => `<label>${l} *<textarea name="${n}" required placeholder="${ph}"></textarea></label>`;
const tanggal = l => input(l,'tgl',`type="date" value="${hariIni()}"`);

function buatCatatan(){
  return `<div class="crumb"><a href="#catatan" style="color:inherit;text-decoration:none">Catatan Dokumentasi</a> &nbsp;/&nbsp; <b>Buat Baru</b></div>
  <div style="border-bottom:1px solid var(--line);margin-bottom:20px;padding-bottom:12px"><h1>Buat Catatan Dokumentasi</h1><p style="color:var(--muted);margin-top:4px">Tambahkan arsip digital baru untuk memo tindak lanjut, mediasi siswa, atau laporan khusus.</p></div>
  <form class="card" id="formCatatan" style="padding:30px">
    ${input('Judul Catatan','judul','placeholder="Contoh: Mediasi Pertikaian Siswa Kelas XI RPL 1 di Kantin Sekolah"')}
    <div class="grid">
      <div>${pilih('Kategori Dokumen','kategori',['Tindak Lanjut','Umum','Fasilitas','Pengaduan','Pelanggaran'])}
        <div class="chips">${['Umum','Fasilitas','Pengaduan','Pelanggaran'].map(k=>`<button type="button" data-kat="${k}">${k}</button>`).join('')}</div></div>
      ${tanggal('Tanggal Kejadian / Arsip')}
      ${pilih('Penulis Catatan','penulis',PERSON)}
    </div>
    ${area('Isi Ringkasan &amp; Tindak Lanjut Dokumen','isi','Tuliskan kronologi, hasil mediasi, dan tindak lanjut...')}
    <b>Lampiran / Berkas Pendukung (Opsional)</b>
    <label class="drop" id="drop" style="margin-top:8px">
      <span style="font-size:28px">☁️</span><br><b id="namaFile" style="color:var(--text)">Tarik berkas ke sini atau <u style="color:var(--pri)">Pilih File</u></b><br><small>Mendukung PDF, JPG, PNG (Maksimal 10MB)</small>
      <input type="file" id="file" accept=".pdf,.jpg,.jpeg,.png" hidden>
    </label>
    <div class="actions"><a class="btn alt" style="text-decoration:none" href="#catatan">Batal</a><button class="btn">✓ Simpan Catatan</button></div>
  </form>`;
}

function bukaModal(jenis){
  const siswa = input('Nama Siswa','nama');
  const kelas = pilih('Kelas','kelas',KELAS);
  const isi = {
    masalah: kelas + pilih('Jenis Masalah','jenis',['Fasilitas','Disiplin','Kurikulum','Kebersihan']) + area('Deskripsi','desk') + input('Dilaporkan oleh','pelapor'),
    pengaduan: siswa + kelas + pilih('Kategori','jenis',['Sarpras','Akademik','Lingkungan','Keamanan']) + area('Deskripsi Laporan','desk'),
    pelanggaran: siswa + kelas + pilih('Jenis Pelanggaran','jenis',Object.keys(POIN)) + input('Poin','poin',`type="number" min="1" max="100" value="${POIN.Terlambat}"`) + input('Guru Pelapor','pelapor')
  }[jenis];
  const m = $('#modal');
  m.innerHTML = `<form data-jenis="${jenis}"><h2>${PAGES[jenis].tombol}</h2>${tanggal('Tanggal')}${isi}
    <div class="actions"><button type="button" class="btn alt" data-tutup>Batal</button><button class="btn">Simpan</button></div></form>`;
  m.showModal();
}

function render(){
  const h = location.hash.slice(1) || 'dashboard';
  $('#app').innerHTML = PAGES[h] ? halaman(h) : h==='buat' ? buatCatatan() : dashboard();
  const menu = h==='buat' ? 'catatan' : (PAGES[h] ? h : 'dashboard');
  document.querySelectorAll('aside a').forEach(a=>a.classList.toggle('active', a.hash==='#'+menu));
  if(h==='buat') aktifkanDrop();
}

function tampilFile(f){
  if(!f) return;
  if(!/\.(pdf|jpe?g|png)$/i.test(f.name) || f.size > 10*1024*1024){
    $('#file').value=''; $('#namaFile').textContent='Tarik berkas ke sini atau Pilih File';
    return toast('Berkas harus PDF/JPG/PNG, maksimal 10MB');
  }
  $('#namaFile').textContent = '📎 ' + f.name;
}
function aktifkanDrop(){
  const d=$('#drop');
  d.ondragover = e => {e.preventDefault();d.classList.add('over')};
  d.ondragleave = () => d.classList.remove('over');
  d.ondrop = e => {e.preventDefault();d.classList.remove('over');tampilFile(e.dataTransfer.files[0])};
  $('#file').onchange = e => tampilFile(e.target.files[0]);
}

document.addEventListener('click', e=>{
  const t = e.target;
  if(t.id==='menu') return $('#side').classList.toggle('open');
  if(t.closest('aside a') || t.closest('main')) $('#side').classList.remove('open');
  if(t.dataset.kat){t.closest('form').kategori.value=t.dataset.kat}
  if(t.dataset.filter){filterAktif=t.dataset.filter;render()}
  if(t.dataset.tambah) bukaModal(t.dataset.tambah);
  if('tutup' in t.dataset) $('#modal').close();
});

document.addEventListener('change', e=>{
  const t = e.target;
  if(t.dataset.status){
    db[location.hash.slice(1)].find(r=>r[0]===t.dataset.status)[6]=t.value;
    simpan(); render(); toast('Status diperbarui');
  }
  if(t.name==='jenis' && t.form.poin) t.form.poin.value = POIN[t.value];
});

document.addEventListener('submit', e=>{
  e.preventDefault();
  const form = e.target;
  const v = Object.fromEntries(new FormData(form));
  if(form.id==='formCatatan'){
    db.catatan.unshift([idBaru('catatan','CT'),v.tgl,v.judul,v.isi,v.kategori,v.penulis]);
    simpan(); filterAktif='Semua'; location.hash='catatan'; return toast('Catatan disimpan');
  }
  const j = form.dataset.jenis;
  const id = idBaru(j,PAGES[j].awalan);
  const row = {
    masalah: [id,v.tgl,v.kelas,v.jenis,v.desk,v.pelapor,'Menunggu'],
    pengaduan: [id,v.tgl,v.nama,v.kelas,v.jenis,v.desk,'Baru'],
    pelanggaran: [id,v.tgl,v.nama,v.kelas,v.jenis,+v.poin,v.pelapor]
  }[j];
  db[j].unshift(row);
  simpan(); filterAktif='Semua'; $('#modal').close(); render(); toast('Data ditambahkan');
});

window.addEventListener('hashchange', ()=>{filterAktif='Semua';render();scrollTo(0,0)});
render();
