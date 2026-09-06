// ============================================================
//  S99 (KONF2) — « Der geschlossene Monat, überall zugleich »
//  LE MOIS CLOS NE SE MONTRAIT NULLE PART, PAS MÊME SUR SON PROPRE PANNEAU.
//
//  CE QUE LA CONFIRMATION DU 05.09 (KONF2) A RENDU. Les QUATRE lignes de
//  `repariert[]` du fix S99 ont chacune un écran réel, et le mesureur les a
//  toutes atteintes : LnManagementView, KraftstoffBereich > Belege & Konten,
//  le téléphone du Mitarbeiter en turc. AUCUNE cellule n'a été lue à une
//  valeur FAUSSE. Aucune n'a pourtant pu être confirmée, et le motif rendu
//  est le même pour trois d'entre elles :
//
//    « recon MonatsAbschluss = chip "5 OFFEN" […] AUCUN mois réel fermé
//      actuellement » — donc le volet REFUS n'était pas déclenchable.
//
//  CE QUE PERSONNE N'AVAIT REMARQUÉ : cette phrase n'est pas une LECTURE,
//  c'est une DÉDUCTION. Le panneau `MonatsAbschluss` ne lisait que
//  `fuerMonat(monat)` — l'état d'UN mois, celui qui s'affichait. Debout sur
//  l'écran qui PORTE la clôture, personne — ni le mesureur, ni la
//  Lohnbuchhaltung, ni la Geschäftsführung — ne pouvait répondre à la
//  question « QUELS mois sont fermés ? » autrement qu'en faisant défiler la
//  barre ‹ mois › un mois après l'autre. Le registre entier existait
//  pourtant depuis toujours (`abschlussRepository.list()`), et DEUX écrans
//  le lisaient déjà tel quel — `DurchfuehrungBoard` (l.92) et
//  `PraesenzKontrolle` (l.77). Le panneau de la clôture, lui, ne le lisait
//  pas. C'est le sujet MÊME du scénario : « überall zugleich ».
//
//  CE BANC FERME LE TROU ET RE-PROUVE LES QUATRE PORTES.
//    ① la question a enfin une réponse pure (`geschlosseneMonate`) ;
//    ② la réponse vient du VRAI dépôt, après de VRAIES clôtures ;
//    ③ l'ÉCRAN la donne — le panneau est RENDU, la ligne est lue ;
//    ④ les quatre lignes de `repariert[]` que la confirmation n'a pas pu
//       lire sont vraies à la porte, sur le build déployé (d1e284dd).
//
//  Un mois de BANC (2026-04 / 2026-05), jamais 2026-09 : le mois réel de la
//  maison appartient à l'exploitation, et le fermer changerait la paie de 66
//  Mitarbeiter réels — c'est exactement la prudence que le mesureur a tenue.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";

import { MEM, setDemo, sGet, sSet } from "../lib/storage.js";
import { setActiveLang } from "../i18n.js";
import auto from "../i18n.auto.js";
import { queryClient } from "../data/queryClient.js";
import { monthLabel } from "../lib/dates.js";

import { abschlussRepository } from "../modules/abschluss/repository.js";
import { geschlosseneMonate, abschlussPruefung } from "../modules/abschluss/logic.js";
import MonatsAbschluss from "../modules/abschluss/components/MonatsAbschluss.jsx";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { LN_KEY } from "../modules/ln/repository.js";
import { schichtBestaetigen } from "../modules/bestaetigung/befehle.js";

const AVRIL = "2026-04";
const MAI = "2026-05";
const JUIN = "2026-06";
const TAG = "20.04-26.04";
const CHEFIN = "P-DP-CH Chefin";

const schliesse = (monat) => abschlussRepository.schliessen({
  monat, akteur: CHEFIN, rolle: "chefin", notiz: "S99-KONF2 · banc" });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  queryClient.clear();
  setDemo(true);
  setActiveLang("de");
});
afterEach(() => { setActiveLang("de"); queryClient.clear(); });

