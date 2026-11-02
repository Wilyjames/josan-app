// ============================================================
//  BUGS-947 · LOT L09 — L'ARGENT, LE CALENDRIER, ET DEUX RELEVÉS FAUX.
//
//  S160-7 (`rechnung.js`) — avec `rechnr` posé, seul le Storno était jugé.
//  Trois lignes plus haut, `valide` écarte le Storno, la Gutschrift ET la
//  Sammelrechnung du rapprochement automatique : une Gutschrift sortait donc
//  « zugeordnet » avec `reg.eingNetto` — un crédit compté comme une recette.
//
//  S160-8 (`rechnungRepository.js`) — `alleDa` ne comparait que le NUMÉRO :
//  réattribuer le même numéro avec un montant corrigé sortait par ce retour,
//  le nouveau chiffre n'était jamais écrit, et aucune cloche ne partait.
//
//  S161-1 / S161-2 (`rechnungRepository.js`) — la regex prenait le mois du
//  lundi et l'année de la fin de semaine (`29.12-04.01.27` → « 2027-12 ») ;
//  `aufheben` et `vorschlagWiederherstellen` effaçaient la clé SANS rien
//  demander au verrou du mois.
//
//  S161-3 / S161-4 (`repository.js`) — la RPC partait avec `dateiId: null`
//  quand le dépôt ne portait que `dateien[]` ; et la même lecture fautive du
//  weekTag, aggravée d'un mois de lundi imposé à tous les jours de la
//  semaine.
//
//  S160-4 (`postfachAdapter.js`) — la signature de groupe ne retenait que la
//  PREMIÈRE pièce : [f1,f2] et [f2] faisaient deux dossiers pour un document.
//
//  S160-6 (`postfachRepository.js`) — `Number("")` vaut 0, et 0 est entier :
//  la semaine se fermait sur une mesure qui n'existait pas.
//
//  S154-2 (`LnDossier.jsx`) — la pose de phase visait la première journée
//  PFLICHTIG, le retour la première journée PORTANT UNE PHASE.
//
//  S156-6 / S156-7 (`LnwBearbeiten.jsx`) — ↺ sur une case inconnue rangeait
//  `{wert:null}` au brouillon : `offeneZahl` restait à 1 et l'enregistrement
//  écrivait une correction qui ne change rien.
//
//  S157-5 (`RechnungAbgleich.jsx`) — les valeurs par défaut survivaient à un
//  changement de semaine, et `Von > Bis` n'était jamais vérifié.
//
//  ET DEUX RELEVÉS QUE LA MESURE REFUSE — S157-3 et S157-4. Leur preuve est
//  ici, pas dans une phrase du rapport.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { bisNaechsteMethode } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { rechnungAbgleich as rechnungAbgleichModell } from "../../../modules/ln/rechnung.js";
import { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY }
  from "../../../modules/ln/rechnungRepository.js";
import { lnPostfachRepository } from "../../../modules/ln/postfachRepository.js";
import { ausKlassisch as klassischQuellen } from "../../../modules/ln/postfachAdapter.js";
import { postfachBaustellen } from "../../../modules/dateien/logic.js";
import { KOPF_FELDER } from "../../../lib/nachweis.js";
import { emptyBlock } from "../../../lib/woche.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const DOSSIER_VUE = lies("../../../modules/ln/components/LnDossier.jsx");
const BEARB_VUE = lies("../../../modules/ln/components/LnwBearbeiten.jsx");
const ABGLEICH_VUE = lies("../../../modules/ln/components/RechnungAbgleich.jsx");
const LNW_VUE = lies("../../../modules/ln/components/LnwTab.jsx");

