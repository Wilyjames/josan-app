// ============================================================
//  LOT C (11.11.2026) — BANC DE COMPORTEMENT PAR LISTE.
//  Pour chaque liste dont l'id se CALCULE côté client (rang, longueur) :
//   ① deux appareils partent du même état, chacun y fait naître un élément
//      (même id calculée) ; au rejeu de la file (fusion à trois voies de
//      lib/storage.js) il y a DEUX éléments distincts, aux ids uniques ;
//   ② un ancien élément SANS sid reste lisible et modifiable par les portes
//      du module, et n'est pas réécrit (aucune sid ajoutée après coup).
//  À blanc : MEM, mode démo, aucun réseau, aucune base. Mondes inventés.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet, dreiWegeZusammenfuehren } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { istElementSid } from "../../lib/elementSid.js";
import { nichtkonformitaetenRepository, NK_KEY } from "../../lib/audit/nichtkonformitaeten.js";
import { auditMappeRepository, AUDIT_MAPPE_KEY } from "../../data/repositories/auditMappe.js";
import { dashboardsZuruecksetzen, dashboardResetAudit, ADMIN_RESET_AUDIT_KEY } from "../../lib/backup.js";

const kopie = (x) => JSON.parse(JSON.stringify(x));
const leeren = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

beforeEach(() => { leeren(); setDemo(true); setVerlaufAkteur({ name: "Testperson Eins", rolle: "Administrator" }); });

/** Deux appareils : même état de départ, chacun sa naissance, puis le rejeu. */
async function zweiGeraete(key, basis, geburtA, geburtB) {
  leeren(); if (basis !== undefined) await sSet(key, kopie(basis));
  await geburtA();
  const listeA = kopie(await sGet(key, []));
  leeren(); if (basis !== undefined) await sSet(key, kopie(basis));
  await geburtB();
  const listeB = kopie(await sGet(key, []));
  // l'appareil A était hors ligne : sa saisie (meins) se rejoue sur l'état du serveur (celui de B)
  return { listeA, listeB, ...dreiWegeZusammenfuehren(basis === undefined ? [] : basis, listeA, listeB) };
}

describe("LOT C · state:nichtkonformitaeten (id = NK-<jour>-<rang>)", () => {
  const erfassen = (titel, zielId) => () => nichtkonformitaetenRepository.erfassen({ herkunft: "kontrolle",
    ziel: { art: "baustelle", id: zielId }, titel, beschreibung: "erfunden", von: "Testperson Eins", drole: "master",
    jetzt: "2026-11-11T08:00:00.000Z" });

  it("① deux naissances simultanées → deux dossiers distincts", async () => {
    const r = await zweiGeraete(NK_KEY, [], erfassen("Absperrung fehlt", "b-1"), erfassen("Warnweste fehlt", "b-2"));
    expect(r.listeA[0].id, "témoin : le rang donne la même id sur les deux appareils").toBe(r.listeB[0].id);
    expect(istElementSid(r.listeA[0].sid) && istElementSid(r.listeB[0].sid)).toBe(true);
    expect(r.listeA[0].sid).not.toBe(r.listeB[0].sid);
    expect(r.wert.map((x) => x.titel).sort()).toEqual(["Absperrung fehlt", "Warnweste fehlt"]);
    expect(new Set(r.wert.map((x) => x.id)).size).toBe(2);
    expect(r.konflikte).toEqual([]);
    // et les portes du module trouvent chacun des deux, une fois fusionnés
    leeren(); await sSet(NK_KEY, kopie(r.wert));
    for (const n of r.wert) {
      const a = await nichtkonformitaetenRepository.massnahmeHinzufuegen({ id: n.id, art: "korrektur", text: "tun: " + n.titel,
        verantwortlich: "Testperson Zwei", frist: "2026-11-20", von: "Testperson Eins", drole: "master" });
      expect(a.refus, JSON.stringify(a.refus || null)).toBeFalsy();
    }
    const nach = await sGet(NK_KEY, []);
    expect(nach).toHaveLength(2);
    for (const n of nach) { expect(n.massnahmen).toHaveLength(1); expect(n.massnahmen[0].text).toBe("tun: " + n.titel); }
    expect(nach.map((x) => x.sid).sort()).toEqual(r.wert.map((x) => x.sid).sort());
  });

  it("① bis — deux mesures nées en même temps dans le même dossier → deux mesures", async () => {
    await erfassen("Absperrung fehlt", "b-1")();
    const basis = kopie(await sGet(NK_KEY, []));
    const id = basis[0].id;
    const mass = (text) => () => nichtkonformitaetenRepository.massnahmeHinzufuegen({ id, art: "korrektur", text,
      verantwortlich: "Testperson Zwei", frist: "2026-11-20", von: "Testperson Eins", drole: "master", jetzt: "2026-11-11T09:00:00.000Z" });
    const r = await zweiGeraete(NK_KEY, basis, mass("Absperrung aufstellen"), mass("Einweisung wiederholen"));
    expect(r.listeA[0].massnahmen[0].id).toBe(r.listeB[0].massnahmen[0].id);
    expect(r.wert).toHaveLength(1);
    expect(r.wert[0].massnahmen.map((m) => m.text).sort()).toEqual(["Absperrung aufstellen", "Einweisung wiederholen"]);
    expect(new Set(r.wert[0].massnahmen.map((m) => m.id)).size).toBe(2);
  });

  it("② un ancien dossier sans sid reste lisible et modifiable, sans réécriture", async () => {
    await erfassen("Altfall", "b-9")();
    const alt = kopie(await sGet(NK_KEY, []));
    delete alt[0].sid;   // la forme d'avant le lot
    leeren(); await sSet(NK_KEY, kopie(alt));
    const liste = await nichtkonformitaetenRepository.liste();
    expect(liste.map((x) => x.titel)).toEqual(["Altfall"]);
    const a = await nichtkonformitaetenRepository.massnahmeHinzufuegen({ id: alt[0].id, art: "korrektur", text: "nachholen",
      verantwortlich: "Testperson Zwei", frist: "2026-11-20", von: "Testperson Eins", drole: "master" });
    expect(a.refus).toBeFalsy();
    const nach = await sGet(NK_KEY, []);
    expect(nach).toHaveLength(1);
    expect(nach[0].massnahmen).toHaveLength(1);
    expect(Object.prototype.hasOwnProperty.call(nach[0], "sid"), "aucune sid posée après coup sur un ancien dossier").toBe(false);
    expect(nach[0].id).toBe(alt[0].id);
  });
});

