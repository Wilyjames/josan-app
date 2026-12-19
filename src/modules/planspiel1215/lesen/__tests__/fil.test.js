// ============================================================
//  JUMEAU LIVE 1218 · E3 — banc du lecteur pur « fil » (« Seit deinem letzten Blick »). À jouer en UTC ET en Europe/Berlin.
//  Données inventées : aucun nom réel, aucun chantier réel.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { lesenFil, filZeile, berlinZeit, vonFuer, MARGE_MINUTEN, DOMAENE_GEBAEUDE, GEBAEUDE } from "../fil.js";
import { regelLeserDirekt, regelPaie, regelUi } from "../../__tests__/planspiel-1215-garde/_regeln.js";
import { BUERO, LEITUNG } from "../innen/_innen.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const VERBOTEN = JSON.parse(fs.readFileSync(path.join(HIER, "../../host/__tests__/fixtures/verboten-1215.json"), "utf8")).eintraege.filter((e) => !e.aufgehoben);

let n = 0;
const E = (o) => ({ id: `e${++n}`, ts: "2027-01-15T10:00:00.000Z", domaene: "plan", aktion: "schicht_zugewiesen", akteur: "Person Eins", rolle: "einsatzleiter", ref: {}, ...o });
const GEHEIM = "GEHEIM-SENTINEL";

describe("fil · lecture absente", () => {
  it("pas de liste → « nicht gelesen », jamais 0", () => {
    for (const q of [undefined, {}, { verlauf: null }, { verlauf: "x" }]) {
      const r = lesenFil(q, { profil: "chefin" });
      expect(r.stand).toBe("nicht gelesen");
      expect(r.anzahl).toBe(null);
      expect(r.nichtGemessen).toEqual(["verlauf"]);
    }
  });
  it("liste vide → ok, 0 entrée (c'est une mesure)", () => {
    expect(lesenFil({ verlauf: [] }, { profil: "chefin" })).toMatchObject({ stand: "ok", anzahl: 0, eintraege: [] });
  });
  it("lecture coupée à max → « teilweise »", () => {
    expect(lesenFil({ verlauf: [E()], abgeschnitten: true }, { profil: "chefin" }).stand).toBe("teilweise");
  });
});

describe("fil · chaque événement sur son bâtiment", () => {
  it("la table : chaque bâtiment cité existe, avec son nom allemand", () => {
    for (const g of Object.values(DOMAENE_GEBAEUDE)) expect(GEBAEUDE[g], g).toBeTruthy();
  });
  it("domaines → bâtiments, compte par bâtiment", () => {
    const r = lesenFil({ verlauf: [E({ domaene: "plan" }), E({ domaene: "fuhrpark", aktion: "schaden_gemeldet" }), E({ domaene: "unterkunft" }),
      E({ domaene: "material" }), E({ domaene: "ketten" }), E({ domaene: "chat", aktion: "nachricht_gesendet" }), E({ domaene: "neuheit" })] }, { profil: "chefin" });
    expect(r.eintraege.map((z) => z.gebaeude).sort()).toEqual(["gaestehaeuser", "garage", "lager", "post", "sonstiges", "woche", "zuege"]);
    expect(r.gebaeude).toEqual({ woche: 1, garage: 1, gaestehaeuser: 1, lager: 1, zuege: 1, post: 1, sonstiges: 1 });
    expect(r.eintraege.find((z) => z.gebaeude === "sonstiges").gebaeudeName).toBe("ohne Gebäude");
    expect(r.eintraege.find((z) => z.gebaeude === "garage")).toMatchObject({ gebaeudeName: "Garage", aktion: "schaden gemeldet" });
  });
  it("technique, démo et Glocke : hors ville, comptés à part", () => {
    const r = lesenFil({ verlauf: [E({ domaene: "test" }), E({ domaene: "system" }), E({ demo: true }), E({ domaene: "notifications" })] }, { profil: "chefin" });
    expect(r.anzahl).toBe(0);
    expect(r.ausgeblendet).toEqual({ paie: 0, technik: 3, glocke: 1 });
  });
});

