// ============================================================
//  ZWILLING · T12 — Q-F EXÉCUTÉE : UNE LIGNE, DEUX FACES (M10, 04.12 ; clé client zwilling:kette_fusion_1204). Banc PUR.
//   ① la clé : seul « an » allume ; sous AUS rien n'est construit
//   ② les 29 lignes du tableau du §5 : 8 avec chaîne, 19 flux sans code de chaîne, 2 de paie (boîte noire) ; les 5 modèles
//      « Ergänzung zur Kette » de l'export sont chacun fusionnés avec LEUR chaîne
//   ③ une ligne comptée UNE fois : chaque étape de chaîne est soit l'exécutant d'une étape du modèle, soit une étape propre
//   ④ une cloche par étape : l'étape exécutée par la chaîne sonne côté chaîne, jamais deux fois
//   ⑤ un départ : la chaîne et un fait direct pour la même ligne sont DITS ; vus du serveur, jamais les deux (prod, lot T2) ;
//      si tous les départs de chaîne étaient vus du serveur, le contrôle le refuse (la règle « un fait = un déclencheur »)
//   ⑥ le contrôle : vert sur le catalogue réel ; rouge sur une chaîne exécutant deux lignes, une étape exécutée deux fois,
//      une chaîne étrangère, une boîte noire ouverte
//   ⑦ la paie reste une boîte noire : ni étape de chaîne, ni fait, ni appariement — même si des liens validés la touchent
//   ⑧ sous le catalogue du 04.12 (zwilling:katalog_1204) : mêmes 29 lignes, l'étape X1 de neue_baustelle décrite
//   ⑨ le juge de l'état réel : paire par objet, « kette_fertig », « beide_offen », « modell_voraus », double départ, sans
//      chaîne, non lu ; jamais l'id d'une chaîne ni l'Anlass d'un dossier dans la sortie
//   ⑩ les textes : aucun chiffre ; les fichiers du lot : aucun lookbehind
//  DONNÉES INVENTÉES (ids d'Abläufe et codes de chaîne du catalogue ; aucun nom de personne).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { KATALOG, KATALOG_GEMEINSAM, KATALOG_FUSION_IDS, KATALOG_KETTEN, KATALOG_1204_SCHALTER } from "../katalog.js";
import { DRAHT_VORSCHLAEGE } from "../drahtVorschlaege.js";
import {
  FUSION_SCHALTER, ketteFusionAn, fusionBauen, fusionKatalog, fusionZeile, fusionGebaut, fusionPruefen, fusionLage,
  FUSION_BEFUND, FUSION_TEXT, QUELLE_SERVER,
} from "../katalogFusion.js";

const mit = (karte, f) => { schalterLeserSetzen(() => karte); try { return f(); } finally { schalterLeserSetzen(null); } };
const AN = { [FUSION_SCHALTER]: "an" };
const Z = fusionBauen({ katalog: KATALOG, gemeinsam: KATALOG_GEMEINSAM });
const zeile = (id, zeilen = Z) => zeilen.find((z) => z.id === id);
const paarRefs = (z) => z.doppelStart.map((p) => p.join("+"));
afterEach(() => schalterLeserSetzen(null));

