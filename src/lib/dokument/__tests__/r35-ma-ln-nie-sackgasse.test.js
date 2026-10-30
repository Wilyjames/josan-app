// ============================================================
//  R35 · 28.10.2026 — MA-LN : JAMAIS D'IMPASSE APRÈS UN VRAI CHANGEMENT DU PLAN.
//
//  Staging 3.3.1 (retest du Koordinator) : le plan a VRAIMENT changé après la
//  version que le MA tient ; la signature se refuse (juste), mais rien ne
//  suivait. La chaîne exigée, jouée ici par la vraie porte (dokumentAblage,
//  magasin en mémoire) et le vrai juge (fassungUeberholt) :
//   plan changé → le MA est refusé AVEC « Der LN wird gerade aktualisiert —
//   das LN-Management ist informiert » et UNE cloche à dispo:lnb (id stable)
//   → lnb « Auf den letzten Stand bringen » (nachfuehren, comme LnwTab)
//   → l'écran du MA passe à la version neuve → le MA signe → enregistré.
//  Fixtures inventées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, afterEach, vi } from "vitest";
import { emptyBlock } from "../../woche.js";
import { lnwPlanFassung } from "../../lnwPlanEingaben.js";
import { fassungUeberholt, gruppeDesDokuments } from "../fassungStand.js";
import {
  lnMaWeiter, lnAktualisierungFordern, lnAktualisierungQuelleId, LN_WIRD_AKTUALISIERT,
} from "../lnAktualisierung.js";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {},
}));
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const KEY = "15.06-21.06.26|0";
const FRUEHER = { am: "2026-06-16T08:00:00.000Z", von: "P-Planer" };
// la porte date la version à l'heure réelle : le plan changé est daté APRÈS elle
const SPAETER = { am: new Date(Date.now() + 3600e3).toISOString(), von: "P-Planer" };
const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";
const SD = { mitarbeiter: [
  { id: "m1", name: "P-Sakra Muster", personalnr: "4711", funktionen: ["150 SA"] },
  { id: "m2", name: "P-Arbeiter Muster", personalnr: "4712", funktionen: ["150 SA"] }], kunden: [] };
const SAKRA = { name: "P-Sakra Muster", maId: "m1", id: "m1", drole: "mitarbeiter" };

function plan(stand, uhrzeit0 = "07:00-15:00") {
  const b = emptyBlock();
  b.titles = Array(7).fill("P-Baustelle Muster");
  b.days[0] = { ...b.days[0], uhrzeit: uhrzeit0, kunde: "P-Kunde", anr: "A-9001", sid: "s-0", stand };
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "P-Kunde", anr: "A-9001", sid: "s-1", stand };
  b.pers = [
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "150 SA", gemeldet: "P-Sakra Muster" } : {})) },
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "150 SA", gemeldet: "P-Arbeiter Muster" } : {})) },
  ];
  return [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [b] }];
}

function speicher() {
  const tisch = new Map();
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} });
  vi.stubGlobal("window", {
    addEventListener: () => {}, atob: (s) => globalThis.atob(s), btoa: (s) => globalThis.btoa(s),
    storage: {
      async get(key) { const r = tisch.get(key); return r ? { value: r.value, version: r.version, da: true } : null; },
      async set(key, value) { const r = tisch.get(key); const v = (r ? r.version : 0) + 1; tisch.set(key, { value, version: v }); return { version: v }; },
      subscribe() { return () => {}; },
    },
  });
}
afterEach(() => { vi.unstubAllGlobals(); });

/** « Auf den letzten Stand bringen », comme LnwTab#entwurfAnlegen : la fassung du plan → nachfuehren. */
async function lnbNachziehen(dokumentAblage, weeks) {
  const g = gruppeDesDokuments(weeks, { baustelle: KEY });
  const [v] = lnwPlanFassung({ weeks, stammdaten: SD }, g).vorbereitungen;
  return dokumentAblage.nachfuehren({ ...v.entwurf, baustellen: [KEY], von: "P-LN-Management", grund: "Leistungsnachweis aus dem aktuellen Plan erzeugt" });
}