function korpus(src, deklaration) {
  const i = src.indexOf(deklaration);
  if (i < 0) return "";
  const open = src.indexOf("{", i + deklaration.length - 1);
  let tiefe = 0;
  for (let j = open; j < src.length; j++) {
    if (src[j] === "{") tiefe++;
    else if (src[j] === "}") { tiefe--; if (!tiefe) return src.slice(i, j + 1); }
  }
  return "";
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
describe("S160-7 — une Gutschrift et une Sammelrechnung ne se rapprochent pas seules", () => {
  const mkPers = () => ({ perDay: Array(7).fill(null)
    .map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  const week = (rechnr) => {
    const b = emptyBlock();
    b.titles[3] = "BAU-A";
    b.rechnr = rechnr;
    b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-4711" };
    b.pers = [mkPers()];
    b.pers[0].perDay[3] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
    return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b] };
  };
  const reg = (o) => ({ rows: [{ nr: "R-1", anr: "A-4711", kunde: "InfraGo", status: "offen",
    datum: "2026-08-24", eingNetto: 9000, brutto: 10710, ...o }] });
  const eintrag = (regZeile) => rechnungAbgleichModell(week("R-1"), regZeile, {}).eintraege
    .find((e) => e.title === "BAU-A");

  it("LE CAS MESURÉ : une Gutschrift posée à la main n'est plus une recette", () => {
    const e = eintrag(reg({ gutschrift: true, eingNetto: -9000 }));
    expect(e.klasse, "elle sortait « zugeordnet » avec son montant").toBe("manuell");
    expect(e.manuellGrund).toBe("gutschrift");
    expect(e.betrag, "un crédit ne se compte pas comme une recette").toBe(null);
  });

  it("une Sammelrechnung ne porte plus son total sur UN chantier", () => {
    const e = eintrag(reg({ anr: "A-4711, A-9999" }));
    expect(e.klasse).toBe("manuell");
    expect(e.manuellGrund).toBe("multi");
    expect(e.betrag).toBe(null);
  });

  it("le Storno reste jugé comme avant, avec son propre motif", () => {
    const e = eintrag(reg({ status: "storniert" }));
    expect(e.klasse).toBe("manuell");
    expect(e.manuellGrund).toBe("storno_konflikt");
  });

  it("une facture ORDINAIRE posée à la main reste « zugeordnet »", () => {
    const e = eintrag(reg({}));
    expect(e.klasse).toBe("zugeordnet");
    expect(e.betrag).toBe(9000);
  });
});

// ------------------------------------------------------------
describe("S160-8 / S161-1 / S161-2 — l'argent et le verrou du mois", () => {
  const AKTEUR = "LN-Management";
  const KEY = "17.08-23.08.26|0";
  const schliesse = (monat) => abschlussRepository.schliessen({
    monat, akteur: "P-DP-CH Chefin", rolle: "chefin", notiz: "BUGS-947 L09 · banc" });
  const zuordnung = async () => (await sGet(RECHNUNG_ZUORDNUNG_KEY, {})) || {};

  it("S160-8 — le même numéro avec un montant corrigé s'écrit vraiment", async () => {
    await rechnungRepository.zeitraumZuordnen({ nr: "R-1", betrag: 9000, keys: [KEY],
      von: "2026-08-17", bis: "2026-08-23", akteur: AKTEUR, baustellen: ["BAU-A"] });
    expect((await zuordnung())[KEY].betrag).toBe(9000);
    await rechnungRepository.zeitraumZuordnen({ nr: "R-1", betrag: 9500, keys: [KEY],
      von: "2026-08-17", bis: "2026-08-23", akteur: AKTEUR, baustellen: ["BAU-A"] });
    expect((await zuordnung())[KEY].betrag,
      "le nouveau chiffre n'était jamais écrit : le lot sortait par `alleDa`").toBe(9500);
  });

  it("S160-8 — un lot VRAIMENT rejoué à l'identique n'écrit toujours rien", async () => {
    await rechnungRepository.zeitraumZuordnen({ nr: "R-1", betrag: 9000, keys: [KEY],
      von: "2026-08-17", bis: "2026-08-23", akteur: AKTEUR, baustellen: ["BAU-A"] });
    const ts = (await zuordnung())[KEY].ts;
    await rechnungRepository.zeitraumZuordnen({ nr: "R-1", betrag: 9000, keys: [KEY],
      von: "2026-08-17", bis: "2026-08-23", akteur: AKTEUR, baustellen: ["BAU-A"] });
    expect((await zuordnung())[KEY].ts, "l'idempotence du Gate Sweep tient").toBe(ts);
  });

  // Lundi 29.12.2025, dimanche 04.01.2026 : son mois est 2025-12.
  const KEY_UEBER_JAHR = "29.12-04.01.26|0";

  // ------------------------------------------------------------
  //  28.10.2026 · EXT-05b — LES TROIS CAS S161 ADAPTÉS, datés. Inhaber-Entscheid
  //  du 28.10.2026 (Koordinator PR #6) : « erlauben, aber verfolgen » — une
  //  facture ne change aucun salaire ; rattacher, refuser, détacher passent aussi
  //  dans un mois de paie clos, et le geste est NOTÉ au Verlauf. Ce que S161-1 a
  //  corrigé (le mois du LUNDI, année comprise) tient : c'est maintenant le
  //  Vermerk qui doit nommer 2025-12, et non 2026-12. Avant : `rejects.toThrow(/2025-12/)`
  //  et la clé intacte.
  // ------------------------------------------------------------
  const vermerkVon = async (aktion) => ((await verlaufListe("ln")) || [])
    .find((e) => e && e.aktion === aktion && e.ref === KEY_UEBER_JAHR);

  it("S161-1 — décembre 2025 clos : le refus d'un Vorschlag de cette semaine passe et NOTE 2025-12", async () => {
    await schliesse("2025-12");
    const r = await rechnungRepository.ablehnen({ key: KEY_UEBER_JAHR,
      nr: "R-1", betrag: 9000, grund: "doppelt", akteur: AKTEUR, baustelle: "BAU-A" });
    expect(r.rec.nach_abschluss, "la porte demandait 2026-12 — un mois qui n'est pas clos").toEqual(["2025-12"]);
    expect((await vermerkVon("rechnung_vorschlag_abgelehnt")).details)
      .toMatchObject({ nachAbschluss: ["2025-12"], vermerk: "nach Abschluss abgelehnt" });
  });

  it("S161-2 — `aufheben` dans le mois clos : passe, noté", async () => {
    await sSet(RECHNUNG_ZUORDNUNG_KEY, { [KEY_UEBER_JAHR]: { nr: "R-1", betrag: 9000, bestaetigt: true } });
    await schliesse("2025-12");
    await rechnungRepository.aufheben({ key: KEY_UEBER_JAHR, akteur: AKTEUR,
      baustelle: "BAU-A", grund: "Rechnung war falsch" });
    expect((await zuordnung())[KEY_UEBER_JAHR]).toBeUndefined();
    expect((await vermerkVon("rechnung_zuordnung_aufgehoben")).details)
      .toMatchObject({ nachAbschluss: ["2025-12"], vermerk: "nach Abschluss aufgehoben" });
  });

  it("S161-2 — `vorschlagWiederherstellen` aussi", async () => {
    await sSet(RECHNUNG_ZUORDNUNG_KEY, { [KEY_UEBER_JAHR]: { nr: "R-1", abgelehnt: true } });
    await schliesse("2025-12");
    await rechnungRepository.vorschlagWiederherstellen({ key: KEY_UEBER_JAHR,
      akteur: AKTEUR, baustelle: "BAU-A" });
    expect((await zuordnung())[KEY_UEBER_JAHR]).toBeUndefined();
    expect((await vermerkVon("rechnung_vorschlag_wiederhergestellt")).details)
      .toMatchObject({ nachAbschluss: ["2025-12"], vermerk: "nach Abschluss wiederhergestellt" });
  });

  it("sans mois clos, les deux portes effacent la clé comme avant", async () => {
    await sSet(RECHNUNG_ZUORDNUNG_KEY, { [KEY]: { nr: "R-1", betrag: 9000, bestaetigt: true } });
    await rechnungRepository.aufheben({ key: KEY, akteur: AKTEUR, baustelle: "BAU-A",
      grund: "Rechnung war falsch" });
    expect((await zuordnung())[KEY]).toBeUndefined();
    await sSet(RECHNUNG_ZUORDNUNG_KEY, { [KEY]: { nr: "R-1", abgelehnt: true } });
    await rechnungRepository.vorschlagWiederherstellen({ key: KEY, akteur: AKTEUR, baustelle: "BAU-A" });
    expect((await zuordnung())[KEY]).toBeUndefined();
  });
});

// ------------------------------------------------------------
// 28.10.2026 · R3.5.1 L-B1 — ZUSICHERUNGEN ANGEPASST, Inhaber-Entscheid
// 28.10 11:40Z (« on doit toujours pouvoir envoyer les Leistungsnachweise à
// tout moment … mais un Lohn fermé est fermé ») : `einreichen` ne REFUSE plus
// un mois clos, il le NOTE (`lohnMonatZu`, Verlauf `details.nachAbschluss`).
// La leçon S161-4 — le mois est celui du JOUR, l'année celle du dimanche — se
// mesure donc sur le mois NOTÉ. Avant : `.rejects.toThrow(/2025-12/)` et
// `.rejects.toThrow(/2026-09/)`.
describe("S161-3 / S161-4 — le mois d'un Nachweis, et la pièce que le serveur reçoit", () => {
  it("S161-4 — la semaine à cheval sur deux années se lit juste", async () => {
    await abschlussRepository.schliessen({ monat: "2025-12", akteur: "P-DP-CH Chefin",
      rolle: "chefin", notiz: "BUGS-947 L09 · banc" });
    const { lnRepository } = await import("../../../modules/ln/repository.js");
    const r = await lnRepository.einreichen({ key: "29.12-04.01.26|0|0", fileId: "f-1",
      fname: "ln.pdf", wer: "Ben", quelle: "sakra" });
    expect(r.lohnMonatZu, "la porte demandait 2026-12").toBe("2025-12");
  });

  it("S161-4 — et le mois est celui du JOUR déposé, pas du lundi", async () => {
    await abschlussRepository.schliessen({ monat: "2026-09", akteur: "P-DP-CH Chefin",
      rolle: "chefin", notiz: "BUGS-947 L09 · banc" });
    const { lnRepository, LN_KEY } = await import("../../../modules/ln/repository.js");
    // Lundi 28.09.2026 : le jour 0 est en septembre, clos.
    const r0 = await lnRepository.einreichen({ key: "28.09-04.10.26|0|0", fileId: "f-1",
      fname: "ln.pdf", wer: "Ben", quelle: "sakra" });
    expect(r0.lohnMonatZu).toBe("2026-09");
    // Le jour 3 est le jeudi 01.10.2026 : octobre est ouvert, et la preuve
    // de ce jour-là n'appartient pas à septembre.
    const r3 = await lnRepository.einreichen({ key: "28.09-04.10.26|0|3", fileId: "f-2",
      fname: "ln.pdf", wer: "Ben", quelle: "sakra" });
    expect(r3.lohnMonatZu).toBe(null);
    expect((await sGet(LN_KEY, {}))["28.09-04.10.26|0|3"].fileId).toBe("f-2");
  });

  it("S161-3 — la pièce envoyée au serveur sort de `dateien[]` quand il n'y a qu'elle", () => {
    const SRC = lies("../../../modules/ln/repository.js");
    const i = SRC.indexOf("const lnId = args.lnId || await lnIdFinden(args.key);");
    expect(i).toBeGreaterThan(-1);
    const bloc = bisNaechsteMethode(SRC, i);
    expect(bloc).toMatch(/args\.dateien/);
    expect(bloc).toMatch(/dateiId: args\.fileId \|\| \(erste && erste\.fileId\) \|\| null/);
    expect(bloc, "c'était exactement le relevé S161-3")
      .not.toMatch(/rpcEinreichen\(\{ lnId, dateiId: args\.fileId \}\)/);
  });
});

// ------------------------------------------------------------
describe("S160-4 — deux entrées qui partagent une pièce sont le même document", () => {
  const KASTEN = [{ key: "17.08-23.08.26|0", titel: "BAU-A", anr: "A-4711", kunde: "InfraGo",
    tage: { 2: "2026-08-19", 3: "2026-08-20" } }];

  it("LE CAS MESURÉ : [f1,f2] et [f2] ne font plus deux dossiers", () => {
    const q = klassischQuellen({
      "17.08-23.08.26|0|2": { st: "hochgeladen", wer: "Ben",
        dateien: [{ fileId: "f1", fname: "a.pdf" }, { fileId: "f2", fname: "b.pdf" }] },
      "17.08-23.08.26|0|3": { st: "hochgeladen", wer: "Ben",
        dateien: [{ fileId: "f2", fname: "b.pdf" }] },
    }, { kaesten: KASTEN });
    expect(q.eintraege, "f2 relie les deux entrées").toHaveLength(1);
    expect(q.eintraege[0].tageNr.slice().sort()).toEqual([2, 3]);
  });

  it("l'ordre de lecture ne change pas le résultat", () => {
    const q = klassischQuellen({
      "17.08-23.08.26|0|2": { st: "hochgeladen", wer: "Ben",
        dateien: [{ fileId: "f2", fname: "b.pdf" }] },
      "17.08-23.08.26|0|3": { st: "hochgeladen", wer: "Ben",
        dateien: [{ fileId: "f1", fname: "a.pdf" }, { fileId: "f2", fname: "b.pdf" }] },
    }, { kaesten: KASTEN });
    expect(q.eintraege).toHaveLength(1);
  });

  it("deux documents SANS pièce commune restent deux dossiers", () => {
    const q = klassischQuellen({
      "17.08-23.08.26|0|2": { st: "hochgeladen", wer: "Ben", fileId: "f1" },
      "17.08-23.08.26|0|3": { st: "hochgeladen", wer: "Ben", fileId: "f9" },
    }, { kaesten: KASTEN });
    expect(q.eintraege).toHaveLength(2);
  });

  it("et deux jours SANS fichier ne se fusionnent pas", () => {
    const q = klassischQuellen({
      "17.08-23.08.26|0|2": { st: "angefordert", wer: "Ben" },
      "17.08-23.08.26|0|3": { st: "angefordert", wer: "Ben" },
    }, { kaesten: KASTEN });
    expect(q.eintraege).toHaveLength(2);
  });
});

// ------------------------------------------------------------
describe("S160-6 — la clôture d'une semaine exige un vrai nombre", () => {
  const arg = (offen) => ({ kw: "2026-KW34", offen, ausnahmen: [],
    von: "LN-Management", grund: "banc" });

  it("LE CAS MESURÉ : \"\", false et [] ne sont plus « zéro ouvert »", async () => {
    for (const faul of ["", false, [], "0"]) {
      const r = await lnPostfachRepository.kwSchliessen(arg(faul));
      expect(r.refus, `offen=${JSON.stringify(faul)} fermait la semaine`).toBeTruthy();
      expect(r.refus.code).toBe("deckung_nicht_gemessen");
    }
  });

  it("`null` refuse comme avant, et un vrai 0 ferme toujours", async () => {
    expect((await lnPostfachRepository.kwSchliessen(arg(null))).refus.code)
      .toBe("deckung_nicht_gemessen");
    const ok = await lnPostfachRepository.kwSchliessen(arg(0));
    expect(ok.refus, "un compte mesuré à zéro ferme la semaine").toBeFalsy();
  });

  it("et un compte ouvert refuse pour la bonne raison", async () => {
    expect((await lnPostfachRepository.kwSchliessen(arg(3))).refus.code).toBe("deckung_offen");
  });
});

// ------------------------------------------------------------
describe("S154-2 — la pose d'une phase et son retour visent la même journée", () => {
  it("`phaseZurueck` choisit la cible de `phaseSetzen`", () => {
    const zurueck = korpus(DOSSIER_VUE, "async function phaseZurueck() {");
    const setzen = korpus(DOSSIER_VUE, "async function phaseSetzen() {");
    expect(zurueck).not.toBe("");
    expect(setzen).toContain("dossier.tage.find((t) => t.pflichtig) || dossier.tage[0]");
    expect(zurueck, "c'était exactement le relevé S154-2")
      .toContain("dossier.tage.find((t) => t.pflichtig) || dossier.tage[0]");
    expect(zurueck).not.toContain("find((t) => clean(t.rec && t.rec.phase))");
  });

  it("et il ne défait rien quand cette journée ne porte aucune phase", () => {
    const zurueck = korpus(DOSSIER_VUE, "async function phaseZurueck() {");
    expect(zurueck).toMatch(/if \(!ziel \|\| !clean\(ziel\.rec && ziel\.rec\.phase\)\) return;/);
  });
});

// ------------------------------------------------------------
describe("S156-6 / S156-7 — ↺ enlève la correction, il n'en écrit pas une", () => {
  it("un champ INCONNU : le brouillon est effacé, pas rempli de `null`", () => {
    expect(BEARB_VUE).toMatch(/setzen\(feldSchluessel\(f\.feld\), f\.bekannt\s*\n?\s*\?\s*\{ art: KORREKTUR_ART\.FELD, feld: f\.feld, wert: null \} : undefined\)/);
  });

  it("une CASE inconnue : même règle, et elle lit l'état de la case", () => {
    const k = korpus(BEARB_VUE, "const zurueckAufUnbekannt = (t, z, c) => {");
    expect(k).not.toBe("");
    expect(k).toMatch(/const zelle = z\.zellen\.find\(\(x\) => x\.feld === c\.feld\) \|\| null;/);
    expect(k).toMatch(/zelle && zelle\.bekannt/);
    expect(k).toMatch(/: undefined\);/);
  });

  it("une valeur CONNUE se remet bien à « zu ergänzen » — rien n'est perdu", () => {
    const k = korpus(BEARB_VUE, "const zurueckAufUnbekannt = (t, z, c) => {");
    expect(k).toContain("art: KORREKTUR_ART.ZELLE");
    expect(k).toContain("wert: null");
  });
});

