// ============================================================
//  PLANSPIEL · WIRTSCHAFT P1 (compte 4, 22.12.2026 ; AU-6.7) — LA PRESTATION DERRIÈRE UNE MÖGLICHKEIT : projet, position LV, volume restant,
//  ce qui serait facturable, l'écart au budget. Clé planspiel:wirtschaft_1222. PUR.
//  Règles de l'app, aucune neuve : projet = projekte/logic.js#gehoertZuProjekt ; prix = #preisVon, sinon la position du LV
//  (sollLvGruppen1212.js, projets au modèle Nachtrag) ; volume = lvLose.js#projektLvStand (LN et factures).
//  Facturable = seulement ce qui serait tenu ET prouvé : dit au conditionnel, jamais ajouté aux coûts ni compté comme acquis.
// ============================================================
import { gehoertZuProjekt, preisVon } from "../../../../projekte/logic.js";
import { funktionStandard } from "../../../../standardwerte/katalog.js";
import { projektLvStand } from "../../../../projekte/lvLose.js";
import { sollLvGruppen } from "../../../../projekte/sollLvGruppen1212.js";
import { dauerVon } from "../../wennEinsModell1222.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const r2 = (n) => Math.round(n * 100) / 100;

const lvVon = (p) => { try { return sollLvGruppen(p); } catch { return null; } };
/** Une fonction dans un projet : { preis, position: { nr, titel, rest, soll } | null }. */
function preisUndPosition(p, q, code) {
  const lv = lvVon(p);
  const f = lv && lv.funktionen[code], preis = preisVon(p, (q.kataloge || {})[p.kunde] || {}, code) || (f && f.preis) || null;
  if (!f || !f.nr || f.art === "zulage" || !q.lvDaten) return { preis, position: null };
  const pos = liste((projektLvStand(p, q.lvDaten) || {}).lose).flatMap((l) => l.positionen).filter((x) => x.nr === f.nr);
  return { preis, position: pos.length ? { nr: f.nr, titel: String(pos[0].kurztext || "").replace(/^\[[^\]]*\]\s*/, ""), einheit: pos[0].einheit || "h", rest: r2(pos.reduce((s, x) => s + x.rest, 0)), soll: r2(pos.reduce((s, x) => s + x.soll, 0)), offen: r2(pos.reduce((s, x) => s + (x.offen || 0), 0)) } : null };
}

/**
 * → [{ ort, projekt, projektId, grund, zeilen: [{ code, stunden, preis, betrag, position, reicht }], moeglich, verloren }] : une entrée par chantier.
 * moeglich / verloren : euros si la Schicht tient / ne tient pas ; null = un prix manque (nommé dans `grund` ou la ligne).
 */
export function leistungVon(b, r, q) {
  const Q = q || {}, sicht = new Map([...b.gezeigt, ...r.roh.k.neu].map((x) => [x.engagementId, x])), je = new Map();
  for (const z of liste(r.zeilen)) {
    const e = sicht.get(z.id); if (!e) continue;
    const haelt = z.nachher !== "nicht_moeglich" && z.nachher !== "entfaellt";
    if (!je.has(e.baustelle)) je.set(e.baustelle, { ort: e.baustelle, teile: [] });
    for (const p of liste(e.posten)) je.get(e.baustelle).teile.push({ code: String(p.funktion).trim().split(/\s+/)[0], min: (Number(p.anzahl) || 0) * dauerVon(b, e.segment), haelt });
  }
  return [...je.values()].map(({ ort, teile }) => {
    const leer = { ort, projekt: null, projektId: null, zeilen: [], moeglich: null, verloren: null };
    if (!Array.isArray(Q.projekte)) return { ...leer, grund: "Projekte: nicht gelesen" };
    const P = Q.projekte.filter((p) => p && !p.geloescht && !p.archiviert && gehoertZuProjekt(p, { baustelle: ort }));
    if (P.length !== 1) return { ...leer, grund: P.length ? "Gehört zu mehreren Projekten, kein Preis zuzuordnen" : "Kein Projekt mit dieser Baustelle" };
    const p = P[0], C = new Map();
    for (const t of teile) { const c = C.get(t.code) || { ja: 0, nein: 0 }; c[t.haelt ? "ja" : "nein"] += t.min; C.set(t.code, c); }
    const zeilen = [...C].map(([code, c]) => { const { preis: eigen, position } = preisUndPosition(p, Q, code), ersatz = !eigen && Q.standard ? funktionStandard(p) : null, preis = ersatz || eigen, std = r2(c.ja / 60), weg = r2(c.nein / 60);
      return { code, stunden: std, verloren: weg, preis, betrag: preis ? r2(std * preis) : null, betragVerloren: preis ? r2(weg * preis) : null, position, reicht: null, ...(ersatz ? { standard: true } : null) }; });
    // plusieurs fonctions partagent une position (LV_GRUPPEN) : le volume restant se compare à leur SOMME ; ce qui est abgerufen sans facture confirmée est déjà promis
    for (const z of zeilen) if (z.position) z.reicht = r2(z.position.rest - z.position.offen) >= r2(zeilen.filter((y) => y.position && y.position.nr === z.position.nr).reduce((n, y) => n + y.stunden, 0));
    const s = (f) => (zeilen.every((z) => z[f] != null) ? r2(zeilen.reduce((n, z) => n + z[f], 0)) : null);
    return { ort, projekt: String(p.titel || p.name || "Projekt").trim(), projektId: p.id || null, zeilen, moeglich: s("betrag"), verloren: s("betragVerloren"), grund: zeilen.some((z) => z.preis == null) ? "Preis je Stunde fehlt im Projekt" : null };
  });
}

/** Le budget d'un projet avec ce choix : carte de wirtschaftModell1222.js → { soll, ist, frei, nachher }  ; { stand } si pas de budget, pas lu ou coûts incomplets. */
export function budgetMit(karte, mehr) {
  if (!karte) return { stand: "Budget: nicht gelesen" };
  const B = karte.budget; if (!B || !(B.soll > 0)) return { stand: "kein Budget eingetragen" };
  if (B.ist == null) return { stand: "Kosten des Projekts nicht vollständig", soll: B.soll, mindestens: karte.kosten && karte.kosten.bekannt != null ? karte.kosten.bekannt : null };
  const frei = r2(B.soll - B.ist);
  return { soll: B.soll, ist: B.ist, frei, nachher: mehr == null ? null : r2(frei - mehr) };
}
