// ============================================================
//  M10 (04.12) LOT T10 « Apprendre complet » (clé zwilling:lernen_komplett_1204, AUS). Mini-rendu sans DOM ; l'extrait prod du 28.11
//  (ids, noms, titres, fonctions) + DONNÉES INVENTÉES (mesure, délais, Einstufung).
//   ① la clé : seul « an » allume, en plus de la clé du lot L ; hors Leitung rien
//   ② le juge : liste FERMÉE des cibles (même Abteilung + décision du 30.11, jamais Lohn / Geld) ; la liste « plan » COMPLÈTE du
//      serveur ; Einstufung « frei » exigée (Ablauf ET étape) ; illisible → nicht gelesen ; Ablauf paie jamais touché
//   ③ goulot → UN réglage (Frist / porteur / Vertretung de la fonction), brouillons seulement ; zu wenig / ohne Funktion dits
//   ④ délais : TOUTES les étapes à ≥ 5 cas (plus de plafond à 5), affichées par pages de 5
//   ⑤ rendu AN : sections, pagination, Einstufung lue UNE fois (lecture seule), « nicht gelesen », clic → brouillon / nicht verfügbar
//   ⑥ Entlastung sous AN : le même juge ; Einstufung illisible → aucun candidat, « nicht gelesen »
//   ⑦ temps de calcul sur l'extrait (borné)
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import LernKarte from "../components/LernKarte.jsx";
import EntlastungKarte from "../components/EntlastungKarte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { entwurfAbonnieren, entwurfAktuell, _bancEntwurfZuruecksetzen } from "../zwillingEntwurf.js";
import { LERNEN_SCHALTER, fristVorschlaege, eskalationZeile, LERN_TEXT } from "../zwillingLernen.js";
import { entlastungSzenario } from "../entlastung.js";
import { LERNEN_KOMPLETT_SCHALTER, komplettSchalterAn, lernenKomplettAn, lernenKomplettSichtbar, zielFunktionen, LOHN_GELD_FUNKTIONEN,
  FUNKTION_ABTEILUNG, wortUrteil, wortliste, normText, lohnwort, ablaufPaie, einstufungIndex, traegerUrteil, engpassVorschlaege,
  fristenKomplett, eskalationKomplett, wandernKomplett, lernSichtKomplett, entlastungKomplett, engpassZeile, ketteFrei, KOMPLETT_TEXT } from "../zwillingLernenKomplett.js";
import { KARTE_NETZ } from "./_netz-cockpit-daten.js";
import { PM, PF, PMESS, PLAUFEND, messungAlle } from "./_lernen-komplett-daten.js";

const FREI = (...xs) => xs.flatMap(([a, ...nr]) => [{ art: "ablauf", element: a, version: 1, kategorie: "frei" },
  ...nr.map((n) => ({ art: "schritt", element: `${a}#${n}`, version: 1, kategorie: "frei" }))]);
/** L'Einstufung de la prod (20261202000480) sur l'extrait : « frei » = problem_baustelle (1, 2) et prozess_verbesserung (1, 2). */
const EINSTUFUNG = Object.freeze({ an: true, anzahl_offen: 1, anzahl_frei: 6, klassen: { frei: 6 },
  offen: [...FREI(["problem_baustelle", 1, 2], ["prozess_verbesserung", 1, 2]), { art: "schritt", element: "neu_ablauf#1", version: 0, kategorie: null }] });
const KARTE_AN = { ...KARTE_NETZ, [LERNEN_SCHALTER]: "an", [LERNEN_KOMPLETT_SCHALTER]: "an" };
const modell = (id) => PM.find((m) => m.id === id);
const schritt = (id, nr) => modell(id).schritte.find((s) => s.nr === nr);
const urteil = (id, nr, nach, einstufung = EINSTUFUNG) => traegerUrteil({ modell: modell(id), schritt: schritt(id, nr), nach, funktionen: PF, einstufung });

beforeEach(() => { zuruecksetzen(); _bancEntwurfZuruecksetzen(); });
afterEach(() => { abbauen(); _bancEntwurfZuruecksetzen(); schalterLeserSetzen(null); });

