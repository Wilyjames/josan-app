// ============================================================
//  C2-ECHT-13-19 (I158c) · §17.1 (ordre de réalisation : K1, la seconde responsabilité d'un dossier) · §19.3 (décision de
//  lancement : « Versprochen / Getan / Belegt durch » avec la mesure G3) — « Ausführung der Entscheidungen » et « Zweite
//  Verantwortung » sur VRAIES données.
//  Le LECTEUR est le vrai : ECHTE_DIENSTE.rpc → kern/appTor.js appSupabase() → client de la base. La porte A61 est remplie
//  EXPLICITEMENT (supabase, hatRecht, meineProfile) ; seul le client (rpc → { data, error }) est simulé. Clé
//  concept:v2_echte_daten_1217 posée à « an » (chaîne) ; ces écrans n'ont AUCUNE Kopie : tout vient de la base.
//   ① vraies lignes : l'écran montre l'objet du dossier, l'option, la date en TT.MM.JJJJ, la mesure réelle ; la seconde
//      responsabilité avec le nom lu de la liste des comptes du Büro ;
//   ② source manquante (erreur de la base, porte vide) : « Entscheidungen nicht gelesen » / « Dossiers nicht gelesen »,
//      « Büro-Konten: nicht gelesen », 0 [data-v2-kopie] ;
//   ③ contre-épreuve : lignes forcées sur une copie (autre objet, autre mesure) → le juge ROUGIT.
//  Aucune personne réelle, aucun montant. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, abbauen, ruhe } from "../../modules/einsatzsteuerung/__tests__/mod-1111-mini.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { appTorSetzen, _appTorLeeren, appSupabase } from "../../modules/v2/kern/appTor.js";
import { SPEICHER_SCHALTER, MESSUNG_SCHALTER } from "../../modules/v2/dossier/speicher.js";
import { ZWEITER_SCHALTER } from "../../modules/v2/dossier/zweiter.js";
import { AUSFUEHRUNG_SCHALTER, AUDIT19_SCHALTER } from "../../modules/v2/ansicht/ausfuehrung/schalter.js";
import { V2Ausfuehrung, ECHTE_DIENSTE, ausfuehrungDazu } from "../../modules/v2/ansicht/ausfuehrung/V2Ausfuehrung.jsx";
import { V2Zweiter } from "../../modules/v2/ansicht/zweiter/V2Zweiter.jsx";
import { ECHTE_DATEN, echtPruefen, kopieImBaum } from "./_echt.js";

const SCHLUESSEL = [AUSFUEHRUNG_SCHALTER, SPEICHER_SCHALTER, AUDIT19_SCHALTER, MESSUNG_SCHALTER, ZWEITER_SCHALTER];
const karte = (an = SCHLUESSEL) => (k) => an.includes(k);
const ICH = "11111111-1111-4111-8111-111111111111", ANDERE = "22222222-2222-4222-8222-222222222222";
const CHEFIN = { drole: "chefin", droles: ["chefin"] };
const echtD = (id, status, objekt) => ({ id, objekt, phase: "entschieden", gewaehlt: "var-a", effekt: "wartet_ja", mandat: { ziel: "Nachtschicht Nord besetzt" },
  optionen: [{ id: "var-a", name: "Springer anfragen" }], entschieden_am: "2026-12-18T20:05:00Z", diagnose: { quellen: { Wochenplan: "gelesen" } },
  erstellt_von: ICH, rolle: "erster", zweiter: ANDERE,
  auftrag: { id: `a-${id}`, geste: "x", status, ausgefuehrt_am: status === "ausgefuehrt" ? "2026-12-18T21:30:00Z" : null } });
const ECHT = { objekt: "Baustelle Nord: SIPO fehlt Nacht 21.12.", messung: { population: "Schicht Nord, 2 Posten", referenzzeit: "KW 52", ergebnis: "beide Posten besetzt", quelle: "Wochenplan" } };
const KOPIE = { objekt: "Baustelle Kopie: erfunden", messung: { population: "erfunden", referenzzeit: "KW 1", ergebnis: "Kopie-Ergebnis", quelle: "Kopie" } };
const ECHT_MESSUNG = "gemessen: beide Posten besetzt (Schicht Nord, 2 Posten, KW 52; Quelle: Wochenplan)";

