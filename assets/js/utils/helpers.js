function generateId(prefix = "DSP") {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `${prefix}-${timestamp}-${random}`;
}

function getCurrentDate() {
  const now = new Date();
  const tahun = now.getFullYear();
  const bulan = String(now.getMonth() + 1).padStart(2, "0");
  const hari = String(now.getDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
}

function deepClone(obj) {
  if (obj === null || obj === undefined) return obj;
  return JSON.parse(JSON.stringify(obj));
}

function debounce(func, delay = 300) {
  let timer = null;
  return function (...args) {
    const context = this;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      func.apply(context, args);
    }, delay);
  };
}

function truncateText(text, maxLength = 30) {
  if (text === null || text === undefined || text === "") return "-";
  const str = String(text);
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + "...";
}

function sortArrayOfObjects(array, key, order = "asc") {
  if (!Array.isArray(array)) return [];
  const cloned = deepClone(array);
  const multiplier = order === "desc" ? -1 : 1;
  return cloned.sort((a, b) => {
    const valA = a ? a[key] : null;
    const valB = b ? b[key] : null;
    if (valA === null || valA === undefined) return 1;
    if (valB === null || valB === undefined) return -1;
    if (typeof valA === "number" && typeof valB === "number") {
      return (valA - valB) * multiplier;
    }
    const strA = String(valA).toLowerCase();
    const strB = String(valB).toLowerCase();
    if (strA < strB) return -1 * multiplier;
    if (strA > strB) return 1 * multiplier;
    return 0;
  });
}

function downloadBlob(blob, filename) {
  if (typeof document === "undefined") return;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename || "download";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

function downloadBase64File(base64Data, filename, contentType) {
  if (!base64Data) return;
  let base64 = base64Data;
  const commaIndex = base64.indexOf(",");
  if (base64.startsWith("data:") && commaIndex !== -1) {
    base64 = base64.slice(commaIndex + 1);
  }
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: contentType || "application/octet-stream" });
  downloadBlob(blob, filename);
}

if (typeof window !== "undefined") {
  window.generateId = generateId;
  window.getCurrentDate = getCurrentDate;
  window.deepClone = deepClone;
  window.debounce = debounce;
  window.truncateText = truncateText;
  window.sortArrayOfObjects = sortArrayOfObjects;
  window.downloadBlob = downloadBlob;
  window.downloadBase64File = downloadBase64File;
}