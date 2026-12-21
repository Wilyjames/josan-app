// ============================================================
//  V2 · ZIEL · rbPruefer.js (T-B, vague 2, 16.12.2026) — LE JUGE DU PERSONNEL DE R-B BRANCHÉ À LA PLACE DE L'INTERFACE LOCALE.
//  R-B (`src/modules/v2/personal/motor.js`, `personalPruefen`) juge chaque candidat poste par poste : fonction et Schein
//  sur TOUT le segment, dossier `gesperrt`, absence/Schulung (existence seule), Verfügbarkeit « nein » / non déclarée,
//  repos de 11 Std. contre le plan réel, Baustellen admises. On l'appelle UNE fois par lot d'engagements (grenzeKnoten 1 :
//  seul le jugement nous sert, pas sa recherche) et on lit `detail.teams[].posten[].kandidaten[]` : { zulaessig, sicher }.
//  · zulaessig && sicher        → { ok: true }
//  · zulaessig && !sicher       → { ok: true, unsicher: true }  (Schein offen, Verfügbarkeit offen, registre non lu)
//  · !zulaessig                 → { ok: false, grund: <texte R-B> }
//  La recherche commune (L4) reste ici : R-B ne connaît ni véhicules, ni lits, ni prix, ni mandat.
//  PUR : importe seulement ../personal/motor.js (pur, kern seul).
// ============================================================
import { personalPruefen } from "../personal/motor.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const istRb = (r) => !!r && r.typ === "person" && !Array.isArray(r.eigenschaften && r.eigenschaften.funktionen);

/**
 * @param o.engagements  engagements à juger (format ziel / kern Bedarf)
 * @param o.ressourcen   toutes les ressources (seules les personnes au format R-B sont jugées)
 * @param o.zuteilungen  plan réel (Zuteilung[]) : hors de ces engagements, la personne est occupée (chevauchement, repos)
 * @param o.quellen, o.regeln  comme personalPruefen
 * @returns pruefer { person(r, e, slot) } + `stand` (nombre de jugements, sources)
 */
export function rbPruefer({ engagements = [], ressourcen = [], zuteilungen = [], quellen = {}, regeln = {} } = {}) { const tor = rbTor(); const gm = tor.an ? rbGemerkt(engagements, ressourcen, zuteilungen, quellen, regeln, tor) : null; if (gm && gm.wert) return rbAusgabe(gm.wert);   // fix:v2_lage_schnell4_1221 : les mêmes entrées (mêmes objets) → le même jugement, fait une fois (AUS : rien)
  const personen = ressourcen.filter(istRb);
  const urteil = new Map();          // engagementId|funktion → Map(rid → {ok, unsicher, grund})
  let aufrufe = 0;
  if (engagements.length && personen.length) {
    aufrufe = 1;
    const r = personalPruefen({
      bedarfe: engagements.map((e) => ({ engagementId: e.engagementId, baustelle: e.baustelle, segment: e.segment, posten: (e.posten || []).filter((p) => p.anzahl > 0), geschuetzt: false })),
      ressourcen: personen, zuteilungen, quellen, regeln, grenzeKnoten: 1, ...(tor.an && tor.schnell ? { schnell: true } : {}),   // fix:v2_lage_schnell4_1221 : le juge rapide de R-B (concept:v2_perf_1219, même sortie : suchen-schnell-1219) ; AUS : l'appel d'hier
    });
    for (const v of r.verdikte || []) {
      for (const t of (v.detail && v.detail.teams) || []) {
        for (const p of t.posten || []) {
          const k = `${v.engagementId}|${p.funktion}`;
          if (urteil.has(k)) continue;
          const m = new Map();
          for (const c of p.kandidaten || []) m.set(c.ressourceId, c.zulaessig ? { ok: true, unsicher: !c.sicher } : { ok: false, grund: txt(c.text) || "R-B: nicht zulässig" });
          urteil.set(k, m);
        }
      }
    }
  }
  return rbAblegen(gm, {   // fix:v2_lage_schnell4_1221 : AN, gardé pour les mêmes entrées ; AUS : l'objet d'hier, tel quel
    person(r, e, slot) {
      // renfort fictif (funktionen en liste, hors format R-B) : R-B ne le connaît pas et ne le juge pas ; il reste
      // « à confirmer » (jamais sûr), son admission se fait par fonction, Baustelle admise et disponibilité (suche.passt).
      if (!istRb(r)) return { ok: true, unsicher: true };
      const m = urteil.get(`${e.engagementId}|${slot.funktion}`);
      if (!m) return { ok: false, grund: "R-B hat diesen Posten nicht beurteilt" };
      return m.get(r.id) || { ok: false, grund: "R-B kennt diese Person nicht" };
    },
    stand: { aufrufe, posten: urteil.size, personen: personen.length },
  });
}

// fix:v2_lage_schnell4_1221 (AUS) — n°130, 4e lot : la Tafel de la Lage (rahmenTafel, gewinnTafel) appelle le jumeau inversé
// avec les juges du direct (szenario/kreuzRichter.js) 17 fois pour UN état ; chaque appel refait ici le même jugement R-B de
// toutes les personnes pour tous les Einsätze (profil Chromium : ~2,6 s). AN : le jugement est gardé pour les MÊMES entrées —
// mêmes objets (engagements, zuteilungen, quellen, chaque personne jugée), mêmes valeurs de `regeln` (clé à clé), même clé
// concept:v2_perf_1219 ; le moteur est pur et ne modifie pas ses entrées. Chaque appelant reçoit son propre objet (même
// `person`, copie de `stand`). Quatre entrées gardées au plus. AUS : rien n'est gardé, `rbAblegen(null, x)` rend x.
// ziel reste pur (banc reinheit : kern, ziel et motor.js seulement) : les deux clés arrivent par une PORTE, posée par
// anschluss/lageSchnell4.js (`rbTorSetzen`) ; porte absente ou qui lève → AUS.
let TOR = null;
/** La porte des clés : `f()` → { an: fix:v2_lage_schnell4_1221, schnell: concept:v2_perf_1219 }. */
export function rbTorSetzen(f) { TOR = typeof f === "function" ? f : null; }
const rbTor = () => { try { const t = TOR ? TOR() : null; return { an: !!(t && t.an === true), schnell: !!(t && t.schnell === true) }; } catch { return { an: false, schnell: false }; } };
const GEMERKT = [];
const gleicheRegeln = (a, b) => { const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every((k, i) => k === kb[i] && Object.is(a[k], b[k])); };
function rbGemerkt(engagements, ressourcen, zuteilungen, quellen, regeln, tor) {
  const personen = Array.isArray(ressourcen) ? ressourcen.filter(istRb) : null;
  if (!personen || !regeln || typeof regeln !== "object") return null;
  const k = { engagements, zuteilungen, quellen, regeln: { ...regeln }, personen, perf: tor.schnell };
  const wert = GEMERKT.find((g) => g.k.engagements === engagements && g.k.zuteilungen === zuteilungen && g.k.quellen === quellen && g.k.perf === k.perf
    && gleicheRegeln(g.k.regeln, regeln) && g.k.personen.length === personen.length && g.k.personen.every((p, i) => p === personen[i]));
  return { k, wert: wert ? wert.wert : null };
}
const rbAusgabe = (w) => ({ person: w.person, stand: { ...w.stand } });
function rbAblegen(gm, w) {
  if (!gm) return w;
  GEMERKT.unshift({ k: gm.k, wert: { person: w.person, stand: { ...w.stand } } });
  GEMERKT.length = Math.min(GEMERKT.length, 4);
  return w;
}
