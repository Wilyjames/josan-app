// ============================================================
//  LAUF 4 · LE BANC · L'ÉCRAN DU RÔLE EN BALISAGE STATIQUE (Wortlaut 540).
//
//  Concept §4.1 point 2 : après la porte et les lecteurs, le banc rend l'écran
//  du rôle avec le monde du jour (react-dom/server, l'usage de la maison :
//  plus de deux cents bancs, par exemple
//  src/modules/lohn/__tests__/agenten-bau-buero-pruefung-aufheben.test.js:146)
//  et y cherche l'ANCRE (`data-anker`, l'attribut de la maison) et la valeur.
//  Le rendu statique ne joue aucun effet et ne clique sur rien : il dit ce que
//  l'écran AFFICHE pour cet état, pas ce qu'il ferait.
//
//  LES ÉCRANS RENDUS (11.10.2026), et ceux qui ne le sont pas :
//    · « plan » et « bestaetigung » (Mitarbeiter) : la pièce de confirmation
//      de la Schicht, `SchichtBestaetigung`
//      (src/modules/bestaetigung/components/SchichtBestaetigung.jsx:39, ancre
//      `bestaetigung.zeile`, pastille du statut). La carte entière du plan
//      (`MaPlan`, src/legacy/App.jsx:19901) n'est PAS exportée : elle ne se
//      rend pas hors de l'app ;
//    · « buero » (Lohn) : `BueroTab` (src/modules/lohn/components/BueroTab.jsx:60),
//      la table des heures du mois courant, avec la puce « ✓ <qui> » de la
//      validation. Ses lignes n'ont pas d'ancre : on les lit par `data-lbl` ;
//    · « wochenplan » (Einsatzleitung) : `WochenboardGrid` (App.jsx:6402) et
//      le Kasten (`PlanEdit`, App.jsx:6829) ne sont pas exportés : NON RENDU ;
//    · « vorschuss » (Mitarbeiter) : `MaSonstigeAntraege` en vue « vorschuss »
//      (src/modules/antraege/components/MaSonstigeAntraege.jsx:281), la liste
//      « MEINE VORSCHÜSSE » ; ses lignes n'ont pas d'ancre de la maison : on les
//      lit par leur classe (`.kf-item`), le montant et la puce de statut ;
//    · « lohn-monat », « antraege », « durchfuehrung » : non rendus à ce jour
//      (lus par les lecteurs, pas par le balisage).
//  Un écran non rendu ne fait pas rougir un geste : sa ligne de preuve dit
//  « balisage : non rendu », et l'ancre reste à confronter à l'écran.
// ============================================================
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../../src/data/queryClient.js";
import { setActiveLang } from "../../../../src/i18n.js";
import SchichtBestaetigung from "../../../../src/modules/bestaetigung/components/SchichtBestaetigung.jsx";
import BueroTab from "../../../../src/modules/lohn/components/BueroTab.jsx";
import { bueroRepository, BUERO_QK } from "../../../../src/modules/lohn/buero.js";
import MaSonstigeAntraege from "../../../../src/modules/antraege/components/MaSonstigeAntraege.jsx";
import { sonstigeAntraegeRepository } from "../../../../src/modules/antraege/repository.js";
import { stammdatenLesenNorm, maVon } from "../../../../src/__tests__/vt2609/welt/welt.js";

/** Le texte visible d'un fragment de balisage. */
export const sichtbar = (html) => String(html || "").replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;|&#39;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

/** Les fragments qui portent l'ancre : `data-anker="…"` (l'attribut de la maison),
 *  ou, quand l'écran n'en porte pas, une classe (« .kf-item ») ou un id (« #… »),
 *  la forme que ANKER-RESOLUTION-LAUF3.json donne déjà (« classe .lm-det »). */
export function ankerFinden(html, anker) {
  const s = String(html || "");
  const a = String(anker || "");
  const re0 = a.startsWith(".") ? new RegExp(`class="(?:[^"]*\\s)?${a.slice(1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:\\s[^"]*)?"`, "g")
    : a.startsWith("#") ? new RegExp(`id="${a.slice(1)}"`, "g") : null;
  const treffer = [];
  if (re0) { let m; while ((m = re0.exec(s))) treffer.push(m.index); }
  else { const marke = `data-anker="${a}"`; let i = s.indexOf(marke); while (i >= 0) { treffer.push(i); i = s.indexOf(marke, i + marke.length); } }
  const out = [];
  for (const i of treffer) {
    const start = s.lastIndexOf("<", i);
    const tag = (s.slice(start + 1).match(/^([a-zA-Z0-9]+)/) || [])[1];
    // L'élément jusqu'à sa fermeture du même niveau, en comptant les ouvertures du même tag.
    let tiefe = 0; let ende = s.length;
    const re = new RegExp(`<\\/?${tag}\\b[^>]*>`, "g");
    re.lastIndex = start;
    let m;
    while ((m = re.exec(s))) {
      if (m[0].startsWith("</")) tiefe--; else if (!m[0].endsWith("/>")) tiefe++;
      if (tiefe === 0) { ende = m.index + m[0].length; break; }
    }
    out.push(s.slice(start, ende));
  }
  return out;
}

