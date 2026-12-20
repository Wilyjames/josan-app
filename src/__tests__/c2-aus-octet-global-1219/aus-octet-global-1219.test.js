// ============================================================
//  C2-AUS-OCTET-GLOBAL (I132, compte 2, 19.12.2026) — PREUVE GLOBALE : toute clé c2 AUS = l'app à l'octet.
//  Les lots C2 l'ont prouvé un par un ; ce banc le prouve pour TOUTES les clés à la fois, dans Chromium.
//  Scène : celle de C2-ZUGANG (src/modules/v2/ansicht/__tests__/c2-zugang-1219-chromium.test.jsx), les VRAIS composants
//  assemblés (rolldown) et posés dans Chromium, SANS RÉSEAU (toute requête http(s) est coupée et fait échouer le banc),
//  read_from SIMULÉ (_readFromFuerBank), lecteurs de clés et d'acteur posés à la main. Données inventées (copie).
//  Clés V2 : TOUTES les chaînes « concept:v2_… » lues par src/ (hors tests, hors paie, relevées à l'exécution : la même
//  règle donne la liste de la branche où le banc tourne) + les clés écrites par concaténation dans la scène C2-ZUGANG.
//  Clés c2 : celles du registre du compte 2 (docs/plan-1217/compte2/REGISTRE-C2.md) à l'écriture ; ensuite, toute clé V2
//  qui n'est pas dans la liste `basis` de la référence (les clés d'avant le compte 2) — une clé ajoutée par le train y entre.
//  Deux scènes : A — toutes les clés V2 éteintes ; B — les clés d'avant le compte 2 à « an » (les écrans se montrent),
//  les clés c2 éteintes. Éteintes = absentes, puis toutes à « aus », « AUS », « » (vide), « false ».
//  Matrice : 3 profils (Büro, Disponent, Mitarbeiter) × 16 scènes (les 14 de C2-ZUGANG, plus Mein Zwilling et Pilot vus
//  par le profil) × 390 et 1280 × clair et sombre = 192 empreintes par scène.
//  EMPREINTE : sha256 du innerHTML de #wurzel, NORMALISÉ par la règle `normalisieren` ci-dessous :
//   1. ids aléatoires masqués : les ids de React useId (« :r1a: », « «r1a» », « _r_1a_ ») → « ID » ;
//   2. heures masquées : « 8:05 », « 08:05 », « 08:05:12 » → « HH:MM » ;
//   3. instants ISO (« 2026-12-18T10:00:00.000Z ») → « ISO ».
//   Rien d'autre n'est touché (texte, classes, styles, attributs : à l'octet). L'horloge de la page est de plus figée
//   (2026-12-18T10:00:00Z, fuseau Europe/Berlin, de-DE) : les heures masquées ne sont qu'une ceinture.
//  RÉFÉRENCE (K-EMPREINTES, 19.12) : AUCUNE empreinte enregistrée. Le « avant » est CALCULÉ au moment du banc : le même relevé est
//  rendu avec le code de la base (worktree détaché de `git merge-base HEAD origin/reprise/pose-1218-n-essai`, le NOM de la branche ;
//  _basisWurzel.js) et le code d'aujourd'hui, clés c2 absentes ou à « aus » ; les deux doivent être identiques à l'octet. Base
//  introuvable → Error « NON PROUVÉ » (rouge). aus-octet-global-1219.json ne porte plus que deux LISTES DE NOMS DE CLÉS (basis, c2).
//  Contre-épreuve de la base : un écart injecté dans le code d'avant (worktree) → ROUGE ; base absente → ROUGE « NON PROUVÉ ».
//  Clés c2 (écriture) = registre c2 ∪ clés dont le premier commit dans src/ est de COMPTE2 (scripts/c2-aus-octet/c2-schluessel.mjs).
//  LAGE VOLL (I148e) : la scène monte l'écran de l'app `V2LageVoll` (datenWahl), SANS Kopie en prop. Clé
//  concept:v2_echte_daten_1217 AN (scène B) : un état réel inventé (_echtWelt.js `echtStand`) est déposé comme le relais
//  de l'app (appStandMelden, clé lue) ; l'écran lit echte_daten, jamais la copie. Contre-épreuve : Kopie forcée → rouge.
//  Écart → le banc nomme « profil · scène · largeur · thème » ; AUS_OCTET_SONDE=<fichier> écrit les sondes au lieu d'échouer.
//  Contre-épreuve : une clé c2 à « an » (scène B) change au moins une empreinte (inverse_1219, ecran_krise_1217).
//  Mitarbeiter (scènes A et B) : aucun montant en €, aucun motif d'absence (seulement « abwesend »), aucune ville, aucun
//  autre nom que le sien (« MA-T »).
//  Branche où un écran n'existe pas encore (prod 3da90656fb : pilot/pilotHost.jsx) : il n'est pas dans l'app, sa scène
//  rend vide (`buehneFuerZweig`) ; seul le Pilot y a droit, et la référence l'attend vide (clé c2 pilot_1219 éteinte).
//  LAGE VOLL, « avant » NOMMÉ + GARDE DE FERMETURE (K-AUS-GLOBAL-FIX, défaut D1 de K-REVUE-4, remplace « l'arbre testé moins les blocs » de
//  K-ZIEL-HAUS, qui comparait à lui-même tout lot hors liste) : la référence de TOUTES les entrées, Lage voll comprise, est le rendu de l'« avant »
//  NOMMÉ (_basisWurzel.js vorherBasis) : (a) merge-base avec origin/reprise/pose-1218-n-essai tant qu'il ≠ HEAD ; (b) train posé → merge-base avec
//  le 1er parent de la fusion du train ; sinon, ou référence absente → NON PROUVÉ. GARDE (_lotsBloecke.js fermetureGarde), AVANT tout rendu :
//  sur la fermeture d'import de V2LageVoll.jsx, CALCULÉE en suivant les imports, l'arbre de travail MOINS les blocs de la liste fermée des lots
//  égale l'« avant » octet pour octet ; tout écart hors des blocs (lot hors liste, ajout, fichier neuf importé) → NON PROUVÉ. Paie : sautée par
//  son nom, jamais lue ni comparée (même par blob), comptée. « Après » et garde lisent l'arbre de travail (ce que le banc assemble) ; l'« avant »
//  est un commit nommé : plus de worktree de HEAD, donc plus d'écart HEAD / arbre de travail.
//  Contre-épreuves : ajout hors bloc → NON PROUVÉ ; lot neuf retiré de la liste → NON PROUVÉ ; bloc absent / double / lot à moitié → NON PROUVÉ ;
//  référence absente → NON PROUVÉ ; train posé → 1er parent ; écart injecté dans l'« avant » → ROUGE.
//  Ce banc n'ouvre ni n'importe aucun fichier de paie.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import os from "node:os";
import { fileURLToPath } from "node:url";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../styles.js";
import { chromiumOeffnen, buendeln } from "../mod-gemeinsam-1111/_chromium.js";
import { execFileSync } from "node:child_process";
import { essaiBasis, prodBasis, posieren, vorherBasis } from "./_basisWurzel.js";
import { ohneLots, LOTS, fermetureGarde, START } from "./_lotsBloecke.js";
import { istPaie } from "../../../scripts/paie-garde.mjs";

const DATEI = new URL("./aus-octet-global-1219.json", import.meta.url);
const WURZEL = process.cwd();
const BREITEN = [390, 1280];
const THEMEN = ["hell", "dunkel"];
const UHR = new Date("2026-12-18T10:00:00Z");

// Profils : l'acteur posé par akteurLeserSetzen (role du compte, drole du profil).
export const PROFILE = {
  "Büro": { role: "disposition", drole: "chefin" },
  "Disponent": { role: "disposition", drole: "einsatzleiter" },
  "Mitarbeiter": { role: "mitarbeiter", drole: "mitarbeiter" },
};

