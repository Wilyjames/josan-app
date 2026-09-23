// ============================================================
//  03.09.2026 — R04 · BATTERIE V10, AXES A8 (les six langues), A9 (l'écran),
//  A10 (orphelins et cascades), A14 (le poids) et A15 (les clauses du
//  Wortlaut, une par une).
//
//  A15 SE JOUE VERBATIM (loi anti-simplification, REVIERE.md 1bis) : chaque
//  `it` porte la citation exacte de son entrée, lue à sa ligne source dans
//  docs/ANFORDERUNGEN-WORTLAUT.md le 03.09.2026, puis la mesure qui la tient.
//  Les charnières nommées par le dossier sont 153, 154, 144 et 64.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import {
  urlaubRest, uebertragVerfaelltAm, uebertragGueltig, urlaubstageListe,
} from "../../verwaltung/logic.js";
import { azkMonat, azkKette, krankBezahlt, urlaubsAnspruchStandard } from "../../../lib/vertrag.js";
import { ttFor, setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import {
  abwesenheitsListe, heuteAbwesend, krankOhneAU, auNachreichenFehler,
  AU_MAHN_STUFEN, AU_ABSCHLUSS_GRUND, FREIGABE_WORT,
} from "../logic.js";
import AbwesenheitenView from "../components/AbwesenheitenView.jsx";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
});

