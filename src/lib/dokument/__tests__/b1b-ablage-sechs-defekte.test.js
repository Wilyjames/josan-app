// ============================================================
//  01.10.2026 · MISSION B1b, décision Q-B1 ⑥ — LES SIX DÉFAUTS RÉELS DE
//  `dokumentAblage`, CHACUN TENU PAR SON BANC.
//
//  BANC DE COMPORTEMENT DU MAGASIN (le vrai storage.js en mode démo, la cloche
//  doublée et relue). Aucun écran, aucun navigateur : un banc n'est pas un
//  navigateur, et rien ici ne dit qu'un bouton marche à l'écran.
//
//  Ce que la décision tranche, et que chaque bloc tient :
//   ① `entwurfAnlegen` porte une clé d'idempotence ;
//   ② `papierLnAnlegen` compare l'empreinte du scan ;
//   ③ `korrekturAnfordern` rend `wiederholung` pour une demande identique
//      encore ouverte ;
//   ④ `versionAnlegen` refuse s'il existe déjà un `vorgaenger === alt.id` ;
//   ⑤ `rueckgabe` ne dépose ni n'écrit deux fois ;
//   ⑥ `versenden` ne renvoie pas les cloches au second clic.
//
//  Ce qui lance chaque règle : l'appel de la porte (les écrans LnwTab,
//  PhaseCSchirme, LnPostfach, MaDokument, et la file qui rejoue un geste).
//  Qui reçoit son résultat : l'appelant, qui lit `wiederholung` ou `refus`.
//
//  Mutants montrés au rapport B1b : chaque garde neuve neutralisée fait
//  tomber SON bloc, puis le fichier est rétabli.
//
//  DONNÉES INVENTÉES : « Anna Muster », « Berta Muster », « Cem Muster »,
//  « Musterstadt ». Aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const GLOCKE = vi.hoisted(() => ({ lots: [] }));
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { GLOCKE.lots.push(liste); return liste; },
    async sende(n) { GLOCKE.lots.push([n]); return n; },
  },
}));

const { MEM, setDemo, sGet, sSeriell } = await import("../../storage.js");
const { setVerlaufAkteur, EVENTLOG_KEY } = await import("../../verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const { DOKUMENT_REFUS } = await import("../objekt.js");
await import("jspdf");
await import("jspdf-autotable");

const GABARIT = {
  id: "P-VORLAGE-B1B", version: "V0.1 (erfunden)", titel: "P-Prüfbogen Musterstadt",
  kopf: [{ feld: "akte", label: "AKTE" }],
  abschnitte: [{ art: "felder", titel: "A. Leistung", felder: [{ feld: "leistung_soll", label: "SOLL" }] }],
  unterschriften: [{ label: "Ort, Datum" }],
};
const entwurf = (extra = {}) => dokumentAblage.entwurfAnlegen({
  vorlage: GABARIT.id, vorlageVersion: GABARIT.version, akte: "AKTE-B1B", baustelle: "28.09-04.10.26|0", zeitraum: { von: "2026-09-28", bis: "2026-10-04" },   // AUD-D08-402 (04.11.2026) : on n'accepte qu'un LN zugeordnet
  felder: { akte: { wert: "AKTE-B1B", schicht: "plan", herkunft: "Aktenregister" },
    leistung_soll: { wert: "100 m", schicht: "plan", herkunft: "Wochenplan" } },
  von: "Anna Muster", ...extra,
});
const SCAN_A = { name: "P-scan-a.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQKQQ==" };
const SCAN_B = { name: "P-scan-b.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQKQg==" };

async function journal() {
  await sSeriell(EVENTLOG_KEY, async () => null);
  await sSeriell(EVENTLOG_KEY, async () => null);
  return (await sGet(EVENTLOG_KEY, [])).map((e) => e.aktion);
}
const dokumente = async () => sGet(DOKUMENTE_KEY, []);
const dateien = () => Object.keys(MEM).filter((k) => k.startsWith("file:"));

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  GLOCKE.lots.length = 0;
  setVerlaufAkteur({ name: "Anna Muster", drole: "teamleiter" });
});

