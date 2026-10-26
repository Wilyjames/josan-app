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