describe("① la clé zwilling:lernen_komplett_1204", () => {
  it("seul « an » allume ; absente, « aus », « AN », true, « an␠ », lecteur en erreur : AUS ; il faut aussi la clé du lot L", () => {
    expect(LERNEN_KOMPLETT_SCHALTER).toBe("zwilling:lernen_komplett_1204");
    for (const [w, soll] of [[undefined, false], ["aus", false], ["AN", false], [true, false], ["an ", false], ["an", true]]) {
      schalterLeserSetzen(() => (w === undefined ? { ...KARTE_NETZ, [LERNEN_SCHALTER]: "an" } : { ...KARTE_NETZ, [LERNEN_SCHALTER]: "an", [LERNEN_KOMPLETT_SCHALTER]: w }));
      expect(komplettSchalterAn(), String(w)).toBe(soll);
      expect(lernenKomplettAn(), String(w)).toBe(soll);
    }
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [LERNEN_KOMPLETT_SCHALTER]: "an" }));   // sans la clé du lot L
    expect(lernenKomplettAn()).toBe(false);
    schalterLeserSetzen(() => KARTE_AN);
    expect(lernenKomplettSichtbar({ drole: "chefin" })).toBe(true);
    for (const d of ["einsatzleiter", "ma", "qm", undefined]) expect(lernenKomplettSichtbar({ drole: d }), String(d)).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(komplettSchalterAn()).toBe(false);
  });
});

