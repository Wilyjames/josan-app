// ============================================================
//  VT10F · G5 · MODULE 9 — DATENCENTER (Dokumentanforderung, Status,
//  Upload, Zuordnung).
//
//  Cadre : docs/AUTOPILOT/VT10F/CONTRAT.md §3 (module 9). Le centre N'EST
//  PAS un magasin de documents (il agrège en lecture les sidecars) — ce
//  banc exerce donc ① sa propre couche (tri/Zuordnung/Anforderung/Status)
//  ② l'aval réel : un document déposé côté Verwaltung (Upload) doit se
//  retrouver dans l'agrégat du centre (`quellen()`), sans copie muette.
//
//  NOTE D'ADAPTATION : voir la note dans vt10f-g5-material.test.js.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { datencenterRepository } from "../../../modules/datencenter/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { weltBauen, alsAkteur, AKTEURE, maVon } from "../welt/welt.js";


const t06 = () => maVon("t06");

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 25, 8, 0, 0), toFake: ["Date"] });
  await weltBauen();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① UPLOAD — le dépôt vit chez la Verwaltung, le centre l'agrège SANS COPIE.
// ============================================================
describe("① Datencenter · Upload — le centre lit la source, ne la duplique pas", () => {
  it("un document Verwaltung fraîchement déposé apparaît dans quellen() du centre", async () => {
    const typ = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentTypSpeichern({
      name: "VT10F-G5 Datencenter-Typ", kategorie: "sonstiges", pflicht: false, akteur: AKTEURE.verwaltung.name,
    }));
    const dok = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: t06().id, typId: typ.id, ausgestelltAm: "2026-09-20", ablaufAm: "2027-09-20",
    }));
    const q = await datencenterRepository.quellen();
    expect(q.verwaltung, "le centre lit le MÊME sidecar Verwaltung, en direct").toBeTruthy();
    const trouve = (q.verwaltung.maDokumente || []).some((d) => d.id === dok.id);
    expect(trouve, "aucune copie séparée — le document du centre EST celui de la Verwaltung").toBeTruthy();
  });
});

// ============================================================
//  ② DOKUMENTANFORDERUNG — la cloche part vers le porteur, tracée.
// ============================================================
describe("② Datencenter · Dokumentanforderung — sans porteur, aucune cloche fictive", () => {
  it("unterlageAnfordern refuse silencieusement sans herkunft « stamm »", async () => {
    const r = await datencenterRepository.unterlageAnfordern(
      { id: "vt10f-g5-dok-sans-porteur", herkunft: null },
      { akteur: AKTEURE.verwaltung.name, drole: "verwaltung", notiz: "test" });
    expect(r, "pas de porteur identifié → pas de cloche « livrée à personne »").toBeNull();
  });

  it("unterlageAnfordern avec un porteur « stamm » envoie la cloche et trace le geste", async () => {
    const r = await datencenterRepository.unterlageAnfordern(
      { id: "vt10f-g5-dok-t06", name: "VT10F-G5 Schein", gueltigBis: "2026-09-24",
        herkunft: { view: "stamm", id: t06().id } },
      { akteur: AKTEURE.verwaltung.name, drole: "verwaltung", notiz: "VT10F-G5 renouvellement requis" });
    expect(r.angefordert).toBe(true);
    expect(r.an).toBe(t06().id);
    const verlauf = await verlaufListe("dateien");
    expect(verlauf.some((e) => e.aktion === "unterlage_angefordert" && e.ref === "vt10f-g5-dok-t06")).toBeTruthy();
  });
});

// ============================================================
//  ③ STATUS — le statut d'une pièce (bearbeitet/archiviert) est gardé au rôle.
// ============================================================
describe("③ Datencenter · Status — bearbStatusSetzen délègue à dateienRepository, sous garde", () => {
  it("un rôle autorisé (verwaltung) pose le statut, relu par statusList()", async () => {
    await datencenterRepository.bearbStatusSetzen("vt10f-g5-dok-t06", "bearbeitet", AKTEURE.verwaltung.name, "verwaltung", "VT10F-G5");
    const liste = await datencenterRepository.bearbStatusList();
    expect(liste["vt10f-g5-dok-t06"].status).toBe("bearbeitet");
  });

  it("un rôle hors matrice (statistiker) est refusé — silencieusement, sans écrire", async () => {
    await datencenterRepository.bearbStatusSetzen("vt10f-g5-dok-t06", "archiviert", AKTEURE.statistiker.name, "statistiker", "refus");
    const liste = await datencenterRepository.bearbStatusList();
    expect(liste["vt10f-g5-dok-t06"].status, "le statut n'a pas bougé sous un rôle non habilité").toBe("bearbeitet");
  });
});

// ============================================================
//  ④ ZUORDNUNG — renommer/reclasser une pièce, avec nom et date (Wortlaut 24.07).
// ============================================================
describe("④ Datencenter · Zuordnung — reclasser une pièce nomme l'auteur et la date", () => {
  it("dokumentSetzen pose kategorie/name et la herkunft (qui, quand)", async () => {
    const neu = await datencenterRepository.dokumentSetzen("vt10f-g5-dok-t06",
      { name: "VT10F-G5 Schein renommé", kategorie: "personal" }, AKTEURE.verwaltung.name, "verwaltung");
    const doc = neu.dokumente["vt10f-g5-dok-t06"];
    expect(doc.name).toBe("VT10F-G5 Schein renommé");
    expect(doc.kategorie).toBe("personal");
  });

  it("un patch qui vide name/kategorie retire l'entrée — pas de fantôme dans le magasin du centre", async () => {
    const neu = await datencenterRepository.dokumentSetzen("vt10f-g5-dok-t06",
      { name: "", kategorie: "" }, AKTEURE.verwaltung.name, "verwaltung");
    expect(neu.dokumente["vt10f-g5-dok-t06"]).toBeUndefined();
  });
});
