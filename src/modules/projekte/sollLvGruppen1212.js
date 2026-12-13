// ============================================================
//  PROJEKTE · SOLL AUS DEN LV-GRUPPEN (12.12.2026) — ordre de la propriétaire :
//  « Tous les Soll des 4 projets ne sont pas remplis — tous les Soll de toutes les fonctions doivent être remplis. »
//
//  Clé CLIENT `projekte:soll_lv_gruppen_1212` (read_from) — AUS (absente, autre valeur, carte illisible) : rien n'appelle
//  ce calcul, chaque écran et chaque candidat est celui d'hier à l'octet. Fiche : docs/schalter/projekte-soll-lv-gruppen-1212.md.
//
//  LE FAIT. Le LV « Sicherungsleistungen 2027 » (les 4 Lose d'Offenbach) chiffre des HEURES PAR GROUPE DE POSITIONS, pas par
//  fonction : 01.01.0010 Einsatz Sicherungsaufsicht (h), 01.02.0010 Einsatz Sicherungspersonal (h), 03.02.0010 Zulage
//  Bahnerdungsberechtigter (ZSS, une Zulage, pas d'heures). Fonction → groupe : la même affectation que la table 102 des LN
//  (la table ABRUF_TABELLE de src/lib/lv (lettres des LN) ; codes de src/lib/funktionen.js) :
//      01.01 = 150 SA (Sakra), 300 SAS          → POOL partagé (heures de la position .0010)
//      01.02 = 100 SI, 325 BÜP, 350 HBÜP, 375 HIB → POOL partagé
//      250 BAE                                  → la Zulage 03.02.0010 seule (aucun pool d'heures, aucun Nachtrag d'heures)
//      tout autre code (175, 200, 225, 275, 400, 425, fonctions maison) → aucune position dans ce LV : Soll 0 h « nicht im LV »
//
//  LES RÈGLES (Soll EFFECTIF, calculé à l'affichage, JAMAIS écrit) :
//   · un projet visé = `nachtragModell === true` ET au moins une position-pool (.0010 en heures) dans ses Lose. Sinon `null` :
//     l'appelant garde le calcul d'hier, même clé AN. Les positions se LISENT dans les Lose (mengeLV + mengeNT, prix) ;
//     rien n'est inventé : une position absente = ses fonctions sont « nicht im LV ».
//   · un POOL se compte UNE fois (Soll gesamt = Σ des pools, pas Σ par fonction) et son dépassement se mesure en
//     Σ Ist de ses fonctions contre le pool : UN candidat par groupe.
//   · une valeur SAISIE par la Leitung (projekt.sollStunden / preise) l'EMPORTE : égale au pool, la fonction reste dans le
//     pool (c'est la saisie du 03.12 tirée du LV : 150 = 13 750, 100 = 8 750) ; différente, la fonction a son PROPRE Soll
//     (« eigen »), hors pool, comparé code par code comme hier. Un prix saisi l'emporte sur le prix du LV.
//
//  CE FICHIER EST PUR : ni React, ni stockage, ni horloge, aucune écriture. PAIE : rien ici ne lit un taux de paie.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { zahlAusDe } from "../../lib/format.js";
import { FUNKTIONS_KATALOG } from "../../lib/funktionen.js";
import { sasInfragoAn } from "../../lib/kunden.js";

export const SOLL_LV_GRUPPEN_SCHALTER = "projekte:soll_lv_gruppen_1212";
/** Seul « an » allume ; toute erreur = AUS. */
export const sollLvGruppenAn = () => { try { return schalterAn(SOLL_LV_GRUPPEN_SCHALTER) === true; } catch { return false; } };

/** Le groupe de positions → ses fonctions (table 102 des LN, par code). Ordre = ordre d'affichage. */
export const LV_GRUPPEN = Object.freeze([
  Object.freeze({ gruppe: "01.01", art: "pool", nr: "01.01.0010", codes: Object.freeze(["150", "300"]) }),   // 13.12 · funktion:sas_infrago_1213 AN : 300 (Schaltantragsteller) sort du pool → « nicht im LV » (gruppenCodes)
  Object.freeze({ gruppe: "01.02", art: "pool", nr: "01.02.0010", codes: Object.freeze(["100", "325", "350", "375"]) }),
  Object.freeze({ gruppe: "03.02", art: "zulage", nr: "03.02.0010", codes: Object.freeze(["250"]) }),
]);

