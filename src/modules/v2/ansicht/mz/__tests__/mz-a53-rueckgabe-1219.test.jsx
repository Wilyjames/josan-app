// V2-MZ · A53-3 — §11 n° 28 « au retour : résumé des décisions » (AUDIT-FINAL-V2 l. 287), clé fix:v2_a53_rueckweg_1219.
//  Hier : mz/modell.js passait un protocole VIDE à rueckkehr. Sous la clé : les décisions RÉELLES (dossiers R6) prises par
//  mon compte pendant la fenêtre de la Vertretung ; lecture impossible → « nicht gelesen », jamais 0. AUS : à l'octet.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_A53_SCHALTER } from "../../../a53/schalter.js";
import { mzModell, kopieVerdikte, KOPIE_JETZT } from "../modell.js";
import { rueckgabeProtokoll } from "../../../a53/rueckgabe.js";
import { mitEntscheidungen, rueckgabeTorSetzen } from "../../../a53/rueckgabeLesen.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const ICH = "00000000-0000-4000-8000-00000000000a", ANDERE = "00000000-0000-4000-8000-00000000000b";
const dossier = (id, objekt, wahl, von, am, phase = "entschieden") => ({ id, objekt, phase, gewaehlt: wahl, entschieden_von: von, entschieden_am: am,
  optionen: [{ id: "o1", name: "Ersatzbett buchen" }, { id: "o2", name: "Zimmer tauschen" }] });
const DOSSIERS = [
  dossier("ent-00000000000000a1", "Unterkunft A · Nacht 14.12.", "o1", ICH, "2026-12-14T09:30:00Z"),
  dossier("ent-00000000000000a2", "Unterkunft B · Nacht 14.12.", "o2", ICH, "2026-12-14T15:05:00Z"),
  dossier("ent-00000000000000a3", "Andere Entscheidung", "o1", ANDERE, "2026-12-14T10:00:00Z"),   // pas moi
  dossier("ent-00000000000000a4", "Gestern", "o1", ICH, "2026-12-13T12:00:00Z"),                // hors fenêtre
  dossier("ent-00000000000000a5", "Noch offen", null, null, null, "gespeichert"),               // pas décidé
];
const VT = (ent) => ({ ich_vertrete: [{ funktion_id: "f-unterkunft", funktion: "Unterkunft", datum: "2026-12-14", titular: "Titular U" }], ...(ent === undefined ? {} : { entscheidungen: ent }) });
const M = (vertretung) => mzModell({ profile: ["fuhrpark"], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: "2026-12-14", vertretung });
const HIER = "Rückgabe heute um 24 Uhr an Unterkunft: 2 offen gehen mit, mit Zusammenfassung.";

