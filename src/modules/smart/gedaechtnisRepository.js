// ============================================================
//  12.11.2026 · SUITE JOSAN ASSISTANT G8 — L'HISTORIQUE, LES FAVORIS ET LES
//  VEILLES DE JOSAN SUR LE COMPTE (docs/PLAN-m2-josan-g8-1112.md ; migration
//  20261112431320 ; décisions de M2 du 12.11 14:50Z).
//
//  LE MÊME GESTE QUE CH3 (`auftragRepository.js`) : un stockage de la même
//  forme (`getItem` / `setItem`, synchrones), qui garde la copie de
//  l'appareil PAR COMPTE (`<clef>@konto:<id>`) et la range sur le compte
//  (`josan_gedaechtnis_lesen` / `josan_gedaechtnis_schreiben`). Les règles de
//  `lib/assistent/gedaechtnis.js` et `veille.js` ne changent pas d'un octet.
//  Les deux hôtes prennent ce stockage par `geraeteSpeicher()` : l'assistant
//  ET la porte `veilleSetzen` d'App.jsx — aucune ligne d'App.jsx ne change.
//
//  INTERRUPTEUR `read_from["josan.gedaechtnis"]` (AUS par défaut) : AUS →
//  `speicher.js` rend ce qu'il rendait, le même objet.
//
//  LES DÉCISIONS DE M2 :
//   · seul le titulaire du compte lit ses lignes (la garde du serveur) ;
//   · l'historique ne monte que la QUESTION : les phrases de la réponse
//     (`saetze`) restent sur l'appareil qui les a reçues ;
//   · le vieil historique de l'appareil (clef sans compte) n'est PAS repris ;
//     les favoris et les veilles le sont, une seule fois ;
//   · 90 jours ; « Verlauf leeren » pose `geleert_am` au serveur, sans DELETE.
//
//  LA FUSION DE DEUX APPAREILS est à TROIS : la dernière copie alignée du
//  compte (gardée sur l'appareil, `<clef>@basis:<id>`) sert de base. Ce qui a
//  été ôté d'un côté reste ôté ; ce qui a été ajouté de chaque côté reste.
//  Une veille déjà annoncée (`gemeldet`) le reste partout : la cloche ne
//  sonne qu'une fois. Trois états : une liste illisible reste `null`.
// ============================================================
import { VERLAUF_KEY, FAVORITEN_KEY, VERLAUF_MAX, FAVORITEN_MAX } from "../../lib/assistent/gedaechtnis.js";
import { WACHEN_KEY, WACHEN_MAX } from "../../lib/assistent/veille.js";
import { kontoSchluessel } from "./auftragRepository.js";

export const GEDAECHTNIS_SCHALTER = "josan.gedaechtnis";
/** Les trois listes qui voyagent avec le compte, et leur nom côté serveur. */
export const GEDAECHTNIS_LISTEN = Object.freeze({ [VERLAUF_KEY]: "verlauf", [FAVORITEN_KEY]: "favoriten", [WACHEN_KEY]: "wachen" });
/** Les listes reprises de l'appareil (une fois) : pas l'historique (décision 3). */
export const GEDAECHTNIS_ERBE_LISTEN = Object.freeze([FAVORITEN_KEY, WACHEN_KEY]);
export const GEDAECHTNIS_ERBE_KEY = "josan:assistent:gedaechtnis-erbe";
export const basisSchluessel = (key, kontoId) => key + "@basis:" + kontoId;
const MAX = Object.freeze({ verlauf: VERLAUF_MAX, favoriten: FAVORITEN_MAX, wachen: WACHEN_MAX });
const TAGE_90 = 90 * 24 * 3600 * 1000;

const txt = (v) => (v == null ? "" : String(v)).trim();
const zeitMs = (x) => { const t = Date.parse(txt(x)); return Number.isFinite(t) ? t : 0; };
const gleich = (x, y) => JSON.stringify(x) === JSON.stringify(y);
function parse(roh) {
  if (roh == null || roh === "") return [];
  try { const v = JSON.parse(roh); return Array.isArray(v) ? v : null; } catch { return null; }
}