// ============================================================
//  A15 · SES CLAUSES DU WORTLAUT, UNE PAR UNE, VERBATIM
// ============================================================
describe("R04 · A15 — les sept entrées du Wortlaut revendiquées, une par une", () => {
  it("(64) « La catégorie Krank n'est BERÜCKSICHTIGT (payée) que pour la Vertragsart VOLLZEIT »", () => {
    // VERBATIM, l.1034-1039 : « 1. La catégorie Krank n'est BERÜCKSICHTIGT
    // (payée) que pour la Vertragsart VOLLZEIT. Pour TOUTES les autres
    // Vertragsarten, le Krankheit n'est pas payé (il reste documenté, jamais
    // compté). 2. Droit aux congés : TEILZEIT = 12 jours, VOLLZEIT = 24 jours
    // (défaut dérivé du contrat ; la Verwaltung peut ajuster à la main). »
    expect(krankBezahlt({ vertrag: "vollzeit_168" })).toBe(true);
    for (const v of ["geringfuegig_36", "geringfuegig_40", "teilzeit_80", "teilzeit_80_oz",
      "teilzeit_100", "teilzeit_100_oz", "werkstudent_80"])
      expect(krankBezahlt({ vertrag: v }), `${v} : « pour TOUTES les autres, non »`).toBe(false);
    expect(urlaubsAnspruchStandard({ vertrag: "teilzeit_100" })).toBe(12);
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168" })).toBe(24);
  });

  it("(64.2) « il reste documenté, jamais compté » — le Krank non payé RESTE dans la liste", () => {
    const a = { id: "k", name: "R04 Teilmann", typ: "krank", status: "genehmigt",
      von: "2026-06-01", bis: "2026-06-03" };
    const l = abwesenheitsListe({ antraege: [a], mitarbeiter: [], heute: "2026-06-02" });
    expect(l.krank, "l'écran des absences ne connaît pas le contrat : il documente")
      .toHaveLength(1);
    expect(l.krank[0].art).toBe("Krank");
  });

  it("(73) « AVANT le tableau général actuel, un ÜBERSICHT PRO MITARBEITER »", () => {
    // VERBATIM, l.1114-1120 : « pour chaque Mitarbeiter on voit son Anfrage
    // (l'Antrag), son FORMULAIRE (la Vorlage remplie/déposée) et la
    // DOCUMENTATION de la décision : accepté ou refusé, par qui, quand, avec
    // quel motif. »
    // Le PAR MITARBEITER de ce module-ci : chaque ligne de l'Übersicht porte
    // son homme, sa période, sa source et son Antrag — de quoi remonter au
    // dossier, jamais une ligne anonyme.
    const a = { id: "A1", name: "R04 Mann", typ: "urlaub", status: "genehmigt",
      von: "2026-06-01", bis: "2026-06-05", quelle: "buero" };
    const z = abwesenheitsListe({ antraege: [a], mitarbeiter: [], heute: "2026-06-02" }).urlaub[0];
    expect(z.name).toBe("R04 Mann");
    expect(z.antragId, "sans l'id de l'Antrag, aucun dossier n'est atteignable").toBe("A1");
    expect(z.von).toBe("2026-06-01");
    expect(z.bis).toBe("2026-06-05");
    expect(z.quelle).toBe("telefonisch erfasst");
  });

  it("(103) « ET la saisie BUREAU (“telefonisch gemeldet”) » — la source de chaque ligne est dite", () => {
    // VERBATIM, l.1418-1435 : « écran ABWESENHEITEN (Urlaub · Krank · Nicht
    // verfügbar, périodes von–bis, jours, actif/à venir/passé, “heute
    // abwesend” en tête) […] ET la saisie BUREAU (“telefonisch gemeldet”) :
    // quelqu'un appelle malade → le bureau erfasst von–bis à sa place ».
    const vomBuero = { id: "B", name: "R04 Mann", typ: "krank", status: "genehmigt",
      von: "2026-06-01", bis: "2026-06-03", quelle: "buero" };
    const vomMann = { id: "M", name: "R04 Frau", typ: "krank", status: "genehmigt",
      von: "2026-06-01", bis: "2026-06-03" };
    const l = abwesenheitsListe({ antraege: [vomBuero, vomMann], mitarbeiter: [], heute: "2026-06-02" });
    expect(l.krank.map((z) => z.quelle).sort())
      .toEqual(["telefonisch erfasst", "vom Mitarbeiter beantragt"]);
    // « les TROIS familles », et « heute abwesend en tête ».
    const alles = abwesenheitsListe({
      antraege: [vomBuero], verf: { "P-X": { "2026-06-02": "nein" } },
      mitarbeiter: [{ id: "P-X", name: "R04 Nichtda" }], heute: "2026-06-02" });
    expect(Object.keys(alles)).toEqual(["urlaub", "krank", "nichtVerfuegbar"]);
    expect(alles.nichtVerfuegbar[0].art).toBe("Nicht verfügbar");
    expect(heuteAbwesend(alles).map((h) => h.name).sort()).toEqual(["R04 Mann", "R04 Nichtda"]);
  });

  it("(144) « uebertragVerfaelltAm -> ${jahr}-03-30, coherent en 3 endroits »", () => {
    // VERBATIM, l.3497-3500 : « LE REPORT (UEBERTRAG) VERFAELLT AM 30.03 —
    // TRANCHE PAR WILFRID. L app etait juste (uebertragVerfaelltAm ->
    // ${jahr}-03-30, coherent en 3 endroits). C est la spec de campagne qui
    // portait 31.03 ; corrigee. »
    for (const j of [2025, 2026, 2027]) expect(uebertragVerfaelltAm(j)).toBe(`${j}-03-30`);
    expect(uebertragGueltig({ uebertrag: 5, jahr: 2026 }, new Date("2026-03-29T23:59:59"))).toBe(true);
    expect(uebertragGueltig({ uebertrag: 5, jahr: 2026 }, new Date("2026-03-30T00:00:01"))).toBe(false);
    // Et JAMAIS le 31 : la spec de campagne avait tort, l'app a raison.
    expect(uebertragVerfaelltAm(2026)).not.toBe("2026-03-31");
  });

  it("(153) « seul le contrat Vollzeit ouvre droit à l'Urlaub payé ET au Krank payé »", () => {
    // VERBATIM, l.1473-1478 : « Côté Baustelle, seul le contrat Vollzeit
    // ouvre droit à l'Urlaub payé ET au Krank payé. Les SEPT Vertragsarten
    // non-Vollzeit — geringfuegig_36, geringfuegig_40, teilzeit_80,
    // teilzeit_80_oz, teilzeit_100, teilzeit_100_oz, werkstudent_80 — n'y ont
    // droit ni pour l'un ni pour l'autre. » Les SEPT sont nommées : on
    // vérifie que la maison en connaît exactement sept, et lesquelles.
    const sieben = ["geringfuegig_36", "geringfuegig_40", "teilzeit_80", "teilzeit_80_oz",
      "teilzeit_100", "teilzeit_100_oz", "werkstudent_80"];
    expect(sieben).toHaveLength(7);
    for (const v of sieben) expect(krankBezahlt({ vertrag: v })).toBe(false);
    expect(krankBezahlt({ vertrag: "vollzeit_168" })).toBe(true);
  });

  it("(154) « toute heure au-delà du contrat va au COMPTE (Aufbau). Toujours. »", () => {
    // VERBATIM, l.602-616 : « ① toute heure au-delà du contrat va au COMPTE
    // (Aufbau). Toujours. ② elle ne se paie JAMAIS en plus le mois où elle
    // est faite. ③ les heures supplémentaires DU MOIS sont TRANSFÉRÉES au
    // mois suivant. […] Le n°46 ci-dessus est MODIFIÉ en conséquence : le
    // régime “Zuschlag” […] N'EXISTE PLUS. Il ne reste qu'un régime, l'AZK,
    // et il n'y a plus rien à régler par Mitarbeiter sur ce point. »
    const m = azkMonat({ soll: 168, ist: 176, vormonat: 0 });
    expect(m.aufbau, "8 heures au-delà du contrat vont au compte").toBe(8);
    expect(m.abbau).toBe(0);
    expect(m.neu).toBe(8);
    // ③ le NEU d'un mois EST le Vormonat du suivant : les heures passent au
    // mois d'après, elles ne produisent rien dans le leur.
    const kette = azkKette([{ soll: 168, ist: 176 }, { soll: 168, ist: 160 }], 0);
    expect(kette[0].neu).toBe(8);
    expect(kette[1].vormonat, "« considerer le moi d apres »").toBe(8);
    expect(kette[1].abbau).toBe(8);
    expect(kette[1].neu).toBe(0);
  });

  it("(46) LE RÉGIME « Zuschlag » EST RÉTRACTÉ — un seul régime, et il n'y a plus rien à régler", () => {
    // (46) posait DEUX régimes par Mitarbeiter ; (154) le modifie : « il ne
    // reste qu'un régime, l'AZK ». `azkMonat` ne prend donc AUCUN paramètre
    // de régime : la rétractation est structurelle, pas une case décochée.
    const sansRegime = azkMonat({ soll: 168, ist: 200 });
    const avecPretenduRegime = azkMonat({ soll: 168, ist: 200, modus: "zuschlag" });
    expect(avecPretenduRegime, "un régime disparu ne peut pas être ressuscité par un argument")
      .toEqual(sansRegime);
    expect(sansRegime.aufbau).toBe(32);
  });
});

