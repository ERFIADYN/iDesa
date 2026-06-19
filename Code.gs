/**
 * ============================================================
 *  iDESA - Web Dashboard & Siskeudes Link Integration
 *  Desa Batu Atas Liwu
 *  ------------------------------------------------------------
 *  Backend Google Apps Script + Database Google Sheets.
 *  Strategi LAZY LOAD: tiap fitur hanya membaca sheet miliknya
 *  sendiri (tidak memuat seluruh data sekaligus).
 * ============================================================
 */

var SPREADSHEET_PROP_KEY = 'IDESA_SPREADSHEET_ID';
var SPREADSHEET_NAME = 'iDESA - Database Desa Batu Atas Liwu';

var PROFIL_DESA = {
  nama: 'BATU ATAS LIWU',
  kode: '7406062006',
  kecamatan: 'Batu Atas',
  kabupaten: 'Buton Selatan',
  provinsi: 'Sulawesi Tenggara',
  admin: 'Admin Desa Batu Atas Liwu',
  peran: 'Super Admin Desa'
};

/* ----------------------------------------------------------------
 *  WEB ENTRY POINT
 * ---------------------------------------------------------------- */
function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('iDESA - Desa Batu Atas Liwu')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, maximum-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .setFaviconUrl('https://idesa.co.id/favicon.ico');
}

/** Menyisipkan file HTML/CSS/JS ke dalam Index.html */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/** Info profil desa untuk header (dipanggil sekali saat load). */
function getProfilDesa() {
  return PROFIL_DESA;
}

/* ----------------------------------------------------------------
 *  UTIL SPREADSHEET
 * ---------------------------------------------------------------- */
function getSpreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty(SPREADSHEET_PROP_KEY);
  if (id) {
    try {
      return SpreadsheetApp.openById(id);
    } catch (e) {
      // id tidak valid lagi -> buat ulang
    }
  }
  return setupDatabase();
}

/** Baca satu sheet menjadi array of objects (baris 1 = header). */
function readSheet_(name) {
  var ss = getSpreadsheet_();
  var sh = ss.getSheetByName(name);
  if (!sh) return [];
  var values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  var headers = values[0];
  var out = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (row.join('') === '') continue;
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      obj[String(headers[c])] = row[c];
    }
    out.push(obj);
  }
  return out;
}

/* ================================================================
 *  ENDPOINT DATA PER-FITUR  (LAZY LOAD)
 *  Tiap fungsi hanya membaca sheet milik fitur ybs.
 * ================================================================ */

/** DASHBOARD MONITORING - Kependudukan */
function getKependudukan() {
  return {
    ringkasan: toMap_(readSheet_('KEP_Ringkasan')),
    pekerjaan: readSheet_('KEP_Pekerjaan'),
    agama: readSheet_('KEP_Agama'),
    pendidikan: readSheet_('KEP_Pendidikan'),
    kesejahteraan: readSheet_('KEP_Kesejahteraan')
  };
}

/** DASHBOARD MONITORING - Pembayaran PBB */
function getPBB() {
  return {
    ringkasan: toMap_(readSheet_('PBB_Ringkasan')),
    bulanan: readSheet_('PBB_Bulanan')
  };
}

/** DASHBOARD MONITORING - Bansos */
function getBansos() {
  return {
    ringkasan: toMap_(readSheet_('BANSOS_Ringkasan')),
    program: readSheet_('BANSOS_Program'),
    programRp: readSheet_('BANSOS_ProgramRp'),
    kategori: readSheet_('BANSOS_Kategori')
  };
}

/** DASHBOARD MONITORING - Pembangunan Desa */
function getPembangunan() {
  return {
    ringkasan: toMap_(readSheet_('BANGUN_Ringkasan')),
    bulanan: readSheet_('BANGUN_Bulanan'),
    kategori: readSheet_('BANGUN_Kategori'),
    tabel: readSheet_('BANGUN_Tabel')
  };
}

/** SISKEUDES LINK INTEGRATION */
function getSiskeudes() {
  return {
    ringkasan: toMap_(readSheet_('SIS_Ringkasan')),
    bidang: readSheet_('SIS_Bidang'),
    subKeuangan: readSheet_('SIS_SubKeuangan')
  };
}

/** Ubah [{Metrik, Nilai}] menjadi {Metrik: Nilai}. */
function toMap_(rows) {
  var m = {};
  for (var i = 0; i < rows.length; i++) {
    m[String(rows[i].Metrik)] = rows[i].Nilai;
  }
  return m;
}

