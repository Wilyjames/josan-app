// ============================================================
//  FAUL-HORS-LIGNE 06.11 (LAUF 4) — LE VORRAT DU MA : LES ÉCRANS FAUL QU'UN MA OUVRE,
//  PRÉCACHÉS PAR LE SERVICE WORKER À L'INSTALLATION.
//
//  LE TROU. App.jsx charge treize écrans du MA (Antrag, Chat, Material,
//  Kraftstoff …) par `faul(() => import(…))`. Le SW ne les met en cache qu'au
//  premier affichage EN LIGNE : un MA qui ouvre l'écran pour la première fois
//  au sous-sol du chantier voit une erreur (point 8 de LENTEUR.md).
//
//  LE REMÈDE, CÔTÉ SW. Ce plugin cherche, dans le bundle, le chunk qui CONTIENT
//  chaque écran (un écran aussi importé statiquement ailleurs vit dans un chunk
//  qui ne porte pas son nom), la fermeture de ses imports statiques et ses CSS,
//  et inscrit la liste dans `dist/sw.js` à la place du marqueur. Le SW la pose
//  au cache pendant `install` — réseau présent par construction (il vient de
//  télécharger sw.js), et jamais si `onLine === false` ou `saveData`.
//
//  POURQUOI PAS `import()` DANS LA PAGE (B-1bis, PREUVE-T3) : un import tombé
//  émet `vite:preloadError` → hartNeuLaden efface les caches josan-cockpit-*.
//  Un `fetch` dans le SW ne touche ni la carte des modules ni la page.
//
//  Le build ÉCHOUE si un écran n'a pas de chunk ou si le marqueur manque :
//  une liste vide ne doit pas passer en silence.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { deltaStaemme } from "./asset-delta.mjs";

/** Les 13 écrans faul d'App.jsx rendus dans MA / MaAntraege / MaChat — et, depuis le 10.11.2026 (restes 2 B), le 14e : l'onglet Team
 *  du MA (TeamMaB1, `faul` lui aussi ; ses sous-écrans sont des imports statiques, donc dans sa fermeture). Mesuré la veille : un MA
 *  qui n'avait jamais ouvert Team en ligne lisait hors ligne « Dieser Bereich konnte nicht geladen werden ». Aucun chunk neuf. */
export const MA_FAUL = [
  "src/modules/audit/components/MaNkErklaerungen.jsx",
  "src/modules/notation/components/MaStellungnahme.jsx",
  "src/modules/kraftstoff/components/KraftstoffBereich.jsx",
  "src/modules/ln/components/SakraLnBereich.jsx",
  "src/components/MaDokument.jsx",
  "src/components/SakraMappe.jsx",
  "src/modules/chat/components/MaChatSchichten.jsx",
  "src/modules/audit/components/MaAbweichungMelden.jsx",
  "src/modules/assistent/components/AssistentFrage.jsx",
  "src/modules/ma/MeineUnterschriften.jsx",
  "src/modules/antraege/components/MaSonstigeAntraege.jsx",
  "src/modules/anschlaege/components/MaAnschlaege.jsx",
  "src/modules/material/components/MaterialMaBereich.jsx",
  "src/modules/maTeamB1/TeamMaB1.jsx",
  // M1.ba-10 (11.11.2026) : les écrans faul que le MA rend depuis — mesuré au banc local, Tank et Material tombaient hors ligne
  // (« Failed to fetch dynamically imported module »). Banc : src/modules/pwa/__tests__/ba10-ma-vorrat-vollstaendig.test.js.
  "src/modules/maB3/KraftstoffEinstieg.jsx",
  "src/modules/maB3/MaterialMaEinstieg.jsx",
  "src/modules/chat/maKanaele/MaTeamKanaele.jsx",
  "src/modules/chat/components/AlleMitarbeiterKanal.jsx",
  "src/modules/ma-profil/ProfilMaquette.jsx",
  "src/modules/smart/components/LageMitarbeiter.jsx",
  // MA-TELEFON 23.12.2026 : le protocole de véhicule (panneau Fahrzeug du MA) et les preuves de groupe, que le banc ne voyait pas.
  "src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx",
  "src/modules/chat/components/TeamGruppen.jsx",
  // MA-TELEFON 23.12.2026 : « Zeiterfassung — mein Team » du Sakra (Plan, Schicht du jour ; « Präsenz deines Teams melden » sur Heute).
  "src/modules/zeitbefund/components/Zeiterfassung.jsx",
  "src/modules/assistent/components/JaWarten1224.jsx",   // 24.12.2026 : une demande à l'assistant qui attend un « Ja » ; sans réseau, elle tombait en erreur
  // 24.12.2026 (team:wily_faden_1224) : « Frag Wily », le chat de Team. Wily calcule dans l'app : il répond aussi au sous-sol, si son écran est là.
  "src/modules/wilyTeam1224/WilyFaden.jsx",
];

/** MA-TELEFON 23.12.2026 : deux OUTILS, pas des écrans. Sans jspdf, la photo d'un Leistungsnachweis prise sans réseau était refusée
 *  (« Keine Verbindung zum Server ») et perdue ; dateiWarteIdb est la file d'attente des photos elle-même. */
