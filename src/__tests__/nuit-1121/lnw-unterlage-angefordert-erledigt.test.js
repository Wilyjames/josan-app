// ============================================================
//  NUIT 1121 · M8.lnw — « DOKUMENT LÄUFT AB — BITTE NEUES DOKUMENT HOCHLADEN »
//  SE SOLDE QUAND LA PIÈCE NEUVE EST LÀ.
//
//  Circuit : le Datencenter réclame une pièce à son porteur
//  (`datencenterRepository.unterlageAnfordern`, « 📨 Dokument anfordern ») →
//  cloche wichtig chez lui, id `unterlage-angefordert:md:<entrée>`. Il apporte
//  la pièce ; elle entre par `verwaltungRepository.dokumentSpeichern`.
//  Constat (tête du n°29, 26cd800231) : rien ne retire cette cloche.
//  §11.1 : « la notification disparaît quand le problème est résolu ».
//   ① renouvellement de l'entrée réclamée → sa cloche tombe (ROUGE avant) ;
//   ② pièce NEUVE du même type → la cloche de l'ancienne entrée tombe (ROUGE avant) ;
//   ③ une note, un autre type, un autre homme → elle reste ;
//   ④ hors ligne : l'enregistrement n'attend pas la porte des cloches ;
//   ⑤ témoin, clé AUS : aucun retrait demandé pour cette cloche ;
//   ⑥ les deux clés de la nuit sont indépendantes ;  ⑦ la règle pure.
//  Données inventées. MEM (comme le banc voisin nuit-1121-personal).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { verwaltungRepository as V, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { datencenterRepository as D } from "../../modules/datencenter/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as G from "../../modules/verwaltung/anforderungGlocke.js";

const KLE = "datencenter:unterlage_glocke_erledigt_1121";
const MA = "m01";
const typLegen = async (name) => {
  const t = await V.dokumentTypSpeichern({ name, kategorie: "qualifikation", pflicht: true });
  const S = await sGet(VERWALTUNG_KEY, {});
  return (t && t.id) || (S.dokumentTypen || []).find((x) => x.name === name).id;
};
const offen = async () => ((await notificationsRepository.meldungenVomTyp(["unterlage_angefordert"])) || []).map((m) => m.id).sort();
const alt = (t, ma = MA) => V.dokumentSpeichern({ mitarbeiterId: ma, typId: t, fname: "alt.pdf", ausgestelltAm: "2025-01-10", ablaufAm: "2026-12-01" });
const reklamieren = (d) => D.unterlageAnfordern({ id: "md:" + d.id, name: "alt.pdf", gueltigBis: d.ablaufAm, herkunft: { view: "stamm", id: d.mitarbeiterId } }, { akteur: "Bank", drole: "" });
const still = () => new Promise((r) => setTimeout(r, 60));

