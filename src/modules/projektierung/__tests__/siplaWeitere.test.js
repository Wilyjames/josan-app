// ============================================================
//  17.11.2026 · PROJEKTIERUNG · BANC DU RESTE DU FORMULAIRE (lecture élargie)
//
//  siplaWeitere.js, clé `projektierung:lesung_erweitert`. Tout est inventé :
//  la firme, les lieux, les numéros. Seuls les libellés sont ceux du
//  formulaire 132.0118V10.
//    ① Abschnitt 1 : 1.1 sans l'adresse e-mail, 1.5.1, 1.9 ;
//    ② Abschnitte 2, 3, 5 : cases, textes, annexes ;
//    ③ une case douteuse ne tranche pas ;
//    ④ dans le modèle : seulement en lecture élargie, avec sa page ;
//    ⑤ le rapport de lecture et la phrase du Hinweis.
// ============================================================
import { describe, it, expect } from "vitest";
import { abschnitt1Weitere, formularWeitere, zweiKaesten } from "../siplaWeitere.js";
import { siplaModell } from "../siplaModell.js";
import { lesebericht, wertText } from "../lesebericht.js";
import { LESUNG_TEXT } from "../hinweisTextLesung.js";
import { schulfall, z } from "./siplaFixture.js";

const s = (seite, ...zeilen) => zeilen.map((x) => ({ ...(typeof x === "string" ? z(x) : x), seite }));
const teile = (...stuecke) => ({ y: 0, text: stuecke.join("  |  "), teile: stuecke.map((text, i) => ({ x0: 40 + i * 120, x1: 40 + i * 120 + text.length * 5, text })) });

const A1 = s(1,
  "1.1 Ausführendes Unternehmen (Firma, Anschrift, E-Mail Adresse):",
  "Banc GmbH, Teststraße 1, 00000 Musterstadt",
  "planung@banc.example",
  "1.2 Art der Arbeiten",
  "Gleismessung (Banc)",
  "1.5.1 Allgemeine Angaben",
  "Gleichzeitig an der Arbeitsstelle anwesende Beschäftigte: 4",
  "Feldseite  |  [m]*  |  (Lage)  |  Feldseite  |  [m]*",
  teile("Gleis 101", "1,50", "Gleis 102", "Feldseite", "2,25"),
  "* Hinweise: Die Angabe in m berücksichtigt den Abstand ab Achse Arbeitsgleis in Richtung Nachbargleis",
  "Arbeitsgleis) ausdehnen:",
  "[ ] Ja  |  [X] Nein",
  "1.9 Weitere an den Arbeiten beteiligte Unternehmen (Hinweis für die BzS)",
  "[X] zutreffend  |  [ ] nicht zutreffend",
  "Zur Ausführung der vertraglich vereinbarten Leistung werden von mir folgende weitere Unternehmen eingesetzt:",
);
const FORMULAR = [
  ...s(7,
    "2.4 Ständige Anwesenheit der Sicherungsaufsicht auf der Arbeitsstelle:",
    "Beachte DGUV Regel 101-024 Abschnitt 4.1.15",
    "[X] Ja  |  [ ] Nein",
    "2.5 Sicherungsüberwachung / Plausibilitätsprüfung",
    "2.5.1 Plausibilitätsprüfung gemäß Abschnitt 5.1 des Sicherungsplanes",
    "[X] Plausibilitätsprüfung erfolgt durch die BzS (Grundsatz)",
    "2.5.2 Sicherungsüberwachung gemäß Abschnitt 7 des Sicherungsplanes",
    "[X] wird der OE Banc Netz, Bezirk Musterstadt übertragen",
    "Sicherungsüberwachung darf gleichzeitig die Bauüberwachung wahrnehmen:  |  [ ] ja /  |  [X] nein",
    "2.6 Sicherungskoordination erfolgt durch",
    "[X] entfällt",
    "2.7 Zuständiger Fahrdienstleiter (Bf, Stw, GSM-R (Tel. Nr.)):",
    "Fdl Musterstadt, GSM-R: 0000000,",
    "2.8 Zulässige Geschwindigkeit vzul (VzG, Betriebsstellenbuch, ...)",
  ),
  ...s(9,
    "Nur bei Fristunterschreitung auszufüllen!",
    "[X] Die Arbeiten wurden nicht mindestens 20 Arbeitstage vor Baubeginn bei der BzS angezeigt und werden durchgeführt.",
  ),
  ...s(10,
    "3.3 Die Warnbereichsumschaltung erfolgt",
    "[ ] automatisch",
    "[X] halbautomatisch",
    "[ ] händisch (nicht bei schnell fahrenden Fahrzeugen, z.B. ZwB)",
    "3.4 Festlegen des Sicherheitsraums (Austrittseite):",
    "3.7 Anzahl und Standorte der Absperrposten (ggf. Skizze beifügen):",
    "2 Absperrposten, km 12,400 und km 13,000",
    "Begründung wenn einem Absperrposten zwei oder drei Beschäftigte zugeordnet wurden.",
    "3.8 Ergänzungen, Besonderheiten (z. B. Weg zur und von der Arbeitsstelle):",
  ),
  ...s(12,
    "5.3 Anlagen zum Sicherungsplan",
    "[X] Anlage 1 Wahrnehmbarkeitsprobe (Vordruck 132.0118V10 Anlage 1)",
    "[ ] Anlage 3 Einweisung der ausführenden Unternehmen in die Abschaltung der ATWS (Vordruck 132.0118V10 Anlage",
    "3)",
    "[X] Anlage 6 Anlagen zum Abschnitt 1 (Lageplanskizze)",
  ),
];