describe("LOT C · state:auditmappen (id = AM-<jour>-<longueur + 1>)", () => {
  const anlegen = (titel) => () => auditMappeRepository.anlegen({ titel, von: "Testperson QM", rolle: "qm", jetzt: "2026-11-11T08:00:00.000Z" });

  it("① deux Mappen ouvertes en même temps → deux Mappen distinctes", async () => {
    const r = await zweiGeraete(AUDIT_MAPPE_KEY, [], anlegen("Audit Nord"), anlegen("Audit Süd"));
    expect(r.listeA[0].id).toBe(r.listeB[0].id);
    expect(r.wert.map((m) => m.titel).sort()).toEqual(["Audit Nord", "Audit Süd"]);
    expect(new Set(r.wert.map((m) => m.id)).size).toBe(2);
    leeren(); await sSet(AUDIT_MAPPE_KEY, kopie(r.wert));
    const gelesen = await auditMappeRepository.liste();
    expect(gelesen.map((m) => m.sid).sort(), "la sid survit à la lecture normalisée").toEqual(r.wert.map((m) => m.sid).sort());
  });

  it("② une ancienne Mappe sans sid : lue telle quelle, jamais dotée d'une sid", async () => {
    await sSet(AUDIT_MAPPE_KEY, [{ id: "AM-20261001-0001", titel: "Altmappe", angelegtAm: "2026-10-01T08:00:00.000Z",
      angelegtVon: "Testperson QM", version: 1, versionen: [{ version: 1, am: "2026-10-01T08:00:00.000Z", von: "Testperson QM", geste: "angelegt" }] }]);
    const [m] = await auditMappeRepository.liste();
    expect(m.titel).toBe("Altmappe");
    expect(Object.prototype.hasOwnProperty.call(m, "sid")).toBe(false);
    const zwilling = await auditMappeRepository.anlegen({ titel: "Altmappe", von: "Testperson QM", rolle: "qm" });
    expect(zwilling.refus, "le même titre reste la même Mappe").toBeTruthy();
    const neu = await auditMappeRepository.anlegen({ titel: "Neue Mappe", von: "Testperson QM", rolle: "qm" });
    expect(neu.mappe.id).not.toBe("AM-20261001-0001");
    const roh = await sGet(AUDIT_MAPPE_KEY, []);
    expect(Object.prototype.hasOwnProperty.call(roh[0], "sid"), "l'ancienne n'est pas réécrite").toBe(false);
    expect(istElementSid(roh[1].sid)).toBe(true);
  });
});

describe("LOT C · state:admin_reset_audit (id = admin-reset-<Date.now()>)", () => {
  it("① deux remises à zéro dans la même milliseconde → deux ids, deux sid ; le même geste rejoué → une seule entrée", async () => {
    const echt = Date.now;
    Date.now = () => 1794300000000;   // l'horloge figée : l'ancienne id aurait été la même deux fois
    try {
      await dashboardsZuruecksetzen({ rolle: "master", wer: "Testperson Eins", grund: "eins", clientRequestId: "ruf-1" });
      await dashboardsZuruecksetzen({ rolle: "master", wer: "Testperson Eins", grund: "zwei", clientRequestId: "ruf-2" });
      const r = await dashboardsZuruecksetzen({ rolle: "master", wer: "Testperson Eins", grund: "eins", clientRequestId: "ruf-1" });
      expect(r.unveraendert, "B7 : la clef est reconnue même si elle n'est plus la DERNIÈRE entrée").toBe(true);
    } finally { Date.now = echt; }
    const audit = await dashboardResetAudit();
    expect(audit).toHaveLength(2);
    expect(new Set(audit.map((e) => e.id)).size).toBe(2);
    expect(new Set(audit.map((e) => e.sid)).size).toBe(2);
    for (const e of audit) { expect(istElementSid(e.sid)).toBe(true); expect(e.id.startsWith("admin-reset-")).toBe(true); }
  });
  it("② une ancienne entrée sans sid reste lue", async () => {
    await sSet(ADMIN_RESET_AUDIT_KEY, [{ id: "admin-reset-1790000000000", aktion: "dashboards_zurueckgesetzt", wer: "Testperson Eins", grund: "alt", ts: "2026-09-21T08:00:00.000Z", ruf: "ruf-alt" }]);
    const r = await dashboardsZuruecksetzen({ rolle: "master", wer: "Testperson Eins", grund: "alt", clientRequestId: "ruf-alt" });
    expect(r.unveraendert).toBe(true);
    expect(r.id).toBe("admin-reset-1790000000000");
    expect(await dashboardResetAudit()).toHaveLength(1);
  });
});
