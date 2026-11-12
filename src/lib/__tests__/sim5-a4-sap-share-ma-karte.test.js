// ============================================================
//  A4 · LA SAP-NUMMER ET LA SHARE-ID SUR LA FICHE D'INFORMATION DU MA.
//
//  Ordre de le propriétaire (23.10, 04 h 43, §0 bis point 3) ; son mot d'origine
//  (CONSIGNES:276) : « le sap nummer et le share id doivent se retrouver sur
//  la fiche d info de CHAQUE mitarbeiter » — chaque, donc pas de porte
//  `nurVoll` : le Helfer les lit comme le Sakra. L'Einsatz les porte déjà
//  (woche.js:822, n°107 « les numéros de facturation voyagent avec
//  l'Einsatz ») ; ce banc mesure que `schichtModell` les transmet et que la
//  carte `MaSchichtInfo` les peint : deux lignes nommées, en lecture seule,
//  libellés existants du dictionnaire (« SAP-Nr. », « Share-ID »).
//  F2 : une valeur absente se dit absente (« — »), jamais inventée.
//  Mot de le propriétaire 04 h 38 : le SAP VOYAGE à la copie de semaine, la
//  Share-ID non (App.jsx:2695, à O1, aucune ligne à changer) — la carte
//  d'une semaine copiée dit donc SAP gardé, Share « — », clause ④.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock, weekEinsaetze } from "../woche.js";
import { schichtModell } from "../planNachricht.js";
import MaSchichtInfo from "../../components/MaSchichtInfo.jsx";

const MO = 0;
const SD = { mitarbeiter: [
  { id: "m1", name: "Sam Sakra", tel: "49222", funktionen: ["150 SA"] },
  { id: "m2", name: "Hugo Helfer", tel: "49333", funktionen: ["200 ARB"] },
] };
const zelle = (funktion, name) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[MO] = { funktion, gemeldet: name, abgerechnet: "", auto: "" };
  return { perDay };
};
function woche({ sap = "SAP-4711", shareId = "SH-99" } = {}) {
  const b = emptyBlock();
  b.titles[MO] = "P-A4";
  b.days[MO] = { ...b.days[MO], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4", sap, shareId };
  b.pers = [zelle("150 SA", "Sam Sakra"), zelle("200 ARB", "Hugo Helfer")];
  return { tag: "26.10-01.11.26", monday: new Date(2026, 9, 26).toISOString(), blocks: [b] };
}
const modellFuer = (name, w = woche()) => {
  const eins = weekEinsaetze(w);
  const e = eins.find((x) => x.name === name);
  return schichtModell(e, { week: w, eins, name, sd: SD, wi: 0, hinweise: {} });
};
const karte = (m) => renderToStaticMarkup(createElement(MaSchichtInfo, { m }));
const zeile = (html, anker) => {
  const m = html.match(new RegExp(`<div[^>]*data-anker="${anker}"[^>]*>(.*?)</div>`));
  return m ? m[1].replace(/<[^>]+>/g, "") : null;
};

describe("A4 · ① le modèle porte SAP et Share-ID — l'Einsatz les a, la carte doit les voir", () => {
  it("schichtModell transmet sap et shareId du jour du plan", () => {
    const m = modellFuer("Sam Sakra");
    expect(m.sap, "le numéro SAP du jour").toBe("SAP-4711");
    expect(m.shareId, "la Share-ID du jour").toBe("SH-99");
  });
  it("pour CHAQUE mitarbeiter (CONSIGNES:276) : le Helfer les lit comme le Sakra — pas de porte nurVoll", () => {
    const m = modellFuer("Hugo Helfer");
    expect(m.voll, "témoin : fonction courte").toBe(false);
    expect(m.sap).toBe("SAP-4711");
    expect(m.shareId).toBe("SH-99");
  });
});

describe("A4 · ② la carte peint deux lignes nommées, en lecture seule", () => {
  it("« SAP-Nr. » et « Share-ID » (libellés existants du dictionnaire), avec les valeurs du plan", () => {
    const html = karte(modellFuer("Hugo Helfer"));
    expect(zeile(html, "ma-schicht-sap"), "la ligne SAP").toContain("SAP-Nr.");
    expect(zeile(html, "ma-schicht-sap")).toContain("SAP-4711");
    expect(zeile(html, "ma-schicht-share"), "la ligne Share").toContain("Share-ID");
    expect(zeile(html, "ma-schicht-share")).toContain("SH-99");
    expect(html, "lecture seule : la carte ne saisit rien").not.toMatch(/<input|<button|<select|<textarea/);
  });
});

// 03.11.2026 (Inhaber : « c'est le SAP-Nummer du Schicht ») : une ligne vide « — » sur chaque carte
// n'apprenait rien — la ligne n'apparaît que si le PLAN porte le numéro ; toujours jamais inventé (F2).
describe("A4 · ③ une valeur absente n'est pas peinte (03.11) — jamais inventée (F2)", () => {
  it("plan sans SAP ni Share-ID : aucune des deux lignes, rien n'est inventé", () => {
    const html = karte(modellFuer("Sam Sakra", woche({ sap: "", shareId: "" })));
    expect(zeile(html, "ma-schicht-sap")).toBeNull();
    expect(zeile(html, "ma-schicht-share")).toBeNull();
    expect(html).not.toContain("SAP-4711");
    expect(html).not.toContain("SH-99");
  });
});

describe("A4 · ④ la semaine copiée dit vrai (mot de le propriétaire 04 h 38) : SAP gardé, Share-ID vidée", () => {
  it("sap présent + shareId vide — la carte montre le SAP, pas de ligne Share (03.11)", () => {
    const html = karte(modellFuer("Hugo Helfer", woche({ shareId: "" })));
    expect(zeile(html, "ma-schicht-sap")).toContain("SAP-4711");
    expect(zeile(html, "ma-schicht-share")).toBeNull();
    expect(html).not.toMatch(/Share-ID[^<]*<b>SAP-4711/);
    // « sans mentir » : la ligne Share ne recopie JAMAIS le SAP en secours —
    // une Share-ID vidée par la copie reste dite absente.
  });
});