describe("R35 MA-LN — plan changé → refus + cloche → lnb met à jour → le MA signe", () => {
  it("la chaîne entière, sans impasse", async () => {
    speicher();
    vi.resetModules();
    const { dokumentAblage } = await import("../ablage.js");
    const { gabaritFuerDokument } = await import("../gabarite.js");
    const { einsaetzeDesDokuments } = await import("../../sakra-mappe.js");

    // la version 1, faite sur le plan d'avant
    let v1 = (await lnbNachziehen(dokumentAblage, plan(FRUEHER))).dokument;
    expect(v1.version).toBe(1);
    // comme sur Staging : avant l'envoi, le LN-Management quittance ses Pflichtangaben (W2)
    const { quittungSpeichern } = await import("../quittung.js");
    for (const p of v1.zuErgaenzen.filter((z) => z && z.pflicht)) {
      const q = await quittungSpeichern(dokumentAblage, v1, { feld: p.feld, label: p.label, motiv: "P-Kunde bestätigt (Test)", von: "P-LN-Management" });
      expect(q.refus, JSON.stringify(q.refus)).toBeUndefined();
      v1 = (await dokumentAblage.liste()).find((d) => d.id === v1.id);
    }

    // le plan change VRAIMENT
    const neu = plan(SPAETER, "06:00-14:00");
    const pruefe = (d) => fassungUeberholt(d, neu, SD);
    const nein = pruefe(v1);
    expect(nein && nein.code).toBe("fassung_vom_plan_ueberholt");

    // (a)+(b) : l'écran du MA ouvre v1, trois fois — UNE cloche, la phrase
    const glocken = new Map();
    const sende = async (m) => { glocken.set(m.id, m); return m; };
    for (let i = 0; i < 3; i++) {
      const w = lnMaWeiter({ dokument: v1, kette: await dokumentAblage.liste(), ueberholt: nein, pruefe });
      expect(w.art).toBe("melden");
      const r = await lnAktualisierungFordern(w.dokument, nein, { person: SAKRA, sende });
      expect(r.refus.text).toContain(LN_WIRD_AKTUALISIERT);
      expect(r.refus.code).toBe("fassung_vom_plan_ueberholt");
    }
    expect([...glocken.keys()]).toEqual([lnAktualisierungQuelleId(v1)]);
    const g = glocken.get(lnAktualisierungQuelleId(v1));
    expect(g.an).toBe("dispo:lnb");
    expect(g.text).toContain("P-Sakra Muster");

    // lnb « Auf den letzten Stand bringen » : UNE version neuve
    const r2 = await lnbNachziehen(dokumentAblage, neu);
    expect(r2.art).toBe("neue_version");
    const v2 = r2.dokument;
    expect(pruefe(v2)).toBe(null);
    // un second clic ne refait rien
    expect((await lnbNachziehen(dokumentAblage, neu)).art).toBe("unveraendert");

    // (c) l'écran du MA, resté sur v1, passe à v2
    const w = lnMaWeiter({ dokument: v1, kette: await dokumentAblage.liste(), ueberholt: nein, pruefe });
    expect(w).toEqual({ art: "wechseln", id: v2.id });

    // … le LN-Management libère v2 (QCM K10.6b, Inhaber 30.10.2026 : signer
    // APRÈS la Freigabe), et le MA signe v2, tout de suite, par la vraie porte
    const einsaetze = einsaetzeDesDokuments({ weeks: neu, stammdaten: SD }, v2);
    const { zonenVon, darfZoneUnterschreiben } = await import("../unterschrift.js");
    const gab = gabaritFuerDokument(v2);
    const f2 = await dokumentAblage.freigeben(v2.id, { von: "P-LN-Management", grund: "P-geprüft", gabarit: gab });
    expect(f2.refus, JSON.stringify(f2.refus)).toBeUndefined();
    const zone = zonenVon(gab, v2).find((z) => !darfZoneUnterschreiben(z, SAKRA, f2.dokument, einsaetze, { kundenName: "" }));
    expect(zone, "le MA a sa zone sur v2 (la quittance de v1 passe sur v2)").toBeTruthy();
    // la même zone, sur v1, se refuse encore (le juge de MaDokument passe AVANT la porte)
    expect(pruefe(v1)).not.toBe(null);
    const s = await dokumentAblage.unterschreiben(v2.id, gab, {
      zone: zone.id, bild: STRICH, person: SAKRA, einsaetze, kundenName: "" });
    expect(s.refus, JSON.stringify(s.refus)).toBeUndefined();
    const gelesen = (await dokumentAblage.liste()).find((d) => d.id === v2.id);
    expect(gelesen.unterschriften.map((u) => [u.zone, u.name])).toEqual([[zone.id, "P-Sakra Muster"]]);
  });

  it("un envoi de cloche qui échoue ne fait pas dire « informiert »", async () => {
    const nein = { code: "fassung_vom_plan_ueberholt", text: "Der Wochenplan wurde nach dieser Fassung geändert." };
    const r = await lnAktualisierungFordern({ id: "d1", version: 2 }, nein, { sende: async () => { throw new Error("netz"); } });
    expect(r.refus.text).not.toContain(LN_WIRD_AKTUALISIERT);
  });

  it("une version neuve elle-même dépassée : pas de saut, une cloche pour ELLE", () => {
    const v1 = { id: "a", wurzel: "a", version: 1 }, v2 = { id: "b", wurzel: "a", version: 2 };
    const w = lnMaWeiter({ dokument: v1, kette: [v1, v2], ueberholt: { code: "x" }, pruefe: () => ({ code: "x" }) });
    expect(w.art).toBe("melden");
    expect(w.quelleId).toBe("ln-aktualisieren|a|v2");
  });
});

