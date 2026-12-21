// ============================================================
//  S10 · 01.10.2026 — LA RÉPONSE CONFORTABLE, ÉCRITE ET VOCALE.
//  Wortlaut 320 (« j ai demander qui peut travailler le 02 .10.2026..aucune
//  eeponse »), Wortlaut 324 (« la reponse doit etre confortables..ecrite et
//  vocale..on doit pouvoir bien lire la reponse ») et Wortlaut 325.
//
//  DEUX ÉTAGES. UNITÉ : la mise en forme pure (`lesart.js`). CHAÎNE : la
//  question exacte de Proprietaire traverse le Faktenraum, la formulation, la
//  mise en forme et le rendu serveur du composant. Un banc n'est pas un
//  navigateur : l'écran se mesure à part.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
// K-ROUGES-77 P7 (21.12) : lib/woche.js et lib/lohn.js sont de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un
// bouchon neutre depuis be5b6b196f1 / 9683a976dbf : le banc mesurait le bouchon. Les Einsätze passent maintenant par le module
// neutre lib/schichtKern.js (L9, 7c42b5186a) ; seul netMinutes est inventé (src/__tests__/_erfunden/wocheUeberSchichtKern.js).
// Aucun fichier de paie lu ; seuils et assertions inchangés.
vi.mock("../../woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheUeberSchichtKern.js")).WOCHE_KERN }));
vi.mock("../../lohn.js", async (orig) => ({ ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheUeberSchichtKern.js")).LOHN_KERN }));
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { frageStellen, FRAGE, FRAGEN, REFUS } from "../faktenraum.js";
import { formulieren } from "../formulierung.js";
import { gliedern, sprechtext, fuersOhr, berufFuer, grussFuer, vorname, BERUF, BLOCK_TITEL } from "../lesart.js";
import { DROLE_LABEL } from "../../roles.js";
import { setActiveLang } from "../../../i18n.js";
import AssistentFrage from "../../../modules/assistent/components/AssistentFrage.jsx";
import { welt, EINSATZLEITUNG, LN_MANAGEMENT, MALIK, ANTRAEGE, VERF, QUALIS } from "./s8-welt.js";

const PROPRIETAIRE = "Wer am von 02.october 2026";
const mitAntraegen = () => welt({ antraege: ANTRAEGE });

beforeEach(() => setActiveLang("de"));

describe("S10 · chaîne — la question de Proprietaire du 01.10 reçoit une réponse", () => {
  it("« Wer am von 02.october 2026 » est reconnue comme la journée du 2 octobre", () => {
    const e = frageStellen(PROPRIETAIRE, EINSATZLEITUNG, mitAntraegen());
    expect(e.erkannt).toBe(true);
    expect(e.frage).toBe(FRAGE.TAGESLAGE);
    expect(e.refus || null).toBeNull();
    expect(e.antwort.gemessen).toBe(true);
    expect(e.antwort.datum).toBe("2026-10-02");
  });
  it("le vendredi 2 octobre : personne de planifié, quatre libres, Gerda en congé approuvé et PAS libre", () => {
    const a = frageStellen(PROPRIETAIRE, EINSATZLEITUNG, mitAntraegen()).antwort;
    expect(a.geplant).toEqual([]);
    expect(a.frei).toEqual(["Adel Muster", "Stefan Beispiel", "Ion Muster", "Malik Beispiel"]);
    expect(a.abwesend.map((x) => [x.name, x.typ, x.genehmigt])).toEqual([["Gerda Beispiel", "urlaub", true]]);
  });
  it("le mercredi 30 septembre : trois planifiés, avec fonction, chantier et horaire", () => {
    const a = frageStellen("Wer arbeitet am 30.09.2026?", EINSATZLEITUNG, mitAntraegen()).antwort;
    expect(a.geplant.map((p) => p.name)).toEqual(["Adel Muster", "Malik Beispiel", "Ion Muster"]);
    expect(a.geplant[0]).toMatchObject({ funktion: "150 SA", baustelle: "Musterstadt Nord", von: "07:00", bis: "15:00" });
    expect(a.frei).toEqual(["Stefan Beispiel", "Gerda Beispiel"]);
  });
  it("trois états : sans Anträge lus, l'absence se dit non lue et personne n'est retiré des libres", () => {
    const e = frageStellen(PROPRIETAIRE, EINSATZLEITUNG, welt());
    expect(e.antwort.abwesend).toBeNull();
    expect(e.antwort.frei).toContain("Gerda Beispiel");
    const f = formulieren(e, "de");
    expect(f.saetze.some((s) => s.grenze && /Abwesenheiten wurden nicht gelesen/.test(s.text))).toBe(true);
  });
  it("une semaine non chargée ne se dit pas vide", () => {
    const e = frageStellen("Wer arbeitet am 15.12.2026?", EINSATZLEITUNG, mitAntraegen());
    expect(e.antwort.gemessen).toBe(false);
    expect(e.antwort.grund).toBe("woche_nicht_geladen");
  });
  it("le Mitarbeiter, qui n'a pas la vue du plan, reçoit le refus nommé et sa sortie", () => {
    const e = frageStellen(PROPRIETAIRE, MALIK, mitAntraegen());
    expect(e.refus).toBe(REFUS.kein_recht_plan);
    expect(e.antwort || null).toBeNull();
  });
  it("« wer kann » sans heure ni fonction REÇOIT sa réponse ; heure et fonction se proposent pour affiner", () => {
    const e = frageStellen("Wer kann am 30.09.2026", EINSATZLEITUNG, mitAntraegen());
    expect(e.praezisierung || null).toBeNull();
    expect(e.antwort.blick).toBe("kann");
    expect(e.antwort.geplant).toHaveLength(3);
    expect(e.vorschlaege.filter((v) => v.art === "uhrzeit").map((v) => v.text)).toEqual(["07:00–15:00", "22:00–06:00"]);
    expect(e.vorschlaege.some((v) => v.art === "funktion" && v.text === "SA")).toBe(true);
    const f = formulieren(e, "de");
    expect(f.art).toBe("antwort");
    expect(f.vorschlaege.length).toBe(e.vorschlaege.length);
  });
  it("les jours relatifs se lisent depuis l'heure que l'hôte donne", () => {
    const e = frageStellen("Wer arbeitet morgen?", EINSATZLEITUNG, welt({ jetzt: new Date(2026, 8, 29, 9, 0) }));
    expect(e.antwort.datum).toBe("2026-09-30");
    expect(e.antwort.geplant).toHaveLength(3);
  });
});

describe("S10 · chaîne — qui PEUT travailler, au-delà du plan (Wortlaut 327)", () => {
  // Le monde de l'écran de l'assistant : pas de contexte du Planungsassistent,
  // mais les disponibilités déclarées, les Nachweise et les Anträge.
  const schirm = (extra) => welt({ antraege: ANTRAEGE, verfuegbarkeit: VERF, qualis: QUALIS, ctxFuer: null, ...extra });
  const kann = (q, w = schirm()) => frageStellen(q, EINSATZLEITUNG, w);

  it("la question de Proprietaire dit qui peut travailler le 2 octobre, par déclaration", () => {
    const k = kann(PROPRIETAIRE).antwort.kann;
    expect(k.meldungGelesen).toBe(true);
    expect(k.personen.map((x) => [x.name, x.meldung])).toEqual([
      ["Adel Muster", "will"], ["Stefan Beispiel", "offen"], ["Ion Muster", "offen"], ["Malik Beispiel", "offen"],
    ]);
  });
  it("les fonctions viennent de la maison : confirmées par la fiche, sinon PRÉSUMÉES d'après le titre ou le plan", () => {
    const k = kann(PROPRIETAIRE).antwort.kann;
    const von = (n) => k.personen.find((x) => x.name === n);
    // Aucune fiche du monde de banc ne porte de fonction : rien n'est confirmé,
    // et le titre valable d'Adel fait de la SA une présomption, dite comme telle.
    expect(von("Adel Muster").funktionen).toEqual([]);
    expect(von("Adel Muster").vermutet.map((v) => v.code)).toContain("150 SA");
    // Un titre ÉCHU n'est pas une présomption : il se nomme échu.
    expect(von("Ion Muster").vermutet.map((v) => v.code)).not.toContain("150 SA");
    expect(von("Ion Muster").abgelaufen).toContain("150 SA");
  });
  it("une fonction CONFIRMÉE par la fiche s'affiche sans titre : un Sicherungsposten n'est pas « sans Nachweis »", () => {
    // Vu à l'écran le 01.10 : un homme planifié chaque jour en 100 SI sortait
    // « kein Nachweis », parce que la SI n'exige aucun titre.
    const w = schirm();
    w.data.stammdaten.mitarbeiter.find((m) => m.name === "Stefan Beispiel").funktionen = ["100 SI"];
    const e = kann("Wer kann am 02.10.2026 die SI machen?", w);
    const stefan = e.antwort.kann.personen.find((x) => x.name === "Stefan Beispiel");
    expect(stefan.funktionen).toEqual(["100 SI"]);
    expect(stefan.passt).toBe("ja");
    const g = gliedern(formulieren(e, "de"));
    expect(g.bloecke.find((b) => b.id === "offen").karten.find((c) => c.name === "Stefan Beispiel").pastille).toBe("100 SI");
  });
  it("personne pour la fonction demandée n'est PAS « personne de libre » : la tête dit les deux nombres", () => {
    // Vu à l'écran le 01.10 : « niemand frei » alors que cinq personnes l'étaient.
    const e = kann("Wer kann am 02.10.2026 die BE machen?");
    const g = gliedern(formulieren(e, "de"));
    expect(g.kopf.text).toBe("Am Freitag, 2. Oktober ist niemand mit der Funktion 250 BAE frei; 4 Personen sind frei, aber ohne diese Funktion.");
    expect(g.bloecke.find((b) => b.id === "ohne_nachweis").zahl).toBe(4);
  });
  it("la tête répond à « qui peut travailler », et les blocs suivent la déclaration", () => {
    const f = formulieren(kann("Wer kann am 02.10.2026 arbeiten?"), "de");
    const g = gliedern(f);
    expect(f.art).toBe("antwort");
    expect(g.kopf.text).toBe("Am Freitag, 2. Oktober können 4 Personen arbeiten; verfügbar gemeldet: 1.");
    expect(g.bloecke.map((b) => [b.id, b.zahl])).toEqual([["verfuegbar", 1], ["offen", 3], ["abwesend", 1]]);
    expect(g.bloecke[0].karten[0].name).toBe("Adel Muster");
    expect(g.hinweise.some((s) => /Ruhezeit und Pflichtdokumente prüft der Wochenplan/.test(s.text))).toBe(true);
  });
  it("avec une fonction, qui n'a pas le Nachweis valable sort dans son propre bloc", () => {
    const e = kann("Wer kann am 02.10.2026 die SA machen?");
    const g = gliedern(formulieren(e, "de"));
    expect(e.antwort.kann.funktion).toBeTruthy();
    const ohne = g.bloecke.find((b) => b.id === "ohne_nachweis");
    expect(ohne.karten.map((k) => k.name)).toEqual(["Ion Muster"]);
    expect(g.kopf.text).toMatch(/können 3 Personen arbeiten/);
  });
  it("la question complète, sans contexte du Planungsassistent, reçoit la même réponse et ne classe personne", () => {
    const e = kann("Wer kann am 2. Oktober von 22 bis 6 Uhr in Musterstadt die SA machen?");
    expect(e.antwort.blick).toBe("kann");
    expect(e.antwort.personen).toBeUndefined();
  });
  it("trois états : des disponibilités non lues ne deviennent pas « ohne Angabe »", () => {
    const e = kann(PROPRIETAIRE, schirm({ verfuegbarkeit: null }));
    expect(e.antwort.kann.meldungGelesen).toBe(false);
    expect(e.antwort.kann.personen.every((x) => x.meldung === "ungelesen")).toBe(true);
    const f = formulieren(e, "de");
    expect(f.saetze.some((s) => s.grenze && /Verfügbarkeiten wurden nicht gelesen/.test(s.text))).toBe(true);
    expect(gliedern(f).bloecke.some((b) => b.id === "offen" || b.id === "verfuegbar")).toBe(false);
  });
  it("trois états : des Nachweise non lus ne deviennent pas « kein Nachweis »", () => {
    const e = kann(PROPRIETAIRE, schirm({ qualis: null }));
    expect(e.antwort.kann.qualisGelesen).toBe(false);
    const f = formulieren(e, "de");
    expect(f.saetze.some((s) => s.grenze && /Nachweise wurden nicht gelesen/.test(s.text))).toBe(true);
    expect(f.saetze.some((s) => /kein Nachweis hinterlegt/.test(s.text))).toBe(false);
  });
  it("« wer arbeitet » garde la journée planifiée : la tête ne parle pas de « können »", () => {
    const g = gliedern(formulieren(kann("Wer arbeitet am 30.09.2026?"), "de"));
    expect(g.kopf.text).toMatch(/sind 3 Personen eingeplant/);
  });
});

describe("S10 · unité — l'anatomie d'une réponse (Wortlaut 324)", () => {
  const f = () => formulieren(frageStellen("Wer arbeitet am 30.09.2026?", EINSATZLEITUNG, mitAntraegen()), "de");

  it("une phrase de tête, une seule, qui répond à la question", () => {
    const g = gliedern(f());
    expect(g.kopf.text).toMatch(/^Am Mittwoch, 30\. September sind 3 Personen eingeplant und 2 frei\.$/);
    expect(g.kopf.grenze).toBe(false);
  });
  it("les faits en blocs titrés avec leur compteur ; les personnes en cartes", () => {
    const g = gliedern(f());
    expect(g.bloecke.map((b) => [b.id, b.titel, b.zahl])).toEqual([
      ["eingeplant", BLOCK_TITEL.eingeplant, 3], ["frei", BLOCK_TITEL.frei, 2], ["abwesend", BLOCK_TITEL.abwesend, 0],
    ]);
    expect(g.bloecke[0].karten[0]).toEqual({ name: "Adel Muster", pastille: "150 SA", zeile: "Musterstadt Nord · 07:00 – 15:00" });
    expect(g.bloecke[1].liste).toEqual(["Stefan Beispiel", "Gerda Beispiel"]);
  });
  it("les réserves vivent à part, jamais parmi les faits", () => {
    const g = gliedern(f());
    expect(g.hinweise.map((s) => s.text)).toEqual([expect.stringMatching(/^Frei heißt hier nur/)]);
    for (const b of g.bloecke) for (const s of b.saetze) expect(s.grenze).toBe(false);
  });
  it("les sources se rangent SOUS leur bloc et quittent le corps des phrases", () => {
    const g = gliedern(f());
    expect(g.bloecke[0].quellen).toEqual(["Wochenplan"]);
    expect(g.bloecke[1].quellen).toEqual(["Mitarbeiterliste"]);
    for (const s of f().saetze) expect(s.text).not.toMatch(/Wochenplan|Mitarbeiterliste/);
  });
  it("une précision : la question se pose à part, sans tête inventée", () => {
    const g = gliedern(formulieren(frageStellen("Bereite den LN der KW 40 vor", LN_MANAGEMENT, welt()), "de"));
    expect(g.rueckfrage.text).toBe("Welche Baustelle oder welcher Kunde?");
    expect(g.kopf).toBeNull();
  });
  it("un refus garde sa phrase et sa sortie ; rien à dire ne fabrique pas de tête", () => {
    const g = gliedern(formulieren(frageStellen("Wie wird das Wetter?", EINSATZLEITUNG, welt()), "de"));
    expect(g.kopf.text).toBe("Diese Frage kenne ich nicht.");
    expect(g.hinweise[0].text).toMatch(/neun Fragen/);
    expect(gliedern(null).kopf).toBeNull();
    expect(gliedern({ art: "refus", saetze: [] }).kopf).toBeNull();
  });
  it("le texte entier reste dans `saetze` : qui ne lit que le texte lit toute la réponse", () => {
    const t = f().saetze.map((s) => s.text).join(" ");
    for (const n of ["Adel Muster", "Malik Beispiel", "Ion Muster", "Stefan Beispiel", "Gerda Beispiel"]) expect(t).toContain(n);
  });
});

describe("S10 · unité — la voix parle, elle ne lit pas l'écran (Wortlaut 324)", () => {
  const f = () => formulieren(frageStellen("Wer arbeitet am 30.09.2026?", EINSATZLEITUNG, mitAntraegen()), "de");

  it("les heures se disent, les sigles deviennent le nom de la fonction", () => {
    expect(fuersOhr("150 SA, 07:00 – 15:00", "de")).toBe("Sakra, 7 Uhr bis 15 Uhr");
    expect(fuersOhr("22:30", "de")).toBe("22 Uhr 30");
    expect(fuersOhr("07:00 – 15:00", "fr")).toBe("7 heures à 15 heures");
    expect(fuersOhr("300 SAS", "de")).toBe("Schaltantragsteller");   // 14.10.2026, Proprietaire
  });
  it("le texte parlé porte la tête et les faits, ni source, ni heure en chiffres, ni sigle brut", () => {
    const t = sprechtext(f(), "de");
    expect(t).toMatch(/^Am Mittwoch, 30\. September sind 3 Personen eingeplant und 2 frei\./);
    expect(t).toContain("Eingeplant: Adel Muster, Sakra, Musterstadt Nord");
    expect(t).toContain("7 Uhr bis 15 Uhr");
    expect(t).not.toMatch(/\d\d:\d\d/);
    expect(t).not.toMatch(/150 SA|200 ARB/);
    expect(t).not.toMatch(/Quelle|Wochenplan|Mitarbeiterliste/);
  });
  it("une longue liste se résume à l'oral ; l'écran garde le détail", () => {
    const saetze = [
      { text: "Kopf.", kopf: true, grenze: false },
      { text: "x", grenze: false, block: "frei", liste: ["A", "B", "C", "D", "E", "F", "G", "H", "I"] },
    ];
    const t = sprechtext({ art: "antwort", saetze }, "de");
    expect(t).toBe("Kopf. Frei: A; B; C; D; E; F, und 3 weitere.");
    expect(gliedern({ art: "antwort", saetze }).bloecke[0].liste).toHaveLength(9);
  });
  it("une seule réserve à l'oral, la première, et elle ferme le texte parlé", () => {
    const t = sprechtext(f(), "de");
    expect((t.match(/Frei heißt hier nur/g) || []).length).toBe(1);
    expect(t.endsWith(gliedern(f()).hinweise[0].text)).toBe(true);
  });
});

describe("S10 · unité — le poste de l'assistant auprès de chaque profil (concept v4 §6)", () => {
  it("chaque profil de la maison a son métier d'assistant, et le Mitarbeiter le sien", () => {
    for (const d of Object.keys(DROLE_LABEL)) expect(BERUF[d], d).toBeTruthy();
    expect(berufFuer(null)).toBe(BERUF[""]);
    expect(berufFuer("einsatzleiter")).toBe("Dein Assistent für die Disposition");
    expect(new Set(Object.values(BERUF)).size).toBe(Object.keys(BERUF).length);
  });
  it("la salutation suit l'heure de l'appareil, et le prénom est le premier mot du nom", () => {
    expect(grussFuer(new Date(2026, 9, 1, 8, 0))).toBe("Guten Morgen");
    expect(grussFuer(new Date(2026, 9, 1, 14, 0))).toBe("Guten Tag");
    expect(grussFuer(new Date(2026, 9, 1, 19, 0))).toBe("Guten Abend");
    expect(vorname("Erika Muster")).toBe("Erika");
    expect(vorname("")).toBe("");
  });
});

describe("S10 · rendu serveur (pas un navigateur) — l'écran de l'assistant", () => {
  it("en grand : la salutation, le métier, les trois onglets, les exemples du profil seulement", () => {
    const html = renderToStaticMarkup(createElement(AssistentFrage, {
      gross: true, kontext: EINSATZLEITUNG, welt: mitAntraegen, speicher: null, jetzt: new Date(2026, 9, 1, 8, 0) }));
    expect(html).toContain("Guten Morgen, Erika");
    expect(html).toContain("Dein Assistent für die Disposition");
    for (const a of ["assistent.buehne", "assistent.reiter", "assistent.beispiele", "assistent.eingabe", "assistent.fragen"]) {
      expect(html).toContain(`data-anker="${a}"`);
    }
    expect(html).toContain(FRAGEN[FRAGE.TAGESLAGE].beispiel);
    // La question du Mitarbeiter n'est pas proposée à l'Einsatzleitung… si
    // son droit la refuse ; sinon elle l'est. Le banc suit le droit, pas une liste.
    const erlaubt = Object.values(FRAGEN).filter((q) => !q.darf(EINSATZLEITUNG));
    for (const q of erlaubt) expect(html).toContain(q.beispiel);
  });
  it("il parle le premier : à l'ouverture, le briefing du jour est déjà là, lu à l'heure donnée", () => {
    // Mercredi 30.09.2026, 08:00 : trois personnes au plan du monde de banc.
    const html = renderToStaticMarkup(createElement(AssistentFrage, {
      gross: true, kontext: EINSATZLEITUNG, welt: mitAntraegen, speicher: null, jetzt: new Date(2026, 8, 30, 8, 0) }));
    expect(html).toContain('data-anker="assistent.briefing"');
    expect(html).toContain("Das Wichtigste für heute");
    expect(html).toContain("Am Mittwoch, 30. September sind 3 Personen eingeplant und 2 frei.");
    // Le briefing n'est pas une question de la personne : aucune bulle de question.
    expect(html).not.toContain('data-anker="assistent.frage"');
  });
  it("le briefing du Mitarbeiter est sa Schicht, jamais le plan des autres", () => {
    const html = renderToStaticMarkup(createElement(AssistentFrage, {
      gross: true, kontext: MALIK, welt: mitAntraegen, speicher: null, jetzt: new Date(2026, 8, 30, 8, 0) }));
    expect(html).toContain('data-anker="assistent.briefing"');
    expect(html).not.toContain("Personen eingeplant");
    expect(html).not.toContain("Adel Muster");
  });
  it("posé dans un écran hôte : le libellé du champ, pas d'en-tête", () => {
    const html = renderToStaticMarkup(createElement(AssistentFrage, { kontext: MALIK, welt: null, speicher: null }));
    expect(html).toContain("Frage an Josan");
    expect(html).not.toContain('data-anker="assistent.buehne"');
  });
  it("sans navigateur, ni micro ni haut-parleur ne sont offerts", () => {
    const html = renderToStaticMarkup(createElement(AssistentFrage, { gross: true, kontext: EINSATZLEITUNG, welt: null, speicher: null }));
    expect(html).not.toContain('data-anker="assistent.mikro"');
    expect(html).not.toContain('data-anker="assistent.vorlesen"');
  });
});
