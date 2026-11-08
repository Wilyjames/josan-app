// Le salut et les initiales de l'en-tête MA (MaKopf).
// Salut : après la Schicht « Gute Arbeit » (heute-nach.png), sinon selon l'heure — les mots déjà
// traduits de la maison (Schöne Nacht / Guten Morgen / Hallo / Guten Tag / Guten Abend).
export function kopfGruss(jetzt = new Date(), phase = null) {
  if (phase === "nach") return "Gute Arbeit";
  const h = jetzt.getHours();
  return h < 5 ? "Schöne Nacht" : h < 11 ? "Guten Morgen" : h < 14 ? "Hallo" : h < 18 ? "Guten Tag" : "Guten Abend";
}

/** « MA-13 » → « 13 » (palette) ; « Fabian Nack » → « FN » ; « Dorian » → « D ». */
export function initialen(name = "") {
  const n = String(name || "").trim();
  const ziffern = /-(\d{1,3})$/.exec(n);
  if (ziffern) return ziffern[1];
  const t = n.split(/\s+/).filter(Boolean);
  return ((t[0] || "")[0] || "").toUpperCase() + ((t.length > 1 ? t[t.length - 1][0] : "") || "").toUpperCase();
}