/** La clef d'un élément, par liste : le texte (historique, favoris), l'id (veilles). */
const schluessel = (art, x) => (art === "favoriten" ? txt(x) : art === "verlauf" ? txt(x && x.text) : txt(x && x.id));

/** Ce qui part au compte : pour l'historique, la question SEULE (décision 2). */
export function fuerServer(art, liste) {
  if (art !== "verlauf") return liste;
  return liste.map((e) => ({ text: txt(e.text), sprache: txt(e.sprache) || "de", art: txt(e.art) || "antwort", zeit: txt(e.zeit) }));
}

/** Deux copies d'une même veille : laquelle garder. */
function wacheWahl(a, b) {
  const sa = zeitMs(a.seit), sb = zeitMs(b.seit);
  if (sa !== sb) return sa > sb ? a : b;                     // rouverte : la plus récente
  const zu = (w) => (txt(w.stand) && txt(w.stand) !== "offen" ? 1 : 0);
  let g = zu(a) !== zu(b) ? (zu(a) ? a : b) : (zeitMs(a.geprueft) >= zeitMs(b.geprueft) ? a : b);
  if (a.gemeldet || b.gemeldet) g = { ...g, gemeldet: true };  // la cloche ne sonne qu'une fois
  return g;
}

/**
 *  LA FUSION À TROIS. `lokal` (l'appareil), `server` (le compte), `basis` (la
 *  dernière copie alignée, `null` si inconnue : alors simple union).
 *  Rend la liste fusionnée, dans l'ordre de la liste (le plus récent d'abord
 *  pour l'historique et les favoris, comme `gedaechtnis.js`).
 */
export function gedaechtnisVereinen(art, lokal, server, basis = null) {
  const L = Array.isArray(lokal) ? lokal : [];
  const S = Array.isArray(server) ? server : [];
  const B = Array.isArray(basis) ? basis : null;
  const k = (x) => schluessel(art, x);
  const inL = new Set(L.map(k)), inS = new Set(S.map(k));
  const weg = new Set();
  if (B) for (const x of B) { const id = k(x); if (!inL.has(id) || !inS.has(id)) weg.add(id); }
  const m = new Map();
  for (const x of [...L, ...S]) {
    const id = k(x);
    if (!id || weg.has(id)) continue;
    const da = m.get(id);
    if (!da) { m.set(id, x); continue; }
    if (art === "verlauf") {
      const neuer = zeitMs(x.zeit) > zeitMs(da.zeit) ? x : da;
      const mitSaetzen = [da, x].find((y) => Array.isArray(y.saetze) && y.saetze.length);   // les phrases restent sur l'appareil
      m.set(id, mitSaetzen && !neuer.saetze ? { ...neuer, saetze: mitSaetzen.saetze } : neuer);
    } else if (art === "wachen") m.set(id, wacheWahl(da, x));
  }
  let out = [...m.values()];
  if (art === "verlauf") {
    const grenze = Date.now() - TAGE_90;
    out = out.filter((e) => zeitMs(e.zeit) > grenze).sort((a, b) => zeitMs(b.zeit) - zeitMs(a.zeit));
  }
  return out.slice(0, MAX[art]);
}

/**
 *  LE STOCKAGE DU COMPTE pour les trois listes.
 *  @param lokal   ce que `geraeteSpeicher` rendait (localStorage, ou l'enveloppe CH3)
 *  @param rpc     `(name, args) => Promise<data>` — jette l'erreur ({ code })
 *  @param konto   `() => Promise<id|null>`
 *  @param melden  appelé quand la copie de l'appareil a changé par le serveur
 */
