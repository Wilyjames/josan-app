// ============================================================
//  SMART CH3 · 12.11.2026 — LE LIVRE DES ORDRES ET LES « SPÄTER » SUR LE COMPTE
//  (PLAN-SMART-1112 §2 CH3 ; V5 §7.2 règle 5 « sans rien perdre »).
//
//  CE QUI MANQUAIT. L'Auftragsbuch (`lib/assistent/auftraege.js`) et les
//  reports du Kompass (`lib/smart/aufschub.js`) écrivent dans un stockage
//  INJECTÉ, et la coque leur donnait le localStorage de l'appareil : changer
//  de poste ou de téléphone, c'était perdre ses ordres.
//
//  CE QUE FAIT CE FICHIER. Il fabrique un stockage de la même forme
//  (`getItem` / `setItem`, synchrones), qui garde la copie de l'appareil ET
//  la range sur le compte (`smart_konto_lesen` / `smart_konto_schreiben`,
//  migration 20261112420100). Les fonctions de `lib/` ne changent pas d'un
//  octet : elles lisent et écrivent comme avant, la synchronisation se fait
//  derrière.
//
//  INTERRUPTEUR `read_from["smart.auftragsbuch_server"]` (AUS par défaut) :
//  AUS → `speicher.js` rend le localStorage lui-même, au bit près comme hier.
//
//  RIEN NE SE PERD, RIEN NE PASSE D'UN COMPTE À L'AUTRE :
//   · la copie de l'appareil est rangée PAR COMPTE (`<clef>@konto:<id>`) ;
//   · deux appareils qui écrivent en même temps : le serveur refuse le
//     second (PT409 depuis 432560, train 37 ; 40001 avant — `stand` périmé), on relit, on FUSIONNE, on réécrit ;
//   · la fusion est une union (un ordre soldé ne redevient jamais ouvert) ;
//   · la vieille liste de l'appareil (clef sans compte) n'est reprise
//     qu'UNE fois, par le premier compte qui l'ouvre avec EIN (marque
//     `KONTO_ERBE_KEY`) — c'était déjà la liste de cet appareil.
//  Trois états inchangés : une liste illisible reste `null`, jamais `[]`.
// ============================================================
import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js"; import { AUFTRAEGE_KEY, AUFTRAEGE_MAX, istSolde } from "../../lib/assistent/auftraege.js";
import { AUFSCHUB_KEY, AUFSCHUB_MAX } from "../../lib/smart/aufschub.js";
import { schalterAn } from "../../data/backendFlag.js";
// 19.11.2026 · hf-lenteur-2-7 (CTRL 0epc / M3 xzqt) — le lot 5 de lenteur-1118 (au repos, le compte SMART se LIT au lieu
// de se RÉÉCRIRE) passe derrière la clé NEUVE ÉTEINTE `perf:smart_ruhe_lesen_1119`. AUS (absente, autre valeur, carte
// illisible) : exactement la prod d'avant (chaque passage réécrit les deux listes). AN : la lecture au repos.
// Fiche : docs/schalter/perf-smart-ruhe-lesen-1119.md.
export const SCHALTER_SMART_RUHE = "perf:smart_ruhe_lesen_1119";

export const AUFTRAGSBUCH_SCHALTER = "smart.auftragsbuch_server";
/** Les deux listes qui voyagent avec le compte, et leur nom côté serveur. */
export const KONTO_LISTEN = Object.freeze({ [AUFTRAEGE_KEY]: "auftraege", [AUFSCHUB_KEY]: "aufschuebe" });
/** Quel compte a repris la vieille liste de l'appareil (une seule fois). */
export const KONTO_ERBE_KEY = "josan:smart:konto-erbe";
/** L'événement que la coque écoute pour se redessiner quand la copie change. */
export const KONTO_EREIGNIS = "josan:smart-konto";

const txt = (v) => (v == null ? "" : String(v)).trim();
export const kontoSchluessel = (key, kontoId) => key + "@konto:" + kontoId;

function parse(roh) {
  if (roh == null || roh === "") return [];
  try { const v = JSON.parse(roh); return Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : null; } catch { return null; }
}
const zeitMs = (x) => { const t = Date.parse(txt(x)); return Number.isFinite(t) ? t : 0; };

