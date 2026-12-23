// ============================================================
//  C2-EINSTELLEN 8b (23.12.2026) — LES DONNÉES DE BASE ABSENTES, COMPTÉES : lits, heures de contrat, TÜV, Nachweise expirés, postes sans prix.
//  Chaque compte prend la règle de l'écran qui possède la donnée ; rien n'est recalculé autrement ici.  Chargé avec WasFehlt.jsx seulement.
//  → { n, von, namen } ; `namen` = ce qu'il faut remplir, pour le lire dans la page.  Une source null (non lue) reste null.
// ============================================================
import { dokumentStatus } from "../verwaltung/logic.js";
import { bettenListe } from "../unterkunft/logic.js";
import { maOhneVertrag } from "../../lib/planung/vertragsKontingent.js";
import { weekEinsaetzeGemerkt } from "../../lib/weekEinsaetzeCache.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { ficheAktiv } from "../stammdaten/ficheLuecken.js";
import { fnCode, gehoertZuProjekt, preisVon } from "../projekte/logic.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const lebt = (x) => x && !x.geloescht && !x.deletedAt;
const aktive = (sd, jetzt) => liste(sd && sd.mitarbeiter).filter((m) => lebt(m) && !m.archiviert && ficheAktiv(m, isoDay(jetzt)));   // une sortie à venir compte encore

/** Les lits de toutes les maisons : le nombre, et les maisons qui n'en ont aucun. */
export function bettenStand(haeuser) {
  const h = liste(haeuser).filter((u) => lebt(u) && u.aktiv !== false);
  return { betten: h.reduce((s, u) => s + bettenListe(u).length, 0), von: h.length, namen: h.filter((u) => !bettenListe(u).length).map((u) => u.name || "ohne Namen") };
}

/** Les personnes actives sans heures de contrat (ni réglées, ni par la Vertragsart). */
export function vertragStand(sd, jetzt = new Date()) {
  const da = aktive(sd, jetzt), ohne = maOhneVertrag({ ...sd, mitarbeiter: da });
  return { n: ohne.length, von: da.length, namen: ohne.map((m) => m.name) };
}

/** Les personnes actives dont un Nachweis est expiré sans pièce plus récente du même type. Le type n'est jamais nommé (il peut être médical). */
export function nachweisStand(verwaltung, sd, jetzt = new Date()) {
  const neu = new Map();
  for (const d of liste(verwaltung && verwaltung.maDokumente)) {
    if (!lebt(d) || !d.mitarbeiterId) continue;
    const k = `${d.mitarbeiterId}|${d.typId}`, a = neu.get(k), bis = (x) => String(x.ablaufAm || "9999-12-31");
    if (!a || bis(d) > bis(a)) neu.set(k, d);
  }
  const weg = new Set([...neu.values()].filter((d) => dokumentStatus(d.ablaufAm, undefined, jetzt) === "abgelaufen").map((d) => d.mitarbeiterId));
  const da = aktive(sd, jetzt), l = da.filter((m) => weg.has(m.id));
  return { n: l.length, von: da.length, namen: l.map((m) => m.name) };
}

/** Les postes planifiés dès le mois courant dont la fonction n'a aucun prix : projet d'abord, puis catalogue du client. */
export function postenOhnePreis({ weeks, projekte, kataloge = {}, jetzt = new Date() }) {
  const ab = `${isoDay(jetzt).slice(0, 7)}-01`, pj = liste(projekte).filter(lebt), je = new Map();
  let n = 0, von = 0;
  for (const w of liste(weeks)) for (const e of weekEinsaetzeGemerkt(w)) {
    const d = w.monday ? dayDate(w.monday, e.tag) : null;
    if (!d || isoDay(d) < ab || !(e.wirk && (e.wirk.zaehlt || e.unbestaetigt))) continue;
    von++;
    const p = pj.find((x) => gehoertZuProjekt(x, e)) || null, code = fnCode(e.funktion), kunde = p ? p.kunde : e.kunde;
    if (preisVon(p, (kataloge || {})[kunde], code) > 0) continue;
    n++;
    const k = p ? `${p.name || p.pnr || "Projekt"}: Funktion ${code || "ohne Nummer"}` : `${e.baustelle || "Baustelle"}: kein Projekt`;
    je.set(k, (je.get(k) || 0) + 1);
  }
  return { n, von, namen: [...je].sort((a, b) => b[1] - a[1]).map(([k, z]) => `${k} (${z})`) };
}
