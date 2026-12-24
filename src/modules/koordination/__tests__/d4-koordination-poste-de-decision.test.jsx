// ============================================================
//  D4 · U7 — KOORDINATION COMME POSTE DE DÉCISION.
//
//  CE QUE LA MISSION DEMANDE, ET CE QUE CE BANC MESURE, POINT PAR POINT :
//   ① la file unique rendue — le radar, le Digest et le tableau par Abteilung
//     sont des VUES de la MÊME file, et aucune vue n'a été retirée ;
//   ② chaque entrée porte cause, chantier ou Schicht, date limite,
//     responsable, preuve source, impact, action directe ;
//   ③ les cibles écrites en dur dans `eskalationen` et `BERICHT_ZIEL` sont
//     redirigées vers les ANCRES du registre de campagne ;
//   ④ l'Überwachung garde ses tâches assignées et la Frist opposable, et son
//     tableau par Abteilung devient un FILTRE de la file ;
//   ⑤ une carte du Zahlen-Cockpit n'est jamais recopiée sous un autre titre :
//     le MÊME identifiant de fait dans Koordination, Digest et Zahlen-Cockpit.
//  Recette : `21.09!AC23` — la Schicht dont l'Einweisung manque.
//
//  DEUX ÉTAGES. Le premier mesure la logique pure (`sichten.js`) ; le second
//  REND les écrans par `react-dom/server` et lit leur balisage. Il n'y a pas
//  de jsdom dans cette maison : on ne clique donc pas, on appelle la porte que
//  le bouton appelle, et on relit le magasin — un geste se mesure par son
//  effet, jamais par le clic.
//
//  LE MONDE EST INVENTÉ ET DIT TEL : « Flapo », « AC23 », « M. Ohlsen ».
//  Aucune donnée personnelle, aucun chantier réel, aucun client.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { setActiveLang } from "../../../i18n.js";
import { _resetDemo } from "../../notifications/repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
import { eskalationen, BERICHT_ZIEL, gfKennzahlen, abteilungsKacheln } from "../logic.js";
import {
  ENTSCHEIDUNG_ANKER, entscheidungId, entscheidungenFuer, regelVon, NICHT_GEMESSEN,
} from "../../../lib/entscheidungen.js";
import {
  D4_ANKER, BERICHT_ANKER_JE_PROFIL, berichtZielMitAnker, ESKALATION_REGEL,
  zielMitAnker, weltFuerKoordination, radarSicht, digestSicht, abteilungsSicht,
  faktenDerAbteilung, KACHEL_REGEL, kachelRegel, faktenIds, ankerFuerRegel,
  DIGEST_AUSSERHALB, fileGelesen, unbekannteQuellen,
} from "../sichten.js";
import EntscheidungsSicht from "../components/EntscheidungsSicht.jsx";
import { UeberwachungTab } from "../components/TeamleiterBereich.jsx";
import { ZahlenCockpit } from "../components/GfCockpit.jsx";

const ici = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const TL = fs.readFileSync(path.join(ici, "..", "components", "TeamleiterBereich.jsx"), "utf8");
const GF = fs.readFileSync(path.join(ici, "..", "components", "GfCockpit.jsx"), "utf8");

const JETZT = "2026-09-20T08:00:00.000Z";
const SID = "s1-ac23-erfunden";
const ID_EINWEISUNG = entscheidungId("einweisung_fehlt", SID);
const ID_UNBESTAETIGT = entscheidungId("schicht_unbestaetigt", "gesamt");

/** LE MONDE INVENTÉ. Deux faits mesurés : l'Einweisung de `21.09!AC23`, et
 *  trois Schichten non confirmées (un fait d'ensemble, celui-là même que le
 *  Zahlen-Cockpit affiche dans sa tuile Einsatzleitung). Les autres sources
 *  sont ABSENTES — et c'est le cœur du sujet : elles se diront « nicht
 *  gemessen », jamais zéro. */
function welt(zusatz = {}) {
  return {
    jetzt: JETZT,
    einweisungFehlt: [{
      sid: SID, baustelle: "Flapo", titel: "AC23",
      tag: "2026-09-21", beginn: "2026-09-21T06:00:00.000Z",
      autor: "Dispo (erfunden)", zeit: "2026-09-19T17:30:00.000Z",
      person: "M. Ohlsen (erfunden)",
    }],
    bestaetigungOffen: 3,
    akten: [],
    ...zusatz,
  };
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setActiveLang("de");
  if (_resetDemo) _resetDemo();
  queryClient.clear();
  setVerlaufAkteur({ name: "Sabine (erfunden)", rolle: "teamleiter" });
});

// ============================================================
//  PREMIER ÉTAGE — LA LOGIQUE PURE.
// ============================================================

