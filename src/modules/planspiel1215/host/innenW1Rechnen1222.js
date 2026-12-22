// ============================================================
//  C2-PS-INNEN-W1 · 22.12.2026 — CE QUE L'APP SAIT DÉJÀ CALCULER, pour les bâtiments de W1 (clé planspiel:innen_modell_1222, AUS : jamais chargé).
//   · ersatz   qui peut reprendre une place : chaque personne jugée par le moteur du personnel de la V2 sur l'état déjà chargé (la lecture du
//              SIMKERN), avec sa réponse déjà donnée pour ce jour et ce qui reste à éclaircir. Aucune règle neuve ici.
//   · auftraege  les projets avec leurs heures de contrat et la consommation de leurs positions LV (projekte/lvVerbrauch1213.js#losVerbrauch).
//              JAMAIS un montant, un prix ou un budget.
//  LECTURE SEULE. Pas lu → null → « nicht gelesen ».
// ============================================================
import { isoTag } from "../lesen/innen/_innen.js";
import { einheitAusKurztext } from "../../projekte/lvLose.js";

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const t = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);

const HOECHSTENS = 3;   // personnes nommées par fonction ; les autres sont comptées
/**
 * PUR : qui peut reprendre une place, Schicht par Schicht et fonction par fonction. `welt` = simkern/lesen.js#weltLesen ; le juge est celui de la V2
 * (`pruefen` = personal/motor.js#kandidatPruefen : fonction, Nachweis, absence, « nein » déclaré, 11 Std. de repos, autre Schicht).
 * → [{ montag, bi, d, funktion, personen: [{ ma, frei, klaeren }], weitere, nein, rest }]
 *   frei  true = la personne s'est déclarée libre ce jour, false = pas encore de réponse, null = réponses non lues ; nein = combien ont répondu non.
 *   rest  ce qui reste ouvert même avec un remplaçant (véhicule, lit, matériel).
 */
export function ersatzFlach(weeks, gelesen, { jetzt = 0, pruefen, grundText, normFunktion = (x) => x, lage = null } = {}) {
  if (!Array.isArray(weeks) || !istObj(gelesen) || gelesen.gelesen !== true) return null;
  const W = gelesen.welt, montage = new Map(weeks.map((w) => [t(w && w.tag), isoTag(w && w.monday)]).filter(([k, m]) => k && m));
  const personen = liste(W.personal && W.personal.ressourcen).filter((r) => r && r.typ === "person"), antworten = t(W.personal && W.personal.quellen && W.personal.quellen["Verfügbarkeit"]);
  const plan = new Map(); for (const z of liste(W.personal && W.personal.zuteilungen)) { if (!plan.has(z.ressourceId)) plan.set(z.ressourceId, []); plan.get(z.ressourceId).push(z); }
  const aus = [];
  for (const e of liste(W.engagements)) {
    const m = /^(.*)\|(\d+)\|([0-6])$/.exec(t(e.engagementId)), montag = m ? montage.get(m[1]) : null;
    if (!montag || !(e.segment.bis > jetzt)) continue;
    const frei = personen.filter((p) => !(plan.get(p.id) || []).some((z) => z.engagementId === e.engagementId));
    const rest = lage && lage.get(e.engagementId) ? [...new Set(liste(lage.get(e.engagementId).gruende).filter((g) => g && ["fahrzeug", "unterkunft", "material"].includes(g.bedingung)).map((g) => t(g.text)).filter(Boolean))] : [];
    for (const funktion of new Set(liste(e.posten).map((p) => t(p && p.funktion)).filter(Boolean))) {
      const gut = []; let nein = 0;
      for (const p of frei) {
        const u = pruefen(p, { funktion, segment: e.segment, baustelle: e.baustelle || "" }, plan.get(p.id) || []);
        if (u.ok) gut.push({ ma: t(p.id), frei: antworten && antworten !== "gelesen" ? null : !u.vorbehalt.includes("VERFUEGBARKEIT_OFFEN"), klaeren: [...new Set(u.vorbehalt.map((c) => t(grundText(c, funktion))))].filter(Boolean) });
        else if (u.nein.every((c) => c === "NICHT_VERFUEGBAR")) nein += 1;
      }
      gut.sort((x, y) => x.klaeren.length - y.klaeren.length || (x.ma < y.ma ? -1 : 1));
      aus.push({ montag, bi: +m[2], d: +m[3], funktion: normFunktion(funktion) || funktion, personen: gut.slice(0, HOECHSTENS), weitere: Math.max(0, gut.length - HOECHSTENS), nein, rest });
    }
  }
  return aus;
}