// Clés écrites par concaténation (« "concept:v2_" + k ») dans la scène C2-ZUGANG — absentes d'un relevé littéral.
const ZUGANG_ALLE = ["chiffres_1219", "ecran_dossier_1217", "ecran_krise_1217", "ecran_lage_1217", "ecran_lage_voll_1218", "ecran_mz_1217", "ecran_nutzen_1219",
  "ecran_selbst_1217", "ecran_stadt_1217", "ecran_tafel_1219", "ecran_terrain_1217", "ecran_vergleich_1217", "ecran_wochenplan_1217", "ergebnis_1218",
  "inverse_1219", "krise_voll_1218", "libellen_1218", "messen_1219", "niveau4_1219", "pilot_1219", "ressourcen_1219", "selbst_faelle_1217", "warum_1218"];

// Fichiers de paie : JAMAIS lus, même pour y chercher une clé.
const LOHN = /(^|\/)(lohn[^/]*|AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$|\/modules\/lohn\/|\/lib\/lohn|(^|\/)lohn/i;   // I173 : /i (LohnAusgleichHinweis.jsx était OUVERT : « lohn » ratait « Lohn »)

/** Toutes les clés c2 lues par src/ (hors tests, hors paie), triées. */
export function c2Schluessel(WURZEL = process.cwd()) {
  const s = new Set(ZUGANG_ALLE.map((k) => `concept:v2_${k}`));
  const gehen = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      const rel = path.relative(WURZEL, p).split(path.sep).join("/");
      if (LOHN.test(rel) || /lohn/i.test(e.name)) continue;   // I173 : paie écartée par son NOM, AVANT stat et lecture
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") gehen(p); continue; }
      if (!/\.(m?js|jsx)$/.test(e.name) || /\.test\./.test(e.name) || LOHN.test(rel)) continue;
      for (const m of fs.readFileSync(p, "utf8").matchAll(/concept:v2_[a-z0-9_]*[a-z0-9]/g)) s.add(m[0]);
    }
  };
  gehen(path.join(WURZEL, "src"));
  return [...s].sort();
}

/** LA RÈGLE DE NORMALISATION (cf. en-tête). */
export function normalisieren(html) {
  return html
    .replace(/:r[0-9a-z]+:|«r[0-9a-z]+»|_r_[0-9a-z]+_/g, "ID")
    .replace(/\b\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:?\d\d)?/g, "ISO")
    .replace(/\b\d{1,2}:\d\d(?::\d\d)?\b/g, "HH:MM");
}
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
// A61 (alerte I146) : Tafel, Stammqualität, Pilot, Nachweis prennent \`faul\` dans kern/appTor.js, déposé par
// FaulerBildschirm.jsx — comme l'app, la scène le charge (forme « import * as » : un import nu resterait non résolu sans erreur).
import * as FAUL from "src/components/FaulerBildschirm.jsx";
import * as RECHTE from "src/lib/rechte.js";
import * as FIXSICHT from "src/lib/fixProfileSicht1216.js";
window.__geladen = [FAUL, RECHTE, FIXSICHT].map((m) => Object.keys(m).length);
// Alerte I149 : dans l'iife, le dépôt appTorSetzen fait en effet de bord peut ne pas s'exécuter. La porte est vérifiée
// et, vide, remplie explicitement avec le même \`faul\` (comme FaulerBildschirm.jsx:216). Branche sans appTor.js (prod) : ligne ôtée.
import * as TOR from "src/modules/v2/kern/appTor.js";   // TOR-PORTE
window.__faulVorher = typeof TOR.appTorTeil("faul"); if (typeof TOR.appTorTeil("faul") !== "function") TOR.appTorSetzen({ faul: FAUL.faul }); window.__faul = typeof TOR.appTorTeil("faul");   // TOR-PORTE
TOR.appTorSetzen({ hatRecht: RECHTE.hatRecht, meineProfile: FIXSICHT.meineProfile }); window.__porteA61 = ["faul", "hatRecht", "meineProfile"].map((k) => typeof TOR.appTorTeil(k));   // TOR-PORTE · I157e : hatRecht et meineProfile aussi, remplis à la main et relus
import * as KW from "src/modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "src/modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { LageVollAnsicht, V2LageVoll } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { appStandMelden, _appStandLeeren } from "src/modules/v2/anschluss/appStand.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
import { standardZeilen } from "src/modules/v2/anschluss/__tests__/_rechte.js";
import { setRechteZeilen } from "src/lib/rechteSpeicher.js";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "src/modules/v2/ansicht/lage/kopie.js";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { V2Selbst } from "src/modules/v2/ansicht/V2Selbst.jsx";
import { V2Ueberwachung } from "src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx";
import { V2StadtSchicht } from "src/modules/v2/ansicht/stadt/V2StadtSchicht.jsx";
import { V2TerrainMa } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
import { V2Ergebniskontrolle } from "src/modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx";
import { V2MeinZwilling } from "src/modules/v2/ansicht/mz/V2MeinZwilling.jsx";
import { V2PilotTor } from "src/modules/v2/ansicht/pilot/pilotHost.jsx";
const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }, { nr: 3, gemessen: true, wirksam: 211.5 },
  { nr: 4, gemessen: true, geschaetzt: true, wirksam: 96 }, { nr: 5, gemessen: false }, { nr: 6, gemessen: false }, { nr: 7, gemessen: false }] };
const EINS = [["a", "2026-12-14", 8, "A", false], ["b", "2026-12-14", 8, "B", true], ["c", "2026-12-15", 8, "A", false], ["d", "2026-12-16", 6, "B", false], ["e", "2026-12-17", 8, "A", true]]
  .map(([sid, iso, stunden, baustelle, ok]) => ({ sid, iso, stunden, baustelle, geplant: true, stufen: { 3: ok } }));
const SEITE = { global: 3, darf: true, vorschau: [{ stufe: 3, aktionen: 1483, allein: 2, nach_ja: 1467, bleiben: 1481 }, { stufe: 4, aktionen: 1483, allein: 1469, nach_ja: 0, bleiben: 14 }],
  bereiche: [["planung", null], ["terrain", 4], ["leistung", null], ["ressourcen", null], ["konformitaet", null], ["kommunikation", 1], ["ablaeufe", null], ["projekte", 2], ["geld", 1]].map(([bereich, stufe]) => ({ bereich, stufe, wirksam: stufe == null ? 3 : stufe })) };
const FAELLE = (tage) => ({ tage, von: "2026-12-18", bis: "2026-12-18", bereiche: { ablaeufe: { losgeschickt: 12, versuche: 15, beantwortet: 6, geschlossen: 4 },
  terrain: { losgeschickt: 9, versuche: 9, beantwortet: null, geschlossen: null } } });
const selbstBank = () => { const d = JSON.parse(JSON.stringify(SEITE));
  return { lesen: async () => JSON.parse(JSON.stringify(d)), faelle: async (t) => FAELLE(t), heute: async () => ({ automatisch_heute: 3, alle: { terrain: 44 } }),
    setzen: async ({ stufe, bereich }) => { const b = d.bereiche.find((x) => x.bereich === bereich); const vorher = b.stufe; b.stufe = stufe; b.wirksam = stufe == null ? d.global : stufe; return { bereich, stufe, vorher }; } }; };
const UEB = { stand: "2026-12-18T18:00:00Z", quellen: [{ quelle: "kompass", herkunft: "kraftstoff_offen", zuletzt: "2026-12-18T17:30:00Z", offen: 2, nicht_mehr_gemeldet: 3, geschlossen: 0, ohne_grund: 0 }],
  jobs: [{ name: "vernetzung-tick", zeitplan: "* * * * *", aktiv: true, zuletzt: "2026-12-18T17:59:00Z", status: "succeeded" }] };