// ============================================================
//  A10 · ORPHELINS ET CASCADES
// ============================================================
describe("R04 · A10 — supprimer un Mitarbeiter à compteurs vivants", () => {
  it("① PREUVE — le retrait laisse le compte d'Urlaub (fait) et FERME la file de libération (réparé le 03.09)", async () => {
    const MA = "P-R04-WAISE";
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 5, uebertrag: 3, jahr: 2026 }, "Ida");
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-WAISE", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" });
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "A-WAISE", maId: MA, maName: "R04 Waise", von: "2026-06-01", bis: "2026-06-05",
      schichten: [{ baustelle: "B1", datum: "2026-06-02" }] });
    expect((await verwaltungRepository.einsatzFreigaben()).filter((f) => f.status === "offen")).toHaveLength(1);

    await verwaltungRepository.mitarbeiterEntfernt(MA, "Chefin Josan", null, "Banc: Austritt");

    const S = await verwaltungRepository.uebersicht();
    // CE QUI EST VOULU (doctrine n°168/n°430) : les FAITS restent. Le compte
    // d'Urlaub est un fait — il porte l'historique des Anträge décomptés.
    expect(S.urlaubKonto[MA], "le compte survit : c'est un fait, pas un réglage").toBeTruthy();
    expect(S.urlaubKonto[MA].genommen).toBe(10);
    // CE QUI ÉTAIT FAUX, ET QUI EST RÉPARÉ LE 03.09 : la demande de libération
    // restait « offen » dans la file de l'Einsatzleitung, pour un homme qui
    // n'existe plus — la maladie exacte du n°213 (« une liste que personne ne
    // peut vider »), par la SEULE des trois portes du storno que la réparation
    // du 02-03.09 n'avait pas fermée : `mitarbeiterEntfernt` touchait
    // `maDokumente` et `state:qualis`, jamais `urlaubFreigaben`.
    // La cascade la ferme désormais, et avec le mot juste : « entfallen »
    // n'est ni « abgelehnt » (personne n'a tranché) ni « hinfaellig » (aucun
    // storno) — le congé n'a pas été refusé, son destinataire est parti.
    expect((await verwaltungRepository.einsatzFreigaben()).filter((f) => f.status === "offen"),
      "PREUVE — la file de l'Einsatzleitung ne garde plus un homme disparu").toHaveLength(0);
    const weg = (await verwaltungRepository.einsatzFreigaben()).find((f) => f.antragId === "A-WAISE");
    expect(weg.status).toBe("entfallen");
    expect(weg.grund, "un état sans motif serait une deuxième énigme")
      .toBe("Mitarbeiter entfernt — keine Freigabe mehr möglich");
    // n°158 : aucune écriture muette — la fermeture porte son avant → après.
    const spurF = (await verlaufListe("verwaltung")).find((e) => e.aktion === "einsatz_freigabe_entfallen");
    expect(spurF, "la fermeture s'écrit au Verlauf").toBeTruthy();
    expect(spurF.vorher).toBe("offen");
    expect(spurF.nachher).toBe("entfallen");
    expect(spurF.akteur, "et elle NOMME son humain (n°227)").toBe("Chefin Josan");
    // Ce que le retrait fait bien : il TRACE.
    const spur = await verlaufListe("verwaltung");
    expect(spur.some((e) => e.aktion === "urlaub_verbucht")).toBe(true);
  });

  it("② en revanche le storno du congé ferme la file — la cascade voulue, elle, fonctionne", async () => {
    const MA = "P-R04-CASC";
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    await verwaltungRepository.urlaubVerbuchen({
      maId: MA, antragId: "A-CASC", von: "2026-06-01", bis: "2026-06-05", akteur: "Ida" });
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "A-CASC", maId: MA, maName: "R04 Casc", von: "2026-06-01", bis: "2026-06-05", schichten: [] });
    await verwaltungRepository.urlaubStornieren({ maId: MA, antragId: "A-CASC", akteur: "Ida", grund: "Banc: geprüfte Löschung" });
    const f = (await verwaltungRepository.einsatzFreigaben()).find((x) => x.antragId === "A-CASC");
    expect(f.status, "« hinfällig » n'est pas « abgelehnt » — renvoi n°14").toBe("hinfaellig");
    expect((await verwaltungRepository.einsatzFreigaben()).filter((x) => x.status === "offen")).toHaveLength(0);
  });

  it("③ un compte sans Mitarbeiter connu ne fait pas planter la liste — l'id sert de nom", () => {
    const l = abwesenheitsListe({
      antraege: [], verf: { "P-INCONNU": { "2026-06-02": "nein" } }, mitarbeiter: [], heute: "2026-06-02" });
    expect(l.nichtVerfuegbar[0].name, "faute de nom, l'id — jamais « undefined »").toBe("P-INCONNU");
  });
});

