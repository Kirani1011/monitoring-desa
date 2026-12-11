const dataKecamatan = [
  "Sunggal",
  "Pancur Batu",
  "Hamparan Perak",
  "Tanjung Morawa",
  "Lubuk Pakam",
  "Kutalimbaru",
  "Sibolangit",
  "Beringin",
  "Deli Tua",
  "Namorambe"
];

const dataPenyaluran = [
  {
    id: 1,
    namaDesa: "Sei Mencirim",
    kecamatan: "Sunggal",
    nominal: 100000000,
    tanggal: "2026-01-15",
    batch: "I",
    nomorPenyaluran: "SIM-001",
    tahunAnggaran: 2026
  },
  {
    id: 2,
    namaDesa: "Tanjung Anom",
    kecamatan: "Pancur Batu",
    nominal: 125000000,
    tanggal: "2026-01-18",
    batch: "I",
    nomorPenyaluran: "SIM-002",
    tahunAnggaran: 2026
  },
  {
    id: 3,
    namaDesa: "Hamparan Perak",
    kecamatan: "Hamparan Perak",
    nominal: 150000000,
    tanggal: "2026-01-20",
    batch: "II",
    nomorPenyaluran: "SIM-003",
    tahunAnggaran: 2026
  },
  {
    id: 4,
    namaDesa: "Bandar Labuhan",
    kecamatan: "Tanjung Morawa",
    nominal: 90000000,
    tanggal: "2026-01-22",
    batch: "II",
    nomorPenyaluran: "SIM-004",
    tahunAnggaran: 2026
  },
  {
    id: 5,
    namaDesa: "Bakaran Batu",
    kecamatan: "Lubuk Pakam",
    nominal: 110000000,
    tanggal: "2026-01-25",
    batch: "I",
    nomorPenyaluran: "SIM-005",
    tahunAnggaran: 2026
  },
  {
    id: 6,
    namaDesa: "Suka Makmur",
    kecamatan: "Kutalimbaru",
    nominal: 135000000,
    tanggal: "2026-02-03",
    batch: "II",
    nomorPenyaluran: "SIM-006",
    tahunAnggaran: 2026
  },
  {
    id: 7,
    namaDesa: "Sibolangit",
    kecamatan: "Sibolangit",
    nominal: 105000000,
    tanggal: "2026-02-10",
    batch: "III",
    nomorPenyaluran: "SIM-007",
    tahunAnggaran: 2026
  },
  {
    id: 8,
    namaDesa: "Beringin",
    kecamatan: "Beringin",
    nominal: 95000000,
    tanggal: "2026-02-14",
    batch: "III",
    nomorPenyaluran: "SIM-008",
    tahunAnggaran: 2026
  },
  {
    id: 9,
    namaDesa: "Deli Tua Timur",
    kecamatan: "Deli Tua",
    nominal: 120000000,
    tanggal: "2026-02-20",
    batch: "IV",
    nomorPenyaluran: "SIM-009",
    tahunAnggaran: 2026
  },
  {
    id: 10,
    namaDesa: "Namorambe",
    kecamatan: "Namorambe",
    nominal: 145000000,
    tanggal: "2026-02-27",
    batch: "IV",
    nomorPenyaluran: "SIM-010",
    tahunAnggaran: 2026
  }
];

const dataDokumen = [
  {
    idDokumen: "DOC-001",
    namaDesa: "Sei Mencirim",
    kecamatan: "Sunggal",
    jenisDokumen: "APBDes",
    tahunAnggaran: 2026,
    tahap: "Tahap I",
    namaFile: "APBDes_Sei_Mencirim_2026.pdf",
    tanggalUpload: "2026-01-10"
  },
  {
    idDokumen: "DOC-002",
    namaDesa: "Tanjung Anom",
    kecamatan: "Pancur Batu",
    jenisDokumen: "Laporan Realisasi Tahap I",
    tahunAnggaran: 2026,
    tahap: "Tahap I",
    namaFile: "Laporan_Realisasi_Tahap_I_Tanjung_Anom_2026.pdf",
    tanggalUpload: "2026-01-16"
  },
  {
    idDokumen: "DOC-003",
    namaDesa: "Hamparan Perak",
    kecamatan: "Hamparan Perak",
    jenisDokumen: "APBDes",
    tahunAnggaran: 2026,
    tahap: "Tahap I",
    namaFile: "APBDes_Hamparan_Perak_2026.pdf",
    tanggalUpload: "2026-01-19"
  },
  {
    idDokumen: "DOC-004",
    namaDesa: "Bandar Labuhan",
    kecamatan: "Tanjung Morawa",
    jenisDokumen: "Laporan Realisasi Tahap I",
    tahunAnggaran: 2026,
    tahap: "Tahap II",
    namaFile: "Laporan_Realisasi_Tahap_I_Bandar_Labuhan_2026.pdf",
    tanggalUpload: "2026-01-23"
  },
  {
    idDokumen: "DOC-005",
    namaDesa: "Bakaran Batu",
    kecamatan: "Lubuk Pakam",
    jenisDokumen: "APBDes",
    tahunAnggaran: 2026,
    tahap: "Tahap I",
    namaFile: "APBDes_Bakaran_Batu_2026.pdf",
    tanggalUpload: "2026-01-24"
  }
];

if (typeof window !== "undefined") {
  window.dataKecamatan = dataKecamatan;
  window.dataPenyaluran = dataPenyaluran;
  window.dataDokumen = dataDokumen;
}