/* ================================================================
 *  SETUP DATABASE  (jalankan sekali dari editor: Run > setupDatabase)
 *  Membuat spreadsheet + seluruh sheet + data contoh.
 * ================================================================ */
function setupDatabase() {
  var ss = SpreadsheetApp.create(SPREADSHEET_NAME);
  PropertiesService.getScriptProperties().setProperty(SPREADSHEET_PROP_KEY, ss.getId());

  // hapus sheet default
  var def = ss.getSheets()[0];

  // ---------------- KEPENDUDUKAN ----------------
  writeSheet_(ss, 'KEP_Ringkasan', [
    ['Metrik', 'Nilai'],
    ['Jiwa', 2487],
    ['Kepala Keluarga', 712],
    ['Laki-laki', 1263],
    ['Perempuan', 1224]
  ]);
  writeSheet_(ss, 'KEP_Pekerjaan', [
    ['Pekerjaan', 'Jumlah'],
    ['Mengurus Rumah Tangga', 612],
    ['Pelajar/Mahasiswa', 498],
    ['Belum/Tidak Bekerja', 421],
    ['Nelayan/Perikanan', 356],
    ['Petani/Pekebun', 245],
    ['Buruh Harian Lepas', 188],
    ['Wiraswasta', 132],
    ['Karyawan Swasta', 64],
    ['Guru', 28],
    ['Pegawai Negeri Sipil (PNS)', 19]
  ]);
  writeSheet_(ss, 'KEP_Agama', [
    ['Agama', 'Jumlah'],
    ['Islam', 2487],
    ['Kristen', 0],
    ['Katolik', 0],
    ['Konghucu', 0],
    ['Hindu', 0],
    ['Buddha', 0]
  ]);
  writeSheet_(ss, 'KEP_Pendidikan', [
    ['Pendidikan', 'Jumlah'],
    ['Tamat SD', 642],
    ['SLTA/SMA/Sederajat', 521],
    ['SLTP/SMP/Sederajat', 498],
    ['Belum Tamat SD/Sederajat', 432],
    ['Tidak/Belum Sekolah', 298],
    ['Diploma IV/Strata I', 64],
    ['Diploma III/Sarjana Muda', 22],
    ['Akademi/Diploma III', 11],
    ['Strata II', 3]
  ]);
  writeSheet_(ss, 'KEP_Kesejahteraan', [
    ['Kategori', 'Jumlah'],
    ['Mampu', 2189],
    ['Tidak Mampu', 298]
  ]);

  // ---------------- PBB ----------------
  writeSheet_(ss, 'PBB_Ringkasan', [
    ['Metrik', 'Nilai'],
    ['Target', 185000000],
    ['Realisasi', 96200000],
    ['Persentase', 52],
    ['Capaian', 52]
  ]);
  writeSheet_(ss, 'PBB_Bulanan', [
    ['Bulan', 'Realisasi'],
    ['Januari', 8500000],
    ['Februari', 12300000],
    ['Maret', 15400000],
    ['April', 9800000],
    ['Mei', 11200000],
    ['Juni', 13900000],
    ['Juli', 8700000],
    ['Agustus', 6900000],
    ['September', 4500000],
    ['Oktober', 3200000],
    ['November', 1800000],
    ['Desember', 0]
  ]);

  // ---------------- BANSOS ----------------
  writeSheet_(ss, 'BANSOS_Ringkasan', [
    ['Metrik', 'Nilai'],
    ['Penduduk', 2487],
    ['Penerima', 642],
    ['Persentase', 25.8],
    ['Total Bansos', 3120450000]
  ]);
  writeSheet_(ss, 'BANSOS_Program', [
    ['Program', 'JumlahSalur', 'Salur', 'BelumSalur'],
    ['Program Indonesia Pintar (PIP)', 142, 38, 104],
    ['Bantuan Pangan Non Tunai (BPNT)', 168, 41, 127],
    ['Bansos Permakanan', 96, 32, 64],
    ['Program Keluarga Harapan (PKH)', 124, 47, 77],
    ['BLT Dana Desa', 158, 42, 116],
    ['Lainnya', 88, 29, 59]
  ]);
  writeSheet_(ss, 'BANSOS_ProgramRp', [
    ['Program', 'JumlahSalur', 'Salur', 'BelumSalur'],
    ['BLT Dana Desa', 155000000, 77000000, 78000000],
    ['Lainnya', 462000000, 54000000, 408000000],
    ['Program Indonesia Pintar (PIP)', 518000000, 335000000, 183000000],
    ['Bantuan Pangan Non Tunai (BPNT)', 296000000, 262000000, 34000000],
    ['Program Keluarga Harapan (PKH)', 528000000, 190000000, 337000000],
    ['Bansos Permakanan', 426000000, 417000000, 9000000]
  ]);
  writeSheet_(ss, 'BANSOS_Kategori', [
    ['Kategori', 'Jumlah'],
    ['Program Keluarga Harapan (PKH)', 124],
    ['Bantuan Pangan Non Tunai (BPNT)/Kartu Sembako', 168],
    ['BLT Dana Desa', 158],
    ['Program Indonesia Pintar (PIP)', 142],
    ['Bansos Permakanan', 96],
    ['Lainnya', 88]
  ]);

  // ---------------- PEMBANGUNAN ----------------
  writeSheet_(ss, 'BANGUN_Ringkasan', [
    ['Metrik', 'Nilai'],
    ['Proyek', 15],
    ['Estimasi Anggaran', 4771052230],
    ['Realisasi Pembiayaan', 2499067765]
  ]);
  writeSheet_(ss, 'BANGUN_Bulanan', [
    ['Bulan', 'Jumlah'],
    ['Jan', 1], ['Feb', 1], ['Mar', 1], ['Apr', 0], ['Mei', 1], ['Jun', 1],
    ['Jul', 1], ['Agu', 1], ['Sep', 1], ['Okt', 1], ['Nov', 0], ['Des', 6]
  ]);
  writeSheet_(ss, 'BANGUN_Kategori', [
    ['Kategori', 'Jumlah'],
    ['Infrastruktur Fisik', 6],
    ['Pemberdayaan Masyarakat', 3],
    ['Pengelolaan Sumber Daya Alam', 3],
    ['Inovasi dan Teknologi', 2],
    ['Lainnya', 1]
  ]);
  writeSheet_(ss, 'BANGUN_Tabel', [
    ['Dusun', 'JumlahProyek', 'Infrastruktur', 'Pemberdayaan', 'SDA', 'Inovasi'],
    ['Dusun Liwu', 5, 2, 1, 1, 1],
    ['Dusun Wakeang', 4, 2, 1, 1, 0],
    ['Dusun Tolando', 3, 1, 1, 1, 0],
    ['Dusun Baerano', 2, 1, 0, 0, 1],
    ['Dusun Lakambau', 1, 0, 0, 0, 0]
  ]);

  // ---------------- SISKEUDES ----------------
  writeSheet_(ss, 'SIS_Ringkasan', [
    ['Metrik', 'Nilai'],
    ['Anggaran', 1375837334],
    ['Realisasi', 1026080000],
    ['Presentase', 74.58]
  ]);
  writeSheet_(ss, 'SIS_Bidang', [
    ['Bidang', 'Anggaran', 'Realisasi', 'Capaian'],
    ['Bidang Penyelenggaraan Pemerintahan Desa', 498249318, 189914000, 38.12],
    ['Bidang Pelaksanaan Pembangunan Desa', 581189903, 273466000, 47.05],
    ['Bidang Pembinaan Kemasyarakatan', 48157016, 7200000, 14.95],
    ['Bidang Pemberdayaan Masyarakat', 56675000, 38645000, 68.19],
    ['Bidang Penanggulangan Bencana, Darurat dan Mendesak Desa', 26000000, 14000000, 53.85]
  ]);
  writeSheet_(ss, 'SIS_SubKeuangan', [
    ['Kategori', 'Anggaran', 'Realisasi', 'Persentase'],
    ['APBDes Pendapatan Desa', 1375837334, 1026080000, 74.58],
    ['APBDes Belanja Desa', 730127283, 522725000, 71.59],
    ['APBDes Pembiayaan Desa', 95000000, 70000000, 73.68]
  ]);

  // bersihkan sheet default
  if (ss.getSheets().length > 1) {
    ss.deleteSheet(def);
  }

  return ss;
}

/** Tulis array-of-arrays ke sheet (buat / reset). */
function writeSheet_(ss, name, data) {
  var sh = ss.getSheetByName(name);
  if (sh) {
    sh.clear();
  } else {
    sh = ss.insertSheet(name);
  }
  sh.getRange(1, 1, data.length, data[0].length).setValues(data);
  sh.getRange(1, 1, 1, data[0].length).setFontWeight('bold');
  sh.setFrozenRows(1);
  return sh;
}

/** Helper untuk membuka spreadsheet database (debug). */
function openDatabaseUrl() {
  Logger.log(getSpreadsheet_().getUrl());
}