describe("fil · paie : jamais", () => {
  it("lohn*, zeitbefund, geld, abschluss, demandes Vorschuss / Reklamation / Nachmeldung : retirés, seulement comptés", () => {
    const roh = [E({ domaene: "lohn", aktion: "abrechnung" }), E({ domaene: "lohnsaetze" }), E({ domaene: "lohnklaerung" }), E({ domaene: "zeitbefund" }),
      E({ domaene: "geld" }), E({ domaene: "monatsabschluss" }), E({ domaene: "antraege", aktion: "antrag_genehmigt", ref: { typ: "vorschuss" } }),
      E({ domaene: "antraege", aktion: "antrag_eingereicht", ref: { typ: "reklamation" } }), E({ domaene: "antraege", aktion: "nachmeldung_erfasst" })];
    const r = lesenFil({ verlauf: roh }, { profil: "chefin" });
    expect(r.anzahl).toBe(0);
    expect(r.ausgeblendet.paie).toBe(roh.length);
    expect(JSON.stringify(r)).not.toMatch(/lohn|vorschuss|reklamation|zeitbefund/i);
  });
});

describe("fil · absence : « abwesend », sans type ni motif", () => {
  it("Krank, Urlaub, domaine abwesenheit → « abwesend » sur la Woche, rien d'autre", () => {
    const roh = [
      E({ domaene: "antraege", aktion: "antrag_genehmigt", akteur: "Person Zwei", ref: { typ: "krank", antragId: "a1", name: "Person Drei", von: "2027-01-15" }, grund: GEHEIM, details: { text: GEHEIM } }),
      E({ domaene: "antraege", aktion: "antrag_telefonisch", ref: { typ: "urlaub", antragId: "a2", baustelle: "Nord" }, grund: GEHEIM }),
      E({ domaene: "abwesenheit", aktion: "au_nachgereicht", ref: { weekTag: "KW3" }, vorher: GEHEIM, nachher: GEHEIM }),
    ];
    const r = lesenFil({ verlauf: roh }, { profil: "chefin" });
    expect(r.anzahl).toBe(3);
    for (const z of r.eintraege) expect(z).toMatchObject({ gebaeude: "woche", aktion: "abwesend", objekt: "", akteur: "", geschuetzt: true });
    const s = JSON.stringify(r.eintraege.map(({ dossier, ...z }) => z));   // eslint-disable-line no-unused-vars
    expect(s).not.toMatch(/krank|urlaub|GEHEIM|Person|antrag/i);
  });
  it("un autre Antrag (Gespräch) : « Antrag » à la mairie, sans son type", () => {
    const z = filZeile(E({ domaene: "antraege", aktion: "antrag_eingereicht", ref: { typ: "gespraech" } }));
    expect(z).toMatchObject({ gebaeude: "rathaus", aktion: "Antrag" });
  });
});