describe("② le juge du client, aligné sur le serveur", () => {
  it("cibles : liste FERMÉE (même Abteilung + Einsatzleitung → Fuhrpark), jamais une fonction de paie ou d'argent, jamais soi-même", () => {
    expect(zielFunktionen("einsatzleitung")).toEqual(["fuhrpark_uebergabe", "sicherung"]);
    expect(zielFunktionen("sicherung")).toEqual(["einsatzleitung"]);
    expect(zielFunktionen("lager_fuhrpark")).toEqual(["material_logistik"]);
    expect(zielFunktionen("verwaltung")).toEqual([]);   // steuer, bilanz_eingang : argent
    expect(zielFunktionen("personal_lohn")).toEqual([]);
    expect(zielFunktionen("inconnue")).toEqual([]);
    for (const f of Object.keys(FUNKTION_ABTEILUNG)) {
      for (const z of zielFunktionen(f)) { expect(LOHN_GELD_FUNKTIONEN).not.toContain(z); expect(z).not.toBe(f); }
    }
  });
  it("la liste « plan » COMPLÈTE du serveur (einteil, schicht, disposition, vertretung, einsatztabelle, …) — hier, le client n'en voyait que 6", () => {
    for (const t of ["Fahrgemeinschaften einteilen", "Schicht tauschen", "Nachtschicht melden", "Disposition prüfen", "Vertretung regeln",
      "Einsatztabelle aktualisieren", "Dienstplan senden", "Umplanen", "KW 49 senden", "Plan ändern", "Kalenderwoche prüfen", "Personalplan", "Planänderung melden"]) {
      expect(wortUrteil(t), t).toBe("plan");
    }
    for (const t of ["Wochenplan senden", "Plansperre setzen"]) expect(wortUrteil(t), t).toBe("plan");
  });
  it("les mots : paie, argent, client, personne, signature, irréversible ; doute → « zweifel » ; neutres → null", () => {
    const soll = { "Lohnabzüge prüfen": "paie", "L0hn prüfen": "paie", "Geh-alt melden": "paie", "Urlaub eintragen": "paie", "Stundenzettel prüfen": "paie",
      "Mitarbeiter-Abrechnung": "paie", "Nachtzuschlag": "paie", "Монтаж": "paie", "Zahlung erfassen": "geld", "Tankbeleg prüfen": "geld", "Rechnung schreiben": "kunde",
      "LN nachreichen": "kunde", "Austritt melden": "person", "Unterschrift einholen": "signatur", "Vertrag ablegen": "signatur", "Storno buchen": "irreversibel",
      "Geh@lt melden": "zweifel", "R€chnung ablegen": "zweifel", "✓ Ablage": "zweifel", "Material sichten": null, "Problemmeldung des Mitarbeiters aufnehmen und klären": null,
      "Baustelle koordinieren: vor Ort klären und Sicherung anpassen": null, "E-Mail senden": null, "Ablage A/B": null };
    for (const [t, k] of Object.entries(soll)) expect(wortUrteil(t), t).toBe(k);
    expect(normText("  LÖHNE prüfen ")).toBe("loehne pruefen");
    expect(wortliste("hu-au termin")).toBe(null);   // « HU-AU » n'est pas une AU (règle du serveur)
    expect(wortliste("au eingegangen")).toBe("paie");
    expect(lohnwort("Abrechnung der Mitarbeiter")).toBe(true);
    expect(lohnwort("Material bestellen")).toBe(false);
  });
  it("Ablauf paie (jamais touché) : un mot de paie n'importe où, la fonction Lohn, le catalogue", () => {
    for (const id of ["urlaub_antrag", "abwesenheit_ersatz", "strafzettel", "tank_beleg_fehlt", "unterkunft_problem"]) expect(ablaufPaie(modell(id), PF), id).toBe(true);
    for (const id of ["problem_baustelle", "prozess_verbesserung", "nichtkonformitaet"]) expect(ablaufPaie(modell(id), PF), id).toBe(false);
    expect(ablaufPaie(null, PF)).toBe(true);
  });
  it("Einstufung : « frei » exigé pour l'Ablauf ET l'étape ; illisible → nicht gelesen ; sinon les refus dits", () => {
    expect(einstufungIndex(null)).toBeNull();
    expect(einstufungIndex({ fehler: "x", code: "42501" })).toBeNull();
    expect(einstufungIndex({ an: true })).toBeNull();
    expect([...einstufungIndex(EINSTUFUNG).frei].sort()).toEqual(["ablauf:problem_baustelle", "ablauf:prozess_verbesserung", "schritt:problem_baustelle#1",
      "schritt:problem_baustelle#2", "schritt:prozess_verbesserung#1", "schritt:prozess_verbesserung#2"]);
    expect(urteil("problem_baustelle", 1, "sicherung")).toEqual({ ok: true });
    expect(urteil("problem_baustelle", 2, "einsatzleitung")).toEqual({ ok: true });
    expect(urteil("problem_baustelle", 1, "sicherung", null)).toEqual({ ok: false, grund: "einstufung_nicht_gelesen" });
    expect(urteil("problem_baustelle", 1, "sicherung", { fehler: "x" })).toEqual({ ok: false, grund: "einstufung_nicht_gelesen" });
    expect(urteil("problem_baustelle", 3, "sicherung").grund).toBe("nicht_frei");      // person
    expect(urteil("baustellenende", 1, "fuhrpark_uebergabe").grund).toBe("nicht_frei");   // hier : proposé (Einsatztabelle)
    expect(urteil("problem_baustelle", 1, "einsatzleitung").grund).toBe("gleich");
    expect(urteil("problem_baustelle", 1, "fantasie").grund).toBe("ziel_unbekannt");
    expect(urteil("problem_baustelle", 1, "personal_lohn").grund).toBe("paie");
    expect(urteil("prozess_verbesserung", 2, "qm").grund).toBe("lohn_geld_funktion");   // depuis la Buchhaltung
    // même « frei » au classement, un mot protège (le serveur rejuge les mots, quelle que soit l'Einstufung)
    const e = { ...EINSTUFUNG, offen: [...EINSTUFUNG.offen, ...FREI(["fahrgemeinschaft_ausfall", 1], ["urlaub_antrag", 2])] };
    expect(urteil("fahrgemeinschaft_ausfall", 1, "fuhrpark_uebergabe", e).grund).toBe("wort");   // « einteilen » : plan
    expect(urteil("urlaub_antrag", 2, "sicherung", e).grund).toBe("paie");
    const archiv = PF.map((f) => (f.id === "sicherung" ? { ...f, archiviert_am: "2026-12-01" } : f));
    expect(traegerUrteil({ modell: modell("problem_baustelle"), schritt: schritt("problem_baustelle", 1), nach: "sicherung", funktionen: archiv, einstufung: EINSTUFUNG }).grund).toBe("ziel_unbekannt");
  });
});

