// ============================================================
//  L'ÉCRAN DE LA DOKUMENTATION — RENDU HORS LIGNE.
//
//  Rendu par `react-dom/server`, sans navigateur et sans Provider : c'est
//  précisément pourquoi ce composant n'observe aucun magasin (pas de
//  react-query) et fabrique sa pièce à la demande.
//
//  ET CE QUE CE BANC NE PROUVE PAS, dit tout de suite (« un banc n'est pas un
//  navigateur ») : il mesure ce que le composant REND, pas ce qu'un clic
//  déclenche, ni ce qu'un PDF affiche. Ce qu'il tient vraiment :
//   · chaque profil ne se voit proposer QUE ses Abteilungen ;
//   · un profil sans Abteilung lit une phrase qui le dit, pas un écran mort ;
//   · les trois destinataires du Wortlaut sont là, et les trois périodes ;
//   · la règle « Abgerechnet als » se lit AVANT de produire la pièce.
// ============================================================
import { describe, it, expect, vi } from "vitest";

// 08.10.2026 · Wortlaut 459 : les choix de l ecran passent par la liste maison
// (JosanWahl), qui ne rend ses lignes qu ouverte. Ce banc juge ce qui est
// OFFERT, pas la feuille : la liste maison est rendue ici comme un <select>,
// avec exactement les memes <option> que l ecran lui passe.
vi.mock("../../gemeinsam/JosanWahl.jsx", async () => {
  const { createElement: ce } = await import("react");
  return { default: ({ children, value, onChange, className }) => ce("select", { value, onChange, className }, children) };
});
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DokumentationBereich, { PostfachDownload } from "../components/DokumentationBereich.jsx";
// 11.09.2026, reprise — l'envoi ne vaut que si la pièce arrive OUVRABLE.
import NotificationCenter from "../../notifications/components/NotificationCenter.jsx";
import { ABTEILUNGEN, abteilungenFuer } from "../logic.js";
import { DISPO_ALLOW, STATS_BASE } from "../../../lib/roles.js";

const rendre = (props) => renderToStaticMarkup(createElement(DokumentationBereich, props));
const sansBalise = (h) => h.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");

describe("L'écran se rend hors ligne, pour les quatorze profils", () => {
  it("aucun profil ne fait tomber l'écran, et chacun voit un titre", () => {
    for (const drole of Object.keys(DISPO_ALLOW)) {
      const html = rendre({ drole, akteur: "Test" });
      expect(html.length, drole).toBeGreaterThan(50);
      expect(sansBalise(html), drole).toMatch(/DOKUMENTATION/);
    }
  });

  it("chaque profil ne se voit proposer QUE ses propres Abteilungen", () => {
    for (const drole of Object.keys(DISPO_ALLOW)) {
      const html = rendre({ drole, akteur: "Test" });
      const meine = abteilungenFuer(drole).map((a) => a.label);
      const fremde = ABTEILUNGEN.map((a) => a.label).filter((l) => !meine.includes(l));
      for (const l of meine) expect(html, `${drole} ne voit pas ${l}`).toContain(l);
      for (const l of fremde)
        expect(html, `${drole} se voit proposer ${l}, qui n'est pas son Abteilung`).not.toContain(">" + l + "<");
    }
  });

  it("un profil auquel la Geschäftsführung a retiré le droit lit POURQUOI", () => {
    const html = rendre({ drole: "material", akteur: "Silke",
      schreibRechte: { dokumentation: ["master", "chefin"] } });
    const texte = sansBalise(html);
    expect(texte).toMatch(/keine Abteilung/);
    // …et on lui dit OÙ cela se règle : un refus sans porte de sortie n'en est pas un.
    expect(texte).toMatch(/Schreibrechte/);
    expect(html, "un écran fermé ne doit pas offrir le bouton d'envoi").not.toContain("Senden");
  });

  it("les trois périodes et les trois destinataires du Wortlaut sont offerts", () => {
    const html = rendre({ drole: "einsatzleiter", akteur: "Nina Kessler" });
    for (const p of ["Tag", "Monat", "Jahr"]) expect(html, p).toContain(">" + p + "<");
    for (const e of ["Geschäftsführung", "Teamleiter", "Administrator"])
      expect(html, e).toContain(">" + e + "<");
  });

  it("les trois gestes sont là : voir, télécharger, envoyer", () => {
    const texte = sansBalise(rendre({ drole: "lohn", akteur: "Bea" }));
    expect(texte).toMatch(/Inhalt anzeigen/);
    expect(texte).toMatch(/Als PDF herunterladen/);
    expect(texte).toMatch(/Senden/);
  });

  it("l'écran annonce le nom du fichier et les bornes AVANT de le produire", () => {
    const texte = sansBalise(rendre({ drole: "kraftstoff", akteur: "Rita" }));
    expect(texte, "le nom du fichier n'est pas annoncé").toMatch(/Josan_Dokumentation_Kraftstoff_Tag_\d{4}-\d{2}-\d{2}\.pdf/);
    expect(texte).toMatch(/\d{2}\.\d{2}\.\d{4}\s*–\s*\d{2}\.\d{2}\.\d{4}/);
  });

  it("la règle „Abgerechnet als“ se lit sur l'écran de l'Einsatzleitung", () => {
    const el = sansBalise(rendre({ drole: "einsatzleiter", akteur: "Nina" }));
    expect(el).toMatch(/Abgerechnet als/);
    // …et nulle part ailleurs : c'est la règle d'UNE Abteilung.
    expect(sansBalise(rendre({ drole: "material", akteur: "Silke" }))).not.toMatch(/Abgerechnet als/);
  });

  it("l'écran est au socle commun : les quatorze profils peuvent l'atteindre", () => {
    expect(STATS_BASE).toContain("dokumentation");
    for (const [drole, vues] of Object.entries(DISPO_ALLOW))
      expect(vues, drole).toContain("dokumentation");
  });
});

