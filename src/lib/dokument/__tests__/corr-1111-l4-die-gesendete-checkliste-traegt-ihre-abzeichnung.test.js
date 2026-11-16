// ============================================================
//  CORR-LIB 1 · 11.11.2026 (L4, trouvée par l'audit phasec) — LA CHECKLISTE
//  QUI PART PORTE LES COCHES DE CELLE QU'ON A VUE.
//
//  Note 29 (R34, décision du 27.10.2026) : le PDF d'une Checkliste montre ses
//  points abgezeichnet avec le nom, le rôle et l'heure. « PDF ansehen »,
//  « herunterladen » et « drucken » passent les coches au moteur ; les portes
//  qui RANGENT la pièce (`versenden`, `exportieren`) ne les
//  recevaient pas : la feuille envoyée dans l'app sortait avec la colonne OK
//  vide, alors que la feuille vue à l'écran la portait.
//
//  BANC DE COMPORTEMENT, de bout en bout : le vrai magasin (mode démo), le
//  vrai moteur, l'original de la Checkliste, et les octets RANGÉS relus par
//  pdf.js. La cloche seule est doublée.
//
//  DONNÉES INVENTÉES : « Musterstrecke Nord », « Petra Prüferin », 2026.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const GLOCKE = vi.hoisted(() => ({ lots: [] }));
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { GLOCKE.lots.push(liste); return liste; },
    async sende(n) { GLOCKE.lots.push([n]); return n; },
  },
}));

const { MEM, setDemo } = await import("../../storage.js");
const { setVerlaufAkteur } = await import("../../verlauf.js");
const { dokumentAblage } = await import("../ablage.js");
const { emptyBlock } = await import("../../woche.js");
const { akteKonsolidieren, normAktenRegister } = await import("../../akte.js");
const { postfachDerGruppe, checklisteEntwurf, checklisteGrappen, checklisteGabarit } = await import("../../checkliste.js");
await import("jspdf");
await import("jspdf-autotable");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

const NAME = "Musterstrecke Nord", KUNDE = "Muster Infra AG", ANR = "A-MUSTER-1";
const PRUEFERIN = "Petra Prüferin";
const BERTA = { an: "ma:berta-muster", name: "Berta Muster" };

function wochen() {
  const b = emptyBlock();
  b.addr = "Musterweg 1, 99999 Musterstadt";
  for (const d of [0, 1]) {
    b.titles[d] = NAME;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-19:00", kunde: KUNDE, anr: ANR,
      ap: "Muster Ansprech · 0000 000000",
      z: { eigentum: { massnahme: "fremd", material: "fremd", personal: "josan", firma: "Fremdbau Muster GmbH" }, sipla: "SIPLA-MUSTER-7" } };
  }
  const perDay = Array(7).fill(null).map(() => ({}));
  for (const d of [0, 1]) perDay[d] = { gemeldet: "Anna Muster", funktion: "150 SA" };
  b.pers = [{ perDay }];
  return [{ tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [b] }];
}

/** La Checkliste du chantier, posée au magasin comme l'écran la pose. */
async function checkliste() {
  const weeks = wochen();
  const gruppe = checklisteGrappen({ weeks })[0];
  const k = akteKonsolidieren(normAktenRegister(null), { gruppe, kunde: KUNDE, jahr: "2026" });
  const entwurf = checklisteEntwurf(postfachDerGruppe(weeks, gruppe), { akte: k.eintrag.nummer });
  const r = await dokumentAblage.entwurfAnlegen({
    vorlage: entwurf.vorlage, vorlageVersion: entwurf.vorlageVersion, akte: entwurf.akte,
    baustelle: entwurf.baustelle, zeitraum: entwurf.zeitraum, felder: entwurf.felder,
    tabellen: entwurf.tabellen, zuErgaenzen: entwurf.zuErgaenzen, von: "Anna Muster",
  });
  expect(r.refus, "le brouillon se pose").toBeUndefined();
  const zeile = r.dokument.tabellen.a1[0];
  const pruefungen = { [zeile.schluessel || zeile.nr]: {
    geprueft: true, geprueftVon: PRUEFERIN, geprueftAm: "2026-10-27T13:05:00.000Z", rolle: "einsatzleiter" } };
  return { dok: r.dokument, gabarit: checklisteGabarit(entwurf.jahr), pruefungen };
}