describe("③ goulot → UN réglage (brouillon seulement)", () => {
  it("médiane > délai : Frist allongée (jamais raccourcie), une par goulot", () => {
    const r = engpassVorschlaege({ messung: messungAlle({ plus: 2 }), modelle: PM, funktionen: PF, einstufung: EINSTUFUNG });
    expect(r.liste.map((z) => [z.funktionId, z.art])).toEqual([["einsatzleitung", "frist"], ["qm", "frist"], ["verwaltung", "frist"]]);
    for (const z of r.liste) { expect(z.neu).toBe(z.alt + 2); expect(z.entwurf).toMatchObject({ art: "frist", quelle: "lernen", wert: z.neu, alt: z.alt }); }
  });
  it("délai réaliste : un autre porteur que le juge accepte (EL → Sicherung, problem_baustelle · 1), sinon la Vertretung de la fonction (étape « frei » seulement)", () => {
    const r = engpassVorschlaege({ messung: messungAlle(), modelle: PM, funktionen: PF, einstufung: EINSTUFUNG });
    expect(r.liste.map((z) => [z.funktionId, z.art, z.art ? undefined : z.grund])).toEqual([["einsatzleitung", "traeger", undefined], ["qm", "vertretung", undefined],
      ["verwaltung", null, "geschuetzt"]]);   // aucune étape de la Verwaltung n'est « frei » : ni porteur, ni Vertretung
    expect(r.liste[0].entwurf).toMatchObject({ art: "traeger", ablaufId: "problem_baustelle", nr: 1, wert: "sicherung", alt: "einsatzleitung" });
    expect(r.liste[1]).toMatchObject({ ablaufId: "prozess_verbesserung", nr: 1 });
    expect(r.liste[2].entwurf).toBeNull();
    for (const z of r.liste.slice(1, 2)) {
      expect(z.entwurf).toMatchObject({ art: "eskalation", wert: ["erinnerung", "vertretung"] });
      expect(z.lohnGeld).toBe(false);
      expect(ablaufPaie(modell(z.ablaufId), PF)).toBe(false);
      expect(engpassZeile(z)).toContain(`an die Vertretung der Funktion ${z.funktionName}`);
    }
    // Einstufung illisible : ni porteur ni Vertretung, et c'est DIT (jamais « en ordre ») ; la Frist reste possible
    const ohne = engpassVorschlaege({ messung: messungAlle(), modelle: PM, funktionen: PF, einstufung: null });
    expect(ohne.einstufungGelesen).toBe(false);
    expect(ohne.liste.map((z) => [z.art, z.grund])).toEqual([[null, "einstufung_nicht_gelesen"], [null, "einstufung_nicht_gelesen"], [null, "einstufung_nicht_gelesen"]]);
    expect(engpassZeile(ohne.liste[0])).toContain("Einstufung nicht gelesen");
    expect(engpassVorschlaege({ messung: messungAlle({ plus: 2 }), modelle: PM, funktionen: PF, einstufung: null }).liste.map((z) => z.art)).toEqual(["frist", "frist", "frist"]);
  });
  it("Lohn / Geld seuls : aucun réglage (« geschützt ») ; trop peu mesuré : « zu wenig » ; sans fonction : dit ; mesure illisible : null", () => {
    const m = messungAlle({ engpaesse: ["personal_lohn", "tank_ln"] });
    const r = engpassVorschlaege({ messung: m, modelle: PM, funktionen: PF, einstufung: EINSTUFUNG });
    expect(r.liste.map((z) => [z.funktionId, z.art, z.grund])).toEqual([["personal_lohn", null, "zu_wenig"], ["tank_ln", null, "geschuetzt"]]);
    const wenig = { ...messungAlle(), schritte: messungAlle().schritte.map((x) => ({ ...x, n: 4 })) };
    expect(engpassVorschlaege({ messung: wenig, modelle: PM, funktionen: PF, einstufung: EINSTUFUNG }).liste.every((z) => z.grund === "zu_wenig")).toBe(true);
    const ohneF = { ...messungAlle(), engpaesse: [{ funktion_id: null, ueberfaellig: 3, median_wt: 2 }, { funktion_id: "qm", ueberfaellig: 0, median_wt: 0 }] };
    expect(engpassVorschlaege({ messung: ohneF, modelle: PM, funktionen: PF, einstufung: EINSTUFUNG }).liste.map((z) => z.grund)).toEqual(["ohne_funktion"]);
    expect(engpassZeile(engpassVorschlaege({ messung: ohneF, modelle: PM, funktionen: PF, einstufung: EINSTUFUNG }).liste[0])).toContain("ohne Funktion");
    expect(engpassVorschlaege({ messung: null, modelle: PM, funktionen: PF, einstufung: EINSTUFUNG })).toBeNull();
    expect(engpassVorschlaege({ messung: { ...messungAlle(), engpaesse: "x" }, modelle: PM, funktionen: PF, einstufung: EINSTUFUNG }).gelesen).toBe(false);
  });
});

