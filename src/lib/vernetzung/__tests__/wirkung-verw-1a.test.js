// ============================================================
//  VERNETZUNG V6.verw.1a (17.12.2026) — le lanceur commun (lauf.js) et le branchement des Abweichungen (wirkung/verw.js) :
//   ① clés AUS (domaine, exécuteurs ou maîtresse) : aucun fichier chargé, aucun déclencheur lu, rien d'écrit
//   ② les 11 gestes et 8 déclencheurs : plafonds de la dissection, dits en allemand ; aucun nom dans un brouillon
//   ③ les déclencheurs sur un registre inventé : clôture, récidive, Bewertung (avec et sans cas antérieur), Ursache,
//      Sofortmaßnahme, Maßnahme reprise, Frist dépassée, Wirksamkeit
//   ④ le passage complet au niveau du domaine (autopilote verw) : 2 brouillons seuls ; 4 → clôture « gering » seule après le
//      délai, Rückgängig rouvre ; un dossier « hoch » reste à 3 (Ja) ; un refus du registre → « fehler »
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const R = vi.hoisted(() => ({ liste: [], aufrufe: [] }));
vi.mock("../../audit/nichtkonformitaeten.js", async (orig) => {
  const echt = await orig();
  const tor = (name) => async (a) => { R.aufrufe.push([name, a]); if (a && a.id === "verweigert") return { refus: { code: "keine_berechtigung" } }; return name === "massnahmeHinzufuegen" ? { massnahme: { id: `${a.id}-M09` } } : { art: name }; };
  return { ...echt, nichtkonformitaetenRepository: { liste: async () => R.liste, schliessen: tor("schliessen"), wiedereroeffnen: tor("wiedereroeffnen"), bewerten: tor("bewerten"), massnahmeHinzufuegen: tor("massnahmeHinzufuegen"), massnahmeZurueckziehen: tor("massnahmeZurueckziehen") } };
});
//  V6.verw.1b : les sources de l'Audit-Mappe et du Nachfassen sont vides ici (leurs bancs sont dans wirkung-verw-1b).
vi.mock("../../../data/repositories/auditMappe.js", () => ({ auditMappeRepository: { liste: async () => [] } }));
vi.mock("../../../modules/kraftstoff/repository.js", () => ({ kraftstoffRepository: { leitstand: async () => ({ anfragen: [] }) } }));
vi.mock("../../../modules/audit/nachfassenRepository.js", () => ({ nachfassenRepository: { regardJe: async () => ({}) }, nachfassGlockeLaeuten: async () => false }));
vi.mock("../../../modules/arbeitsunfall/repository.js", () => ({ arbeitsunfallRepository: { eigene: async () => [], verbandbuch: async () => [] } }));   // V6.verw.1c : vide ici
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, vernetzungLauf, wirkungAn, wirkungSchalter, ausloeserAlle, _bancLaufLeeren } from "../lauf.js";
import { gesteVon, gesteDeckel, gesteGrenzeText, gestenAlle, _bancGestenLeeren } from "../gesten.js";
import { faelligeAusfuehren, rueckgaengigMachen, jaSagen } from "../ausfuehren.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { VERW_GESTEN, VERW_AUSLOESER, plusWerktage } from "../wirkung/verw.js";