describe("Le bouton des Postfächer", () => {
  const rendreKnopf = (p) => renderToStaticMarkup(createElement(PostfachDownload, p));

  it("il dit combien de pièces partiront", () => {
    const html = rendreKnopf({ art: "fahrzeug", titel: "KL-JB 123",
      stuecke: [{ dateiId: "a" }, { dateiId: "b" }] });
    expect(sansBalise(html)).toMatch(/Postfach herunterladen \(2\)/);
    expect(html).not.toContain("disabled");
  });

  it("un Postfach vide ne promet rien : le bouton est inerte", () => {
    const html = rendreKnopf({ art: "baustelle", titel: "Leer", stuecke: [] });
    expect(html, "un bouton qui ne peut rien faire doit être désarmé").toContain("disabled");
  });
});

// ============================================================
//  11.09.2026, REPRISE — LA PIÈCE ARRIVE CHEZ CELUI QUI LA REÇOIT.
//
//  La porte déposait le PDF (`file:<id>`) et la cloche partait avec
//  `dateien: [id]` — et AUCUN écran ne lisait ce champ. « Envoyée à la Chefin,
//  au Teamleiter ou au Master » restait une annonce : le destinataire voyait
//  le titre et ne pouvait pas ouvrir la pièce. Troisième forme de défaut — la
//  règle est juste, rien ne l'appelle.
//
//  CE QUE CE BANC TIENT, et rien de plus (« un banc n'est pas un navigateur ») :
//  que le bouton EXISTE dans le rendu, et qu'il n'existe pas sans pièce. Ce
//  que le clic ouvre se mesure à l'écran, pas ici.
// ============================================================
describe("La cloche rend la pièce qui voyage avec elle", () => {
  const cloche = (extra) => renderToStaticMarkup(createElement(NotificationCenter, {
    list: [{ id: "n1", titel: "Dokumentation Kraftstoff — 11.09.2026",
      text: "Rita Sommer hat die Dokumentation gesendet.", typ: "dokumentation",
      prioritaet: "info", created_at: new Date().toISOString(), ...extra }],
    onOeffnen: () => {}, onAktion: () => {},
  }));

  it("un avis qui porte une pièce offre de l'ouvrir, sous son NOM", () => {
    const html = cloche({ dateien: ["doku-1"], dateiName: "Josan_Dokumentation_Kraftstoff_Tag_2026-09-11.pdf" });
    expect(html).toContain("Josan_Dokumentation_Kraftstoff_Tag_2026-09-11.pdf");
    expect(html).toContain("📎");
  });

  it("plusieurs pièces : une porte par pièce, numérotées", () => {
    const html = cloche({ dateien: ["a", "b"] });
    expect((html.match(/📎/g) || []).length).toBe(2);
    expect(sansBalise(html)).toMatch(/Anhang 1/);
    expect(sansBalise(html)).toMatch(/Anhang 2/);
  });

  it("un avis SANS pièce n'offre rien : pas de bouton qui ne fait rien", () => {
    expect(cloche({})).not.toContain("📎");
  });
});

// ---- Wortlaut 191 (11.09.2026, 22 h 45) : la documentation se voit sur la page avant de partir ----
import { DokumentAnsicht } from "../components/DokumentationBereich.jsx";
import { dokumentBauen, abteilungVon, periodeSpanne } from "../logic.js";

