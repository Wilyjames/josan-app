// ============================================================
//  CHAÎNE · Wortlaut 266 — LES VRAIES PORTES DU LEISTUNGSNACHWEIS-POSTFACH,
//  CONTRE LE VRAI `storage.js` EN MÉMOIRE.
//
//  Ce que ce banc prouve, et que l'unité ne peut pas prouver : qu'une
//  Zuordnung faite d'un côté se RELIT de l'autre, avec la même révision ;
//  qu'une collision refuse et qu'un nouvel essai aboutit ; qu'une
//  réaffectation d'un LN accepté conserve son PDF et rouvre le réexamen ;
//  que la clôture d'une semaine ne se fait pas toute seule.
//
//  CE QU'IL NE PROUVE PAS. Un banc n'est pas un navigateur : aucun clic,
//  aucun pixel. Les recettes de l'écran sont écrites au registre.
//
//  LES FIXTURES SONT INVENTÉES : « Baustelle Muster », « Muster Manager »,
//  « Beispiel ». Aucune donnée réelle n'entre ici.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

// LA CLOCHE EST DOUBLÉE, ET SES ENVOIS SONT GARDÉS. Le magasin, lui, est le
// vrai `storage.js` : c'est la chaîne qu'on mesure, pas une imitation.
const GLOCKE = vi.hoisted(() => ({ lots: [] }));
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { GLOCKE.lots.push(liste); return liste; },
    async sende(n) { GLOCKE.lots.push([n]); return n; },
  },
}));

// LE CHARGEMENT SE PAIE AVANT LA MONTRE.
await import("../../../lib/dokument/ablage.js");
await import("../postfachRepository.js");
vi.resetModules();

beforeEach(() => { GLOCKE.lots.length = 0; });
afterEach(() => { vi.unstubAllGlobals(); });

const KASTEN_A = { key: "27.09-03.10.26|0", weekTag: "27.09-03.10.26", bi: 0,
  titel: "Baustelle Muster A", kunde: "Kunde Muster", anr: "A-104",
  tage: { 0: "2026-09-27", 1: "2026-09-28", 2: "2026-09-29" } };
const KASTEN_B = { key: "27.09-03.10.26|1", weekTag: "27.09-03.10.26", bi: 1,
  titel: "Baustelle Beispiel B", kunde: "Kunde Beispiel", anr: "A-108",
  tage: { 0: "2026-09-27", 1: "2026-09-28" } };

/** Le VRAI magasin de la maison, en mémoire, avec sa collision de version. */
function welt() {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {},
    atob: (s) => globalThis.atob(s),
    btoa: (s) => globalThis.btoa(s),
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value, erwartung) {
        const r = tisch.get(key);
        if (erwartung && erwartung.v != null && erwartung.da) {
          if (!r || r.version !== erwartung.v) { const k = new Error("Kollision: " + key); k.kollision = true; throw k; }
          tisch.set(key, { value, version: r.version + 1 });
          return { version: r.version + 1 };
        }
        const v = (r ? r.version : 0) + 1;
        tisch.set(key, { value, version: v });
        return { version: v };
      },
      subscribe() { return () => {}; },
    },
  });
  return { lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; } };
}

/** Les deux Postfächer, tels que les deux écrans les liront : la MÊME
 *  lecture (`postfachLesen`), l'un en grand, l'autre restreint au chantier. */
async function beideSichten(baustelleKey) {
  const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
  const { postfachLesen, fuerBaustelle } = await import("../postfach.js");
  const dokumente = await dokumentAblage.liste();
  const gross = postfachLesen({ dokumente, klassisch: {}, kaesten: [KASTEN_A, KASTEN_B] });
  return { gross, klein: fuerBaustelle(gross, baustelleKey) };
}

