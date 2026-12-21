// ============================================================
//  PROJEKTIERUNG · BANC — où se corrige un Hinweis
//
//  Question du propriétaire, 17.11.2026 : « où est-ce qu'on corrige les
//  Hinweise ? où peut-on intervenir pour corriger ou compléter manuellement
//  les informations dans tout le processus ? »
//    ① la cible d'un Hinweis : la voie, un écran, ou le formulaire du plan ;
//    ② aucun Hinweis sans cible, et aucune cible sans libellé ;
//    ③ le formulaire du plan, ouvert sur un dossier : la longueur manquante
//       se saisit, le Hinweis disparaît, le dossier garde son fil ;
//    ④ les deux listes de Hinweise portent le bouton.
// ============================================================
import { afterEach, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { hinweisBearbeitenAn } from "../schalter.js";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ANGABEN_REITER, ZIEL_ART, ZIEL_KNOPF, hinweisZiel, infoMitZiel } from "../hinweisZiel.js";
import { HINWEIS_TEXT } from "../hinweisText.js";
import { dossierAnlegen, hinweiseVon, modellErsetzen } from "../dossier.js";
import { feldSetzen, formularAusModell, modellAusFormular } from "../siplaManuell.js";
import { FUNKTIONEN, FUNKTION_SATZ } from "../ergebnis.js";
import DossierAblauf from "../components/DossierAblauf.jsx";
import { HinweiseKlaeren } from "../components/HinweiseKlaeren.jsx";
import ManuellErfassung from "../components/ManuellErfassung.jsx";
import { siplaModell } from "../siplaModell.js";
import { schulfall as schulfallSeiten } from "./siplaFixture.js";

const schulfall = (mehr) => siplaModell(schulfallSeiten(mehr));

const WER = { id: "u1", name: "Planerin Banc" };
const ZEIT = "2026-11-17T08:00:00.000Z";
const dossierVon = (modell) => dossierAnlegen({ id: "d-ziel", modell, datei: { name: "plan.pdf" }, akteur: WER, zeit: ZEIT }).dossier;

describe("① la cible d'un Hinweis", () => {
  it("une donnée de voie : la saisie de cette voie, avec son champ", () => {
    expect(hinweisZiel({ code: "geschwindigkeit_2_9_fehlt", gleis: "ngl2" })).toMatchObject({ art: ZIEL_ART.GLEIS, reiter: "dossier", gleis: "ngl2", feld: "vArbeitKmh", knopf: ZIEL_KNOPF.gleis });
    expect(hinweisZiel({ code: "raeumzeit_fehlt", gleis: "agl1" })).toMatchObject({ art: ZIEL_ART.GLEIS, feld: "raeumzeitS" });
    // sans voie nommée, la même donnée se corrige dans le formulaire du plan
    expect(hinweisZiel({ code: "km_fehlt" })).toMatchObject({ art: ZIEL_ART.PLAN, reiter: ANGABEN_REITER });
  });
  it("un choix du module : son écran", () => {
    expect(hinweisZiel({ code: "system_ohne_grenzen_geprueft" })).toMatchObject({ art: ZIEL_ART.REITER, reiter: "system", knopf: "Warnsystem wählen" });
    expect(hinweisZiel({ code: "einschaltung_waehlen" })).toMatchObject({ reiter: "regeln", knopf: "Rechenregel einstellen" });
    expect(hinweisZiel({ code: "vorgabe_beachten" })).toMatchObject({ reiter: "blatt", knopf: "Blatt öffnen" });
    expect(hinweisZiel({ code: "fa_element_fehlt" })).toMatchObject({ reiter: "fa" });
    expect(hinweisZiel({ code: "lf_bremsweg_fehlt" })).toMatchObject({ reiter: "lf" });
    expect(hinweisZiel({ code: "handschalter_150m_abgewaehlt" })).toMatchObject({ reiter: "regeln" });
  });
  it("une donnée lue du Sicherungsplan : le formulaire du plan", () => {
    expect(hinweisZiel({ code: "laenge_wandernd_fehlt" })).toMatchObject({ art: ZIEL_ART.PLAN, reiter: ANGABEN_REITER, knopf: "Im Sicherungsplan ergänzen" });
    expect(hinweisZiel({ code: "sicherheitsfrist_fehlt" })).toMatchObject({ art: ZIEL_ART.PLAN });
  });
  it("un écran qui n'existe pas pour ce dossier : le formulaire du plan", () => {
    expect(hinweisZiel({ code: "fa_element_fehlt" }, (r) => r !== "fa")).toMatchObject({ art: ZIEL_ART.PLAN, reiter: ANGABEN_REITER });
  });
  it("« zur Kenntnis » : un bouton seulement là où il y a un choix à faire", () => {
    expect(infoMitZiel({ code: "system_ohne_grenzen_geprueft" })).toBe(true);
    expect(infoMitZiel({ code: "warngeber_hausregel_anders" })).toBe(true);
    expect(infoMitZiel({ code: "weg_gleisquerung_frist_20" })).toBe(false);
    expect(hinweisZiel(null)).toBe(null);
  });
});

describe("② aucun Hinweis sans cible", () => {
  it("chaque code connu a une cible et un libellé de bouton", () => {
    for (const code of Object.keys(HINWEIS_TEXT)) {
      const z = hinweisZiel({ code, gleis: "ngl1" });
      expect(z, code).toBeTruthy();
      expect(typeof z.knopf === "string" && z.knopf.length > 3, code).toBe(true);
      expect(typeof z.reiter === "string" && z.reiter.length > 0, code).toBe(true);
    }
  });
  it("l'écran du formulaire est dans « Alle Funktionen », avec sa phrase", () => {
    expect(FUNKTIONEN.flatMap((g) => g.segs)).toContain(ANGABEN_REITER);
    expect(FUNKTION_SATZ[ANGABEN_REITER]).toMatch(/berichtigen oder ergänzen/);
  });
});