// ============================================================
//  R35 · 28.10.2026 (Koordinator, décision 1) — LA LIBÉRATION SUIT QUAND AUCUNE
//  PFLICHTANGABE N'A BOUGÉ ; sinon une libération neuve, et le MA lit qui libère.
// ============================================================
describe("R35 MA-LN — Freigabe statt Quittung : übernommen, wenn keine Pflichtangabe sich ändert", () => {
  async function kette(neuerPlan) {
    speicher();
    vi.resetModules();
    const { dokumentAblage } = await import("../ablage.js");
    const { gabaritFuerDokument } = await import("../gabarite.js");
    const { einsaetzeDesDokuments } = await import("../../sakra-mappe.js");
    const { letzteFreigabe } = await import("../objekt.js");
    const { zonenVon, darfZoneUnterschreiben } = await import("../unterschrift.js");
    const v1 = (await lnbNachziehen(dokumentAblage, plan(FRUEHER))).dokument;
    expect(v1.zuErgaenzen.some((z) => z && z.pflicht), "(fixture) v1 a des Pflichtangaben ouvertes").toBe(true);
    const f = await dokumentAblage.freigeben(v1.id, { von: "P-LN-Management", grund: "Kunde telefonisch bestätigt", gabarit: gabaritFuerDokument(v1) });
    expect(f.refus, JSON.stringify(f.refus)).toBeUndefined();
    const r2 = await lnbNachziehen(dokumentAblage, neuerPlan);
    expect(r2.art).toBe("neue_version");
    const v2 = (await dokumentAblage.liste()).find((d) => d.id === r2.dokument.id);
    const einsaetze = einsaetzeDesDokuments({ weeks: neuerPlan, stammdaten: SD }, v2);
    const zeile = zonenVon(gabaritFuerDokument(v2), v2).find((z) => z.recht && z.recht.art === "zeile" && /SAKRA/i.test(z.recht.name));
    return { dokumentAblage, v1, v2, letzteFreigabe, zeile, nein: darfZoneUnterschreiben(zeile, SAKRA, v2, einsaetze, { kundenName: "" }), einsaetze, gab: gabaritFuerDokument(v2) };
  }

  it("QCM K10.16b (Inhaber, 30.10.2026) : Pflichtangaben gleich (nur die Uhrzeit ändert sich) → KEINE Übernahme, neue Freigabe ; danach unterschreibt der MA", async () => {
    const { dokumentAblage, v1, v2, letzteFreigabe, zeile, nein, einsaetze, gab } = await kette(plan(SPAETER, "06:00-14:00"));
    expect(letzteFreigabe(v2)).toBe(null);
    expect(v2.verlauf.map((x) => x.grund)).not.toContain(`Freigabe übernommen aus v${v1.version}`);
    expect(nein && nein.code).toBe("pflicht_vor_unterschrift");
    const f2 = await dokumentAblage.freigeben(v2.id, { von: "P-LN-Management", grund: "Kunde telefonisch bestätigt", gabarit: gab });
    expect(f2.refus, JSON.stringify(f2.refus)).toBeUndefined();
    const s = await dokumentAblage.unterschreiben(v2.id, gab, { zone: zeile.id, bild: STRICH, person: SAKRA, einsaetze, kundenName: "" });
    expect(s.refus, JSON.stringify(s.refus)).toBeUndefined();
  });

  it("eine Pflichtangabe ändert sich (Uhrzeit fehlt) → neue Freigabe nötig ; der MA liest, WER freigibt", async () => {
    const { v2, letzteFreigabe, nein } = await kette(plan(SPAETER, ""));
    expect(letzteFreigabe(v2)).toBe(null);
    expect(nein && nein.code).toBe("pflicht_vor_unterschrift");
    const { unterschriftRefusText, FREIGABE_DURCH_LN } = await import("../unterschriftSpeichern.js");
    expect(unterschriftRefusText(nein)).toContain(FREIGABE_DURCH_LN);
  });
});