describe("③ les cibles écrites en dur sont redirigées vers les ancres", () => {
  const PLAN = JSON.parse(fs.readFileSync(
    path.join(ici, "..", "..", "..", "..", "docs", "AUTOPILOT", "VT2609", "BE-PLAN.json"), "utf8"));
  const ANKER_REGISTER = new Set(PLAN.zeilen.map((z) => z.anker));

  it("les huit sources d'`eskalationen` sont toutes reprises par une règle de la file", () => {
    // Le compte, pris à la SOURCE et non recopié : ce que la fonction déclare
    // dans sa signature est ce que la table doit couvrir.
    const signatur = eskalationen.toString();
    for (const quelle of Object.keys(ESKALATION_REGEL)) {
      expect(signatur, `\`${quelle}\` n'est plus un paramètre d'eskalationen`)
        .toContain(quelle);
    }
    expect(Object.keys(ESKALATION_REGEL)).toHaveLength(8);
  });

  it("chaque ligne du radar d'hier envoie à la MÊME vue qu'hier — rien n'est perdu", () => {
    // On JOUE `eskalationen` source par source, et on compare la vue qu'elle
    // écrit en dur à celle que la règle de la file déclare.
    const einzeln = {
      problemSchichten: [{ name: "X (erfunden)" }],
      lnFehlt: ["Y (erfunden)"],
      lnAbgelehnt2x: [{ title: "Z (erfunden)" }],
      bestaetigungOffen: 2, kraftstoffOffen: 2, belegeFehlen: 2,
      maNichtPlanbar: 2, todosUeberfaellig: 2,
    };
    for (const [quelle, code] of Object.entries(ESKALATION_REGEL)) {
      const E = eskalationen({ [quelle]: einzeln[quelle] });
      expect(E, `la source ${quelle} ne produit plus de ligne de radar`).toHaveLength(1);
      const r = regelVon(code);
      expect(r, `la règle ${code} n'existe pas`).toBeTruthy();
      expect(r.quellen, `la règle ${code} ne lit pas ${quelle}`).toContain(quelle);
      expect(r.ziel, `la règle ${code} n'envoie plus où ${quelle} envoyait`).toBe(E[0].ziel);
      expect(r.schwere, `la sévérité de ${quelle} a changé`).toBe(E[0].schwere);
    }
  });

  it("chaque ancre citée par D4 est une LIGNE DU REGISTRE — aucune n'est fabriquée", () => {
    for (const [nom, anker] of Object.entries(D4_ANKER))
      expect(ANKER_REGISTER.has(anker), `${nom} → ${anker} n'est pas au registre`).toBe(true);
    for (const [profil, anker] of Object.entries(BERICHT_ANKER_JE_PROFIL))
      expect(ANKER_REGISTER.has(anker), `${profil} → ${anker} n'est pas au registre`).toBe(true);
    for (const [regel, anker] of Object.entries(ENTSCHEIDUNG_ANKER))
      expect(ANKER_REGISTER.has(anker), `${regel} → ${anker} n'est pas au registre`).toBe(true);
  });

  it("`BERICHT_ZIEL` garde sa vue et gagne son ancre, profil par profil", () => {
    for (const profil of Object.keys(BERICHT_ZIEL)) {
      const z = berichtZielMitAnker(profil);
      expect(z.view, `la vue de ${profil} a changé`).toBe(BERICHT_ZIEL[profil]);
      expect(z.anker, `${profil} n'a pas d'ancre`).toBeTruthy();
    }
    // Un profil inconnu ne reçoit pas une ancre fabriquée : il garde le repli
    // de la table d'origine et RIEN de plus.
    expect(berichtZielMitAnker("kraftstoff")).toEqual({ view: "berichte", anker: null });
  });

  it("le rapport critique n'envoie pas la GF et le Teamleiter au même endroit", () => {
    const e = { regel: "bericht_kritisch", ziel: "berichte" };
    expect(zielMitAnker(e, "chefin")).toEqual({ view: "berichte", anker: "chefin-bericht-lesen" });
    expect(zielMitAnker(e, "teamleiter")).toEqual({ view: "koord", anker: "teamleiter-berichte-lesen" });
  });

  it("une règle sans ancre au registre vaut `null` — jamais une chaîne inventée", () => {
    // `schicht_problem` n'a aucune ligne au registre : le Plan du Teamleiter
    // n'a pas de geste « Problem-Schicht » enregistré. On retombe sur la vue,
    // qui est réelle, et l'ancre reste vide.
    const z = zielMitAnker({ regel: "schicht_problem", ziel: "plan" }, "teamleiter");
    expect(z.view).toBe("plan");
    expect(z.anker).toBeNull();
  });
});