/** De la semaine en cours jusqu'au dimanche `bis` (si la semaine regardée vient plus tard). */
export async function ersatzLesen(b, { bis = null } = {}) {
  const [E, L, G, M, F] = await Promise.all([import("./plan1222/simkern/eingang.js"), import("./plan1222/simkern/lesen.js"), import("./plan1222/simkern/lage.js"), import("../../v2/personal/motor.js"), import("../../../lib/funktionen.js")]);
  const e = E.eingangAusApp(); if (!e.stand) return null;
  const w = L.weltLesen(e.stand, L.wochenZwischen(e.heute, bis && bis > e.heute ? bis : e.heute)); if (!w.gelesen) return null;
  return ersatzFlach(b.weeks, w, { jetzt: e.jetzt, pruefen: (p, slot, plan) => M.kandidatPruefen(p, slot, plan, M.RUHE_STANDARD), grundText: M.grundText, normFunktion: F.normFunktion, lage: G.schichtenLesen(w.welt) });
}

const zahl = (v) => { if (typeof v === "number") return Number.isFinite(v) ? v : null; const s = t(v); if (!s) return null; const n = Number(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s); return Number.isFinite(n) ? n : null; };
/** PUR : projets et Nachträge → ce qui se dit sans argent. `verbrauch` = losVerbrauch. */
export function auftraegeFlach(projekte, nachtraege, verbrauch) {
  if (!Array.isArray(projekte)) return null;
  return projekte.filter((p) => istObj(p) && t(p.id) && !p.geloescht).map((p) => {
    const h = Object.values(istObj(p.sollStunden) ? p.sollStunden : {}).map(zahl).filter((x) => x != null), z = istObj(p.zeitraum) ? p.zeitraum : {};
    const lose = liste(p.lose).filter(istObj).map((l) => ({ nr: t(l.projektNr) || null, positionen: verbrauch(l, { nachtraege: liste(nachtraege) }).filter((x) => x.soll > 0 || x.verbraucht > 0).map((x) => {
      const k = einheitAusKurztext(x.kurztext), e = t((liste(l.positionen).find((y) => t(y && y.nr).replace(/\.+$/, "") === x.nr) || {}).einheit) || k.einheit;
      return { nr: x.nr, text: k.text.slice(0, 60), soll: x.soll, verbraucht: x.verbraucht, stufe: x.stufe, einheit: /^(h|std)\.?$/i.test(e) ? "Std." : e };
    }) }));
    return { id: t(p.id), titel: t(p.titel) || null, pnr: t(p.pnr) || null, anrs: liste(p.anrs).map(t).filter(Boolean), baustellen: liste(p.baustellen).map(t).filter(Boolean), archiviert: !!p.archiviert, von: isoTag(z.von) || null, bis: isoTag(z.bis) || null, stunden: h.length ? Math.round(h.reduce((a, x) => a + x, 0) * 10) / 10 : null, lose };
  });
}
export async function auftraegeLesen(b) {
  const [R, V] = await Promise.all([import("../../projekte/repository.js"), import("../../projekte/lvVerbrauch1213.js")]);
  const [p, n] = await Promise.all([Array.isArray(b.projekte) ? b.projekte : R.projekteRepository.liste(), Array.isArray(b.nachtraege) ? b.nachtraege : R.projekteRepository.nachtraege()]);
  return auftraegeFlach(p, n, V.losVerbrauch);
}