describe("A53-3 · §11 n° 28 résumé des décisions au retour", () => {
  it("① clé éteinte : le texte d'hier, même avec des décisions lues ; aucun champ de plus", () => {
    karte({});
    const x = M(VT({ ich: ICH, dossiers: DOSSIERS })).vertretungen[0].rueckgabe;
    expect(x.text).toBe(HIER);
    expect("entscheidungen" in x).toBe(false);
    expect(JSON.stringify(M(VT({ ich: ICH, dossiers: DOSSIERS })))).toBe(JSON.stringify(M(VT())));
  });
  it("② clé allumée : mes décisions de la fenêtre, dans l'ordre, avec l'option choisie ; ni celles d'un autre, ni d'hier, ni les ouvertes", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    const x = M(VT({ ich: ICH, dossiers: DOSSIERS })).vertretungen[0].rueckgabe;
    expect(x.entscheidungen.map((e) => e.text)).toEqual(["Unterkunft A · Nacht 14.12.: Ersatzbett buchen", "Unterkunft B · Nacht 14.12.: Zimmer tauschen"]);
    expect(x.text).toBe("Rückgabe heute um 24 Uhr an Unterkunft: 2 Entscheidungen während der Vertretung · 2 offen gehen mit — Unterkunft A · Nacht 14.12.: Ersatzbett buchen · Unterkunft B · Nacht 14.12.: Zimmer tauschen.");
    expect(x.offen).toBe(2);
    expect(x.ausgeschlossen).toEqual(["Lohn wird nie übertragen"]);
  });
  it("③ lecture impossible (pas lue, échec, compte inconnu) : « nicht gelesen », jamais « 0 Entscheidungen »", () => {
    karte({ [V2_A53_SCHALTER]: "an" });
    for (const ent of [undefined, { fehler: true }, { ich: "", dossiers: DOSSIERS }]) {
      const x = M(VT(ent)).vertretungen[0].rueckgabe;
      expect(x.text).toBe("Rückgabe heute um 24 Uhr an Unterkunft: Entscheidungen: nicht gelesen · 2 offen gehen mit.");
      expect(x.entscheidungen).toBe(null);
    }
    expect(M(VT({ ich: ICH, dossiers: [] })).vertretungen[0].rueckgabe.text).toBe("Rückgabe heute um 24 Uhr an Unterkunft: 0 Entscheidungen während der Vertretung · 2 offen gehen mit.");
  });
  it("④ protocole pur : fenêtre [début, fin[, plus de trois → « und N weitere »", () => {
    const viele = [1, 2, 3, 4, 5].map((i) => dossier(`ent-00000000000000b${i}`, `D${i}`, "o1", ICH, `2026-12-14T0${i}:00:00Z`));
    const b = Math.floor(Date.parse("2026-12-14T00:00:00Z") / 60000);
    const p = rueckgabeProtokoll({ ich: ICH, dossiers: viele }, { beginn: b + 120, ende: b + 300 });
    expect(p.protokoll.filter((e) => e.art === "entscheidung").map((e) => e.text)).toEqual(["D2: Ersatzbett buchen", "D3: Ersatzbett buchen", "D4: Ersatzbett buchen"]);
    expect(p.protokoll.filter((e) => e.art === "erledigt").length).toBe(3);   // décidé = fermé : ne part pas comme ouvert
    karte({ [V2_A53_SCHALTER]: "an" });
    const x = M(VT({ ich: ICH, dossiers: viele })).vertretungen[0].rueckgabe;
    expect(x.text).toMatch(/5 Entscheidungen während der Vertretung · 2 offen gehen mit — D1: Ersatzbett buchen · D2: Ersatzbett buchen · D3: Ersatzbett buchen · und 2 weitere\.$/);
  });
  it("⑤ lecture : AUS ou sans Vertretung → la réponse elle-même, rien n'est appelé ; AN → dossiers lus par la porte R6", async () => {
    let appels = 0; const dienste = { konto: async () => ICH, rpc: async (n) => { appels += 1; return n === "zwilling_entscheidungen_lesen" ? DOSSIERS : { fehler: true }; } };
    const antwort = { heute: "2026-12-14", vertretung: VT() };
    karte({ [SPEICHER_SCHALTER]: "an" });
    expect(await mitEntscheidungen(antwort, { dienste })).toBe(antwort);
    karte({ [SPEICHER_SCHALTER]: "an", [V2_A53_SCHALTER]: "an" });
    const ohne = { heute: "2026-12-14", vertretung: { ich_vertrete: [] } };
    expect(await mitEntscheidungen(ohne, { dienste })).toBe(ohne);
    expect(await mitEntscheidungen(null, { dienste })).toBe(null);
    expect(appels).toBe(0);
    const r = await mitEntscheidungen(antwort, { dienste });
    expect(r.vertretung.entscheidungen).toEqual({ ich: ICH, dossiers: DOSSIERS });
    expect(appels).toBe(2);   // A56 (b) : + zwilling_vertretung_bis_lesen
    karte({ [V2_A53_SCHALTER]: "an" });   // dossiers éteints : rien affirmé
    expect((await mitEntscheidungen(antwort, { dienste })).vertretung.entscheidungen).toEqual({ fehler: true });
  });
  it("⑥ sans porte posée par l'hôte (hors v2 : supabase.js tire la paie) → « nicht gelesen » ; porte posée → lue", async () => {
    karte({ [SPEICHER_SCHALTER]: "an", [V2_A53_SCHALTER]: "an" });
    const antwort = { heute: "2026-12-14", vertretung: VT() };
    rueckgabeTorSetzen({});
    expect((await mitEntscheidungen(antwort)).vertretung.entscheidungen).toEqual({ fehler: true });
    rueckgabeTorSetzen({ rpc: async () => DOSSIERS, konto: async () => ICH });
    expect((await mitEntscheidungen(antwort)).vertretung.entscheidungen).toEqual({ ich: ICH, dossiers: DOSSIERS });
    rueckgabeTorSetzen({});
  });
});