/** Un Papier-LN réellement posé par la porte. */
// 01.10.2026 · B1b (Q-B1 ⑥) — CHAQUE PAPIER A SES OCTETS. `papierLnAnlegen`
// reconnaît désormais le même scan déposé deux fois (empreinte SHA-256) et
// rend le Papier-LN qui le porte déjà. Deux papiers différents de ce banc
// portent donc deux scans différents, comme dans la vie.
let scanNummer = 0;
async function papier(zuordnung = null, modell = null) {
  const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
  scanNummer += 1;
  const r = await dokumentAblage.papierLnAnlegen({
    datei: { name: "scan-muster.pdf", data: "data:application/pdf;base64," + globalThis.btoa("%PDF-" + scanNummer) },
    herkunft: "Scan im Büro", empfangAm: "2026-09-30T09:00:00.000Z",
    modell, zuordnung, von: "Muster Manager",
  });
  expect(r.refus, "la porte pose le Papier-LN").toBeUndefined();
  return { dokumentAblage, dok: r.dokument };
}

describe("CHAÎNE · Wortlaut 266 — le Papier-LN naît reçu, et il ne devine rien", () => {
  it("sans Zuordnung il est « nicht zugeordnet », son modèle reste inconnu, sa pièce est là", async () => {
    welt();
    vi.resetModules();
    const { dok } = await papier();
    expect(dok.zustand).toBe("zurück erhalten");
    expect(dok.vorlage).toBe("LNW-PAPIER");
    expect(dok.baustelle).toBe(null);
    expect(dok.zeitraum).toBe(null);
    expect(dok.rueckgabe.dateiId).toMatch(/^dokr-/);
    expect(dok.eingang).toMatchObject({ art: "papier", quelle: "Scan im Büro", am: "2026-09-30T09:00:00.000Z" });

    const { gross } = await beideSichten(KASTEN_A.key);
    const d = gross.dossiers.find((x) => x.dokumentId === dok.id);
    expect(d.zugeordnet).toBe(false);
    expect(d.modellBekannt).toBe(false);
    expect(d.aktion.code).toBe("zuordnen");
  });

  it("sans fichier, aucun Papier-LN — et le refus le dit", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const r = await dokumentAblage.papierLnAnlegen({ datei: null, von: "Muster Manager" });
    expect(r.refus.code).toBe("keine_datei");
    expect(await dokumentAblage.liste()).toEqual([]);
  });

  it("une période à l'envers est refusée, et rien n'est rangé", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const r = await dokumentAblage.papierLnAnlegen({
      datei: { name: "x.pdf", data: "data:application/pdf;base64,JVBERi0=" },
      zuordnung: { baustelle: KASTEN_A.key, zeitraum: { von: "2026-09-29", bis: "2026-09-27" } },
      von: "Muster Manager",
    });
    expect(r.refus.code).toBe("zeitraum_unschluessig");
    expect(await dokumentAblage.liste()).toEqual([]);
  });
});

