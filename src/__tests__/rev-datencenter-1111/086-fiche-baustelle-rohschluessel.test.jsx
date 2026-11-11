// Parcours 086, repris par rev-datencenter 1111 (vert depuis la correction) — était ROUGE : la fiche d'une pièce du Datencenter (« ⓘ Details » → « Wer nutzt es ») écrit la clé interne brute « 02.11-08.11.26|1 » quand la semaine de la Baustelle n'est pas chargée — à verdir par la correction dans src/modules/datencenter/components/DokumentFiche.jsx (l.28, `zielText`)
// ============================================================
//  PARCOURS 086 (11.11.2026) — Material / Lager · Dokumente.
//
//  Joué dans l'app construite (vite build, monde de banc PGlite, compte
//  « p-rolle-material », 1366×768 et 390×844, réseau coupé hors 127.0.0.1) :
//  Disposition › Datencenter › une pièce « Leistungsnachweise » › ⓘ Details.
//  La section « Wer nutzt es » dit :
//      → Baustelle · 02.11-08.11.26|1 · deckt Schichten · …
//  La clé `<weekTag>|<index du Kasten>` est un identifiant interne. Elle
//  sort à l'écran chaque fois que la semaine du Kasten n'est pas dans les
//  semaines chargées (`zielNamen`, blicke.js l.83-104, ne connaît que
//  `weeks`) : toute pièce ANCIENNE (au-delà des ~17 semaines que la coque
//  lit) l'affiche. Le reste de l'écran écrit une Baustelle par son nom ou sa
//  semaine, jamais par cette clé.
//
//  Attendu : sans nom connu, la ligne dit la semaine et le Kasten en mots
//  (« 02.11-08.11.26 · Kasten 2 »), sans le « |1 ».
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DokumentFiche from "../../modules/datencenter/components/DokumentFiche.jsx";
import { zielNamen, zielWort } from "../../modules/datencenter/blicke.js";

const fiche = (kastenId) => ({
  eintrag: { wurzel: "w-1", name: "ln_bank.jpg" }, wurzelArt: "quelle", herkunft: null, gueltig: null,
  versionen: null, geschlossen: [], anforderungen: [],
  verwendetVon: [{ id: "z-1", ziel: { art: "kasten", id: kastenId }, rolle: "decktSchichten", bestaetigt: true,
    gesetztVon: "Bank Person", gesetztAm: "2026-11-11T08:00:00Z" }],
});

const html = (weeks, kastenId) => renderToStaticMarkup(createElement(DokumentFiche, {
  fiche: fiche(kastenId), zielName: zielNamen({ personen: [], weeks, fahrzeuge: [] }) }));
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("Parcours 086 · Fiche Datencenter : une Baustelle se nomme, jamais par sa clé interne", () => {
  it("témoin : semaine chargée → le nom de la Baustelle", () => {
    const weeks = [{ tag: "02.11-08.11.26", blocks: [{ titles: ["Bank Nord"] }, { titles: ["Bank Süd"] }] }];
    const t = text(html(weeks, "02.11-08.11.26|1"));
    expect(t).toContain("Baustelle · Bank Süd");
  });

  it("semaine NON chargée (pièce ancienne) → pas de « |1 » à l'écran, la semaine et le Kasten en mots", () => {
    const t = text(html([], "02.11-08.11.26|1"));
    expect(t, "la clé interne sort telle quelle").not.toContain("02.11-08.11.26|1");
    expect(t).toContain("02.11-08.11.26");
    expect(t).toMatch(/Kasten 2/);
  });
});

describe("rev · la file « Zu klären » dit le même mot que la fiche", () => {
  it("clé sans nom → semaine · Kasten n+1 ; autres cibles inchangées", () => {
    const leer = zielNamen({ personen: [], weeks: [], fahrzeuge: [] });
    expect(zielWort({ art: "kasten", id: "02.11-08.11.26|0" }, leer)).toBe("02.11-08.11.26 · Kasten 1");
    expect(zielWort({ art: "person", id: "ma-7" }, leer)).toBe("ma-7");
    expect(zielWort({ art: "kasten", id: "sans-barre" }, leer)).toBe("sans-barre");
  });
});