// ============================================================
//  ① « QUELS MOIS SONT FERMÉS ? » — LA QUESTION A UNE RÉPONSE
// ============================================================
describe("S99-KONF2 ① — la question que rien ne posait au registre entier", () => {
  it("une maison sans aucune clôture ne fabrique aucun verrou", () => {
    expect(geschlosseneMonate({})).toEqual([]);
  });

  it("les mois fermés sortent en ordre de CALENDRIER, pas d'insertion", () => {
    const registre = {
      [JUIN]: { monat: JUIN, status: "geschlossen" },
      [AVRIL]: { monat: AVRIL, status: "geschlossen" },
    };
    expect(geschlosseneMonate(registre), "l'ordre du texte AAAA-MM est celui du calendrier")
      .toEqual([AVRIL, JUIN]);
  });

  it("« geprueft » n'est PAS « geschlossen » — un mois vérifié reste ouvert", () => {
    const registre = {
      [AVRIL]: { monat: AVRIL, status: "geprueft" },
      [MAI]: { monat: MAI, status: "geschlossen" },
    };
    expect(geschlosseneMonate(registre), "un mois prêt n'est pas un mois fermé")
      .toEqual([MAI]);
  });

  it("le doute ne fabrique rien : registre absent ou abîmé rend une liste vide", () => {
    expect(geschlosseneMonate(null)).toEqual([]);
    expect(geschlosseneMonate(undefined)).toEqual([]);
    expect(geschlosseneMonate("nicht ein Register")).toEqual([]);
    expect(geschlosseneMonate({ [AVRIL]: null, [MAI]: 7 }),
      "une entrée abîmée ne devient pas un verrou").toEqual([]);
  });
});

// ============================================================
//  ② LA RÉPONSE VIENT DU VRAI DÉPÔT, APRÈS DE VRAIES CLÔTURES
// ============================================================
describe("S99-KONF2 ② — le registre est lu par la porte, pas récité", () => {
  it("deux mois RÉELLEMENT fermés par `schliessen` se retrouvent tous les deux", async () => {
    await schliesse(AVRIL);
    await schliesse(MAI);
    const alle = await abschlussRepository.list();
    expect(geschlosseneMonate(alle)).toEqual([AVRIL, MAI]);
    // La porte du mois isolé dit la même chose — les deux étages s'accordent.
    expect(await abschlussRepository.istGeschlossen(AVRIL)).toBe(true);
    expect(await abschlussRepository.istGeschlossen(JUIN)).toBe(false);
  });

  it("un mois ROUVERT quitte la liste — le verrou levé ne reste pas affiché", async () => {
    await schliesse(AVRIL);
    await schliesse(MAI);
    await abschlussRepository.oeffnen({ monat: AVRIL, grund: "S99-KONF2 · banc",
      akteur: CHEFIN, rolle: "chefin" });
    expect(geschlosseneMonate(await abschlussRepository.list())).toEqual([MAI]);
  });
});