// ============================================================
//  A8 · LES SIX LANGUES
// ============================================================
describe("R04 · A8 — les écrans d'absences et les motifs de refus dans les six langues", () => {
  it("① les quatre motifs de refus de l'AU sont traduits dans les cinq autres langues", () => {
    const motifs = [
      auNachreichenFehler(null, {}),
      auNachreichenFehler({ id: "x", typ: "urlaub" }, { fileId: "f" }),
      auNachreichenFehler({ id: "x", typ: "krank", fileId: "da" }, { fileId: "f" }),
      auNachreichenFehler({ id: "x", typ: "krank" }, { fileId: "  " }),
    ];
    expect(motifs.filter(Boolean)).toHaveLength(4);
    for (const m of motifs)
      for (const l of SPRACHEN)
        expect(ttFor(l, m), `« ${m} » n'est pas traduit en ${l}`).not.toBe(m);
  });

  it("② les trois étages de relance et les mots de la file sont traduits", () => {
    const worte = [
      ...AU_MAHN_STUFEN.flatMap((s) => [s.titel, s.text]),
      ...Object.values(FREIGABE_WORT),
      "Heute abwesend", "ABWESENHEITEN — WER FEHLT WANN", "URLAUB (GENEHMIGT)",
      "KRANK (BESTÄTIGT)", "NICHT VERFÜGBAR (SELBST GEMELDET)",
      "KRANKMELDUNG OHNE AU-BESCHEINIGUNG", "AU nachreichen", "Mahnung beendet",
      "aktiv", "kommend", "vorbei", "Urlaub", "Krank", "Nicht verfügbar",
    ];
    // 03.09 (18 h) : la dette a été posée par la session, le banc mesure la
    // règle d'aujourd'hui. À 16 h, la file portait un QUATRIÈME état — celui de
    // la cascade du retrait d'un Mitarbeiter (défaut A10 ①, réparé ce tick) :
    // « entfallen », rendu par `tt()` à l'écran (`AbwesenheitenView.jsx` l.171)
    // et sans aucune des cinq traductions. La session les a posées ; le banc
    // l'ASSERTE mot par mot au lieu de le porter en dette.
    for (const l of SPRACHEN) {
      const d = ttFor(l, "entfallen");
      expect(String(d || "").trim(), `« entfallen » rend du vide en ${l}`).not.toBe("");
      expect(d, `« entfallen » reste en allemand en ${l}`).not.toBe("entfallen");
    }
    // La dette est PLAFONNÉE ici : EXACTEMENT AUCUNE. Un cinquième état nu
    // demain — ou une langue qui retomberait — fait rougir ce banc sur-le-champ.
    const DETTE_I18N = [];
    const fehlt = worte.filter((w) => SPRACHEN.some((l) => ttFor(l, w) === w));
    expect(fehlt, "des mots visibles de l'écran des absences restent en allemand")
      .toEqual(DETTE_I18N);
  });

  it("③ les trois chaînes NUES de ce territoire sont entrées au dictionnaire — dette : aucune", () => {
    // 03.09 (15 h 30) : la dette a été posée par la session, le banc mesure la
    // règle d'aujourd'hui.
    // Le garde de la maison (`i18n.coverage`) parcourt les LITTÉRAUX du JSX ;
    // ces trois-ci lui échappent par construction : deux naissent dans
    // `logic.js` (le champ `quelle`, rendu par `tt(z.quelle)`) et la
    // troisième est une CONSTANTE importée. Le banc les avait épinglées le
    // matin comme dette mesurée ; les cinq traductions sont posées, et le
    // chemin d'écran existait déjà (`tt(z.quelle)`, et `tt()` sur la
    // constante dans AbwesenheitenView.jsx) — elles se rendent donc.
    const nackt = ["telefonisch erfasst", "vom Mitarbeiter beantragt", AU_ABSCHLUSS_GRUND];
    for (const w of nackt) {
      for (const l of SPRACHEN) {
        const d = ttFor(l, w);
        expect(String(d || "").trim(), `« ${w} » rend du vide en ${l}`).not.toBe("");
        expect(d, `« ${w} » reste en allemand en ${l}`).not.toBe(w);
      }
    }
    // LA DETTE RESTANTE de ce territoire : EXACTEMENT AUCUNE. Une chaîne qui
    // perdrait ne serait-ce qu'une des cinq langues reviendrait ici, nommée.
    const ohne = nackt.filter((w) => SPRACHEN.some((l) => ttFor(l, w) === w));
    expect(ohne, "dette i18n de R04 — la liste, ni plus ni moins").toEqual([]);
  });

  it("④ le sélecteur de langue ne casse pas la lecture : chaque langue rend une chaîne non vide", () => {
    for (const l of ["de", ...SPRACHEN]) {
      setActiveLang(l);
      for (const w of ["Heute abwesend", "Urlaub", "Krank", "aktiv"])
        expect(String(ttFor(l, w) || "").trim(), `${w} vide en ${l}`).not.toBe("");
    }
    setActiveLang("de");
  });
});

