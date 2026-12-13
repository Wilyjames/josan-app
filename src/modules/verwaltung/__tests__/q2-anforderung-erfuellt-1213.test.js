// ============================================================
//  Z1 · Q2 6.V2 (13.12.2026) — « un document reçu se rattache à son objet et ferme la demande correspondante »
//  (clé zwilling:q2_konzept_1213). Circuit réel : verwaltungRepository (KV, MEM), cloches de la maison, Verlauf.
//   · AN : la pièce enregistrée ferme les demandes OUVERTES qu'elle règle (Verwaltung « Dokument angefordert » et
//     Datencenter « Unterlage angefordert »), même sans les clés de la nuit 21.11 ; une ligne « Anforderung erfüllt »
//     rattache la pièce à la personne et nomme les demandes fermées ; une pièce médicale ne dit pas son type ;
//   · rien d'autre ne tombe (autre homme, autre type, simple note) ; aucune demande ouverte → aucune ligne ;
//   · AUS : l'appel d'hier (les clés de la nuit 21.11 décident seules). Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository as V, VERWALTUNG_KEY } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { Q2_SCHALTER } from "../../zwillingRegler/q2/schalter.js";
import { erfuellteAnforderungIds } from "../../zwillingRegler/q2/anforderungErfuellt.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";

const MA = "m01";
const typLegen = async (name, kategorie = "qualifikation") => {
  const t = await V.dokumentTypSpeichern({ name, kategorie, pflicht: true });
  const S = await sGet(VERWALTUNG_KEY, {});
  return (t && t.id) || (S.dokumentTypen || []).find((x) => x.name === name).id;
};
const offen = async () => ((await notificationsRepository.meldungenVomTyp(["dokument_angefordert", "unterlage_angefordert"])) || []).map((m) => m.id).sort();
const erfuellt = async () => (await verlaufListe()).filter((x) => x.aktion === "anforderung_erfuellt");
const karte = (k) => _readFromFuerBank(k);
const warte = () => new Promise((r) => setTimeout(r, 80));
const D = { ausgestelltAm: "2026-12-01", ablaufAm: "2027-12-01" };

