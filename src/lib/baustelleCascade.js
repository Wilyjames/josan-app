// Suppression centrale d'une Baustelle dans tous les sidecars KV.
// Le plan est la source d'identite : un chantier nomme est supprime dans toutes
// ses occurrences hebdomadaires. Les index de Kasten restants sont reindexes,
// afin que LN, fichiers, factures et notifications continuent de viser la bonne
// carte. Un audit minimal est conserve, sans conserver les donnees supprimees.
import { sGet, sSet, sSeriell } from "./storage.js";
import { FILEINDEX_KEY } from "./fileindex.js";
import { logEreignis } from "./verlauf.js";
import { clean, slug } from "./format.js";
import { queryClient } from "../data/queryClient.js";
import { blockHatEinsatz, aktiveBaustellenNamen } from "./woche.js";
// S77 (05.09.2026) : « ce qui est encore dehors » se compte avec l'autorite du
// module Materiel, jamais avec une seconde arithmetique recopiee ici.
import { MAT_ABGANG, mengeZahl } from "../modules/material/logic.js";
import { BACKUP_KEYS, sammleBackup, AUTO_RESET_BACKUP_KEY } from "./backup.js";
import { planungRepository } from "../data/repositories/planung.js";
// n°370 : la porte du blob ne laisse plus passer les champs de paie.
import { ohneLohnTeil } from "./lohnsaetze.js";
// Ronde ABC (04.09.2026) — LA CASCADE DEMANDE ENFIN QUI PARLE. Voir `darfKaskade`.
import { istAdmin } from "./roles.js";

export const BAUSTELLE_DELETE_AUDIT_KEY = "state:baustelle_delete_audit";

// ============================================================
//  04.09.2026, ronde ABC — LA PLUS GROSSE SUPPRESSION DE LA MAISON N'AVAIT
//  PAS DE GARDE DE ROLE (liste B, [lib] : « baustelleCascade sans role —
//  garde = le menu »).
//
//  CE QUI ETAIT MESURE. Les deux portes de ce fichier ne recevaient QUE
//  `{wer, grund}` — un NOM, jamais un DROIT. Le seul garde etait l'ecran
//  d'ou l'on part : `DISPO_ALLOW` pour l'Einsatzplanung, `diagnose` pour le
//  nettoyage des orphelins. Un menu n'est pas un droit : la fonction, elle,
//  supprime dans ~50 magasins, detruit les binaires et leurs lignes d'index,
//  et — pour `verwaisteBaustellendatenBereinigen` — l'a deja fait sur 215
//  chantiers REELS d'une seule pression (n°122, en-tete plus bas).
//
//  LA REGLE POSEE, et sa limite dite en toutes lettres :
//   ① un `drole` DECLARE qui n'est pas l'administration (istAdmin : master
//     ou chefin, n°304) est REFUSE, et le refus laisse une ligne de Verlauf
//     (akteur, vorher, nachher, grund) — un « non » muet est un mensonge.
//   ② un `drole` NON DECLARE n'invente pas un droit qu'on n'a pas demande :
//     l'appelant se comporte comme avant, et l'audit porte
//     `rolleGeprueft:false` — l'etat est NOMME, jamais dissimule.
//  ② est une etape, pas un repos : tant qu'un ecran ne declare pas son role,
//  son garde reste son menu. Les lignes exactes a poser dans les trois
//  appelants (App.jsx, SaatPanel.jsx, DiagnoseView.jsx) sont rendues dans
//  `offen` — dont la seule qui change un droit reel : l'Einsatzleitung
//  supprime aujourd'hui un chantier depuis l'Einsatzplanung, et lui passer
//  son `drole` le lui retirerait. Ce fichier ne tranche pas cela dans le dos
//  de Wilfrid : il pose la porte, l'ecran declare quand la decision est prise.
// ============================================================
/** Ce role a-t-il le droit de declencher une cascade ? Rendu :
 *  `{ok, geprueft, grund}` — `geprueft:false` quand l'appelant n'a rien
 *  declare (l'etat d'avant, nomme au lieu d'etre tu). */
export function darfKaskade(drole) {
  if (drole === null || drole === undefined || drole === "")
    return { ok: true, geprueft: false, grund: "rolle_nicht_erklaert" };
  return istAdmin(drole)
    ? { ok: true, geprueft: true, grund: null }
    : { ok: false, geprueft: true, grund: "keine_verwaltungsrolle" };
}
/** Le mot que l'ecran montre — un seul, pour qu'il ne vieillisse pas ailleurs. */
export const KASKADE_SPERRWORT = "Nur die Administration darf Baustellendaten vollständig löschen.";
/** Le refus, trace puis jete. La trace passe AVANT le jet : un refus qu'on
 *  n'a pas pu dire reste un refus, mais il ne disparait pas du journal. */
