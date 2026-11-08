// ============================================================
//  03.11.2026 (Inhaber, abends) — « Im Fuhrpark: wenn das Übergabe-Protokoll
//  gemacht ist, muss das Fahrzeug automatisch dem Mitarbeiter zugeordnet
//  sein. »
//
//  Die Zuordnung folgt dem unterschriebenen Protokoll über DIESELBE Porte wie
//  der Select „Aktueller Fahrer (sofort)“ (`fuhrparkRepository.zuordnen`):
//  gleiches Recht, gleicher CAS, gleiche Verlauf-Zeile. Kein neues Recht.
//  Rückgabe = „— frei —“. Ein Profil ohne Schreibrecht „Fuhrpark“ ordnet
//  auch per Protokoll nicht zu — das Protokoll bleibt gespeichert, die
//  Meldung sagt es.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fuhrparkRepository } from "../repository.js";
import { protokollZuordnungsPlan, protokollZuordnungMeldung } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const schein = (id) => fuhrparkRepository.fuehrerscheinSetzen(id,
  { nummer: "B-" + id, klassen: "B", gueltigBis: "2030-12-31" });
const pv = (fahrzeugId, extra = {}) => ({ fahrzeugId, maId: "ma-anna", maName: "Anna", art: "uebernahme",
  km: 1000, tank: "voll", zustand: "gut", bedingungenOk: true, schaedenUebernahme: true,
  unterschriftId: "sig-1", wer: "Fuhrpark", ...extra });
const offen = (u, fid) => u.zuordnungen.find((z) => z.fahrzeugId === fid && !z.bis);

describe("Plan und Meldung (logic)", () => {
  it("Übernahme an einen anderen → zuordnen; gleicher Mann → unverändert; Rückgabe → freigeben", () => {
    expect(protokollZuordnungsPlan({ art: "uebernahme", maId: "a", mitarbeiterIdVorher: "b" }).schritt).toBe("zuordnen");
    expect(protokollZuordnungsPlan({ art: "uebernahme", maId: "a", mitarbeiterIdVorher: "a" }).schritt).toBe("unveraendert");
    expect(protokollZuordnungsPlan({ art: "uebernahme", maId: null }).schritt).toBe("ohne_mitarbeiter");
    expect(protokollZuordnungsPlan({ art: "rueckgabe", mitarbeiterIdVorher: "a" }).schritt).toBe("freigeben");
    expect(protokollZuordnungsPlan({ art: "rueckgabe", mitarbeiterIdVorher: null }).schritt).toBe("unveraendert");
  });
  it("die Meldung nennt von wem an wen", () => {
    const m = protokollZuordnungMeldung({ status: "zugeordnet", kennzeichen: "GG-1", von: "b", vonName: "Bruno", an: "a", anName: "Anna" });
    expect(m.text).toBe("Zuordnung: GG-1 von Bruno an Anna übergeben");
    expect(m.art).toBe("ok");
    expect(protokollZuordnungMeldung(null)).toBeNull();
  });
});

describe("Übergabe-Protokoll ordnet über die Zuordnungs-Porte zu", () => {
  it("Übernahme → Fahrzeug ist Anna zugeordnet, offene Periode mit Namen, Verlauf zuordnung_angelegt", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-1", typ: "auto" });
    await schein("ma-anna");
    const r = await fuhrparkRepository.protokollAnlegen(pv(f.id, { rolle: "fuhrpark" }));
    expect(r.zuordnung.status).toBe("zugeordnet");
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.find((x) => x.id === f.id).mitarbeiterId).toBe("ma-anna");
    expect(offen(u, f.id).mitarbeiterName).toBe("Anna");
    expect(u.protokolle).toHaveLength(1);
    const { verlaufListe } = await import("../../../lib/verlauf.js");
    const ev = (await verlaufListe("fuhrpark")).find((e) => e.aktion === "zuordnung_angelegt" && e.ref === f.id);
    expect(ev.details.quelle).toBe("protokoll");
    expect(ev.details.protokollId).toBe(r.id);
  });

  it("QR-Selbstabholung (ohne Profil) ordnet ebenfalls zu", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-2", typ: "auto" });
    await schein("ma-anna");
    const r = await fuhrparkRepository.protokollAnlegen(pv(f.id, { selbstAbholung: true, wer: "Anna" }));
    expect(r.zuordnung.status).toBe("zugeordnet");
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.find((x) => x.id === f.id).mitarbeiterId).toBe("ma-anna");
  });

  it("Rückgabe beendet die Zuordnung (wie „— frei —“)", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-3", typ: "auto" });
    await schein("ma-anna");
    await fuhrparkRepository.protokollAnlegen(pv(f.id, { rolle: "fuhrpark" }));
    const r = await fuhrparkRepository.protokollAnlegen(pv(f.id, { art: "rueckgabe", km: 1200, rolle: "fuhrpark", unterschriftId: "sig-2" }));
    expect(r.zuordnung.status).toBe("freigegeben");
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.find((x) => x.id === f.id).mitarbeiterId).toBeNull();
    expect(offen(u, f.id) ? offen(u, f.id).mitarbeiterId : null).toBeNull();
  });

  it("Profil ohne Schreibrecht „Fuhrpark“: Protokoll gespeichert, KEINE Zuordnung, Hinweis", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "GG-4", typ: "auto" });
    await schein("ma-anna");
    const r = await fuhrparkRepository.protokollAnlegen(pv(f.id, { rolle: "kraftstoff" }));
    expect(r.zuordnung.status).toBe("kein_recht");
    expect(protokollZuordnungMeldung(r.zuordnung).art).toBe("warn");
    const u = await fuhrparkRepository.uebersicht();
    expect(u.protokolle).toHaveLength(1);
    expect(u.fahrzeuge.find((x) => x.id === f.id).mitarbeiterId || null).toBeNull();
  });

});