describe("fil · ce qui ne sort jamais", () => {
  it("grund, details, vorher, nachher, montants, texte de message : jamais dans la sortie", () => {
    const roh = [E({ domaene: "chat", aktion: "nachricht_gesendet", ref: { text: GEHEIM, an: "Person Vier" }, details: { text: GEHEIM } }),
      E({ domaene: "kraftstoff", aktion: "beleg_erfasst", ref: { betrag: 123.45, baustelle: "Süd" }, vorher: { betrag: 1 }, nachher: { betrag: 2 }, grund: GEHEIM })];
    const s = JSON.stringify(lesenFil({ verlauf: roh }, { profil: "chefin" }));
    expect(s).not.toContain(GEHEIM);
    expect(s).not.toContain("123.45");
    expect(s).not.toContain("Person Vier");
    expect(s).toContain("Süd");   // un chantier est un objet, pas une personne
  });
  it("les noms suivent namenRegel : tout profil du bureau voit le nom, y compris hors Leitung", () => {
    const roh = () => [E({ id: "x1", akteur: "Person Eins" })];
    for (const p of BUERO) expect(lesenFil({ verlauf: roh() }, { profil: p }).eintraege[0].akteur, p).toBe("Person Eins");
    for (const p of ["einsatzleiter", "teamleiter", "lohn", "qm", "fuhrpark"]) expect(LEITUNG).not.toContain(p);   // le cas non-Leitung est bien couvert
  });
  it("un compte Mitarbeiter : « Du » pour ses propres entrées, aucun autre nom", () => {
    const roh = () => [E({ id: "m1", akteur: "Person Eins" }), E({ id: "m2", akteur: "Person Zwei" })];
    const r = lesenFil({ verlauf: roh() }, { profil: "mitarbeiter", selbst: "Person Eins" });
    expect(Object.fromEntries(r.eintraege.map((z) => [z.id, z.akteur]))).toEqual({ m1: "Du", m2: "" });
    expect(JSON.stringify(r)).not.toMatch(/Person (Eins|Zwei)/);
    expect(lesenFil({ verlauf: roh() }, { profil: "mitarbeiter" }).eintraege.map((z) => z.akteur)).toEqual(["", ""]);   // sans `selbst` : rien
  });
  it("un profil hors bureau et hors Mitarbeiter : aucun nom ; la rôle reste", () => {
    for (const p of ["inconnu", null, ""]) {
      const z = lesenFil({ verlauf: [E({ id: "y1", akteur: "Person Eins" })] }, { profil: p }).eintraege[0];
      expect(z.akteur, String(p)).toBe("");
      expect(z.rolle).toBe("einsatzleiter");
    }
  });
  it("une seule règle des noms : fil.js passe par namenRegel, sans liste de profils à lui", () => {
    const src = fs.readFileSync(path.join(HIER, "../fil.js"), "utf8");
    expect(src).toMatch(/import \{ namenRegel \} from "\.\/innen\/_innen\.js"/);
    expect(src).not.toMatch(/PLANSPIEL_LEITUNG|BUERO|"chefin"|"master"/);
  });
  it("les motifs interdits de la ville (verboten-1215.json) n'apparaissent pas, même placés dans grund / details", () => {
    expect(VERBOTEN.length).toBeGreaterThan(10);
    const roh = VERBOTEN.slice(0, 40).map((v, i) => E({ id: `v${i}`, domaene: "antraege", aktion: "antrag_eingereicht", ref: { typ: "krank" }, grund: v.id, details: { text: v.id } }));
    const s = JSON.stringify(lesenFil({ verlauf: roh }, { profil: "chefin" }).eintraege.map(({ id, dossier, ...z }) => z));   // eslint-disable-line no-unused-vars
    for (const v of VERBOTEN) expect(new RegExp(v.muster, "i").test(s), v.id).toBe(false);
  });
});