describe("① Abschnitt 1", () => {
  it("1.1 sans l'adresse e-mail, les largeurs de 1.5.1, « Arbeiten im Nachbargleis », 1.9", () => {
    const { werte, felder } = abschnitt1Weitere(A1);
    expect(werte.unternehmen).toBe("Banc GmbH, Teststraße 1, 00000 Musterstadt");
    expect(werte.arbeitsbreite151).toEqual([{ bezeichnung: "Gleis 101", m: 1.5 }, { bezeichnung: "Gleis 102", m: null }, { bezeichnung: "Feldseite", m: 2.25 }]);
    expect(werte.arbeitImNachbargleis).toBe(false);
    expect(werte.beteiligteUnternehmen).toBe(true);
    for (const feld of ["unternehmen", "arbeitsbreite151", "arbeitImNachbargleis", "beteiligteUnternehmen"]) expect(felder[feld], feld).toEqual({ seite: 1, sicherheit: "sicher" });
  });
  it("ce qui n'est pas dans le plan n'est ni lu ni marqué", () => {
    expect(abschnitt1Weitere(s(1, "1.2 Art der Arbeiten", "Gleismessung (Banc)"))).toEqual({ werte: {}, felder: {} });
    const leer = abschnitt1Weitere(s(1, "1.1 Ausführendes Unternehmen (Firma, Anschrift, E-Mail Adresse):", "1.2 Art der Arbeiten", "Arbeitsgleis) ausdehnen:", "[ ] Ja  |  [ ] Nein"));
    expect(leer.werte).toEqual({});
    expect(leer.felder).toEqual({ unternehmen: { seite: 1, sicherheit: "fehlt" }, arbeitImNachbargleis: { seite: 1, sicherheit: "fehlt" } });
  });
});

