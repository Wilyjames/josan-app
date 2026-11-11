// ============================================================
//  REV-PHASEC 5 (11.11.2026) — L4 BOUT EN BOUT : l'hôte de la phase C
//  (PhaseCSchirme, panneau DOKUMENT) → la porte réelle `dokumentAblage.versenden`
//  / `exportieren` (avec l'option de CORR-LIB 1) → la pièce RANGÉE au magasin
//  d'octets, relue par pdf.js : elle porte le nom et l'heure de qui a coché.
//  Avant (hôte sans `pruefungen`) : la colonne OK de la pièce rangée était vide.
//  Seul react-query est doublé (les lectures de l'hôte). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const Q = vi.hoisted(() => ({ antworten: new Map(), ansicht: null }));
vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: ({ queryKey }) => ({ data: Q.antworten.get(JSON.stringify(queryKey)), isError: false }),
  useQueryClient: () => ({ invalidateQueries: () => {} }),
}));
vi.mock("../../modules/dateien/components/DokumentAnsicht.jsx", () => ({ default: (props) => { Q.ansicht = props; return null; } }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { dokumentAblage, DOKUMENTE_QK } = await import("../../lib/dokument/ablage.js");
const { emptyBlock } = await import("../../lib/woche.js");
const { akteKonsolidieren, normAktenRegister } = await import("../../lib/akte.js");
const { postfachDerGruppe, checklisteEntwurf, checklisteGrappen, pruefSchluessel } = await import("../../lib/checkliste.js");
const { PHASEC_SCHIRME } = await import("../../lib/phasec.js");
const { default: PhaseCSchirme } = await import("../../modules/phasec/PhaseCSchirme.jsx");
await import("jspdf"); await import("jspdf-autotable");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

const NAME = "Musterstrecke Nord", KUNDE = "Muster Infra AG", ANR = "A-MUSTER-1", PRUEFERIN = "Petra Prüferin";

function wochen() {
  const b = emptyBlock();
  b.addr = "Musterweg 1, 99999 Musterstadt";
  for (const d of [0, 1]) {
    b.titles[d] = NAME;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-19:00", kunde: KUNDE, anr: ANR, ap: "Muster Ansprech · 0000 000000",
      z: { eigentum: { massnahme: "fremd", material: "fremd", personal: "josan", firma: "Fremdbau Muster GmbH" }, sipla: "SIPLA-MUSTER-7" } };
  }
  const perDay = Array(7).fill(null).map(() => ({}));
  for (const d of [0, 1]) perDay[d] = { gemeldet: "Anna Muster", funktion: "150 SA" };
  b.pers = [{ perDay }];
  return [{ tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [b] }];
}

async function welt() {
  const weeks = wochen();
  const gruppe = checklisteGrappen({ weeks })[0];
  const k = akteKonsolidieren(normAktenRegister(null), { gruppe, kunde: KUNDE, jahr: "2026" });
  const entwurf = checklisteEntwurf(postfachDerGruppe(weeks, { ...gruppe, nurAnr: ANR }), { akte: k.eintrag.nummer });
  // La Checkliste naît comme l'hôte la fait naître (« Akte anlegen » / « Entwurf »), par la porte idempotente.
  const r = await dokumentAblage.nachfuehren({ ...entwurf, akte: k.eintrag.nummer, baustellen: [], von: "Anna Muster", grund: "Banc" });
  expect(r.refus, "la Checkliste se pose").toBeUndefined();
  const zeile = r.dokument.tabellen.a1[0]; expect(r.dokument.anr, "la Checkliste porte son A-Nummer").toBe(ANR);
  // La coche telle que la porte des Akten la range : sous la clé A-Nummer + ligne.
  const akte = { ...k.eintrag, pruefungen: { [pruefSchluessel(ANR, zeile.schluessel || zeile.nr)]: {
    geprueft: true, geprueftVon: PRUEFERIN, geprueftAm: "2026-10-27T13:05:00.000Z", rolle: "einsatzleiter" } } };
  Q.antworten.clear();
  Q.antworten.set(JSON.stringify(DOKUMENTE_QK), await dokumentAblage.liste());
  Q.antworten.set(JSON.stringify(["akten", "raw"]), { eintraege: [akte] });
  Q.antworten.set(JSON.stringify(["akten", "zaehler"]), null);
  Q.antworten.set(JSON.stringify(["projekte"]), []);
  Q.ansicht = null;
  renderToStaticMarkup(createElement(PhaseCSchirme, {
    ziel: { schirm: PHASEC_SCHIRME.DOKUMENT, baustelleKey: null, dokumentId: r.dokument.id, tag: null },
    data: { weeks, stammdaten: {} }, drole: "chefin", akteur: "Anna Muster", schreibRechte: null, toast: () => {},
  }));
  expect(Q.ansicht, "le panneau DOKUMENT est monté").not.toBeNull();
  return { dok: r.dokument, props: Q.ansicht };
}

async function rangeText(dateiId) {
  const f = MEM["file:" + dateiId];
  expect(f, "la pièce est au magasin d'octets").toBeTruthy();
  const data = typeof f === "string" ? JSON.parse(f).data : f.data;
  const bytes = Uint8Array.from(atob(String(data).split(",")[1]), (c) => c.charCodeAt(0));
  const doc = await pdfjs.getDocument({ data: bytes, useWorkerFetch: false, isEvalSupported: false, disableFontFace: true }).promise;
  let text = "";
  for (let i = 1; i <= doc.numPages; i += 1) text += (await (await doc.getPage(i)).getTextContent()).items.map((x) => String(x.str || "")).join(" ") + "\n";
  return text;
}

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Anna Muster", drole: "chefin" });
});

describe("REV-PHASEC 5 · la Checkliste envoyée depuis le panneau Dokument : la pièce RANGÉE porte la coche", () => {
  it("« In der App senden » : nom et heure de qui a coché sur le PDF rangé", async () => {
    const { dok, props } = await welt();
    const r = await props.onAppSenden(dok.id, [{ an: "ma:berta-muster", name: "Berta Muster" }]);
    expect(r.refus).toBeUndefined();
    const text = await rangeText(r.dokument.ausgabe.dateiId);
    expect(text, "avant : la colonne OK partait vide").toContain(PRUEFERIN);
    expect(text).toContain("27.10.26 14:05");
  }, 60_000);

  it("« Export » : la pièce exportée porte la même coche", async () => {
    const { dok, props } = await welt();
    const r = await props.onExport(dok.id);
    expect(r && r.refus).toBeFalsy();
    const id = (r.dokument && r.dokument.ausgabe && r.dokument.ausgabe.dateiId) || (r.ausgabe && r.ausgabe.dateiId) || r.dateiId;
    expect(id, "la porte rend la pièce rangée").toBeTruthy();
    expect(await rangeText(id)).toContain(PRUEFERIN);
  }, 60_000);
});