describe("le monde ne se remplit jamais d'un zéro que personne n'a compté", () => {
  it("une source absente reste ABSENTE — `undefined` n'entre pas", () => {
    const w = weltFuerKoordination({ kraftstoffOffen: undefined, belegeFehlen: 0 });
    expect("kraftstoffOffen" in w).toBe(false);
    expect(w.belegeFehlen).toBe(0);
  });

  it("`null` entre TEL QUEL — « j'ai regardé et je ne sais pas » se dit", () => {
    const w = weltFuerKoordination({ maNichtPlanbar: null });
    expect("maNichtPlanbar" in w).toBe(true);
    expect(w.maNichtPlanbar).toBeNull();
  });

  it("et la file rend « nicht gemessen », pas « aucun »", () => {
    const f = entscheidungenFuer("teamleiter", weltFuerKoordination({ jetzt: JETZT }));
    const kraftstoff = f.find((e) => e.regel === "kraftstoff_offen");
    expect(kraftstoff.nichtGemessen).toBe(true);
    expect(kraftstoff.anzahl, "un inconnu compté zéro est un mensonge").toBeNull();
    expect(kraftstoff.text).toContain(NICHT_GEMESSEN);
  });

  it("aucun écran de coordination n'écrit une source que personne ne lit", () => {
    // Un nom de source mal orthographié se lirait comme une absence, et
    // l'écran dirait « nicht gemessen » sans que rien ne l'explique.
    expect(unbekannteQuellen(welt())).toEqual([]);
  });

  it("ce cockpit ne recâble plus `bestaetigungOffen` à zéro", () => {
    // On juge le CODE, pas le commentaire qui raconte le défaut : la ligne
    // « bestaetigungOffen: 0 » a le droit d'être citée en toutes lettres dans
    // l'explication qui dit pourquoi elle est partie.
    const code = TL.split(/\r?\n/).filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(code, "le zéro écrit en dur est revenu").not.toMatch(/bestaetigungOffen:\s*0\b/);
    expect(code, "la source des confirmations n'est pas lue").toContain("useUnbestaetigt(week)");
  });
});

describe("① le radar, le Digest et le tableau sont des VUES de la MÊME file", () => {
  it("le radar rend les faits mesurés et garde les muets à part", () => {
    const r = radarSicht("teamleiter", welt());
    expect(r.gelesen).toBe(true);
    expect(r.fakten.map((e) => e.id).sort()).toEqual([ID_EINWEISUNG, ID_UNBESTAETIGT].sort());
    expect(r.stumm.length, "les sources muettes ont disparu de l'écran").toBeGreaterThan(0);
    for (const e of r.stumm) expect(e.nichtGemessen).toBe(true);
  });

  it("file NON LUE n'est pas file VIDE — `null` ≠ `[]`", () => {
    expect(fileGelesen(null)).toBe(false);
    expect(radarSicht("teamleiter", null).gelesen).toBe(false);
    expect(digestSicht("chefin", null).gelesen).toBe(false);
    expect(abteilungsSicht("teamleiter", null).gelesen).toBe(false);
    expect(faktenIds("teamleiter", null, "ln_fehlt"), "une file non lue rend null").toBeNull();
  });

  it("« Heute zuerst » suit l'urgence de la file, plus le plus grand nombre", () => {
    const d = digestSicht("chefin", welt());
    // Trois Schichten non confirmées contre UNE Einweisung manquante : le tri
    // par le nombre aurait mis les trois devant. La file met devant ce qui
    // part le 21.09 à 06 h sans Einweisung signée.
    expect(d.zuerst.id).toBe(ID_EINWEISUNG);
    expect(d.zuerst.anzahl).toBe(1);
  });

  it("le Digest garde ses quatre lignes hors file, et ne les compte que mesurées", () => {
    expect(DIGEST_AUSSERHALB.map((z) => z.schluessel)).toEqual([
      "dokAb", "baustellenMinus", "baustellenOhneErloes", "matUeberfaellig",
    ]);
    const mit = digestSicht("chefin", welt(), { dokAb: 4, baustellenMinus: 0, matUeberfaellig: 2 });
    expect(mit.ausserhalb.map((z) => z.schluessel)).toEqual(["dokAb", "matUeberfaellig"]);
    // Une source hors file non mesurée ne devient pas une ligne à zéro.
    expect(digestSicht("chefin", welt(), {}).ausserhalb).toEqual([]);
    expect(digestSicht("chefin", welt(), { dokAb: undefined }).ausserhalb).toEqual([]);
  });

  it("④ le tableau par Abteilung range les faits par leur PROPRIÉTAIRE", () => {
    const a = abteilungsSicht("teamleiter", welt());
    expect(a.gelesen).toBe(true);
    expect(a.jeRolle.get("einsatzleiter").fakten.map((e) => e.id).sort())
      .toEqual([ID_EINWEISUNG, ID_UNBESTAETIGT].sort());
    expect(faktenDerAbteilung("teamleiter", welt(), "lnb")).toEqual([]);
    expect(faktenDerAbteilung("teamleiter", null, "lnb"), "non lu ≠ vide").toBeNull();
  });
});