describe("CHAÎNE · Wortlaut 266 — l'osmose : rangé d'un côté, rangé de l'autre", () => {
  it("une Zuordnung faite depuis le Postfach se retrouve dans le Baustellen-Postfach, même révision", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok } = await papier();

    // AVANT : le chantier ne voit rien.
    const vorher = await beideSichten(KASTEN_A.key);
    expect(vorher.klein.dossiers).toEqual([]);

    const r = await dokumentAblage.zuordnen(dok.id, {
      baustelle: KASTEN_A.key, zeitraum: { von: "2026-09-27", bis: "2026-09-29" },
      sids: ["s1-muster-a"], kunde: "Kunde Muster", modell: "InfraGO",
      grund: "Scan dem Bau A zugeordnet", von: "Muster Manager", schirm: "ln-postfach",
    });
    expect(r.refus).toBeUndefined();

    // APRÈS : les deux lectures disent la MÊME chose, sans second champ.
    const nachher = await beideSichten(KASTEN_A.key);
    const gross = nachher.gross.dossiers.find((x) => x.dokumentId === dok.id);
    const klein = nachher.klein.dossiers.find((x) => x.dokumentId === dok.id);
    expect(klein).toBeTruthy();
    expect(klein.zeitraum).toEqual({ von: "2026-09-27", bis: "2026-09-29" });
    expect(klein.baustelle).toBe("Baustelle Muster A");
    expect(klein.kunde).toBe("Kunde Muster");
    // LA MÊME RÉVISION des deux côtés : il n'y a qu'une fiche.
    expect(klein.revision).toBe(gross.revision);
    expect(klein.revision).toBe(r.dokument.geaendertAm);
    // Le modèle confirmé remplace le vordruck du Papier-LN.
    expect(klein.modell).toBe("InfraGO");
    expect(r.dokument.vorlage).toBe("LNW-INFRAGO");
    // Et le tri des deux côtés en découle, sans double saisie.
    const { nachZeitraum } = await import("../postfach.js");
    expect(nachZeitraum(nachher.klein.dossiers, "tag").gruppen.map((g) => g.schluessel))
      .toEqual(["2026-09-27", "2026-09-28", "2026-09-29"]);
  });

  it("une Zuordnung faite depuis le Baustellen-Postfach se retrouve dans le grand Postfach", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok } = await papier();
    // Le chantier ouvert PRÉREMPLIT la proposition ; il ne prouve rien.
    await dokumentAblage.zuordnen(dok.id, {
      baustelle: KASTEN_B.key, zeitraum: { von: "2026-09-27", bis: "2026-09-28" },
      kunde: "Kunde Beispiel", grund: "Vom Bau B aus zugeordnet",
      von: "Muster Manager", schirm: "baustellen-postfach",
    });
    const { gross, klein } = await beideSichten(KASTEN_B.key);
    expect(klein.dossiers).toHaveLength(1);
    expect(gross.dossiers.find((x) => x.dokumentId === dok.id).baustelleKey).toBe(KASTEN_B.key);
    // Le journal du document garde l'écran d'origine, l'avant et l'après.
    const zu = (await dokumentAblage.liste())[0].entscheidungen.find((e) => e.art === "zuordnung");
    expect(zu.schirm).toBe("baustellen-postfach");
    expect(zu.vorher.baustelle).toBe(null);
    expect(zu.nachher.baustelle).toBe(KASTEN_B.key);
    expect(zu.von).toBe("Muster Manager");
  });

  it("une collision de révision REFUSE, et le nouvel essai sur la révision lue aboutit", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok } = await papier();
    const gelesen = dok.geaendertAm;

    // 02.10.2026 — LA RÉVISION EST UN INSTANT À LA MILLISECONDE. Deux chaînes de
    // la nuit ont rougi ici : quand le rangement « de l'autre » tombait dans la
    // MÊME milliseconde que la création du papier, sa révision était identique
    // à celle qui avait été lue, et aucune collision n'existait à refuser. Le
    // banc laisse donc passer l'horloge, comme deux personnes le font. La
    // limite est celle de la règle, pas du banc : deux écritures dans la même
    // milliseconde ne se distinguent pas par `geaendertAm`.
    await new Promise((r) => setTimeout(r, 5));

    // Quelqu'un d'autre range entre-temps.
    await dokumentAblage.zuordnen(dok.id, {
      baustelle: KASTEN_A.key, zeitraum: { von: "2026-09-27", bis: "2026-09-27" },
      von: "Beispiel Kollege", grund: "zuerst" });

    const kollision = await dokumentAblage.zuordnen(dok.id, {
      baustelle: KASTEN_B.key, revision: gelesen, von: "Muster Manager", grund: "danach" });
    expect(kollision.refus.code).toBe("revision_kollision");
    expect(kollision.refus.erwartet).toBe(gelesen);
    expect(kollision.refus.gefunden).not.toBe(gelesen);
    // Rien n'a bougé : la première Zuordnung tient.
    expect((await dokumentAblage.liste())[0].baustelle).toBe(KASTEN_A.key);

    // On relit, on réessaie : cette fois la porte écrit.
    const frisch = (await dokumentAblage.liste())[0];
    const zweiter = await dokumentAblage.zuordnen(dok.id, {
      baustelle: KASTEN_B.key, revision: frisch.geaendertAm, von: "Muster Manager", grund: "nach neuer Lesung" });
    expect(zweiter.refus).toBeUndefined();
    expect(zweiter.dokument.baustelle).toBe(KASTEN_B.key);
  });

  it("un nouvel essai IDENTIQUE ne réécrit rien, et il le dit", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok } = await papier();
    const eins = await dokumentAblage.zuordnen(dok.id, {
      baustelle: KASTEN_A.key, zeitraum: { von: "2026-09-27", bis: "2026-09-28" }, von: "Muster Manager" });
    const zwei = await dokumentAblage.zuordnen(dok.id, {
      baustelle: KASTEN_A.key, zeitraum: { von: "2026-09-27", bis: "2026-09-28" }, von: "Muster Manager" });
    expect(zwei.unveraendert).toBe(true);
    expect(zwei.dokument.geaendertAm).toBe(eins.dokument.geaendertAm);
    // UNE seule décision au journal, pas deux.
    const zu = (await dokumentAblage.liste())[0].entscheidungen.filter((e) => e.art === "zuordnung");
    expect(zu).toHaveLength(1);
  });

  it("sans chantier ET sans période, la porte refuse : il n'y a pas de rangement", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok } = await papier();
    const r = await dokumentAblage.zuordnen(dok.id, { von: "Muster Manager" });
    expect(r.refus.code).toBe("keine_zuordnung");
  });
});