// ------------------------------------------------------------
describe("S157-5 — les valeurs par défaut ne survivent plus à la semaine", () => {
  it("la semaine entre dans les dépendances des deux effets", () => {
    expect(ABGLEICH_VUE).toMatch(/const wochenSchluessel = week \? week\.tag : "";/);
    expect(ABGLEICH_VUE).toMatch(/\}, \[wochenSchluessel, alleBaustellen\.length\]\);/);
    expect(ABGLEICH_VUE).toMatch(/\}, \[wochenSchluessel, anrListe\.length\]\);/);
    expect(ABGLEICH_VUE, "c'était exactement le relevé S157-5")
      .not.toMatch(/\}, \[alleBaustellen\.length\]\);/);
  });

  it("et une valeur qui n'existe plus dans la liste est réparée, pas gardée", () => {
    expect(ABGLEICH_VUE).toMatch(/if \(zrBst == null \|\| !alleBaustellen\.some\(\(e\) => e\.bi === zrBst\)\)/);
    expect(ABGLEICH_VUE).toMatch(/if \(!zrAnr \|\| !anrListe\.some\(\(a\) => a\.anr === zrAnr\)\)/);
  });

  it("Von > Bis est refusé sur les deux gestes qui portent une période", () => {
    const zr = korpus(ABGLEICH_VUE, "const sendZeitraum = async () => {");
    expect(zr).toMatch(/if \(zrVon > zrBis\) return toast && toast\(tt\("Bitte einen gültigen Zeitraum wählen"\), "warn"\);/);
    expect(zr.indexOf("zrVon > zrBis")).toBeLessThan(zr.indexOf("rechnungZeitraumZuordnen("));
    const anr = korpus(ABGLEICH_VUE, "const sendAnr = async () => {");
    expect(anr).toMatch(/zrAnrImZeitraum && zrVon != null && zrBis != null && zrVon > zrBis/);
    expect(anr.indexOf("zrVon > zrBis")).toBeLessThan(anr.indexOf("rechnungAnrZuordnen("));
  });
});