/** La base simulée DERRIÈRE la porte A61 : un client `{ rpc }` qui rend `{ data, error }` comme supabase-js. */
function base(welt = ECHT, { kaputt = false } = {}) {
  const d1 = echtD("ent-00000000000000a1", "ausgefuehrt", welt.objekt);
  const rpc = vi.fn(async (name, a) => {
    if (kaputt) return { data: null, error: { code: "PGRST301", message: "JWT expired" } };
    if (name === "zwilling_entscheidungen_lesen" || name === "zwilling_entscheidungen_meine") return { data: [d1], error: null };
    if (name === "zwilling_entscheidung_messungen_lesen") return { data: a.p_ids.includes(d1.id) ? [{ entscheidung_id: d1.id, ...welt.messung, erfasst_am: "2026-12-19T07:00:00Z" }] : [], error: null };
    if (name === "zwilling_buero_offen_lesen") return { data: { profile: [{ profil: "chefin", konten: [{ id: ICH, name: "Büro Nord" }, { id: ANDERE, name: "Büro Süd" }] }] }, error: null };
    return { data: null, error: { code: "42883" } };
  });
  return { rpc };
}
let B;
/** La porte A61 remplie explicitement (comme l'hôte de l'app) : la base, le droit, les profils. */
const porte = (b) => appTorSetzen({ supabase: () => b, hatRecht: (name, profile) => name === "ansicht.entscheidungen" && [].concat(profile).includes("chefin"), meineProfile: () => ["chefin"] });

beforeEach(() => {
  _appTorLeeren(); B = base(); porte(B);
  schalterLeserSetzen(() => ({ [ECHTE_DATEN]: "an" }));
  akteurLeserSetzen(() => CHEFIN);
});
afterEach(() => { abbauen(); _appTorLeeren(); schalterLeserSetzen(null); akteurLeserSetzen(null); });

async function zeichne(el) {
  zeichnen(el); await ruhe(); await ruhe(); await ruhe();
  const z = zeichnen(el);
  return { z, text: z.allesText(), kopie: kopieImBaum(z) };
}
const ausfuehrung = () => zeichne(createElement(V2Ausfuehrung, { karte: karte(), adresse: "" }));
const zweiter = () => zeichne(createElement(V2Zweiter, { rpc: ECHTE_DIENSTE.rpc, karte: karte(), akteur: CHEFIN }));

describe("la porte A61 — remplie explicitement, lue par le vrai lecteur", () => {
  it("appSupabase rend le client déposé ; ECHTE_DIENSTE.rpc passe par lui ; écran monté non vide", async () => {
    expect(appSupabase()).toBe(B);
    expect(typeof ECHTE_DIENSTE.rpc).toBe("function");
    const b = await ausfuehrung();
    expect(b.z.finde(() => true).length).toBeGreaterThan(5);
    expect(B.rpc.mock.calls.map((c) => c[0])).toContain("zwilling_entscheidungen_lesen");
  });
});

describe("§19.3 — echte_daten « an » : Versprochen / Getan / Belegt durch sur les vraies lignes", () => {
  // Constat (rendu au parent, pas corrigé ici : affichage hors lot) : stand.js zeitBerlin écrit « 18.12. 21:05 » sans l'année.
  it("l'objet, l'option, la date de décision (Berlin), la mesure réelle sont à l'écran ; aucune date ISO ; 0 [data-v2-kopie]", async () => {
    const b = await ausfuehrung();
    expect(echtPruefen(b, { zeigt: [ECHT.objekt, "Gewählt: Springer anfragen", "Entschieden am 18.12. 21:05", "Ausgeführt am 18.12. 22:30", "Versprochen: Ziel: Nachtschicht Nord besetzt", ECHT_MESSUNG], nie: [KOPIE.objekt, "Kopie-Ergebnis"] })).toEqual([]);
    expect(b.text).not.toMatch(/\b2026-12-18\b/);
    expect(B.rpc.mock.calls.map((c) => c[0])).toEqual(["zwilling_entscheidungen_lesen", "zwilling_entscheidung_messungen_lesen"]);
  });
});

