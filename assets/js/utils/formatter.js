function formatRupiah(angka) {
  if (angka === null || angka === undefined || isNaN(angka)) return "-";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0
  })
    .format(angka)
    .replace(/\u00A0/g, " ");
}

function formatAngka(angka) {
  if (angka === null || angka === undefined || isNaN(angka)) return "-";
  return new Intl.NumberFormat("id-ID").format(angka);
}

function formatTanggal(tanggalString) {
  if (!tanggalString) return "-";
  const parts = String(tanggalString).split("-");
  if (parts.length !== 3) return "-";
  const [tahun, bulan, hari] = parts;
  return `${hari}-${bulan}-${tahun}`;
}

function formatTanggalPanjang(tanggalString) {
  if (!tanggalString) return "-";
  const parts = String(tanggalString).split("-");
  if (parts.length !== 3) return "-";
  const [tahun, bulan, hari] = parts;
  const namaBulan = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember"
  ];
  const indexBulan = parseInt(bulan, 10) - 1;
  if (indexBulan < 0 || indexBulan > 11) return "-";
  return `${parseInt(hari, 10)} ${namaBulan[indexBulan]} ${tahun}`;
}

function formatUkuranFile(bytes) {
  if (bytes === null || bytes === undefined || isNaN(bytes)) return "-";
  if (bytes >= 1000000) {
    const mb = parseFloat((bytes / 1000000).toFixed(2));
    return `${mb} MB`;
  }
  if (bytes >= 1000) {
    const kb = parseFloat((bytes / 1000).toFixed(2));
    return `${kb} KB`;
  }
  return `${bytes} B`;
}

function formatPersen(angka) {
  if (angka === null || angka === undefined || isNaN(angka)) return "-";
  const hasil = angka.toFixed(2).replace(".", ",");
  return `${hasil}%`;
}

if (typeof window !== "undefined") {
  window.formatRupiah = formatRupiah;
  window.formatAngka = formatAngka;
  window.formatTanggal = formatTanggal;
  window.formatTanggalPanjang = formatTanggalPanjang;
  window.formatUkuranFile = formatUkuranFile;
  window.formatPersen = formatPersen;
}