const SZENEN = {
  lage: () => h(V2LageKopf, { daten: RW.leitstand(KW.HEUTE), faelle: [], heute: KW.HEUTE, onGehZu: () => {} }),
  terrainLeitung: () => h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: () => {} }),
  // I148e : l'écran de l'app, qui choisit lui-même sa source (datenWahl) — jamais de Kopie passée en prop.
  // window.__kopieZwingen (contre-épreuve seulement) : l'ancienne scène, Kopie forcée en prop → doit rougir.
  lageVoll: () => (window.__kopieZwingen
    ? h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: KOPIE_JETZT + 6 * 1440, stand: KOPIE_STAND, kopf: null, quellen: {} },
      kette: KETTE, einsaetze: EINS, heute: "2026-12-16", onGehZu: () => {}, dossierAn: true })
    : h(V2LageVoll, { daten: RW.leitstand(KW.HEUTE), faelle: [], heute: KW.HEUTE, onGehZu: () => {} })),
  wochenplan: () => h(V2WochenplanBand),
  dossier: () => h(V2Dossier, null),
  vergleich: () => h(V2Vergleich, null),
  krise: () => h(V2Krise, null),
  selbst: () => h(V2Selbst, { porten: selbstBank() }),
  ueberwachung: () => h(V2Ueberwachung, { rpc: async () => UEB }),
  stadt: () => h(V2StadtSchicht, null),
  terrainMa: () => h(V2TerrainMa, { q: null, name: "MA-T", zeit: new Date("2026-12-18T08:00:00Z") }),
  ergebnis: () => h(V2Ergebniskontrolle, { onGehZu: () => {} }),
  mz: () => h(V2MeinZwilling, { profile: ["einsatzleiter", "fuhrpark", "unterkunft", "material"] }),
  mzMa: () => h(V2MeinZwilling, { profile: ["mitarbeiter"] }),
  pilot: () => h(V2PilotTor, { ich: { drole: "chefin" } }),
  pilotProfil: () => h(V2PilotTor, { ich: window.__akteur }),
};
window.__szenen = Object.keys(SZENEN);
window.__knoten = () => document.getElementById("wurzel").getElementsByTagName("*").length;
window.__zeigen = (szene, karte, akteur) => {
  window.__akteur = akteur;
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte); akteurLeserSetzen(() => akteur);
  if (window.__root) { window.__root.unmount(); window.__root = null; }
  // I148e : lecteur simulé de la Lage voll — l'état réel inventé, déposé comme le relais de l'app (clé echte_daten lue :
  // AUS → rien n'est déposé, l'écran montre ce que l'app montre) ; vidé pour toute autre scène.
  // Le lecteur a la table des droits STANDARD du code (rechteKatalog), posée par la porte de l'app (rechteSpeicher).
  const lv = szene === "lageVoll" && !window.__kopieZwingen;
  _appStandLeeren(); setRechteZeilen(lv ? standardZeilen() : null); if (lv) appStandMelden(echtStand());
  const w = document.getElementById("wurzel"); w.innerHTML = "";
  window.__root = createRoot(w);
  // comme l'app : un QueryClient au-dessus des écrans (neuf à chaque scène, sans nouvel essai : aucune requête ne part)
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  flushSync(() => window.__root.render(h(QueryClientProvider, { client: qc }, SZENEN[szene]())));
};
`;

/** Un écran absent de la branche (ex. pilot/pilotHost.jsx sur la prod 3da90656fb) n'est pas dans l'app : il ne montre
 *  rien. Son import devient un composant vide (« () => null ») ; la liste est rendue pour le rapport. */
export function buehneFuerZweig(WURZEL = process.cwd()) {
  const fehlt = [];
  const quelle = BUEHNE.replace(/^import \{ ([A-Za-z0-9_]+) \} from "(src\/modules\/v2\/[^"]+)";$/gm, (zeile, name, datei) => {
    if (fs.existsSync(path.join(WURZEL, datei))) return zeile;
    fehlt.push(datei); return `const ${name} = () => null;`;
  });
  if (!fs.existsSync(path.join(WURZEL, "src/modules/v2/kern/appTor.js"))) {
    fehlt.push("src/modules/v2/kern/appTor.js");
    return { quelle: quelle.replace(/^.*\/\/ TOR-PORTE$/gm, "").replace("window.__geladen =", 'window.__faul = "ohne-tor"; window.__geladen ='), fehlt };
  }
  return { quelle, fehlt };
}
let FEHLT = [];

// Scène C (contrôle de la scène, pas d'empreinte) : les clés de C2-ZUGANG à « an », profil Büro, 1280 clair. Chaque scène
// doit poser des nœuds (> 0) et ses ancres — sinon une scène vide des deux côtés laisserait le banc vert à tort.
const ANKER = {
  lage: ["v2.lage.voll", "v2.lage.tafel"], terrainLeitung: ["v2.terrain.leitung"], lageVoll: ["v2.lage.voll"], wochenplan: ["v2.wochenplan.band"],
  dossier: ["v2.dossier.172"], vergleich: ["v2.vergleich", "v2.strategie"], krise: ["v2.krise", "v2.krise.1640", "v2.nachweis"], selbst: ["v2.selbst.faelle"],
  ueberwachung: ["v2.ueberwachung"], stadt: ["v2.stadt"], terrainMa: ["v2.terrain.ma"], ergebnis: ["v2.ergebnis"], mz: ["v2.mz"], mzMa: ["v2.mz"],
  pilot: ["v2.pilot", "v2.nutzen"], pilotProfil: ["v2.pilot", "v2.nutzen"],
};
const PILOT_SZENEN = ["pilot", "pilotProfil"];
async function szeneC() {
  const k = Object.fromEntries(ZUGANG_ALLE.map((x) => [`concept:v2_${x}`, "an"]));
  const page = await seite({ breite: 1280, dunkel: false });
  const out = {};
  for (const szene of SZENEN) {
    await page.evaluate(([s, kk, a]) => window.__zeigen(s, kk, a), [szene, k, PROFILE["Büro"]]);
    await page.waitForTimeout(150);
    out[szene] = await page.evaluate((an) => ({ knoten: window.__knoten(), fehlt: an.filter((x) => !document.querySelector(`[data-anker^="${x}"]`)) }), ANKER[szene]);
  }
  const geladen = await page.evaluate(() => window.__geladen);
  const faul = await page.evaluate(() => [window.__faulVorher, window.__faul]);
  const porte = await page.evaluate(() => window.__porteA61 || null);   // I157e
  const stoer = [...page.anfragen.map((x) => `réseau : ${x}`), ...page.fehler.map((x) => `erreur : ${x}`)];
  await page.context().close();
  return { out, geladen, faul, porte, stoer };
}

// Les scènes, dans l'ordre (lu dans la page pour que la liste soit celle du banc, pas une copie).
const SZENEN = ["lage", "terrainLeitung", "lageVoll", "wochenplan", "dossier", "vergleich", "krise", "selbst", "ueberwachung", "stadt", "terrainMa", "ergebnis", "mz", "mzMa", "pilot", "pilotProfil"];

// Contre-épreuve : clés c2 qu'on allume seules (scène B).
const KONTRA = ["concept:v2_inverse_1219", "concept:v2_ecran_krise_1217"];

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";

let B = null;
let SCHLUESSEL = [];

async function seite({ breite, dunkel }) {
  const ctx = await B.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1,
    timezoneId: "Europe/Berlin", locale: "de-DE", colorScheme: dunkel ? "dark" : "light" });
  await ctx.clock.setFixedTime(UHR);
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: B.skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}


/** Le relevé complet : { "profil · scène · largeur · thème": [sha256, longueur] } + le texte Mitarbeiter + les écarts réseau/erreur. */
async function releve(k, nom = "x", { kopieZwingen = false, szenen = SZENEN } = {}) {
  const out = {}; const maText = {}; const stoer = []; const kopie = []; const leerLv = [];
  for (const breite of BREITEN) for (const thema of THEMEN) {
    const page = await seite({ breite, dunkel: thema === "dunkel" });
    await page.evaluate((z) => { window.__kopieZwingen = z; }, kopieZwingen);
    for (const [profil, akteur] of Object.entries(PROFILE)) for (const szene of szenen) {
      const wo = `${profil} · ${szene} · ${breite} · ${thema}`;
      const f0 = page.fehler.length;
      await page.evaluate(([s, kk, a]) => window.__zeigen(s, kk, a), [szene, k, akteur]);
      await page.waitForTimeout(60);
      const html = normalisieren(await page.evaluate(() => document.getElementById("wurzel").innerHTML));
      out[wo] = [sha(html), html.length];
      // I148e : la Lage voll ne montre jamais la copie quand la scène la lit en réel (bandeau, marque, « Kopie » du stand)
      if (szene === "lageVoll") { if (/data-v2-kopie=|data-v2-arbeitsstand="kopie"/.test(html)) kopie.push(wo); if (!/data-anker="v2\.lage\.voll/.test(html)) leerLv.push(wo); }
      // diagnostic : AUS_OCTET_DUMP=<dossier> y écrit le DOM normalisé de chaque relevé (pour comparer deux branches)
      if (process.env.AUS_OCTET_DUMP) { fs.mkdirSync(process.env.AUS_OCTET_DUMP, { recursive: true }); fs.writeFileSync(path.join(process.env.AUS_OCTET_DUMP, `${nom} · ${wo}.html`), html); }
      for (const x of page.fehler.slice(f0)) stoer.push(`${wo} · erreur : ${x}`);
      if (profil === "Mitarbeiter") maText[wo] = await page.evaluate(() => document.getElementById("wurzel").innerText);
    }
    for (const x of page.anfragen) stoer.push(`${breite}-${thema} · réseau : ${x}`);
    await page.context().close();
  }
  return { out, maText, stoer, kopie, leerLv };
}

const ecarts = (ist, soll) => Object.keys({ ...soll, ...ist }).filter((n) => JSON.stringify(ist[n]) !== JSON.stringify(soll[n]));

/** Les clés c2 du registre du compte 2 (docs/plan-1217/compte2/REGISTRE-C2.md), s'il est là. */
function registerSchluessel(WURZEL = process.cwd()) {
  const p = path.join(WURZEL, "docs/plan-1217/compte2/REGISTRE-C2.md");
  if (!fs.existsSync(p)) return [];
  return [...new Set([...fs.readFileSync(p, "utf8").matchAll(/concept:v2_[a-z0-9_]*[a-z0-9]/g)].map((m) => m[0]))].sort();
}

let REF = null;
let BASIS = [];   // clés V2 d'avant le compte 2 (lues sur la pose n, hors registre c2) : « an » dans la scène B
let C2 = [];      // clés c2 sur la branche où le banc tourne : toutes les clés lues − BASIS
const STAND = {};

// Scène A : toutes les clés V2 éteintes (absentes ou `wert`). Scène B : les clés d'avant le compte 2 à « an », les clés c2 absentes ou `wert`.
// Diagnostic seulement (jamais pour la référence) : AUS_OCTET_AN="clé,clé" force ces clés à « an » dans les deux scènes,
// pour montrer qu'un écart vient de CETTE clé et d'aucune autre.
const DIAG_AN = Object.fromEntries((process.env.AUS_OCTET_AN || "").split(",").filter(Boolean).map((k) => [k, "an"]));
const karteA = (wert, extra = {}) => ({ ...(wert === undefined ? {} : Object.fromEntries(SCHLUESSEL.map((k) => [k, wert]))), ...DIAG_AN, ...extra });
const karteB = (wert, extra = {}) => ({ ...Object.fromEntries(BASIS.map((k) => [k, "an"])), ...(wert === undefined ? {} : Object.fromEntries(C2.map((k) => [k, wert]))), ...DIAG_AN, ...extra });

// ── CONTRE-ÉPREUVE PROD (#205-bis) ────────────────────────────────────────────────────────────────────────────────────
// K-EMPREINTES : la prod n'est plus un json figé sur 3da90656fb ; elle est rendue au moment du banc (worktree de PROD-SHA). Avant : « écrit sur la prod 3da90656fb, dans une copie de la prod où ce
// banc et aus-octet-global-1219.json sont posés). Scène A = tout éteint ; scène P = « clés de prod » : les clés V2 lues
// par la prod hors clés c2 (liste c2 de la référence + registre), à « an » ; tout le reste absent. Rejouée ici avec
// TOUTES les clés c2 (et toute clé inconnue de la prod) absentes.
// Chaque écart restant est NOMMÉ ci-dessous (écran, classe, commit, propriétaire) : un écart de plus, ou un de moins,
// fait échouer le banc. Classes : (a) clé non c2 allumée ; (b) C2-ZUGANG sans clé, voulu par C1 (règle F17) ;
// (c) changement de contenu C1 ; (d) autre = vrai écart.
// Relevé du 19.12 (essai contre la prod PROD-SHA, rendue au moment du banc) : aucune classe (d). K-EMPREINTES : contre la prod d'aujourd'hui
// « P · stadt » et « P · terrainMa » ne sont plus des écarts (constat du banc) : ils sortent de la liste.
export const PROD_ABWEICHUNGEN = {
  "A · lageVoll": { klasse: "b+c", commit: "d5ad28b54b, 0f091c6ddc, 6d92b75b84", wer: "COMPTE2, REPRISE", grund: "C2-ZUGANG sans clé (V2Stil + .v2l-* 2.75rem, ol.v2l-kette sans style en ligne 0px) ; C LANGUE « » → „ “ ; data-v2l-gesamt" },
  "P · lageVoll": { klasse: "b+c", commit: "d5ad28b54b, 0f091c6ddc, 6d92b75b84", wer: "COMPTE2, REPRISE", grund: "C2-ZUGANG sans clé (V2Stil + .v2l-* 2.75rem, ol.v2l-kette sans style en ligne 0px) ; C LANGUE « » → „ “ ; data-v2l-gesamt" },
  "P · lage": { klasse: "b+c", commit: "d5ad28b54b, a131179421, 0f091c6ddc", wer: "COMPTE2, REPRISE", grund: "C2-ZUGANG sans clé ; NULL-STATT-0 : Lage non lue → « nicht gelesen » au lieu de « 0 » ; C LANGUE „ “" },
  "P · terrainLeitung": { klasse: "b+c", commit: "d5ad28b54b, a131179421, 0f091c6ddc", wer: "COMPTE2, REPRISE", grund: "C2-ZUGANG sans clé ; NULL-STATT-0 : Lage non lue → « nicht gelesen » au lieu de « 0 » ; C LANGUE „ “" },
};
let PROD = null;
let PROD_BASIS = [];
const karteP = () => Object.fromEntries(PROD_BASIS.map((k) => [k, "an"]));

/** K-EMPREINTES : le script de la scène, assemblé avec LE code de la racine `dir` (un worktree de la base) par un enfant node. */
async function skriptVon(dir, name) {
  const { quelle, fehlt } = buehneFuerZweig(dir);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `aus-szene-${name}-`));
  try {
    const sz = path.join(tmp, "szene.jsx"); const aus = path.join(tmp, "szene.js");
    fs.writeFileSync(sz, quelle);
    try { execFileSync("node", [fileURLToPath(new URL("./_basisBuendel.mjs", import.meta.url)), dir, sz, aus], { cwd: dir, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 }); }
    catch (e) { throw new Error(`NON PROUVÉ : assemblage de la base ${name} impossible — ${String((e && e.stderr) || e.message).split("\n").filter(Boolean).slice(0, 3).join(" ")}`); }
    const skript = fs.readFileSync(aus, "utf8");
    if (/^window\.__buendelFehler/.test(skript)) throw new Error(`NON PROUVÉ : assemblage de la base ${name} impossible — ${skript.slice(0, 200)}`);
    return { skript, fehlt };
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
const BASISSTAND = {};
/** git mémorisé (les blobs de l'« avant » sont relus par chaque contre-épreuve de la garde) ; une erreur est mémorisée aussi. */
function gitMemo(wurzel) {
  const m = new Map();
  return (args) => {
    const k = args.join("\0");
    if (!m.has(k)) { try { m.set(k, { ok: execFileSync("git", args, { cwd: wurzel, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 28 }) }); } catch (e) { m.set(k, { e }); } }
    const r = m.get(k); if (r.e) throw r.e; return r.ok;
  };
}   // le « avant » CALCULÉ : l'essai (merge-base) et la prod (PROD-SHA), rendus au moment du banc

beforeAll(async () => {
  SCHLUESSEL = c2Schluessel();
  if (process.env.AUS_OCTET_SCHREIBEN === "1" && process.env.AUS_OCTET_AN) throw new Error("AUS_OCTET_AN est un diagnostic : jamais avec AUS_OCTET_SCHREIBEN");
  if (process.env.AUS_OCTET_SCHREIBEN === "1") {
    // I148d : la liste c2 = registre ∪ clés dont le premier commit dans src/ est de COMPTE2 (git ; « Claude… » = ANOMALIE
    // AUTEUR, comptée c2), calculée par scripts/c2-aus-octet/referenz-schreiben.mjs et passée ici ; sans elle, pas
    // d'écriture (une clé c2 hors registre finissait dans `basis`, « an » en scène B, jamais vérifiée à AUS).
    // K-EMPREINTES : ce qui s'écrit ici n'est qu'une LISTE DE NOMS DE CLÉS (basis, c2), jamais une empreinte de rendu.
    if (!process.env.AUS_OCTET_C2_DATEI) throw new Error("AUS_OCTET_SCHREIBEN : passer par node scripts/c2-aus-octet/referenz-schreiben.mjs");
    const reg = new Set([...registerSchluessel(), ...JSON.parse(fs.readFileSync(process.env.AUS_OCTET_C2_DATEI, "utf8")).c2]);
    BASIS = SCHLUESSEL.filter((k) => !reg.has(k));
  } else BASIS = JSON.parse(fs.readFileSync(DATEI, "utf8")).basis;
  C2 = SCHLUESSEL.filter((k) => !BASIS.includes(k));
  // ── K-AUS-GLOBAL-FIX : l'« avant » NOMMÉ, puis la GARDE DE FERMETURE, AVANT tout rendu (NON PROUVÉ → le banc est rouge) ──
  BASISSTAND.vorher = vorherBasis(WURZEL);
  BASISSTAND.garde = fermetureGarde({ wurzel: WURZEL, basis: BASISSTAND.vorher.sha, istPaie, git: gitMemo(WURZEL) });
  const c = await chromiumOeffnen();
  if (!c.browser) { B = { grund: c.grund }; return; }
  const heute = await buendeln((({ quelle, fehlt }) => { FEHLT = fehlt; return quelle; })(buehneFuerZweig()));
  B = { browser: c.browser, skript: heute };
  // ── le « avant », CALCULÉ au moment du banc (aucune empreinte enregistrée, aucun sha dans ce fichier) ──────────────────
  // Une base introuvable lève « NON PROUVÉ » : le banc est ROUGE, jamais vert.
  const essai = posieren(WURZEL, BASISSTAND.vorher.sha, "essai");
  try {
    B.skript = (await skriptVon(essai.dir, "essai")).skript;
    BASISSTAND.essai = { sha: essai.sha, a: await releve(karteA(undefined), "EA"), b: await releve(karteB(undefined), "EB") };
  } finally { B.skript = heute; essai.ent(); }
  const prod = posieren(WURZEL, prodBasis(WURZEL), "prod");
  try {
    const sk = await skriptVon(prod.dir, "prod");
    // clés « prod » = les clés V2 lues par la prod, hors clés c2 (liste c2 + registre de la branche)
    const c2Set = new Set([...JSON.parse(fs.readFileSync(DATEI, "utf8")).c2, ...registerSchluessel()]);
    PROD_BASIS = c2Schluessel(prod.dir).filter((k) => !c2Set.has(k));
    B.skript = sk.skript;
    const pa = await releve(karteA(undefined), "PA"); const pp = await releve(karteP(), "PP");
    PROD = { quelle: `prod ${prod.sha.slice(0, 10)} (PROD-SHA)`, fehlt: sk.fehlt, basis: PROD_BASIS, stoer: [...pa.stoer, ...pp.stoer], a: pa.out, p: pp.out };
  } finally { B.skript = heute; prod.ent(); }
  STAND.c = await szeneC();
  STAND.a = await releve(karteA(undefined), "A");
  STAND.b = await releve(karteB(undefined), "B");
  STAND.p = await releve(karteP(), "P");
  if (process.env.AUS_OCTET_SCHREIBEN === "1") {
    fs.writeFileSync(DATEI, `${JSON.stringify({ quelle: "listes de clés seulement (aucune empreinte de rendu)", basis: BASIS, c2: C2 }, null, 1)}\n`);
  }
  // la référence des tests = le rendu de l'« avant » NOMMÉ (vorherBasis), Lage voll comprise ; la garde de fermeture a prouvé que, sur la
  // fermeture de V2LageVoll.jsx, l'arbre testé n'en diffère QUE par les blocs de la liste fermée.
  REF = { basis: BASIS, a: BASISSTAND.essai.a.out, b: BASISSTAND.essai.b.out };
}, 1800000);
afterAll(async () => { if (B && B.browser) await B.browser.close(); });

describe("C2-AUS-OCTET-GLOBAL · toutes les clés c2 AUS = l'app de la pose n, à l'octet (Chromium, sans réseau)", () => {
  it("le relevé couvre 3 profils × 16 scènes × 2 largeurs × 2 thèmes, deux scènes, ≥ 100 clés V2 dont ≥ 40 c2", () => {
    if (!B.browser) throw new Error(`Chromium absent : ${B.grund}`);
    const n = 3 * SZENEN.length * BREITEN.length * THEMEN.length;
    // écrans absents de la branche (rendus vides) : seulement le Pilot, et seulement là où il n'existe pas encore
    expect(FEHLT.every((d) => d === "src/modules/v2/ansicht/pilot/pilotHost.jsx" || d === "src/modules/v2/kern/appTor.js"), FEHLT.join(", ")).toBe(true);
    expect(Object.keys(REF.a)).toHaveLength(n);
    expect(Object.keys(REF.b)).toHaveLength(n);
    expect(SCHLUESSEL.length).toBeGreaterThanOrEqual(100);
    expect(C2.length).toBeGreaterThanOrEqual(40);
    // I148d : aucune clé du registre c2 dans `basis` (« an » en scène B) — la garde c2 AUS doit les voir toutes
    expect(REF.basis.filter((k) => registerSchluessel().includes(k))).toEqual([]);
    expect(SCHLUESSEL.every((k) => /^concept:v2_[a-z0-9_]+$/.test(k))).toBe(true);
    // la scène B montre vraiment les écrans : au moins 12 scènes non vides au Büro
    expect(new Set(Object.entries(REF.b).filter(([k, [, l]]) => k.startsWith("Büro") && l > 0).map(([k]) => k.split(" · ")[1])).size).toBeGreaterThanOrEqual(12);
  });

  it("scène C (clés C2-ZUGANG à « an ») : chaque scène pose des nœuds et ses ancres ; FaulerBildschirm, rechte, fixProfileSicht chargés", () => {
    expect(STAND.c.stoer).toEqual([]);
    expect(STAND.c.geladen.every((n) => n > 0)).toBe(true);
    // porte appTor remplie : faul est une fonction (sauf branche sans appTor.js, la prod)
    if (process.env.AUS_OCTET_SONDE) fs.appendFileSync(process.env.AUS_OCTET_SONDE, `SONDE FAUL : ${STAND.c.faul.join(" → ")}\n`);
    expect(STAND.c.faul[1]).toBe(FEHLT.includes("src/modules/v2/kern/appTor.js") ? "ohne-tor" : "function");
    // I157e : faul, hatRecht, meineProfile sont tous trois des fonctions dans la porte (branche sans appTor.js : ligne ôtée → null)
    expect(STAND.c.porte).toEqual(FEHLT.includes("src/modules/v2/kern/appTor.js") ? null : ["function", "function", "function"]);
    const pilotFehlt = FEHLT.includes("src/modules/v2/ansicht/pilot/pilotHost.jsx");
    const befund = [];
    for (const [szene, { knoten, fehlt }] of Object.entries(STAND.c.out)) {
      if (pilotFehlt && PILOT_SZENEN.includes(szene)) { if (knoten !== 0) befund.push(`${szene} : Pilot absent mais ${knoten} nœuds`); continue; }
      if (!(knoten > 0)) befund.push(`${szene} : 0 nœud`);
      for (const x of fehlt) befund.push(`${szene} : ancre ${x} absente`);
    }
    expect(befund).toEqual([]);
  });

  it("clés c2 absentes : même empreinte que la référence (scènes A et B), aucune requête réseau, aucune erreur de page", () => {
    expect([...STAND.a.stoer, ...STAND.b.stoer]).toEqual([]);
    expect(ecarts(STAND.a.out, REF.a)).toEqual([]);
    expect(ecarts(STAND.b.out, REF.b)).toEqual([]);
  });

  for (const [name, wert] of [["« aus »", "aus"], ["« AUS »", "AUS"], ["« » (vides)", ""], ["« false »", "false"]]) {
    it(`clés c2 à ${name} : même empreinte partout (scènes A et B)`, async () => {
      const a = await releve(karteA(wert));
      const b = await releve(karteB(wert));
      expect([...a.stoer, ...b.stoer]).toEqual([]);
      expect(ecarts(a.out, REF.a)).toEqual([]);
      expect(ecarts(b.out, REF.b)).toEqual([]);
    }, 900000);
  }

  it("contre-épreuve : une clé c2 à « an » change au moins une empreinte", async () => {
    for (const k of KONTRA) {
      expect(C2).toContain(k);
      const r = await releve(karteB(undefined, { [k]: "an" }));
      const d = ecarts(r.out, REF.b);
      if (process.env.AUS_OCTET_SONDE) fs.appendFileSync(process.env.AUS_OCTET_SONDE, `SONDE ${k} : ${d.length} ${d.slice(0, 3).join(" | ")}\n`);
      else expect(d.length, `${k} à « an »`).toBeGreaterThan(0);
    }
  }, 900000);

  it("contre-épreuve prod (PROD-SHA, rendue au moment du banc) : seuls les écarts nommés (PROD_ABWEICHUNGEN), clés c2 absentes", () => {
    expect(PROD, "prod non rendue").not.toBeNull();
    // erreurs de page SUR LA PROD (relevé) : seulement Terrain · Mitarbeiter en scène P (MaEcht, echte_daten_1217 AN, q null),
    // plantage corrigé après la prod par 37181e7807 (C1, « terrain + echte_daten AN ne fait plus planter Heute »)
    expect(PROD.stoer.filter((x) => !/^[A-Za-zü]+ · terrainMa · \d+ · [a-z]+ · erreur : Cannot read properties of undefined \(reading 'length'\)$/.test(x))).toEqual([]);
    const gruppe = (sz, liste) => liste.map((n) => `${sz} · ${n.split(" · ")[1]}`);
    const ist = [...new Set([...gruppe("A", ecarts(STAND.a.out, PROD.a)), ...gruppe("P", ecarts(STAND.p.out, PROD.p))])].sort();
    if (process.env.AUS_OCTET_SONDE) fs.appendFileSync(process.env.AUS_OCTET_SONDE, `SONDE PROD :\n${ist.join("\n")}\n`);
    expect(ist).toEqual(Object.keys(PROD_ABWEICHUNGEN).sort());
  });

  it("lage voll (I148e) : scène B sur echte_daten (aucune Kopie montrée) ; contre-épreuve Kopie forcée → rouge", async () => {
    const lv = (o) => Object.keys(o).filter((k) => k.split(" · ")[1] === "lageVoll");
    expect(BASIS).toContain("concept:v2_echte_daten_1217");
    expect(lv(REF.b)).toHaveLength(12);
    expect(STAND.b.kopie, "scène B : bandeau ou marque Kopie dans la Lage voll").toEqual([]);
    expect(STAND.b.leerLv, "scène B : Lage voll vide").toEqual([]);
    const r = await releve(karteB(undefined), "K", { kopieZwingen: true });
    const rot = ecarts(r.out, REF.b).filter((k) => k.split(" · ")[1] === "lageVoll");
    if (process.env.AUS_OCTET_SONDE) fs.appendFileSync(process.env.AUS_OCTET_SONDE, `SONDE KOPIE : ${rot.length}/12\n`);
    else expect(rot, "Kopie forcée en scène B : la Lage voll doit changer partout").toHaveLength(12);
  }, 900000);

  it("contre-épreuve du « avant » : un écart injecté dans le code de la base (worktree) → la comparaison est ROUGE", async () => {
    const w = posieren(WURZEL, BASISSTAND.vorher.sha, "mutation");
    const heute = B.skript;
    try {
      const datei = path.join(w.dir, "src/modules/v2/ansicht/lage/V2LageVoll.jsx");
      const alt = fs.readFileSync(datei, "utf8"); const marke = 'data-anker="v2.lage.voll"';
      expect(alt.split(marke).length - 1, "ancre de la Lage voll dans la base").toBe(1);
      fs.writeFileSync(datei, alt.replace(marke, `${marke} data-mutation="1"`));
      B.skript = (await skriptVon(w.dir, "mutation")).skript;
      const r = await releve(karteB(undefined), "M");
      const d = ecarts(r.out, STAND.b.out);
      expect(d.length, "l'écart injecté dans la base doit rougir la comparaison").toBeGreaterThan(0);
      expect(d.some((k) => k.split(" · ")[1] === "lageVoll"), "la scène Lage voll doit rougir").toBe(true);
    } finally { B.skript = heute; w.ent(); }
  }, 900000);

  it("garde de fermeture : la fermeture de V2LageVoll.jsx (calculée) = l'« avant » nommé hors des blocs ; chaque lot nommé ; paie sautée et comptée", () => {
    const g = BASISSTAND.garde;
    expect(BASISSTAND.vorher.sha).toMatch(/^[0-9a-f]{40}$/);
    expect(g.dateien).toContain(START);
    expect(g.dateien.length, "fermeture calculée").toBeGreaterThan(50);
    expect(g.lots.map((l) => l.lot)).toEqual(LOTS.map((l) => l.lot));
    for (const l of g.lots) expect(l.bloecke, l.lot).toBe(l.status === "neu" ? LOTS.find((x) => x.lot === l.lot).bloecke.length : 0);
    const zeile = `GARDE : avant ${BASISSTAND.vorher.sha.slice(0, 10)} (${BASISSTAND.vorher.art}) · ${g.dateien.length} fichiers comparés (dont ${g.nurDurchBloecke.length} atteints seulement par un bloc) · ${g.neuDesLots.length} fichier(s) neuf(s) des lots suivis · ${g.paieSautes} module(s) de paie sauté(s) · lots neufs ${g.lots.filter((l) => l.status === "neu").length}, dans l'avant ${g.lots.filter((l) => l.status === "basis").length}, absents ${g.lots.filter((l) => l.status === "absent").length}\n`;
    process.stderr.write(zeile);
    if (process.env.AUS_OCTET_SONDE) fs.appendFileSync(process.env.AUS_OCTET_SONDE, zeile);
  });

  it("contre-épreuves de la garde (arbre réel) : ajout hors bloc dans la fermeture → NON PROUVÉ ; chaque lot NEUF retiré de la liste → NON PROUVÉ", () => {
    const git = gitMemo(WURZEL);
    const roh = (rel) => { const p = path.join(WURZEL, rel); return fs.existsSync(p) && fs.statSync(p).isFile() ? fs.readFileSync(p, "utf8") : null; };
    const basis = BASISSTAND.vorher.sha;
    // ajout hors bloc : dans V2LageVoll.jsx (attribut) et dans un autre fichier de la fermeture (le dernier de la liste triée)
    const tief = BASISSTAND.garde.dateien.filter((r) => r !== START && /\.(m?js|jsx)$/.test(r)).pop();
    for (const [ziel, neu] of [[START, (t) => t.replace('data-anker="v2.lage.voll"', 'data-anker="v2.lage.voll" data-mutation="1"')], [tief, (t) => `${t}\n// ajout hors bloc\n`]]) {
      const baum = (rel) => { const t = roh(rel); return rel === ziel && t !== null ? neu(t) : t; };
      expect(baum(ziel), ziel).not.toBe(roh(ziel));
      expect(() => fermetureGarde({ wurzel: WURZEL, basis, istPaie, baum, git }), ziel).toThrow(/^NON PROUVÉ : fermeture .*écart hors des blocs/);
    }
    // R4 : un fichier EXISTANT atteint seulement par un bloc de lot, modifié hors bloc → NON PROUVÉ (aucun sur un arbre sans lot neuf : « 0 trouvé »)
    for (const ziel of BASISSTAND.garde.nurDurchBloecke) {
      const baum = (rel) => { const t = roh(rel); return rel === ziel && t !== null ? `${t}\n// ajout hors bloc (R4)\n` : t; };
      expect(() => fermetureGarde({ wurzel: WURZEL, basis, istPaie, baum, git }), ziel).toThrow(new RegExp(`^NON PROUVÉ : fermeture .*${ziel.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")} : écart`));
    }
    process.stderr.write(`GARDE R4 : ${BASISSTAND.garde.nurDurchBloecke.length} fichier(s) existant(s) atteint(s) seulement par un bloc, chacun modifié hors bloc → ${BASISSTAND.garde.nurDurchBloecke.length} NON PROUVÉ\n`);
    // chaque lot neuf retiré de la liste : la garde voit ses lignes
    const neue = BASISSTAND.garde.lots.filter((l) => l.status === "neu").map((l) => l.lot);
    for (const lot of neue) expect(() => fermetureGarde({ wurzel: WURZEL, basis, istPaie, git, lots: LOTS.filter((l) => l.lot !== lot) }), lot).toThrow(/^NON PROUVÉ/);
    process.stderr.write(`GARDE contre-épreuves : 2 ajouts hors bloc rouges ; ${neue.length} lot(s) neuf(s) retiré(s) un à un → ${neue.length} NON PROUVÉ\n`);
  }, 900000);

  it("contre-épreuves de la garde (dépôt fabriqué) : bloc double / absent / lot à moitié / lot hors liste / fichier neuf → NON PROUVÉ ; référence absente → NON PROUVÉ ; train posé → 1er parent", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "aus-garde-"));
    const g = (...a) => execFileSync("git", a, { cwd: tmp, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    const schreib = (rel, t) => { fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true }); fs.writeFileSync(path.join(tmp, rel), t); };
    try {
      g("init", "-q", "-b", "essai"); g("config", "user.email", "t@t"); g("config", "user.name", "t");
      schreib("src/a.jsx", 'import { b } from "./b.js";\nexport const A = () => b;\n'); schreib("src/b.js", "export const b = 1;\n");
      g("add", "src"); g("commit", "-q", "-m", "essai");
      const basis = g("rev-parse", "HEAD");
      g("checkout", "-q", "-b", "train");
      schreib("src/a.jsx", 'import { b } from "./b.js"; import { n } from "./neu.js";\nexport const A = () => (n ? b : b);\n'); schreib("src/neu.js", "export const n = 0;\n"); schreib("docs/lot.md", "x\n");
      g("add", "src", "docs"); g("commit", "-q", "-m", "lot");
      const LOT = [{ lot: "LOT", marker: "docs/lot.md", bloecke: [{ datei: "src/a.jsx", nachher: ' import { n } from "./neu.js";', vorher: "" }, { datei: "src/a.jsx", nachher: "(n ? b : b)", vorher: "b" }] }];
      const o = { wurzel: tmp, basis, istPaie, start: "src/a.jsx" };
      expect(fermetureGarde({ ...o, lots: LOT }).lots).toEqual([{ lot: "LOT", da: true, bloecke: 2, status: "neu" }]);
      expect(() => fermetureGarde({ ...o, lots: [] })).toThrow(/^NON PROUVÉ : fermeture .*écart hors des blocs/);   // lot hors liste
      expect(() => fermetureGarde({ ...o, lots: [{ ...LOT[0], bloecke: [LOT[0].bloecke[1]] }] })).toThrow(/^NON PROUVÉ : fermeture .*neu\.js : fichier NEUF/);   // import neuf hors bloc
      expect(() => fermetureGarde({ ...o, lots: [{ ...LOT[0], bloecke: [...LOT[0].bloecke, { datei: "src/a.jsx", nachher: "b", vorher: "" }] }] })).toThrow(/^NON PROUVÉ.*\d+ fois \(attendu 1\)/);   // bloc en double
      expect(() => fermetureGarde({ ...o, lots: [{ ...LOT[0], bloecke: [...LOT[0].bloecke, { datei: "src/a.jsx", nachher: "NIRGENDS", vorher: "" }] }] })).toThrow(/^NON PROUVÉ.*0 fois/);   // bloc absent
      expect(() => fermetureGarde({ ...o, lots: [{ ...LOT[0], marker: ["docs/lot.md", "docs/fehlt.md"] }] })).toThrow(/^NON PROUVÉ.*à moitié/);   // lot à moitié
      expect(() => fermetureGarde({ ...o, lots: [{ ...LOT[0], marker: "docs/fehlt.md" }] })).toThrow(/^NON PROUVÉ.*lot absent/);   // lot absent mais blocs là
      schreib("src/b.js", "export const b = 2;\n");   // ajout hors bloc (arbre de travail, plus profond)
      expect(() => fermetureGarde({ ...o, lots: LOT })).toThrow(/^NON PROUVÉ : fermeture .*src\/b\.js : écart/);
      g("checkout", "-q", "--", "src/b.js");
      // « avant » nommé : (a) merge-base ; référence absente ; (b) train posé → 1er parent ; HEAD = ref → NON PROUVÉ
      g("update-ref", "refs/remotes/origin/essai", basis);
      expect(vorherBasis(tmp, "origin/essai")).toMatchObject({ sha: basis, art: "merge-base" });
      expect(() => vorherBasis(tmp, "origin/gibt-es-nicht")).toThrow(/^NON PROUVÉ/);
      const zug = g("rev-parse", "HEAD");
      g("checkout", "-q", "essai"); schreib("src/c.js", "1\n"); g("add", "src"); g("commit", "-q", "-m", "essai 2");
      const e2 = g("rev-parse", "HEAD");
      g("merge", "-q", "--no-ff", "-m", "pose du train", "train"); g("update-ref", "refs/remotes/origin/essai", g("rev-parse", "HEAD"));
      g("checkout", "-q", zug);
      expect(g("merge-base", "HEAD", "origin/essai")).toBe(zug);
      expect(vorherBasis(tmp, "origin/essai").sha).toBe(g("merge-base", zug, e2));
      expect(vorherBasis(tmp, "origin/essai").sha).toBe(basis);
      g("checkout", "-q", "origin/essai");
      expect(() => vorherBasis(tmp, "origin/essai")).toThrow(/^NON PROUVÉ.*train est posé/);
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
    // R4 (K-REVUE-4) : un fichier EXISTANT importé seulement par un bloc, ou par un fichier neuf du lot, est comparé ; modifié hors bloc → NON PROUVÉ
    const t4 = fs.mkdtempSync(path.join(os.tmpdir(), "aus-garde-r4-"));
    const g4 = (...a) => execFileSync("git", a, { cwd: t4, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
    const s4 = (rel, t) => { fs.mkdirSync(path.dirname(path.join(t4, rel)), { recursive: true }); fs.writeFileSync(path.join(t4, rel), t); };
    try {
      g4("init", "-q", "-b", "essai"); g4("config", "user.email", "t@t"); g4("config", "user.name", "t");
      s4("src/a.jsx", "export const A = 1;\n"); s4("src/c.js", "export const c = 1;\n"); s4("src/d.js", "export const d = 1;\n");
      g4("add", "src"); g4("commit", "-q", "-m", "essai");
      const basis4 = g4("rev-parse", "HEAD");
      s4("src/a.jsx", 'import { n } from "./neu.js"; import { c } from "./c.js";\nexport const A = 1;\n'); s4("src/neu.js", 'import { d } from "./d.js";\nexport const n = d;\n'); s4("docs/lot.md", "x\n");
      g4("add", "src", "docs"); g4("commit", "-q", "-m", "lot");
      const LOT4 = [{ lot: "LOT4", marker: "docs/lot.md", bloecke: [{ datei: "src/a.jsx", nachher: 'import { n } from "./neu.js"; import { c } from "./c.js";\n', vorher: "" }] }];
      const o4 = { wurzel: t4, basis: basis4, istPaie, start: "src/a.jsx", lots: LOT4 };
      const r4 = fermetureGarde(o4);
      expect(r4.nurDurchBloecke).toEqual(["src/c.js", "src/d.js"]);
      expect(r4.neuDesLots).toEqual(["src/neu.js"]);
      s4("src/c.js", "export const c = 2;\n");
      expect(() => fermetureGarde(o4)).toThrow(/^NON PROUVÉ : fermeture .*src\/c\.js : écart/);   // importé seulement par un bloc
      g4("checkout", "-q", "--", "src/c.js"); s4("src/d.js", "export const d = 2;\n");
      expect(() => fermetureGarde(o4)).toThrow(/^NON PROUVÉ : fermeture .*src\/d\.js : écart/);   // importé par un fichier neuf du lot
      g4("checkout", "-q", "--", "src/d.js");
      s4("src/a.jsx", 'import { n } from "./neu.js"; import { c } from "./c.js";\nimport { x } from "./x.js";\nexport const A = 1;\n'); s4("src/x.js", "export const x = 1;\n");
      expect(() => fermetureGarde(o4)).toThrow(/^NON PROUVÉ : fermeture .*src\/x\.js : fichier NEUF hors des blocs/);   // neuf, hors de tout lot
    } finally { fs.rmSync(t4, { recursive: true, force: true }); }
    // la voie « liste » d'origine (ohneLots, sur une copie) garde ses refus
    const t2 = fs.mkdtempSync(path.join(os.tmpdir(), "aus-lots-"));
    try {
      fs.writeFileSync(path.join(t2, "f.js"), "a;BLOC;b;BLOC;c;EINMAL;d"); fs.writeFileSync(path.join(t2, "m.js"), "");
      const lot = (nachher, marker = "m.js") => [{ lot: "TEST", marker, bloecke: [{ datei: "f.js", nachher, vorher: "" }] }];
      expect(() => ohneLots(t2, lot("BLOC"))).toThrow(/^NON PROUVÉ.*2 fois/);
      expect(() => ohneLots(t2, lot("NIRGENDS"))).toThrow(/^NON PROUVÉ.*0 fois/);
      expect(() => ohneLots(t2, lot("EINMAL", "nicht-da.js"))).toThrow(/^NON PROUVÉ.*lot absent/);
      expect(fs.readFileSync(path.join(t2, "f.js"), "utf8")).toBe("a;BLOC;b;BLOC;c;EINMAL;d");
    } finally { fs.rmSync(t2, { recursive: true, force: true }); }
  });

  it("base introuvable → Error « NON PROUVÉ » (jamais un vert) : référence de l'essai absente, PROD-SHA absent", () => {
    expect(() => essaiBasis(WURZEL, "origin/reprise/gibt-es-nicht-1219")).toThrow(/^NON PROUVÉ/);
    expect(() => prodBasis(WURZEL, "origin/reprise/gibt-es-nicht-1219")).toThrow(/^NON PROUVÉ/);
    expect(() => posieren(WURZEL, "0".repeat(40), "nirgends")).toThrow(/^NON PROUVÉ/);
  });

  it("Mitarbeiter (scènes A et B) : ni montant de paie, ni motif d'absence, ni ville, ni autre personne que lui", () => {
    const befund = [];
    const MOTIF = /\b(krank\w*|urlaub\w*|AU-?Bescheinigung|Arbeitsunfähig\w*|Elternzeit|Kur|Sonderurlaub|unbezahlt\w*|Freistellung|Mutterschutz)\b/i;
    const STADT = /\b(Berlin|Hamburg|München|Köln|Frankfurt|Stuttgart|Düsseldorf|Leipzig|Dortmund|Essen|Bremen|Dresden|Hannover|Nürnberg|Duisburg|Bochum|Wuppertal|Bielefeld|Bonn|Münster|Mannheim|Karlsruhe|Augsburg|Wiesbaden|Mainz|Kassel|Erfurt|Magdeburg|Rostock|Potsdam|Halle|Kiel|Lübeck|Regensburg|Freiburg|Würzburg|Ulm|Heidelberg|Darmstadt|Saarbrücken)\b/;
    const ANDERE = /\bMA-(?!T\b)[A-Z0-9]+\b/;
    for (const [sz, st] of [["A", STAND.a], ["B", STAND.b]]) for (const [wo, t] of Object.entries(st.maText)) {
      if (/€|\bEUR\b/.test(t)) befund.push(`${sz} · ${wo} · montant`);
      const m = t.match(MOTIF); if (m) befund.push(`${sz} · ${wo} · motif d'absence « ${m[0]} »`);
      const s = t.match(STADT); if (s) befund.push(`${sz} · ${wo} · ville « ${s[0]} »`);
      const a = t.match(ANDERE); if (a) befund.push(`${sz} · ${wo} · autre personne « ${a[0]} »`);
    }
    if (process.env.AUS_OCTET_SONDE) fs.appendFileSync(process.env.AUS_OCTET_SONDE, `SONDE MA :\n${befund.join("\n")}\n`);
    else expect(befund).toEqual([]);
  });
});