const ALLE = [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("verw")];
const karte = (keys) => { const f = (k) => keys.includes(k); vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f); };
const autopilot = (n) => { autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214"].includes(k)); autopilotStufenSetzen({ verw: n }); };
const Z = { art: "baustelle", id: "Baustelle Nord" };
const nk = (id, x = {}) => ({ id, titel: "Gerüst ohne Geländer", ziel: Z, erfasstAm: "2026-12-01T08:00:00Z", massnahmen: [], ...x });
const GEPRUEFT = { bewertung: { schwere: "gering", wesentlich: false, am: "2026-12-02T08:00:00Z" }, sofortmassnahme: { text: "x" }, ursache: { warum: ["1", "2", "3", "4", "5"] },
  massnahmen: [{ id: "M1", text: "Geländer montieren", verantwortlich: "Bauleitung", frist: "2026-12-05", gemeldetAm: "2026-12-04T08:00:00Z" }], wirksamkeit: { wirksam: true, am: "2026-12-06T08:00:00Z" } };

function server() {
  const db = new Map(); let n = 0;
  const schritt = (id, von, nach, extra = {}) => { const a = db.get(id); if (!a || !von.includes(a.status)) return { fehler: true, code: "22023" }; Object.assign(a, { status: nach }, extra); return { ...a }; };
  return { db,
    anlegen: vi.fn(async (a) => { const da = [...db.values()].find((x) => x.schluessel === a.p_schluessel); if (da) return { ...da };
      n += 1; const z = { id: `a${n}`, schluessel: a.p_schluessel, geste: a.p_geste, ablauf: a.p_ablauf, entwurf: a.p_entwurf, stufe: a.p_stufe, status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe] }; db.set(z.id, z); return { ...z }; }),
    lesen: vi.fn(async (a = {}) => [...db.values()].filter((x) => !a.p_status || a.p_status.includes(x.status)).map((x) => ({ ...x }))),
    ja: async ({ p_id }) => schritt(p_id, ["wartet_ja"], "faellig"),
    nein: async ({ p_id }) => schritt(p_id, ["vorschlag", "wartet_ja", "einspruch_frist"], "abgelehnt"),
    erledigt: async ({ p_id, p_ok, p_ergebnis }) => schritt(p_id, ["faellig"], p_ok ? "ausgefuehrt" : "fehler", { ergebnis: p_ergebnis }),
    rueckgaengig: async ({ p_id }) => schritt(p_id, ["ausgefuehrt"], "rueckgaengig"),
    tick: () => { for (const a of db.values()) if (a.status === "einspruch_frist") a.status = "faellig"; } };
}
beforeEach(() => { R.liste = []; R.aufrufe = []; _bancLaufLeeren(); _bancGestenLeeren(); });
afterEach(() => { karte([]); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); });

describe("V6.verw.1a · ① clés AUS", () => {
  for (const [nom, keys] of [["tout AUS", []], ["sans la clé du domaine", [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER]], ["sans les exécuteurs", [VERNETZUNG_SCHALTER, wirkungSchalter("verw")]], ["sans la maîtresse", [AUSFUEHRER_SCHALTER, wirkungSchalter("verw")]]]) {
    it(nom, async () => {
      karte(keys);
      const lader = vi.fn(async () => ({ registrieren: () => {} }));
      expect(wirkungAn("verw")).toBe(false);
      expect(await wirkungLaden({ verw: lader })).toEqual([]);
      expect(lader).not.toHaveBeenCalled();
      const S = server();
      expect(await vernetzungLauf(S)).toEqual({ gelesen: 0, faelle: 0, ergebnisse: {}, fehler: 0 });
      expect(S.anlegen).not.toHaveBeenCalled(); expect(R.aufrufe).toEqual([]);
    });
  }
  it("la paie : sa propre clé de branchement (LOT 54, ordre du 18.12 « paie comprise »)", () => { karte(ALLE); expect(wirkungAn("lohn")).toBe(false); karte([...ALLE, wirkungSchalter("lohn")]); expect(wirkungAn("lohn")).toBe(true); });
});