// ============================================================
//  ③ L'ÉCRAN LA DONNE — LE PANNEAU EST RENDU, LA LIGNE EST LUE
//
//  Pas une lecture de source : le composant est monté par
//  `react-dom/server` sur le VRAI dépôt, avec le VRAI QueryClient de la
//  maison. Ce que ce test lit, c'est ce qu'un œil lit à l'écran.
// ============================================================
describe("S99-KONF2 ③ — le panneau de la clôture nomme les autres mois fermés", () => {
  const rendre = async (monat) => {
    // On peuple le cache par les VRAIES requêtes du panneau : le rendu
    // serveur n'attend pas, et un panneau qui charge ne rend rien du tout.
    await queryClient.fetchQuery({ queryKey: ["abschluss"],
      queryFn: () => abschlussRepository.list() });
    await queryClient.fetchQuery({ queryKey: ["abschluss", monat],
      queryFn: () => abschlussRepository.fuerMonat(monat) });
    return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
      createElement(MonatsAbschluss, {
        monat, monatLabel: monthLabel(monat), pruefung: null, lohnRes: null,
        drole: "chefin", nurZustand: true,
      })));
  };

  // Le panneau porte d'autres 🔒 (son propre bandeau, le renvoi « Monat
  // schließen — Öffnen in Lohn-Monat ») : la ligne des AUTRES mois se
  // reconnaît à sa phrase entière, jamais au seul cadenas.
  const LIGNE = "🔒 Monat geschlossen:";

  it("maison sans aucune clôture : AUCUNE ligne de verrou — on n'annonce pas le vide", async () => {
    const html = await rendre(JUIN);
    expect(html, "le panneau doit bien être monté").toContain("MONATSABSCHLUSS");
    expect(html.includes(LIGNE), "rien n'est fermé : rien à annoncer").toBe(false);
  });

  it("DEBOUT SUR UN MOIS OUVERT, l'écran nomme les mois fermés — ce que le mesureur n'a pas pu lire", async () => {
    await schliesse(AVRIL);
    await schliesse(MAI);
    const html = await rendre(JUIN);
    expect(html, "la ligne existe").toContain(LIGNE);
    expect(html, "avril est nommé en toutes lettres").toContain(monthLabel(AVRIL));
    expect(html, "mai aussi — les DEUX, pas le premier venu").toContain(monthLabel(MAI));
    // La clé brute reste lisible au survol : c'est celle des exports.
    expect(html).toContain(`${AVRIL} · ${MAI}`);
  });

  it("le mois AFFICHÉ ne se nomme pas lui-même : le bandeau le dit déjà", async () => {
    await schliesse(AVRIL);
    await schliesse(MAI);
    const html = await rendre(AVRIL);
    expect(html, "le bandeau du panneau porte déjà l'état du mois affiché")
      .toContain("geschlossen");
    expect(html, "mai, lui, est l'AUTRE mois fermé — il doit être nommé")
      .toContain(monthLabel(MAI));
    const debut = html.indexOf(LIGNE);
    expect(debut, "la ligne des autres mois est bien là").toBeGreaterThan(-1);
    const ligne = html.slice(debut, debut + 200);
    expect(ligne.includes(monthLabel(AVRIL)),
      "le mois affiché serait dit deux fois — une fois en trop").toBe(false);
  });

  it("EN TURC la ligne parle turc : un verrou ne se lit pas en allemand chez Osman", async () => {
    await schliesse(AVRIL);
    setActiveLang("tr");
    const html = await rendre(JUIN);
    expect(auto.tr["geschlossen"], "la clé est au dictionnaire turc").toBeTruthy();
    expect(html, "…et l'écran l'emploie").toContain(auto.tr["geschlossen"]);
    expect(html, "la clé « Monat » aussi").toContain(auto.tr["Monat"]);
  });
});