beforeEach(() => { _readFromFuerBank({ [KLE]: "an" }); setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Bank", rolle: "verwaltung" }); vi.spyOn(console, "warn").mockImplementation(() => {}); });
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

describe("datencenter · la pièce enregistrée solde « Dokument läuft ab »", () => {
  it("① le RENOUVELLEMENT de l'entrée réclamée retire sa cloche ; une simple note, non", async () => {
    const t = await typLegen("Bank-Schein A n1121"); const d = await alt(t);
    expect(await reklamieren(d)).toMatchObject({ angefordert: true });
    expect(await offen()).toEqual([`unterlage-angefordert:md:${d.id}`]);
    await V.dokumentSpeichern({ ...d, notiz: "angerufen" }); await still();
    expect(await offen(), "une note ne règle rien").toEqual([`unterlage-angefordert:md:${d.id}`]);
    await V.dokumentSpeichern({ ...d, ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" });
    await vi.waitFor(async () => expect(await offen()).toEqual([]));
  });

  it("② la pièce NEUVE du même homme et du même type retire la cloche de l'ancienne entrée", async () => {
    const t = await typLegen("Bank-Schein B n1121"); const d = await alt(t);
    await reklamieren(d);
    await V.dokumentSpeichern({ mitarbeiterId: MA, typId: t, fname: "neu.pdf", ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" });
    await vi.waitFor(async () => expect(await offen()).toEqual([]));
  });

  it("③ un autre type, un autre homme : la cloche reste", async () => {
    const t = await typLegen("Bank-Schein C n1121"), u = await typLegen("Bank-Schein D n1121"); const d = await alt(t);
    await reklamieren(d);
    await V.dokumentSpeichern({ mitarbeiterId: MA, typId: u, fname: "u.pdf", ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" });
    await V.dokumentSpeichern({ mitarbeiterId: "m02", typId: t, fname: "x.pdf", ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" });
    await still();
    expect(await offen()).toEqual([`unterlage-angefordert:md:${d.id}`]);
  });

  it("④ HORS LIGNE : la porte des cloches ne répond jamais — l'enregistrement rend la main, la pièce est écrite", async () => {
    const t = await typLegen("Bank-Schein E n1121"); const d = await alt(t);
    await reklamieren(d);
    const spion = vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockReturnValue(new Promise(() => {}));
    const r = await Promise.race([
      V.dokumentSpeichern({ mitarbeiterId: MA, typId: t, fname: "neu.pdf", ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" }),
      new Promise((ok) => setTimeout(() => ok("HAENGT"), 1500)),
    ]);
    expect(r).not.toBe("HAENGT");
    expect(((await sGet(VERWALTUNG_KEY, {})).maDokumente || []).some((x) => x.id === r.id)).toBe(true);
    await still();
    expect(spion).toHaveBeenCalledWith([`unterlage-angefordert:md:${d.id}`]);
  });

  it("⑤ témoin, clé AUS : aujourd'hui — aucun retrait demandé, la cloche reste", async () => {
    _readFromFuerBank({});
    const t = await typLegen("Bank-Schein F n1121"); const d = await alt(t);
    await reklamieren(d);
    const spion = vi.spyOn(notificationsRepository, "zurueckziehenAlle");
    await V.dokumentSpeichern({ ...d, ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" });
    await V.dokumentSpeichern({ mitarbeiterId: MA, typId: t, fname: "neu.pdf", ausgestelltAm: "2026-11-21", ablaufAm: "2027-11-21" });
    await still();
    expect(spion).not.toHaveBeenCalled();
    expect(await offen()).toEqual([`unterlage-angefordert:md:${d.id}`]);
  });

  it("⑥ les deux clés sont indépendantes : celle de la Verwaltung seule ne retire pas la cloche du Datencenter", async () => {
    _readFromFuerBank({ [G.ANFORDERUNG_ERLEDIGT]: "an" });
    const t = await typLegen("Bank-Schein G n1121"); const d = await alt(t);
    await reklamieren(d);
    await V.dokumentSpeichern({ ...d, ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" }); await still();
    expect(await offen()).toEqual([`unterlage-angefordert:md:${d.id}`]);
  });

  it("⑦ la règle pure", () => {
    const a = { id: "a", mitarbeiterId: MA, typId: "t", ablaufAm: "2026-12-01" };
    const liste = [a, { id: "b", mitarbeiterId: MA, typId: "t", deletedAt: "x" }, { id: "c", mitarbeiterId: MA, typId: "u" }, { id: "e", mitarbeiterId: "m02", typId: "t" }];
    expect(G.erledigteUnterlagen({ ...a, ablaufAm: "2027-12-01" }, a, liste)).toEqual(["unterlage-angefordert:md:a"]);
    expect(G.erledigteUnterlagen({ ...a, notiz: "x" }, a, liste)).toEqual([]);
    expect(G.erledigteUnterlagen({ id: "n", mitarbeiterId: MA, typId: "t", ablaufAm: "2027-12-01" }, null, liste)).toEqual(["unterlage-angefordert:md:a"]);
    expect(G.erledigteUnterlagen(null, null, liste)).toEqual([]);
    expect(G.unterlageGlockeId("")).toBeNull();
  });
});