describe("① entwurfAnlegen — la clé d'idempotence", () => {
  it("le même geste rejoué avec sa clé retrouve la fiche : une seule fiche, une seule ligne au journal", async () => {
    const a = await entwurf({ kennung: "geste-1" });
    const b = await entwurf({ kennung: "geste-1" });
    expect(a.refus).toBeUndefined();
    expect(a.wiederholung).toBe(false);
    expect(b.wiederholung, "le second clic a posé une seconde fiche").toBe(true);
    expect(b.dokument.id).toBe(a.dokument.id);
    expect(await dokumente()).toHaveLength(1);
    expect((await journal()).filter((x) => x === "ausgangsdokument_erzeugt")).toHaveLength(1);
  });
  it("deux gestes, deux clés, deux fiches ; sans clé la porte ne cache pas qu'elle ne peut pas reconnaître un rejeu", async () => {
    await entwurf({ kennung: "geste-1" });
    await entwurf({ kennung: "geste-2" });
    expect(await dokumente()).toHaveLength(2);
    const ohne = await entwurf();
    expect(ohne.ohneKennung).toBe(true);
    expect((await entwurf({ kennung: "geste-3" })).ohneKennung).toBeUndefined();
  });
});

describe("② papierLnAnlegen — l'empreinte du scan", () => {
  it("le même scan déposé deux fois ne fait qu'un Papier-LN et qu'un octet au magasin", async () => {
    const a = await dokumentAblage.papierLnAnlegen({ datei: SCAN_A, herkunft: "Post", von: "Anna Muster" });
    const b = await dokumentAblage.papierLnAnlegen({ datei: SCAN_A, herkunft: "Post", von: "Anna Muster" });
    expect(a.refus).toBeUndefined();
    expect(a.dokument.eingang.empreinte, "l'empreinte n'est pas rangée").toMatch(/^[0-9a-f]{64}$/);
    expect(b.wiederholung, "le même scan a fait un second Papier-LN").toBe(true);
    expect(b.dokument.id).toBe(a.dokument.id);
    expect(b.dateiId).toBe(a.dateiId);
    expect(await dokumente()).toHaveLength(1);
    expect(dateien(), "l'octet est parti deux fois au magasin").toHaveLength(1);
  });
  it("un autre scan est un autre papier ; un Papier-LN archivé ne retient plus son scan", async () => {
    const a = await dokumentAblage.papierLnAnlegen({ datei: SCAN_A, von: "Anna Muster" });
    await dokumentAblage.papierLnAnlegen({ datei: SCAN_B, von: "Anna Muster" });
    expect(await dokumente()).toHaveLength(2);
    setVerlaufAkteur({ name: "Anna Muster", drole: "chefin" });
    expect((await dokumentAblage.archivieren(a.dokument.id, { grund: "P-Doppel erfasst", von: "Anna Muster" })).refus).toBeUndefined();
    const c = await dokumentAblage.papierLnAnlegen({ datei: SCAN_A, von: "Anna Muster" });
    expect(c.wiederholung).toBe(false);
    expect(await dokumente()).toHaveLength(3);
  });
});

describe("③ korrekturAnfordern — une demande identique encore ouverte", () => {
  const anfrage = (id, extra = {}) => dokumentAblage.korrekturAnfordern(id, {
    von: "Berta Muster", art: "feld", grund: "P-Pause stimmt nicht", ...extra,
  });
  it("le second clic rend la demande ouverte au lieu d'en empiler une seconde", async () => {
    const p = await dokumentAblage.papierLnAnlegen({ datei: SCAN_A, von: "Anna Muster" });
    const a = await anfrage(p.dokument.id);
    const b = await anfrage(p.dokument.id);
    expect(a.refus).toBeUndefined();
    expect(a.wiederholung).toBe(false);
    expect(b.wiederholung, "deux demandes identiques empilées").toBe(true);
    expect(b.korrektur.am).toBe(a.korrektur.am);
    const [d] = await dokumente();
    expect(d.entscheidungen.filter((e) => e.art === "korrektur_angefordert")).toHaveLength(1);
    expect((await journal()).filter((x) => x === "ausgangsdokument_korrektur_angefordert")).toHaveLength(1);
  });
  it("un autre motif est une autre demande ; après l'acceptation, la même demande se repose", async () => {
    // AUD-D08-402 (04.11.2026) : on n'accepte qu'un LN zugeordnet (Baustelle + Leistungszeitraum)
    const p = await dokumentAblage.papierLnAnlegen({ datei: SCAN_A, von: "Anna Muster", zuordnung: { baustelle: "28.09-04.10.26|0", zeitraum: { von: "2026-09-28", bis: "2026-10-04" } } });
    await anfrage(p.dokument.id);
    expect((await anfrage(p.dokument.id, { grund: "P-Datum stimmt nicht" })).wiederholung).toBe(false);
    expect((await dokumentAblage.akzeptieren(p.dokument.id, { von: "Anna Muster" })).refus).toBeUndefined();
    expect((await anfrage(p.dokument.id)).wiederholung, "une demande fermée ne se repose plus").toBe(false);
    const [d] = await dokumente();
    expect(d.entscheidungen.filter((e) => e.art === "korrektur_angefordert")).toHaveLength(3);
  });
});

