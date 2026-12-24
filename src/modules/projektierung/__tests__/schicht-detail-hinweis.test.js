// ============================================================
//  LE TEXTE D'AIDE DU SCHICHT-DETAIL NE DÉPEND PAS DE L'INTERRUPTEUR.
//
//  La ligne 602 de `SchichtDetail.jsx` porte DEUX choses, dans cet ordre :
//    ① le raccord du module (`<SchichtProjektierung … />`), qui ne peint
//       RIEN tant que la clé `projektierung:modul` n'est pas « an » ;
//    ② la phrase de la maison « Betra und SiPla gelten für die Baustelle … »,
//       qui était là avant le module et qui reste là, à l'octet près.
//
//  Ce banc rend l'écran entier, clé ÉTEINTE puis clé ALLUMÉE :
//    · éteinte  → la phrase, une fois, et aucune trace du module, pour aucun
//                 profil ; le rendu est le même qu'allumée pour un profil
//                 qui n'a pas le droit du Wochenplan ;
//    · allumée  → la phrase, toujours une fois, et la puce du module juste
//                 AVANT elle (le module s'ajoute, il ne remplace rien).
//  Et il épingle la source : la phrase n'est dans AUCUNE branche d'une
//  condition, elle suit le raccord sur la même ligne.
//
//  Données inventées : « Baustelle Beispiel », « XX0-00-00003 ».
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setActiveLang } from "../../../i18n.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import SchichtDetail from "../../einsatzsteuerung/components/SchichtDetail.jsx";

const SATZ = "Betra und SiPla gelten für die Baustelle: an einer Schicht eingetragen, übernimmt die Checkliste sie für alle Tage derselben A-Nummer.";
const HINWEIS = `<div class="hint">${SATZ}</div>`;
const BETRA_ZEILE = '<div class="sd-zeile" data-anker="schicht-detail.arbeit.feld" data-feld="betra">';
const PUCE = 'data-anker="schicht-detail.projektierung"';

const lisbar = (html) => String(html)
  .replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const anzahl = (text, stueck) => text.split(stueck).length - 1;

function detail({ schluessel, drole, sipla = "SiPla XX0-00-00003" }) {
  _readFromFuerBank(schluessel);
  setVerlaufAkteur(drole ? { name: "Planerin Banc", drole } : null);
  return lisbar(renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
    createElement(SchichtDetail, {
      z: { sipla, betra: "BETRA-MUSTER-1" }, tag: 3, kasten: { name: "Baustelle Beispiel" },
      baustelleKey: "03.08-09.08.26|0", akteur: "Disposition", jetzt: () => "2026-09-29T20:00:00.000Z",
      onAendern: () => {}, onSchliessen: () => {}, onKopieren: () => {},
    }))));
}

afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); setActiveLang("de"); });

describe("Schicht-Detail · la phrase « Betra und SiPla gelten … » sous les deux positions de la clé", () => {
  const AUS = [null, {}, { "projektierung:modul": "aus" }, { "projektierung:modul": "AN" }, { "projektierung:modul": "1" }];

  it("clé ÉTEINTE : la phrase à l'octet près, une fois, juste avant la ligne « Betra » — pour tout profil", () => {
    for (const schluessel of AUS) {
      for (const drole of ["master", "gf", "einsatzleiter", "lohn", null]) {
        const html = detail({ schluessel, drole });
        expect(anzahl(html, HINWEIS), `clé ${JSON.stringify(schluessel)}, profil ${drole}`).toBe(1);
        expect(html, "la phrase touche la ligne Betra, rien ne s'est glissé entre").toContain(HINWEIS + BETRA_ZEILE);
        expect(html, "aucune trace du module").not.toContain(PUCE);
        expect(html).not.toContain("projektierung.kontrolle");
      }
    }
  });

  it("clé ÉTEINTE : le rendu est le MÊME pour tous les profils, et le même qu'allumée sans le droit du Wochenplan", () => {
    const reference = detail({ schluessel: null, drole: null });
    for (const drole of ["master", "gf", "einsatzleiter", "lohn"]) expect(detail({ schluessel: null, drole })).toBe(reference);
    expect(detail({ schluessel: { "projektierung:modul": "an" }, drole: "lohn" })).toBe(reference);
    expect(detail({ schluessel: { "projektierung:modul": "an" }, drole: null })).toBe(reference);
  });

  it("clé ALLUMÉE, profil qui écrit le Wochenplan : la phrase reste, une fois, et la puce du module vient AVANT elle", () => {
    const reference = detail({ schluessel: null, drole: "einsatzleiter" });
    const html = detail({ schluessel: { "projektierung:modul": "an" }, drole: "einsatzleiter" });
    expect(anzahl(html, HINWEIS)).toBe(1);
    expect(html).toContain(HINWEIS + BETRA_ZEILE);
    expect(anzahl(html, PUCE), "la puce du module, une fois").toBe(1);
    expect(html.indexOf(PUCE)).toBeLessThan(html.indexOf(HINWEIS));
    // Le module AJOUTE : ce que l'écran peignait clé éteinte est encore là, autour de son bloc.
    const debut = html.indexOf('<div class="hint no-print pj-ruhig" ' + PUCE);
    expect(debut).toBeGreaterThan(-1);
    expect(html.slice(0, debut), "avant le bloc du module : le rendu éteint").toBe(reference.slice(0, debut));
    expect(html.endsWith(reference.slice(debut)), "après le bloc du module : le rendu éteint").toBe(true);
  });
});

describe("Schicht-Detail · la source", () => {
  const quelle = readFileSync(new URL("../../einsatzsteuerung/components/SchichtDetail.jsx", import.meta.url), "utf8");
  const DIV = `<div className="hint">{tt("${SATZ}")}</div>`;

  it("la phrase est écrite une fois, telle qu'avant le module", () => {
    expect(anzahl(quelle, DIV)).toBe(1);
    expect(anzahl(quelle, "Betra und SiPla gelten")).toBe(1);
  });

  it("elle suit le raccord sur la même ligne, hors de toute condition", () => {
    const zeile = quelle.split("\n").find((l) => l.includes(DIV));
    expect(zeile.trimEnd().endsWith(DIV), "la phrase ferme la ligne").toBe(true);
    const davor = zeile.slice(0, zeile.indexOf(DIV)).trim();
    expect(davor.startsWith("<SchichtProjektierung ") && davor.endsWith("/>"), "devant elle : le raccord, fermé").toBe(true);
    expect(/[?]|&&|\|\|/.test(davor.replace(/\(verlaufAkteur\(\) \|\| \{\}\)/, "").replace(/\(kasten && kasten\.name\) \|\| ""/, "").replace(/\(kasten && kasten\.status\) \|\| ""/, "").replace(/datum \|\| null/, "")), "aucun ternaire ni garde autour de la phrase").toBe(false);
  });
});