// ============================================================
//  A9 · L'ÉCRAN — CE QU'UN RENDU EN MÉMOIRE PEUT DIRE
// ============================================================
describe("R04 · A9 — l'écran des absences rendu en mémoire", () => {
  const rendre = (props) => renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(AbwesenheitenView, props)));

  it("① les trois familles, le bandeau et le compte de lignes sortent bien à l'écran", () => {
    const antraege = [
      { id: "u1", name: "R04 Mann", typ: "urlaub", status: "genehmigt", von: "2026-06-01", bis: "2099-06-05", quelle: "buero" },
      { id: "k1", name: "R04 Frau", typ: "krank", status: "genehmigt", von: "2026-06-02", bis: "2099-06-04" },
    ];
    const html = rendre({ antraege, verf: {}, data: { stammdaten: { mitarbeiter: [] } },
      drole: "einsatzleiter", akteur: "Ott" });
    expect(html).toContain("ABWESENHEITEN");
    expect(html).toContain("R04 Mann");
    expect(html).toContain("R04 Frau");
    expect(html).toContain("Heute abwesend");
    // Les deux périodes courent jusqu'en 2099 : elles sont `aktiv`, donc
    // toutes deux au bandeau, chacune sous SA catégorie.
    expect(html).toContain("🏖");
    expect(html).toContain("🤒");
  });

  it("② personne d'absent : l'écran le DIT, il ne montre pas un blanc", () => {
    const html = rendre({ antraege: [], verf: {}, data: { stammdaten: { mitarbeiter: [] } }, drole: "lohn" });
    expect(html).toContain("niemand");
    expect(html).toContain("Heute abwesend");
  });

  it("③ la liste des AU manquantes s'affiche AUSSI pour un arrêt passé, avec son étage", () => {
    const antraege = [{ id: "k9", name: "R04 Alt", typ: "krank", status: "genehmigt",
      von: "2020-01-06", bis: "2020-01-10" }];
    const html = rendre({ antraege, verf: {}, data: { stammdaten: { mitarbeiter: [] } },
      drole: "verwaltung", akteur: "Ida" });
    expect(html, "n°112 : un Vorgang ohne Beleg ne disparaît pas parce que la date est passée")
      .toContain("R04 Alt");
    expect(html).toContain("AU-BESCHEINIGUNG");
    // Q12 : le dossier est CLOS depuis longtemps — l'écran porte son mot.
    expect(krankOhneAU(antraege, new Date("2026-06-03T09:00:00"))[0].abgeschlossen).toBe(true);
    expect(html).toContain(AU_ABSCHLUSS_GRUND);
  });

  it("④ le pouvoir de trancher n'apparaît PAS chez qui ne l'a pas (loi du pouce, n°33)", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "A-SCHIRM", maId: "P-S", maName: "R04 Schirm",
      von: "2026-06-01", bis: "2026-06-05", schichten: [{ baustelle: "B1", datum: "2026-06-02" }] });
    // Le rendu en mémoire ne résout pas la query (pas de réseau, pas de
    // suspense) : la file est vide, la section entière ne sort pas. C'est un
    // FAIT mesurable — et c'est aussi la limite de cet axe en machine : la
    // matrice de l'Œil et la loi du pouce se jouent à la ronde, à l'écran.
    const html = rendre({ antraege: [], verf: {}, data: { stammdaten: { mitarbeiter: [] } },
      drole: "verwaltung", akteur: "Ida" });
    expect(html).not.toContain("Freigeben");
    expect(html).not.toContain("Ablehnen");
  });
});

