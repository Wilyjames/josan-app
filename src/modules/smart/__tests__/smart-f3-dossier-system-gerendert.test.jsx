// ============================================================
//  WORTLAUT 454 · 08.10.2026 — LE DOSSIER QUI DURE, RENDU.
//
//  La capture du téléphone montrait « Dossier geschlossen » et un écran
//  vide. Ce banc monte vraiment la page et la liste, et mesure :
//   ① un dossier dont le fait a quitté la liste se montre en entier, avec
//     son état et la phrase qui dit qu'on lit le dernier état gardé ;
//   ② chaque état a son mot, et un dossier erledigt dit qui, quand, quoi ;
//   ③ les gestes sont des QUESTIONS : aucun « Ja » n'est peint avant le clic ;
//   ④ la liste dit « non lu » quand elle n'est pas lue, et guide quand elle
//     est vide ;
//   ⑤ toutes les ancres peintes sont nommées dans anker.js ;
//   ⑥ les classes neuves sont dans la matière CSS et dans styles.js.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";
import DossierSchirm from "../components/DossierSchirm.jsx";
import DossierListe from "../components/DossierListe.jsx";
import Lage from "../components/Lage.jsx";
import { SMART_ANKER_LISTE } from "../anker.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { dossierFuer } from "../../../lib/smart/dossier.js";
import { lageFuer } from "../../../lib/smart/lage.js";
import {
  dossierAnlegen, dossiersAbgleichen, dossierEntscheiden, dossierAufschieben,
  dossierListe, dossierVerlaufFuerSchirm,
} from "../../../lib/smart/dossierBestand.js";

const rendu = (C, props) => renderToStaticMarkup(createElement(C, props));

const SCHICHT = { sid: "s1-rendu454-erfunden", baustelle: "Flapo (erfunden)", titel: "AC23", tag: "2026-10-09" };
const LEER = {
  problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
  einweisungFehlt: [], kontrolleOffen: [], abwesenheitOffen: 0,
  materialNichtBereit: [], unterkunftFehlt: [], fahrtNachPlanaenderung: [],
  lohnIstAbweichung: [], fahrzeugTuevLaeuftAb: [], fuehrerscheinLaeuftAb: [],
  materialRueckgabeUeberfaellig: [], monatNichtAbschliessbar: [],
  berichtKritisch: [], todosBlockiert: [], lohnAbrechnungUngesehen: [],
};
const MIT = { ...LEER, jetzt: "2026-10-08T08:00:00.000Z", materialNichtBereit: [SCHICHT] };
const OHNE = { ...LEER, jetzt: "2026-10-08T09:00:00.000Z" };
const FAKT = entscheidungenFuer("master", MIT).find((e) => !e.nichtGemessen && e.sid === SCHICHT.sid);
const WER = "Disposition (erfunden)";
const START = dossierAnlegen([], { fakt: FAKT, profil: "master", wer: WER, rolle: "master", jetzt: MIT.jetzt });
const seite = (akte, welt) => dossierFuer(akte.faktId, { welt, profil: "master", akte, verlauf: dossierVerlaufFuerSchirm(akte) });
const ankerIn = (html) => [...html.matchAll(/data-anker="([^"]+)"/g)].map((m) => m[1]);

describe("① le fait a quitté la liste : la page reste pleine", () => {
  const weg = dossiersAbgleichen(START.liste, { welt: OHNE, profil: "master", jetzt: OHNE.jetzt }).liste[0];
  const html = rendu(DossierSchirm, { dossier: seite(weg, OHNE), akte: weg, onGeste: async () => ({}) });

  it("la tête, l'origine, les décisions et le Verlauf sont là ; plus de « Dossier geschlossen »", () => {
    for (const a of ["dossier.zustand", "dossier.kopf", "dossier.ursprung", "dossier.entscheidungen",
      "dossier.verlauf", "dossier.loesung", "dossier.aus-akte", "dossier.gesten"]) {
      expect(html, a).toContain(`data-anker="${a}"`);
    }
    expect(html).not.toContain("Dossier geschlossen");
    expect(html).not.toContain('data-anker="dossier.nicht-lesbar"');
  });

  it("le geste « Lösung bestätigen » est offert, et aucun « Ja » n'est peint avant le clic", () => {
    expect(html).toContain('data-geste="loesung"');
    expect(html).not.toContain('data-anker="dossier.ja"');
  });
});