describe("fil · sans doublon (R35, R22)", () => {
  it("même id deux fois, et ids déjà montrés : une seule ligne", () => {
    const a = E({ id: "d1" });
    const r = lesenFil({ verlauf: [a, { ...a }, E({ id: "d2" })], gesehen: ["d2"] }, { profil: "chefin" });
    expect(r.eintraege.map((z) => z.id)).toEqual(["d1"]);
  });
  it("relecture avec marge de 2 min après une reconnexion : rien n'est montré deux fois", () => {
    const erste = lesenFil({ verlauf: [E({ id: "r1", ts: "2027-01-15T10:00:00Z" }), E({ id: "r2", ts: "2027-01-15T10:01:00Z" })] }, { profil: "chefin" });
    const zweite = lesenFil({ verlauf: [E({ id: "r2", ts: "2027-01-15T10:01:00Z" }), E({ id: "r3", ts: "2027-01-15T10:02:30Z" })],
      gesehen: erste.eintraege.map((z) => z.id) }, { profil: "chefin" });
    expect(zweite.eintraege.map((z) => z.id)).toEqual(["r3"]);
  });
  it("R22 : un incident = une ligne par dossier, avec son compte ; la plus récente garde la place", () => {
    const roh = [E({ id: "k1", domaene: "ketten", aktion: "eskalation", ts: "2027-01-15T10:00:00Z", ref: { ketteId: "K-7" } }),
      E({ id: "k2", domaene: "ketten", aktion: "eskalation", ts: "2027-01-15T10:05:00Z", ref: { ketteId: "K-7" } }),
      E({ id: "k3", domaene: "ketten", aktion: "eskalation", ts: "2027-01-15T10:03:00Z", ref: { ketteId: "K-8" } })];
    const r = lesenFil({ verlauf: roh }, { profil: "chefin" });
    expect(r.eintraege.map((z) => [z.id, z.anzahl])).toEqual([["k2", 2], ["k3", 1]]);
    expect(r.gebaeude).toEqual({ zuege: 2 });
  });
  it("ordre : le plus récent d'abord, quel que soit l'ordre d'arrivée", () => {
    const r = lesenFil({ verlauf: [E({ id: "o1", ts: "2027-01-15T08:00:00Z" }), E({ id: "o2", ts: "2027-01-15T09:00:00Z" })] }, { profil: "chefin" });
    expect(r.eintraege.map((z) => z.id)).toEqual(["o2", "o1"]);
  });
});

describe("fil · l'heure de Berlin (UTC et Europe/Berlin donnent le même résultat)", () => {
  it("23:30 UTC le 27.03.2027 tombe le 28.03. à Berlin", () => {
    expect(berlinZeit("2027-03-27T23:30:00Z")).toEqual({ datum: "2027-03-28", zeit: "00:30" });
  });
  it("nuit du passage à l'heure d'été (28.03.2027, 02:00 → 03:00)", () => {
    expect(berlinZeit("2027-03-28T00:59:00Z")).toEqual({ datum: "2027-03-28", zeit: "01:59" });
    expect(berlinZeit("2027-03-28T01:00:00Z")).toEqual({ datum: "2027-03-28", zeit: "03:00" });
  });
  it("vacation de nuit 22:00 → 06:00 : deux jours de Berlin", () => {
    const r = lesenFil({ verlauf: [E({ id: "n1", ts: "2027-01-15T21:00:00Z" }), E({ id: "n2", ts: "2027-01-16T05:00:00Z" })] }, { profil: "chefin" });
    expect(r.eintraege.map((z) => [z.datumBerlin, z.zeitBerlin])).toEqual([["2027-01-16", "06:00"], ["2027-01-15", "22:00"]]);
  });
  it("heure illisible : ligne écartée, jamais inventée", () => {
    expect(lesenFil({ verlauf: [E({ id: "b1", ts: "pas une date" })] }, { profil: "chefin" }).anzahl).toBe(0);
  });
});

// repris de C1 (audit 1218), demandé par V2 à la fusion : la marge de relecture et la garde H4 sur fil.js
describe("fil · marge de relecture (C1)", () => {
  it("vonFuer : dernier regard moins 2 min ; sans regard ou illisible → null (l'hôte lit le jour)", () => {
    expect(MARGE_MINUTEN).toBe(2);
    expect(vonFuer("2026-12-18T07:00:00Z")).toBe("2026-12-18T06:58:00.000Z");
    expect(vonFuer("2027-03-28T01:01:00Z")).toBe("2027-03-28T00:59:00.000Z");   // à cheval sur le passage à l'heure d'été : en UTC, sans trou
    expect(vonFuer(null)).toBeNull();
    expect(vonFuer("x")).toBeNull();
  });
});
describe("fil · garde H4", () => {
  it("lecteur pur, sans paie ni écran (regelLeserDirekt, regelPaie, regelUi)", () => {
    const d = "src/modules/planspiel1215/lesen/fil.js", src = fs.readFileSync(d, "utf8");
    expect(regelLeserDirekt(d, src)).toEqual([]);
    expect(regelPaie(d, src)).toEqual([]);
    expect(regelUi(d, src)).toEqual([]);
  });
});

