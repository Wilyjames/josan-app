// ============================================================
//  WORTLAUT 255 — LE NACHWEIS PART A LA SAKRA DE LA SCHICHT.
//
//  le propriétaire (30.09.2026) : « on doit juste senden au sakra du schicht ou a qui
//  de droit..comme pour les leistungsnachweis ».
//
//  LE TROU, mesure sur la tete de P5 (f76324ae) et nomme dans le Nachtrag du
//  30.09 a 07h45 : `LnwTab` monte `LnwVorbereitung` SANS `sakra` ni
//  `verantwortlich`. La fonction pure `lnwEmpfaenger` faisait donc toujours
//  le refus « kein_empfaenger », et le bouton « An den Sakra senden » ne
//  partait JAMAIS — sur un ecran qui affichait pourtant toute l equipe.
//
//  C EST UN FAUX VERT CLASSIQUE : la porte etait juste, le fil manquait. Le
//  banc mesure donc l ECRAN, pas la fonction pure — qui, elle, n avait
//  aucun defaut et garde tous ses cas.
//
//  DONNEES INVENTEES : « Musterstrecke Süd », personnes « Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LnwVorbereitung from "../components/LnwVorbereitung.jsx";
import { lnwEmpfaenger } from "../../../lib/lnw.js";

const WEEK = "05.10-11.10.26";
const einsatz = (name, funktion, tag) => ({
  name, funktion, weekTag: WEEK, block: 0, tag,
  baustelle: "Musterstrecke Süd", kunde: "InfraGO", anr: "A-MUSTER-255",
});

const SD = {
  mitarbeiter: [
    { id: "ma-1", name: "Zora Musterfall", tel: "" },
    { id: "ma-2", name: "Cem Beispielweg", tel: "" },
    { id: "ma-3", name: "Anna Musterfrau", tel: "" },
  ],
};

const rendre = (props) => renderToStaticMarkup(createElement(LnwVorbereitung, {
  stammdaten: SD, kundeName: "InfraGO", ist: null, kopf: {}, dokumente: [],
  ...props,
}));

// Ce que l ecran ecrit dans la ligne du destinataire.
const empfaengerZeile = (html) => {
  const m = html.match(/data-testid="lnwv-empfaenger"[\s\S]*?<\/div>/);
  return m ? m[0] : "";
};

describe("Wortlaut 255 · l ecran nomme ses destinataires SANS que l hote les lui passe", () => {
  it("une Schicht AVEC Sakra : la Sakra repond, seule", () => {
    const html = rendre({
      einsaetze: [
        einsatz("Zora Musterfall", "150 SA", 0),
        einsatz("Cem Beispielweg", "200 ARB", 0),
      ],
    });
    const zeile = empfaengerZeile(html);
    expect(zeile).toContain("Zora Musterfall");
    expect(zeile, "un Helfer n a pas a recevoir le Nachweis").not.toContain("Cem Beispielweg");
    expect(zeile).not.toContain("kein_empfaenger");
  });

  it("une Schicht SANS Sakra : toute l equipe repond — jamais personne", () => {
    const zeile = empfaengerZeile(rendre({
      einsaetze: [
        einsatz("Cem Beispielweg", "200 ARB", 0),
        einsatz("Anna Musterfrau", "200 ARB", 0),
      ],
    }));
    expect(zeile).toContain("Cem Beispielweg");
    expect(zeile).toContain("Anna Musterfrau");
  });

  it("LE TROU MESURE : avec des Einsätze, « kein_empfaenger » ne se lit plus nulle part", () => {
    const html = rendre({ einsaetze: [einsatz("Zora Musterfall", "150 SA", 0)] });
    expect(html).not.toContain("Kein Empfänger");
    expect(html).not.toMatch(/lnwv-empf-offen/);
  });

  it("une responsabilite NOMMEE par l hote prime encore : c est un geste humain", () => {
    const zeile = empfaengerZeile(rendre({
      einsaetze: [einsatz("Zora Musterfall", "150 SA", 0)],
      verantwortlich: "Nora Benannte",
    }));
    expect(zeile).toContain("Nora Benannte");
    expect(zeile).not.toContain("Zora Musterfall");
  });

  it("et la provenance se DIT : « Sakra der Schicht » n est pas « Team der Schicht »", () => {
    const mitSakra = empfaengerZeile(rendre({ einsaetze: [einsatz("Zora Musterfall", "150 SA", 0)] }));
    expect(mitSakra).toContain("Sakra der Schicht");
    const ohne = empfaengerZeile(rendre({ einsaetze: [einsatz("Cem Beispielweg", "200 ARB", 0)] }));
    expect(ohne).toContain("Team der Schicht");
  });

  it("deux Schichten, une seule avec Sakra : AUCUNE des deux n est laissee sans reponse", () => {
    // Le piege que ce cas a attrape : filtrer une seconde fois sur « sakra »
    // faisait tomber l equipe entiere de la Schicht sans Sakra. La regle a
    // DEUX moities, et `dokumentEmpfaenger` les applique deja, Schicht par
    // Schicht — l ecran n a rien a retrancher.
    const zeile = empfaengerZeile(rendre({
      einsaetze: [
        einsatz("Zora Musterfall", "150 SA", 0),
        einsatz("Cem Beispielweg", "200 ARB", 1),
      ],
    }));
    expect(zeile).toContain("Zora Musterfall");
    expect(zeile).toContain("Cem Beispielweg");
    // Et le mot ne ment sur aucune des deux moities.
    expect(zeile).toContain("Sakra der Schicht; wo keine eingeplant ist, das ganze Team");
  });

  it("la Sakra d une Schicht n entraine PAS l equipe de SA Schicht", () => {
    // Le temoin de l autre cote : dans une Schicht qui a une Sakra, le Helfer
    // ne recoit rien. Sans lui, le cas precedent pourrait passer en rendant
    // simplement tout le monde.
    const zeile = empfaengerZeile(rendre({
      einsaetze: [
        einsatz("Zora Musterfall", "150 SA", 0),
        einsatz("Anna Musterfrau", "200 ARB", 0),
        einsatz("Cem Beispielweg", "200 ARB", 1),
      ],
    }));
    expect(zeile).toContain("Zora Musterfall");
    expect(zeile).toContain("Cem Beispielweg");
    expect(zeile, "le Helfer du jour ou la Sakra etait la ne recoit rien")
      .not.toContain("Anna Musterfrau");
  });

  it("SANS UNE SEULE PERSONNE, le refus nomme RESTE — on n invente pas un destinataire", () => {
    const html = rendre({ einsaetze: [] });
    expect(html).toMatch(/lnwv-empf-offen/);
  });

  it("la fonction pure garde tous ses cas — c est le FIL qui manquait, pas la porte", () => {
    expect(lnwEmpfaenger({}).refus.code).toBe("kein_empfaenger");
    expect(lnwEmpfaenger({ sakra: "Zora Musterfall" }).quelle).toBe("sakra");
    expect(lnwEmpfaenger({ sakra: "Zora Musterfall", verantwortlich: "Nora Benannte" }).ziele)
      .toEqual(["Nora Benannte"]);
  });
});