describe("zwilling:kette_fusion_1204 — la ligne fusionnée (Q-F)", () => {
  it("① la clé : seul « an » allume ; sous AUS rien n'est lu ni construit", () => {
    expect(FUSION_SCHALTER).toBe("zwilling:kette_fusion_1204");
    for (const w of [undefined, "aus", "AN", "true", "", "ein", 1, null]) {
      const k = w === undefined ? {} : { [FUSION_SCHALTER]: w };
      expect(mit(k, () => ketteFusionAn()), String(w)).toBe(false);
      expect(mit(k, () => fusionKatalog())).toBe(null);
      expect(mit(k, () => fusionZeile("neue_baustelle"))).toBe(null);
    }
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(ketteFusionAn()).toBe(false);
    expect(fusionGebaut()).toBe(false);
    expect(mit(AN, () => ketteFusionAn())).toBe(true);
    const z = mit(AN, () => fusionKatalog());
    expect(z).toHaveLength(29);
    expect(fusionGebaut()).toBe(true);
    expect(mit(AN, () => fusionKatalog())).toBe(z);   // construite une fois
    expect(mit(AN, () => fusionZeile("neue_baustelle")).id).toBe("neue_baustelle");
    expect(mit(AN, () => fusionZeile("eingangsrechnung"))).toBe(null);   // hors du tableau du §5
    expect(JSON.stringify(z)).toBe(JSON.stringify(Z));
  });

  it("② 29 lignes = le tableau du §5 ; 8 chaînes, 19 flux, 2 paie ; les 5 « Ergänzung zur Kette » fusionnés avec leur chaîne", () => {
    expect(Z.map((z) => z.id)).toEqual([...KATALOG_FUSION_IDS]);
    const nach = (a) => Z.filter((z) => z.art === a).map((z) => z.id);
    expect(nach("kette")).toEqual(["abwesenheit_ersatz", "audit_probe", "baustellenende", "fahrzeug", "fuehrerschein_kontrolle", "nachweis_ablauf", "neue_baustelle", "neueinstellung"]);
    expect(nach("blackbox")).toEqual(["monatsabschluss_lohn", "urlaub_antrag"]);
    expect(nach("fluss")).toHaveLength(19);
    const ergaenzung = Z.filter((z) => z.ergaenzung);
    expect(Object.fromEntries(ergaenzung.map((z) => [z.id, [...z.fuehrtAus.ketten]]))).toEqual({
      abwesenheit_ersatz: ["abwesenheit"], audit_probe: ["audit_probe"], baustellenende: ["baustellenende"],
      neue_baustelle: ["neuer_auftrag"], neueinstellung: ["aufnahme"] });
    expect(ergaenzung.every((z) => z.art === "kette")).toBe(true);
    // chaque ligne-flux dit son fichier et son motif ; chaque chaîne citée existe dans le code
    for (const z of Z.filter((x) => x.art === "fluss")) { expect(z.fuehrtAus.ketten, z.id).toBe(null); expect(z.fuehrtAus.fluss, z.id).toMatch(/^src\//); expect(z.fuehrtAus.motiv).toBeTruthy(); }
    for (const z of Z.filter((x) => x.art === "kette")) for (const k of z.fuehrtAus.ketten) expect(KATALOG_KETTEN[k], k).toBeTruthy();
    expect(Z.filter((z) => z.fuehrtAus.geteilt.length).map((z) => z.id)).toEqual(["fahrzeug", "fuehrerschein_kontrolle", "nachweis_ablauf"]);
    expect(Object.isFrozen(Z) && Object.isFrozen(Z[0]) && Object.isFrozen(Z[0].beschreibt[0]) && Object.isFrozen(Z[0].fuehrtAus)).toBe(true);
  });

  it("③ une ligne comptée UNE fois : toute étape de chaîne est l'exécutant d'une étape du modèle OU une étape propre, jamais les deux", () => {
    let fusioniert = 0;
    for (const z of Z) {
      const k = KATALOG.find((x) => x.id === z.id);
      expect(z.beschreibt.map((s) => s.nr), z.id).toEqual(k.schritte.map((s) => s.nr));
      if (z.art === "blackbox") { expect(z.einmal).toBe(k.schritte.length); continue; }
      const zu = k.kettenSchritte.filter((x) => x.zu != null);
      const eigen = k.kettenSchritte.filter((x) => x.zu == null);
      expect(z.fuehrtAus.schritte.map((s) => `${s.kette}.${s.schritt}`), z.id).toEqual(eigen.map((x) => `${x.kette}.${x.ketteSchritt}`));
      expect(z.beschreibt.filter((s) => s.ausgefuehrtVon).map((s) => `${s.ausgefuehrtVon.kette}.${s.ausgefuehrtVon.schritt}>${s.nr}`).sort(), z.id)
        .toEqual(zu.map((x) => `${x.kette}.${x.ketteSchritt}>${x.zu}`).sort());
      expect(z.zweimal - z.einmal, z.id).toBe(zu.length);
      expect(z.einmal).toBe(k.schritte.length + eigen.length);
      fusioniert += zu.length;
    }
    expect(fusioniert).toBe(11);
    expect(Object.fromEntries(Z.filter((z) => z.doppelGlocke.length).map((z) => [z.id, [...z.doppelGlocke]]))).toEqual({
      abwesenheit_ersatz: [2, 3], fahrzeug: [1, 3], fuehrerschein_kontrolle: [1, 3], nachweis_ablauf: [1, 2], neue_baustelle: [1, 4], neueinstellung: [2] });
    const nb = zeile("neue_baustelle");
    expect(nb.beschreibt[0].ausgefuehrtVon).toEqual({ kette: "neuer_auftrag", schritt: "machbarkeit_entscheiden", bedingung: "machbarkeit_entschieden" });
    expect([nb.zweimal, nb.einmal]).toEqual([6 + KATALOG_KETTEN.neuer_auftrag.schritte.length, 6 + KATALOG_KETTEN.neuer_auftrag.schritte.length - 2]);
  });

  it("④ une cloche par étape : exécutée par la chaîne = la chaîne sonne ; sinon le modèle ; garde-fou §7 = niveau 1 au plus des deux côtés", () => {
    for (const z of Z) for (const s of z.beschreibt) {
      expect(s.klingelt, `${z.id}#${s.nr}`).toBe(s.ausgefuehrtVon ? "kette" : "modell");
      if (s.schutz.length) expect(s.niveauMax).toBe(1);
    }
    for (const z of Z) for (const s of z.fuehrtAus.schritte) if (s.schutz.length) expect(s.niveauMax, `${z.id}:${s.schritt}`).toBe(1);
    expect(zeile("neue_baustelle").beschreibt.map((s) => s.klingelt)).toEqual(["kette", "modell", "modell", "kette", "modell", "modell"]);
    // un flux se dit par ses faits validés (liens « meldet ») : l'étape le porte
    expect(zeile("nachtrag").beschreibt.filter((s) => s.gemeldetVon).map((s) => [s.nr, s.gemeldetVon])).toEqual(
      DRAHT_VORSCHLAEGE.filter((d) => d.wirkung === "meldet" && d.nach.startsWith("nachtrag#")).map((d) => [Number(d.nach.split("#")[1]), d.von]).sort((a, b) => a[0] - b[0]));
  });

  it("⑤ un départ : chaîne + fait direct DITS ; vus du serveur jamais les deux (prod et lot T2) ; tous les départs de chaîne ouverts = refusé", () => {
    expect(QUELLE_SERVER).toEqual(["glocke", "kalender", "ende", "schritt", "ereignis"]);
    expect(Object.fromEntries(Z.filter((z) => z.doppelStart.length).map((z) => [z.id, paarRefs(z)]))).toEqual({
      abwesenheit_ersatz: ["S04+S03", "S04+S05", "S04+S06"], baustellenende: ["S30+S31"], fahrzeug: ["S51+S50", "S51+S52", "S51+S53", "S51+S96"],
      fuehrerschein_kontrolle: ["S55+S54"], nachweis_ablauf: ["S17+S14", "S17+S15", "S17+S16"], neue_baustelle: ["S21+S20"] });
    // le départ de la chaîne est LE départ de la ligne (S04 : « Ergänzung zur Kette: mit der Kette starten? »)
    expect(zeile("abwesenheit_ersatz").start.kette.map((s) => s.draht)).toEqual(["S04"]);
    expect(zeile("neueinstellung").start.kette.map((s) => s.draht)).toEqual(["S12"]);
    expect(zeile("neueinstellung").doppelStart).toEqual([]);
    expect(zeile("audit_probe").start.kalender.map((s) => s.draht)).toEqual(["S32"]);   // une cadence est un autre fait, pas un double
    expect(zeile("audit_probe").start.folgen.map((s) => s.draht)).toEqual(["F15"]);
    expect(zeile("audit_probe").doppelStart).toEqual([]);
    // la prod du 04.12 : aucun départ de chaîne n'est vu du serveur → aucun double départ serveur
    expect(Z.every((z) => z.doppelStartServer.length === 0 && z.start.kette.every((s) => s.server === false))).toBe(true);
    expect(zeile("abwesenheit_ersatz").start.fakten.map((s) => [s.draht, s.server])).toEqual([["S03", true], ["S05", false], ["S06", true]]);   // S05 : serverPruefbar false (G1)
    // le lot T2 (netz:kette_start_d2_1204) n'ouvre QUE aufnahme et erneuerung_nachweis : toujours aucun double départ serveur
    const t2 = fusionBauen({ katalog: KATALOG, gemeinsam: KATALOG_GEMEINSAM, serverKetten: ["aufnahme", "erneuerung_nachweis"] });
    expect(zeile("neueinstellung", t2).start.kette[0].server).toBe(true);
    expect(zeile("nachweis_ablauf", t2).start.kette[0].server).toBe(true);
    expect(t2.every((z) => z.doppelStartServer.length === 0)).toBe(true);
    expect(fusionPruefen(t2).ok).toBe(true);
    // contre-épreuve : si TOUS les départs de chaîne étaient vus du serveur, un fait ouvrirait deux dossiers → refusé
    const alle = fusionBauen({ katalog: KATALOG, gemeinsam: KATALOG_GEMEINSAM, serverKetten: Object.keys(KATALOG_KETTEN) });
    expect(Object.fromEntries(alle.filter((z) => z.doppelStartServer.length).map((z) => [z.id, z.doppelStartServer.map((p) => p.join("+"))]))).toEqual({
      abwesenheit_ersatz: ["S04+S03", "S04+S06"], baustellenende: ["S30+S31"], fahrzeug: ["S51+S52", "S51+S53", "S51+S96"], neue_baustelle: ["S21+S20"] });
    const p = fusionPruefen(alle);
    expect(p.ok).toBe(false);
    expect(p.fehler.map((f) => f.code)).toEqual(Array(7).fill("doppelstart_server"));
  });

  it("⑥ le contrôle : vert sur le catalogue réel ; rouge sur une fusion fausse", () => {
    const p = fusionPruefen(Z);
    expect(p).toMatchObject({ ok: true, fehler: [] });
    const zahl = (c) => p.hinweise.filter((h) => h.code === c).length;
    expect([zahl("doppelglocke_vermieden"), zahl("doppelstart_moeglich"), zahl("ohne_kettencode")]).toEqual([11, 13, 19]);
    const nb = zeile("neue_baustelle"); const ne = zeile("neueinstellung");
    const falsch = [
      nb,
      { ...ne, fuehrtAus: { ...ne.fuehrtAus, ketten: ["neuer_auftrag"] } },   // la même chaîne exécute deux lignes ; l'étape de ne cite « aufnahme », étrangère
      { ...nb, id: "x", beschreibt: [nb.beschreibt[0], { ...nb.beschreibt[1], ausgefuehrtVon: nb.beschreibt[0].ausgefuehrtVon }], fuehrtAus: { ...nb.fuehrtAus, ketten: ["k9"] } },
      { ...zeile("monatsabschluss_lohn"), fuehrtAus: { ...zeile("monatsabschluss_lohn").fuehrtAus, fakten: [{ draht: "R99" }] } },
    ];
    expect(fusionPruefen(falsch).fehler.map((f) => f.code).sort()).toEqual(["blackbox_offen", "kette_doppelt", "kette_fremd", "kette_fremd", "kette_fremd", "schritt_zweimal"]);
    expect(fusionPruefen(null)).toEqual({ ok: true, fehler: [], hinweise: [] });
  });

  it("⑦ la paie reste une boîte noire : ni chaîne, ni étape, ni fait, ni exécutant — seuls le nom et les départs", () => {
    for (const id of ["monatsabschluss_lohn", "urlaub_antrag"]) {
      const z = zeile(id);
      expect(z.art).toBe("blackbox");
      expect(z.fuehrtAus).toMatchObject({ blackbox: true, ketten: null, geteilt: [], schritte: [], fakten: [] });
      expect(z.doppelGlocke).toEqual([]);
      expect(z.beschreibt.every((s) => s.schutz.includes("paie") && s.niveauMax === 1 && s.ausgefuehrtVon === null && s.gemeldetVon === null && s.ende === null && s.klingelt === "modell")).toBe(true);
    }
    // des liens validés touchent pourtant ces lignes (R38 renseigne urlaub_antrag#2, B05 la clôt) : la face exécutante ne les dit pas
    expect(DRAHT_VORSCHLAEGE.filter((d) => d.wirkung !== "startet" && d.nach.split("#")[0] === "urlaub_antrag").map((d) => d.id)).toEqual(["R38", "B05"]);
    expect(zeile("monatsabschluss_lohn").start.kalender.map((s) => s.draht)).toEqual(["S47"]);
    // toute étape « paie » d'une autre ligne garde son plafond ; aucune étape de la fonction Lohn n'est exécutée par une chaîne
    for (const z of Z) for (const s of z.beschreibt) if (s.schutz.includes("paie") || s.funktion === "personal_lohn") expect(s.ausgefuehrtVon, `${z.id}#${s.nr}`).toBe(null);
    // le juge de l'état réel n'apparie jamais une ligne de paie
    const l = fusionLage({ zeilen: Z, laufend: [{ kette: { id: "funktion_folge:monatsabschluss_lohn:m_2026_12" }, lage: [{ nr: 1, stand: "offen" }] }],
      ketten: [{ id: "abschluss:m-2026-12", kette: "abschluss", schritte: [] }] });
    expect(l).toMatchObject({ gelesen: true, paare: [], ohneKette: [], doppelStart: [] });
  });

  it("⑧ sous zwilling:katalog_1204 « an » : les mêmes 29 lignes, l'étape 7 (X1) de neue_baustelle décrite, la fusion refaite", () => {
    const beide = { ...AN, [KATALOG_1204_SCHALTER]: "an" };
    const z2811 = mit(AN, () => fusionKatalog());
    const z1204 = mit(beide, () => fusionKatalog());
    expect(z1204).not.toBe(z2811);
    expect(z1204.map((z) => z.id)).toEqual(z2811.map((z) => z.id));
    expect(zeile("neue_baustelle", z2811).beschreibt).toHaveLength(6);
    expect(zeile("neue_baustelle", z1204).beschreibt).toHaveLength(7);
    expect(zeile("neue_baustelle", z1204).beschreibt[6]).toMatchObject({ nr: 7, klingelt: "modell", ausgefuehrtVon: null, schutz: ["kunde"], niveauMax: 1 });
    expect(zeile("neue_baustelle", z1204).doppelGlocke).toEqual([1, 4]);
    expect(fusionPruefen(z1204).ok).toBe(true);
    expect(mit(beide, () => fusionKatalog())).toBe(z1204);
  });

  it("⑨ le juge de l'état réel : paires par objet, constats, double départ, sans chaîne, non lu ; ni id de chaîne ni Anlass en sortie", () => {
    const kette = (stand1, stand4, extra = {}) => ({ id: "neuer_auftrag:A-2026-17", kette: "neuer_auftrag", abgebrochen: null,
      schritte: [{ code: "machbarkeit_entscheiden", stand: stand1 }, { code: "unterkunft_pruefen", stand: stand4 }], ...extra });
    const dossier = (anlass, s1, s4, extra = {}) => ({ kette: { id: `funktion_folge:neue_baustelle:${anlass}`, abgebrochen: false, ...extra },
      lage: [{ nr: 1, stand: s1 }, { nr: 2, stand: "spaeter" }, { nr: 3, stand: "spaeter" }, { nr: 4, stand: s4 }, { nr: 5, stand: "spaeter" }, { nr: 6, stand: "spaeter" }] });
    const lage = (laufend, ketten) => fusionLage({ zeilen: Z, laufend, ketten });
    // la chaîne a exécuté l'étape 1 ; le modèle l'attend encore — et l'étape 4 n'est pas à son tour
    let l = lage([dossier("a_2026_17", "offen", "spaeter")], [kette("erledigt", "offen")]);
    expect(l.paare).toEqual([{ modell: "neue_baustelle", kette: "neuer_auftrag", schritte: [
      { nr: 1, kette: "neuer_auftrag", schritt: "machbarkeit_entscheiden", standKette: "erledigt", standModell: "offen", befund: FUSION_BEFUND.kette_fertig },
      { nr: 4, kette: "neuer_auftrag", schritt: "unterkunft_pruefen", standKette: "offen", standModell: "spaeter", befund: FUSION_BEFUND.spaeter }] }]);
    expect(l.zahlen).toEqual({ paare: 1, ketteFertig: 1, beideOffen: 0, modellVoraus: 0, doppelStart: 0, ohneKette: 0 });
    // ouverte des deux côtés : deux cloches pour un travail ; fermée au modèle seulement ; égales
    expect(lage([dossier("a_2026_17", "offen", "spaeter")], [kette("zu_genehmigen", "offen")]).zahlen.beideOffen).toBe(1);
    expect(lage([dossier("a_2026_17", "wartet", "spaeter")], [kette("offen", "offen")]).paare[0].schritte[0].befund).toBe(FUSION_BEFUND.beide_offen);
    expect(lage([dossier("a_2026_17", "erledigt", "offen")], [kette("offen", "offen")]).zahlen).toMatchObject({ modellVoraus: 1, beideOffen: 1 });
    expect(lage([dossier("a_2026_17", "erledigt", "erledigt")], [kette("erledigt", "erledigt")]).paare[0].schritte.map((s) => s.befund)).toEqual(["gleich", "gleich"]);
    // l'Anlass d'un dossier ouvert depuis une proposition finit par la clé d'objet (convention D2) : même objet
    expect(lage([dossier("machbarkeit_angenommen_a_2026_17", "offen", "spaeter")], [kette("erledigt", "offen")]).zahlen.paare).toBe(1);
    // DOUBLE DÉPART : deux dossiers du même modèle pour la même chaîne
    l = lage([dossier("a_2026_17", "offen", "spaeter"), dossier("machbarkeit_angenommen_a_2026_17", "offen", "spaeter")], [kette("offen", "offen")]);
    expect(l.doppelStart).toEqual([{ modell: "neue_baustelle", kette: "neuer_auftrag", dossiers: 2 }]);
    expect(l.zahlen).toMatchObject({ paare: 2, doppelStart: 1, beideOffen: 2 });
    // sans chaîne pour cet objet ; chaîne interrompue ; dossier interrompu ; autre objet ; clé coupée (40 signes) : jamais apparié
    expect(lage([dossier("a_2026_18", "offen", "spaeter")], [kette("erledigt", "offen")])).toMatchObject({ paare: [], ohneKette: ["neue_baustelle"] });
    expect(lage([dossier("a_2026_17", "offen", "spaeter")], [kette("erledigt", "offen", { abgebrochen: { am: "x" } })]).paare).toEqual([]);
    expect(lage([dossier("a_2026_17", "offen", "spaeter", { abgebrochen: true })], [kette("erledigt", "offen")])).toMatchObject({ paare: [], ohneKette: [] });
    const lang = "a".repeat(40);
    expect(lage([dossier(lang, "offen", "spaeter")], [{ ...kette("erledigt", "offen"), id: `neuer_auftrag:${lang}x` }]).paare).toEqual([]);
    // une chaîne d'un AUTRE code (même objet) n'est pas l'exécutant de cette ligne
    expect(lage([dossier("a_2026_17", "offen", "spaeter")], [{ ...kette("erledigt", "offen"), id: "aufnahme:A-2026-17", kette: "aufnahme" }]).paare).toEqual([]);
    // rien de l'id de la chaîne ni de l'Anlass du dossier ne sort
    const aus = JSON.stringify(lage([dossier("a_2026_17", "offen", "spaeter"), dossier("person_x", "offen", "spaeter")], [kette("erledigt", "offen"), { id: "aufnahme:Person X", kette: "aufnahme", schritte: [] }]));
    for (const wort of ["2026", "A-2026", "a_2026", "person", "Person", "funktion_folge"]) expect(aus).not.toContain(wort);
    // non lu = « nicht gelesen », jamais « en ordre »
    for (const arg of [{ zeilen: Z, laufend: null, ketten: [] }, { zeilen: Z, laufend: [], ketten: null }, { zeilen: null, laufend: [], ketten: [] }, { zeilen: Z, laufend: {}, ketten: [] }, undefined]) {
      expect(fusionLage(arg)).toEqual({ gelesen: false });
    }
    expect(lage([], [])).toMatchObject({ gelesen: true, paare: [], zahlen: { paare: 0 } });
    expect(lage([null, {}, { kette: { id: "kaputt" } }], [null, {}, { id: 7 }]).paare).toEqual([]);
  });

  it("⑩ les textes sans chiffre ; les fichiers du lot sans lookbehind ni horloge ni écriture", () => {
    for (const [k, t] of Object.entries(FUSION_TEXT)) expect(t, k).not.toMatch(/\d/);
    for (const f of ["src/lib/zwilling/katalogFusion.js", "src/modules/tagesbericht/zwillingKetteFusion.js", "src/modules/tagesbericht/components/KetteFusionKarte.jsx"]) {
      const s = fs.readFileSync(path.join(process.cwd(), f), "utf8");
      expect(s, f).not.toMatch(/\(\?<[=!]/);
      expect(s, f).not.toMatch(/Date\.now|new Date\(|setInterval|setTimeout|localStorage|\.rpc\(|\.from\(/);
    }
  });
});