describe("CHAÎNE · Wortlaut 266 — réaffecter un LN accepté conserve sa preuve", () => {
  it("le PDF reste, l'acceptation reste inscrite, et le réexamen s'ouvre", async () => {
    const W = welt();
    vi.resetModules();
    const { dokumentAblage, dok } = await papier(
      { baustelle: KASTEN_A.key, zeitraum: { von: "2026-09-27", bis: "2026-09-28" }, kunde: "Kunde Muster" },
      "InfraGO");
    const pdfVorher = dok.rueckgabe.dateiId;

    const a = await dokumentAblage.akzeptieren(dok.id, { von: "Muster Manager", grund: "Papier vollständig" });
    expect(a.refus).toBeUndefined();
    expect(a.annahme.version).toBe(1);
    // Les preuves examinées sont NOMMÉES, jamais une liste vide.
    expect(a.annahme.beweise).toEqual([`rueckgabe:${pdfVorher}`]);

    const u = await dokumentAblage.zuordnen(dok.id, {
      baustelle: KASTEN_B.key, kunde: "Kunde Beispiel",
      grund: "Falsche Baustelle erkannt", von: "Muster Manager" });
    expect(u.refus).toBeUndefined();

    const nach = (await dokumentAblage.liste())[0];
    // LE PDF N'A PAS BOUGÉ.
    expect(nach.rueckgabe.dateiId).toBe(pdfVorher);
    // L'ACCEPTATION N'EST PAS EFFACÉE.
    expect(nach.entscheidungen.filter((e) => e.art === "angenommen")).toHaveLength(1);

    const { gross } = await beideSichten(KASTEN_B.key);
    const d = gross.dossiers.find((x) => x.dokumentId === dok.id);
    expect(d.kontrolle.stand).toBe("angenommen");
    expect(d.neuPruefen).toMatchObject({ grund: "zuordnung_nach_annahme" });
    expect(d.aktion.code).toBe("abgleich_pruefen");

    // La pièce déposée vit toujours dans le magasin d'octets.
    expect(W.lies("file:" + pdfVorher)).toBeTruthy();
  });

  it("une seconde acceptation identique est refusée ; une correction demandée rouvre le contrôle", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage, dok } = await papier(
      { baustelle: KASTEN_A.key, zeitraum: { von: "2026-09-27", bis: "2026-09-28" } }, "FWD");
    await dokumentAblage.akzeptieren(dok.id, { von: "Muster Manager" });
    const nochmal = await dokumentAblage.akzeptieren(dok.id, { von: "Muster Manager" });
    expect(nochmal.refus.code).toBe("schon_angenommen");

    const ohneMangel = await dokumentAblage.korrekturAnfordern(dok.id, { von: "Muster Manager" });
    expect(ohneMangel.refus.code).toBe("ohne_genannten_mangel");

    const k = await dokumentAblage.korrekturAnfordern(dok.id, {
      von: "Muster Manager", grund: "Seite 2 fehlt" });
    expect(k.refus).toBeUndefined();
    const { gross } = await beideSichten(KASTEN_A.key);
    const d = gross.dossiers.find((x) => x.dokumentId === dok.id);
    expect(d.kontrolle.stand).toBe("korrektur");
    expect(d.kontrolle.grund).toBe("Seite 2 fehlt");
  });

  it("on n'accepte pas un dossier où il n'y a rien à examiner", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const e = await dokumentAblage.entwurfAnlegen({
      vorlage: "LNW-FWD", vorlageVersion: "1", baustelle: KASTEN_A.key,
      zeitraum: { von: "2026-09-27", bis: "2026-09-28" }, von: "Muster Manager" });
    const r = await dokumentAblage.akzeptieren(e.dokument.id, { von: "Muster Manager" });
    expect(r.refus.code).toBe("nichts_zu_pruefen");
  });

  // ============================================================
  //  01.10.2026 · concept LN digital §3.3 (agent L4) — CE CAS A ROUGI, ET SUR
  //  UN CONTRAT CHANGÉ. IL SE RÉÉCRIT EN DISANT POURQUOI.
  //
  //  Le 30.09, `freigeben` inscrivait la décision du manager et rien de plus :
  //  un brouillon SANS AUCUNE FEUILLE pouvait donc se libérer, parce que rien
  //  n'était mesuré. Le §3.3 du concept LN digital exige désormais QUATRE
  //  vérifications avant la décision, dont « la mesure du PDF : pages,
  //  débordements, continuation et emplacements des signatures ». Un document
  //  sans feuille n'a pas de PDF à mesurer : le libérer, c'était libérer rien.
  //
  //  Ce cas prépare donc un VRAI Leistungsnachweis — le gabarit se reconstruit
  //  du document, l'appelant n'a rien de plus à porter —, et le TÉMOIN d'à côté
  //  garde l'ancien document comme contre-épreuve : il est refusé, nommément,
  //  et rien n'est écrit. Ce que ce cas prouvait, il le prouve encore : aucun
  //  huitième état, la décision au magasin, l'idempotence, et les trois lectures
  //  du Postfach.
  // ============================================================
  it("« Bereit zur Unterschrift » ne crée aucun huitième état, et se relit au magasin", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const { DOKUMENT_ZUSTAENDE, D_FREIGABE } = await import("../../../lib/dokument/objekt.js");
    const { lnwEntwurf, lnwPerioden } = await import("../../../lib/lnw.js");
    const { normKunde, LNW_FWD } = await import("../../../lib/kunden.js");
    const einsaetze = [{
      id: "2026-09-28-Berta Muster", datum: "2026-09-28", name: "Berta Muster",
      funktion: "150 SA", zweitfunktion: "", von: "07:00", bis: "15:30", status: "", sid: null,
    }];
    const vorbereitet = lnwEntwurf({
      kunde: normKunde({ name: "Beispiel Bahn GmbH", lnwTyp: LNW_FWD }),
      periode: lnwPerioden({ von: "2026-09-28", bis: "2026-09-28" })[0],
      // L'A-Nummer est celle du KASTEN A : sinon le Postfach signale un écart de
      // chantier (« le PDF dit A-104, le rangement dit A-108 »), ce qui est juste
      // mais n'est pas ce que ce cas mesure.
      einsaetze, kopf: { baustelle: "Baustelle Muster A", anr: KASTEN_A.anr },
    });
    expect(vorbereitet.refus).toBeUndefined();
    const e = await dokumentAblage.entwurfAnlegen({
      ...vorbereitet.entwurf, baustelle: KASTEN_A.key,
      zeitraum: { von: "2026-09-27", bis: "2026-09-28" }, von: "Muster Manager" });
    const f = await dokumentAblage.freigeben(e.dokument.id, {
      von: "Muster Manager", grund: "geprüft und angepasst",
      einsaetze, empfaenger: [{ name: "Berta Muster", an: "ma:ma-berta" }],
      profile: [{ name: "Frida Muster", drole: "einsatzleiter" }],
    });
    expect(f.refus).toBeUndefined();
    expect(f.dokument.zustand).toBe("Entwurf");
    expect(DOKUMENT_ZUSTAENDE).toHaveLength(7);
    // LA DÉCISION EST AU MAGASIN, dans la liste des décisions, et elle porte
    // désormais les quatre vérifications comme preuves examinées.
    const gespeichert = (await dokumentAblage.liste()).find((x) => x.id === e.dokument.id);
    const dec = gespeichert.entscheidungen.filter((x) => x.art === D_FREIGABE);
    expect(dec).toHaveLength(1);
    expect(dec[0].beweise).toHaveLength(4);
    expect(dec[0].nachher.dateiId, "le PDF contrôlé n'est pas nommé").toBeTruthy();
    const nochmal = await dokumentAblage.freigeben(e.dokument.id, { von: "Muster Manager" });
    expect(nochmal.unveraendert).toBe(true);

    const { gross } = await beideSichten(KASTEN_A.key);
    const d = gross.dossiers.find((x) => x.dokumentId === e.dokument.id);
    expect(d.freigabe).toMatchObject({ von: "Muster Manager", version: 1 });
    expect(d.lageTeile.map((t) => t.code)).toContain("freigegeben");
    expect(d.aktion.code).toBe("empfaenger_waehlen");
  });

  it("TÉMOIN — un Leistungsnachweis SANS feuille n'a pas de PDF à mesurer : il n'est pas libéré, et rien n'est écrit", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const e = await dokumentAblage.entwurfAnlegen({
      vorlage: "LNW-FWD", vorlageVersion: "1", baustelle: KASTEN_A.key,
      zeitraum: { von: "2026-09-27", bis: "2026-09-28" }, von: "Muster Manager" });
    const f = await dokumentAblage.freigeben(e.dokument.id, { von: "Muster Manager" });
    // Le refus NOMME ce qui manque, et il ne dit pas « geht nicht ».
    expect(f.refus.code).toBe("freigabe_ohne_pdf_mass");
    const gespeichert = (await dokumentAblage.liste()).find((x) => x.id === e.dokument.id);
    expect(gespeichert.entscheidungen, "une libération a été écrite malgré le refus").toEqual([]);
    expect(gespeichert.ausgabe, "un PDF a été tiré malgré le refus").toBeNull();
    const { gross } = await beideSichten(KASTEN_A.key);
    const d = gross.dossiers.find((x) => x.dokumentId === e.dokument.id);
    expect(d.freigabe, "le Postfach montre une libération qui n'existe pas").toBeNull();
  });

  it("une Checkliste n'entre dans aucune de ces portes, et le refus le nomme", async () => {
    welt();
    vi.resetModules();
    const { dokumentAblage } = await import("../../../lib/dokument/ablage.js");
    const e = await dokumentAblage.entwurfAnlegen({
      vorlage: "JOS-QM-CL-BAU-001", vorlageVersion: "V1.0", baustelle: KASTEN_A.key, von: "Muster Manager" });
    for (const r of [
      await dokumentAblage.zuordnen(e.dokument.id, { baustelle: KASTEN_B.key, von: "Muster Manager" }),
      await dokumentAblage.freigeben(e.dokument.id, { von: "Muster Manager" }),
      await dokumentAblage.akzeptieren(e.dokument.id, { von: "Muster Manager" }),
      await dokumentAblage.korrekturAnfordern(e.dokument.id, { von: "Muster Manager", grund: "x" }),
    ]) expect(r.refus.code).toBe("kein_leistungsnachweis");
  });
});

