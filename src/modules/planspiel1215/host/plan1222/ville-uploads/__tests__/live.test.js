// K4 1222 lot 2 — du téléphone au bureau : la sonnette, la relecture, ce qui vient d'arriver ; « Beleg · Stand » avec de vraies pièces. Données inventées.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { belegeHoeren } from "../hoeren.js";
import { belegeFuerEinsatz, belegeHausLesen, belegeVergessen, quelleVon, QUELLEN } from "../lesen.js";
import { neuAngekommen } from "../modell.js";
import { haus } from "../haeuser.js";
import { ANSICHT_IDS } from "./_ansichten.js";
import { belegSicht } from "../../../../../v2/ansicht/ressourcen/belegSicht.js";
import { belegRest } from "../../../../../v2/ansicht/ressourcen/belegQuelle1222.js";

const nichts = Object.fromEntries(Object.keys(QUELLEN).map((k) => [k, async () => null]));
beforeEach(belegeVergessen);
function buehne() {
  const uhren = []; let klingel, eigene, zurueck; const st = { lebt: true, sichtbar: true, weg: 0 };
  const neu = vi.fn(), ende = belegeHoeren(neu, { kanal: (f) => { klingel = f; return () => { st.weg += 1; }; }, eigene: (f) => { eigene = f; return () => { st.weg += 1; }; }, zurueck: (f) => { zurueck = f; return () => { st.weg += 1; }; },
    lebt: () => st.lebt, sichtbar: () => st.sichtbar, planen: (f, ms) => uhren.push({ f, ms }), abbrechen: (t) => { uhren[t - 1] = null; } });
  const lauf = (ms) => uhren.map((u, i) => [u, i]).filter(([u]) => u && u.ms === ms).forEach(([u, i]) => { uhren[i] = null; u.f(); });
  return { st, neu, ende, lauf, klingel: (k) => klingel(k), eigene: (k) => eigene(k), zurueck: () => zurueck(), uhren };
}

describe("belegeHoeren", () => {
  it("clés de l'app : seulement celles des Belege", () => {
    expect(["state:fuelreq", "state:nichtkonformitaeten", "state:ln", "state:lohn", "state:personalakte", "plan:week:x", "state:toString", "fuelreq", null].map(quelleVon)).toEqual(["fuelreq", "abweichungen", "ln", null, null, null, null, null, null]);
  });
  it("trois sonnettes = une relecture ; une clé étrangère : rien ; onglet caché : au retour ; arrêt complet", () => {
    const b = buehne(); b.klingel("state:lohn"); b.lauf(2000); expect(b.neu).toHaveBeenCalledTimes(0);
    b.klingel("state:fuelreq"); b.klingel("state:fuelreq"); b.eigene("state:ln"); b.lauf(2000); expect(b.neu).toHaveBeenCalledTimes(1);
    b.st.sichtbar = false; b.klingel("state:fuelreq"); b.lauf(2000); expect(b.neu).toHaveBeenCalledTimes(1); b.st.sichtbar = true; b.zurueck(); expect(b.neu).toHaveBeenCalledTimes(2);
    b.ende(); expect(b.st.weg).toBe(3); b.klingel("state:fuelreq"); b.lauf(2000); b.lauf(60000); expect(b.neu).toHaveBeenCalledTimes(2);
  });
  it("canal vivant : pas de relecture par minute ; coupé : une par minute", () => {
    const b = buehne(); b.lauf(60000); expect(b.neu).toHaveBeenCalledTimes(0); b.st.lebt = false; b.lauf(60000); b.lauf(60000); expect(b.neu).toHaveBeenCalledTimes(2);
  });
  it("seule la source touchée est relue ; la pièce neuve est dite, une source revenue ne l'est pas", async () => {
    const W = { fuelreq: { belege: [{ id: "a", status: "eingereicht", dateien: ["1"] }] }, tankbelegzuordnung: {} }; let n = 0, m = 0;
    const leser = { ...nichts, fuelreq: async () => { n += 1; return W.fuelreq; }, tankbelegzuordnung: async () => { m += 1; return {}; } }, opt = { heute: "2026-12-22", rechte: ANSICHT_IDS, leser }, wege = haus("kraftstoff").wege;
    const eins = await belegeHausLesen("kraftstoff", opt); W.fuelreq = { belege: [...W.fuelreq.belege, { id: "b", status: "eingereicht", dateien: ["2"] }] };
    belegeVergessen(["fuelreq"]); const zwei = await belegeHausLesen("kraftstoff", opt);
    expect([n, m]).toEqual([2, 1]); expect(neuAngekommen(eins, zwei, wege)).toBe("Gerade angekommen: Tankbeleg"); expect(neuAngekommen(zwei, zwei, wege)).toBe(null); expect(neuAngekommen(null, zwei, wege)).toBe(null);
    belegeVergessen(); const tot = await belegeHausLesen("kraftstoff", { ...opt, leser: nichts }); expect(neuAngekommen(tot, zwei, wege)).toBe(null);
  });
});