// ============================================================
//  LES DEUX RELEVÉS QUE LA MESURE REFUSE.
// ============================================================
describe("S157-3 — REJETÉ : aucun des champs réécrits ne peut venir du Kasten", () => {
  it("les champs du Kasten (`KOPF_FELDER`) et ceux que `kopf` réécrit sont DISJOINTS", () => {
    // `kopfKasten` ne se remplit QUE de `KOPF_FELDER`, et `anr` en est exclu
    // par le code lui-même (`if (f !== "anr" …)`).
    const ausKasten = KOPF_FELDER.filter((f) => f !== "anr");
    expect(ausKasten).toEqual(["ort", "sapIh", "interneNr", "aar", "bahnstelle",
      "rahmenkostenstelle"]);
    // Ce que `kopf` réécrit depuis le plan, sans condition :
    const ueberschrieben = ["auftraggeber", "baustelle", "anr", "pnr", "sap", "shareId"];
    for (const f of ueberschrieben) {
      expect(ausKasten, `${f} ne peut pas venir du Kasten`).not.toContain(f);
    }
    // Le relevé parle de « SAP typé au Kasten » : au Kasten, ce champ s'appelle
    // `sapIh` — et `sapIh` n'est jamais réécrit.
    expect(ausKasten).toContain("sapIh");
    expect(ueberschrieben).not.toContain("sapIh");
  });

  it("et la source lit bien ces deux ensembles, chacun le sien", () => {
    // W2 · 26.10.2026 : la lecture du Kasten et l'en-tête ont déménagé dans la
    // routine commune de l'écran et du planFolger (lib/lnwPlanEingaben.js).
    const PLAN = lies("../../../lib/lnwPlanEingaben.js");
    expect(LNW_VUE).toContain("grundlage.kopf");
    expect(PLAN).toMatch(/for \(const f of KOPF_FELDER\) if \(f !== "anr" && !kopfKasten\[f\] && clean\(k\[f\]\)\) kopfKasten\[f\] = clean\(k\[f\]\);/);
    const k = korpus(PLAN, "const kk = kopfKasten || {};\n  return {");
    expect(k).toContain("...kk,");
    for (const f of ["auftraggeber", "baustelle", "anr", "pnr", "sap", "shareId"]) {
      expect(k, `${f} vient du plan`).toContain(`${f}:`);
    }
    expect(k, "et `sapIh` n'est pas réécrit").not.toContain("sapIh:");
  });
});

