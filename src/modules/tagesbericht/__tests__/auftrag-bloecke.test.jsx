// ============================================================
//  TAGESBERICHT · G1 — LES DEUX ÉCRANS EN COMPORTEMENT (moteur miniHooks, sans navigateur).
//  ① le bloc « Aufträge » (personne) : rien sans Auftrag ; titre, fonction, Frist, état ; « Vertretung » sans raison ;
//     « Übernehmen » aujourd'hui seulement → auftragQuittieren(id) ; refus · Schon übernommen (PT409 → KONFLIKT_CODE) → le message, pas de « Erneut » ;
//     second temps manqué → « Erneut versuchen » ; un refus de lecture → le message ; texte brut.
//  ② l'onglet de la leitung : refus nommés du formulaire AVANT tout envoi (titre, fonction, Abteilung, Frist) ;
//     envoi → auftragSenden avec l'id frappé à l'ouverture ; refus du serveur → son message ; « Abteilung speichern » ;
//     la tuile par fonction, jamais de personne ; « Heute bei » sans raison d'absence.
//  auftragDienst, hooks.js et JosanWahl sont des doubles. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { KONFLIKT_CODE } from "../repository.js";

const D = vi.hoisted(() => ({ laden: null, quittieren: null, senden: null, abteilung: null, stamm: null }));
vi.mock("../auftragDienst.js", () => ({
  auftraegeLaden: (...a) => D.laden(...a),
  auftragQuittieren: (...a) => D.quittieren(...a),
  auftragSenden: (...a) => D.senden(...a),
  abteilungSetzen: (...a) => D.abteilung(...a),
}));
vi.mock("../hooks.js", () => ({ useStamm: () => ({ stamm: D.stamm }) }));
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: function JosanWahl(p) { return ce("div", { "data-wahl": p.name, value: p.value, onWahl: (v) => p.onChange({ target: { value: v } }) }, p.children); } };
});

import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";

