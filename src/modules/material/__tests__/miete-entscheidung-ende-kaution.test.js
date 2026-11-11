// ============================================================
//  11.11.2026 · MIETMATERIAL — LA DÉCISION ADOPTÉE (bus …M1-A-sisj et son
//  complément …M1-A-qs4m), côté juges et côté porte (magasin DÉMO).
//  (ii) le plan l'emporte tant qu'il porte un jour ≥ aujourd'hui ; l'archive
//       de la Baustelle (réversible) ne vaut fin que sans jour planifié à venir.
//  (iii) « Baustelle nicht (mehr) im Plan » : location ouverte, Beginn passé,
//       Baustelle sans aucun jour planifié (et non archivée).
//  (i)  la Kaution : « offen / erstattet » + date, par sa porte ; état ET
//       montant aux seuls profils `mieteGeldSicht`. Hors coûts.
//  Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { mietKosten } from "../miete.js";
import { mieteEndeLeser, mieteHinweiseVoll, mieteKennzahlenVoll } from "../mieteEnde.js";
import { kautionStand, kautionFehler, kautionOffenListe, KAUTION_FEHLER } from "../mieteKaution.js";

const leer = () => ({});
const woche = (monday, titel, von, bis) => ({ monday, blocks: [{ titles: [titel],
  days: Array.from({ length: 7 }, (_, d) => (d >= von && d <= bis ? { uhrzeit: "07:00", kunde: "Muster-Kunde" } : leer())) }] });
const HEUTE = "2026-11-10";
const miete = (x = {}) => ({ id: "m1", bezeichnung: "Minibagger", menge: 1, vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord",
  beginn: "2026-10-20", rueckgabeGeplant: "2026-12-10", preisArt: "tag", preis: 45, nebenkosten: [], status: "im_einsatz", ...x });
const archiv = (name, am) => ({ baustellenArchiv: { [name]: { am, wer: "verwaltung" } } });
const arten = (h) => h.map((x) => x.art);

describe("(ii) fin de Baustelle : le plan l'emporte tant qu'il porte un jour ≥ aujourd'hui", () => {
  it("Baustelle archivée le 05.11, AUCUN jour au plan → « Baustelle beendet » (fin = jour de l'archive)", () => {
    const L = mieteEndeLeser([], archiv("Bahnhof Nord", "2026-11-05T09:00:00Z"), HEUTE);
    expect(L.ende("Bahnhof Nord")).toBe("2026-11-05");
    expect(arten(mieteHinweiseVoll(miete(), HEUTE, L))).toEqual(["baustelle_beendet"]);
  });
  it("archivée MAIS encore planifiée le 13.11 → aucun signal : le plan l'emporte", () => {
    const L = mieteEndeLeser([woche("2026-11-09", "Bahnhof Nord", 0, 4)], archiv("bahnhof nord", "2026-11-05T09:00:00Z"), HEUTE);
    expect(L.ende("Bahnhof Nord")).toBe("2026-11-13");
    expect(mieteHinweiseVoll(miete(), HEUTE, L)).toEqual([]);
  });
  it("dernier jour planifié passé (30.10) et archive plus tard (05.11) → la plus ancienne des deux", () => {
    const L = mieteEndeLeser([woche("2026-10-26", "Bahnhof Nord", 0, 4)], archiv("Bahnhof Nord", "2026-11-05T09:00:00Z"), HEUTE);
    expect(L.ende("Bahnhof Nord")).toBe("2026-10-30");
  });
  it("sans archive, rien ne change : le dernier jour planifié", () => {
    const L = mieteEndeLeser([woche("2026-10-26", "Bahnhof Nord", 0, 4)], null, HEUTE);
    expect(L.ende("Bahnhof Nord")).toBe("2026-10-30");
    expect(arten(mieteHinweiseVoll(miete(), HEUTE, L))).toEqual(["baustelle_beendet"]);
  });
  it("l'archive rendue (« Zurückholen ») retire la fin", () => {
    const L = mieteEndeLeser([], { baustellenArchiv: {} }, HEUTE);
    expect(L.ende("Bahnhof Nord")).toBe("");
  });
});