describe("V6.verw.1a · ② gestes et plafonds", () => {
  it("11 gestes (11 pas de la dissection), 8 déclencheurs, chargés seulement sous la clé (+ 8 et 5 de V6.verw.1b, 4 et 3 de V6.verw.1c, 25 et 6 de V6.verw.1d, 6 et 2 de V6.verw.1e, 9 et 3 de V6.verw.2a, 29 et 3 de V6.verw.2b–2c, + 1 de V6.verw.4 Nachtrag D1)", async () => {
    karte(ALLE);
    expect(await wirkungLaden()).toEqual(["verw"]);
    expect(VERW_GESTEN.length).toBe(11); expect(VERW_AUSLOESER.length).toBe(8);
    expect(gestenAlle().length).toBe(182); // 23.12.2026 : 181 → 182 (st.wochenkontingentAlle, plafond 3) ; C2-ROUGES p14 (22.12.2026) : D1 réassemblé (488 gestes) — 180 → 181 (st.d1.wochenkontingentSetzen, plafond 1)
    expect(ausloeserAlle().length).toBe(38); // 37 → 38 (idem)
    expect(new Set(VERW_GESTEN.map((g) => g.ablauf)).size).toBe(6);
    for (const a of ausloeserAlle()) { expect(a.domaene).toBe("verw"); expect(gesteVon(a.geste)).toBeTruthy(); }
  });
  it("plafonds de la dissection, dits en allemand", async () => {
    karte(ALLE); await wirkungLaden();
    const d = (id, ctx) => gesteDeckel(gesteVon(id), ctx);
    expect([d("nk.schliessen", { schwere: "gering", wesentlich: false }), d("nk.schliessen", { schwere: "hoch" }), d("nk.wiedereroeffnen", {})]).toEqual([4, 3, 3]);
    expect([d("nk.bewerten", { schwere: "mittel" }), d("nk.bewerten", {}), d("nk.ursache", {}), d("nk.sofortmassnahme", {}), d("nk.korrektur", {}), d("nk.wirksamkeit", {})]).toEqual([4, 2, 2, 2, 2, 2]);   // 24.12 : Rückgängig gebaut, 3 → 4
    expect([d("nk.massnahme", { vorlage: "A", vorlageMassnahme: "M" }), d("nk.massnahme", {})]).toEqual([4, 2]);
    expect([d("nk.erfassen", {}), d("nk.erklaerung", {}), d("nk.melden", {})]).toEqual([1, 1, 1]);
    expect(gesteGrenzeText(gesteVon("nk.erklaerung"))).toBe("Die Erklärung ist die Aussage des Mitarbeiters: höchstens Stufe 1");
    expect(gesteGrenzeText(gesteVon("nk.ursache"))).toBe("Die Ursache kennt nur ein Mensch: ein Vorschlag, kein Schreibweg ohne ihren Text: höchstens Stufe 2");   // V6.reprise : raison dite
    for (const g of VERW_GESTEN) expect(/[a-zäöüß]/.test(g.text) && !/[ée]s?\b(le|la|du)\b/.test(g.text)).toBe(true);
  });
  it("plusWerktage saute le dimanche (Werktag légal)", () => {
    expect(plusWerktage("2026-12-17", 3)).toBe("2026-12-21");   // jeu → ven, sam, (dim), lun
    expect(plusWerktage("2026-12-19", 1)).toBe("2026-12-21");
  });
});

const finden = async (id, liste, jetzt = new Date("2026-12-17T10:00:00Z")) => {
  const cache = new Map([["nk", Promise.resolve(liste)]]);
  return VERW_AUSLOESER.find((a) => a.id === id).finden(cache, jetzt);
};
describe("V6.verw.1a · ③ les déclencheurs (reconnaissance du module)", () => {
  it("clôture : seulement vérifié efficace, sans étape manquante ; clé par vérification", async () => {
    const l = [nk("A", GEPRUEFT), nk("B", { ...GEPRUEFT, sofortmassnahme: null }), nk("C", { ...GEPRUEFT, abschluss: { am: "x" } }), nk("D")];
    expect(await finden("nk.schliessen", l)).toEqual([{ schluessel: "nk.schliessen:A:2026-12-06T08:00:00Z", ctx: { id: "A", schwere: "gering", wesentlich: false } }]);
  });
  it("récidive : un dossier clos et un nouveau du même fait après la clôture", async () => {
    const l = [nk("A", { ...GEPRUEFT, abschluss: { am: "2026-12-07T08:00:00Z" } }), nk("N", { erfasstAm: "2026-12-10T08:00:00Z" }), nk("X", { titel: "Anderes", erfasstAm: "2026-12-11T08:00:00Z" })];
    expect(await finden("nk.wiedereroeffnen", l)).toEqual([{ schluessel: "nk.wiedereroeffnen:A:N", ctx: { id: "A", neu: "N" } }]);
  });
  it("Bewertung : proposée avec le jugement du cas antérieur, sinon sans valeur", async () => {
    const l = [nk("A", { bewertung: { schwere: "mittel", wesentlich: true, am: "2026-11-01" } }), nk("N"), nk("Y", { titel: "Anderes" })];
    const f = await finden("nk.bewerten", l);
    expect(f).toEqual([{ schluessel: "nk.bewerten:N", ctx: { id: "N", schwere: "mittel", wesentlich: true, vorlage: "A" } }, { schluessel: "nk.bewerten:Y", ctx: { id: "Y" } }]);
  });
  it("Ursache, Sofortmaßnahme, Maßnahme reprise (+3 Werktage), Frist dépassée, Wirksamkeit", async () => {
    const bew = { bewertung: { schwere: "hoch", wesentlich: false, am: "2026-12-02" } };
    expect(await finden("nk.ursache", [nk("A", { ...bew, erklaerungen: [{ antwort: "ja" }, {}] })])).toEqual([{ schluessel: "nk.ursache:A", ctx: { id: "A", erklaerungen: 1 } }]);
    expect(await finden("nk.sofortmassnahme", [nk("A", bew), nk("B", { bewertung: { schwere: "gering", wesentlich: false } })])).toEqual([{ schluessel: "nk.sofortmassnahme:A", ctx: { id: "A", schwere: "hoch" } }]);
    const vorher = nk("V", { erfasstAm: "2026-10-01T08:00:00Z", massnahmen: [{ id: "V-M01", text: "Geländer montieren", verantwortlich: "Bauleitung", frist: "2026-10-05" }] });
    expect(await finden("nk.massnahme", [vorher, nk("N", { ...bew, ursache: { warum: ["a"] } })])).toEqual([{ schluessel: "nk.massnahme:N", ctx: { id: "N", vorlage: "V", vorlageMassnahme: "V-M01", frist: "2026-12-21" } }]);
    const spaet = nk("F", { massnahmen: [{ id: "F-M01", text: "t", verantwortlich: "v", frist: "2026-12-10" }] });
    expect(await finden("nk.korrektur", [spaet])).toEqual([{ schluessel: "nk.korrektur:F:F-M01", ctx: { id: "F", massnahme: "F-M01", frist: "2026-12-10" } }]);
    expect(await finden("nk.wirksamkeit", [nk("W", { massnahmen: [{ id: "W-M01", gemeldetAm: "2026-12-09" }] })])).toEqual([{ schluessel: "nk.wirksamkeit:W", ctx: { id: "W" } }]);
    expect(await finden("nk.ursache", null)).toEqual([]);   // registre non lu : aucun fait
  });
  it("aucun brouillon ne porte un nom de personne", async () => {
    karte(ALLE); await wirkungLaden();
    const e = gesteVon("nk.massnahme").entwurf({ id: "N", vorlage: "V", vorlageMassnahme: "V-M01", frist: "2026-12-21", verantwortlich: "Bauleitung" });
    expect(e).toEqual({ id: "N", vorlage: "V", vorlageMassnahme: "V-M01", frist: "2026-12-21" });
  });
});