describe("② Abschnitte 2, 3 et 5", () => {
  it("les cases, les textes, les annexes cochées, chacun avec sa page", () => {
    const w = formularWeitere(FORMULAR);
    expect(w.abschnitt2).toEqual({
      sakraStaendig: true, ueberwachung: "wird der OE Banc Netz, Bezirk Musterstadt übertragen", ueberwachungAuchBau: false,
      koordination: "entfällt", fahrdienstleiter: "Fdl Musterstadt, GSM-R: 0000000", fristunterschreitung: true,
    });
    expect(w.abschnitt3).toEqual({ warnbereichsumschaltung: "halbautomatisch", absperrposten: "2 Absperrposten, km 12,400 und km 13,000" });
    expect(w.abschnitt5.anlagen).toEqual([
      { nr: 1, titel: "Wahrnehmbarkeitsprobe (Vordruck 132.0118V10 Anlage 1)", an: true },
      { nr: 3, titel: "Einweisung der ausführenden Unternehmen in die Abschaltung der ATWS (Vordruck 132.0118V10 Anlage 3)", an: false },
      { nr: 6, titel: "Anlagen zum Abschnitt 1 (Lageplanskizze)", an: true },
    ]);
    expect(w.felder["abschnitt2.fahrdienstleiter"]).toEqual({ seite: 7, sicherheit: "sicher" });
    expect(w.felder["abschnitt2.fristunterschreitung"]).toEqual({ seite: 9, sicherheit: "sicher" });
    expect(w.felder["abschnitt3.warnbereichsumschaltung"]).toEqual({ seite: 10, sicherheit: "sicher" });
    expect(w.felder["abschnitt5.anlagen"]).toEqual({ seite: 12, sicherheit: "sicher" });
    expect(w.hinweise).toEqual([{ code: "lesung_fristunterschreitung", seite: 9 }]);
  });
  it("rien de coché : la valeur manque, sans Hinweis ; un formulaire sans ces sections ne rend rien", () => {
    const w = formularWeitere(s(4,
      "Nur bei Fristunterschreitung auszufüllen!", "[ ] Die Arbeiten wurden nicht mindestens 20 Arbeitstage vor Baubeginn bei der BzS angezeigt und werden durchgeführt.",
      "3.3 Die Warnbereichsumschaltung erfolgt", "[ ] automatisch", "[ ] halbautomatisch", "3.4 Festlegen des Sicherheitsraums (Austrittseite):",
      "3.7 Anzahl und Standorte der Absperrposten (ggf. Skizze beifügen):", "Begründung wenn einem Absperrposten zwei oder drei Beschäftigte zugeordnet wurden.", "3.8 Ergänzungen"));
    expect(w.abschnitt2).toEqual({ fristunterschreitung: false });
    expect(w.abschnitt3).toEqual({});
    expect(w.felder["abschnitt3.warnbereichsumschaltung"].sicherheit).toBe("fehlt");
    expect(w.felder["abschnitt3.absperrposten"].sicherheit).toBe("fehlt");
    expect(w.hinweise).toEqual([]);
    expect(formularWeitere(s(1, "2.8 Zulässige Geschwindigkeit"))).toEqual({ abschnitt2: {}, abschnitt3: {}, abschnitt5: {}, felder: {}, hinweise: [] });
  });
});

describe("③ une case douteuse ne tranche pas", () => {
  it("« [?] » ou deux cases cochées : pas de valeur, sécurité « unsicher »", () => {
    expect(zweiKaesten("[X] Ja  |  [ ] Nein")).toEqual({ wert: true, unsicher: false });
    expect(zweiKaesten("[ ] Ja [X] Nein")).toEqual({ wert: false, unsicher: false });
    expect(zweiKaesten("[ ] Ja [ ] Nein")).toEqual({ wert: null, unsicher: false });
    expect(zweiKaesten("[X] Ja [X] Nein")).toEqual({ wert: null, unsicher: true });
    expect(zweiKaesten("[?] Ja [ ] Nein")).toEqual({ wert: null, unsicher: true });
    expect(zweiKaesten("[X] zutreffend [ ] nicht zutreffend", "zutreffend", "nicht zutreffend")).toEqual({ wert: true, unsicher: false });
    expect(zweiKaesten("Beachte DGUV Regel")).toBeUndefined();
    const w = formularWeitere(s(3, "2.4 Ständige Anwesenheit der Sicherungsaufsicht auf der Arbeitsstelle:", "[?] Ja  |  [ ] Nein", "2.5 Sicherungsüberwachung",
      "3.3 Die Warnbereichsumschaltung erfolgt", "[X] automatisch", "[X] händisch (nicht bei schnell fahrenden Fahrzeugen, z.B. ZwB)", "3.4 Festlegen"));
    expect(w.abschnitt2).toEqual({});
    expect(w.felder["abschnitt2.sakraStaendig"]).toEqual({ seite: 3, sicherheit: "unsicher" });
    expect(w.abschnitt3).toEqual({});
    expect(w.felder["abschnitt3.warnbereichsumschaltung"].sicherheit).toBe("unsicher");
  });
});