describe("CHAÎNE · Wortlaut 266 — la clôture documentaire d'une semaine", () => {
  it("elle refuse tant que la couverture n'est pas mesurée, ou qu'il reste des attentes", async () => {
    welt();
    vi.resetModules();
    const { lnPostfachRepository } = await import("../postfachRepository.js");
    expect((await lnPostfachRepository.kwSchliessen({ kw: "KW39", offen: 0, von: "Muster Manager" })).refus.code)
      .toBe("keine_kalenderwoche");
    expect((await lnPostfachRepository.kwSchliessen({ kw: "2026-KW39", von: "Muster Manager" })).refus.code)
      .toBe("deckung_nicht_gemessen");
    expect((await lnPostfachRepository.kwSchliessen({ kw: "2026-KW39", offen: 2, von: "Muster Manager" })).refus.code)
      .toBe("deckung_offen");
    expect((await lnPostfachRepository.kwSchliessen({
      kw: "2026-KW39", offen: 0, ausnahmen: [{ sid: "s1-muster" }], von: "Muster Manager" })).refus.code)
      .toBe("ausnahme_ohne_grund");
    expect(await lnPostfachRepository.list()).toEqual([]);
  });

  it("close avec exceptions, elle le DIT ; deux clics ne font pas deux clôtures", async () => {
    welt();
    vi.resetModules();
    const { lnPostfachRepository } = await import("../postfachRepository.js");
    const r = await lnPostfachRepository.kwSchliessen({
      kw: "2026-KW39", offen: 0, von: "Muster Manager", grund: "Woche geprüft",
      ausnahmen: [{ sid: "s1-muster", grund: "Kunde verzichtet — Muster", von: "Muster Manager" }] });
    expect(r.refus).toBeUndefined();
    expect(r.abschluss.mitAusnahmen).toBe(true);
    expect(r.abschluss.ausnahmen).toEqual([{ sid: "s1-muster", grund: "Kunde verzichtet — Muster", von: "Muster Manager" }]);
    // La cloche part chez les porteurs de la vue « ln », un id par profil.
    const alle = GLOCKE.lots.flat();
    expect(alle.length).toBeGreaterThan(0);
    expect(alle.every((m) => m.ziel.view === "ln")).toBe(true);
    expect(new Set(alle.map((m) => m.id)).size).toBe(alle.length);

    const zweiter = await lnPostfachRepository.kwSchliessen({ kw: "2026-KW39", offen: 0, von: "Muster Manager" });
    expect(zweiter.refus.code).toBe("woche_schon_abgeschlossen");
    expect(await lnPostfachRepository.list()).toHaveLength(1);
  });

  it("la réouverture exige son motif, et elle n'efface pas la clôture", async () => {
    welt();
    vi.resetModules();
    const { lnPostfachRepository } = await import("../postfachRepository.js");
    expect((await lnPostfachRepository.kwOeffnen({ kw: "2026-KW39", von: "Muster Manager" })).refus.code)
      .toBe("ohne_genannten_mangel");
    expect((await lnPostfachRepository.kwOeffnen({ kw: "2026-KW39", grund: "spätes Blatt", von: "Muster Manager" })).refus.code)
      .toBe("woche_nicht_abgeschlossen");

    await lnPostfachRepository.kwSchliessen({ kw: "2026-KW39", offen: 0, von: "Muster Manager" });
    const auf = await lnPostfachRepository.kwOeffnen({
      kw: "2026-KW39", grund: "Spät eingetroffenes Blatt", von: "Muster Manager" });
    expect(auf.refus).toBeUndefined();
    const liste = await lnPostfachRepository.list();
    // LA DÉCISION PRÉCÉDENTE RESTE INSCRITE : elle est datée, pas effacée.
    expect(liste).toHaveLength(1);
    expect(liste[0].am).toBeTruthy();
    expect(liste[0].wiedereroeffnetGrund).toBe("Spät eingetroffenes Blatt");
    expect(await lnPostfachRepository.fuerKw("2026-KW39")).toBe(null);

    // Et la semaine se referme ensuite : deux clôtures, deux faits.
    const wieder = await lnPostfachRepository.kwSchliessen({ kw: "2026-KW39", offen: 0, von: "Muster Manager" });
    expect(wieder.refus).toBeUndefined();
    expect(await lnPostfachRepository.list()).toHaveLength(2);
  });
});

