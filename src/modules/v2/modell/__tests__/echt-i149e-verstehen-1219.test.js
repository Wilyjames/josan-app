// ============================================================
//  V2 · MODELL · banc C1 « VRAIES données » (i149e, 19.12.2026) — concept 3.1 (Comprendre : cause avérée, dépendance,
//  coïncidence, avec preuve). Règle C1 : la clé concept:v2_echte_daten_1217 = « an » est POSÉE (avec concept:v2_verstehen_1219
//  AN) et l'entrée réelle du moteur est jouée. ursacheVerstehen est PUR : son entrée réelle = les relations du dossier, les
//  attestations (`belege`, « l'appelant les fournit ») et les moments lus. Le lecteur réel est simulé derrière `datenWahl`.
//  Kopie = la référence fictive du banc verstehen-1219 (atelier → F1 → A-SI).
//  Import DYNAMIQUE du moteur et de la clé : la garde « aucun fichier n'importe verstehen » (verstehen-1219, regex sur
//  `from`) reste verte ; ce banc n'est pas un hôte de l'app.
//  Données inventées. Minutes calculées par berlinMinuten : même résultat en TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { beziehung } from "../../dossier/beziehung.js";
import { berlinMinuten } from "../../kern/zeit.js";
import { V2_ECHTE_DATEN, v2EchteDatenAn, datenWahl } from "../../anschluss/schalter.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const { ursacheVerstehen, verstehenText, VERSTEHEN } = await import("../verstehen.js");
const { V2_VERSTEHEN, v2VerstehenAn } = await import("../schalter1219.js");

const ECHTE_DATEN = "concept:v2_echte_daten_1217";
const AN = { [ECHTE_DATEN]: "an", [V2_VERSTEHEN]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
beforeEach(() => karte(AN));
afterEach(() => schalterLeserSetzen(null));
const lesen = (kopie, echt) => datenWahl({ fiktiv: () => kopie, echt: () => echt });
const json = (x) => JSON.stringify(x);

const S = { von: 100, bis: null };
const bz = (von, nach, quelle) => beziehung({ von, nach, typ: "haengt_an", segment: S, quelle, pruefung: "geprueft" });

// Kopie (banc verstehen-1219)
const KOPIE = {
  beziehungen: [bz({ art: "ereignis", id: "werkstatt" }, { art: "fahrzeug", id: "F1" }, "Test"), bz({ art: "fahrzeug", id: "F1" }, { art: "posten", id: "A-SI" }, "Test")],
  belege: { "ereignis:werkstatt": { quelle: "Werkstattmeldung (Test)" } },
  zeitEreignis: { von: berlinMinuten("2026-12-14", "18:00"), bis: berlinMinuten("2026-12-14", "19:00") },
  zeitWirkung: { von: berlinMinuten("2026-12-14", "22:00"), bis: berlinMinuten("2026-12-15", "06:00") },
};
// réel : ce que le lecteur a lu (relations du dossier, attestation, moments)
const STURM = { art: "ereignis", id: "sturm-1712" }, F7 = { art: "fahrzeug", id: "F7" }, BSA = { art: "posten", id: "B-SA" };
const ECHT = {
  beziehungen: [bz(STURM, F7, "Fuhrpark-Leser"), bz(F7, BSA, "Wochenplan-Leser"), bz({ art: "person", id: "MA-0042" }, { art: "posten", id: "C-SI" }, "Wochenplan-Leser")],
  belege: { "ereignis:sturm-1712": { quelle: "Unwetterwarnung 17.12 (Leser)" } },
  zeitEreignis: { von: berlinMinuten("2026-12-17", "05:00"), bis: berlinMinuten("2026-12-17", "06:00") },
  zeitWirkung: { von: berlinMinuten("2026-12-17", "07:00"), bis: berlinMinuten("2026-12-17", "15:00") },
};
const FRAGE = ["ereignis:sturm-1712", "posten:B-SA"];
const frag = (d) => ursacheVerstehen(d.beziehungen, ...FRAGE, { zeitEreignis: d.zeitEreignis, zeitWirkung: d.zeitWirkung, belege: d.belege });
const ECHT_PFAD = [ECHT.beziehungen[0].id, ECHT.beziehungen[1].id].sort();

describe("concept 3.1 · Comprendre — vraies données (concept:v2_echte_daten_1217 AN, concept:v2_verstehen_1219 AN)", () => {
  it("clés : les deux AN ; le relais prend le lecteur réel", () => {
    expect(V2_ECHTE_DATEN).toBe(ECHTE_DATEN);
    expect([v2EchteDatenAn(), v2VerstehenAn()]).toEqual([true, true]);
    expect(lesen(KOPIE, ECHT).echt).toBe(true);
  });
  it("réel : chemin vérifié + attestation lue + avant l'effet → « belegte Ursache » avec le VRAI chemin (sturm → F7 → B-SA)", () => {
    const r = frag(lesen(KOPIE, ECHT).daten);
    expect([r.art, r.belegt, verstehenText(r)]).toEqual(["ursache_belegt", true, VERSTEHEN.ursache_belegt]);
    expect([...r.pfad].sort()).toEqual(ECHT_PFAD);
  });
  it("source manquante (attestation et moments non lus) : « Ursache nicht belegt » … « Zeitpunkt nicht gelesen », jamais la Kopie", () => {
    const d = lesen(KOPIE, ECHT).daten;
    const r = ursacheVerstehen(d.beziehungen, ...FRAGE, { belege: null });
    expect(r.belegt).toBe(false);
    expect(verstehenText(r)).toBe("Ursache nicht belegt: Ereignis von keiner Quelle belegt · Zeitpunkt nicht gelesen");
    expect(json(r)).not.toMatch(/Werkstatt|werkstatt|A-SI/);
  });
  it("RÉSERVE (constat, rien corrigé) : relations non lues (null) → « kein Zusammenhang », jamais « belegte Ursache »", () => {
    const r = ursacheVerstehen(null, ...FRAGE, { zeitEreignis: ECHT.zeitEreignis, zeitWirkung: ECHT.zeitWirkung, belege: ECHT.belege });
    expect([r.art, r.belegt, r.text]).toEqual(["kein_zusammenhang", false, "kein Zusammenhang"]);
  });
  it("contre-épreuve : Kopie forcée (clé réelle AUS) → sortie ≠ réelle, le vrai chemin absent", () => {
    const echt = frag(lesen(KOPIE, ECHT).daten);
    karte({ ...AN, [ECHTE_DATEN]: "aus" });
    const w = lesen(KOPIE, ECHT);
    const k = frag(w.daten);
    expect(w.echt).toBe(false);
    expect([k.art, k.belegt]).not.toEqual([echt.art, echt.belegt]);
    expect(verstehenText(k)).not.toBe(verstehenText(echt));
    for (const id of ECHT_PFAD) expect(json(k)).not.toContain(id);
  });
});
