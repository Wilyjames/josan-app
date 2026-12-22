// PLAN 1222 · ABLÄUFE — remplaçant, délai prévu et observé, prochaine relance (AU-5.13, AU-5.14). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { ablaeufeLesen } from "../index.js";
import { PROBE_HEUTE, probeDossiers, probeKetten, probeMessung, probeStandKlein, probeVerlauf } from "../_probe.js";
import { dauerText, erinnerungText, vertretungText, vorgangWerte } from "../vorgangWerte.js";

const lies = (verlauf = probeVerlauf()) => ablaeufeLesen({ dossiers: probeDossiers(), netzVerlauf: verlauf, messung: probeMessung(), kettenDossiers: probeKetten(), draehte: [] }, probeStandKlein(), { heute: PROBE_HEUTE, profil: "einsatzleiter" });
const mit = (extra) => { const v = probeVerlauf(); return { ...v, aktionen: [...v.aktionen, ...extra] }; };

describe("ABLÄUFE · un Vorgang sur son étape", () => {
  it("chaque point a ses lignes ; la relance seulement s'il attend", () => {
    const m = lies(); expect(m.punkte.length).toBeGreaterThan(2);
    for (const p of m.punkte) { const w = vorgangWerte(p, m); expect(w.map((x) => x[0])).toEqual(["Vertretung", "Dauer des Schritts", ...(p.motive.length ? ["Nächste Erinnerung"] : [])]); for (const [, t] of w) expect(t).toBeTruthy(); }
  });
  it("trois dossiers : prévu et observé, ou « noch nicht gemessen »", () => {
    const m = lies(), t = m.punkte.map((p) => dauerText(p, m.fristen));
    expect(t.some((x) => /^(\d+ Werktage?|Am selben Tag), gemessen \d+ Werktage?$/.test(x)), t.join(" | ")).toBe(true); expect(t.some((x) => x.endsWith("noch nicht gemessen"))).toBe(true); expect(t.join()).not.toMatch(/null|undefined|NaN/);
  });
  it("relance annoncée : destinataire et heure ; rien d'annoncé ; pas lu", () => {
    const p0 = lies().punkte.find((x) => x.motive.length && x.ablauf), m = lies(mit([{ id: "r1", aktion: "erinnern", ablauf_id: p0.ablauf, nr: p0.schritt.nr, zustand: "wartet", simuliert: false, faellig_ab: `${PROBE_HEUTE}T10:00:00.000Z` }]));
    expect(erinnerungText(p0, m.kopf.zwilling, PROBE_HEUTE)).toBe(`An ${p0.traeger.name}, heute um 11:00 Uhr`);
    expect(erinnerungText({ ...p0, ablauf: "gibt_es_nicht" }, m.kopf.zwilling, PROBE_HEUTE)).toBe("Keine geplant");
    expect(erinnerungText(p0, lies(null).kopf.zwilling, PROBE_HEUTE)).toBe("Nicht gelesen");
  });
  it("remplaçant : eingetragen, keiner, nicht gelesen", () => {
    expect(vertretungText({ key: "a", vertretung: true, besetzt: true })).toBe("Eingetragen"); expect(vertretungText({ key: "a", vertretung: false })).toBe("Keine eingetragen"); expect(vertretungText({ key: "a", vertretung: null })).toBe("Nicht gelesen"); expect(vertretungText({ key: null })).toBe("Nicht gelesen");
  });
});