describe("⑤ une carte du Zahlen-Cockpit cite un fait, elle ne le recopie pas", () => {
  it("les quatre cases appariées le sont sur la MÊME source", () => {
    expect(Object.keys(KACHEL_REGEL)).toEqual([
      "einsatzleiter|nicht bestätigt",
      "kraftstoff|offene Anfragen",
      "kraftstoff|Belege fehlen",
      "verwaltung|nicht planbar",
    ]);
    for (const [cle, code] of Object.entries(KACHEL_REGEL)) {
      const [, label] = cle.split("|");
      const r = regelVon(code);
      expect(r, `${cle} → ${code} n'est pas une règle`).toBeTruthy();
      expect(label.length).toBeGreaterThan(0);
    }
  });

  it("les deux cases du LN-Management restent NON appariées, et c'est mesuré", () => {
    // « N offen » compte des lignes, `ln_fehlt` des chantiers ; « abgelehnt »
    // compte tous les refus, `ln_abgelehnt` ceux qui ont franchi le seuil.
    // Les apparier serait le mensonge, pas l'inverse.
    expect(kachelRegel("lnb", "abgelehnt")).toBeNull();
    expect(kachelRegel("lnb", "Baustellen-Tage mit LN-Pflicht")).toBeNull();
    expect(kachelRegel("fuhrpark", "TÜV fällig")).toBeNull();
  });

  it("l'identifiant cité par une case est celui de la file, à la lettre", () => {
    expect(ankerFuerRegel("chefin", welt(), "schicht_unbestaetigt")).toBe(ID_UNBESTAETIGT);
    // Rien à citer ne prétend rien : une chaîne vide, pas un identifiant creux.
    expect(ankerFuerRegel("chefin", welt(), "ln_fehlt")).toBe("");
  });
});

// ============================================================
//  SECOND ÉTAGE — LES ÉCRANS RENDUS, ET LA PORTE JOUÉE.
//  Recette : `21.09!AC23`.
// ============================================================

const rendreRadar = (profil = "teamleiter", w = welt()) => {
  const r = radarSicht(profil, w);
  return renderToStaticMarkup(createElement(EntscheidungsSicht, {
    gelesen: r.gelesen, fakten: r.fakten, stumm: r.stumm, profil,
    istErreichbar: () => true, onOeffnen: () => {},
    listenKlasse: "kf-liste esk-liste", ankerBasis: D4_ANKER.koordination,
    leerText: "Keine Eskalation — alles im grünen Bereich.",
  }));
};

const LEER_KO = { todos: [], todoOrganisationAkzeptieren: async () => {},
  todoOrganisationZurueckziehen: async () => {} };

const rendreUeberwachung = (props = {}) => renderToStaticMarkup(createElement(
  QueryClientProvider, { client: queryClient },
  createElement(UeberwachungTab, {
    ko: { ...LEER_KO, todos: [{ id: "t1", titel: "A (erfunden)",
      besitzerRolle: "einsatzleiter", status: "offen" }] },
    toast: null, akteur: "teamleiter", ...props,
  })));

const rendreZahlenCockpit = (w = welt()) => renderToStaticMarkup(createElement(ZahlenCockpit, {
  zahlen: {
    kennzahlen: gfKennzahlen({ erloese: 0, lohn: 0, kraftstoff: 0, kfzKosten: 0, verwaltungKosten: 0 }),
    kacheln: abteilungsKacheln({ einsatz: { schichten: 5, unbestaetigt: 3 } }),
    stundenJeName: new Map(), fuelModus: {},
    digest: { unbestaetigt: 3, belegeFehlen: 0, dokAb: 4, maNichtPlanbar: 0,
      baustellenMinus: 0, baustellenOhneErloes: 0, lnOffen: 0, matUeberfaellig: 0 },
  },
  mitarbeiter: [], noten: {}, ko: {}, akteur: "chefin", oeffne: () => {}, welt: w,
}));