export const MA_WERKZEUG = [
  "node_modules/jspdf/dist/jspdf.es.min.js",
  "src/lib/dateiWarteIdb.js",
  "src/modules/assistent/jaWartenHost.js",   // 25.12.2026 : les portes d'un « Ja » donné sans réseau (components/JaWarten1224.jsx les demande quand il en attend un)
  // 23.12.2026 : ce que l'app du MA demande à CHAQUE démarrage. La page le mettait au cache en passant, mais une nouvelle version installée
  // juste avant une coupure n'avait pas encore été ouverte : tout le reste attendait dans la réserve, et l'app elle-même manquait.
  "src/ma/MaSchlank.jsx", "src/legacy/App.jsx", "src/lib/vernetzung/pont.js", "src/lib/liesZeile.js", "src/lib/faulVorladen.js", "src/lib/dokument/maKatalog.js", "src/modules/v2/anschluss/vertretungSicht1219.js",
  // 25.12.2026 : le geste des boutons de « Heute », chargé à l'appui (4 Ko). Sans lui, sans réseau, chaque bouton disait « Das hat gerade nicht geklappt » au lieu de garder la réponse.
  "src/modules/maHeute/knopfTun1224.js", "src/ma/startKarte1225.js",
];

export const MARKE = "[] /*__MA_VORRAT__*/"; export const MARKE_BUERO = "[] /*__BUERO_VORRAT__*/";   /* 25.12.2026 : ce qu'un appareil de bureau garde en plus */ export const MARKE_BUILD = "[] /*__BUILD_ASSETS__*/"; export const MARKE_DELTA = "[] /*__DELTA_STAEMME__*/";   /* START-DIFFERENZ 24.12.2026 : les gros fichiers, sans leur empreinte */   // audit2 perf P3 (10.11.2026) : la liste des fichiers /assets/ de ce build, pour le ménage du cache (public/sw.js, zuVielAssets)

const norm = (id) => String(id).split("\\").join("/").split("?")[0];

/**
 * Pur : à partir des chunks du bundle (forme Rollup), la liste des fichiers
 * (« /assets/… ») à précacher, et les écrans sans chunk.
 */
export function maVorratListe(chunks, ziele = [...MA_FAUL, ...MA_WERKZEUG]) {
  const nachDatei = new Map(chunks.map((c) => [c.fileName, c]));
  const dateien = new Set(); const ohne = [];
  for (const quelle of ziele) {
    const c = chunks.find((k) => (k.moduleIds || Object.keys(k.modules || {})).some((id) => norm(id).endsWith("/" + quelle)));
    if (!c) { ohne.push(quelle); continue; }
    const weg = [c.fileName]; const gesehen = new Set();
    while (weg.length) {
      const f = weg.pop(); if (gesehen.has(f)) continue; gesehen.add(f); dateien.add(f);
      const k = nachDatei.get(f); if (!k) continue;
      for (const s of (k.viteMetadata && k.viteMetadata.importedCss) || []) dateien.add(s);
      for (const i of k.imports || []) weg.push(i);
    }
  }
  return { liste: [...dateien].sort().map((f) => "/" + f), ohne };
}

/** Plugin Vite : calcule la liste à generateBundle, l'écrit dans dist/sw.js à writeBundle. */
export function maVorrat(ziele = [...MA_FAUL, ...MA_WERKZEUG], buero = []) {
  let liste = null; let dazu = []; let alle = []; let gross = [];
  return {
    name: "faul-hors-ligne-ma-vorrat",
    apply: "build",
    generateBundle(_o, bundle) {
      const r = maVorratListe(Object.values(bundle).filter((c) => c.type === "chunk"), ziele);
      if (r.ohne.length) this.error("ma-vorrat : écran sans chunk : " + r.ohne.join(", "));
      const b = maVorratListe(Object.values(bundle).filter((c) => c.type === "chunk"), buero); if (b.ohne.length) this.error("ma-vorrat : partie du bureau sans chunk : " + b.ohne.join(", "));
      dazu = b.liste.filter((f) => !r.liste.includes(f));
      gross = deltaStaemme(Object.values(bundle).map((c) => ({ name: path.posix.basename(c.fileName || ""), bytes: Buffer.byteLength(c.type === "chunk" ? c.code || "" : c.source || "") })));
      liste = [...r.liste, ...Object.keys(bundle).filter((f) => /^assets\/app-stil-[^/]+\.css$/.test(f)).map((f) => "/" + f)]; /* perf:css_datei_1223 : la feuille de l'app en fichier (absente sans l'interrupteur) */ alle = Object.values(bundle).map((c) => c && c.fileName).filter((f) => typeof f === "string" && f.startsWith("assets/")).sort().map((f) => "/" + f);
    },
    writeBundle(o) {
      const sw = path.join(o.dir || "dist", "sw.js");
      if (!fs.existsSync(sw)) this.error("ma-vorrat : " + sw + " introuvable");
      const text = fs.readFileSync(sw, "utf8");
      if (!text.includes(MARKE)) this.error("ma-vorrat : marqueur " + MARKE + " absent de sw.js — le MA perdrait ses écrans hors ligne sans que rien n'échoue");
      if (dazu.length && !text.includes(MARKE_BUERO)) this.error("ma-vorrat : marqueur " + MARKE_BUERO + " absent de sw.js — le bureau perdrait ses écrans hors ligne");
      fs.writeFileSync(sw, text.replace(MARKE, JSON.stringify(liste)).replace(MARKE_BUERO, () => JSON.stringify(dazu)).replace(MARKE_BUILD, () => JSON.stringify(alle)).replace(MARKE_DELTA, () => JSON.stringify(gross)));
    },
  };
}