describe("④ versionAnlegen — une fassung n'a qu'une suite", () => {
  it("la seconde version tirée de la même feuille est refusée, et le refus nomme la suite qui existe", async () => {
    const e = await entwurf();
    const v2 = await dokumentAblage.versionAnlegen(e.dokument.id, { grund: "P-Korrektur", von: "Anna Muster" });
    expect(v2.refus).toBeUndefined();
    const zwei = await dokumentAblage.versionAnlegen(e.dokument.id, { grund: "P-Korrektur", von: "Anna Muster" });
    expect(zwei.refus && zwei.refus.code, "la chaîne bifurque").toBe("schon_nachfolger");
    expect(zwei.refus.nachfolger).toBe(v2.dokument.id);
    expect(zwei.refus.text).toBe(DOKUMENT_REFUS.schon_nachfolger);
    expect(await dokumente()).toHaveLength(2);
    // On repart de la suite : elle, elle n'a pas encore de suite.
    expect((await dokumentAblage.versionAnlegen(v2.dokument.id, { von: "Anna Muster" })).refus).toBeUndefined();
  });
});

describe("⑤ rueckgabe — ni deux dépôts ni deux écritures", () => {
  it("la même pièce rejouée est rendue telle quelle : un octet, une ligne au journal", async () => {
    const e = await entwurf();
    const a = await dokumentAblage.rueckgabe(e.dokument.id, { datei: SCAN_A, woche: "40", version: 1, von: "Anna Muster" });
    expect(a.refus).toBeUndefined();
    expect(a.dokument.rueckgabe.empreinte).toMatch(/^[0-9a-f]{64}$/);
    const b = await dokumentAblage.rueckgabe(e.dokument.id, { datei: SCAN_A, woche: "40", version: 1, von: "Anna Muster" });
    expect(b.wiederholung, "la même pièce a été déposée deux fois").toBe(true);
    expect(dateien()).toHaveLength(1);
    expect((await journal()).filter((x) => x === "ausgangsdokument_rueckgabe")).toHaveLength(1);
  });
  it("une AUTRE pièce remplace la précédente : c'est ainsi qu'un scan raté se corrige", async () => {
    const e = await entwurf();
    await dokumentAblage.rueckgabe(e.dokument.id, { datei: SCAN_A, woche: "40", version: 1, von: "Anna Muster" });
    const b = await dokumentAblage.rueckgabe(e.dokument.id, { datei: SCAN_B, woche: "40", version: 1, von: "Anna Muster" });
    expect(b.wiederholung).toBe(false);
    expect(dateien()).toHaveLength(2);
    const [d] = await dokumente();
    expect(d.rueckgabe.name).toBe("P-scan-b.pdf");
  });
});

describe("⑥ versenden — le second clic ne resonne pas", () => {
  const BERTA = { name: "Berta Muster", maId: "ma-berta", an: "ma:ma-berta" };
  const CEM = { name: "Cem Muster", maId: "ma-cem", an: "ma:ma-cem" };
  it("le même envoi rejoué ne tire rien, ne sonne rien, n'écrit rien", async () => {
    const e = await entwurf();
    const a = await dokumentAblage.versenden(e.dokument.id, GABARIT, { empfaenger: [BERTA], von: "Anna Muster" });
    expect(a.refus).toBeUndefined();
    expect(a.gesendet).toBe(1);
    const b = await dokumentAblage.versenden(e.dokument.id, GABARIT, { empfaenger: [BERTA], von: "Anna Muster" });
    expect(b.wiederholung, "le second clic a resonné").toBe(true);
    expect(b.gesendet).toBe(0);
    expect(GLOCKE.lots.flat()).toHaveLength(1);
    const [d] = await dokumente();
    expect(d.umlauf.filter((u) => u.art === "app_gesendet")).toHaveLength(1);
    expect(d.umlauf[0].an).toEqual(["ma-berta"]);
  });
  it("la personne oubliée reçoit sa cloche, et seulement elle", async () => {
    const e = await entwurf();
    await dokumentAblage.versenden(e.dokument.id, GABARIT, { empfaenger: [BERTA], von: "Anna Muster" });
    const b = await dokumentAblage.versenden(e.dokument.id, GABARIT, { empfaenger: [BERTA, CEM], von: "Anna Muster" });
    expect(b.wiederholung).toBe(false);
    expect(b.gesendet).toBe(1);
    expect(GLOCKE.lots[1].map((m) => m.an)).toEqual(["ma:ma-cem"]);
  });
});