it("AU-4.6 : refusé, corrigé, envoyé deux fois : une seule pièce, au même dossier, et la correction est dite ; puis la décision", async () => {
  const K = "w|0|1", rec = (fileId, st) => ({ [K]: { fileId, st, quelle: "mitarbeiter", baustelle: "Musterstadt", anzahlAblehnungen: 1 } }), wege = haus("berichte").wege;
  const lies = (ln) => { belegeVergessen(); return belegeHausLesen("berichte", { heute: "2026-12-22", rechte: ANSICHT_IDS, leser: { ...nichts, ln: async () => ln } }); };
  const nein = await lies(rec("1", "abgelehnt")), neu = await lies(rec("2", "hochgeladen")), doppelt = await lies(rec("3", "hochgeladen")), ja = await lies(rec("3", "akzeptiert"));
  expect([nein, neu, doppelt, ja].map((m) => [m.zahlen.gesamt, m.zahlen.abgelehnt, m.objekte[0].stufe])).toEqual([[1, 1, "pruefung"], [1, 0, "zuordnung"], [1, 0, "zuordnung"], [1, 0, "ablage"]]);
  expect(neu.objekte[0]).toMatchObject({ anzahl: 1 }); expect(neu.objekte[0].grund).toMatch(/^Neue Datei nach 1 Ablehnung, Prüfung fehlt/); expect(nein.objekte[0].zustand).toBe("blockiert");
  expect(neuAngekommen(nein, neu, wege)).toBe("Neue Datei nach der Ablehnung: Unterschriebener Leistungsnachweis"); expect(neuAngekommen(neu, doppelt, wege)).toBe(null);
  expect(neuAngekommen(doppelt, ja, wege)).toBe("Gerade geändert, jetzt „Angenommen“: Unterschriebener Leistungsnachweis");
});

it("relecture trop lente : l'image d'avant reste avec son heure, puis la neuve ; une source refusée ne garde rien", async () => {
  let wie = "gut", los; const gut = { "w|0|1": { fileId: "1", st: "hochgeladen", quelle: "mitarbeiter" } }, neu = { ...gut, "w|0|2": { fileId: "2", st: "hochgeladen", quelle: "mitarbeiter" } };
  const leser = { ...nichts, ln: () => (wie === "gut" ? Promise.resolve(gut) : wie === "langsam" ? new Promise((r) => { los = () => r(neu); }) : Promise.resolve(null)) };
  const lies = () => belegeHausLesen("berichte", { heute: "2026-12-22", rechte: ANSICHT_IDS, leser, frist: 20, uhr: () => 1000 });
  expect(await lies()).toMatchObject({ spaet: false, stand: null, zahlen: { gesamt: 1 } });
  wie = "langsam"; belegeVergessen(); expect(await lies()).toMatchObject({ spaet: true, stand: 1000, zahlen: { gesamt: 1 } });
  los(); await new Promise((r) => setTimeout(r, 5)); expect(await lies()).toMatchObject({ spaet: false, zahlen: { gesamt: 2 } });
  wie = "nein"; belegeVergessen(); const m = await lies(); expect(m.spaet).toBe(false); expect(m.nichtGelesen).toContain("Unterschriebener Leistungsnachweis"); expect(m.zahlen.gesamt).toBe(0);
});

describe("belegeFuerEinsatz (Beleg · Stand)", () => {
  const ln = { "w|0|1": { fileId: "1", st: "hochgeladen", quelle: "mitarbeiter", baustelle: "Musterstadt", ts: "2026-12-20T08:00:00Z", name: "Erika Geheim" }, "w|1|1": { fileId: "2", st: "akzeptiert", quelle: "ln_manager", baustelle: "Probe" }, "w|2|1": { fileId: "3", st: "abgelehnt", quelle: "mitarbeiter", baustelle: "Probe" }, "w|3|1": { fileId: "4", st: "hochgeladen", quelle: "mitarbeiter" } };
  const dokumente = [{ id: "p", eingang: { art: "papier", am: "2026-12-21" }, rueckgabe: { dateiId: "x" } }];
  it("refusé, en attente, puis fini ; sans Baustelle lue : compté, jamais rangé ; source tombée : nommée", async () => {
    const e = await belegeFuerEinsatz({ heute: "2026-12-22", rechte: ANSICHT_IDS, leser: { ...nichts, ln: async () => ln, dokumente: async () => dokumente } }), s = belegSicht(e.belege);
    expect(s.zeilen.map((z) => z.stufe)).toEqual(["abgelehnt", "zugeordnet", "erhalten", "akzeptiert"]); expect(s.zeilen[1].name).toMatch(/20\.12\.2026 · Musterstadt$/);
    expect(e.ohneEinsatz).toBe(1); const rest = belegRest(e).join(" "); expect(rest).toMatch(/Bei 1 Beleg ist der Einsatz hier nicht gelesen/); expect(rest).toMatch(/Nicht gelesen: .*Material/); expect(JSON.stringify(e)).not.toMatch(/Geheim/);
  });
  it("rien de lu, aucun droit : null, jamais une liste vide", async () => {
    expect(await belegeFuerEinsatz({ heute: "2026-12-22", rechte: ANSICHT_IDS, leser: nichts })).toBe(null); expect(await belegeFuerEinsatz({ heute: "2026-12-22", rechte: [], leser: nichts })).toBe(null); expect(belegRest(null)).toEqual([]);
  });
});