describe("CHAÎNE · Wortlaut 266 — la lecture commune lit le vrai magasin", () => {
  it("le grand Postfach et la section du chantier partent de la MÊME lecture", async () => {
    welt();
    vi.resetModules();
    const { dok: a } = await papier(
      { baustelle: KASTEN_A.key, zeitraum: { von: "2026-09-27", bis: "2026-09-28" } }, "InfraGO");
    const { dok: b } = await papier(
      { baustelle: KASTEN_B.key, zeitraum: { von: "2026-09-27", bis: "2026-09-27" } }, "FWD");
    const { gross, klein } = await beideSichten(KASTEN_A.key);
    expect(gross.dossiers.map((d) => d.dokumentId).sort()).toEqual([a.id, b.id].sort());
    expect(klein.dossiers.map((d) => d.dokumentId)).toEqual([a.id]);
    expect(gross.zaehler.gesamt).toBe(2);
    expect(klein.zaehler.gesamt).toBe(1);
    // La lecture du chantier n'a AUCUN état à elle : même objet, même phrase.
    const gd = gross.dossiers.find((d) => d.dokumentId === a.id);
    const kd = klein.dossiers.find((d) => d.dokumentId === a.id);
    expect(kd.lage).toBe(gd.lage);
    expect(kd.aktion).toEqual(gd.aktion);
  });
});