async function kaskadeVerweigern(aktion, { wer, drole, ziel, grund }) {
  try {
    await logEreignis({ domaene: "planung", aktion, akteur: wer, rolle: drole || null,
      grund: grund || KASKADE_SPERRWORT,
      vorher: "steht", nachher: "steht",
      details: { drole: drole || null, ziel: ziel || null, verweigert: true } });
  } catch { /* la cloche ne rend pas le refus moins vrai */ }
  const e = new Error(KASKADE_SPERRWORT);
  e.verweigert = true; e.drole = drole || null;
  throw e;
}
const norm = (v) => clean(v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const blockTitel = (b) => clean((b && b.titles || []).find(Boolean));

export function baustellenLoeschplan(weeks = [], { weekTag, bi, baustelle, baustellen: mehrere = [], alles = false } = {}) {
  const ziel = norm(baustelle);
  const ziele = new Set([ziel, ...(mehrere || []).map(norm)].filter(Boolean));
  const refs = [];
  const maps = new Map();
  const neuWeeks = (weeks || []).map((w, wi) => {
    const alte = w.blocks || [];
    const entfernen = new Set();
    alte.forEach((b, oldBi) => {
      const gleich = alles || (ziele.size ? ziele.has(norm(blockTitel(b))) : (w.tag === weekTag && oldBi === bi));
      if (gleich) {
        entfernen.add(oldBi);
        refs.push({ weekTag: w.tag, wi, bi: oldBi, key: `${w.tag}|${oldBi}`, titel: blockTitel(b),
          anrs: [...new Set((b.days || []).map((d) => clean(d && d.anr)).filter(Boolean))] });
      }
    });
    const indexMap = new Map(); let next = 0;
    alte.forEach((_, oldBi) => { if (!entfernen.has(oldBi)) indexMap.set(oldBi, next++); });
    maps.set(w.tag, { wi, entfernen, indexMap });
    return entfernen.size ? { ...w, blocks: alte.filter((_, i) => !entfernen.has(i)) } : w;
  });
  const namen = [...new Set([...refs.map((r) => clean(r.titel)), ...(mehrere || []).map(clean)].filter(Boolean))];
  if (clean(baustelle) && !namen.some((x) => norm(x) === ziel)) namen.push(clean(baustelle));
  return { baustelle: clean(baustelle), baustellen: namen, alles: !!alles, refs, maps, weeks: neuWeeks };
}

const refTexte = (v) => {
  if (v == null) return "";
  try { return norm(typeof v === "string" ? v : JSON.stringify(v)); } catch { return ""; }
};
const planNamen = (plan) => [...new Set([plan && plan.baustelle, ...((plan && plan.baustellen) || [])]
  .map(norm).filter(Boolean))];
// Matching plein-texte PRUDENT (notifications) : mot entier + nom ≥ 4 caractères.
// Un simple substring supprimerait tout enregistrement dont le JSON contient le
// nom n'importe où (« Mainz » ⊂ « Mainzer Landstraße » dans une adresse MA…).
const enthaeltBaustelle = (v, plan) => {
  const text = refTexte(v);
  if (!text) return false;
  return planNamen(plan).some((name) => {
    if (name.length < 4) return false;
    const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`).test(text);
  });
};
// Matching STRICT par champs métier (baustelle / bauvorhaben / baustellen[]),
// récursif — la voie normale pour purger les enregistrements d'un chantier.
const hatBaustellenFeld = (v, plan) => {
  const namen = planNamen(plan);
  if (!namen.length) return false;
  for (const wert of sammleBaustellenWerte(v)) if (namen.includes(norm(wert))) return true;
  return false;
};
const istBaustelle = (v, plan) => {
  const value = norm(v);
  return !!(value && planNamen(plan).includes(value));
};
const istEntfernteRef = (weekTag, bi, plan) => {
  const m = plan.maps.get(String(weekTag || ""));
  return !!(m && m.entfernen.has(Number(bi)));
};

function remapPipeKey(key, plan) {
  const m = String(key).match(/^(.+?)\|(\d+)(\|.*)?$/);
  if (!m) return key;
  const map = plan.maps.get(m[1]);
  if (!map) return key;
  const oldBi = Number(m[2]);
  if (map.entfernen.has(oldBi)) return null;
  const next = map.indexMap.get(oldBi);
  return next == null ? key : `${m[1]}|${next}${m[3] || ""}`;
}

function remapMap(obj, plan) {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) {
    const nk = remapPipeKey(k, plan);
    const nv = remapRefRecord(v, plan);
    if (nk != null && nv != null && !hatBaustellenFeld(nv, plan)) out[nk] = nv;
  }
  return out;
}

function remapHinweise(obj, plan) {
  const out = {};
  for (const [k, v] of Object.entries(obj || {})) {
    const m = String(k).match(/^(\d+)_(\d+)$/);
    if (!m) { if (!hatBaustellenFeld(v, plan)) out[k] = v; continue; }
    const wi = Number(m[1]), oldBi = Number(m[2]);
    const map = [...plan.maps.values()].find((x) => x.wi === wi);
    if (!map || (!map.entfernen.has(oldBi) && map.indexMap.get(oldBi) == null)) { out[k] = v; continue; }
    if (!map.entfernen.has(oldBi)) out[`${wi}_${map.indexMap.get(oldBi)}`] = v;
  }
  return out;
}

// Ist-Zeit, Anwesenheit et PSA-Quitierung utilisent
// `${weekTag}_${kasten}_${tag}_${person}`. Les tags contiennent eux-memes des
// points/tirets ; on part donc des weekTags exacts du plan.
function remapEinsatzMap(obj, plan) {
  const out = {};
  for (const [key, value] of Object.entries(obj || {})) {
    const tag = [...plan.maps.keys()].find((t) => String(key).startsWith(t + "_"));
    if (!tag) { if (!hatBaustellenFeld(value, plan)) out[key] = value; continue; }
    const rest = String(key).slice(tag.length + 1);
    const m = rest.match(/^(\d+)_(.*)$/);
    if (!m) { if (!hatBaustellenFeld(value, plan)) out[key] = value; continue; }
    const map = plan.maps.get(tag), oldBi = Number(m[1]);
    if (map.entfernen.has(oldBi)) continue;
    const next = map.indexMap.get(oldBi);
    out[next == null ? key : `${tag}_${next}_${m[2]}`] = value;
  }
  return out;
}

function remapRefRecord(value, plan) {
  if (!value || typeof value !== "object") return value;
  const key = value.baustelleKey || value.kastenKey || value.key;
  if (key && /^.+\|\d+$/.test(String(key))) {
    const nk = remapPipeKey(key, plan);
    if (nk == null) return null;
    return { ...value, ...(value.baustelleKey ? { baustelleKey: nk } : {}),
      ...(value.kastenKey ? { kastenKey: nk } : {}) };
  }
  if (value.tag && /^b\d+:t\d+(?::p\d+)?$/.test(String(value.schichtKey || ""))) {
    const oldBi = Number(String(value.schichtKey).match(/^b(\d+)/)[1]);
    const map = plan.maps.get(String(value.tag));
    if (map && map.entfernen.has(oldBi)) return null;
    if (map && map.indexMap.get(oldBi) != null)
      return { ...value, schichtKey: String(value.schichtKey).replace(/^b\d+/, "b" + map.indexMap.get(oldBi)) };
  }
  if (istBaustelle(value.baustelle || value.bauvorhaben || "", plan)) return null;
  return value;
}

const filterListe = (list, plan, removed = []) => (Array.isArray(list) ? list : []).filter((x) => {
  const rx = remapRefRecord(x, plan);
  if (!rx || hatBaustellenFeld(x, plan)) { removed.push(x); return false; }
  return true;
}).map((x) => remapRefRecord(x, plan));

function collectFileIds(value, out = new Set()) {
  if (!value || typeof value !== "object") return out;
  if (Array.isArray(value)) { value.forEach((v) => collectFileIds(v, out)); return out; }
  for (const [k, v] of Object.entries(value)) {
    if (/^(fileId|fotoId|belegFileId)$/i.test(k) && typeof v === "string" && v) out.add(v);
    else collectFileIds(v, out);
  }
  return out;
}

/** R21/R08 (03.09.2026, K-1727) — les IDENTIFIANTS des objets réellement
 *  retirés. `collectFileIds` ne ramasse que le binaire (`fileId`) ; l'overlay
 *  de suivi, lui, est indexé par l'id de la PHOTO ou du document. */
function collectRefIds(value, out = new Set()) {
  if (!value || typeof value !== "object") return out;
  if (Array.isArray(value)) { value.forEach((v) => collectRefIds(v, out)); return out; }
  for (const [k, v] of Object.entries(value)) {
    if (/^(id|fotoId|belegId|dateiId)$/.test(k) && typeof v === "string" && v) out.add(v);
    else collectRefIds(v, out);
  }
  return out;
}

// ------------------------------------------------------------
//  03.09.2026, R21 (défaut ③) — LA CASCADE LAISSAIT SA LIGNE D'INDEX.
//
//  MESURÉ (banc A10, « la cascade laisse les binaires et leurs lignes ») : la
//  cascade mettait bien `file:<id>` à null pour les fichiers du chantier
//  supprimé, mais ne touchait JAMAIS `state:fileindex`. Les lignes restaient —
//  « ligne sans fichier », l'autre moitié de l'invariant §IV. Elles partaient
//  à chaque Backup et faisaient échouer la restauration, qui ne passe QUE par
//  l'index (lib/backup.js l.189).
//
//  LA DÉCISION (recommandation R21, alignée sur les photos) : les lignes du
//  chantier supprimé PARTENT avec leurs binaires, et le nombre retiré est
//  TRACÉ — à l'audit (`indexzeilen`) et au Verlauf. Une suppression muette
//  d'index serait exactement la faute qu'on répare.
//  L'écriture passe par la MÊME porte sérialisée que `lib/files.js` : une
//  cascade et un dépôt simultanés ne se marchent plus dessus.
//  Un index illisible (non-liste, après restauration) n'est pas RÉÉCRIT ici :
//  on ne jette pas ce qu'on ne sait pas lire — le fait est dit, pas dissimulé.
// ------------------------------------------------------------
const indexZeileId = (x) => (x && typeof x === "object" ? String(x.id || "") : String(x == null ? "" : x));
async function fileindexZeilenEntfernen(fileIds) {
  const weg = new Set([...(fileIds || [])].map((x) => String(x || "")).filter(Boolean));
  if (!weg.size) return [];
  return sSeriell(FILEINDEX_KEY, async () => {
    const roh = await sGet(FILEINDEX_KEY, []);
    if (!Array.isArray(roh)) {
      console.warn("[cascade] Dateiindex unlesbar — Zeilen bleiben:", weg.size);
      return [];
    }
    const bleibt = roh.filter((z) => !weg.has(indexZeileId(z)));
    if (bleibt.length === roh.length) return [];
    await sSet(FILEINDEX_KEY, bleibt);
    return roh.filter((z) => weg.has(indexZeileId(z))).map(indexZeileId);
  });
}

/** R08 (03.09.2026, K-1690/K-1691) — écrit le lot et RAPPORTE ce qui est tombé.
 *  `Promise.all` s'arrêtait au premier rejet : les autres écritures partaient
 *  quand même (rien n'annule une promesse en vol), mais plus une seule ligne
 *  après lui ne s'exécutait — ni audit, ni trace. Ici : chaque clef est tentée
 *  (`allSettled`), puis les tombées sont REJOUÉES UNE FOIS, sérialisées par
 *  `sSeriell` — une collision de VERSION se résout en relisant ; un refus de
 *  DROIT (RLS) retombe et se nomme au lieu de passer pour une collision. */
async function lotSchreiben(paare) {
  const ergebnisse = await Promise.allSettled(paare.map(([k, v]) => sSet(k, v)));
  const nochmal = paare.filter((_, i) => ergebnisse[i].status === "rejected");
  // Les reprises partent ENSEMBLE : `sSeriell` sérialise déjà par clef, et deux
  // clefs différentes n'ont rien à s'attendre. Une flotte de refus de droit
  // coûte alors le temps d'UNE reprise, pas la somme de quarante.
  const zweiter = await Promise.allSettled(nochmal.map(([k, v]) => sSeriell(k, () => sSet(k, v))));
  return nochmal
    .map(([k], i) => [k, zweiter[i]])
    .filter(([, r]) => r.status === "rejected")
    .map(([k, r]) => ({ key: k, fehler: clean(r.reason && r.reason.message) || "unbekannt",
      kollision: !!(r.reason && r.reason.kollision) }));
}

export async function baustelleSidecarsLoeschen(plan, { wer = "Disposition", grund = "Baustelle geloescht", drole = null } = {}) {
  // Ronde ABC — LE DROIT AVANT LE GESTE. Le refus part AVANT la moindre
  // lecture : on ne commence pas une suppression qu'on n'a pas le droit de
  // finir. Un role non declare passe comme avant, et l'audit le dit.
  const recht = darfKaskade(drole);
  if (!recht.ok)
    await kaskadeVerweigern("baustelle_loeschen_verweigert",
      { wer, drole, ziel: (plan && (plan.baustelle || (plan.baustellen || []).join(" · "))) || null });
  if (!plan || (!((plan.refs || []).length) && !planNamen(plan).length)) return { bereiche: 0, dateien: 0, indexzeilen: 0 };
  const removed = [];
  // Compteur d'audit HONNÊTE : chaque store réellement écrit compte pour 1.
  let bereiche = 0;
  // n°77 (04.08) : la cascade faisait ~30 lectures + ~30 écritures KV EN
  // SÉRIE — sur le réseau, des dizaines de secondes d'attente muette
  // (« ne marche pas ou prend énormément de temps »). Désormais : TOUTES
  // les lectures partent d'un coup, les écritures sont collectées puis
  // vidées d'un coup. Les transformations, elles, n'ont pas bougé.
  const LESE_KEYS = ["state:material", "state:ln", "state:rechnungzuordnung", "state:baustellenfotos",
    "state:dateien_status", "state:elkontrolle", "state:hinweise", "state:tankbelegzuordnung",
    "state:conf2", "state:conf", "state:durchfuehrung", "state:chatindex", "state:lnklaerung",
    "state:ist", "state:anwesen", "state:psaq", "state:wa", "state:erinner", "state:warueck",
    "state:fuelreq", "state:sonstige_antraege", "state:koordination", "state:fahrgemeinschaft",
    "state:eventlog", "state:planungsfaelle", "state:dispomsgs", "state:msgs", "state:antraege",
    "state:showroom", "state:lohn", "state:finanzen", "state:verwaltung", "state:statistik",
    "state:fuhrpark", "app:stammdaten", "state:notation", "state:notifv2", "state:notifstatus",
    // ============================================================
    //  13.08 · DÉFAUT n°121 (S-150) — LES MODULES NÉS APRÈS LA CASCADE
    //  N'Y SONT JAMAIS ENTRÉS.
    //
    //  Le dialogue de suppression PROMET, mot pour mot : « Material/QR ·
    //  Rückgaben · LN · Dateien · **Zuordnungen** · Benachrichtigungen ».
    //  Mesuré en supprimant FINALTEST-BAU-003 par l'écran :
    //
    //      plan            0     ✓
    //      finanzen    1 → 0     ✓
    //      notifv2    11 → 2     ✓ (les 2 restantes ANNONCENT la suppression)
    //      unterkunft  1 → 1     ✗ une maison pointe encore le chantier
    //      unterkunft_zuordnungen 2 → 2  ✗ des lits restent réservés pour lui
    //
    //  La cause n'est pas un oubli de logique : le module Unterkunft est né
    //  le 07.08, la cascade ne l'a jamais appris. Six magasins portent un nom
    //  de chantier et aucun n'était lu ici — Unterkunft (×2), les trois clés
    //  plurielles de Fahrgemeinschaft, et Projekte.
    //
    //  ET LA SÉMANTIQUE N'EST PAS LA MÊME POUR TOUS. Une maison SURVIT au
    //  chantier : on efface son rattachement, on ne la supprime pas. Une
    //  réservation de lits pour un chantier disparu, elle, n'a plus d'objet.
    //  Un projet survit aussi ; c'est sa ligne vers ce chantier qui part.
    //  Confondre les deux détruirait des données que personne n'a demandé
    //  de détruire.
    // ============================================================
    "state:unterkunft", "state:unterkunft_zuordnungen",
    "state:fahrgemeinschaften", "state:fahrgemeinschaft_vorschlaege",
    "state:fahrgemeinschaft_probleme", "state:projekte",
    BAUSTELLE_DELETE_AUDIT_KEY];
  const geladen = new Map(await Promise.all(LESE_KEYS.map(async (k) => [k, await sGet(k, null)])));
  const lese = (k, def) => { const v = geladen.get(k); return (v === null || v === undefined) ? def : v; };
  const ausstehend = [];
  const schreibe = (key, val) => { bereiche += 1; ausstehend.push([key, val]); };
  // Semaines RÉELLEMENT affectées (un bloc supprimé) — le plan porte une entrée
  // maps pour TOUTES les semaines ; utiliser maps.keys() comme critère viderait
  // les confirmations/WhatsApp/rappels de toute l'application.
  const betroffen = [...plan.maps.entries()].filter(([, m]) => m.entfernen.size > 0).map(([t]) => t);

  // Material/QR : inventaire conserve, mais toutes les affectations, retours et
  // decisions radar du chantier disparaissent. Cela remet automatiquement les
  // quantites concernees au Lager dans tous les calculs derives.
  // ============================================================
  //  05.09.2026 · S77 — « CE QUI EST DEHORS NE RENTRE PAS PARCE QU'ON A
  //  SUPPRIME LE KASTEN » (« Wenn eine Baustelle verschwindet »).
  //
  //  CE QUE LA LIGNE CI-DESSUS FAISAIT, et son commentaire le disait tout
  //  haut : « cela remet automatiquement les quantites concernees au Lager
  //  dans tous les calculs derives ». Effacer les mouvements d'un chantier,
  //  c'est effacer la SORTIE ; l'article redevient donc disponible au
  //  comptoir. Trois casques, trois gilets et un groupe electrogene
  //  physiquement poses sur un chantier annule redevenaient, d'un clic,
  //  du stock que le radar du Mindestbestand compte, que la valeur du stock
  //  compte, et que le magasin peut ressortir demain a quelqu'un d'autre.
  //  Le tableau d'impact de S77 attend l'INVERSE, mot pour mot : « Material |
  //  3 sorties -> `Rückgabe fällig`, radar 7 jours arme | 3 lignes, echeance
  //  21.09 » — et il range « le radar materiel ne s'arme pas » parmi ses
  //  signatures d'echec.
  //
  //  LA DOCTRINE EXISTE DEJA DANS LA MAISON, ecrite le 05.09 pour la cascade
  //  de l'Austritt (S33, `material/repository.js#mitarbeiterEntfernt`) :
  //  « RIEN ne se rend tout seul » — les sorties encore dehors sont MARQUEES,
  //  le stock ne bouge pas d'un gramme, aucun mouvement de retour n'est cree,
  //  et une DECISION humaine reste a prendre (Rückgabe, Fehlschlag, Verlust).
  //  Un homme qui part et un chantier qui disparait posent la meme question ;
  //  ils recoivent ici la meme reponse.
  //
  //  CE QUI RESTE, EXACTEMENT : une POSITION (article x Baustelle) dont le
  //  net est encore > 0. Tout le reste part avec le chantier comme avant —
  //  une position soldee n'a plus d'objet, et une ligne sans `typ` (les
  //  sidecars anciens) n'est pas une sortie. On garde la position ENTIERE,
  //  sorties ET decharges : n'en garder qu'une moitie fausserait le net que
  //  `artikelStand` recalcule, et le radar mentirait dans l'autre sens.
  //
  //  Wortlaut 40 (« suppression manuelle = TOUT est exclu ») n'est pas
  //  contredit : rien de ce qui APPARTIENT au chantier ne survit. Ce qui
  //  survit est ce qui appartient au LAGER et se trouve dehors — une dette
  //  materielle, pas une donnee de chantier.
  // ============================================================
  const material = lese("state:material", {});
  const entfallenAm = new Date().toISOString();
  const posKey = (x) => `${clean(x && x.artikelId)}|${norm(x && x.baustelle)}`;
  const netto = new Map();
  for (const b of material.bewegungen || []) {
    if (!b || !istBaustelle(b.baustelle, plan)) continue;
    const t = clean(b.typ);
    if (t !== "ausgabe" && !MAT_ABGANG.has(t)) continue;
    const k = posKey(b);
    netto.set(k, (netto.get(k) || 0) + (MAT_ABGANG.has(t) ? -1 : 1) * (mengeZahl(b.menge) || 0));
  }
  // Le seuil est celui des centimes de piece que la maison arrondit partout
  // (`Math.round(x * 100) / 100`) : un net de 0 ne doit pas survivre a une
  // addition de decimales.
  const nochDraussen = new Set([...netto.entries()]
    .filter(([, v]) => Math.round(v * 100) / 100 > 0).map(([k]) => k));
  const bleibtDraussen = (x) => {
    const t = clean(x && x.typ);
    return (t === "ausgabe" || MAT_ABGANG.has(t)) && nochDraussen.has(posKey(x));
  };
  const matBew = (material.bewegungen || []).map((x) => {
    if (!istBaustelle(x.baustelle, plan)) return x;
    if (!bleibtDraussen(x)) { removed.push(x); return null; }
    // Marquee, jamais rebookee : l'ecran et le radar lisent ce drapeau, le
    // stock ne bouge pas.
    //
    // LA DATE NE SE REECRIT PAS. C'est elle qui arme le radar sept jours
    // (`offeneRueckgaben`) : une seconde cascade sur le meme plan — un
    // double clic, un rejeu apres coupure — repousserait l'echeance d'autant,
    // et la relance de la Rückgabe reculerait a chaque tentative. La premiere
    // marque est la bonne : c'est ce jour-la que le chantier a disparu.
    return { ...x, baustelleEntfallen: true,
      baustelleEntfallenAm: clean(x.baustelleEntfallenAm) || entfallenAm,
      baustelleEntfallenGrund: clean(x.baustelleEntfallenGrund) || clean(grund) || null };
  }).filter(Boolean);
  // La Rückgabe deja soumise a la Prüfung d'une position qui reste dehors
  // reste elle aussi : sans elle, la position paraitrait entierement non
  // reclamee alors qu'une photo attend une Freigabe.
  const matRueck = (material.rueckgaben || []).map((x) => {
    if (!istBaustelle(x.baustelle, plan)) return x;
    if (!nochDraussen.has(posKey(x))) { removed.push(x); return null; }
    return { ...x, baustelleEntfallen: true,
      baustelleEntfallenAm: clean(x.baustelleEntfallenAm) || entfallenAm };
  }).filter(Boolean);
  // Les anciens audits de Ausgabe/Rueckgabe alimentent aussi Material-Verlauf.
  // Ils doivent donc partir avec le chantier ; l'acte de suppression reste
  // documente dans BAUSTELLE_DELETE_AUDIT_KEY, separe du Verlauf operationnel.
  // S77 : SAUF ceux d'une position encore dehors — le magasinier qui doit
  // reclamer trois casques a besoin de lire d'ou ils sortent et quand.
  const matAudit = (material.audit || []).filter((x) => {
    if (nochDraussen.has(posKey(x))) return true;
    const del = hatBaustellenFeld(x, plan); if (del) removed.push(x); return !del;
  });
  // Clés déterministes « typ|artikelId|baustelleNorm » → comparaison EXACTE du segment.
  const entscheidungen = Object.fromEntries(Object.entries(material.vorschlagEntscheidungen || {})
    .filter(([k, v]) => !String(k).split("|").some((seg) => planNamen(plan).includes(norm(seg)))
      && !hatBaustellenFeld(v, plan)));
  await schreibe("state:material", { ...material, bewegungen: matBew, rueckgaben: matRueck,
    vorschlagEntscheidungen: entscheidungen, audit: matAudit });

  // Sidecars indexes par weekTag|Kasten : suppression + reindexation des cases
  // suivantes, sans casser leurs LN, photos, factures ou statuts.
  // state:elkontrolle (Bloc 7) porte les mêmes clés pipe `tag|bi|d` — même
  // réindexation, sinon une décision de contrôle glisserait de Kasten.
  for (const key of ["state:ln", "state:rechnungzuordnung", "state:baustellenfotos", "state:dateien_status", "state:elkontrolle"]) {
    const alt = lese(key, {}); const neu = remapMap(alt, plan);
    Object.entries(alt || {}).forEach(([k, v]) => { if (remapPipeKey(k, plan) == null || hatBaustellenFeld(v, plan)) removed.push(v); });
    await schreibe(key, neu);
  }
  await schreibe("state:hinweise", remapHinweise(lese("state:hinweise", {}), plan));

  for (const key of ["state:tankbelegzuordnung"]) {
    const alt = lese(key, {}); const neu = {};
    for (const [id, value] of Object.entries(alt || {})) {
      const nv = remapRefRecord(value, plan);
      if (nv && !hatBaustellenFeld(nv, plan)) neu[id] = nv; else removed.push(value);
    }
    await schreibe(key, neu);
  }

  // Bestaetigungen utilisent b<index>:t<jour>:p<ligne>. Elles suivent donc la
  // meme reindexation ; la confirmation legacy de la semaine est retiree pour
  // forcer une nouvelle validation du plan modifie.
  const conf2 = lese("state:conf2", {}); const conf2Neu = {};
  for (const [wk, value] of Object.entries(conf2 || {})) {
    const tag = [...plan.maps.keys()].find((t) => wk.startsWith(t + "_"));
    if (!tag || !value || typeof value !== "object") { conf2Neu[wk] = value; continue; }
    const map = plan.maps.get(tag); const schichten = {};
    for (const [sk, sv] of Object.entries(value.schichten || {})) {
      const m = sk.match(/^b(\d+)(:t\d+(?::p\d+)?)$/); if (!m) { schichten[sk] = sv; continue; }
      const oldBi = Number(m[1]); if (map.entfernen.has(oldBi)) continue;
      schichten[`b${map.indexMap.get(oldBi)}${m[2]}`] = sv;
    }
    if (Object.keys(schichten).length) conf2Neu[wk] = { ...value, schichten };
  }
  await schreibe("state:conf2", conf2Neu);
  const conf = lese("state:conf", {});
  await schreibe("state:conf", Object.fromEntries(Object.entries(conf || {}).filter(([k]) =>
    !betroffen.some((tag) => k.startsWith(tag + "_")))));

  // Durchführung (constat « fait / pas fait ») porte les MÊMES clés b<bi>:t<d>:p<p>
  // que conf2 — sans réindexation, un « nicht durchgeführt » GLISSERAIT sur le
  // chantier qui prend la place du supprimé : une paie coupée au mauvais homme.
  const durch = lese("state:durchfuehrung", {}); const durchNeu = {};
  for (const [wk, value] of Object.entries(durch || {})) {
    const tag = [...plan.maps.keys()].find((t) => wk.startsWith(t + "_"));
    if (!tag || !value || typeof value !== "object") { durchNeu[wk] = value; continue; }
    const map = plan.maps.get(tag); const schichten = {};
    for (const [sk, sv] of Object.entries(value.schichten || {})) {
      const m = sk.match(/^b(\d+)(:t\d+(?::p\d+)?)$/); if (!m) { schichten[sk] = sv; continue; }
      const oldBi = Number(m[1]); if (map.entfernen.has(oldBi)) { removed.push(sv); continue; }
      const next = map.indexMap.get(oldBi);
      schichten[next == null ? sk : `b${next}${m[2]}`] = sv;
    }
    if (Object.keys(schichten).length) durchNeu[wk] = { ...value, schichten };
  }
  await schreibe("state:durchfuehrung", durchNeu);

  // Chats par Baustelle/Schicht (audit 23.07) : les ids portent l'INDEX du bloc
  // (b_<slug(tag)>_b<bi>[, s_…_t<d>, d_<basis>_<paar>]) — même réindexation que
  // conf2, sinon les fils GLISSENT vers une autre équipe après une suppression.
  // Fil d'une Baustelle supprimée → purgé (cascade documentée).
  const chatIndex = lese("state:chatindex", []);
  if (Array.isArray(chatIndex) && chatIndex.length) {
    const parseKonv = (id) => {
      const d = String(id || "").match(/^d_([bs]_.+?_b\d+(?:_t\d+)?)_(.+)$/);
      const basis = d ? d[1] : String(id || "");
      const m = basis.match(/^([bs]_(.+)_b)(\d+)((?:_t\d+)?)$/);
      return m ? { prefix: m[1], slugTag: m[2], bi: Number(m[3]), rest: m[4], paar: d ? d[2] : null } : null;
    };
    const slugZuTag = new Map([...plan.maps.keys()].map((t) => [slug(t), t]));
    // 1) tout DÉCIDER d'abord, puis lire les fils déplacés EN PARALLÈLE
    //    (n°77 : une lecture réseau par fil, en série, c'était la lenteur).
    const zuege = []; // {von, nach|null}
    const indexNeu = [];
    for (const id of chatIndex) {
      const p = parseKonv(id);
      const tag = p ? slugZuTag.get(p.slugTag) : null;
      if (!p || !tag) { indexNeu.push(id); continue; }
      const map = plan.maps.get(tag);
      if (map.entfernen.has(p.bi)) { zuege.push({ von: id, nach: null }); continue; }
      const nb = map.indexMap.get(p.bi);
      if (nb == null || nb === p.bi) { indexNeu.push(id); continue; }
      const nach = p.paar ? `d_${p.prefix}${nb}${p.rest}_${p.paar}` : `${p.prefix}${nb}${p.rest}`;
      zuege.push({ von: id, nach });
      indexNeu.push(nach);
    }
    const aktionen = await Promise.all(zuege.map(async (z) => ({
      ...z, store: z.nach ? await sGet("chat:konv:" + z.von, null) : null })));
    // 2) écrire sans collision : d'abord vider les anciennes clés qui ne sont
    //    la CIBLE d'aucun déplacement (chaîne b3→b2→b1 : ne pas écraser b1/b2
    //    fraîchement écrits), puis poser les cibles — chaque phase en parallèle.
    const ziele = new Set(aktionen.map((a) => a.nach).filter(Boolean));
    await Promise.all(aktionen.filter((a) => !ziele.has(a.von)).map((a) => sSet("chat:konv:" + a.von, null)));
    await Promise.all(aktionen.filter((a) => a.nach && a.store != null).map((a) => sSet("chat:konv:" + a.nach, a.store)));
    if (aktionen.length) await schreibe("state:chatindex", indexNeu);
  }

  // Klärungen LN⇄Einsatzleitung vivent sur {weekTag, bi, tag} — même
  // réindexation que conf2/Durchführung, sinon une Klärung GLISSERAIT sur le
  // chantier qui hérite de l'index libéré (Wortlaut 40 : « tout doit se
  // löschen automatiquement », vérifié le 04.08 sur question de Wilfrid).
  const klaerungen = lese("state:lnklaerung", []);
  await schreibe("state:lnklaerung", (Array.isArray(klaerungen) ? klaerungen : []).filter((k) => {
    const r = (k && k.ref) || {};
    const del = istEntfernteRef(r.weekTag, r.bi, plan) || hatBaustellenFeld(k, plan);
    if (del) removed.push(k);
    return !del;
  }).map((k) => {
    const r = k.ref || {};
    const map = plan.maps.get(String(r.weekTag || ""));
    const next = map && map.indexMap.get(Number(r.bi));
    return next == null || next === Number(r.bi) ? k : { ...k, ref: { ...r, bi: next } };
  }));

  // Donnees terrain rattachees a une ligne du Kasten.
  for (const key of ["state:ist", "state:anwesen", "state:psaq"])
    await schreibe(key, remapEinsatzMap(lese(key, {}), plan));

  // Un plan modifie doit etre renvoye/reconfirme. Les anciens retours WhatsApp
  // de la semaine ne doivent pas reappliquer une affectation supprimee.
  for (const key of ["state:wa", "state:erinner"]) {
    const alt = lese(key, {});
    await schreibe(key, Object.fromEntries(Object.entries(alt || {}).filter(([k]) =>
      !betroffen.some((tag) => k.startsWith(tag + "_")))));
  }
  const waRueck = lese("state:warueck", []);
  await schreibe("state:warueck", (Array.isArray(waRueck) ? waRueck : []).filter((r) => {
    const del = betroffen.includes(String(r && r.tag || "")) || hatBaustellenFeld(r, plan);
    if (del) removed.push(r); return !del;
  }));

  // Stores contenant plusieurs collections metier. state:fahrgemeinschaft
  // ({fahrten:[…]}, chaque fahrt NOMME sa baustelle) rejoint la liste le
  // 04.08 — les trajets d'un chantier supprimé n'ont plus de destination.
  for (const key of ["state:fuelreq", "state:sonstige_antraege", "state:koordination", "state:fahrgemeinschaft"]) {
    const alt = lese(key, {}); const neu = { ...(alt || {}) };
    for (const [feld, value] of Object.entries(neu)) if (Array.isArray(value)) neu[feld] = filterListe(value, plan, removed);
    await schreibe(key, neu);
  }
  // n°121 — les trois clés PLURIELLES de Fahrgemeinschaft (nées après la
  // cascade, à côté de `state:fahrgemeinschaft` qui, lui, y était déjà) : un
  // covoiturage, une proposition ou un incident attachés à un chantier
  // supprimé n'ont plus de destination.
  for (const key of ["state:fahrgemeinschaften", "state:fahrgemeinschaft_vorschlaege",
    "state:fahrgemeinschaft_probleme", "state:unterkunft_zuordnungen"]) {
    const alt = lese(key, null);
    if (alt == null) continue;                      // module jamais utilisé
    if (Array.isArray(alt)) { await schreibe(key, filterListe(alt, plan, removed)); continue; }
    const neu = { ...alt };
    for (const [feld, value] of Object.entries(neu))
      if (Array.isArray(value)) neu[feld] = filterListe(value, plan, removed);
    await schreibe(key, neu);
  }

  // n°121 — CE QUI SURVIT AU CHANTIER. Une maison existait avant lui et
  // existera après : on efface son RATTACHEMENT, jamais la maison. Même
  // chose pour un projet. Les supprimer serait détruire ce que personne n'a
  // demandé de détruire — le contraire exact d'un nettoyage.
  //  DEUX FORMES, et il a fallu la production pour le voir : une Unterkunft
  //  porte `baustelle` (une chaîne), un Projekt porte `baustellen` (un
  //  TABLEAU). Mon premier correctif ne connaissait que la première — et mon
  //  banc, écrit sur la même supposition, le confirmait joyeusement. Un banc
  //  qui recopie l'hypothèse au lieu de lire la donnée ne prouve rien : c'est
  //  la faute des n°53, n°109 et n°120, refaite une quatrième fois le même
  //  jour. Ici, les deux formes sont traitées, et le banc lit la vraie.
  const entkoppeln = (key, sammlung) => {
    const alt = lese(key, null);
    if (alt == null) return;                        // module jamais utilisé
    const liste = Array.isArray(alt) ? alt : (alt[sammlung] || null);
    if (!Array.isArray(liste)) return;
    let beruehrt = 0;
    const neu = liste.map((x) => {
      if (!x || typeof x !== "object") return x;
      let y = x;
      if (typeof x.baustelle === "string" && istBaustelle(x.baustelle, plan)) {
        y = { ...y, baustelle: "" }; beruehrt += 1;
      }
      if (Array.isArray(x.baustellen)) {
        const reste = x.baustellen.filter((b) => !istBaustelle(b, plan));
        if (reste.length !== x.baustellen.length) { y = { ...y, baustellen: reste }; beruehrt += 1; }
      }
      return y;
    });
    if (!beruehrt) return;                          // rien à découpler : on n'écrit pas
    schreibe(key, Array.isArray(alt) ? neu : { ...alt, [sammlung]: neu });
  };
  entkoppeln("state:unterkunft", "unterkuenfte");
  entkoppeln("state:projekte", "projekte");

  // state:lohn : corrections manuelles de paie — celles qui NOMMENT le chantier
  // supprimé partent avec lui (le reste, indexé par MA, ne bouge pas).
  for (const key of ["state:eventlog", "state:planungsfaelle", "state:dispomsgs", "state:msgs", "state:antraege", "state:showroom", "state:lohn"]) {
    await schreibe(key, filterListe(lese(key, []), plan, removed));
  }

  // Ecritures financieres explicitement rattachees au chantier. Le registre
  // source et les frais generaux restent intacts ; leurs associations Kasten
  // ont deja ete retirees plus haut.
  const fin = lese("state:finanzen", {}); const finNeu = { ...(fin || {}) };
  for (const feld of ["rechnungen", "ausgaben"])
    if (Array.isArray(finNeu[feld])) finNeu[feld] = filterListe(finNeu[feld], plan, removed);
  await schreibe("state:finanzen", finNeu);

  // Verwaltung/Statistik : Verpflegung et toute autre Kostenposition directe
  // ne doivent plus proposer ni calculer une Baustelle supprimee.
  const kostenIds = new Set();
  const verwaltung = lese("state:verwaltung", {});
  const kostenPositionen = (verwaltung.kostenPositionen || []).filter((x) => {
    const del = hatBaustellenFeld(x, plan);
    if (del) { removed.push(x); if (x && x.id) kostenIds.add(x.id); }
    return !del;
  });
  await schreibe("state:verwaltung", { ...(verwaltung || {}), kostenPositionen });

  const statistik = lese("state:statistik", {});
  const eigeneKosten = (statistik.eigeneKosten || []).filter((x) => {
    const del = hatBaustellenFeld(x, plan);
    if (del) { removed.push(x); if (x && x.id) kostenIds.add(x.id); }
    return !del;
  });
  const zuordnungen = Object.fromEntries(Object.entries(statistik.zuordnungen || {}).filter(([id, value]) => {
    const del = kostenIds.has(id) || hatBaustellenFeld(value, plan);
    if (del) removed.push(value);
    return !del;
  }));
  await schreibe("state:statistik", { ...(statistik || {}), eigeneKosten, zuordnungen });

  // Fuhrpark peut conserver des trajets/coûts enrichis avec une Baustelle.
  // Les véhicules, conducteurs et réglages restent, seules les références au
  // chantier supprimé disparaissent.
  const fuhrpark = lese("state:fuhrpark", {}); const fuhrNeu = { ...(fuhrpark || {}) };
  for (const feld of ["zuordnungen", "ereignisse", "kfzKosten"])
    if (Array.isArray(fuhrNeu[feld])) fuhrNeu[feld] = filterListe(fuhrNeu[feld], plan, removed);
  await schreibe("state:fuhrpark", fuhrNeu);

  // Une adresse de chantier dans les Stammdaten n'a plus de raison de vivre
  // lorsque ce chantier n'existe plus dans l'Einsatzplanung.
  const stammdaten = lese("app:stammdaten", {});
  const baustellenAdr = Object.fromEntries(Object.entries(stammdaten?.baustellenAdr || {})
    .filter(([name]) => !istBaustelle(name, plan)));
  // ============================================================
  //  n°370 · LE PIÈGE LE PLUS VICIEUX DES QUATRE.
  //
  //  Cette ligne réécrit le blob ENTIER à partir d'une lecture, pour ne
  //  changer qu'UN champ (les adresses de chantier). Le jour où elle
  //  lirait un objet FUSIONNÉ — celui de l'écran, taux compris — elle
  //  les REMETTRAIT dans `app:stammdaten` et rouvrirait la faille du
  //  n°370 en silence, sans qu'aucun écran ne bouge : une suppression de
  //  chantier suffirait à ramener douze salaires du mauvais côté de la
  //  serrure. `ohneLohnTeil` ferme cette porte pour de bon, quel que
  //  soit ce que l'appelant a lu.
  // ============================================================
  await schreibe("app:stammdaten", ohneLohnTeil({ ...(stammdaten || {}), baustellenAdr }));

  // Stellungnahmen sont des dossiers de chantier. Leurs evenements de note
  // associes sont retires avec le dossier afin d'eviter une reference fantome.
  const notation = lese("state:notation", {});
  const stellungIds = new Set();
  const stellungnahmen = (notation.stellungnahmen || []).filter((x) => {
    const del = hatBaustellenFeld(x, plan);
    if (del) { removed.push(x); if (x && x.id) stellungIds.add(x.id); }
    return !del;
  });
  const bewertungEreignisse = (notation.bewertungEreignisse || []).filter((x) => !stellungIds.has(x && x.refId));
  await schreibe("state:notation", { ...(notation || {}), stellungnahmen, bewertungEreignisse });

  // Notifications du chantier : aucune alerte fantome apres suppression.
  const notifAlt = lese("state:notifv2", []); const notifRemoved = [];
  const notifNeu = (notifAlt || []).filter((n) => {
    const z = n && n.ziel || {};
    const del = enthaeltBaustelle([n && n.titel, n && n.text].join(" "), plan)
      || istEntfernteRef(z.weekTag, z.bi ?? z.block, plan);
    if (del) notifRemoved.push(n); return !del;
  }).map((n) => {
    const z = n && n.ziel || {}; const map = plan.maps.get(String(z.weekTag || ""));
    const oldBi = Number(z.bi ?? z.block);
    if (!map || !Number.isFinite(oldBi) || map.indexMap.get(oldBi) == null) return n;
    const next = map.indexMap.get(oldBi);
    return { ...n, ziel: { ...z, ...(z.bi != null ? { bi: next } : {}), ...(z.block != null ? { block: next } : {}) } };
  });
  await schreibe("state:notifv2", notifNeu);
  const notifIds = new Set(notifRemoved.map((n) => n.id));
  const status = lese("state:notifstatus", {});
  await schreibe("state:notifstatus", Object.fromEntries(Object.entries(status || {}).filter(([id]) => !notifIds.has(id))));

  const fileIds = collectFileIds(removed);
  await Promise.all([...fileIds].map((id) => sSet("file:" + id, null)));
  // R21 (03.09.2026) : le binaire ET sa ligne — voir l'en-tête ci-dessus.
  const indexZeilen = await fileindexZeilenEntfernen(fileIds);

  // ============================================================
  //  K-1727 (03.09.2026) — L'OVERLAY DE SUIVI SURVIVAIT À SON FICHIER.
  //  `state:dateien_status` est indexé par `foto:<id>` / `tankbeleg:<id>` /
  //  un dateiId brut, JAMAIS par `tag|bi`. Il traversait donc `remapMap`,
  //  qui renvoie une clef non pipée TELLE QUELLE, et sa valeur
  //  ({status, ts, bearbeiter}) ne porte aucun nom de chantier : ni la clef
  //  ni la valeur ne pouvaient le voir partir. Un chantier supprimé laissait
  //  « bearbeitet · Julia Frank » collé à un fichier qui n'existe plus.
  //  La mesure se fait ici sur ce qui est RÉELLEMENT parti — les binaires
  //  détruits et les identifiants des objets retirés — jamais sur un nom.
  // ============================================================
  const wegIds = new Set([...fileIds, ...collectRefIds(removed)]);
  const statusPaar = ausstehend.find(([k]) => k === "state:dateien_status");
  if (statusPaar && wegIds.size) {
    statusPaar[1] = Object.fromEntries(Object.entries(statusPaar[1] || {})
      .filter(([k]) => {
        const s = String(k);
        return !wegIds.has(s) && !wegIds.has(s.slice(s.indexOf(":") + 1));
      }));
  }

  // ============================================================
  //  R08 · 03.09.2026 (K-1690) — L'ÉCRITURE QUI NE CHANGEAIT RIEN FAISAIT
  //  ÉCHOUER TOUTE LA SUPPRESSION.
  //  Mesuré à l'écran, en production, cinq fois de suite, rôle
  //  einsatzleiter : `state:lohn` valait `[]` — 2 octets, version 32 → 32.
  //  PERSONNE n'avait écrit : c'est le nom même de la clef K-1690. Or la
  //  cascade lui envoyait quand même le résultat de son filtre — `[]` sur
  //  `[]`, octet pour octet identique — et c'est CE non-geste que le droit
  //  RLS de l'einsatzleiter refusait. Le refus emportait alors le lot, la
  //  suppression restait partielle, et le chantier restait debout.
  //  On ne demande pas au serveur la permission d'écrire ce qui est DÉJÀ
  //  écrit : un blob que la cascade n'a pas modifié ne part plus. Les clefs
  //  réellement modifiées partent comme avant, et celles-ci sont NOMMÉES
  //  dans l'audit (`unveraendert`) — pas effacées du récit.
  //  Comparaison faite contre la valeur LUE au début de la cascade (`geladen`)
  //  : c'est bien « ma transformation n'a rien changé », pas « le disque n'a
  //  pas bougé ». Écrire par-dessus autrui ce qu'on n'a pas modifié ne
  //  pourrait que l'écraser.
  // ============================================================
  /** « Ne porte AUCUNE donnée » — `[]`, `{}`, mais aussi la coquille que la
   *  cascade fabrique pour un magasin jamais utilisé (`{kostenPositionen:[]}`).
   *  N'est consulté QUE pour une clef absente du magasin : y écrire une
   *  coquille vide ne rend rien lisible que `sGet(key, defaut)` ne rende déjà,
   *  et réclame un droit d'écriture pour zéro contenu. */
  const leerAlsGanzes = (v) => {
    if (v === null || v === undefined) return true;
    if (Array.isArray(v)) return v.length === 0;
    if (typeof v !== "object") return false;
    return Object.values(v).every(leerAlsGanzes);
  };
  const unveraendertBleibt = (key, val) => {
    const alt = geladen.get(key);
    if (alt === null || alt === undefined) return leerAlsGanzes(val);
    try { return JSON.stringify(alt) === JSON.stringify(val); } catch { return false; }
  };
  const unveraendert = ausstehend.filter(([k, v]) => unveraendertBleibt(k, v)).map(([k]) => k);
  const zuSchreiben = ausstehend.filter(([k, v]) => !unveraendertBleibt(k, v));

  // n°77 : tout part d'un coup — mais un lot qui tombe à moitié se DIT
  // désormais, se rejoue une fois, et laisse sa trace (R08, 03.09.2026).
  const gescheitert = await lotSchreiben(zuSchreiben);
  const altAudit = lese(BAUSTELLE_DELETE_AUDIT_KEY, []);
  const eintrag = { id: `bst-audit-${Date.now()}`, baustelle: plan.baustelle || null,
    baustellen: planNamen(plan), wer, grund,
    // Ronde ABC : QUI, avec QUEL droit — et si ce droit a seulement ete
    // DEMANDE. `rolleGeprueft:false` = l'appelant n'a pas declare son role ;
    // l'audit le dit au lieu de laisser croire a un controle qui n'a pas eu lieu.
    drole: drole || null, rolleGeprueft: recht.geprueft,
    ts: new Date().toISOString(), kaesten: (plan.refs || []).length, bereiche, dateien: fileIds.size,
    // R21 (03.09.2026) : combien de LIGNES d'index sont parties avec eux.
    indexzeilen: indexZeilen.length,
    // R08 (03.09.2026, K-1690/K-1691) : ce que le lot n'a PAS réussi à écrire.
    // Vide = suppression complète ; non vide = suppression PARTIELLE, nommée.
    unvollstaendig: gescheitert.map((g) => g.key), vollstaendig: gescheitert.length === 0,
    // R08 (03.09.2026, K-1690) : traversé mais IDENTIQUE, donc jamais envoyé —
    // et `geschrieben`, le nombre de magasins réellement partis sur le réseau.
    unveraendert, geschrieben: zuSchreiben.length };
  let auditFehler = null;
  // L'audit s'écrit MÊME quand le lot est tombé : c'est précisément le cas où
  // il fait foi (K-1690 : l'écran ne montrait qu'un toast, le disque rien).
  try {
    await sSet(BAUSTELLE_DELETE_AUDIT_KEY, [...(Array.isArray(altAudit) ? altAudit : []), eintrag]);
  } catch (e) { auditFehler = e; }
  // La trace universelle (cahier §1) reçoit l'acte de suppression. Le champ
  // s'appelle `geloescht`, PAS `baustelle(n)` : une cascade ULTÉRIEURE d'un
  // chantier homonyme purgerait sinon ce protocole — or il est la seule chose
  // qui doit survivre à une suppression.
  try {
    await logEreignis({ domaene: "planung",
      // R08 (03.09.2026) : une suppression partielle n'est PAS une suppression.
      // Le journal ne peut pas dire « geloescht » d'un chantier encore debout.
      aktion: gescheitert.length ? "baustelle_teilweise_geloescht" : "baustelle_geloescht",
      akteur: wer, rolle: drole || null, grund,
      details: { geloescht: [...new Set([...(plan.refs || []).map((r) => clean(r.titel)),
        ...((plan.baustellen || []).map(clean))])].filter(Boolean),
        kaesten: eintrag.kaesten, bereiche, dateien: fileIds.size,
        indexzeilen: indexZeilen.length,
        unvollstaendig: eintrag.unvollstaendig, ursachen: gescheitert } });
  } catch { /* la cloche ne fait jamais échouer l'acte */ }
  queryClient.invalidateQueries();
  // ============================================================
  //  R08 · 03.09.2026 (K-1690 / K-1691) — LE LOT QUI TOMBE A MOITIE.
  //  Mesuré à l'écran, en production, cinq fois : pour l'einsatzleiter, le
  //  refus RLS sur state:lohn remontait BRUT (« Kollision: state:lohn »)
  //  pendant que state:material et state:eventlog étaient RÉELLEMENT écrits
  //  — cascade partielle, aucun audit (la ligne d'après le Promise.all
  //  n'était jamais atteinte), aucune reprise. Le Promise.all donnait
  //  l'illusion du tout-ou-rien : il n'annule aucun effet de bord en vol.
  //  DÉSORMAIS l'acte NOMME ce qu'il n'a pas pu faire, et l'erreur porte
  //  ses clefs sur elle au lieu de laisser un message de base de données
  //  arriver tel quel sur un écran d'exploitation.
  // ============================================================
  if (gescheitert.length) {
    const e = new Error("Baustelle nur teilweise gelöscht");
    e.teilweise = true;
    e.gescheiterteKeys = eintrag.unvollstaendig;
    e.ursachen = gescheitert;
    // PAS de `e.kollision` : c'est tout le sujet de K-1690. Le refus mesuré
    // n'était PAS une collision — state:lohn restait à la MÊME version, donc
    // personne n'avait écrit contre nous. Le porter ici ferait rendre à
    // `schreibFehlerText` le message de collision (storage.js l.180) et
    // remettrait le faux nom sur l'écran que cette réparation vient d'enlever.
    // La nature de chaque cause reste lisible dans `e.ursachen[].kollision`.
    e.audit = eintrag;
    throw e;
  }
  if (auditFehler) throw auditFehler;
  return eintrag;
}

function sammleBaustellenWerte(value, out = new Set()) {
  if (!value || typeof value !== "object") return out;
  if (Array.isArray(value)) { value.forEach((v)=>sammleBaustellenWerte(v,out)); return out; }
  for (const [key, v] of Object.entries(value)) {
    if ((key === "baustelle" || key === "bauvorhaben") && typeof v === "string" && clean(v)) out.add(clean(v));
    else if (key === "baustellen" && Array.isArray(v)) v.filter((x)=>typeof x === "string"&&clean(x)).forEach((x)=>out.add(clean(x)));
    else sammleBaustellenWerte(v,out);
  }
  return out;
}

/** Nettoyage admin des données déjà orphelines. La vérité est le contenu réel
 * de l'Einsatzplanung ; un bloc qui ne contient plus aucun Einsatz et toute
 * référence à un nom absent sont supprimés partout après backup automatique. */
// ============================================================
//  13.08 · DÉFAUT n°122 (S-150) — LA PLUS DANGEREUSE DES DEUX SUPPRESSIONS
//  ÉTAIT LA MOINS BAVARDE.
//
//  Supprimer UN chantier ouvre un dialogue qui le NOMME, liste les domaines
//  touchés (« Material/QR · Rückgaben · LN · Dateien · Zuordnungen ») et
//  exige de taper LÖSCHEN. Portée : un chantier.
//
//  « Verwaiste Baustellendaten löschen » exige aussi LÖSCHEN — mais n'annonce
//  ni nom, ni NOMBRE. Mesuré sur cette instance de production : il aurait
//  effacé les données de **215 chantiers réels** — Frankfurt Hbf, Mainz,
//  Saarbrücken, Koblenz, Würzburg… — parce que « actif » veut dire « présent
//  dans les semaines du plan », et que le plan n'en contient plus que deux.
//  Un seul des 215 noms était un artefact de test.
//
//  Le mécanisme n'est pas faux au sens de sa définition. Il est AVEUGLE :
//  il demande une confirmation sans dire sur quoi elle porte. On ne fait pas
//  taper un mot magique pour un acte dont on cache l'ampleur.
//
//  `verwaisteBaustellenFinden` calcule la liste SANS rien détruire, pour que
//  l'écran puisse la montrer AVANT de demander.
// ============================================================
export async function verwaisteBaustellenFinden(weeks = []) {
  const aktiv = new Set(aktiveBaustellenNamen(weeks).map(norm));
  const kandidaten = new Set();
  for (const w of weeks || []) for (const b of w.blocks || []) {
    const titel = blockTitel(b);
    if (titel && !blockHatEinsatz(b)) kandidaten.add(titel);
  }
  (await Promise.all(BACKUP_KEYS.map((key) => sGet(key, null))))
    .forEach((v) => sammleBaustellenWerte(v, kandidaten));
  kandidaten.forEach((name) => { if (aktiv.has(norm(name))) kandidaten.delete(name); });
  return [...kandidaten].filter(Boolean).sort((a, b) => a.localeCompare(b));
}

export async function verwaisteBaustellendatenBereinigen(weeks = [], { wer = "Administrator", drole = null } = {}) {
  // Ronde ABC — C'EST ICI QUE LE GARDE COMPTE LE PLUS. L'en-tete ci-dessus le
  // mesure : ce geste aurait efface les donnees de 215 chantiers REELS d'une
  // seule pression. Le refus part avant le balayage, avant le backup, avant
  // la moindre lecture.
  const recht = darfKaskade(drole);
  if (!recht.ok)
    await kaskadeVerweigern("verwaiste_baustellen_bereinigen_verweigert",
      { wer, drole, ziel: "verwaiste Baustellendaten" });
  const aktiv = new Set(aktiveBaustellenNamen(weeks).map(norm));
  const kandidaten = new Set();
  for (const w of weeks || []) for (const b of w.blocks || []) {
    const titel = blockTitel(b);
    if (titel && !blockHatEinsatz(b)) kandidaten.add(titel);
  }
  // n°77 : lecture de TOUS les stores en parallèle (avant : un par un).
  //
  // n°121 (13.08) : « TOUS » disait `STATE_KEYS` — qui n'est PAS la liste de
  // tout ce qui existe. Les six magasins nés après (Unterkunft ×2, les trois
  // clés plurielles de Fahrgemeinschaft, Projekte) vivent dans
  // `ZUSATZ_BACKUP_KEYS`. Le détecteur d'orphelins avait donc exactement le
  // même angle mort que la cascade qu'il est censé rattraper : il ne pouvait
  // pas voir un chantier dont la dernière trace était une réservation de
  // lits. On balaie `BACKUP_KEYS` — l'union, c'est-à-dire ce qui contient
  // vraiment des données.
  (await Promise.all(BACKUP_KEYS.map((key) => sGet(key, null))))
    .forEach((v) => sammleBaustellenWerte(v, kandidaten));
  kandidaten.forEach((name)=>{ if (aktiv.has(norm(name))) kandidaten.delete(name); });
  const namen = [...kandidaten].filter(Boolean).sort((a,b)=>a.localeCompare(b));
  if (!namen.length) return { namen: [], kaesten: 0, bereiche: 0, dateien: 0 };

  const backup = await sammleBackup();
  await sSet(AUTO_RESET_BACKUP_KEY, backup);
  const plan = baustellenLoeschplan(weeks, { baustellen: namen });
  const ergebnis = await baustelleSidecarsLoeschen(plan,
    { wer, drole, grund: "Verwaiste Baustellendaten manuell bereinigt" });
  await Promise.all(plan.weeks
    .filter((w) => (plan.maps.get(w.tag) || { entfernen: new Set() }).entfernen.size)
    .map((w) => planungRepository.writeWeek(w.tag, w)));
  queryClient.invalidateQueries();
  return { ...ergebnis, namen, kaesten: plan.refs.length, backupAm: backup.erstelltAm };
}