describe("④ dans le modèle, ⑤ dans le rapport", () => {
  /** Le cas d'école, l'Abschnitt 1 et le formulaire prolongés des sections de ce banc. */
  const seiten = () => {
    const alle = schulfall();
    // 1.1 se met à sa place, avant « 1.2 » ; le reste de l'Abschnitt 1 suit ce que le cas d'école porte déjà.
    const ohneSeite = (x) => ({ y: x.y, text: x.text, teile: x.teile });
    const roh = A1.map(ohneSeite);
    const i12 = alle[0].zeilen.findIndex((x) => /^1\.2 Art der Arbeiten/.test(x.text));
    alle[0] = { ...alle[0], zeilen: [...alle[0].zeilen.slice(0, i12), ...roh.slice(0, 3), ...alle[0].zeilen.slice(i12), ...roh.slice(5)] };
    alle[1] = { ...alle[1], zeilen: [...alle[1].zeilen, ...FORMULAR.filter((x) => x.seite !== 10).map(ohneSeite)] };
    return alle;
  };
  it("seulement en lecture élargie ; sans elle, le modèle ne gagne aucun champ", () => {
    const m = siplaModell(seiten(), { mitLesung: true, erweitert: true });
    expect(m.abschnitte1[0]).toMatchObject({ unternehmen: "Banc GmbH, Teststraße 1, 00000 Musterstadt", arbeitImNachbargleis: false, beteiligteUnternehmen: true });
    expect(m.abschnitt2).toMatchObject({ sakraStaendig: true, koordination: "entfällt", fristunterschreitung: true });
    expect(m.abschnitt5.anlagen.filter((a) => a.an).map((a) => a.nr)).toEqual([1, 6]);
    expect(m.lesung.felder["abschnitte1.0.unternehmen"]).toEqual({ seite: 1, sicherheit: "sicher" });
    expect(m.lesung.felder["abschnitt2.fahrdienstleiter"]).toEqual({ seite: 2, sicherheit: "sicher" });
    expect(m.lesung.hinweise.some((h) => h.code === "lesung_fristunterschreitung")).toBe(true);
    const ohne = siplaModell(seiten(), { mitLesung: true });
    expect(ohne.abschnitt2).toBeUndefined();
    expect(ohne.abschnitt5).toBeUndefined();
    expect(ohne.abschnitte1[0].unternehmen).toBeUndefined();
    expect(Object.keys(ohne.lesung.felder).filter((k) => /abschnitt[25]\.|unternehmen|arbeitImNachbargleis/.test(k))).toEqual([]);
    expect(ohne.lesung.hinweise.some((h) => h.code === "lesung_fristunterschreitung")).toBe(false);
  });
  it("le rapport de lecture montre chaque indication en mots, avec sa page ; sans lecture élargie, aucune ligne de plus", () => {
    const zeilen = (m) => lesebericht(m).abschnitte.flatMap((a) => a.zeilen.map((x) => `${x.titel} = ${x.wert}${x.seite ? ` (S. ${x.seite})` : ""}`));
    const mit = zeilen(siplaModell(seiten(), { mitLesung: true, erweitert: true }));
    for (const satz of [
      "Ausführendes Unternehmen (1.1) = Banc GmbH, Teststraße 1, 00000 Musterstadt (S. 1)",
      "Größte Arbeitsbreite (1.5.1) = Gleis 101 1,50 m · Gleis 102 · Feldseite 2,25 m (S. 1)",
      "Arbeiten im Nachbargleis (1.5.1) = Nein (S. 1)",
      "Weitere beteiligte Unternehmen (1.9) = zutreffend (S. 1)",
      "Ständige Anwesenheit der Sicherungsaufsicht (2.4) = Ja (S. 2)",
      "Sicherungsüberwachung nimmt auch die Bauüberwachung wahr (2.5.2) = Nein (S. 2)",
      "Sicherungskoordination (2.6) = entfällt (S. 2)",
      "Zuständiger Fahrdienstleiter (2.7) = Fdl Musterstadt, GSM-R: 0000000 (S. 2)",
      "Fristunterschreitung angekreuzt = Ja (S. 2)",
      "Angekreuzte Anlagen (5.3) = Anlage 1, Anlage 6 (S. 2)",
    ]) expect(mit, satz).toContain(satz);
    const ohne = zeilen(siplaModell(seiten(), { mitLesung: true }));
    expect(ohne.some((x) => /\(1\.1\)|\(1\.5\.1\)|\(1\.9\)|\(2\.4\)|\(2\.5\.2\)|\(2\.6\)|\(2\.7\)|\(5\.3\)|Fristunterschreitung/.test(x))).toBe(false);
    expect(wertText("warnbereichsumschaltung", "haendisch")).toBe("händisch");
    expect(wertText("anlagen", [{ nr: 1, an: false }])).toBe("keine");
    expect(LESUNG_TEXT.lesung_fristunterschreitung).toMatch(/20 Arbeitstage/);
  });
});