/**
 *  LA FUSION de deux copies d'une même liste. Union : rien ne disparaît.
 *  `auftraege` : par `id`, la plus récente d'abord ; un ordre soldé l'emporte
 *  sur sa copie ouverte (un « erledigt » ne redevient pas « offen ») ; à
 *  solde égal, le dernier changé. Au plafond, les plus vieilles lignes
 *  SOLDÉES partent, jamais un ordre ouvert (même règle que `auftraege.js`).
 *  `aufschuebe` : par (id, art, zeit), dans l'ordre d'écriture ; au plafond,
 *  la plus ancienne part (même règle que `aufschub.js`).
 */
export function listenVereinen(art, a, b) {
  const A = Array.isArray(a) ? a : [];
  const B = Array.isArray(b) ? b : [];
  if (art === "auftraege") {
    const m = new Map();
    for (const x of [...A, ...B]) {
      const id = txt(x && x.id);
      if (!id) continue;
      const da = m.get(id);
      if (!da) { m.set(id, x); continue; }
      const sx = istSolde(x.stand), sd = istSolde(da.stand);
      if (sx && !sd) m.set(id, x);
      else if (sx === sd && zeitMs(x.geaendert || x.zeit) > zeitMs(da.geaendert || da.zeit)) m.set(id, x);
    }
    const liste = [...m.values()].sort((x, y) => zeitMs(y.zeit) - zeitMs(x.zeit));
    if (liste.length <= AUFTRAEGE_MAX) return liste;
    let zuviel = liste.length - AUFTRAEGE_MAX;
    const weg = new Set();
    for (let i = liste.length - 1; i >= 0 && zuviel > 0; i -= 1) if (istSolde(liste[i].stand)) { weg.add(i); zuviel -= 1; }
    return liste.filter((_, i) => !weg.has(i));
  }
  const m = new Map();
  for (const x of [...A, ...B]) {
    const k = [txt(x && x.id), txt(x && x.art), txt(x && x.zeit)].join("|");
    if (!m.has(k)) m.set(k, x);
  }
  const liste = [...m.values()].sort((x, y) => zeitMs(x.zeit) - zeitMs(y.zeit));
  while (liste.length > AUFSCHUB_MAX) liste.shift();
  return liste;
}

const gleich = (x, y) => JSON.stringify(x) === JSON.stringify(y);

/**
 *  LE STOCKAGE DU COMPTE.
 *  @param lokal   le localStorage (ou un double au banc)
 *  @param rpc     `(name, args) => Promise<data>` — jette l'erreur ({ code })
 *  @param konto   `() => Promise<id|null>` — l'id du compte connecté
 *  @param melden  appelé quand la copie de l'appareil a changé par le serveur
 */