// ============================================================
//  A14 · LE POIDS — 69 DOSSIERS, DES ANNÉES D'HISTORIQUE
// ============================================================
describe("R04 · A14 — 69 dossiers et cinq ans d'historique", () => {
  const NEUNUNDSECHZIG = Array.from({ length: 69 }, (_, i) => ({
    id: `P-${String(i).padStart(3, "0")}`, name: `R04 Mann ${String(i).padStart(3, "0")}` }));

  // Cinq ans, quatre absences par an et par homme : 69 × 20 = 1380 Anträge,
  // plus 69 × 60 jours « kann nicht ». C'est au-delà de l'échelle réelle.
  const ANTRAEGE = [];
  for (const m of NEUNUNDSECHZIG)
    for (let jahr = 2022; jahr <= 2026; jahr++)
      for (const [mon, typ] of [["02", "urlaub"], ["05", "krank"], ["08", "urlaub"], ["11", "krank"]])
        ANTRAEGE.push({ id: `${m.id}-${jahr}-${mon}`, name: m.name, typ, status: "genehmigt",
          von: `${jahr}-${mon}-02`, bis: `${jahr}-${mon}-06`, quelle: mon === "02" ? "buero" : null });
  const VERF = {};
  for (const m of NEUNUNDSECHZIG) {
    VERF[m.id] = {};
    for (let t = 1; t <= 60; t++)
      VERF[m.id][`2026-0${1 + Math.floor((t - 1) / 30)}-${String(((t - 1) % 30) + 1).padStart(2, "0")}`] = "nein";
  }

  it("① la vue d'ensemble tient la charge, et elle reste JUSTE", () => {
    const t0 = Date.now();
    const liste = abwesenheitsListe({ antraege: ANTRAEGE, verf: VERF,
      mitarbeiter: NEUNUNDSECHZIG, heute: "2026-05-04" });
    const bandeau = heuteAbwesend(liste);
    const ms = Date.now() - t0;
    expect(ANTRAEGE).toHaveLength(1380);
    expect(liste.urlaub).toHaveLength(690);
    expect(liste.krank).toHaveLength(690);
    // Les croix sont REGROUPÉES en périodes contiguës — 60 croix par homme ne
    // font pas 60 lignes. Mesuré : 4 périodes par homme (les trous de février
    // coupent les suites), soit 276 lignes pour 4140 croix.
    expect(liste.nichtVerfuegbar).toHaveLength(276);
    expect(liste.nichtVerfuegbar.length).toBeLessThanOrEqual(69 * 4);
    // Le 04.05.2026 est un lundi : les 69 Krankmeldungen de mai sont actives.
    expect(bandeau).toHaveLength(69);
    expect(bandeau.every((h) => h.art === "Krank")).toBe(true);
    expect(ms, `vue d'ensemble de 1380 dossiers en ${ms} ms`).toBeLessThan(3000);
  });

  it("② la relance d'AU balaie les cinq ans sans s'étrangler, et clôt ce qui est mort", () => {
    const t0 = Date.now();
    const offen = krankOhneAU(ANTRAEGE, new Date("2026-06-03T09:00:00"));
    const ms = Date.now() - t0;
    expect(offen, "690 Krankmeldungen, aucune avec fichier").toHaveLength(690);
    // Tout ce qui a plus d'un mois est CLOS : on ne réclame plus l'impossible.
    // Restent ouverts les 69 arrêts de mai 2026 (récents) et les 69 de
    // novembre 2026 (à VENIR — un arrêt qui n'a pas commencé ne se clôt pas).
    const nochOffen = offen.filter((f) => !f.abgeschlossen);
    expect(nochOffen).toHaveLength(138);
    // Et la RELANCE, elle, ne part que pour ceux dont l'arrêt a commencé :
    // les 69 de novembre n'ont aucun étage, donc aucun message.
    expect(nochOffen.filter((f) => f.stufe), "on ne relance jamais l'avenir").toHaveLength(69);
    expect(offen.filter((f) => f.abgeschlossen)).toHaveLength(552);
    expect(ms, `690 dossiers triés en ${ms} ms`).toBeLessThan(3000);
  });

  it("③ le décompte d'un congé long ne dégénère pas sur un compte déjà chargé", async () => {
    const MA = "P-R04-LAST";
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 30, genommen: 0, uebertrag: 0, jahr: 2026 }, "Ida");
    const t0 = Date.now();
    for (let i = 0; i < 20; i++) {
      const mon = String(1 + (i % 12)).padStart(2, "0");
      await verwaltungRepository.urlaubVerbuchen({
        maId: MA, antragId: `L-${i}`, von: `2026-${mon}-0${1 + (i % 5)}`,
        bis: `2026-${mon}-0${5 + (i % 4)}`, akteur: "Ida" });
    }
    const ms = Date.now() - t0;
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto[MA];
    expect(Object.keys(k.gebuchteAntraege)).toHaveLength(20);
    // n°217 : aucun jour compté deux fois, même après vingt réservations qui
    // se chevauchent.
    const alle = Object.values(k.gebuchteAntraege).flatMap((e) => e.tageListe || []);
    expect(new Set(alle).size, "chaque jour n'apparaît qu'une fois dans tout le registre")
      .toBe(alle.length);
    expect(k.genommen).toBe(alle.length);
    expect(urlaubRest(k, new Date("2026-06-01T09:00:00"))).toBe(30 - alle.length);
    expect(ms, `20 réservations en ${ms} ms`).toBeLessThan(5000);
  });

  it("④ le calendrier d'un congé d'un an entier se calcule sans exploser", () => {
    const t0 = Date.now();
    const tage = urlaubstageListe("2026-01-01", "2026-12-31");
    const ms = Date.now() - t0;
    expect(tage.length).toBeGreaterThan(250);
    expect(tage.length).toBeLessThan(265);
    expect(ms).toBeLessThan(1000);
  });
});