describe("S157-4 — REJETÉ : `von` EST une Date, et la statistique est bien bornée", () => {
  const mkPers = () => ({ perDay: Array(7).fill(null)
    .map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  const week = () => {
    const b = emptyBlock();
    b.titles[3] = "BAU-A";
    b.days[3] = { ...b.days[3], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-4711" };
    b.pers = [mkPers()];
    b.pers[0].perDay[3] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
    return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b] };
  };

  it("`postfachBaustellen` pose `von` par `dayDate` : c'est une Date", () => {
    const liste = postfachBaustellen([week()]);
    expect(liste).toHaveLength(1);
    expect(liste[0].von instanceof Date, "le relevé la dit chaîne ISO").toBe(true);
    expect(isNaN(liste[0].von)).toBe(false);
    expect(liste[0].bis instanceof Date).toBe(true);
  });

  it("donc la borne `vor` de la carte Erfahrung n'est PAS null", () => {
    const b = postfachBaustellen([week()])[0];
    const vor = b.von instanceof Date && !isNaN(b.von) ? b.von.toISOString().slice(0, 10) : null;
    expect(vor, "c'est exactement l'expression de LnwTab.jsx L380").not.toBe(null);
  });

  it("et une chaîne serait IMPOSSIBLE : le tri de la fonction appelle getTime()", () => {
    const SRC = readFileSync(new URL("../../../modules/dateien/logic.js", import.meta.url), "utf8");
    expect(SRC).toMatch(/von: dayDate\(week\.monday, tage\[0\]\)/);
    expect(SRC).toMatch(/\(\(a\.von && a\.von\.getTime\(\)\) \|\| 0\)/);
  });
});