describe("② chaque entrée rendue porte les sept choses que le concept exige", () => {
  it("le radar montre cause, chantier, Schicht, Frist, responsable, preuve et impact", () => {
    const html = rendreRadar();
    expect(html).toContain("Einweisung fehlt vor Schicht");
    expect(html, "la cause manque")
      .toContain("Die Schicht beginnt, ohne dass die Einweisung unterschrieben vorliegt.");
    expect(html, "le chantier manque").toContain("Flapo");
    expect(html, "la Schicht manque").toContain(SID);
    expect(html, "le responsable manque").toContain("Einsatzleitung");
    expect(html, "la couche de preuve manque").toContain(">Plan<");
    expect(html, "la source de la preuve manque").toContain("einweisungFehlt");
    expect(html, "l'auteur de la preuve manque").toContain("Dispo (erfunden)");
    expect(html, "l'impact manque").toContain("Sicherheit");
    expect(html, "l'action directe manque").toContain("Öffnen");
  });

  it("l'identifiant du fait est posé sur la carte, et l'ancre sur la zone", () => {
    const html = rendreRadar();
    expect(html).toContain(`data-entscheidung="${ID_EINWEISUNG}"`);
    expect(html).toContain('data-regel="einweisung_fehlt"');
    expect(html).toContain(`data-anker="${D4_ANKER.koordination}-liste"`);
    expect(html).toContain(`data-anker="${D4_ANKER.koordination}-oeffnen"`);
  });

  it("la liste garde le nom que la feuille peint — `kf-liste esk-liste`", () => {
    expect(rendreRadar()).toContain('class="kf-liste esk-liste"');
    // et l'écran la monte bien sous ce nom, dans le bloc du radar
    const i = TL.indexOf('tt("ESKALATIONEN & RADAR")');
    expect(i, "le bloc ESKALATIONEN & RADAR a disparu").toBeGreaterThan(0);
    const bloc = TL.slice(i, TL.indexOf("/>", TL.indexOf("<EntscheidungsSicht", i)) + 2);
    expect(bloc).toContain("<EntscheidungsSicht");
    expect(bloc).toContain('listenKlasse="kf-liste esk-liste"');
  });

  it("un bouton qui refuse dit pourquoi", () => {
    const html = renderToStaticMarkup(createElement(EntscheidungsSicht, {
      gelesen: true, fakten: radarSicht("teamleiter", welt()).fakten, stumm: [],
      profil: "teamleiter", istErreichbar: () => false, onOeffnen: () => {},
    }));
    expect(html).toContain("Dieser Schirm ist für dein Profil nicht freigegeben.");
    expect(html).toContain("disabled");
  });

  it("un vide ne se dit rassurant que si aucune source ne s'est tue", () => {
    const tout = { jetzt: JETZT, akten: [] };
    for (const q of ["problemSchichten", "lnFehlt", "lnAbgelehnt2x", "einweisungFehlt",
      "kontrolleOffen", "abwesenheitOffen", "materialNichtBereit", "unterkunftFehlt",
      "berichtKritisch", "todosBlockiert",
      // 01.10.2026 — CE CAS ÉTAIT ROUGE SUR LA TÊTE AVANT S1 ET S2, et pour une
      // bonne raison : la fusion de L3 (Wortlaut 266) a ajouté SIX sources au
      // Postfach, et ce monde n'en nommait aucune. Le radar avait raison de
      // refuser de dire « Keine Eskalation » : six sources s'étaient tues, et le
      // Teamleiter atteint pourtant la vue « ln ». « Tout mesuré » n'était plus
      // vrai. La garde ne faiblit donc pas, c'est le MONDE qui se complète, et
      // une liste vide EST une réponse.
      //
      // Les deux agents du 01.10 ont réparé ce même rouge chacun de son côté, et
      // chacun a ajouté SA source à la fin : la fusion garde les deux listes en
      // une seule, sans doublon. Celle du registre des obligations (S1) et celle
      // de la Vorschau d'une échéance (S2) sont les deux dernières.
      "lnScanOhneZuordnung", "lnFreigabeOhneEmpfaenger", "lnUnterschriftFehlt",
      "lnRuecklaufZuPruefen", "lnZuordnungAbweichung", "lnLeistungOhneNachweis",
      // 01.10.2026 · concept LN digital §3.2 et §3.5 (agent L4) : la demande de
      // correction du terrain et du client, troisième source du jour dans cette
      // même liste. Même raison que les autres, et même garde : ce cas a rougi
      // tout seul quand la règle est arrivée, et c'est exactement ce qu'on lui
      // demande de faire.
      // 01.10.2026 · les deux sources du registre des non-conformités (mission S5,
      // réforme R13) : une vérification d'efficacité due, et une échéance de mesure
      // dépassée. Cinquième et sixième source ajoutées à ce monde le même jour.
      "pflichtVorEinsatz", "nachweisLaeuftAb", "lnKorrekturAngefordert",
      "nkWirksamkeitOffen", "nkFristUeberschritten",
      // 01.10.2026 · K3 du Datencenter : la veille des documents
      // (`dokumentAuffaelligkeiten`, règle `dokument_auffaelligkeit`, vue
      // « datencenter » que le Teamleiter atteint). Ce cas a rougi seul quand
      // la règle est arrivée : la garde tient, le monde se complète.
      "dokumentAuffaelligkeiten",
      // 02.10.2026 · Wortlaut 368 (SMART v1 §5) : le covoiturage qui ne colle plus
      // au plan (vue « fahrgemeinschaft », que le Teamleiter atteint) et l écart
      // d heures réel du Lohn. Même cas, même raison : il a rougi seul.
      "fahrtNachPlanaenderung", "lohnIstAbweichung",
      // 07.10.2026 · clause 385 (SMART v2, lot J partie 1) : la Vorschau du
      // Fuhrpark, du Material et du Lohn. Le Teamleiter atteint « matverfolgung » :
      // ce cas a rougi seul quand la règle est arrivée, la garde tient.
      "fahrzeugTuevLaeuftAb", "fuehrerscheinLaeuftAb",
      "materialRueckgabeUeberfaellig", "monatNichtAbschliessbar"]) tout[q] = [];
    for (const q of ["bestaetigungOffen", "kraftstoffOffen", "belegeFehlen",
      "maNichtPlanbar", "todosUeberfaellig",
      // 30.09.2026 · E4 (update 16, Wortlaut 222) : le décompte du Lohn-Manager
      // non encore regardé est une source de la file comme les autres.
      "lohnAbrechnungUngesehen"]) tout[q] = 0;
    expect(rendreRadar("teamleiter", tout)).toContain("Keine Eskalation");
    // Une seule source muette, et le vide cesse d'être rassurant.
    const teilweise = { ...tout };
    delete teilweise.kraftstoffOffen;
    const html = rendreRadar("teamleiter", teilweise);
    expect(html).toContain("aber nicht jede Quelle hat geantwortet");
    expect(html).not.toContain("Keine Eskalation");
  });

  it("file non lue : l'écran le DIT, il n'annonce pas le calme plat", () => {
    const html = rendreRadar("teamleiter", null);
    expect(html).toContain("Die Warteschlange wurde nicht gelesen");
    expect(html).not.toContain("Keine Eskalation");
  });
});