// ============================================================
//  ④ LES QUATRE LIGNES DE `repariert[]` QUE LA CONFIRMATION N'A PAS LUES
//
//  Le mesureur n'a lu AUCUNE cellule fausse — il n'a rien pu déclencher.
//  Le build servi ce soir (d1e284dd / CN_pofE6) est donc re-pesé ici, porte
//  par porte, une cellule par ligne du fix.
// ============================================================
describe("S99-KONF2 ④ — les quatre portes, re-pesées sur le build déployé", () => {
  const VON = `${TAG}|0|0`;
  const ZIEL = `${TAG}|1|0`;
  const semeLn = () => sSet(LN_KEY, {
    [VON]: { st: "geprueft", quelle: "sakra", fileId: "f-99", wer: "P-MA-01 Osman" },
  });

  it("repariert[0] — mois SOURCE fermé : le LN reste sur son chantier, le refus NOMME le mois", async () => {
    await semeLn();
    await schliesse(AVRIL);
    const f = await lnManagementRepository.neuZuordnen({
      vonKey: VON, zielKey: ZIEL, rec: { st: "geprueft" }, akteur: "Kemal",
      vonBaustelle: "P-BST-HANAU-NORD", zielBaustelle: "P-BST-KASSEL-OST",
      monat: AVRIL, zielMonat: MAI,
    }).then(() => null, (e) => e.message);
    expect(f, "la réaffectation devait être refusée").toBeTruthy();
    expect(f).toContain(AVRIL);
    expect(f, "le refus dit la sortie").toContain("Monat wieder öffnen");
    const ln = await sGet(LN_KEY, {});
    expect(ln[VON], "le LN n'a pas bougé").toBeTruthy();
    expect(ln[ZIEL], "et rien n'est arrivé en face").toBeUndefined();
  });

  it("repariert[0 bis] — mois CIBLE fermé : on ne pose pas une preuve que la clôture n'a pas vue", async () => {
    await semeLn();
    await schliesse(AVRIL);
    await expect(lnManagementRepository.neuZuordnen({
      vonKey: VON, zielKey: ZIEL, rec: { st: "geprueft" }, akteur: "Kemal",
      monat: MAI, zielMonat: AVRIL,
    })).rejects.toThrow(new RegExp(AVRIL));
    expect((await sGet(LN_KEY, {}))[ZIEL]).toBeUndefined();
  });

  it("repariert[1] — la BOX est demandée AVANT d'être écrite : elle reste intacte après le refus", async () => {
    await sSet(LN_KEY, { [`${TAG}|0|box`]: { typ: "manuell", bestaetigt: true, tage: [0, 1, 2] } });
    await schliesse(AVRIL);
    await expect(lnManagementRepository.boxNeuZuordnen({
      vonBoxKey: `${TAG}|0|box`, zielBoxKey: `${TAG}|1|box`, rec: { bestaetigt: true },
      akteur: "Kemal", monat: AVRIL, zielMonat: AVRIL,
    })).rejects.toThrow(new RegExp(AVRIL));
    const ln = await sGet(LN_KEY, {});
    expect(ln[`${TAG}|0|box`].bestaetigt, "la box d'origine tient").toBe(true);
    expect(ln[`${TAG}|1|box`], "et la cible n'a rien reçu").toBeUndefined();
  });

  it("repariert[2] — le §3.4 arrive EN TURC, jamais en allemand brut", async () => {
    const clef = "Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.";
    const woche = { tag: TAG, monday: new Date("2026-04-20T00:00:00.000Z").toISOString(), blocks: [] };
    const einsatz = { id: "e-99", name: "P-MA-01 Osman", tag: 0, block: 0,
      baustelle: "P-BST-HANAU-NORD", von: "07:00", bis: "15:00", net: 480 };
    const refus = () => schichtBestaetigen({ week: woche, einsatz, name: einsatz.name,
      status: "bestaetigt" }).then(() => null, (e) => e.message);
    setActiveLang("de");
    expect(await refus(), "l'allemand est la SOURCE, il sort inchangé").toBe(clef);
    setActiveLang("tr");
    const tr = await refus();
    expect(auto.tr[clef], "la traduction turque est au dictionnaire").toBeTruthy();
    expect(tr, "…et le CÂBLE l'appelle — c'est ça que S99 reprochait").toBe(auto.tr[clef]);
    expect(tr).not.toBe(clef);
  });

  it("repariert[3] — la Rückforderung de 5,57 € reste FIGÉE et OFFEN dans un mois clos", async () => {
    await sSet("state:fuelreq", {
      anfragen: [{ id: "a-99", maId: "P-MA-01", name: "P-MA-01 Osman",
        schichtInfo: { datum: `${AVRIL}-14` }, createdAt: `${AVRIL}-14T08:00:00.000Z` }],
      rueckzahlungen: [{ id: "rz-99", anfrageId: "a-99", maId: "P-MA-01",
        maName: "P-MA-01 Osman", betrag: 5.57, grund: "Schicht entfallen",
        status: "offen", createdAt: `${AVRIL}-14T09:00:00.000Z` }],
    });
    await schliesse(AVRIL);
    const { kraftstoffRepository } = await import("../modules/kraftstoff/repository.js");
    const f = await kraftstoffRepository
      .rueckzahlungErledigen({ id: "rz-99", art: "mit Lohn aufgerechnet" })
      .then(() => null, (e) => e.message);
    expect(f, "solder sur un mois clos prend l'argent sur une paie figée").toBeTruthy();
    expect(f).toContain(AVRIL);
    const rz = ((await sGet("state:fuelreq", {})).rueckzahlungen || [])[0];
    expect(rz.status).toBe("offen");
    expect(rz.betrag).toBe(5.57);
  });
});