const txt = (v) => (v == null ? "" : String(v).trim());
/** Les codes d'un groupe : sous funktion:sas_infrago_1213, 300 SAS (= Schaltantragsteller dans l'app) n'est pas une Sicherungsaufsicht. */
const gruppenCodes = (g) => (g.gruppe === "01.01" && sasInfragoAn() ? g.codes.filter((c) => c !== "300") : g.codes);
const nrKey = (v) => txt(v).replace(/\.+$/, "");
const R2 = (x) => Math.round((+x || 0) * 100) / 100;
const num = (v) => { const n = typeof v === "number" ? v : zahlAusDe(v); return n == null || !Number.isFinite(+n) ? null : +n; };
const gesetzt = (v) => v != null && v !== "" && num(v) != null;
/** « [h] Einsatz Sicherungsaufsicht » → « Sicherungsaufsicht ». */
export const gruppenTitel = (kurztext) => txt(kurztext).replace(/^\[[^\]]*\]\s*/, "").replace(/^Einsatz\s+/i, "");
/** Le sigle d'un code (« 300 » → « SAS ») ; inconnu → le code seul. */
export const kuerzelVon = (code) => { const f = FUNKTIONS_KATALOG.find((x) => x.code === String(code)); return f ? f.kuerzel : ""; };
export const fnLabel = (code) => { const k = kuerzelVon(code); return k ? `${code} ${k}` : String(code); };

/** Une position du LV, lue dans TOUS les Lose du projet (menge = Σ mengeLV + mengeNT ; prix = le même partout, sinon null). */
function positionLesen(projekt, nr) {
  let menge = 0, preis, gefunden = null, preisUneinig = false;
  for (const los of (projekt && projekt.lose) || []) {
    for (const p of (los && los.positionen) || []) {
      if (!p || nrKey(p.nr) !== nr) continue;
      gefunden = gefunden || p;
      menge += (num(p.mengeLV) || 0) + (num(p.mengeNT) || 0);
      const pr = num(p.preis);
      if (preis === undefined) preis = pr; else if (pr !== preis) preisUneinig = true;
    }
  }
  if (!gefunden) return null;
  return { nr, einheit: txt(gefunden.einheit), kurztext: txt(gefunden.kurztext), titel: gruppenTitel(gefunden.kurztext),
    menge: R2(menge), preis: preisUneinig || preis == null ? null : preis };
}

/**
 * Le Soll effectif de CHAQUE fonction d'un projet visé, ou `null` (projet non visé : l'appelant garde hier).
 * `codes` = les codes de la grille (défaut : le catalogue des fonctions) ; les codes saisis au projet s'y ajoutent.
 * Rend { gruppen: [...], funktionen: { [code]: {...} }, sollGesamt, reihenfolge: [code…] }.
 */
export function sollLvGruppen(projekt, { codes = null } = {}) {
  if (!projekt || projekt.nachtragModell !== true || !Array.isArray(projekt.lose)) return null;
  const pos = Object.fromEntries(LV_GRUPPEN.map((g) => [g.gruppe, positionLesen(projekt, g.nr)]));
  const poolDa = LV_GRUPPEN.some((g) => g.art === "pool" && pos[g.gruppe] && pos[g.gruppe].einheit === "h");
  if (!poolDa) return null;
  const sollIn = projekt.sollStunden || {}, preisIn = projekt.preise || {};
  const alle = [...new Set([...(codes || FUNKTIONS_KATALOG.map((f) => f.code)), ...Object.keys(sollIn), ...Object.keys(preisIn)].map(String).filter(Boolean))];
  const funktionen = {};
  const gruppen = [];
  const inGruppe = new Set();
  for (const g of LV_GRUPPEN) {
    const p = pos[g.gruppe];
    const istPool = g.art === "pool" && p && p.einheit === "h";
    const istZulage = g.art === "zulage" && !!p;
    if (!istPool && !istZulage) continue;   // position absente (ou pas en heures) : ses fonctions restent « nicht im LV »
    const mitglieder = gruppenCodes(g).filter((c) => alle.includes(c));
    const poolCodes = [], eigene = [];
    for (const c of mitglieder) {
      inGruppe.add(c);
      const s = sollIn[c], explizit = gesetzt(s), pExplizit = gesetzt(preisIn[c]);
      const preis = pExplizit ? num(preisIn[c]) : (istPool ? p.preis : null);
      const preisQuelle = pExplizit ? "projekt" : (istPool && p.preis != null ? "lv" : null);
      if (istPool && (!explizit || num(s) === p.menge)) {
        poolCodes.push(c);
        funktionen[c] = { code: c, art: "pool", gruppe: g.gruppe, nr: p.nr, soll: p.menge, explizit, preis, preisQuelle };
      } else if (explizit) {
        eigene.push(c);
        funktionen[c] = { code: c, art: "eigen", gruppe: g.gruppe, nr: p.nr, soll: num(s), explizit: true, preis, preisQuelle };
      } else {   // Zulage (250 BAE) : pas d'heures, la position Zulage seule
        funktionen[c] = { code: c, art: "zulage", gruppe: g.gruppe, nr: p.nr, soll: null, explizit: false, preis, preisQuelle,
          zulage: { menge: p.menge, einheit: p.einheit, preis: p.preis } };
      }
    }
    for (const c of poolCodes) funktionen[c].geteiltMit = poolCodes.filter((x) => x !== c);
    gruppen.push({ gruppe: g.gruppe, art: istPool ? "pool" : "zulage", nr: p.nr, titel: p.titel, einheit: p.einheit,
      menge: p.menge, preis: p.preis, codes: mitglieder, poolCodes, eigene });
  }
  const ohne = [];
  for (const c of alle) {
    if (inGruppe.has(c)) continue;
    const s = sollIn[c], explizit = gesetzt(s), pExplizit = gesetzt(preisIn[c]);
    funktionen[c] = explizit
      ? { code: c, art: "eigen", gruppe: null, nr: null, soll: num(s), explizit: true, preis: pExplizit ? num(preisIn[c]) : null, preisQuelle: pExplizit ? "projekt" : null }
      : { code: c, art: "ohne", gruppe: null, nr: null, soll: 0, explizit: false, preis: pExplizit ? num(preisIn[c]) : null, preisQuelle: pExplizit ? "projekt" : null };
    ohne.push(c);
  }
  gruppen.push({ gruppe: null, art: "ohne", nr: null, titel: "Ohne LV-Position", einheit: "h", menge: 0, preis: null, codes: ohne, poolCodes: [], eigene: ohne.filter((c) => funktionen[c].art === "eigen") });
  // Soll gesamt : chaque pool UNE fois (s'il lui reste une fonction), plus les Soll propres saisis.
  const sollGesamt = R2(gruppen.reduce((s, g) => s + (g.art === "pool" && g.poolCodes.length ? g.menge : 0), 0)
    + Object.values(funktionen).reduce((s, f) => s + (f.art === "eigen" ? f.soll : 0), 0));
  return { gruppen, funktionen, sollGesamt, reihenfolge: gruppen.flatMap((g) => g.codes) };
}