describe("⑤ le MÊME identifiant dans Koordination, Digest et Zahlen-Cockpit", () => {
  /** Tous les identifiants cités par un balisage, quel que soit le nombre
   *  d'identifiants dans un même attribut (une case qui en compte plusieurs
   *  les sépare par une espace). */
  const zitierteIds = (html) => new Set(
    [...html.matchAll(/data-entscheidung="([^"]+)"/g)]
      .flatMap((m) => m[1].split(/\s+/)).filter(Boolean));

  it("les trois écrans citent `schicht_unbestaetigt:gesamt`, à la lettre", () => {
    const radar = zitierteIds(rendreRadar("chefin"));
    const cockpit = rendreZahlenCockpit();
    const ueberwachung = zitierteIds(rendreUeberwachung({ welt: welt() }));
    expect(radar.has(ID_UNBESTAETIGT), "le radar ne cite pas le fait").toBe(true);
    expect(zitierteIds(cockpit).has(ID_UNBESTAETIGT),
      "le Digest ou la tuile ne cite pas le fait").toBe(true);
    expect(ueberwachung.has(ID_UNBESTAETIGT),
      "le filtre par Abteilung ne cite pas le fait").toBe(true);
    // Et la TUILE du dashboard le cite sur sa métrique, pas seulement le digest.
    expect(cockpit).toContain(`data-regel="schicht_unbestaetigt" data-entscheidung="${ID_UNBESTAETIGT}"`);
    // LE FAIT DE LA RECETTE AUSSI : `21.09!AC23` est cité par les trois.
    expect(radar.has(ID_EINWEISUNG)).toBe(true);
    expect(zitierteIds(cockpit).has(ID_EINWEISUNG)).toBe(true);
    expect(ueberwachung.has(ID_EINWEISUNG)).toBe(true);
  });

  it("les cases sans règle n'en reçoivent pas une fabriquée", () => {
    const cockpit = rendreZahlenCockpit();
    const i = cockpit.indexOf("DASHBOARDS JE ABTEILUNG");
    expect(i, "le bloc des tuiles a disparu").toBeGreaterThan(-1);
    const iLn = cockpit.indexOf("LN-Management", i);
    const iMat = cockpit.indexOf("Materialwirtschaft", iLn);
    expect(iLn, "la tuile du LN-Management a disparu").toBeGreaterThan(-1);
    expect(iMat).toBeGreaterThan(iLn);
    // Les deux cases du LN-Management comptent autre chose que les règles du
    // même nom : elles restent muettes, et c'est le point.
    expect(cockpit.slice(iLn, iMat), "une tuile s'est inventé une règle")
      .not.toContain("data-regel=");
    // La tuile Einsatzleitung, elle, cite — la preuve que le silence des
    // autres est un choix mesuré et non une ancre oubliée.
    const iEz = cockpit.indexOf("Einsatzleitung", i);
    expect(cockpit.slice(iEz, cockpit.indexOf("Kraftstoff", iEz)))
      .toContain('data-regel="schicht_unbestaetigt"');
  });

  it("le Digest garde sa ligne hors file, sous son titre, et la marque comme telle", () => {
    const cockpit = rendreZahlenCockpit();
    expect(cockpit).toContain("Nicht in der Warteschlange");
    expect(cockpit).toContain('data-ausserhalb="dokAb"');
    expect(cockpit).toContain("4 Dokumente laufen ab oder sind abgelaufen");
  });

  it("les deux zones du cockpit portent leur ancre du registre", () => {
    const cockpit = rendreZahlenCockpit();
    expect(cockpit).toContain(`data-anker="${D4_ANKER.digest}"`);
    expect(cockpit).toContain(`data-anker="${D4_ANKER.kacheln}"`);
    expect(cockpit).toContain(`data-anker="${D4_ANKER.digest}-zuerst"`);
    expect(cockpit).toContain(`data-anker="${D4_ANKER.digest}-ausserhalb"`);
  });

  it("monté sans monde, le cockpit dit que la file n'a pas été lue", () => {
    const html = rendreZahlenCockpit(null);
    expect(html).toContain("Die Warteschlange wurde nicht gelesen");
    expect(html, "un monde absent ne devient pas un calme plat")
      .not.toContain("Alles im grünen Bereich");
  });
});

