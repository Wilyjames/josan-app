// ============================================================
//  TAGESBERICHT · « QUI PORTE LA FONCTION CE JOUR-LÀ » — STUB D (minimal, posé par G1).
//  Le vrai module est celui de D2 (étape D, `traegerAm.js`, même nom, même signature) : M8.ctrl remplace
//  CE fichier par le sien à l'intégration (correction 65a4), sans conflit de nom. En attendant, la règle
//  de la Stufe A : tagesbericht_zuordnungen haupt / vertretung, datées, non archivées ; un jour est
//  « zu vertreten » quand TOUS les titulaires en vigueur sont absents (statut urlaub / krank / frei, Q6).
//  Ni fenêtre d'absence, ni rang, ni « kann nicht » (D) : `fenster`, `raenge`, `kannNicht` sont ignorés.
//
//    traegerAm(funktionId, datum, welt) → { traeger, art, rang, geteilt, werktag, inKraft, konflikt }
//      welt = { zuordnungen: [{ profil_id, funktion_id, art, gueltig_ab, gueltig_bis, archiviert? }],
//               tage?: [{ profil_id, datum, status }], funktionen?: [{ id, archiviert? }], inaktiv?: [profil_id] }
//      art : "haupt" (un titulaire présent), "vertretung" (tous absents, un remplaçant), "ungedeckt" (personne).
//      traeger : les profils qui portent ce jour-là (titulaires présents, ou remplaçants), triés.
//  Pur : aucune lecture, aucune écriture. Aucun lien paie.
// ============================================================
const ABWESEND = ["urlaub", "krank", "frei"];
const istTag = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ""));

function gilt(z, datum) {
  return !!z && !z.archiviert && !z.archiviert_am && istTag(z.gueltig_ab) && z.gueltig_ab <= datum
    && (!z.gueltig_bis || z.gueltig_bis >= datum);
}

/** Lundi–vendredi (les fériés RP restent à D2). */
function werktagGrob(datum) {
  const d = new Date(`${datum}T12:00:00Z`);
  const w = d.getUTCDay();
  return w >= 1 && w <= 5;
}

export function traegerAm(funktionId, datum, welt = {}) {
  const leer = { traeger: [], art: "ungedeckt", rang: null, geteilt: false, werktag: istTag(datum) ? werktagGrob(datum) : false, inKraft: false, konflikt: false };
  if (!funktionId || !istTag(datum)) return leer;
  const w = welt && typeof welt === "object" ? welt : {};
  const funktion = (Array.isArray(w.funktionen) ? w.funktionen : []).find((f) => f && f.id === funktionId);
  if (funktion && (funktion.archiviert || funktion.archiviert_am)) return leer;
  const inaktiv = new Set(Array.isArray(w.inaktiv) ? w.inaktiv : []);
  const zu = (Array.isArray(w.zuordnungen) ? w.zuordnungen : [])
    .filter((z) => z && z.funktion_id === funktionId && gilt(z, datum) && !inaktiv.has(z.profil_id));
  const abwesend = new Set((Array.isArray(w.tage) ? w.tage : [])
    .filter((t) => t && t.datum === datum && ABWESEND.includes(t.status)).map((t) => t.profil_id));
  const haupt = [...new Set(zu.filter((z) => z.art === "haupt").map((z) => z.profil_id))].sort();
  const vertretung = [...new Set(zu.filter((z) => z.art === "vertretung").map((z) => z.profil_id))].filter((p) => !haupt.includes(p)).sort();
  const da = haupt.filter((p) => !abwesend.has(p));
  const basis = { ...leer, inKraft: zu.length > 0, geteilt: haupt.length > 1 };
  if (da.length) return { ...basis, traeger: da, art: "haupt", rang: 0 };
  const vda = vertretung.filter((p) => !abwesend.has(p));
  if (vda.length) return { ...basis, traeger: vda, art: "vertretung", rang: 1 };
  return basis;
}