/** Le Soll gesamt en heures sous la clé (AN + projet visé), sinon `undefined` (l'appelant garde son calcul d'hier). */
export function sollGesamtLv(projekt) {
  if (!sollLvGruppenAn()) return undefined;
  const lv = sollLvGruppen(projekt);
  return lv ? lv.sollGesamt : undefined;
}

/** Σ Ist d'un pool (ses fonctions restées au pool). */
export const poolIst = (gruppe, ist) => R2((gruppe.poolCodes || []).reduce((s, c) => s + (+((ist && ist.stunden) || {})[c] || 0), 0));

/**
 * Section 1 des Nachtrag-Kandidaten sous la clé, pour un projet visé (`lv` = sollLvGruppen). Rend la liste des
 * candidats [ref, typ, betreff, menge, einheit, betrag] — l'appelant les passe à son `mach` (doublons, refs).
 *  · un pool dépassé → UN candidat « stunden » (ref `sp:<gruppe>`), au prix de la position du LV ;
 *  · un Soll propre (saisi) → le candidat d'hier, code par code (`st:<code>`) ;
 *  · une fonction sans position avec de l'Ist → « funktion_fremd » (`ff:<code>`), texte d'hier, prix `preisVon` ;
 *  · 250 BAE (Zulage) : aucun candidat d'heures.
 */
export function sollKandidatenLv(lv, ist, { preisVon, zahlDe }) {
  const out = [];
  const stunden = (ist && ist.stunden) || {};
  for (const g of lv.gruppen) {
    if (g.art !== "pool" || !g.poolCodes.length) continue;
    const h = poolIst(g, ist);
    if (h > g.menge) {
      const namen = g.poolCodes.map(fnLabel).join(", ");
      out.push(["sp:" + g.gruppe, "stunden", `Pool ${g.gruppe} ${g.titel} (${namen}): ${zahlDe(h)} h geleistet, ${zahlDe(g.menge)} h vereinbart`,
        h - g.menge, "h", (h - g.menge) * (g.preis || 0)]);
    }
  }
  for (const [code, h] of Object.entries(stunden)) {
    const f = lv.funktionen[code] || { art: "ohne" };
    if (f.art === "eigen") {
      if (h > f.soll) out.push(["st:" + code, "stunden", `Funktion ${code}: ${zahlDe(h)} h geleistet, ${zahlDe(f.soll)} h vereinbart`, h - f.soll, "h", (h - f.soll) * preisVon(code)]);
    } else if (f.art === "ohne" && h > 0) {
      out.push(["ff:" + code, "funktion_fremd", `Funktion ${code} ist nicht im Soll vereinbart`, h, "h", h * preisVon(code)]);
    }
  }
  return out;
}