describe("④ l'Überwachung garde ses tâches, et son tableau filtre la file", () => {
  it("les quatre colonnes de tâches et la porte vers ALLE AUFGABEN restent", () => {
    const html = rendreUeberwachung({ welt: welt() });
    expect(html).toContain("ÜBERWACHUNG — ALLE ABTEILUNGEN");
    expect(html).toContain("ÜBERWACHUNG — ZUGEWIESENE AUFGABEN");
    expect(html).toContain('<tr class="klickbar"');
    expect(html).toMatch(/<td class="r mono" data-lbl="offen">1<\/td>/);
  });

  it("la cinquième colonne est un filtre de la file, et elle porte son ancre", () => {
    const html = rendreUeberwachung({ welt: welt() });
    expect(html).toContain(`data-anker="${D4_ANKER.abteilungen}-filter"`);
    expect(html).toContain('data-regel-rolle="einsatzleiter"');
    expect(html).toContain("Die Fakten dieser Abteilung aus der Warteschlange zeigen.");
  });

  it("sans monde, la colonne dit « nicht gemessen » — jamais zéro", () => {
    const html = rendreUeberwachung();
    expect(html).toContain(NICHT_GEMESSEN);
    expect(html).not.toContain(`data-anker="${D4_ANKER.abteilungen}-filter"`);
  });

  it("les deux sections portent leur ancre du registre", () => {
    const html = rendreUeberwachung({ welt: welt() });
    expect(html).toContain(`data-anker="${D4_ANKER.abteilungen}"`);
    expect(html).toContain(`data-anker="${D4_ANKER.zugewiesen}"`);
  });
});