// ============================================================
//  ⑤ LES DEUX CHIFFRES QUI NE DISAIENT PAS OÙ
//
//  Ce que la confirmation a lu sur cet écran : chip « 5 OFFEN », et
//  seulement DEUX flèches ouvrables (« 1 offen → », « 2 offen → »).
//  `abschlussPruefung` rend SEPT points ; la table `ZIEL` du panneau en
//  connaissait CINQ. Les deux plus récents — `lohnpruefung` (n°236) et
//  `klaerung` — sortaient en `<b>N offen</b>` nu : un chiffre sans adresse,
//  exactement ce que le commentaire de cette table interdit mot pour mot.
// ============================================================
describe("S99-KONF2 ⑤ — chaque point de la clôture nomme sa place", () => {
  const pruefungMit = (extra) => abschlussPruefung({ monat: AVRIL, einsaetze: [], ...extra });

  const rendreMitPruefung = async (pruefung) => {
    await queryClient.fetchQuery({ queryKey: ["abschluss"],
      queryFn: () => abschlussRepository.list() });
    await queryClient.fetchQuery({ queryKey: ["abschluss", AVRIL],
      queryFn: () => abschlussRepository.fuerMonat(AVRIL) });
    return renderToStaticMarkup(createElement(QueryClientProvider, { client: queryClient },
      createElement(MonatsAbschluss, {
        monat: AVRIL, monatLabel: monthLabel(AVRIL), pruefung, lohnRes: null,
        drole: "chefin", goto: () => {},
      })));
  };

  it("les SEPT points de `abschlussPruefung` sont connus de la table du panneau", () => {
    const p = pruefungMit({ lohnBlocker: 2, offeneKlaerungen: 3 });
    expect(p.punkte.length, "sept points de contrôle").toBe(7);
    const sansAdresse = p.punkte.filter((x) => !["bestaetigt", "ist", "belege", "ln",
      "kosten", "lohnpruefung", "klaerung"].includes(x.id));
    expect(sansAdresse, "un huitième point sans adresse rougirait ici").toEqual([]);
  });

  it("« Lohn ohne schwere Auffälligkeit » dit sa place — le PRÜFASSISTENT", async () => {
    const html = await rendreMitPruefung(pruefungMit({ lohnBlocker: 2 }));
    expect(html, "le point est bien ouvert").toContain("2 offen");
    expect(html, "et il dit enfin OÙ sont ces deux").toContain("PRÜFASSISTENT");
  });

  it("« Lohn-Klärungen erledigt » dit la sienne — les Klärungen", async () => {
    const html = await rendreMitPruefung(pruefungMit({ offeneKlaerungen: 3 }));
    expect(html).toContain("3 offen");
    expect(html, "le chiffre a une adresse").toContain("Klärungen");
  });

  it("aucun BOUTON n'est fabriqué pour eux : leurs cas sont sur CET écran", async () => {
    const html = await rendreMitPruefung(pruefungMit({ lohnBlocker: 2, offeneKlaerungen: 3 }));
    // « Öffnen in » est le titre des flèches ouvrables. Les deux points sans
    // vue ne doivent pas en fabriquer une — un `goto(undefined)` ne mène
    // nulle part et ment au lecteur.
    expect(html.split("Öffnen in").length - 1,
      "seules les vues qui existent portent une flèche").toBe(0);
    expect(html, "…mais le chiffre reste ouvert et nommé").toContain("2 offen");
  });

  it("un point EN ORDRE ne récite pas son adresse — il n'a rien à faire trouver", async () => {
    const html = await rendreMitPruefung(pruefungMit({ lohnBlocker: 0, offeneKlaerungen: 0 }));
    expect(html, "les sept points sont en ordre").toContain("in Ordnung");
    expect(html.includes("PRÜFASSISTENT"), "rien à chercher, rien à annoncer").toBe(false);
  });
});
