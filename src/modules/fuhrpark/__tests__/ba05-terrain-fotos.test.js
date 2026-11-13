// ============================================================
//  BA-05 TERRAIN (12.11.2026, M1.ba-05) — GESTES 1 ET 2 : LES PHOTOS DU VÉHICULE.
//  ① prendre / rendre : le PV garde ses photos, le Verlauf les cite après la signature.
//  ② le bureau lit Zustand, Mängel et les photos de chaque PV (protokollBefund).
//  ③ hors ligne : la saisie part sans ses photos, et on le sait (fotosAblegen).
//  ④ Panne melden : la photo choisie par le Mitarbeiter arrive à la porte.
//  État en mémoire (setDemo), aucun réseau. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { protokollBefund, fotoIdsSauber, fotosAblegen, FZ_FOTOS_MAX } from "../fotoAnhang.js";

const SCHEIN = { nummer: "P-BANK-FS-1", klasse: "B", gueltigBis: "2030-12-31" };
const ETAT = () => ({
  fahrzeuge: [{ id: "F1", kennzeichen: "B-JS-1", typ: "auto", status: "verfuegbar", name: "P-Bank-Caddy", tuevBis: "2030-01-01", mitarbeiterId: null }],
  zuordnungen: [], einstellungen: { verbrauchAuto: 7.5, verbrauchBus: 12.5 }, ereignisse: [], kfzKosten: [],
  versicherungen: [], fuehrerscheine: { M1: SCHEIN }, protokolle: [], dokumente: [], fahrzeugAnfragen: [],
});
const spur = async (aktion) => (await verlaufListe()).find((e) => e.aktion === aktion);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "P-Bank-Proprietaire", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, ETAT());
});

describe("BA-05 terrain · geste 1 — le PV porte ses photos", () => {
  it("① les photos restent sur le PV et le Verlauf les cite après la signature", async () => {
    const p = await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maId: "M1", maName: "P-Bank-Dorian",
      art: "uebernahme", km: 41200, tank: "voll", zustand: "Kratzer hinten links", maengel: "Spiegel locker",
      bedingungenOk: true, schaedenUebernahme: true, unterschriftId: "sig-1", wer: "P-Bank-Dorian",
      fotoIds: ["foto-a", " foto-b ", "foto-a", ""] });
    expect(p.fotoIds).toEqual(["foto-a", "foto-b"]);
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.protokolle[0].fotoIds).toEqual(["foto-a", "foto-b"]);
    const e = await spur("fahrzeug_uebernommen");
    expect(e.dateien).toEqual(["sig-1", "foto-a", "foto-b"]);
  });
  it("① témoin : sans photo, rien ne change (signature seule)", async () => {
    const p = await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maId: "M1", maName: "P-Bank-Dorian",
      art: "uebernahme", km: 41200, zustand: "sauber", bedingungenOk: true, schaedenUebernahme: true, unterschriftId: "sig-1", wer: "P-Bank-Dorian" });
    expect(p.fotoIds).toEqual([]);
    expect((await spur("fahrzeug_uebernommen")).dateien).toEqual(["sig-1"]);
  });
  it("② le bureau lit Zustand, Mängel et les photos", () => {
    expect(protokollBefund({ zustand: " ok ", maengel: "Delle Tür", fotoIds: ["x", "x", "y"] }))
      .toEqual({ zustand: "ok", maengel: "Delle Tür", fotos: ["x", "y"] });
    expect(protokollBefund({})).toEqual({ zustand: null, maengel: null, fotos: [] });
    expect(fotoIdsSauber(Array.from({ length: 9 }, (_, i) => "f" + i))).toHaveLength(FZ_FOTOS_MAX);
  });
});

describe("BA-05 terrain · geste 2 — Panne melden, en ligne et hors ligne", () => {
  it("③ hors ligne : la saisie part sans photo, et le résultat le dit", async () => {
    const files = await import("../../../lib/files.js");
    const spy = vi.spyOn(files, "anhangOderOhneNetz").mockResolvedValueOnce({ gespeichert: false, ohneNetz: true });
    const r = await fotosAblegen([{ name: "a.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,AA" }]);
    expect(r).toEqual({ ids: [], ohneNetz: true });
    spy.mockRestore();
  });
  it("④ la photo de la panne arrive à la porte et au Verlauf", async () => {
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: "F1", maId: "M1", maName: "P-Bank-Dorian",
      beschreibung: "Reifen platt", fotoId: "foto-p" });
    expect(p.fotoId).toBe("foto-p");
    expect((await spur("panne_gemeldet")).dateien).toEqual(["foto-p"]);
  });
});

describe("BA-05 terrain · geste 2 — ce que l'écran dit après « Panne melden »", () => {
  it("⑤ en file (hors ligne) : jamais « ✓ … benachrichtigt »", async () => {
    const { panneQuittung, NICHT_GESENDET_PANNE } = await import("../fotoAnhang.js");
    const q = panneQuittung({ wartet: true, fotoOhneNetz: true });
    expect(q.art).toBe("warn");
    expect(q.text).toContain(NICHT_GESENDET_PANNE);
    expect(q.text).not.toContain("benachrichtigt —");
    expect(panneQuittung({ mitFoto: true })).toEqual({ text: "✓ Panne gemeldet — der Fuhrpark wurde benachrichtigt · mit Foto", art: undefined });
    expect(panneQuittung({ fotoOhneNetz: true }).art).toBe("warn");
  });
});