describe("R35 MA-LN — l'écran du MA est câblé", () => {
  const src = fs.readFileSync("src/components/MaDokument.jsx", "utf8");
  it("lnMaWeiter décide ; la cloche part AU GESTE par notificationsRepository, la phrase suit l'envoi", () => {
    expect(src).toMatch(/lnMaWeiter\(\{ dokument, kette, ueberholt: ueberholtRoh,/);
    expect(src).toMatch(/if \(w && w\.art === "wechseln" && typeof onOeffnen === "function"\) onOeffnen\(w\.id\);/);
    // 28.10.2026 (Zug 3.5, R3.4 « keine Glocke ohne Geste ») : l'effet NAVIGUE seulement ;
    // la cloche part du GESTE refusé (« In der App unterschreiben »), jamais du rendu.
    const effekt = src.slice(src.indexOf("useEffect(() => { /* R35 · 28.10.2026 (c)"), src.indexOf("}, [ueberholtRoh, kette, nurLesen]);"));
    expect(effekt.length).toBeGreaterThan(20);
    expect(effekt).not.toMatch(/sende|lnAktualisierungFordern/);
    expect(src).toMatch(/onGesteVerweigert: \(\) => lnMelden\(\), unterschriftPruefen:/);
    const ansicht = fs.readFileSync("src/modules/dateien/components/DokumentAnsicht.jsx", "utf8");
    expect(ansicht).toMatch(/if \(!m\.zone\) \{ setMeinRefus\(m\.text\); if \(toast\) toast\(m\.text, "warn"\); if \(typeof onGesteVerweigert === "function"\) onGesteVerweigert\(\); return; \}/);
    expect(src).toMatch(/lnAktualisierungFordern\(w\.dokument, ueberholtRoh, \{ person, sende: \(m\) => notificationsRepository\.sende\(m\) \}\)/);
    expect(src).toMatch(/const ueberholt = ueberholtRoh && lnInformiert \? lnAktualisierungRefus\(ueberholtRoh\) : ueberholtRoh;/);
  });
});