describe("② chaque état a son mot", () => {
  it("aufgeschoben : la date et le motif", () => {
    const r = dossierAufschieben(START.liste, START.dossier.id, { bis: "2099-01-01T06:00:00.000Z",
      grund: "Rückruf (erfunden)", wer: WER, jetzt: MIT.jetzt });
    const html = rendu(DossierSchirm, { dossier: seite(r.dossier, MIT), akte: r.dossier, onGeste: async () => ({}) });
    expect(html).toContain("ds-stand-aufgeschoben");
    expect(html).toContain('data-anker="dossier.vertagt"');
    expect(html).toContain("Rückruf (erfunden)");
  });

  it("erledigt : qui, quand, quoi ; et un seul geste, « wieder öffnen »", () => {
    const r = dossierEntscheiden(START.liste, START.dossier.id, { text: "Material direkt geliefert (erfunden)",
      wer: WER, jetzt: OHNE.jetzt });
    const html = rendu(DossierSchirm, { dossier: seite(r.dossier, OHNE), akte: r.dossier, onGeste: async () => ({}) });
    expect(html).toContain('data-anker="dossier.erledigt-vermerk"');
    expect(html).toContain("Material direkt geliefert (erfunden)");
    expect(html).toContain(WER);
    expect((html.match(/data-anker="dossier.geste"/g) || []).length).toBe(1);
    expect(html).toContain('data-geste="wieder"');
  });

  it("sans dossier gardé et sans fait, la page renvoie à la liste au lieu de s'arrêter", () => {
    const html = rendu(DossierSchirm, { dossier: dossierFuer("introuvable", { welt: OHNE, profil: "master" }), onListe: () => {} });
    expect(html).toContain('data-anker="dossier.zur-liste"');
  });
});

describe("④ la liste", () => {
  it("non lue : elle le dit, aucun compte", () => {
    const html = rendu(DossierListe, { liste: dossierListe(null) });
    expect(html).toContain('data-anker="dossiers.nicht-gelesen"');
    expect(html).not.toContain('data-anker="dossiers.reiter"');
  });

  it("trois onglets avec leur compte, une ligne par dossier", () => {
    const html = rendu(DossierListe, { liste: dossierListe(START.liste), stapel: "offen", onOeffnen: () => {} });
    expect((html.match(/data-anker="dossiers.reiter"/g) || []).length).toBe(3);
    expect((html.match(/data-anker="dossiers.zeile"/g) || []).length).toBe(1);
  });

  it("une pile vide guide vers la Lage", () => {
    const html = rendu(DossierListe, { liste: dossierListe([]), stapel: "offen", onLage: () => {} });
    expect(html).toContain('data-anker="dossiers.leer"');
    expect(html).toContain("Zur Lage");
  });

  it("la Lage montre les trois piles quand l'hôte la branche", () => {
    const lage = lageFuer("master", MIT, { jetzt: MIT.jetzt, aufschuebe: [], erlaubt: ["lage"] });
    const html = rendu(Lage, { lage, drole: "master", dossiers: dossierListe(START.liste), onDossiers: () => {} });
    expect(html).toContain('data-anker="lage.dossiers"');
    expect((html.match(/data-anker="lage.dossiers.oeffnen"/g) || []).length).toBe(3);
  });
});

describe("⑤ chaque ancre peinte est nommée", () => {
  it("dossier et liste", () => {
    const weg = dossiersAbgleichen(START.liste, { welt: OHNE, profil: "master", jetzt: OHNE.jetzt }).liste[0];
    const html = rendu(DossierSchirm, { dossier: seite(weg, OHNE), akte: weg, onGeste: async () => ({}) })
      + rendu(DossierListe, { liste: dossierListe(START.liste), stapel: "offen" })
      + rendu(DossierListe, { liste: dossierListe([]), stapel: "erledigt" });
    for (const a of new Set(ankerIn(html))) expect(SMART_ANKER_LISTE, a).toContain(a);
  });
});

describe("⑥ le style", () => {
  it("les classes neuves sont dans la matière et dans styles.js", () => {
    const txt = readFileSync(resolve(process.cwd(), "src/modules/smart/dossier.css.txt"), "utf8");
    const js = readFileSync(resolve(process.cwd(), "src/styles.js"), "utf8");
    for (const k of ["ds-zustand", "ds-geste", "ds-bestaetigung", "ds-ja", "ds-quittung", "dl-zeile", "dl-reiter", "lage-dossier-knopf"]) {
      expect(txt, k).toContain(`.${k}`);
      expect(js, k).toContain(`.${k}`);
    }
  });
});
