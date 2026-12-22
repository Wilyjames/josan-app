// ============================================================
//  C2-KONZEPT-RESTE (22.12.2026) · v2Verlagert1222.js — LA LECTURE POUR « AMÉLIORÉ OU SEULEMENT DÉPLACÉ ? » (concept 1.3), HORS V2.
//  Appelée par src/lib/v2Zufuhr.js#v2VerlagertLaden, sous concept:v2_verlagert_echt_1222 (AUS : jamais appelée). Passe les semaines
//  DÉJÀ chargées par la lecture existante du Wochenplan (projektierung/wochenplan.js#schichtenLesen) et ne laisse sortir que
//  l'utile : aucun nom de personne, aucune adresse, aucun montant. Rien n'est lu au réseau, rien n'est écrit.
// ============================================================
const txt = (v) => (v == null ? "" : String(v)).trim();
const UHR = /^(\d{1,2}):(\d{2})$/;
const minuten = (von, bis) => {
  const a = UHR.exec(txt(von)), b = UHR.exec(txt(bis));
  if (!a || !b) return null;
  const d = (Number(b[1]) * 60 + Number(b[2])) - (Number(a[1]) * 60 + Number(a[2]));
  return d > 0 ? d : d + 1440;   // la nuit passe minuit
};

/** → { wochen: [lundi ISO], schichten: [{ id, sid, datum, baustelle, status, minuten, besetzt, offen }] } ; null si les semaines ne sont pas lues. */
export function verlagertZeilen(weeks, { schichtenLesen, tagIso }) {
  if (!Array.isArray(weeks)) return null;
  const ok = weeks.filter((w) => w && Array.isArray(w.blocks));
  return { wochen: ok.map((w) => tagIso(w.monday)).filter(Boolean),
    schichten: schichtenLesen(ok).filter((s) => s.datum).map((s) => ({ id: `${s.weekTag}|${s.bi}|${s.tag}`, sid: txt(s.sid), datum: s.datum, baustelle: txt(s.baustelle), status: txt(s.status),
      minuten: minuten(s.von, s.bis), besetzt: ((s.personal && s.personal.personen) || []).length, offen: ((s.personal && s.personal.offenePositionen) || []).length })) };
}

export async function verlagertLaden({ weeks = null } = {}) {
  const [wp, da] = await Promise.all([import("../modules/projektierung/wochenplan.js"), import("./dates.js")]);
  return verlagertZeilen(weeks, { schichtenLesen: wp.schichtenLesen, tagIso: (m) => { const x = m ? da.dayDate(m, 0) : null; return x && !isNaN(x) ? da.isoDay(x) : ""; } });
}