describe("V6.verw.1a · ④ le passage complet", () => {
  it("niveau 2 du domaine : des brouillons seulement, aucune porte du registre", async () => {
    karte(ALLE); autopilot(2); await wirkungLaden();
    R.liste = [nk("A", GEPRUEFT), nk("N")];
    const S = server();
    const r = await vernetzungLauf(S);
    expect(r.ergebnisse).toEqual({ vorschlag: 2 });   // clôture de A + Bewertung de N
    await faelligeAusfuehren({}, S);
    expect(R.aufrufe).toEqual([]);
  });
  it("niveau 4 : « gering » clos seul après le délai, Rückgängig rouvre ; « hoch » attend le Ja ; refus → fehler", async () => {
    karte(ALLE); autopilot(4); await wirkungLaden();
    R.liste = [nk("A", GEPRUEFT), nk("H", { ...GEPRUEFT, bewertung: { ...GEPRUEFT.bewertung, schwere: "hoch" } }), nk("verweigert", GEPRUEFT)];
    const S = server();
    expect((await vernetzungLauf(S)).ergebnisse).toEqual({ einspruch_frist: 2, wartet_ja: 1 });
    expect(R.aufrufe).toEqual([]);   // rien avant le délai ni le Ja
    expect(await vernetzungLauf(S)).toMatchObject({ faelle: 3 });   // un second passage ne double rien
    expect(S.db.size).toBe(3);
    S.tick();
    expect(await faelligeAusfuehren({}, S)).toEqual({ gelesen: 2, ausgefuehrt: 1, fehler: 1 });
    expect(R.aufrufe.map((x) => [x[0], x[1].id])).toEqual([["schliessen", "A"], ["schliessen", "verweigert"]]);
    const a = [...S.db.values()].find((x) => x.entwurf.id === "A");
    expect(await rueckgaengigMachen(a, {}, S)).toMatchObject({ lief: true });
    expect(R.aufrufe.at(-1)).toEqual(["wiedereroeffnen", { id: "A", grund: "Rückgängig: Schließung durch den Zwilling zurückgenommen" }]);
    const h = [...S.db.values()].find((x) => x.entwurf.id === "H");
    expect(h.status).toBe("wartet_ja");
    expect(await jaSagen(h, {}, S)).toMatchObject({ lief: true, status: "ausgefuehrt" });
    expect([...S.db.values()].find((x) => x.entwurf.id === "verweigert").status).toBe("fehler");
  });
});