describe("③ le formulaire du plan, sur un dossier existant", () => {
  const wandernd = (m) => { const f = formularAusModell(m); return modellAusFormular(feldSetzen(feldSetzen(f, "abschnitte1.0.art", "wandernd"), "abschnitte1.0.laengeM", "")); };
  it("la longueur manquante se saisit, le Hinweis disparaît, le dossier garde son id et son fil", () => {
    const d = dossierVon(wandernd(schulfall()));
    const codes = (x) => hinweiseVon(x, { haus: {} }).map((h) => h.code);
    expect(codes(d)).toContain("laenge_wandernd_fehlt");
    const neu = modellAusFormular(feldSetzen(formularAusModell(d.modell), "abschnitte1.0.laengeM", "60"));
    const r = modellErsetzen(d, { modell: neu, akteur: WER, zeit: "2026-11-17T09:00:00.000Z" });
    expect(r.fehler).toBeUndefined();
    expect(r.dossier.id).toBe(d.id);
    expect(codes(r.dossier)).not.toContain("laenge_wandernd_fehlt");
    expect(r.dossier.spur.some((s) => s.art === "modell_ersetzt" || s.was === "modell_ersetzt" || JSON.stringify(s).includes("modell_ersetzt"))).toBe(true);
  });
  it("un autre numéro de plan est refusé : on corrige un plan, on ne le remplace pas par un autre", () => {
    const d = dossierVon(schulfall());
    const anderer = modellAusFormular(feldSetzen(formularAusModell(d.modell), "kopf.nummer", "NW1-26-09999"));
    expect(modellErsetzen(d, { modell: anderer, akteur: WER, zeit: ZEIT }).fehler).toBeTruthy();
  });
  it("le formulaire dit qu'il corrige, et son bouton aussi", () => {
    const html = renderToStaticMarkup(createElement(ManuellErfassung, { start: schulfall(), bearbeiten: true, onFertig: () => {}, onAbbruch: () => {} }));
    expect(html).toContain("ANGABEN DES SICHERUNGSPLANS BEARBEITEN");
    expect(html).toContain("Änderungen übernehmen");
    expect(html).toContain('data-anker="projektierung-manuell-bearbeiten"');
    const neu = renderToStaticMarkup(createElement(ManuellErfassung, { start: null, onFertig: () => {} }));
    expect(neu).toContain("SICHERUNGSPLAN VON HAND ERFASSEN");
    expect(neu).not.toContain("projektierung-manuell-bearbeiten");
  });
});

describe("④ les deux listes de Hinweise portent le bouton", () => {
  const d = dossierVon(schulfall());
  const zielVon = (h) => hinweisZiel(h);
  it("« Prüfen und freigeben » : un bouton par Hinweis ouvert, la phrase qui l'explique, et l'accès à toutes les données du plan", () => {
    const html = renderToStaticMarkup(createElement(DossierAblauf, { dossier: d, akteur: WER, haus: {}, onDossier: () => {}, zielVon, onHinweisZiel: () => {}, onAngaben: () => {} }));
    expect(html).toContain('data-anker="projektierung-dossier-hinweise-wie"');
    expect(html).toMatch(/data-anker="projektierung-dossier-hinweis-ziel-[a-z_]+-\d+"/);
    expect(html).toContain('data-anker="projektierung-dossier-angaben"');
    expect(html).toContain("Alle Angaben des Sicherungsplans bearbeiten");
    // sans les gestes (lecture seule d'un autre écran) : la liste d'avant, sans bouton
    const ohne = renderToStaticMarkup(createElement(DossierAblauf, { dossier: d, akteur: WER, haus: {}, onDossier: () => {} }));
    expect(ohne).not.toContain("projektierung-dossier-hinweis-ziel-");
    expect(ohne).not.toContain("projektierung-dossier-angaben");
  });
  it("la page du résultat : le bouton dit ce qui s'ouvre", () => {
    const html = renderToStaticMarkup(createElement(HinweiseKlaeren, { dossier: d, akteur: WER, haus: {}, onDossier: () => {}, onZiel: () => {}, zielVon, onHinweisZiel: () => {} }));
    expect(html).toMatch(/data-anker="projektierung-hinweis-korrigieren-0" data-ziel="[a-z]+"/);
    expect(Object.values(ZIEL_KNOPF).some((k) => html.includes(k))).toBe(true);
  });
});

describe("la clé projektierung:hinweis_bearbeiten", () => {
  afterEach(() => _readFromFuerBank(null));
  it("éteinte par défaut ; le module seul ne l'allume pas", () => {
    expect(hinweisBearbeitenAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an" });
    expect(hinweisBearbeitenAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an", "projektierung:hinweis_bearbeiten": "an" });
    expect(hinweisBearbeitenAn()).toBe(true);
  });
  it("éteinte : l'écran du dossier ne reçoit ni cible ni geste, il ne montre ni bouton par Hinweis ni « Angaben … bearbeiten »", () => {
    const quelle = fs.readFileSync(new URL("../components/ProjektierungBereich.jsx", import.meta.url), "utf8");
    expect(quelle).toContain("onAngaben={bearbeitenAn ? () => setReiter(ANGABEN_REITER) : undefined}");
    expect(quelle).toContain("angaben: Boolean(dossier) && Boolean(plan) && hinweisBearbeitenAn()");
    expect(quelle).toContain("aktiv === ANGABEN_REITER && dossier && bearbeitenAn && <ManuellErfassung");
    expect((quelle.match(/onHinweisZiel=\{bearbeitenAn \? hinweisOeffnen : undefined\}/g) || []).length).toBe(2);
  });
});