describe("fil · « nachgereicht » (rattrapé hors ligne)", () => {
  it("une entrée nouvelle datée d'avant le dernier regard garde son heure d'origine et le dit", () => {
    const r = lesenFil({ seit: "2027-01-15T10:00:00Z", verlauf: [E({ id: "h1", ts: "2027-01-15T09:30:00Z" }), E({ id: "h2", ts: "2027-01-15T10:10:00Z" })] }, { profil: "chefin" });
    expect(r.eintraege.map((z) => [z.id, z.nachgereicht, z.zeitBerlin])).toEqual([["h2", false, "11:10"], ["h1", true, "10:30"]]);
  });
  it("sans dernier regard connu : rien n'est dit « nachgereicht »", () => {
    expect(lesenFil({ verlauf: [E({ id: "h3" })] }, { profil: "chefin" }).eintraege[0].nachgereicht).toBe(false);
  });
});

// FIL 1219 (captures de PLANSPIEL) : rôle en libellé, action avec les mots de l'écran Verlauf de l'app
import { rolleText, aktionWort, AKTION_ZUSATZ } from "../fil.js";
import { AKTION_LABEL } from "../../../verlauf/aktionen.js";
describe("fil · mots de l'écran (rôle, action)", () => {
  it("le rôle : DROLE_LABEL (chefin → Geschäftsführung) ; inconnu tel quel ; l'identifiant reste dans rolle", () => {
    expect(rolleText("chefin")).toBe("Geschäftsführung");
    expect(rolleText("einsatzleiter")).toBe("Einsatzleitung");
    expect(rolleText("fuhrpark")).toBe("Fuhrpark");
    expect(rolleText("dispo")).toBe("dispo");
    expect(rolleText(null)).toBe("");
    const z = filZeile(E({ rolle: "chefin" }));
    expect(z.rolle).toBe("chefin");
    expect(z.rolleText).toBe("Geschäftsführung");
  });
  it("l'action : le mot de la table de l'app, avec umlaut ; inconnue telle quelle (« _ » → espace)", () => {
    expect(aktionWort("bestaetigt")).toBe("Bestätigt");
    expect(aktionWort("geaendert")).toBe("Geändert");
    expect(aktionWort("uebergeben")).toBe("Übergeben");
    expect(aktionWort("stufe_geaendert")).toBe("Stufe geändert");
    expect(aktionWort("stufe geaendert")).toBe("Stufe geändert");
    expect(aktionWort("ganz_neu_xyz")).toBe("ganz neu xyz");
    expect(aktionWort("")).toBe("");
    for (const k of Object.keys(AKTION_ZUSATZ)) expect(Object.prototype.hasOwnProperty.call(AKTION_LABEL, k)).toBe(false);   // le complément ne double pas l'app
    const z = filZeile(E({ aktion: "bestaetigt" }));
    expect(z.aktion).toBe("bestaetigt");
    expect(z.aktionText).toBe("Bestätigt");
  });
  it("une absence ou un Antrag gardent leur mot protégé (jamais le type)", () => {
    const a = filZeile(E({ domaene: "abwesenheit", aktion: "krank_gemeldet", ref: { typ: "krank" } }));
    expect(a.aktionText).toBe("abwesend");
    const b = filZeile(E({ domaene: "antraege", aktion: "tausch_beantragt", ref: { typ: "tausch" } }));
    expect(b.aktionText).toBe("Antrag");
  });
});