export function kontoSpeicher({ lokal, rpc, konto, melden = () => {}, ruheLesen = () => schalterAn(SCHALTER_SMART_RUHE) } = {}) {
  const ruheAn = () => { try { return ruheLesen() === true; } catch { return false; } };
  let kontoId = null;
  const stand = {};          // art → dernier `stand` lu ou écrit
  const kette = {}; const synchron = {};   // kette : art → la promesse en vol (les écritures s'enchaînent) · synchron (18.11 lenteur) : art → la liste (JSON) alignée avec le compte au dernier passage

  const lokalLesen = (key) => { try { return lokal.getItem(key); } catch { return undefined; } };

  async function serverLesen(art) {
    const r = await rpc("smart_konto_lesen", { p_art: art });
    stand[art] = Number(r && r.stand) || 0;
    return Array.isArray(r && r.wert) ? r.wert : [];
  }

  /** Fusionne la copie de l'appareil avec celle du compte, et range le tout
   *  des deux côtés. Rend `true` si les deux copies sont alignées. */
  async function abgleichen(key) {
    const art = KONTO_LISTEN[key];
    const lk = kontoSchluessel(key, kontoId);
    for (let versuch = 0; versuch < 4; versuch += 1) {
      const lokalListe = parse(lokalLesen(lk));
      if (lokalListe === null) return false;          // illisible : on n'écrase rien
      let server;
      if (stand[art] == null || versuch > 0 || (ruheAn() && JSON.stringify(lokalListe) === synchron[art])) server = await serverLesen(art);   // 18.11 lenteur (M3.lent) : rien de changé sur l'appareil depuis le dernier passage → on LIT le compte au lieu de le RÉÉCRIRE (avant : chaque rechargement espacé de 60 s réécrivait les deux listes, écriture inutile et `stand` qui monte pour rien) ; un changement d'un autre appareil se voit à la lecture, comme au premier passage
      else server = null;
      const basis = server === null ? lokalListe : server;
      const neu = listenVereinen(art, lokalListe, basis);
      if (server === null || !gleich(neu, server)) {
        try {
          const r = await rpc("smart_konto_schreiben", { p_art: art, p_wert: neu, p_stand: stand[art] });
          stand[art] = Number(r && r.stand) || 0;
        } catch (e) {
          if (e && (e.code === "PT409" || e.code === "40001")) continue;   // un autre appareil a écrit : relire, fusionner (PT409 depuis 432560, 40001 avant)
          throw e;
        }
      }
      if (!gleich(neu, lokalListe)) {
        try { lokal.setItem(lk, JSON.stringify(neu)); } catch { return false; }
        melden();
      }
      synchron[art] = JSON.stringify(neu); return true;
    }
    return false;
  }

  const anstellen = (key) => {
    const art = KONTO_LISTEN[key];
    const vor = kette[art] || Promise.resolve();
    const p = vor.catch(() => {}).then(() => abgleichen(key));
    kette[art] = p.catch(() => false);
    return kette[art];
  };

  /** Le premier compte qui ouvre l'appareil avec EIN reprend la vieille liste. */
  function erbeUebernehmen() {
    const erbe = lokalLesen(KONTO_ERBE_KEY);
    if (erbe === undefined) return;
    if (erbe && erbe !== kontoId) return;
    for (const key of Object.keys(KONTO_LISTEN)) {
      const alt = parse(lokalLesen(key));
      const lk = kontoSchluessel(key, kontoId);
      const mein = parse(lokalLesen(lk));
      if (alt === null || mein === null) continue;
      const neu = listenVereinen(KONTO_LISTEN[key], mein, alt);
      if (!gleich(neu, mein)) { try { lokal.setItem(lk, JSON.stringify(neu)); } catch { /* reste tel quel */ } }
    }
    if (!erbe) { try { lokal.setItem(KONTO_ERBE_KEY, kontoId); } catch { /* marque non posée : on reprendra au prochain tour */ } }
  }

  // JOSAN HANDELN (S2, 23.12.2026) — les premières millisecondes, le compte n'est pas encore connu : ce qui s'écrit attend ici et rejoint CE
  //  compte dès qu'il est connu ; la liste sans compte (peut-être celle d'une autre personne sur ce poste) ne se montre pas. AUS : hier.
  const vorab = new Map(); const vorabAn = () => { try { return zwillingEinsAn() === true; } catch { return false; } };
  function vorabUebernehmen() {
    for (const [key, wert] of vorab) {
      const lk = kontoSchluessel(key, kontoId); const mein = parse(lokalLesen(lk)), neu = parse(wert); if (mein === null || neu === null) continue;
      try { lokal.setItem(lk, JSON.stringify(listenVereinen(KONTO_LISTEN[key], mein, neu))); vorab.delete(key); } catch { /* reste en attente */ }
    }
  }

  /** Lit le compte et aligne les deux listes. Rend `true` si tout est aligné. */
  async function laden() {
    const id = await konto();
    if (!id) return false;
    if (kontoId !== id) { kontoId = id; for (const k of Object.keys(stand)) delete stand[k]; for (const k of Object.keys(synchron)) delete synchron[k]; }
    erbeUebernehmen(); vorabUebernehmen();
    const r = await Promise.all(Object.keys(KONTO_LISTEN).map(anstellen));
    return r.every(Boolean);
  }

  const speicher = {
    /** Prêt quand le compte est connu ; avant, la coque garde le localStorage. */
    get bereit() { return !!kontoId; },
    getItem(key) {
      if (KONTO_LISTEN[key] && kontoId) return lokal.getItem(kontoSchluessel(key, kontoId));
      if (KONTO_LISTEN[key] && vorabAn() && (vorab.has(key) || lokalLesen(KONTO_ERBE_KEY))) return vorab.has(key) ? vorab.get(key) : null;
      return lokal.getItem(key);
    },
    setItem(key, wert) {
      if (KONTO_LISTEN[key] && kontoId) {
        lokal.setItem(kontoSchluessel(key, kontoId), wert);
        anstellen(key);
        return;
      }
      if (KONTO_LISTEN[key] && vorabAn()) { vorab.set(key, wert); return; }
      lokal.setItem(key, wert);
    },
    removeItem(key) { return lokal.removeItem(key); },
    laden,
    /** Attend que les écritures en vol soient au serveur (banc, déconnexion). */
    async warten() { await Promise.all(Object.values(kette)); },
  };
  return speicher;
}