describe("④ délais « peu à peu » et toutes les fonctions", () => {
  it("toutes les étapes à ≥ 5 cas (plus de plafond à 5), jamais un Ablauf paie ; l'escalade aussi", () => {
    const alle = fristVorschlaege({ messung: messungAlle({ plus: 1 }), modelle: PM, funktionen: PF, max: 1000 }).liste;
    const r = fristenKomplett({ messung: messungAlle({ plus: 1 }), modelle: PM, funktionen: PF });
    expect(r.liste.length).toBeGreaterThan(5);
    expect(r.liste.map((z) => z.ablaufId + z.nr)).toEqual(alle.filter((z) => !ablaufPaie(modell(z.ablaufId), PF)).map((z) => z.ablaufId + z.nr));
    expect(alle.length - r.liste.length).toBeGreaterThan(0);   // des Abläufe paie retirés
    const e = eskalationKomplett({ messung: messungAlle(), modelle: PM, funktionen: PF });
    for (const z of e.liste) expect(ablaufPaie(modell(z.ablaufId), PF), z.ablaufId).toBe(false);
  });
  it("escalade : au-delà de l'Erinnerung SEULEMENT sur une étape « frei » (Ablauf et étape) hors Lohn / Geld ; sinon Erinnerung, dit, brouillon refait", () => {
    const e = eskalationKomplett({ messung: messungAlle(), modelle: PM, funktionen: PF, einstufung: EINSTUFUNG });
    expect(e.einstufungGelesen).toBe(true);
    const voll = e.liste.filter((z) => z.paliers.length > 1);
    expect(voll.map((z) => `${z.ablaufId}#${z.nr}`)).toEqual(["problem_baustelle#1", "prozess_verbesserung#1"]);
    for (const z of e.liste) {
      if (z.paliers.length > 1) { expect(z.gekappt).toBeUndefined(); continue; }
      expect(z.paliers).toEqual(["erinnerung"]);
      expect(z.entwurf).toMatchObject({ art: "eskalation", ablaufId: z.ablaufId, nr: z.nr, wert: ["erinnerung"], quelle: "lernen" });
      expect(eskalationZeile(z)).not.toContain("Vertretung");
    }
    expect(e.liste.filter((z) => z.gekappt).length).toBeGreaterThan(0);
    // Einstufung illisible : jamais au-delà de l'Erinnerung
    const n = eskalationKomplett({ messung: messungAlle(), modelle: PM, funktionen: PF, einstufung: null });
    expect(n.einstufungGelesen).toBe(false);
    expect(n.liste.length).toBe(e.liste.length);
    expect(n.liste.every((z) => z.paliers.length === 1 && z.entwurf.wert.length === 1)).toBe(true);
    // la Buchhaltung « frei » (prozess_verbesserung · 2) reste Geld : Erinnerung seulement
    const pv2 = e.liste.find((z) => z.ablaufId === "prozess_verbesserung" && z.nr === 2);
    if (pv2) expect(pv2.paliers).toEqual(["erinnerung"]);
    expect(ketteFrei({ modell: modell("prozess_verbesserung"), schritt: schritt("prozess_verbesserung", 2), funktionen: PF, einstufung: EINSTUFUNG })).toBe(false);
    expect(ketteFrei({ modell: modell("problem_baustelle"), schritt: schritt("problem_baustelle", 1), funktionen: PF, einstufung: EINSTUFUNG })).toBe(true);
    expect(ketteFrei({ modell: modell("problem_baustelle"), schritt: schritt("problem_baustelle", 1), funktionen: PF, einstufung: null })).toBe(false);
  });
  it("wandern : toute fonction surchargée, cible non Engpass, juge ; Einstufung illisible → aucune ligne, dit", () => {
    const w = wandernKomplett({ messung: messungAlle({ engpaesse: ["einsatzleitung", "qm"] }), modelle: PM, funktionen: PF, einstufung: EINSTUFUNG });
    expect(w.liste.map((z) => `${z.ablaufId}#${z.nr}:${z.von}→${z.nach}:${z.grund}`)).toEqual(["problem_baustelle#1:einsatzleitung→sicherung:nachbar"]);
    // une AUTRE fonction que l'EL : la Sicherung surchargée rend une étape à l'EL (non Engpass)
    const s = wandernKomplett({ messung: messungAlle({ engpaesse: ["sicherung"] }), modelle: PM, funktionen: PF, einstufung: EINSTUFUNG });
    expect(s.liste.map((z) => `${z.ablaufId}#${z.nr}:${z.von}→${z.nach}:${z.grund}`)).toEqual(["problem_baustelle#2:sicherung→einsatzleitung:nachbar"]);
    const nicht = wandernKomplett({ messung: messungAlle(), modelle: PM, funktionen: PF, einstufung: { fehler: "x" } });
    expect(nicht).toEqual({ gelesen: true, einstufungGelesen: false, liste: [] });
    expect(wandernKomplett({ messung: null, modelle: PM, funktionen: PF, einstufung: EINSTUFUNG }).gelesen).toBe(false);
  });
});