describe("Wortlaut 191 · voir d'abord, télécharger ou envoyer ensuite", () => {
  it("à l'ouverture, PDF et envoi sont fermés et disent pourquoi ; « Inhalt anzeigen » est ouvert", () => {
    const html = rendre({ drole: "kraftstoff", akteur: "Test" });
    const boutons = html.match(/<button[^>]*>/g) || [];
    const pdf = boutons.find((b) => /btn-prim/.test(b) && /title="[^"]*Inhalt anzeigen/.test(b));
    expect(pdf, "le bouton PDF fermé porte son motif").toBeTruthy();
    expect(boutons.filter((b) => /disabled/.test(b) && /Inhalt anzeigen/.test(b)).length).toBeGreaterThanOrEqual(2);
    const anzeigen = boutons.find((b) => /btn-dark/.test(b));
    expect(anzeigen && /disabled/.test(anzeigen), "« Inhalt anzeigen » reste cliquable").toBe(false);
    expect(sansBalise(html)).toMatch(/Zuerst „Inhalt anzeigen“/);
  });

  it("la vue du document rend le MÊME objet que le PDF : titre, KPIs, remarques, tables avec colonnes et lignes", () => {
    const dok = dokumentBauen({
      abteilung: abteilungVon("kraftstoff"),
      spanne: periodeSpanne({ art: "tag", datum: "2026-09-24" }),
      verlauf: [{ id: "e1", ts: "2026-09-24T06:10:00.000Z", domaene: "kraftstoff", aktion: "kraftstoff_freigabe", akteur: "Kraftstoff", ref: "nr 6", grund: "exact" }],
      abschnitte: [{ titel: "Anfragen", spalten: [["Nr.", "nr"], ["Betrag", "betrag", "euro"]], objekte: [{ nr: "6", betrag: 400 }] }],
      erstelltVon: { name: "Test", rolle: "Kraftstoff" },
    });
    const html = renderToStaticMarkup(createElement(DokumentAnsicht, { dok }));
    const texte = sansBalise(html);
    expect(texte).toMatch(/Dokumentation — Kraftstoff/);
    expect(texte).toMatch(/Vorgänge im Verlauf\s*1/);
    expect(html).toContain("<table");
    expect(texte).toMatch(/Anfragen/);
    expect(texte).toMatch(/400,00/);
    expect(texte).toMatch(/kraftstoff_freigabe|Freigabe/);
    expect(texte).toMatch(/Seite für Seite/);
  });

  it("sans document, la vue ne rend rien (et ne tombe pas)", () => {
    expect(renderToStaticMarkup(createElement(DokumentAnsicht, { dok: null }))).toBe("");
  });
});

// ---- 12.09.2026 : le livre de bord à l'écran (Wortlaut 195, décisions 197) ----
describe("Le livre de bord à l'écran : Woche, Fokus, annexes, Auftraggeber, Schwellen", () => {
  it("la Woche est offerte (⑦), le Fokus aussi (§5), et les trois cases sont décochées à l'ouverture (⑨, ⑭)", () => {
    const html = rendre({ drole: "kraftstoff", akteur: "Rita" });
    for (const p of ["Tag", "Woche", "Monat", "Jahr"]) expect(html, p).toContain(">" + p + "<");
    expect(sansBalise(html)).toMatch(/Fokus/);
    const kaestchen = html.match(/<input type="checkbox"[^>]*>/g) || [];
    expect(kaestchen.length, "Vorgangsprotokoll, Belege (ZIP), kleine Bilder").toBe(3);
    for (const k of kaestchen) expect(k, "décochée à l'ouverture").not.toContain("checked");
    expect(sansBalise(html)).toMatch(/mit Vorgangsprotokoll/);
    expect(sansBalise(html)).toMatch(/mit Belegen/);
    expect(sansBalise(html), "⑭ : les petites images dans le PDF, sur option").toMatch(/kleine Bilder im PDF/);
  });

  it("la quatrième sortie « für den Auftraggeber » (④) n'existe que sous l'Einsatzleitung", () => {
    expect(sansBalise(rendre({ drole: "einsatzleiter", akteur: "Nina" }))).toMatch(/Für den Auftraggeber/);
    expect(sansBalise(rendre({ drole: "material", akteur: "Silke" }))).not.toMatch(/Für den Auftraggeber/);
  });

  it("le panneau des seuils (⑥) existe pour la Geschäftsführung et l'Administrator, pas pour les autres", () => {
    for (const drole of ["chefin", "master"]) expect(sansBalise(rendre({ drole, akteur: "X" })), drole).toMatch(/Schwellen der Auffälligkeiten/);
    for (const drole of ["kraftstoff", "einsatzleiter", "teamleiter"]) expect(sansBalise(rendre({ drole, akteur: "X" })), drole).not.toMatch(/Schwellen der Auffälligkeiten/);
  });

  it("la feuille rend les titres d'objets avec une ancre, et les paragraphes", () => {
    const dok = { titel: "Dokumentation — Kraftstoff", untertitel: "Tag: 11.09.2026", meta: [], bloecke: [
      { typ: "kpis", kpis: [{ label: "Vorgänge", wert: "2" }] },
      { typ: "abschnitt", titel: "Marek Nowak", ebene: 1, untertitel: "2 Vorgänge", anker: "mitarbeiter-1" },
      { typ: "text", text: "Umplanung: 09:00, Nina: Schicht zugewiesen", stil: "absatz" },
      { typ: "tabelle", titel: "", kopf: ["Anfrage am", "Beleg"], zeilen: [["02.09.2026", "44,50 €"]], ausrichtung: ["l", "r"] },
    ] };
    const html = renderToStaticMarkup(createElement(DokumentAnsicht, { dok }));
    expect(html).toContain('id="dok-mitarbeiter-1"');
    expect(html).toContain("<h3>Marek Nowak</h3>");
    expect(html).toContain('class="dok-absatz"');
    expect(sansBalise(html)).toMatch(/Umplanung: 09:00/);
  });
});
