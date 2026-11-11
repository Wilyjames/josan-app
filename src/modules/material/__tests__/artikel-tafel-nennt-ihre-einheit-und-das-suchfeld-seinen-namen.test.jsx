// ============================================================
//  11.11.2026 · REVUE c-material §17.20 — DEUX MANQUES SUR LA PLANCHE DES
//  ARTICLES (Reiter « Artikel » de Material-QR).
//
//  ① LE CHAMP DE RECHERCHE N'AVAIT PAS DE NOM. `<input className="inp search"
//     placeholder={tt("Artikel / Code suchen …")}` : un placeholder n'est pas
//     un nom — il disparaît à la frappe, et un lecteur d'écran annonce « zone
//     de texte », sans rien d'autre. La maison a pourtant SA barre depuis le
//     09.11 (`src/modules/suche/FilterSuche.jsx`, décision « a » de A) :
//     `role="search"`, loupe, `aria-label`, « × » pour vider, Escape. Les
//     écrans de koordination, dateien, datencenter et App.jsx l'ont prise ;
//     celui-ci avait été oublié.
//     NB : l'autre champ du module (`MaterialLage.jsx:121`) a, lui, une
//     étiquette VISIBLE (`<label className="lbl">Artikel suchen`) : il est
//     nommé. Je n'y touche pas — prendre la barre là-bas RETIRERAIT un texte
//     visible, et ce n'est pas une faute à corriger, c'est un dessin à décider.
//
//  ② LA CARTE DE L'ARTICLE DISAIT « 50 », SANS DIRE DE QUOI. Ici l'article est
//     connu, donc son unité l'est aussi. Même règle que les cartes du
//     Mitarbeiter (§17.11) : le mot s'écrit, SAUF pour la pièce.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { einheitZusatz } from "../materialName.js";

import MaterialVerfolgung from "../components/MaterialVerfolgung.jsx";

const BS = "ARTIKEL-Baustelle 17.20";
const INVENTAR = [
  { id: "a20-kabel", name: "Kabel A20", kategorie: "elektro", einheit: "Meter", bestand: 500, mindest: 0, preis: 3, gruppe: "Elektro" },
  { id: "a20-kegel", name: "Kegel A20", kategorie: "signalmittel", einheit: "Stück", bestand: 12, mindest: 0, preis: 12, gruppe: "Signale" },
];
const BEWEGUNGEN = [
  { id: "a20-1", artikelId: "a20-kabel", typ: "ausgabe", menge: 450, baustelle: BS, wer: "Lager", ts: "2026-11-10T09:00:00Z" },
];

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); });

const html = () => {
  const mat = { laedt: false, inventar: INVENTAR, bewegungen: BEWEGUNGEN, rueckgaben: [], verbrauch: [],
    nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [], miete: [], refresh: () => {} };
  for (const k of ["inventarSpeichern", "bewegungBuchen", "transferBuchen", "qrEinzelKategorieSetzen"]) mat[k] = async () => {};
  return renderToStaticMarkup(createElement(MaterialVerfolgung, { mat, weeks: [], mitarbeiter: [],
    wer: "Bank", toast: () => {}, drole: "material", startTab: "artikel", admin: false, darfStorno: true }));
};

describe("§17.20 ① le champ de recherche de la planche porte enfin un nom", () => {
  it("c'est la barre de la maison : role=search, loupe, aria-label", () => {
    const h = html();
    expect(h).toContain('class="fsearch-bar"');
    expect(h).toContain('role="search"');
    expect(h).toContain('aria-label="Artikel / Code suchen"');
    expect(h).toContain('placeholder="Artikel / Code suchen …"');
  });

  it("et le champ nu, sans nom, a disparu de l'écran", () => {
    expect(html()).not.toContain('class="inp search"');
  });

  it("vide, la barre ne montre pas de « × » — il n'y a rien à vider", () => {
    expect(html()).not.toContain("fsearch-x");
  });
});

describe("§17.20 ② la carte de l'article dit son unité — sauf quand c'est la pièce", () => {
  it("un article en Meter : « 50 Meter im Lager · 450 Meter draußen »", () => {
    const h = html();
    expect(h).toContain("50</b> Meter im Lager · 450 Meter draußen");
  });

  it("un article en Stück garde le nombre nu : le mot n'apprendrait rien", () => {
    const h = html();
    expect(h).toContain("12</b> im Lager");
    expect(h).not.toContain("12</b> Stück im Lager");
  });
});

// ============================================================
//  §17.23 — LE MOT QUI S'AJOUTE À UN NOMBRE, EN UN SEUL ENDROIT.
//  Trois écrans écrivaient la même règle à la main (« le mot de l'unité, sauf
//  pour la pièce ») : la carte du Mitarbeiter (§17.11), la planche des articles
//  (§17.20), et la feuille d'Ausgabe par Baustelle — qui, elle, ne le disait
//  pas du tout (« im Lager: 50 », 50 de quoi ?). Trois copies d'une règle font
//  trois règles. Elle vit maintenant à côté de la table des familles.
// ============================================================
describe("§17.23 une seule autorité pour le mot d'unité", () => {
  it("la pièce se tait — sous TOUTES ses formes (la famille décide, §17.22)", () => {
    for (const e of ["Stück", "Stk", "Stck", "Stuck", "pcs", "st"])
      expect(einheitZusatz({ einheit: e }), e).toBe("");
    expect(einheitZusatz({})).toBe("");          // sans unité écrite : le catalogue dit « Stück »
    expect(einheitZusatz(null)).toBe("");
  });

  it("toute autre unité se dit, telle que le Lager l'écrit", () => {
    expect(einheitZusatz({ einheit: "Meter" })).toBe(" Meter");
    expect(einheitZusatz({ einheit: "m" })).toBe(" m");
    expect(einheitZusatz({ einheit: "Rolle" })).toBe(" Rolle");
  });

  it("et les trois écrans la LISENT — aucun n'en garde une copie", () => {
    const lies = (f) => fs.readFileSync(path.join(process.cwd(), "src/modules/material", f), "utf8");
    for (const f of ["components/MaterialVerfolgung.jsx", "components/MaterialMaBereich.jsx", "components/BaustellenQr.jsx"]) {
      expect(lies(f), f).toContain("einheitZusatz");
      expect(lies(f), f).not.toMatch(/st\(ü\|u\)ck/);
    }
    expect(lies("components/BaustellenQr.jsx")).toContain('{tt("im Lager")}: {frei}{einheitZusatz(a)}');
    // la feuille du Mitarbeiter : les cinq nombres qui parlent d'UN article
    // connu portent son unité (im Lager, du hast draußen ×2, le plan, le
    // choix de la Baustelle du retour).
    const MA = lies("components/MaterialMaBereich.jsx");
    expect((MA.match(/einheitZusatz\(artikel\)/g) || []).length).toBeGreaterThanOrEqual(6);
  });
});