/** TOUTES les ancres portées par un balisage, pour la table `--banc-anker`
 *  (concept §4.2) : `data-anker="…"` d'abord, l'attribut de la maison, puis
 *  les deux formes de repli que `ankerFinden` accepte déjà et que le
 *  Drehbuch écrit (ANKER-RESOLUTION-LAUF3.json) — la classe et l'id.
 *
 *  LES TROIS FORMES SONT RENDUES SOUS LA MÊME ÉCRITURE QUE CELLE QUI LES
 *  CHERCHE : `bestaetigung.zeile`, `.kf-item`, `#…`. Sans cela, la
 *  confrontation de K9 (`ankerGegenBanc`) comparerait deux vocabulaires et
 *  déclarerait absentes des ancres présentes — une fausse accusation de la
 *  même famille que celles de ce lot. PURE. */
export function alleAnker(html) {
  const s = String(html || "");
  const out = new Set();
  for (const m of s.matchAll(/data-anker="([^"]+)"/g)) out.add(m[1]);
  for (const m of s.matchAll(/\sclass="([^"]+)"/g)) for (const c of m[1].split(/\s+/)) { if (c) out.add(`.${c}`); }
  for (const m of s.matchAll(/\sid="([^"]+)"/g)) out.add(`#${m[1]}`);
  return [...out].sort();
}

/** Les lignes d'un tableau dont une cellule contient `text`, cellule par `data-lbl`. */
export function zeilenMit(html, text) {
  const rows = String(html || "").match(/<tr[\s\S]*?<\/tr>/g) || [];
  return rows.filter((r) => sichtbar(r).includes(text)).map((r) => {
    const zellen = {};
    for (const m of r.matchAll(/<td[^>]*data-lbl="([^"]+)"[^>]*>([\s\S]*?)<\/td>/g)) zellen[m[1]] = sichtbar(m[2]);
    return zellen;
  });
}

const RENDERER = {
  // La pièce de confirmation de la Schicht : ce que le Mitarbeiter voit sous sa carte.
  async plan(ziel) {
    if (!ziel.e) return { gerendert: false, motif: "aucune Schicht à rendre" };
    const html = renderToStaticMarkup(createElement(SchichtBestaetigung, {
      e: ziel.e, status: ziel.status || null, onAntwort: () => {}, busy: false,
    }));
    return { gerendert: true, html, komponente: "SchichtBestaetigung" };
  },
  // La table du Büro du mois courant, telle que la Lohn l'ouvre.
  async buero() {
    const liste = await bueroRepository.liste();
    const sd = await stammdatenLesenNorm();
    const jetzt = new Date();
    const monat = `${jetzt.getFullYear()}-${String(jetzt.getMonth() + 1).padStart(2, "0")}`;
    queryClient.clear();
    queryClient.setQueryData(BUERO_QK, { liste, bkonfig: {}, abschluesse: {} });
    queryClient.setQueryData(["abschluss", monat], null);
    const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
      createElement(BueroTab, {
        einsaetze: [], sd: { ...sd, mitarbeiter: (sd.mitarbeiter || []).map((m) => ({ ...m, buero: true })) },
        konfig: {}, ist: {}, statusMap: {}, toast: null, suche: "", drole: "lohn",
      })));
    queryClient.clear();
    return { gerendert: true, html, komponente: "BueroTab" };
  },
};
// Les Vorschüsse du Mitarbeiter, comme son onglet « Anträge » les montre (MaAntraege, App.jsx:20892).
RENDERER.vorschuss = async (ziel) => {
  const ma = maVon(ziel.maId);
  if (!ma) return { gerendert: false, motif: "aucun Mitarbeiter à rendre" };
  const uebersicht = await sonstigeAntraegeRepository.uebersicht();
  const papierkorb = await sonstigeAntraegeRepository.papierkorb();
  queryClient.clear();
  queryClient.setQueryData(["sonstige_antraege", "uebersicht"], uebersicht);
  queryClient.setQueryData(["sonstige_antraege", "papierkorb"], papierkorb);
  const html = renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
    createElement(MaSonstigeAntraege, { me: { id: ma.id, name: ma.name }, mitarbeiter: [], week: null, toast: null,
      onZurueck: () => {}, ansicht: "vorschuss", nurLesen: true })));
  queryClient.clear();
  return { gerendert: true, html, komponente: "MaSonstigeAntraege" };
};
RENDERER.bestaetigung = RENDERER.plan;

/** Les écrans que le banc sait rendre aujourd'hui. */
export const GERENDERTE_SCHIRME = Object.freeze(Object.keys(RENDERER));

/** Rend l'écran d'un lecteur, ou dit qu'il ne se rend pas. */
export async function schirmRendern(schirm, ziel) {
  const r = RENDERER[schirm];
  if (!r) return { gerendert: false, motif: `écran « ${schirm} » non rendu en balisage au banc` };
  setActiveLang("de");
  try { return await r(ziel || {}); }
  catch (e) { return { gerendert: false, motif: `le rendu de « ${schirm} » a levé : ${e.message}`, fehler: true }; }
}
