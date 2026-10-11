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
//    · « lohn-monat », « vorschuss », « antraege », « durchfuehrung » : non
//      rendus à ce jour (lus par les lecteurs, pas par le balisage).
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
import { stammdatenLesenNorm } from "../../../../src/__tests__/vt2609/welt/welt.js";

/** Le texte visible d'un fragment de balisage. */
export const sichtbar = (html) => String(html || "").replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;|&#39;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

/** Les fragments qui portent une ancre `data-anker="…"` (élément ouvrant et son texte jusqu'à la fin du bloc). */
export function ankerFinden(html, anker) {
  const s = String(html || "");
  const marke = `data-anker="${anker}"`;
  const out = [];
  let i = s.indexOf(marke);
  while (i >= 0) {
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
    i = s.indexOf(marke, i + marke.length);
  }
  return out;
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
