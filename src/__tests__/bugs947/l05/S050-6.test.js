//  S050-6 (LOW) — un export REECRIVAIT l'empreinte d'une piece deja partie.
//
//  `exportieren` remplacait `ausgabe` sans regarder l'etat du document. Or
//  `praesentierteEmpreinte` (ablage.js l.313) retombe sur `ausgabe.empreinte`
//  quand il n'y a pas de freigabe : l'empreinte PRESENTEE s'ecartait donc du
//  PDF reellement envoye des qu'un export suivait la distribution. La promesse
//  du §3.3 — « la piece telle qu'elle est partie reste retrouvable » — tombait
//  sur un simple clic « exporter ».
//
//  Un export reste permis, c'est une lecture ; il ne touche plus l'`ausgabe`
//  rangee d'une piece partie, signee ou archivee.
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const { MEM, setDemo, sGet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY, praesentierteEmpreinte } = await import("../../../lib/dokument/ablage.js");
const { LNW_VORLAGE_ID } = await import("../../../lib/lnwVordruck.js");
const { LNW_INFRAGO } = await import("../../../lib/kunden.js");
await import("jspdf");
await import("jspdf-autotable");

const VORLAGE = LNW_VORLAGE_ID(LNW_INFRAGO);
const gabarit = (titel) => ({
  id: VORLAGE, version: "1", titel,
  kopf: [{ feld: "akte", label: "AKTE" }],
  abschnitte: [{ art: "felder", titel: "A", felder: [{ feld: "bemerkung", label: "Bemerkung" }] }],
  unterschriften: [{ label: "Ort, Datum" }],
});

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Anna Muster", drole: "lohn" });
});

const entwurf = async () => {
  const r = await dokumentAblage.entwurfAnlegen({
    vorlage: VORLAGE, vorlageVersion: "1", akte: "AKTE-S050", baustelle: "28.09-04.10.26|0",
    felder: { akte: { wert: "AKTE-S050", schicht: "plan", herkunft: "Aktenregister" } },
    von: "Anna Muster", kennung: "g-1",
  });
  expect(r.refus).toBeUndefined();
  return r.dokument;
};
const gelesen = async (id) => (await sGet(DOKUMENTE_KEY, [])).find((d) => d.id === id);

describe("S050-6 — l'empreinte d'une piece partie ne se reecrit pas", () => {
  it("sur un brouillon, l'export range bien son ausgabe", async () => {
    const d = await entwurf();
    const r = await dokumentAblage.exportieren(d.id, gabarit("Titel A"), { von: "Anna Muster" });
    expect(r.refus).toBeUndefined();
    expect(r.ausgabeUnveraendert).toBe(false);
    expect((await gelesen(d.id)).ausgabe.empreinte).toMatch(/^[0-9a-f]{64}$/);
  });

  it("une fois la piece PARTIE, un export ne touche plus l'ausgabe rangee", async () => {
    const d = await entwurf();
    await dokumentAblage.exportieren(d.id, gabarit("Titel A"), { von: "Anna Muster" });
    const g = await dokumentAblage.geteilt(d.id, { von: "Anna Muster" });
    expect(g.dokument.verteilt).toBeTruthy();
    const avant = (await gelesen(d.id)).ausgabe;

    //  Un gabarit DIFFERENT : le PDF tire n'a pas la meme empreinte.
    const r = await dokumentAblage.exportieren(d.id, gabarit("Titel B — anders"), { von: "Anna Muster" });
    expect(r.refus).toBeUndefined();
    expect(r.ausgabeUnveraendert).toBe(true);
    const apres = (await gelesen(d.id)).ausgabe;
    expect(apres.empreinte).toBe(avant.empreinte);
    expect(apres.dateiId).toBe(avant.dateiId);
  });

  it("et l'empreinte PRESENTEE reste celle de la feuille partie", async () => {
    const d = await entwurf();
    await dokumentAblage.exportieren(d.id, gabarit("Titel A"), { von: "Anna Muster" });
    await dokumentAblage.geteilt(d.id, { von: "Anna Muster" });
    const partie = praesentierteEmpreinte(await gelesen(d.id));
    await dokumentAblage.exportieren(d.id, gabarit("Titel B — anders"), { von: "Anna Muster" });
    expect(praesentierteEmpreinte(await gelesen(d.id))).toBe(partie);
  });

  it("l'export rend toujours son PDF et son plan : c'est une lecture, pas un refus", async () => {
    const d = await entwurf();
    await dokumentAblage.exportieren(d.id, gabarit("Titel A"), { von: "Anna Muster" });
    await dokumentAblage.geteilt(d.id, { von: "Anna Muster" });
    const r = await dokumentAblage.exportieren(d.id, gabarit("Titel B — anders"), { von: "Anna Muster" });
    expect(r.datei.name).toMatch(/\.pdf$/);
    expect(r.plan.seiten).toBeGreaterThanOrEqual(1);
  });
});