/** Le texte de la pièce RANGÉE (`file:<dateiId>`), relu comme la sonde de la maison. */
async function rangeText(dateiId) {
  const f = MEM["file:" + dateiId];
  expect(f, "la pièce est au magasin d'octets").toBeTruthy();
  const data = typeof f === "string" ? JSON.parse(f).data : f.data;
  const bytes = Uint8Array.from(atob(String(data).split(",")[1]), (c) => c.charCodeAt(0));
  const doc = await pdfjs.getDocument({ data: bytes, useWorkerFetch: false, isEvalSupported: false, disableFontFace: true }).promise;
  let text = "";
  for (let i = 1; i <= doc.numPages; i += 1) {
    text += (await (await doc.getPage(i)).getTextContent()).items.map((x) => String(x.str || "")).join(" ") + "\n";
  }
  return text;
}

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  GLOCKE.lots.length = 0;
  setVerlaufAkteur({ name: "Anna Muster", drole: "chefin" });
});

describe("CORR-LIB 1 (L4) · la pièce RANGÉE d'une Checkliste abgezeichnet porte ses coches", () => {
  it("« In der App senden » : le PDF envoyé porte le nom et l'heure de qui a contrôlé", async () => {
    const { dok, gabarit, pruefungen } = await checkliste();
    const r = await dokumentAblage.versenden(dok.id, gabarit, { empfaenger: [BERTA], von: "Anna Muster", pruefungen });
    expect(r.refus).toBeUndefined();
    expect(r.gesendet).toBe(1);
    const text = await rangeText(r.dokument.ausgabe.dateiId);
    expect(text, "avant : la colonne OK partait vide").toContain(PRUEFERIN);
    expect(text).toContain("27.10.26 14:05");
    // La cloche désigne CETTE pièce, pas une autre.
    expect(GLOCKE.lots[0][0].dateiId).toBe(r.dokument.ausgabe.dateiId);
  }, 60_000);

  it("« Exportieren » range la même feuille que celle qu'on voit", async () => {
    const a = await checkliste();
    const e = await dokumentAblage.exportieren(a.dok.id, a.gabarit, { von: "Anna Muster", pruefungen: a.pruefungen });
    expect(e.refus).toBeUndefined();
    expect(await rangeText(e.dokument.ausgabe.dateiId)).toContain(PRUEFERIN);
    // « Freigeben » n'est pas concerné : la porte refuse tout ce qui n'est pas un
    // Leistungsnachweis, une Checkliste n'y passe donc jamais.
    const f = await dokumentAblage.freigeben(a.dok.id, { von: "Anna Muster", gabarit: a.gabarit });
    expect(f.refus && f.refus.code).toBe("kein_leistungsnachweis");
  }, 60_000);

  it("SANS l'option, rien ne change : aucune coche inventée, la pièce part comme avant", async () => {
    const { dok, gabarit } = await checkliste();
    const r = await dokumentAblage.versenden(dok.id, gabarit, { empfaenger: [BERTA], von: "Anna Muster" });
    expect(r.refus).toBeUndefined();
    expect(await rangeText(r.dokument.ausgabe.dateiId)).not.toContain(PRUEFERIN);
  }, 60_000);

  it("une option qui n'est pas un objet de coches ne casse pas l'envoi", async () => {
    const { dok, gabarit } = await checkliste();
    const r = await dokumentAblage.versenden(dok.id, gabarit, { empfaenger: [BERTA], von: "Anna Muster", pruefungen: "oui" });
    expect(r.refus).toBeUndefined();
    expect(r.gesendet).toBe(1);
  }, 60_000);
});