// ============================================================
//  LA PORTE DU REGISTRE DES DÉCISIONS — JOUÉE POUR DE VRAI.
// ============================================================
describe("la décision nommée ferme le fait, et elle se reprend", () => {
  // JUMEAU-2 24.12 (décision relayée par COORD, 12:40 : le motif de « Schließen » est facultatif) — hier : « sans motif, la PORTE refuse ».
  it("sans motif, la porte ferme quand même : l'acte dit « ohne Angabe », il reste daté et signé", async () => {
    await koordinationRepository.entscheidungSchliessen({ id: ID_EINWEISUNG, grund: "   ", wer: "teamleiter" });
    const S = await sGet(KOORD_KEY, null);
    expect(S.entscheidungen).toHaveLength(1);
    expect(S.entscheidungen[0]).toMatchObject({ id: ID_EINWEISUNG, grund: "ohne Angabe", wer: "teamleiter" });
    expect(S.entscheidungen[0].zeit).toBeTruthy();
  });

  it("avec son motif, le fait quitte la file — et la CAUSE reste écrite", async () => {
    const grund = "Schicht storniert — Kunde hat abgesagt (erfunden)";
    await koordinationRepository.entscheidungSchliessen({
      id: ID_EINWEISUNG, grund, wer: "teamleiter", regel: "einweisung_fehlt",
      sid: SID, baustelle: "Flapo", besitzer: "einsatzleiter", ziel: "plan",
      text: "Einweisung fehlt vor Schicht",
    });
    const S = await sGet(KOORD_KEY, null);
    expect(S.entscheidungen).toHaveLength(1);
    expect(S.entscheidungen[0].grund).toBe(grund);
    expect(S.entscheidungen[0].sid).toBe(SID);
    // La file, relue avec ce registre, ne produit plus ce fait.
    const nachher = radarSicht("teamleiter", welt({ akten: S.entscheidungen }));
    expect(nachher.fakten.map((e) => e.id)).not.toContain(ID_EINWEISUNG);
    expect(nachher.fakten.map((e) => e.id)).toContain(ID_UNBESTAETIGT);
  });

  it("la même décision ne s'écrit pas deux fois en silence", async () => {
    const a = { id: ID_EINWEISUNG, grund: "erster Grund (erfunden)", wer: "teamleiter" };
    await koordinationRepository.entscheidungSchliessen(a);
    await expect(koordinationRepository.entscheidungSchliessen({
      ...a, grund: "zweiter Grund (erfunden)",
    })).rejects.toThrow(/bereits/);
    const S = await sGet(KOORD_KEY, null);
    expect(S.entscheidungen).toHaveLength(1);
    expect(S.entscheidungen[0].grund).toBe("erster Grund (erfunden)");
  });

  it("le geste laisse sa ligne au journal, avec son motif", async () => {
    await koordinationRepository.entscheidungSchliessen({
      id: ID_EINWEISUNG, grund: "Grund (erfunden)", wer: "teamleiter",
      regel: "einweisung_fehlt", sid: SID, besitzer: "einsatzleiter",
    });
    const log = await verlaufListe();
    const zeile = log.find((l) => l.aktion === "entscheidung_geschlossen");
    expect(zeile, "la décision est muette").toBeTruthy();
    expect(zeile.grund).toBe("Grund (erfunden)");
    expect(zeile.ref).toBe(ID_EINWEISUNG);
  });

  it("l'Abteilung qui attendait reçoit sa cloche, avec le motif", async () => {
    await koordinationRepository.entscheidungSchliessen({
      id: ID_EINWEISUNG, grund: "Grund (erfunden)", wer: "teamleiter",
      besitzer: "einsatzleiter", ziel: "plan", text: "Einweisung fehlt vor Schicht",
    });
    const liste = await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" });
    const n = liste.find((x) => x.id === `entscheidung:${ID_EINWEISUNG}:geschlossen`);
    expect(n, "personne n'apprend que le fait est tranché").toBeTruthy();
    expect(n.text).toContain("Grund (erfunden)");
  });

  it("le chemin de retour existe, il exige son motif, et il n'efface pas l'histoire", async () => {
    await koordinationRepository.entscheidungSchliessen({
      id: ID_EINWEISUNG, grund: "Grund (erfunden)", wer: "teamleiter",
      besitzer: "einsatzleiter",
    });
    await expect(koordinationRepository.entscheidungZuruecknehmen({
      id: ID_EINWEISUNG, grund: "", wer: "chefin",
    })).rejects.toThrow(/Begründung/);
    await koordinationRepository.entscheidungZuruecknehmen({
      id: ID_EINWEISUNG, grund: "Irrtum (erfunden)", wer: "chefin",
    });
    const S = await sGet(KOORD_KEY, null);
    expect(S.entscheidungen).toEqual([]);
    // Le fait revient, parce que sa règle le produit encore.
    expect(radarSicht("teamleiter", welt({ akten: S.entscheidungen })).fakten
      .map((e) => e.id)).toContain(ID_EINWEISUNG);
    // Et ce qui a été décidé hier reste lisible au journal.
    const log = await verlaufListe();
    const zeile = log.find((l) => l.aktion === "entscheidung_wieder_geoeffnet");
    expect(zeile).toBeTruthy();
    expect(zeile.details.frueherGrund).toBe("Grund (erfunden)");
  });

  it("l'écran ne double plus la trace de la porte", () => {
    const EF = fs.readFileSync(path.join(ici, "..", "components", "Entscheidungsfeld.jsx"), "utf8");
    const i = EF.indexOf("onEntscheidungSchliessen(");
    expect(i).toBeGreaterThan(0);
    expect(koerperAb(EF, i), "deux lignes au journal pour un seul geste")
      .not.toContain('aktion: "entscheidung_geschlossen"');
  });

  it("le code du retour a son libellé — sinon le journal sort en allemand brut", async () => {
    const { AKTION_LABEL } = await import("../../verlauf/aktionen.js");
    expect(AKTION_LABEL.entscheidung_wieder_geoeffnet).toBeTruthy();
  });
});

describe("le Digest et le Zahlen-Cockpit montent bien la file", () => {
  it("le cockpit de la GF lit la file et ne recopie plus ses quatre lignes", () => {
    expect(GF).toContain("digestSicht(");
    // S5 (24.12) : la liste ne se montre qu'une fois par page, dans le Kompass ; le Digest y ramène avec le même nombre.
    expect(GF.split("<Kompass ").length - 1).toBe(1); expect(GF).not.toContain("<EntscheidungsSicht"); expect(GF).toContain("-zur-liste`}");
    // Les phrases des quatre lignes REPRISES par la file ne sont plus écrites
    // à la main dans cet écran.
    expect(GF).not.toContain('text: "Schicht(en) nicht bestätigt"');
    expect(GF).not.toContain('text: "Tankbeleg(e) fehlen"');
    expect(GF).not.toContain('text: "Mitarbeiter nicht planbar"');
    expect(GF).not.toContain('text: "Baustelle(n) ohne LN"');
  });
});
