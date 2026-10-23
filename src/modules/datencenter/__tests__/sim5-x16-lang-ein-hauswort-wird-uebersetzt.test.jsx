// ============================================================
//  SIM5 · ABW-X16-LANG-01/04/07/10/13 — UN MOT DE LA MAISON SE TRADUIT,
//  UN NOM DE PERSONNE NON.
//  O4, 22.10.2026. Routage d'O6, ROUTAGE.jsonl l.8.
//
//  La mesure d'O6 : les libellés de profil « Lohnbuchhaltung »,
//  « Einsatzleitung », « LN-Management » restaient en allemand sur l'écran
//  datencenter. O6 a routé sans pouvoir localiser la cause : « le
//  dictionnaire PORTE ces mots : la cause est l'appel au traducteur qui
//  manque au moment de peindre, pas la table ».
//
//  C'est exact — vérifié : les trois sont au dictionnaire. Et LA MAISON A
//  DÉJÀ LA BONNE FORME, écrite dans le fichier même où l'écart vit :
//  `werWort` (DatencenterView.jsx:889-894), dont le commentaire (:880-886)
//  explique le dilemme mieux que je ne le ferais — « un `tt` posé sur toute
//  la valeur traduirait un fichier nommé "Rechnung" et une personne qui
//  s'appellerait comme un profil : on ne traduit donc que ce qui EST un mot
//  de la maison, et la table le dit ». Elle n'était appelée QU'UNE FOIS.
//
//  Balayage des six modules d'O4 : QUATRE champs d'acteur peints BRUT.
//    datencenter/components/DatencenterView.jsx:778   « Wer » du LÖSCH-PROTOKOLL
//    verwaltung/components/VerwaltungBereich.jsx:2677 « Zugriff durch » (DSGVO)
//    lohn/components/BueroTab.jsx:675                 « Erfasst von »
//    dateien/components/DokumentAnsicht.jsx:1755      le « wer » d'une signature
//
//  CE BANC NE LIT PAS LA SOURCE. Il éprouve la loi par LANGUE (`setActiveLang`,
//  i18n.js:3414 ; `ttFor`, :3356) et il MONTE un écran pour que la preuve soit
//  de bout en bout. Le journal DSGVO est le chemin monté : son acteur par
//  défaut est le mot de maison « Verwaltung » (verwaltung/repository.js:1737),
//  donc une personne qui ne s'est pas nommée y apparaît sous un mot de la
//  maison — le cas exact que la mesure a vu.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { ttFor, setActiveLang } from "../../../i18n.js";
import { werWort } from "../hausWorte.js";
import { MedizinischTab } from "../../verwaltung/components/VerwaltungBereich.jsx";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const MESUREES = ["Lohnbuchhaltung", "Einsatzleitung", "LN-Management"];
afterEach(() => setActiveLang("de"));

const worte = (m) => String(m).replace(/&#x27;/g, "'").replace(/&quot;/g, '"')
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&amp;/g, "&");

describe("SIM5 X16 · la loi, éprouvée par langue", () => {
  it("① les trois libellés MESURÉS se traduisent dans les cinq langues", () => {
    for (const lg of LANGUES) {
      setActiveLang(lg);
      for (const w of MESUREES) {
        expect(werWort(w), `${lg} · ${w}`).toBe(ttFor(lg, w));
        expect(werWort(w), `${lg} · ${w} reste en allemand`).not.toBe(w);
      }
    }
  });

  it("② AUCUN profil n'est laissé derrière — toute la table DROLE_LABEL", () => {
    const sans = [];
    for (const lg of LANGUES) {
      setActiveLang(lg);
      for (const label of Object.values(DROLE_LABEL)) {
        const l = String(label).trim();
        if (!l) continue;
        if (werWort(l) !== ttFor(lg, l)) sans.push(`${lg} · ${l}`);
      }
    }
    expect(sans, "des profils que la loi laisse en allemand").toEqual([]);
  });

  it("③ un nom de personne sort TEL QUEL — c'est le dilemme du commentaire", () => {
    setActiveLang("fr");
    expect(werWort("Milan Alder")).toBe("Milan Alder");
    expect(werWort("Rechnung")).toBe("Rechnung");   // un fichier, pas un profil
    expect(werWort("")).toBe("—");
    expect(werWort(null)).toBe("—");
  });
});

describe("SIM5 X16 · ABW-X16-LANG-02/05/08/11/14 — deja clos, et VERROUILLE ici", () => {
  // Le routage (ROUTAGE.jsonl l.10) disait de ces deux libelles qu ils n
  // avaient « aucune entree au dictionnaire ». Ce n est plus vrai, et je l ai
  // verifie par COMPORTEMENT, pas en comptant des lignes. Pour le second, il
  // n y avait d ailleurs rien a corriger dans l ecran : `Sec`, local a
  // DokumentationBereich.jsx (:46-53), applique deja `tt(sub)` a sa
  // sous-titre. Cette clause existe pour qu un retrait au dictionnaire ne
  // rouvre pas l ecart en silence.
  const DEUX = [
    "Anhang Anfrage",
    "Alles, was in diesem Zeitraum getan wurde: das Buch der Abteilung — geplant und geschehen, "
      + "Abweichungen mit Grund, offene Posten, Belege.",
  ];
  it("⑥ les deux libelles routes se traduisent dans les cinq langues", () => {
    const manquants = [];
    for (const lg of LANGUES) for (const p of DEUX) {
      if (ttFor(lg, p) === p) manquants.push(`${lg} · ${p.slice(0, 40)}`);
    }
    expect(manquants, "des libelles que le dictionnaire ne porte plus").toEqual([]);
  });
});

describe("SIM5 X16 · de bout en bout — le journal DSGVO monté en français", () => {
  const vw = {
    maDokumente: [], dokumentTypen: [],
    medizinischZugriffe: [
      { id: "z1", ts: "2026-10-20T09:00:00.000Z", mitarbeiterId: "ma-1", akteur: "Verwaltung" },
      { id: "z2", ts: "2026-10-20T10:00:00.000Z", mitarbeiterId: "ma-1", akteur: "Milan Alder" },
    ],
  };
  const monter = () => worte(renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(MedizinischTab, { vw, mitarbeiter: [{ id: "ma-1", name: "Milan Alder" }],
      toast: () => {}, akteur: "Verwaltung" }))));

  it("④ le mot de la maison est traduit, et le nom de la personne est intact", () => {
    setActiveLang("fr");
    const m = monter();
    const attendu = ttFor("fr", "Verwaltung");
    expect(attendu, "le dictionnaire porte bien ce mot").not.toBe("Verwaltung");
    expect(m, "le mot de la maison reste en allemand a l ecran").toContain(attendu);
    expect(m, "le nom de la personne ne se traduit pas").toContain("Milan Alder");
  });

  it("⑤ et la colonne ne porte plus le mot allemand nu", () => {
    setActiveLang("fr");
    const m = monter();
    // On ne cherche pas « Verwaltung » n'importe où (l'en-tete et d'autres
    // libelles peuvent le contenir) : on cherche la CELLULE du protocole.
    const cellules = [...m.matchAll(/<td data-lbl="[^"]*">([^<]*)<\/td>/g)].map((x) => x[1]);
    expect(cellules, "la cellule montre le mot allemand nu").not.toContain("Verwaltung");
    expect(cellules, "et elle montre bien la traduction").toContain(ttFor("fr", "Verwaltung"));
  });
});