describe("(iii) « Baustelle nicht (mehr) im Plan » — lecture seule", () => {
  it("location ouverte, Beginn passé, Baustelle absente du plan → le signal", () => {
    const L = mieteEndeLeser([woche("2026-11-09", "Brücke Süd", 0, 4)], null, HEUTE);
    const h = mieteHinweiseVoll(miete(), HEUTE, L);
    expect(arten(h)).toEqual(["nicht_im_plan"]);
    expect(h[0].text).toMatch(/nicht \(mehr\) im Plan/);
  });
  it("Beginn aujourd'hui ou à venir → pas de signal (la Baustelle peut encore être planifiée)", () => {
    const L = mieteEndeLeser([], null, HEUTE);
    expect(mieteHinweiseVoll(miete({ beginn: HEUTE }), HEUTE, L)).toEqual([]);
    expect(mieteHinweiseVoll(miete({ beginn: "2026-11-20" }), HEUTE, L)).toEqual([]);
  });
  it("rendue ou archivée → rien ; Baustelle archivée → « beendet », pas « nicht im Plan »", () => {
    const L = mieteEndeLeser([], null, HEUTE);
    expect(mieteHinweiseVoll(miete({ rueckgabeIst: "2026-11-01", status: "zurueckgegeben" }), HEUTE, L)).toEqual([]);
    expect(mieteHinweiseVoll(miete({ archiv: { art: "archiviert" } }), HEUTE, L)).toEqual([]);
    const A = mieteEndeLeser([], archiv("Bahnhof Nord", "2026-11-05T09:00:00Z"), HEUTE);
    expect(arten(mieteHinweiseVoll(miete(), HEUTE, A))).toEqual(["baustelle_beendet"]);
  });
  it("garde l'ordre de gravité : überfällig avant nicht_im_plan ; le statut stocké n'est pas touché", () => {
    const L = mieteEndeLeser([], null, HEUTE);
    const m = miete({ rueckgabeGeplant: "2026-11-08" });
    expect(arten(mieteHinweiseVoll(m, HEUTE, L))).toEqual(["ueberfaellig", "nicht_im_plan"]);
    expect(m.status).toBe("im_einsatz");
  });
  it("les chiffres comptent le signal et le mettent dans « fällig » (l'en-tête = la liste d'alertes)", () => {
    const L = mieteEndeLeser([woche("2026-11-09", "Brücke Süd", 0, 4)], null, HEUTE);
    const k = mieteKennzahlenVoll([miete(), miete({ id: "m2", baustelle: "Brücke Süd" })], HEUTE, L);
    expect(k).toMatchObject({ offen: 2, nichtImPlan: 1, faellig: 1, baustelleBeendet: 0 });
  });
});

describe("(i) Kaution — juges purs", () => {
  const mk = (x = {}) => miete({ nebenkosten: [{ id: "nk1", art: "kaution", betrag: 500 }], ...x });
  it("sans Kaution : pas d'état ; avec : « offen » par défaut", () => {
    expect(kautionStand(miete())).toBe(null);
    expect(kautionStand(mk())).toMatchObject({ betrag: 500, status: "offen", am: "" });
    expect(kautionStand(mk({ kautionErstattet: { am: "2026-11-09", von: "Nadja Lager" } }))).toMatchObject({ status: "erstattet", am: "2026-11-09" });
  });
  it("la Kaution reste hors coûts (aucun total ne change)", () => {
    expect(mietKosten(mk({ kautionErstattet: { am: "2026-11-09" } }), HEUTE).gesamt).toBe(mietKosten(mk(), HEUTE).gesamt);
  });
  it("refus : sans Kaution, date absente, future, avant le Beginn ; retour à « offen » sans motif", () => {
    expect(kautionFehler(miete(), { erstattet: true, datum: HEUTE }, HEUTE)).toBe(KAUTION_FEHLER.keine);
    expect(kautionFehler(mk(), { erstattet: true, datum: "" }, HEUTE)).toBe(KAUTION_FEHLER.datum);
    expect(kautionFehler(mk(), { erstattet: true, datum: "2026-11-11" }, HEUTE)).toBe(KAUTION_FEHLER.zukunft);
    expect(kautionFehler(mk(), { erstattet: true, datum: "2026-10-01" }, HEUTE)).toBe(KAUTION_FEHLER.vorBeginn);
    expect(kautionFehler(mk({ kautionErstattet: { am: "2026-11-09" } }), { erstattet: false, grund: "" }, HEUTE)).toBe(KAUTION_FEHLER.grund);
    expect(kautionFehler(mk(), { erstattet: true, datum: HEUTE }, HEUTE)).toBe(null);
  });
  it("la liste « Kaution offen » : actives, Kaution > 0, non erstattet — les rendues d'abord", () => {
    const l = kautionOffenListe([mk({ id: "a" }), mk({ id: "b", rueckgabeIst: "2026-11-02", status: "zurueckgegeben" }),
      mk({ id: "c", kautionErstattet: { am: "2026-11-09" } }), mk({ id: "d", archiv: { art: "storniert" } }), miete({ id: "e" })]);
    expect(l.map((x) => x.id)).toEqual(["b", "a"]);
  });
});

