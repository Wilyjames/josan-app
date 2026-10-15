// ============================================================
//  LAUF 4 · D1 — ORPHELINS, PAQUET 1 (`lib/dokument` + `lib/audit`).
//  35 gestes, 28 portes. CE BANC JUGE LES 7 PORTES QUE J'AI ANNONCÉES
//  PRÉSUMÉES EN DÉFAUT — et la mesure en renvoie QUATRE à la classe des
//  fausses accusations.
//
//  LE CRITÈRE EST CELUI DE M4, et il est plus serré que « la maison fait
//  pareil » : UNE CONDITION SUR UN AVIS EST UNE DÉCISION QUAND LA MAISON DIT
//  POURQUOI **ET** QUE LES PORTES SŒURS FONT PAREIL. IL EN MANQUE UNE ? C'EST
//  UN DÉFAUT. Les deux moitiés se mesurent ici, pas se supposent.
//
//  LA MOITIÉ « LES SŒURS » EST MESURÉE À L'ARBRE DE SYNTAXE, pas à l'œil :
//  des 14 portes `async` du registre, TROIS déclarent une `meldung`
//  (`korrekturMelden`, `wirksamkeitPruefen`, `erklaerungAbgeben`) et ONZE
//  n'en déclarent aucune. Le silence est donc la NORME de ce dépôt, et les
//  trois exceptions tombent toutes au même endroit : là où le dossier CHANGE
//  DE MAIN (une correction rapportée, un verdict d'efficacité, une
//  explication donnée). La maison dit pourquoi en toutes lettres à deux
//  endroits : `melde()` saute le rôle qui vient d'agir (« celui qui agit ne
//  se prévient toujours pas lui-même », NK_MELDEN_AN) et `erklaerungAbgeben`
//  écrit sa raison (« la file prévient ceux qui l'évaluent »).
//
//  ET UNE SIXIÈME ESPÈCE DE FAUSSE ACCUSATION, mesurée ici : un contrôle
//  NOTIFICATION qui EXIGE UNE ÉMISSION d'une porte dont l'acte même est de
//  RETIRER une cloche (`erklaerungZurueckziehen`, §11.1, son propre
//  `@rueckweg`). Aucune émission ne peut le satisfaire : il accuse une porte
//  d'avoir fait exactement ce qu'on lui demande.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { createRequire } from "node:module";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../lib/verlauf.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as NK, NK_KEY } from "../../lib/audit/nichtkonformitaeten.js";
import { dokumentAblage, DOKUMENTE_KEY } from "../../lib/dokument/ablage.js";

const QM = { name: "Gerda Muster", drole: "qm" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: QM.name, rolle: "qm" });
});

const dossier = () => NK.erfassen({ herkunft: "meldung", titel: "Treffpunkt falsch übermittelt",
  ziel: { art: "baustelle", id: "Kandel" }, beschreibung: "Süd statt Nord" });
const register = async () => (await sGet(NK_KEY, [])) || [];
const avisVon = async (wer) => notificationsRepository.list(wer);
/** LE NOMBRE D'AVIS DU REGISTRE chez un destinataire. On compte par DELTA,
 *  jamais en valeur absolue : la boîte porte aussi la GRAINE DE DÉMO, et un
 *  `toHaveLength(0)` sur une boîte seedée rend un rouge qui n'accuse que la
 *  mesure (c'est la leçon du 13.10, et elle s'est reproduite ici au premier
 *  essai : `teamleiter` portait déjà un avis avant tout geste). */
const compte = async (drole) => (await avisVon({ art: "dispo", drole }))
  .filter((x) => x.typ === "nichtkonformitaet").length;
const compteMa = async (id) => (await avisVon({ art: "ma", id }))
  .filter((x) => x.typ === "nichtkonformitaet").length;

