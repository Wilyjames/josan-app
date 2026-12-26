/** 26.12.2026 (Z3) : eine Nachricht ohne lesbare Zeit zeigt keine Zeit, nie « Invalid Date » (toLocaleString wirft dabei nicht, ein try/catch fängt es also nicht). */
export function zeitOderLeer(ts, schreiben) {
  const d = new Date(ts ?? NaN);
  if (Number.isNaN(d.getTime())) return "";
  try { return schreiben(d); } catch { return ""; }
}