describe("(i) Kaution — la porte mieteKautionSetzen", () => {
  const RECHT = { rolle: "material", schreibRechte: null };
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T10:00:00Z"));
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setGlobalDemo(false); _resetDemo();
    setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material", drole: "material" });
  });
  afterEach(() => { vi.useRealTimers(); });
  const anlegen = (nk = [{ art: "kaution", betrag: "500" }]) => materialRepository.mieteSpeichern({ daten: { bezeichnung: "Rüttelplatte", menge: "1",
    vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord", beginn: "2026-11-01", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: "30",
    nebenkosten: nk }, wer: "Nadja Lager", ...RECHT });
  const lesen = async (id) => ((await materialRepository.uebersicht()).miete || []).find((x) => x.id === id);

  it("« erstattet » s'écrit avec date et auteur ; le double clic rend l'existant (une seule trace)", async () => {
    const a = await anlegen();
    await materialRepository.mieteKautionSetzen({ id: a.id, erstattet: true, datum: "2026-11-09", wer: "Nadja Lager", ...RECHT });
    await materialRepository.mieteKautionSetzen({ id: a.id, erstattet: true, datum: "2026-11-09", wer: "Nadja Lager", ...RECHT });
    const m = await lesen(a.id);
    expect(m.kautionErstattet).toMatchObject({ am: "2026-11-09", von: "Nadja Lager" });
    expect(m.verlauf.filter((v) => v.aktion === "kaution_erstattet")).toHaveLength(1);
    expect(kautionStand(m).status).toBe("erstattet");
  });
  it("le retour à « offen » exige un motif, puis se trace", async () => {
    const a = await anlegen();
    await materialRepository.mieteKautionSetzen({ id: a.id, erstattet: true, datum: "2026-11-09", ...RECHT });
    await expect(materialRepository.mieteKautionSetzen({ id: a.id, erstattet: false, ...RECHT })).rejects.toThrow(KAUTION_FEHLER.grund);
    await materialRepository.mieteKautionSetzen({ id: a.id, erstattet: false, grund: "Überweisung kam zurück", ...RECHT });
    const m = await lesen(a.id);
    expect(m.kautionErstattet).toBe(null);
    expect(m.verlauf.at(-1)).toMatchObject({ aktion: "kaution_offen", grund: "Überweisung kam zurück" });
  });
  it("refuse sans Kaution, et pour un profil qui ne voit pas les montants", async () => {
    const a = await anlegen([]);
    await expect(materialRepository.mieteKautionSetzen({ id: a.id, erstattet: true, datum: HEUTE, ...RECHT })).rejects.toThrow(KAUTION_FEHLER.keine);
    const b = await anlegen();
    await expect(materialRepository.mieteKautionSetzen({ id: b.id, erstattet: true, datum: HEUTE, rolle: "teamleiter", schreibRechte: { material: ["teamleiter"] } }))
      .rejects.toThrow();
    expect((await lesen(b.id)).kautionErstattet || null).toBe(null);
  });
  it("une modification de la location garde l'état de la Kaution", async () => {
    const a = await anlegen();
    await materialRepository.mieteKautionSetzen({ id: a.id, erstattet: true, datum: "2026-11-09", ...RECHT });
    await materialRepository.mieteSpeichern({ daten: { ...(await lesen(a.id)), notiz: "Rechnung geprüft" }, ...RECHT });
    expect((await lesen(a.id)).kautionErstattet).toMatchObject({ am: "2026-11-09" });
  });
});