// ------------------------------------------------------------
//  ① LA MOITIÉ « LES SŒURS FONT PAREIL », MESURÉE
// ------------------------------------------------------------
describe("① Le silence est la grammaire de ce registre — mesuré, pas supposé", () => {
  const SRC = "src/lib/audit/nichtkonformitaeten.js";
  const portes = (() => {
    const require_ = createRequire("/home/user/josan-app/package.json");
    const { parse } = require_("@babel/parser");
    const _t = require_("@babel/traverse"); const traverse = _t.default || _t;
    const code = fs.readFileSync(new URL("../../../" + SRC, import.meta.url), "utf8");
    const out = [];
    traverse(parse(code, { sourceType: "module" }), {
      ObjectMethod(p) {
        const nom = p.node.key && (p.node.key.name || p.node.key.value);
        if (!nom || !p.node.async) return;
        const src = code.slice(p.node.start, p.node.end);
        // DEUX ROUTES D'ÉMISSION, et un scan qui n'en lit qu'une se trompe :
        // `erklaerungAnfordern` ne déclare aucune `meldung`, elle appelle
        // `sende` directement. Le RETRAIT, lui, n'est pas une émission.
        out.push({ nom,
          sonne: /meldung\s*:/.test(src) || /notificationsRepository\.sende\s*\(/.test(src),
          retrait: /notificationsRepository\.zurueckziehen/.test(src) });
      },
    });
    return out;
  })();

  it("des 14 portes du registre, QUATRE émettent et dix se taisent", () => {
    expect(portes).toHaveLength(14);
    const sonnent = portes.filter((x) => x.sonne).map((x) => x.nom).sort();
    expect(sonnent).toEqual(["erklaerungAbgeben", "erklaerungAnfordern",
      "korrekturMelden", "wirksamkeitPruefen"]);
    // et UNE porte RETIRE, ce qui n'est pas émettre : la sixième espèce.
    expect(portes.filter((x) => x.retrait).map((x) => x.nom))
      .toEqual(["erklaerungZurueckziehen"]);
  });

  it("les quatre qui émettent sont les PASSAGES DE MAIN, et les trois accusées se taisent comme leurs sœurs", () => {
    const muet = (n) => portes.find((x) => x.nom === n && !x.sonne);
    for (const n of ["sofortmassnahme", "ursacheFesthalten", "massnahmeHinzufuegen"])
      expect(muet(n), n).toBeTruthy();
    // leurs sœurs de la même séquence numérotée, muettes elles aussi
    for (const n of ["erfassen", "bewerten", "massnahmeZurueckziehen", "schliessen", "wiedereroeffnen"])
      expect(muet(n), n).toBeTruthy();
  });

  it("et la maison dit POURQUOI : celui qui agit ne se prévient pas lui-même", async () => {
    const code = fs.readFileSync(new URL("../../../" + SRC, import.meta.url), "utf8");
    // la phrase est enveloppée sur deux lignes dans le fichier : on lit le
    // texte, pas sa mise en page (premier essai de ce banc : faux rouge).
    expect(code.replace(/\s*\n\s*\*?\s*/g, " "))
      .toMatch(/celui qui agit ne se prévient toujours pas lui-même/);
    expect(code).toMatch(/if \(an === rolle\) continue;/);
    // Mesuré à la porte : le QM qui rapporte la correction ne reçoit pas sa
    // propre cloche, les trois autres profils du registre la reçoivent.
    const n = await dossier();
    const id = n.nichtkonformitaet.id;
    await NK.bewerten({ id, schwere: "mittel", wesentlich: false, ...QM });
    // `korrekturMelden` rapporte UNE mesure : sans elle, elle refuse
    // (`massnahme_unbekannt`), et un refus ne sonne pas. Premier essai de ce
    // banc : `massnahmeId: null` — la porte refusait, et le témoin rougissait
    // pour la mesure, pas pour le code.
    const r = await NK.massnahmeHinzufuegen({ id, art: "korrektur",
      text: "Rückbestätigung einführen", verantwortlich: "Einsatzleitung",
      frist: "2026-11-30", ...QM });
    const m = r.nichtkonformitaet.massnahmen[0];
    const avant = { qm: await compte("qm"), chefin: await compte("chefin") };
    const rk = await NK.korrekturMelden({ id, massnahmeId: m.id,
      text: "Treffpunkt korrigiert", ...QM });
    expect(rk.refus, "la porte ne refuse pas").toBeFalsy();
    expect(await compte("qm") - avant.qm, "le QM qui agit ne se sonne pas").toBe(0);
    expect(await compte("chefin") - avant.chefin, "les autres apprennent").toBe(1);
  });
});

// ------------------------------------------------------------
//  ② LES TROIS NOTIFICATION — PAS DES DÉFAUTS. Les deux moitiés du critère
//  de M4 sont réunies, et la mesure le confirme à la porte.
// ------------------------------------------------------------
describe("② `sofortmassnahme`, `ursacheFesthalten`, `massnahmeHinzufuegen` — le pas écrit au dossier ne sonne pas", () => {
  it("les trois écrivent au dossier, laissent leur trace, et ne sonnent chez personne", async () => {
    const { nichtkonformitaet: n } = await dossier();
    const DROLES = ["teamleiter", "chefin", "qm", "einsatzleiter"];
    const avant = {};
    for (const d of DROLES) avant[d] = await compte(d);
    await NK.sofortmassnahme({ id: n.id, text: "Treffpunkt per Telefon durchgegeben", ...QM });
    await NK.ursacheFesthalten({ id: n.id, warum: ["Übermittlung mündlich", "kein Gegenlesen"],
      ergebnis: "Prozess ohne Rückbestätigung", ...QM });
    await NK.massnahmeHinzufuegen({ id: n.id, art: "korrektur", text: "Rückbestätigung einführen",
      verantwortlich: "Einsatzleitung", frist: "2026-11-30", ...QM });

    const d = (await register()).find((x) => x.id === n.id);
    expect(d.sofortmassnahme.text).toBe("Treffpunkt per Telefon durchgegeben");
    expect(d.ursache.warum).toHaveLength(2);
    expect(d.massnahmen).toHaveLength(1);
    // LA TRACE EST LÀ — ce n'est pas un acte muet, c'est un acte non sonnant.
    // `spure()` écrit dans le domaine « audit », pas « nichtkonformitaet » :
    // mesuré à la source (l.384), après un premier essai qui lisait un
    // domaine qui n'existe pas et rendait une liste vide.
    const spur = (await verlaufListe("audit")).map((e) => e.aktion);
    for (const a of ["nichtkonformitaet_sofortmassnahme", "nichtkonformitaet_ursache",
      "nichtkonformitaet_massnahme"]) expect(spur).toContain(a);
    // Et aucune cloche DE PLUS, chez aucun des quatre destinataires.
    for (const d of DROLES) expect(await compte(d) - avant[d], d).toBe(0);
  });
});

// ------------------------------------------------------------
//  ③ `erklaerungZurueckziehen` — LA SIXIÈME ESPÈCE.
//  On lui reproche « aucun avis n'est parti ». C'est son MÉTIER : elle RETIRE
//  la cloche que `erklaerungAnfordern` avait posée chez la personne (§11.1,
//  « l'émetteur retire sa cloche quand le fait est réglé »).
// ------------------------------------------------------------
describe("③ Retirer une cloche n'est pas en émettre une", () => {
  it("la demande sonne chez la personne, le retrait l'enlève — et n'en émet aucune", async () => {
    const { nichtkonformitaet: n } = await dossier();
    const { erklaerung: e } = await NK.erklaerungAnfordern({ id: n.id, maId: "ma-adel",
      name: "Adel Muster", frage: "Was ist passiert?", ...QM });
    expect(await compteMa("ma-adel"), "la demande sonne chez la personne").toBe(1);

    await NK.erklaerungZurueckziehen({ id: n.id, erklaerungId: e.id,
      grund: "An die falsche Person gestellt", ...QM });
    // La cloche a DISPARU : c'est l'effet qu'on attend d'un retrait.
    expect(await compteMa("ma-adel"), "le retrait l'enlève").toBe(0);
    // Et la question reste au dossier, marquée retirée, avec son motif.
    const d = (await register()).find((x) => x.id === n.id);
    const q = d.erklaerungen.find((x) => x.id === e.id);
    expect(q.zurueckgezogenAm).toBeTruthy();
    expect(q.zurueckgezogenGrund).toBe("An die falsche Person gestellt");
  });
});

// ------------------------------------------------------------
//  ④ LES DEUX VRAIS REJEUX DU REGISTRE — l'identifiant de la pièce se
//  dérive du COMPTE des pièces existantes (`-E01`, `-M01`), si bien qu'un
//  second appel identique fabrique `-E02` / `-M02` : une pièce de plus, et
//  pour l'explication une cloche de plus chez la personne.
// ------------------------------------------------------------
describe("④ La même demande, la même mesure, deux fois", () => {
  it("la MÊME question à la MÊME personne ne fabrique pas deux demandes", async () => {
    const { nichtkonformitaet: n } = await dossier();
    const arg = { id: n.id, maId: "ma-adel", name: "Adel Muster",
      frage: "Was ist passiert?", ...QM };
    await NK.erklaerungAnfordern({ ...arg });
    await NK.erklaerungAnfordern({ ...arg });
    const d = (await register()).find((x) => x.id === n.id);
    expect(d.erklaerungen).toHaveLength(1);
    expect(await compteMa("ma-adel")).toBe(1);
  });

  it("une AUTRE question, ou une autre personne, passe toujours", async () => {
    const { nichtkonformitaet: n } = await dossier();
    const base = { id: n.id, maId: "ma-adel", name: "Adel Muster", ...QM };
    await NK.erklaerungAnfordern({ ...base, frage: "Was ist passiert?" });
    await NK.erklaerungAnfordern({ ...base, frage: "Und wann?" });
    await NK.erklaerungAnfordern({ ...base, maId: "ma-bert", name: "Bert Beispiel",
      frage: "Was ist passiert?" });
    const d = (await register()).find((x) => x.id === n.id);
    expect(d.erklaerungen).toHaveLength(3);
  });

  it("une question RETIRÉE se repose : le retrait rend le geste neuf", async () => {
    const { nichtkonformitaet: n } = await dossier();
    const arg = { id: n.id, maId: "ma-adel", name: "Adel Muster",
      frage: "Was ist passiert?", ...QM };
    const { erklaerung: e } = await NK.erklaerungAnfordern({ ...arg });
    await NK.erklaerungZurueckziehen({ id: n.id, erklaerungId: e.id, grund: "Irrtum", ...QM });
    await NK.erklaerungAnfordern({ ...arg });
    const d = (await register()).find((x) => x.id === n.id);
    expect(d.erklaerungen).toHaveLength(2);
  });

  it("la MÊME mesure, deux fois, ne fabrique pas deux mesures", async () => {
    const { nichtkonformitaet: n } = await dossier();
    const arg = { id: n.id, art: "korrektur", text: "Rückbestätigung einführen",
      verantwortlich: "Einsatzleitung", frist: "2026-11-30", ...QM };
    await NK.massnahmeHinzufuegen({ ...arg });
    await NK.massnahmeHinzufuegen({ ...arg });
    const d = (await register()).find((x) => x.id === n.id);
    expect(d.massnahmen).toHaveLength(1);
  });

  it("une mesure RÉELLEMENT différente passe toujours", async () => {
    const { nichtkonformitaet: n } = await dossier();
    const arg = { id: n.id, art: "korrektur", text: "Rückbestätigung einführen",
      verantwortlich: "Einsatzleitung", frist: "2026-11-30", ...QM };
    await NK.massnahmeHinzufuegen({ ...arg });
    await NK.massnahmeHinzufuegen({ ...arg, text: "Checkliste ergänzen" });
    await NK.massnahmeHinzufuegen({ ...arg, art: "vorbeugung" });
    await NK.massnahmeHinzufuegen({ ...arg, verantwortlich: "Teamleitung" });
    const d = (await register()).find((x) => x.id === n.id);
    expect(d.massnahmen).toHaveLength(4);
  });

  it("une mesure RETIRÉE se repose", async () => {
    const { nichtkonformitaet: n } = await dossier();
    const arg = { id: n.id, art: "korrektur", text: "Rückbestätigung einführen",
      verantwortlich: "Einsatzleitung", frist: "2026-11-30", ...QM };
    const r = await NK.massnahmeHinzufuegen({ ...arg });
    const m = r.nichtkonformitaet.massnahmen[0];
    await NK.massnahmeZurueckziehen({ id: n.id, massnahmeId: m.id, grund: "Irrtum", ...QM });
    await NK.massnahmeHinzufuegen({ ...arg });
    const d = (await register()).find((x) => x.id === n.id);
    expect(d.massnahmen.filter((x) => !x.zurueckgezogenAm)).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ⑤ `lib/dokument` — LES DEUX ACCUSÉES DONT LA GARDE EXISTE DÉJÀ, ET QUE
//  LA MAISON A ÉCRITE NOIR SUR BLANC. On ne corrige pas une garde qui marche :
//  on la MESURE, et si elle tient, le rouge accuse autre chose.
//
//  `papierLnAnlegen` (Q-B1 ⑥ du 01.10.2026) pèse l'empreinte SHA-256 des
//  octets AVANT le dépôt. Et la maison a écrit la dégradation elle-même :
//  « Sans WebCrypto, l'empreinte est `null`, et `null` ne se compare à rien :
//  la porte dépose comme avant et le dit (`ohneEmpreinte: true`) ». Le FAIL
//  du relevé mesure justement un OCTET qui apparaît (`file:dokr-… : absent →
//  {data…}`) : c'est la signature d'un dépôt fait faute d'empreinte, donc
//  d'une enveloppe de banc SANS WebCrypto — la deuxième espèce de fausse
//  accusation, avec son mécanisme nommé. Ici, WebCrypto est là, et la garde
//  tient : c'est ce que ce bloc établit.
// ------------------------------------------------------------
const SCAN = { name: "ln-scan.pdf", type: "application/pdf",
  data: "data:application/pdf;base64,JVBERi0xLjQKJVBhcGllci1MTi1EMQo=" };
const dokumente = async () => ((await sGet(DOKUMENTE_KEY, [])) || []);
const blobs = () => Object.keys(MEM).filter((k) => k.startsWith("file:dokr-"));

describe("⑤ `dokumentAblage` — deux gardes qui tiennent, mesurées", () => {
  it("WebCrypto est bien là dans cette enveloppe : l'empreinte se calcule", async () => {
    // Sans cette clause, les deux suivantes ne prouveraient rien : elles
    // pourraient passer parce que la garde est désarmée, pas parce qu'elle tient.
    expect(typeof globalThis.crypto?.subtle?.digest).toBe("function");
  });

  it("le même scan déposé deux fois : UN Papier-LN et UN octet au magasin", async () => {
    setVerlaufAkteur({ name: "Anna Muster", rolle: "lnb", drole: "lnb" });
    const a = await dokumentAblage.papierLnAnlegen({ datei: SCAN, herkunft: "Post", von: "Anna Muster" });
    expect(a.refus, a.refus && a.refus.text).toBeUndefined();
    expect(a.dokument.eingang.empreinte).toMatch(/^[0-9a-f]{64}$/);
    const b = await dokumentAblage.papierLnAnlegen({ datei: SCAN, herkunft: "Post", von: "Anna Muster" });
    expect(b.wiederholung).toBe(true);
    expect(b.dokument.id).toBe(a.dokument.id);
    expect(await dokumente()).toHaveLength(1);
    expect(blobs(), "l'octet est parti deux fois au magasin").toHaveLength(1);
  });

  it("`nachfuehren` rejoué à l'identique rend « unveraendert » et n'écrit rien", async () => {
    setVerlaufAkteur({ name: "Anna Muster", rolle: "lnb", drole: "lnb" });
    const arg = { vorlage: "vorlage-checkliste", akte: "A-2026-001",
      baustellen: ["Kandel"], felder: { ort: "Kandel" }, tabellen: null,
      zuErgaenzen: null, von: "Anna Muster", grund: "Mit der Akte automatisch erzeugt" };
    const a = await dokumentAblage.nachfuehren({ ...arg });
    expect(a.refus, a.refus && a.refus.text).toBeUndefined();
    expect(a.art).toBe("angelegt");
    const avant = JSON.stringify(await dokumente());
    const b = await dokumentAblage.nachfuehren({ ...arg });
    expect(b.art).toBe("unveraendert");
    expect(JSON.stringify(await dokumente())).toBe(avant);
    expect(await dokumente()).toHaveLength(1);
  });

  it("et un contenu RÉELLEMENT neuf fait bien une version de plus", async () => {
    setVerlaufAkteur({ name: "Anna Muster", rolle: "lnb", drole: "lnb" });
    const arg = { vorlage: "vorlage-checkliste", akte: "A-2026-001",
      baustellen: ["Kandel"], felder: { ort: "Kandel" }, tabellen: null,
      zuErgaenzen: null, von: "Anna Muster", grund: "Erstanlage" };
    await dokumentAblage.nachfuehren({ ...arg });
    const b = await dokumentAblage.nachfuehren({ ...arg, felder: { ort: "Kandel", stunden: 8 },
      grund: "Stunden ergänzt" });
    expect(b.art).toBe("neue_version");
    expect((await dokumente()).length).toBeGreaterThan(1);
  });
});