describe("§17.1 — echte_daten « an » : la seconde responsabilité lue de la base, nommée par la liste du Büro", () => {
  it("objet réel, « Sie tragen die erste Verantwortung », « Zweite Verantwortung: Büro Süd » ; 0 [data-v2-kopie]", async () => {
    const b = await zweiter();
    expect(echtPruefen(b, { zeigt: [ECHT.objekt, "Sie tragen die erste Verantwortung", "Zweite Verantwortung: Büro Süd"], nie: [KOPIE.objekt] })).toEqual([]);
  });
  it("l'hôte (ausfuehrungDazu, clés « an » dans la carte) monte les deux cartes par la porte A61 (droit + profils)", () => {
    schalterLeserSetzen(() => ({ [ECHTE_DATEN]: "an", ...Object.fromEntries(SCHLUESSEL.map((k) => [k, "an"])) }));
    const el = ausfuehrungDazu();
    expect(el && el.props && Array.isArray(el.props.children) ? el.props.children.map((c) => c && c.type) : null).toEqual([V2Ausfuehrung, V2Zweiter]);
    _appTorLeeren();   // porte vide : droit fermé → la carte K1 n'est pas montée
    expect(ausfuehrungDazu().type).toBe(V2Ausfuehrung);
  });
});

describe("§17.1 · §19.3 — source manquante : « nicht gelesen », 0 [data-v2-kopie], rien d'inventé", () => {
  it("la base répond une erreur : « Entscheidungen nicht gelesen » / « Dossiers nicht gelesen »", async () => {
    _appTorLeeren(); porte(base(ECHT, { kaputt: true }));
    const a = await ausfuehrung();
    expect(echtPruefen(a, { leer: "Entscheidungen nicht gelesen", nie: [ECHT.objekt] })).toEqual([]);
    abbauen();
    const z = await zweiter();
    expect(echtPruefen(z, { leer: "Dossiers nicht gelesen", nie: [ECHT.objekt] })).toEqual([]);
  });
  it("porte A61 vide (aucun client déposé) : même « nicht gelesen », aucun appel", async () => {
    _appTorLeeren();
    const a = await ausfuehrung();
    expect(echtPruefen(a, { leer: "Entscheidungen nicht gelesen" })).toEqual([]);
    expect(B.rpc).not.toHaveBeenCalled();
  });
  it("liste des comptes du Büro illisible : « Büro-Konten: nicht gelesen », jamais un nom deviné", async () => {
    const r = vi.fn(async (name) => (name === "zwilling_buero_offen_lesen" ? { data: null, error: { code: "42501" } } : B.rpc(name, {})));
    _appTorLeeren(); porte({ rpc: r });
    const z = await zweiter();
    expect(echtPruefen(z, { zeigt: [ECHT.objekt, "Büro-Konten: nicht gelesen", "Zweite Verantwortung: Büro-Konto"], nie: ["Büro Süd"] })).toEqual([]);
  });
});

describe("contre-épreuve — lignes forcées sur une copie → le juge rougit", () => {
  it("la base rend la copie : objet et mesure réels absents, valeurs de la copie présentes", async () => {
    _appTorLeeren(); porte(base(KOPIE));
    const b = await ausfuehrung();
    const f = echtPruefen(b, { zeigt: [ECHT.objekt, ECHT_MESSUNG], nie: [KOPIE.objekt, "Kopie-Ergebnis"] });
    expect(f).toEqual([`valeur réelle absente : « ${ECHT.objekt} »`, `valeur réelle absente : « ${ECHT_MESSUNG} »`,
      `valeur de la Kopie affichée : « ${KOPIE.objekt} »`, "valeur de la Kopie affichée : « Kopie-Ergebnis »"]);
  });
  it("un nœud [data-v2-kopie] injecté dans le rendu → le juge le compte", () => {
    expect(echtPruefen({ text: ECHT.objekt, kopie: 1 }, { zeigt: [ECHT.objekt] })).toEqual(["1 nœud(s) [data-v2-kopie]"]);
  });
});
