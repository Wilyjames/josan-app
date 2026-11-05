// ============================================================
//  P3 · LE MÊME CONSTAT REPOSÉ N'EST PAS UNE VERSION.
//
//  `befundSetzen` et `gleisSetzen` empilaient une entrée `versionen` (et une
//  ligne au Verlauf) à chaque appel, même quand l'entrée reposée était
//  identique à celle déjà au dossier : un double clic, ou un « Speichern »
//  sans changement, fabriquait une version vide de sens. Une entrée
//  identique se rend désormais telle quelle (`unveraendert`), sans version
//  neuve ni ligne de plus. Une version périmée reste refusée « veraltet ».
//
//  MONDE INVENTÉ : deux chantiers, des noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufNachholen } from "../../../lib/verlauf.js";
import { auditMappeRepository as REPO, AUDIT_MAPPE_KEY } from "../auditMappe.js";
import { MAILLON_STAND } from "../../../lib/audit/auditMappe.js";

const BS = [
  { aNummer: "A-431", kunde: "InfraGo", von: "2026-09-01", bis: "2026-09-30", name: "Musterstadt Hbf" },
  { aNummer: "A-118", kunde: "InfraGo", von: "2026-09-05", bis: "2026-09-06", name: "Beispieldorf" },
];
const T = (h) => `2026-10-0${h}T08:00:00.000Z`;
const log = async (aktion) => { await verlaufNachholen();
  return (await sGet("state:eventlog", [])).filter((e) => e.aktion === aktion); };
const roh = async () => JSON.stringify(await sGet(AUDIT_MAPPE_KEY, null));

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur({ name: "Quentin Prüfer", drole: "qm" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function mappeMitUmfang() {
  const a = await REPO.anlegen({ titel: "DB-Audit Oktober", jetzt: T(1) });
  const u = await REPO.umfangSetzen({ id: a.mappe.id, basis: a.mappe.version, baustellen: BS,
    auswahl: { graine: "p3" }, jetzt: T(2) });
  expect(u.art).toBe("umfang");
  return u.mappe;
}

describe("P3 · befundSetzen — un constat identique ne monte pas la version", () => {
  it("le second appel identique n'écrit rien, avec ou sans basis fraîche", async () => {
    const m = await mappeMitUmfang();
    const geste = { id: m.id, aNummer: "A-431", glied: "psa", stand: MAILLON_STAND.DA, hinweis: "Liste gesehen" };
    const erst = await REPO.befundSetzen({ ...geste, basis: m.version, jetzt: T(3) });
    expect(erst.art).toBe("befund");
    const vorher = await roh();
    const nLog = (await log("auditmappe_befund")).length;
    const zweit = await REPO.befundSetzen({ ...geste, basis: erst.mappe.version, jetzt: T(4) });
    expect(zweit.refus).toBeUndefined();
    expect(zweit.unveraendert).toBe(true);
    expect(zweit.mappe.version).toBe(erst.mappe.version);
    const dritt = await REPO.befundSetzen({ ...geste, jetzt: T(5) });
    expect(dritt.unveraendert).toBe(true);
    expect(await roh(), "aucune version de plus").toBe(vorher);
    expect((await log("auditmappe_befund")).length).toBe(nLog);
  });

  it("un constat CHANGÉ reste une version, et une basis périmée reste refusée", async () => {
    const m = await mappeMitUmfang();
    const geste = { id: m.id, aNummer: "A-431", glied: "psa" };
    const erst = await REPO.befundSetzen({ ...geste, stand: MAILLON_STAND.DA, basis: m.version, jetzt: T(3) });
    const zweit = await REPO.befundSetzen({ ...geste, stand: MAILLON_STAND.FEHLT, basis: erst.mappe.version, jetzt: T(4) });
    expect(zweit.mappe.version).toBe(erst.mappe.version + 1);
    const alt = await REPO.befundSetzen({ ...geste, stand: MAILLON_STAND.FEHLT, basis: erst.mappe.version, jetzt: T(5) });
    expect(alt.refus.code).toBe("veraltet");
  });
});

describe("P3 · gleisSetzen — une Gleissicherung identique ne monte pas la version", () => {
  it("le second « Speichern » identique n'écrit rien", async () => {
    const m = await mappeMitUmfang();
    const geste = { id: m.id, aNummer: "A-118",
      sicherungsplan: { erwartet: "V10", vorhanden: "V10" },
      posten: [{ name: "Nora Beispiel", funktion: "SiPo", fortbildung: "2026-03-01", nachweisArt: "ELBA" }] };
    const erst = await REPO.gleisSetzen({ ...geste, basis: m.version, jetzt: T(3) });
    expect(erst.art).toBe("gleis");
    const vorher = await roh();
    const nLog = (await log("auditmappe_gleis")).length;
    const zweit = await REPO.gleisSetzen({ ...geste, basis: erst.mappe.version, jetzt: T(4) });
    expect(zweit.refus).toBeUndefined();
    expect(zweit.unveraendert).toBe(true);
    expect(zweit.mappe.version).toBe(erst.mappe.version);
    expect(await roh(), "aucune version de plus").toBe(vorher);
    expect((await log("auditmappe_gleis")).length).toBe(nLog);
  });
});
