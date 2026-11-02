// ============================================================
//  04.09.2026, ronde ABC — BANC DE CONSTRUCTION · « QUI A SIGNÉ POUR QUI »
//  (liste A n°4, S02).
//
//  CE QUI ÉTAIT MESURÉ : depuis le 03.09, une confirmation donnée PAR
//  PROCURATION porte le nom de qui signe (`stellvertretend`, `erfasst_von`
//  dans `state:conf2` ; `erfasst_von`, `quelle`, `grund` dans
//  `state:warueck`). Le profil `verwaltung` ne pouvait la lire NULLE PART :
//  ni dans la Personalakte, ni par la vue `verlauf`, qu'il n'a pas au menu.
//  Le dossier d'un homme ne disait pas qu'un autre avait répondu à sa place.
//
//  L'écran est en LECTURE SEULE — il n'ouvre aucune porte, donc ce banc ne
//  cherche aucun refus d'écriture : il vérifie que le fait se LIT, avec le
//  nom du signataire, le canal et l'heure, et qu'un homme n'hérite pas des
//  confirmations d'un autre.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import BestaetigungenTab from "../components/BestaetigungenTab.jsx";
import { bestaetigungenVon, rueckmeldungenVon } from "../bestaetigungenAkte.js";

const MAS = [{ id: "ma-1", name: "Max Bauer" }, { id: "ma-2", name: "Piotr Nowak" }];

// `state:conf2` tel que `bestaetigungRepository.antwort` l'écrit : la clé est
// `${tag}_${namensSchluessel(name)}`, l'entrée porte la procuration.
const CONF2 = {
  "2026-09-14_max bauer": { ts: "2026-09-13T18:00:00.000Z", schichten: {
    "b0:t1:p2": { st: "bestaetigt", ts: "2026-09-13T18:00:00.000Z", quelle: "whatsapp",
      stellvertretend: true, erfasst_von: "Ott (Einsatzplanung)",
      snap: { b: "BS-Nord" } },
  } },
  "2026-09-15_max bauer": { ts: "2026-09-14T07:30:00.000Z", schichten: {
    "b0:t2:p2": { st: "bestaetigt", ts: "2026-09-14T07:30:00.000Z", quelle: "app",
      snap: { b: "BS-Süd" } },
  } },
  "2026-09-14_piotr nowak": { ts: "2026-09-13T19:00:00.000Z", schichten: {
    "b0:t1:p3": { st: "abgelehnt", ts: "2026-09-13T19:00:00.000Z", quelle: "app", grund: "krank" },
  } },
};

const RUECK = [
  { id: "r1", tag: "2026-09-14", name: "Max Bauer", antwort: "bestaetigt",
    quelle: "whatsapp", erfasst_von: "Ott (Einsatzplanung)",
    empfangen_am: "2026-09-13T17:55:00.000Z", grund: "telefonisch bestätigt" },
  { id: "r2", tag: "2026-09-14", name: "Piotr Nowak", antwort: "abgelehnt",
    quelle: "telefon", erfasst_von: "Anna", empfangen_am: "2026-09-13T18:40:00.000Z" },
];

const rendre = (maId) => renderToStaticMarkup(createElement(BestaetigungenTab, {
  mitarbeiter: MAS, maId, setMaId: () => {}, conf2: CONF2, rueck: RUECK }));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
});

describe("la lecture — un homme n'hérite pas des confirmations d'un autre", () => {
  it("les vacations de Max, et elles seules", () => {
    const z = bestaetigungenVon(CONF2, "Max Bauer");
    expect(z.length).toBe(2);
    expect(z.every((x) => x.tag.startsWith("2026-09-1"))).toBe(true);
    expect(z.some((x) => x.grund === "krank"), "le motif de Piotr reste chez Piotr").toBe(false);
  });

  it("deux orthographes d'un même homme sont le même homme (clé de nom de la maison)", () => {
    expect(bestaetigungenVon(CONF2, "max  bauer").length).toBe(2);
    expect(bestaetigungenVon(CONF2, "MAX BAUER").length).toBe(2);
  });

  it("un nom vide ne rend pas TOUT le magasin", () => {
    expect(bestaetigungenVon(CONF2, "")).toEqual([]);
    expect(bestaetigungenVon(CONF2, null)).toEqual([]);
  });

  it("les retours transcrits sont filtrés par personne, les plus récents d'abord", () => {
    const r = rueckmeldungenVon(RUECK, "Max Bauer");
    expect(r.length).toBe(1);
    expect(r[0].erfasst_von).toBe("Ott (Einsatzplanung)");
    expect(rueckmeldungenVon(RUECK, "Piotr Nowak").length).toBe(1);
    expect(rueckmeldungenVon(null, "Max Bauer")).toEqual([]);
  });
});

describe("le rendu — le dossier DIT qui a signé, quand, par quel canal", () => {
  it("la procuration est nommée, avec le signataire et le canal", () => {
    const html = rendre("ma-1");
    expect(html).toContain("Ott (Einsatzplanung)");
    expect(html).toContain("in Vertretung");
    expect(html).toContain("WhatsApp");
    expect(html, "le compteur des signatures données par un autre").toContain("bestaetigungen-vertreten");
  });

  it("une confirmation donnée par l'homme lui-même porte SON nom, sans marque de vertretung sur cette ligne", () => {
    const html = rendre("ma-2");
    expect(html).toContain("Piotr Nowak");
    expect(html, "Piotr n'a rien signé par procuration").not.toContain("in Vertretung");
  });

  it("le retour transcrit et NON validé se voit quand même — c'est lui qu'aucun autre écran ne montre", () => {
    expect(rendre("ma-1")).toContain("telefonisch bestätigt");
  });

  it("sans Mitarbeiter choisi, l'écran demande, il n'invente pas", () => {
    const html = rendre("");
    expect(html).toContain("Mitarbeiter");
    expect(html).not.toContain("Ott (Einsatzplanung)");
  });

  it("l'écran n'offre AUCUN bouton d'écriture — la confirmation se décide ailleurs", () => {
    const html = rendre("ma-1");
    // 08.10.2026 · Wortlaut 459 : le choix du Mitarbeiter est la liste maison
    // (JosanWahl), dont l ouverture est un <button class="jw-knopf">. Il CHOISIT
    // ce qu on lit, il n ecrit rien : il sort du compte, et lui seul.
    const ohneWahl = html.replace(/<button type="button" class="jw-knopf"/g, "");
    expect(html).toContain('class="jw-knopf"');
    expect(ohneWahl, "pas un seul <button> : lecture seule").not.toContain("<button");
  });
});