beforeEach(() => { karte({ [Q2_SCHALTER]: "an" }); setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Bank", rolle: "verwaltung" }); });
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

describe("Q2 6.V2 · la pièce reçue ferme sa demande et se rattache à son objet", () => {
  it("le calcul pur : Verwaltung + Datencenter, une note ne règle rien", () => {
    const liste = [{ id: "d-alt", mitarbeiterId: MA, typId: "t1" }, { id: "d-autre", mitarbeiterId: "m02", typId: "t1" }];
    expect(erfuellteAnforderungIds({ id: "d-neu", mitarbeiterId: MA, typId: "t1", ...D }, null, liste).sort())
      .toEqual([`dokument-angefordert:${MA}:t1`, "unterlage-angefordert:md:d-alt"].sort());
    const alt = { id: "d-alt", mitarbeiterId: MA, typId: "t1", ...D };
    expect(erfuellteAnforderungIds({ ...alt, notiz: "x" }, alt, liste)).toEqual([]);
  });

  it("AN (clés de la nuit 21.11 éteintes) : la pièce ferme la demande Verwaltung et trace « Anforderung erfüllt »", async () => {
    const tA = await typLegen("Bank-Nachweis A q2"), tB = await typLegen("Bank-Nachweis B q2");
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId: tA, akteur: "Bank" });
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId: tB, akteur: "Bank" });
    const d = await V.dokumentSpeichern({ mitarbeiterId: MA, typId: tA, ...D });
    await vi.waitFor(async () => expect(await offen()).toEqual([`dokument-angefordert:${MA}:${tB}`]));
    await vi.waitFor(async () => expect((await erfuellt()).length).toBe(1));
    const [z] = await erfuellt();
    expect(z.ref).toBe(d.id);
    expect(z.details).toMatchObject({ mitarbeiterId: MA, dokumentId: d.id, typId: tA, anforderungen: [`dokument-angefordert:${MA}:${tA}`] });
    expect(z.nachher).toBe("erfüllt");
    expect(AKTION_LABEL.anforderung_erfuellt).toBe("Anforderung erfüllt");
  });

  it("AN : la demande du Datencenter sur l'ancienne pièce tombe avec la pièce neuve du même type", async () => {
    const t = await typLegen("Bank-Nachweis C q2");
    const alt = await V.dokumentSpeichern({ mitarbeiterId: MA, typId: t, ausgestelltAm: "2025-01-10", ablaufAm: "2026-01-10" });
    await notificationsRepository.sende({ id: `unterlage-angefordert:md:${alt.id}`, an: "ma:" + MA, typ: "unterlage_angefordert", prioritaet: "wichtig", titel: "Dokument läuft ab — bitte neues Dokument hochladen", text: "x" });
    expect(await offen()).toEqual([`unterlage-angefordert:md:${alt.id}`]);
    const neu = await V.dokumentSpeichern({ mitarbeiterId: MA, typId: t, ...D });
    await vi.waitFor(async () => expect(await offen()).toEqual([]));
    await vi.waitFor(async () => expect((await erfuellt()).length).toBe(1));
    expect((await erfuellt())[0].details).toMatchObject({ dokumentId: neu.id, anforderungen: [`unterlage-angefordert:md:${alt.id}`] });
  });

  it("AN : autre homme, simple note, aucune demande ouverte → rien ne tombe, aucune ligne", async () => {
    const t = await typLegen("Bank-Nachweis D q2");
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId: t, akteur: "Bank" });
    await V.dokumentSpeichern({ mitarbeiterId: "m02", typId: t, ...D });
    await warte();
    expect(await offen()).toEqual([`dokument-angefordert:${MA}:${t}`]);
    const t2 = await typLegen("Bank-Nachweis E q2");
    const d = await V.dokumentSpeichern({ mitarbeiterId: MA, typId: t2, ...D });
    await V.dokumentSpeichern({ ...d, notiz: "angerufen" });
    await warte();
    expect(await erfuellt()).toEqual([]);
  });

  it("AN : une pièce médicale ferme sa demande sans dire son type au journal", async () => {
    const t = await typLegen("Bank-Untersuchung q2", "medizinisch");
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId: t, akteur: "Bank" });
    await V.dokumentSpeichern({ mitarbeiterId: MA, typId: t, ...D });
    await vi.waitFor(async () => expect((await erfuellt()).length).toBe(1));
    const [z] = await erfuellt();
    expect(z.details.medizinisch).toBe(true);
    expect(z.details).not.toHaveProperty("typId");
    expect(z.details).not.toHaveProperty("anforderungen");
    expect(z.details.anzahl).toBe(1);
    expect(JSON.stringify(z)).not.toContain(t);
    expect(JSON.stringify(z)).not.toContain("Bank-Untersuchung");
  });

  it("AN, porte des cloches muette : l'enregistrement rend la main", async () => {
    const t = await typLegen("Bank-Nachweis F q2");
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId: t, akteur: "Bank" });
    vi.spyOn(notificationsRepository, "meldungenVomTyp").mockReturnValue(new Promise(() => {}));
    const r = await Promise.race([V.dokumentSpeichern({ mitarbeiterId: MA, typId: t, ...D }), new Promise((ok) => setTimeout(() => ok("HAENGT"), 1500))]);
    expect(r).not.toBe("HAENGT");
    expect(r && r.id).toBeTruthy();
  });

  it("AUS (absente, « aus », « AN ») sans les clés de la nuit : la demande reste, aucune ligne — l'appel d'hier", async () => {
    for (const k of [{}, { [Q2_SCHALTER]: "aus" }, { [Q2_SCHALTER]: "AN" }]) {
      karte(k); for (const x of Object.keys(MEM)) delete MEM[x];
      const t = await typLegen("Bank-Nachweis G q2");
      await V.dokumentAnfordern({ mitarbeiterId: MA, typId: t, akteur: "Bank" });
      await V.dokumentSpeichern({ mitarbeiterId: MA, typId: t, ...D });
      await warte();
      expect(await offen()).toEqual([`dokument-angefordert:${MA}:${t}`]);
      expect(await erfuellt()).toEqual([]);
    }
  });
});
