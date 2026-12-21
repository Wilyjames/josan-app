// ============================================================
//  K-ROUGES-77 (21.12.2026) — SEMAINE MODÈLE INVENTÉE pour les bancs qui visent du code NON-paie.
//  Ce module n'importe PAS lib/woche.js (fichier de PAIE, jamais lu ni chargé ici) : il est écrit à partir de la forme des
//  semaines que les bancs construisent eux-mêmes (blocks[].days[d].uhrzeit, titles[d], pers[].perDay[d].{gemeldet,funktion}).
//  Même modèle que c3/rouge-wochenplan-impakt-1221 (cbea83d3eb), accepté par COORD3.
//  Pourquoi : depuis be5b6b196f1 / 9683a976dbf (19.12, garde de paie, scripts/paie-garde.vite.mjs), sous vitest tout import
//  de lib/woche.js par du code non-paie reçoit un bouchon NEUTRE (chaque fonction rend undefined). Les bancs qui visent ce
//  code mesuraient donc le bouchon. Un banc l'emploie par un vi.mock de lib/woche.js (voie prévue par la garde, en-tête de
//  paie-garde.vite.mjs) : `vi.mock("<chemin>/woche.js", async (orig) => ({ ...(await orig()), ...(await import("<ce module>")).WOCHE_ERFUNDEN }))`.
//  Les noms non fournis ici restent ceux du bouchon. Aucun seuil ni assertion des bancs touchés.
// ============================================================
import { namensSchluessel } from "../../lib/format.js";
import { dayDate } from "../../lib/dates.js";

const minuten = (hm) => { const m = /^(\d{1,2}):(\d{2})$/.exec(hm || ""); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
/** « 06:00-14:30 », « 22:00 - 06:00 », « 07:00-15:00 P45 » (Pause en minutes), sinon rien. */
const zeit = (u) => {
  const m = /^\s*(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})(?:\s+P(\d+))?\s*$/.exec(String(u || ""));
  if (!m) return { von: "", bis: "", net: 0 };
  let dauer = minuten(m[2]) - minuten(m[1]); if (dauer <= 0) dauer += 24 * 60;
  // Pause : celle écrite (« P45 »), sinon le minimum légal public (ArbZG § 4 : plus de 6 h → 30 min, plus de 9 h → 45 min).
  const pause = m[3] != null ? Number(m[3]) : dauer > 9 * 60 ? 45 : dauer > 6 * 60 ? 30 : 0;
  return { von: m[1], bis: m[2], net: Math.max(0, dauer - pause) };
};

export function weekEinsaetze(week) {
  const out = []; if (!week) return out;
  (week.blocks || []).forEach((b, bi) => {
    if (!b) return;
    for (let d = 0; d < 7; d++) {
      const D = (b.days && b.days[d]) || {};
      if (!(String(D.uhrzeit || "").trim() || (b.titles && b.titles[d]))) continue;
      const { von, bis, net } = zeit(D.uhrzeit);
      (b.pers || []).forEach((p, pi) => {
        const pd = (p && p.perDay && p.perDay[d]) || {}; const name = String(pd.gemeldet || "").trim();
        if (!name) return;
        out.push({ id: `${week.tag}_${bi}_${d}_${pi}`, weekTag: week.tag, monday: week.monday, tag: d, name, funktion: String(pd.funktion || ""), von, bis, net, block: bi, pi, uhrzeit: D.uhrzeit,
          baustelle: String((b.titles && b.titles[d]) || b.addr || ""),   // le chantier du jour : son titre (sinon l'adresse du Kasten)
          kunde: String(D.kunde || ""), status: String(D.status || ""),
          wirk: { zaehlt: String(D.status || "").trim() === "", label: String(D.status || "") } });   // seul le jour sans statut compte (modèle réduit)
      });
    }
  });
  return out;
}
export const geplanteSchicht = (e) => !!(e && e.von && e.bis);
export function weekAuslastung(week) {
  const m = {};
  for (const e of weekEinsaetze(week)) if (geplanteSchicht(e)) { const k = namensSchluessel(e.name); m[k] = (m[k] || 0) + e.net; }
  return m;
}
export const auslastungStufe = (min) => ((min || 0) >= 48 * 60 ? "over" : (min || 0) >= 40 * 60 ? "warn" : "ok");

/** Un Kasten est actif s'il porte au moins un jour (non annulé : null) avec une heure, ou une personne inscrite ce jour-là. */
export function blockHatEinsatz(b) {
  if (!b) return false;
  for (let d = 0; d < 7; d++) {
    const D = b.days && b.days[d]; if (!D) continue;
    if (String(D.uhrzeit || "").trim()) return true;
    if ((b.pers || []).some((p) => { const x = p && p.perDay && p.perDay[d]; return !!(x && String(x.gemeldet || "").trim()); })) return true;
  }
  return false;
}

/** Toutes les Schichten des semaines chargées (data.weeks). */
export const allEinsaetze = (data) => ((data && data.weeks) || []).flatMap((w) => weekEinsaetze(w));
/** Les Schichten à venir d'une personne (même clé de nom), début et fin en heure locale, triées ; un jour « Storniert » n'y est pas
 *  sauf si on le demande. */
export function nextShifts(data, name, now = new Date(), mitAbgesagten = false) {
  const k = namensSchluessel(name), jetzt = now instanceof Date ? now.getTime() : Date.now(), out = [];
  for (const e of allEinsaetze(data)) {
    if (namensSchluessel(e.name) !== k || !geplanteSchicht(e) || (!mitAbgesagten && /storniert/i.test(e.status))) continue;
    const t = dayDate(e.monday, e.tag); if (!t) continue;
    const [vh, vm] = e.von.split(":").map(Number), [bh, bm] = e.bis.split(":").map(Number);
    const start = new Date(t); start.setHours(vh, vm, 0, 0);
    const end = new Date(t); end.setHours(bh, bm, 0, 0); if (end <= start) end.setDate(end.getDate() + 1);
    if (end.getTime() > jetzt) out.push({ ...e, start, end });
  }
  return out.sort((a, b) => a.start - b.start);
}

export const WOCHE_ERFUNDEN = { weekEinsaetze, geplanteSchicht, weekAuslastung, auslastungStufe, blockHatEinsatz, allEinsaetze, nextShifts };

/** Pour lib/lohn.js (PAIE, même bouchon) — modèle INVENTÉ : minutes nettes d'un créneau « von »–« bis » (minuit franchi = jour
 *  suivant), moins la pause légale publique ci-dessus. Aucun taux, aucun montant. Un banc l'emploie par
 *  `vi.mock("<chemin>/lohn.js", async (orig) => ({ ...(await orig()), ...(await import("<ce module>")).LOHN_ERFUNDEN }))`. */
export function netMinutes(von, bis) { return zeit(`${von}-${bis}`).net; }
export const LOHN_ERFUNDEN = { netMinutes };