const KARTE = (r) => r.finde((k) => k.props && k.props["data-cockpit"] === "lernen");
const knopf = (r, sel, i = 0) => r.finde((k) => k.tag === "button" && sel(k.props))[i];
const text = (n) => (n.text !== undefined ? n.text : (n.kinder || []).map(text).join(""));
const zeilen = (r, art) => r.finde((k) => k.tag === "li" && k.props["data-lern-zeile"] === art);

describe("⑤ rendu sous AN (Leitung)", () => {
  const karte = async (props = {}, k = KARTE_AN) => {
    schalterLeserSetzen(() => k);
    const el = createElement(LernKarte, { ich: { drole: "chefin" }, messung: messungAlle({ plus: 1 }), modelle: PM, funktionen: PF, ...props });
    zeichnen(el); await ruhe(); await ruhe();
    return { el, r: zeichnen(el) };
  };
  it("Einstufung lue UNE fois (lecture seule) ; sections Engpass, Fristen (paginée), Escalade ; aucun id technique", async () => {
    const lesen = vi.fn(async () => EINSTUFUNG);
    // des noms LISIBLES (l'extrait de test nomme « Funktion <id> ») : l'écran ne doit montrer que des noms, jamais un id
    const lesbar = PF.map((f, i) => ({ ...f, name: `Stelle ${String.fromCharCode(65 + (i % 26))}${i >= 26 ? 2 : ""}` }));
    const { r } = await karte({ einstufungRepo: { lesen }, funktionen: lesbar });
    expect(lesen).toHaveBeenCalledTimes(1);
    expect(KARTE(r).length).toBe(1);
    expect(r.finde((k) => k.props["data-lern-komplett"] !== undefined).length).toBe(1);
    expect(zeilen(r, "engpass").length).toBe(3);
    expect(zeilen(r, "frist").length).toBe(5);
    const t = text(KARTE(r)[0]);
    expect(t).toContain(KOMPLETT_TEXT.engpass_titel);
    expect(t).toContain("5 von ");
    expect(t).toContain(KOMPLETT_TEXT.lohn);
    expect(t).not.toMatch(/einsatzleitung|personal_lohn|problem_baustelle|_|undefined|null|NaN/);
    expect(t).toContain(KOMPLETT_TEXT.gekappt);   // l'escalade au-delà de l'Erinnerung seulement sur l'étape « frei »
  });
  it("pagination : « Weitere anzeigen » ajoute 5 lignes jusqu'au bout ; cible ≥ 44 px", async () => {
    const { el, r: r0 } = await karte({ einstufungStart: EINSTUFUNG });
    const alle = fristenKomplett({ messung: messungAlle({ plus: 1 }), modelle: PM, funktionen: PF }).liste.length;
    let r = r0; let n = 5;
    while (n < alle) {
      const b = knopf(r, (p) => p["data-lern-mehr"] === "frist");
      expect(b.props.style.minHeight).toBe("44px");
      b.props.onClick(); r = zeichnen(el); n = Math.min(alle, n + 5);
      expect(zeilen(r, "frist").length).toBe(n);
    }
    expect(knopf(r, (p) => p["data-lern-mehr"] === "frist")).toBeUndefined();
  });
  it("lecture en cours : « wird gelesen », ni Engpass ni wandern ; illisible : « nicht gelesen », aucune ligne wandern", async () => {
    const { r } = await karte({ einstufungRepo: { lesen: () => new Promise(() => {}) } });
    expect(r.finde((k) => k.props["data-lern-einstufung"] === "liest").length).toBe(1);
    expect(zeilen(r, "engpass").length).toBe(0);
    expect(zeilen(r, "wandern").length).toBe(0);
    zuruecksetzen();
    for (const lesen of [async () => ({ fehler: "Keine Berechtigung", code: "42501" }), async () => { throw new Error("netz"); }, async () => null]) {
      zuruecksetzen();
      const b = await karte({ einstufungRepo: { lesen } });
      expect(b.r.finde((k) => k.props["data-lern-einstufung"] === "nicht_gelesen").length).toBe(1);
      expect(zeilen(b.r, "wandern").length).toBe(0);
      expect(zeilen(b.r, "engpass").length).toBe(3);   // Frist / Vertretung restent possibles
    }
  });
  it("clic : le lot R reçoit LE brouillon ; sans écouteur : « nicht verfügbar », rien gardé", async () => {
    const { el, r: r0 } = await karte({ einstufungStart: EINSTUFUNG, messung: messungAlle() });
    const gehoert = vi.fn(); const weg = entwurfAbonnieren(gehoert);
    knopf(r0, (p) => p["data-lern-geste"] === "engpass").props.onClick(); let r = zeichnen(el);
    expect(gehoert).toHaveBeenCalledTimes(1);
    expect(entwurfAktuell()).toMatchObject({ art: "traeger", ablaufId: "problem_baustelle", nr: 1, wert: "sicherung", quelle: "lernen" });
    expect(r.finde((k) => k.props["data-lern-meldung"] === "geoeffnet").length).toBe(1);
    knopf(r, (p) => p["data-lern-geste"] === "engpass", 1).props.onClick(); r = zeichnen(el);
    expect(entwurfAktuell()).toMatchObject({ art: "eskalation", wert: ["erinnerung", "vertretung"] });
    weg(); _bancEntwurfZuruecksetzen();
    knopf(r, (p) => p["data-lern-geste"] === "engpass").props.onClick(); r = zeichnen(el);
    expect(r.finde((k) => k.props["data-lern-meldung"] === "nicht_verfuegbar").length).toBe(1);
    expect(entwurfAktuell()).toBeNull();
  });
  it("mesure illisible : « nicht gelesen », aucun bouton ; AUS : la carte d'hier (aucune lecture)", async () => {
    const a = await karte({ messung: null, einstufungStart: EINSTUFUNG });
    expect(a.r.finde((k) => k.props["data-lern-nicht-gelesen"] !== undefined).length).toBe(1);
    expect(a.r.finde((k) => k.tag === "button").length).toBe(0);
    zuruecksetzen();
    const lesen = vi.fn(async () => EINSTUFUNG);
    const b = await karte({ einstufungRepo: { lesen } }, { ...KARTE_NETZ, [LERNEN_SCHALTER]: "an" });
    expect(lesen).not.toHaveBeenCalled();
    expect(b.r.finde((k) => k.props["data-lern-komplett"] !== undefined).length).toBe(0);
    expect(KARTE(b.r).length).toBe(1);
    expect(text(KARTE(b.r)[0])).toContain(LERN_TEXT.lohn);
  });
});