export function gedaechtnisSpeicher({ lokal, rpc, konto, melden = () => {} } = {}) {
  let kontoId = null;
  const stand = {};
  const kette = {};
  const leeren = {};          // art → la personne a vidé la liste depuis le dernier envoi
  const lokalLesen = (key) => { try { return lokal.getItem(key); } catch { return undefined; } };
  const schreiben = (key, liste) => { try { lokal.setItem(key, JSON.stringify(liste)); return true; } catch { return false; } };

  async function serverLesen(art) {
    const r = await rpc("josan_gedaechtnis_lesen", { p_art: art });
    stand[art] = Number(r && r.stand) || 0;
    return Array.isArray(r && r.wert) ? r.wert : [];
  }

  async function abgleichen(key) {
    const art = GEDAECHTNIS_LISTEN[key];
    const lk = kontoSchluessel(key, kontoId);
    const bk = basisSchluessel(key, kontoId);
    for (let versuch = 0; versuch < 4; versuch += 1) {
      const l = parse(lokalLesen(lk));
      if (l === null) return false;                          // illisible : on n'écrase rien
      const b = parse(lokalLesen(bk));
      const basis = lokalLesen(bk) == null ? null : b;
      const server = await serverLesen(art);
      const neu = gedaechtnisVereinen(art, l, server, basis);
      const raus = fuerServer(art, neu);
      if (!gleich(raus, fuerServer(art, server)) || leeren[art]) {
        try {
          const r = await rpc("josan_gedaechtnis_schreiben", { p_art: art, p_wert: raus, p_stand: stand[art], p_leeren: !!leeren[art] });
          stand[art] = Number(r && r.stand) || 0;
          leeren[art] = false;
        } catch (e) {
          if (e && (e.code === "PT409" || e.code === "40001")) continue;   // un autre appareil a écrit : relire, fusionner (PT409 depuis 432560, 40001 avant)
          throw e;
        }
      }
      schreiben(bk, raus);
      if (!gleich(neu, l)) { if (!schreiben(lk, neu)) return false; melden(); }
      return true;
    }
    return false;
  }

  const anstellen = (key) => {
    const art = GEDAECHTNIS_LISTEN[key];
    const vor = kette[art] || Promise.resolve();
    const p = vor.catch(() => {}).then(() => abgleichen(key));
    kette[art] = p.catch(() => false);
    return kette[art];
  };

  /** Le premier compte qui ouvre l'appareil avec EIN reprend favoris et veilles. */
  function erbeUebernehmen() {
    const erbe = lokalLesen(GEDAECHTNIS_ERBE_KEY);
    if (erbe === undefined) return;
    if (erbe && erbe !== kontoId) return;
    for (const key of GEDAECHTNIS_ERBE_LISTEN) {
      const alt = parse(lokalLesen(key));
      const lk = kontoSchluessel(key, kontoId);
      const mein = parse(lokalLesen(lk));
      if (alt === null || mein === null) continue;
      const neu = gedaechtnisVereinen(GEDAECHTNIS_LISTEN[key], mein, alt, null);
      if (!gleich(neu, mein)) schreiben(lk, neu);
    }
    if (!erbe) { try { lokal.setItem(GEDAECHTNIS_ERBE_KEY, kontoId); } catch { /* on reprendra au prochain tour */ } }
  }

  async function laden() {
    const id = await konto();
    if (!id) return false;
    if (kontoId !== id) { kontoId = id; for (const k of Object.keys(stand)) delete stand[k]; }
    erbeUebernehmen();
    const r = await Promise.all(Object.keys(GEDAECHTNIS_LISTEN).map(anstellen));
    return r.every(Boolean);
  }

  return {
    get bereit() { return !!kontoId; },
    getItem(key) {
      if (GEDAECHTNIS_LISTEN[key] && kontoId) return lokal.getItem(kontoSchluessel(key, kontoId));
      return lokal.getItem(key);
    },
    setItem(key, wert) {
      if (GEDAECHTNIS_LISTEN[key] && kontoId) {
        const lk = kontoSchluessel(key, kontoId);
        if (key === VERLAUF_KEY && wert === "[]" && (parse(lokalLesen(lk)) || []).length) leeren.verlauf = true;
        lokal.setItem(lk, wert);
        anstellen(key);
        return;
      }
      lokal.setItem(key, wert);
    },
    removeItem(key) { return lokal.removeItem ? lokal.removeItem(key) : undefined; },
    laden,
    async warten() { await Promise.all(Object.values(kette)); },
  };
}