// HEUTE = le jour de Berlin du test (26.11.2026 : la date fixe « 2026-11-25 » était passée, et la Frist par défaut
// du formulaire — HEUTE + 1, 12:00 — tombait dans le passé : « Frist liegt in der Vergangenheit »). Rien d'autre ne change.
const HEUTE = berlinTag(new Date());
const GESTERN = berlinTagPlus(HEUTE, -1);
const BALD = new Date(Date.now() + 48 * 3600_000).toISOString();
const ALT = new Date(Date.now() - 2 * 3600_000).toISOString();
const IN_ZEHN = (() => { const d = new Date(Date.now() + 10 * 86_400_000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })();
const A1 = { id: "tba-test-00000001", funktion_id: "tank", funktion: "Tank", rolle: "kraftstoff", frist: BALD, als: "haupt", ohne_quittung: false, empfang: null, titel: "Belege prüfen", zustand: "offen" };
const A2 = { ...A1, id: "tba-test-00000002", als: "vertretung", ohne_quittung: true, titel: "<b>Kasse</b>", zustand: "ohne_quittung" };
const A3 = { ...A1, id: "tba-test-00000003", empfang: { art: "haupt", datum: HEUTE, am: ALT, von_mir: true }, titel: "Gemacht", zustand: "uebernommen" };

describe("G1 · les écrans", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: AuftraegeBlock } = await import("../components/AuftraegeBlock.jsx");
  const { default: AuftraegeLeitung } = await import("../components/AuftraegeLeitung.jsx");
  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const knopf = (b, t) => finden(b, "type", "button").find((n) => text(n) === t);
  const karte = (b, id) => finden(b, "data-auftrag", id)[0];

  beforeEach(() => {
    zuruecksetzen();
    D.laden = vi.fn(async () => ({ datum: HEUTE, quittung_stunden: 4, auftraege: [A1, A2, A3] }));
    D.quittieren = vi.fn(async ({ id }) => ({ auftrag: { id }, todo: { id, status: "in_arbeit" } }));
    D.senden = vi.fn(async ({ id }) => ({ auftrag: { id }, todo: { id } }));
    D.abteilung = vi.fn(async ({ funktion, rolle }) => ({ funktion_id: funktion, rolle }));
    D.stamm = {
      funktionen: [{ id: "tank", name: "Tank", archiviert: false }, { id: "alt", name: "Alt", archiviert: true }, { id: "ln", name: "LN", archiviert: false }],
      zuordnungen: [{ profil_id: "p-h", funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false }],
    };
  });

  describe("① le bloc « Aufträge »", () => {
    it("rien sans Auftrag (le jour d'hier, à l'octet près)", async () => {
      D.laden = vi.fn(async () => ({ datum: HEUTE, quittung_stunden: 4, auftraege: [] }));
      const b = await rendern(<AuftraegeBlock datum={HEUTE} heute={HEUTE} />, R);
      expect(b).toBeNull();
      expect(D.laden).toHaveBeenCalledWith({ datum: HEUTE });
    });
    it("titre, fonction, Frist, état ; « Vertretung » sans raison ; le titre est du texte brut", async () => {
      const b = await rendern(<AuftraegeBlock datum={HEUTE} heute={HEUTE} />, R);
      expect(text(karte(b, A1.id))).toContain("Belege prüfen");
      expect(text(karte(b, A1.id))).toContain("Tank");
      expect(text(karte(b, A1.id))).not.toContain("Vertretung");
      expect(text(karte(b, A2.id))).toContain("Tank · Vertretung");
      expect(text(karte(b, A2.id))).toContain("Ohne Quittung");
      expect(text(karte(b, A2.id))).not.toMatch(/krank|urlaub|abwesend/i);
      expect(karte(b, A2.id).props.className).toBe("tb-auftrag-karte tb-auftrag-karte--vertretung");
      expect(text(karte(b, A2.id))).toContain("<b>Kasse</b>");   // un texte, jamais du HTML interprété
      expect(text(karte(b, A3.id))).toContain("Von dir übernommen");
      expect(knopf(karte(b, A3.id), "Übernehmen"), "déjà pris : pas de bouton").toBeUndefined();
    });
    it("« Übernehmen » → auftragQuittieren(id), puis relecture et le message", async () => {
      const e = <AuftraegeBlock datum={HEUTE} heute={HEUTE} />;
      let b = await rendern(e, R);
      knopf(karte(b, A1.id), "Übernehmen").props.onClick(); await ruhe();
      expect(D.quittieren).toHaveBeenCalledWith({ id: A1.id });
      b = await rendern(e, R);
      expect(text(finden(b, "role", "status")[0])).toBe("Übernommen — die Aufgabe steht in Meine Aufgaben.");
      expect(D.laden.mock.calls.length).toBeGreaterThanOrEqual(2);
    });
    it("refus · un autre jour que aujourd'hui : aucun « Übernehmen »", async () => {
      const b = await rendern(<AuftraegeBlock datum={GESTERN} heute={HEUTE} />, R);
      expect(finden(b, "type", "button").filter((n) => text(n) === "Übernehmen")).toEqual([]);
    });
    it("refus · « Schon übernommen » (PT409 au serveur, KONFLIKT_CODE au client) → le message, aucun « Erneut versuchen »", async () => {
      D.quittieren = vi.fn(async () => ({ fehler: "Schon übernommen", code: KONFLIKT_CODE, schritt: "server" }));
      const e = <AuftraegeBlock datum={HEUTE} heute={HEUTE} />;
      let b = await rendern(e, R);
      knopf(karte(b, A2.id), "Übernehmen").props.onClick(); await ruhe();
      b = await rendern(e, R);
      expect(text(finden(b, "role", "alert")[0])).toBe("Schon übernommen");
      expect(knopf(b, "Erneut versuchen")).toBeUndefined();
    });
    it("second temps manqué (le todo) → « Erneut versuchen » rejoue le même geste", async () => {
      D.quittieren = vi.fn(async () => ({ fehler: "Aufgabe nicht aktualisiert — bitte erneut versuchen.", code: null, schritt: "aufgabe" }));
      const e = <AuftraegeBlock datum={HEUTE} heute={HEUTE} />;
      let b = await rendern(e, R);
      knopf(karte(b, A1.id), "Übernehmen").props.onClick(); await ruhe();
      b = await rendern(e, R);
      knopf(b, "Erneut versuchen").props.onClick(); await ruhe();
      expect(D.quittieren).toHaveBeenCalledTimes(2);
      expect(D.quittieren.mock.calls.every((c) => c[0].id === A1.id)).toBe(true);
    });
    it("refus · lecture refusée → le message du serveur", async () => {
      D.laden = vi.fn(async () => ({ fehler: "Aufträge sind ausgeschaltet", code: "42501" }));
      const b = await rendern(<AuftraegeBlock datum={HEUTE} heute={HEUTE} />, R);
      expect(text(b)).toBe("Aufträge sind ausgeschaltet");
    });
  });

  describe("② l'onglet de la leitung", () => {
    const LISTE = [{ ...A1, rolle: "kraftstoff" }, { ...A2, empfang: { art: "vertretung", grund: "ohne_quittung", datum: HEUTE, am: ALT, profil_id: "p-x" }, zustand: "uebernommen" }];
    beforeEach(() => {
      D.laden = vi.fn(async () => ({ datum: HEUTE, quittung_stunden: 4, auftraege: LISTE, abteilungen: [{ funktion_id: "tank", rolle: "kraftstoff" }] }));
    });
    const wahl = (b, n) => finden(b, "data-wahl", n)[0];
    const feld = (b, n) => finden(b, "name", n)[0];

    it("les fonctions archivées ne se proposent pas ; « Heute bei » dit le rôle, jamais une raison", async () => {
      const e = <AuftraegeLeitung heute={HEUTE} />;
      let b = await rendern(e, R);
      const opt = finden(wahl(b, "funktion"), "value").filter((n) => n.type === "option").map((n) => n.props.value);
      expect(opt).toEqual(["", "tank", "ln"]);
      wahl(b, "funktion").props.onWahl("tank");
      b = await rendern(e, R);
      expect(text(b)).toContain("Heute: der Titular");
      wahl(b, "funktion").props.onWahl("ln");
      b = await rendern(e, R);
      expect(text(b)).toContain("Heute nicht besetzt");
    });
    it.each([
      ["sans fonction ni titre", {}, "Titel ist Pflicht"],
      ["sans fonction", { titel: "Kasse" }, "Funktion wählen"],
      ["fonction sans Abteilung", { titel: "Kasse", funktion: "ln" }, "Funktion ohne Abteilung — bitte zuerst eine Abteilung zuordnen"],
      ["Frist passée", { titel: "Kasse", funktion: "tank", tag: "2020-01-01" }, "Frist liegt in der Vergangenheit"],
      ["sans jour de Frist", { titel: "Kasse", funktion: "tank", tag: "" }, "Frist fehlt — ein Auftrag braucht eine Frist"],
    ])("refus · %s → « %s », rien n'est envoyé", async (_n, x, msg) => {
      const e = <AuftraegeLeitung heute={HEUTE} />;
      let b = await rendern(e, R);
      if (x.funktion) { wahl(b, "funktion").props.onWahl(x.funktion); b = await rendern(e, R); }
      if (x.titel) { feld(b, "titel").props.onChange({ target: { value: x.titel } }); b = await rendern(e, R); }
      if (x.tag !== undefined) { feld(b, "frist-tag").props.onChange({ target: { value: x.tag } }); b = await rendern(e, R); }
      knopf(b, "Auftrag senden").props.onClick(); await ruhe();
      b = await rendern(e, R);
      expect(text(finden(b, "role", "alert")[0])).toBe(msg);
      expect(D.senden).not.toHaveBeenCalled();
    });
    it("envoi → auftragSenden avec l'id frappé à l'ouverture (rejeu = le même id), la Frist, la fonction ; puis un id neuf", async () => {
      const e = <AuftraegeLeitung heute={HEUTE} />;
      let b = await rendern(e, R);
      wahl(b, "funktion").props.onWahl("tank"); b = await rendern(e, R);
      feld(b, "titel").props.onChange({ target: { value: "Kasse zählen" } }); b = await rendern(e, R);
      feld(b, "frist-tag").props.onChange({ target: { value: IN_ZEHN } }); b = await rendern(e, R);
      wahl(b, "frist-zeit").props.onWahl("14:30"); b = await rendern(e, R);
      knopf(b, "Auftrag senden").props.onClick(); await ruhe();
      expect(D.senden).toHaveBeenCalledTimes(1);
      const arg = D.senden.mock.calls[0][0];
      expect(arg).toMatchObject({ titel: "Kasse zählen", funktion: "tank", funktionName: "Tank", frist: new Date(`${IN_ZEHN}T14:30:00`).toISOString() });
      expect(arg.id).toMatch(/^tba-[a-z0-9-]{8,60}$/);
      b = await rendern(e, R);
      expect(text(finden(b, "role", "status")[0])).toBe("Auftrag gesendet.");
      expect(feld(b, "titel").props.value).toBe("");
      feld(b, "titel").props.onChange({ target: { value: "Zweiter" } }); b = await rendern(e, R);
      knopf(b, "Auftrag senden").props.onClick(); await ruhe();
      expect(D.senden.mock.calls[1][0].id, "un id neuf après un envoi réussi").not.toBe(arg.id);
    });
    it("refus · le serveur refuse (e18_01) → son message ; le todo manqué → « Erneut versuchen » avec le MÊME id", async () => {
      D.senden = vi.fn(async () => ({ fehler: "Aufträge erst, wenn die Aufgaben-Garde (e18_01) scharf ist", code: "42501", schritt: "server" }));
      const e = <AuftraegeLeitung heute={HEUTE} />;
      let b = await rendern(e, R);
      wahl(b, "funktion").props.onWahl("tank"); b = await rendern(e, R);
      feld(b, "titel").props.onChange({ target: { value: "Kasse" } }); b = await rendern(e, R);
      knopf(b, "Auftrag senden").props.onClick(); await ruhe();
      b = await rendern(e, R);
      expect(text(finden(b, "role", "alert")[0])).toBe("Aufträge erst, wenn die Aufgaben-Garde (e18_01) scharf ist");
      expect(knopf(b, "Erneut versuchen")).toBeUndefined();
      D.senden = vi.fn(async () => ({ fehler: "Aufgabe nicht angelegt — bitte erneut versuchen.", code: null, schritt: "aufgabe" }));
      knopf(b, "Auftrag senden").props.onClick(); await ruhe();
      b = await rendern(e, R);
      knopf(b, "Erneut versuchen").props.onClick(); await ruhe();
      expect(D.senden.mock.calls[0][0].id).toBe(D.senden.mock.calls[1][0].id);
    });
    const BITTE = "Bitte zuerst die Abteilung speichern.";
    const bisLn = async (e) => {
      let b = await rendern(e, R);
      wahl(b, "funktion").props.onWahl("ln"); b = await rendern(e, R);
      wahl(b, "abteilung").props.onWahl("verwaltung"); b = await rendern(e, R);
      feld(b, "titel").props.onChange({ target: { value: "Kasse" } }); return rendern(e, R);
    };
    it("v7 · Abteilung choisie sans l'enregistrer → l'envoi ne part pas, il demande « Abteilung speichern » (jamais « Funktion ohne Abteilung »)", async () => {
      const e = <AuftraegeLeitung heute={HEUTE} />;
      let b = await bisLn(e);
      const senden = knopf(b, "Auftrag senden");
      expect(senden.props.disabled).toBe(true);
      expect(senden.props.title).toBe(BITTE);
      expect(text(finden(b, "className", "tb-hinweis")[0])).toBe(BITTE);
      senden.props.onClick(); await ruhe();
      b = await rendern(e, R);
      expect(D.abteilung).not.toHaveBeenCalled();
      expect(D.senden).not.toHaveBeenCalled();
      expect(text(finden(b, "role", "alert")[0])).toBe(BITTE);
      expect(text(b)).not.toContain("Funktion ohne Abteilung");
    });
    it("refus · « Abteilung speichern » refusé au serveur → le choix reste, pas de relecture, pas de « Funktion ohne Abteilung »", async () => {
      D.abteilung = vi.fn(async () => ({ fehler: "Abteilung ungültig" }));
      const e = <AuftraegeLeitung heute={HEUTE} />;
      let b = await bisLn(e);
      const lesungen = D.laden.mock.calls.length;
      knopf(b, "Abteilung speichern").props.onClick(); await ruhe();
      b = await rendern(e, R);
      expect(D.abteilung).toHaveBeenCalledTimes(1);
      expect(text(finden(b, "role", "alert")[0])).toBe("Abteilung ungültig");
      expect(wahl(b, "abteilung").props.value).toBe("verwaltung");
      expect(D.laden.mock.calls.length).toBe(lesungen);
      knopf(b, "Auftrag senden").props.onClick(); await ruhe();
      b = await rendern(e, R);
      expect(text(b)).not.toContain("Funktion ohne Abteilung");
      expect(text(finden(b, "role", "alert")[0])).toBe(BITTE);
      expect(D.senden).not.toHaveBeenCalled();
    });
    it("« Abteilung speichern » réussi → relecture tout de suite ; puis l'envoi part sans toucher l'Abteilung", async () => {
      const abt = [{ funktion_id: "tank", rolle: "kraftstoff" }];
      D.laden = vi.fn(async () => ({ datum: HEUTE, quittung_stunden: 4, auftraege: LISTE, abteilungen: abt.map((x) => ({ ...x })) }));
      D.abteilung = vi.fn(async ({ funktion, rolle }) => { abt.push({ funktion_id: funktion, rolle }); return { funktion_id: funktion, rolle }; });
      const e = <AuftraegeLeitung heute={HEUTE} />;
      let b = await bisLn(e);
      const lesungen = D.laden.mock.calls.length;
      knopf(b, "Abteilung speichern").props.onClick(); await ruhe();
      b = await rendern(e, R); await ruhe(); b = await rendern(e, R);
      expect(D.abteilung).toHaveBeenCalledWith({ funktion: "ln", rolle: "verwaltung" });
      expect(D.laden.mock.calls.length).toBeGreaterThan(lesungen);
      expect(wahl(b, "abteilung").props.value).toBe("verwaltung");
      expect(knopf(b, "Abteilung speichern")).toBeUndefined();
      expect(knopf(b, "Auftrag senden").props.disabled).toBe(false);
      knopf(b, "Auftrag senden").props.onClick(); await ruhe();
      expect(D.senden).toHaveBeenCalledTimes(1);
      expect(D.abteilung).toHaveBeenCalledTimes(1);
    });
    it("« Abteilung speichern » désactivé pendant l'envoi (title + motif visible), un second tap ne part pas", async () => {
      let fertig;
      D.abteilung = vi.fn(() => new Promise((r) => { fertig = r; }));
      const e = <AuftraegeLeitung heute={HEUTE} />;
      let b = await bisLn(e);
      expect(knopf(b, "Abteilung speichern").props.disabled).toBe(false);
      knopf(b, "Abteilung speichern").props.onClick(); await ruhe();
      b = await rendern(e, R);
      const k = knopf(b, "Abteilung speichern");
      expect(k.props.disabled).toBe(true);
      expect(k.props.title).toBe("Wird gespeichert …");
      expect(finden(b, "className", "tb-hinweis").map(text)).toContain("Wird gespeichert …");
      k.props.onClick(); await ruhe();
      expect(D.abteilung).toHaveBeenCalledTimes(1);
      fertig({ funktion_id: "ln", rolle: "verwaltung" }); await ruhe();
      b = await rendern(e, R);
      expect(text(finden(b, "role", "status")[0])).toBe("Abteilung gespeichert.");
    });
    it("k97p NIT 1 · enregistré, relecture en vol → jamais « Bitte zuerst … » ni bouton actif ; relecture manquée → R1", async () => {
      const e = <AuftraegeLeitung heute={HEUTE} />;
      let b = await bisLn(e);
      let zurueck;
      D.laden = vi.fn(() => new Promise((r) => { zurueck = r; }));
      knopf(b, "Abteilung speichern").props.onClick(); await ruhe();
      b = await rendern(e, R); await ruhe(); b = await rendern(e, R);
      expect(D.laden).toHaveBeenCalledTimes(1);
      expect(text(finden(b, "role", "status")[0])).toBe("Abteilung gespeichert.");
      expect(text(b)).not.toContain(BITTE);
      const k = knopf(b, "Abteilung speichern");
      expect(k.props.disabled).toBe(true);
      expect(k.props.title).toBe("Wird gespeichert …");
      expect(finden(b, "className", "tb-hinweis").map(text)).toContain("Wird gespeichert …");
      expect(knopf(b, "Auftrag senden").props.disabled).toBe(true);
      expect(knopf(b, "Auftrag senden").props.title).toBe("Wird gespeichert …");
      k.props.onClick(); await ruhe();
      expect(D.abteilung).toHaveBeenCalledTimes(1);
      zurueck({ fehler: "Aufträge konnten nicht geladen werden.", code: null }); await ruhe();
      b = await rendern(e, R);
      expect(text(b)).not.toContain(BITTE);
      expect(text(b)).not.toContain("Funktion ohne Abteilung");
      expect(knopf(b, "Auftrag senden").props.title).toBe("Aufträge konnten nicht geladen werden.");
      expect(knopf(b, "Erneut laden")).toBeDefined();
    });
    it("« Abteilung speichern » : seulement quand le choix diffère de l'Abteilung posée", async () => {
      const e = <AuftraegeLeitung heute={HEUTE} />;
      let b = await rendern(e, R);
      wahl(b, "funktion").props.onWahl("tank"); b = await rendern(e, R);
      expect(knopf(b, "Abteilung speichern")).toBeUndefined();
      wahl(b, "abteilung").props.onWahl("verwaltung"); b = await rendern(e, R);
      knopf(b, "Abteilung speichern").props.onClick(); await ruhe();
      expect(D.abteilung).toHaveBeenCalledWith({ funktion: "tank", rolle: "verwaltung" });
    });
    it("k97p R1 · lecture refusée ({ fehler }) → Senden refuse et dit pourquoi, jamais « Funktion ohne Abteilung » ; « Erneut laden » relit", async () => {
      const NICHT = "Aufträge konnten nicht geladen werden.";
      D.laden = vi.fn(async () => ({ fehler: NICHT, code: null }));
      const e = <AuftraegeLeitung heute={HEUTE} />;
      let b = await rendern(e, R); await ruhe(); b = await rendern(e, R);
      wahl(b, "funktion").props.onWahl("tank"); b = await rendern(e, R);
      feld(b, "titel").props.onChange({ target: { value: "Kasse" } }); b = await rendern(e, R);
      expect(wahl(b, "abteilung"), "sans lecture, l'Abteilung est inconnue : aucun « — Abteilung wählen — »").toBeUndefined();
      expect(knopf(b, "Abteilung speichern")).toBeUndefined();
      const senden = knopf(b, "Auftrag senden");
      expect(senden.props.disabled).toBe(true);
      expect(senden.props.title).toBe(NICHT);
      expect(finden(b, "className", "tb-hinweis").map(text)).toContain(NICHT);
      expect(finden(b, "role", "alert").map(text).filter((t) => t === NICHT), "une seule alerte").toHaveLength(1);
      senden.props.onClick(); await ruhe();
      b = await rendern(e, R);
      expect(text(b)).not.toContain("Funktion ohne Abteilung");
      expect(text(b)).not.toContain("Bitte zuerst die Abteilung speichern.");
      expect(D.senden).not.toHaveBeenCalled();
      const lesungen = D.laden.mock.calls.length;
      D.laden = vi.fn(async () => ({ datum: HEUTE, quittung_stunden: 4, auftraege: LISTE, abteilungen: [{ funktion_id: "tank", rolle: "kraftstoff" }] }));
      knopf(b, "Erneut laden").props.onClick(); await ruhe();
      b = await rendern(e, R); await ruhe(); b = await rendern(e, R);
      expect(D.laden).toHaveBeenCalledTimes(1);
      expect(lesungen).toBeGreaterThan(0);
      expect(knopf(b, "Erneut laden")).toBeUndefined();
      expect(wahl(b, "abteilung").props.value).toBe("kraftstoff");
      expect(text(b)).not.toContain(NICHT);
      expect(knopf(b, "Auftrag senden").props.disabled).toBe(false);
      knopf(b, "Auftrag senden").props.onClick(); await ruhe();
      expect(D.senden).toHaveBeenCalledTimes(1);
    });
    it("k97p R1 · lecture qui lève → même refus, même « Erneut laden »", async () => {
      D.laden = vi.fn(async () => { throw new Error("netz"); });
      const e = <AuftraegeLeitung heute={HEUTE} />;
      let b = await rendern(e, R); await ruhe(); b = await rendern(e, R);
      wahl(b, "funktion").props.onWahl("tank"); b = await rendern(e, R);
      expect(knopf(b, "Auftrag senden").props.disabled).toBe(true);
      expect(knopf(b, "Auftrag senden").props.title).toBe("Aufträge konnten nicht geladen werden.");
      expect(knopf(b, "Erneut laden")).toBeDefined();
    });
    it("la tuile par fonction et la liste : rôle et date de la réception, jamais un profil", async () => {
      const b = await rendern(<AuftraegeLeitung heute={HEUTE} />, R);
      const t = text(finden(b, "className", "tb-auftrag-uebersicht")[0]);
      expect(t).toContain("Tank");
      expect(t).toContain("offen 1");
      expect(t).toContain("übernommen 1");
      expect(text(b)).toContain("Übernommen von der Vertretung");
      expect(JSON.stringify(text(b))).not.toContain("p-x");
    });
  });
});