describe("⑥ l'Entlastung sous AN : le même juge", () => {
  it("pur : seuls les candidats « frei » restent ; illisible → aucun, dit", () => {
    const sz = entlastungSzenario({ modelle: PM, funktionen: PF, laufend: PLAUFEND, messung: PMESS });
    expect(sz.kandidaten.length).toBeGreaterThan(5);
    const an = entlastungKomplett(sz, { modelle: PM, funktionen: PF, einstufung: EINSTUFUNG });
    expect(an.kandidaten.map((k) => `${k.key}→${k.nach}`)).toEqual(["problem_baustelle#1→sicherung"]);
    expect(an.nichtFrei).toBe(sz.kandidaten.length - 1);
    expect(an.satz).toMatch(/^1 Schritt der Einsatzleitung darf nach der Einstufung wandern\. \d+ bleiben, wo sie sind/);
    const nicht = entlastungKomplett(sz, { modelle: PM, funktionen: PF, einstufung: null });
    expect(nicht.kandidaten).toEqual([]);
    expect(nicht.einstufungGelesen).toBe(false);
    expect(nicht.satz).toContain(KOMPLETT_TEXT.einstufung_nicht_gelesen.split(" —")[0]);
    expect(sz.kandidaten.length).toBeGreaterThan(an.kandidaten.length);   // l'original n'est pas touché
  });
  it("rendu : au clic, l'Einstufung lue (une fois) ; AUS : jamais lue", async () => {
    const lesen = vi.fn(async () => EINSTUFUNG);
    schalterLeserSetzen(() => ({ ...KARTE_AN, "zwilling:qv2_entlastung_1203": "an" }));
    const el = createElement(EntlastungKarte, { modelle: PM, funktionen: PF, laufend: PLAUFEND, messung: PMESS, einstufungRepo: { lesen } });
    let r = zeichnen(el);
    expect(lesen).not.toHaveBeenCalled();
    knopf(r, (p) => p["data-entlastung-geste"] === "rechnen").props.onClick(); await ruhe(); await ruhe(); r = zeichnen(el);
    expect(lesen).toHaveBeenCalledTimes(1);
    expect(r.finde((k) => k.tag === "li" && k.props["data-entlastung-zeile"] !== undefined).length).toBe(1);
    zuruecksetzen();
    schalterLeserSetzen(() => ({ ...KARTE_AN, "zwilling:qv2_entlastung_1203": "an" }));
    const el2 = createElement(EntlastungKarte, { modelle: PM, funktionen: PF, laufend: PLAUFEND, messung: PMESS, einstufungRepo: { lesen: async () => ({ fehler: "x", code: "55000" }) } });
    r = zeichnen(el2);
    knopf(r, (p) => p["data-entlastung-geste"] === "rechnen").props.onClick(); await ruhe(); await ruhe(); r = zeichnen(el2);
    expect(r.finde((k) => k.props["data-entlastung-nicht-gelesen"] === "einstufung").length).toBe(1);
    expect(r.finde((k) => k.tag === "li" && k.props["data-entlastung-zeile"] !== undefined).length).toBe(0);
    zuruecksetzen();
    const lesen3 = vi.fn(async () => EINSTUFUNG);
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, "zwilling:qv2_entlastung_1203": "an" }));
    const el3 = createElement(EntlastungKarte, { modelle: PM, funktionen: PF, laufend: PLAUFEND, messung: PMESS, einstufungRepo: { lesen: lesen3 } });
    r = zeichnen(el3);
    knopf(r, (p) => p["data-entlastung-geste"] === "rechnen").props.onClick(); await ruhe(); await ruhe(); r = zeichnen(el3);
    expect(lesen3).not.toHaveBeenCalled();
    expect(r.finde((k) => k.tag === "li" && k.props["data-entlastung-zeile"] !== undefined).length).toBeGreaterThan(5);
  });
});

describe("⑦ temps de calcul sur l'extrait prod (48 Abläufe)", () => {
  it("lernSichtKomplett < 50 ms (le plus lent de 5 passages, après un passage à froid)", () => {
    lernSichtKomplett({ messung: messungAlle(), modelle: PM, funktionen: PF, einstufung: EINSTUFUNG });
    let max = 0;
    for (const m of [messungAlle(), messungAlle({ plus: 2 }), PMESS, messungAlle({ engpaesse: ["sicherung", "qm"] }), messungAlle()]) {
      const t0 = performance.now();
      const s = lernSichtKomplett({ messung: m, modelle: PM, funktionen: PF, einstufung: EINSTUFUNG });
      max = Math.max(max, performance.now() - t0);
      expect(s).not.toBeNull();
    }
    console.log("T10-ZEIT lernSichtKomplett max ms", Math.round(max * 10) / 10);
    expect(max).toBeLessThan(50);
  });
});
