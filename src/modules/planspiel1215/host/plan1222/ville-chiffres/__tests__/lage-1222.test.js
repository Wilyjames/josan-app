// PLANSPIEL 1222 · ville-chiffres — audit AU-2.2, AU-3.2, AU-3.3, AU-5.6, AU-5.7. Données INVENTÉES.
import { describe, it, expect } from "vitest";
import { probeStand } from "../../stunde/_probe.js";
import { minuten } from "../../stunde/_vertrag.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { distinkt } from "../distinkt.js";
import { modellBauen } from "../modell.js";
import { vierZahlen, naechsterSchritt, schrittSatz } from "../lage.js";
import { ueberblickBlock, bedingungBlock, gliedBlock } from "../ansicht.js";

const T = (iso, u) => berlinMinuten(iso, u), VOR = T("2026-12-23", "05:00"), auf = new Set();
const frei = Object.fromEntries(["person_regel", "einweisung", "fahrzeug", "fahrt", "unterkunft", "material", "kraftstoff", "system"].map((k) => [k, "frei"]));
const s = (id, x = {}) => ({ id, datum: "2026-12-23", baustelle: "Musterbaustelle 1", projekt: "p1", stunden: 7.5, gezaehlt: false, faellig: false, besetzt: true, funktion: "Sipo", zeit: { von: "06:00", bis: "14:00" }, verlorenAn: null,
  stufen: { 1: "ja", 2: "ja", 3: "ja", 4: null, 5: null, 6: null, 7: null }, ...x, bedingungen: { ...frei, ...(x.bedingungen || {}) } });
const M = (l, jetzt = VOR) => { const st = probeStand(); st.schichten = l; return modellBauen({ stand: st, jetzt }); };

describe("AU-5.7 : 7,5 h, une absence, une voiture, un lit", () => {
  const drei = { fahrzeug: "blockiert", unterkunft: "blockiert" }, ABW = { besetzt: false, stufen: { 1: "ja", 2: "nein" } };
  it("7,5 h une seule fois, trois dépendances ; la voiture seule ne ferme rien, les trois ensemble rendent 7,5 h", () => {
    const d = M([s("a", { ...ABW, bedingungen: drei })]).vorUns;
    expect(d.minuten).toBe(450); expect(d.ursachen.map((u) => u.key).sort()).toEqual(["fahrzeug", "unbesetzt", "unterkunft"]);
    expect(d.ursachen.map((u) => u.gewinn)).toEqual([0, 0, 0]); expect(d.alleGewinn).toBe(450); expect(d.schichten[0].ursachen).toHaveLength(3);
  });
  it("la voiture libérée : encore 7,5 h et deux dépendances ; puis le lit : une ; puis le remplaçant : zéro", () => {
    const weg = (b, x = ABW) => { const d = M([s("a", { ...x, bedingungen: b })]).vorUns; return [d.minuten, d.ursachen.length]; };
    expect(weg({ unterkunft: "blockiert" })).toEqual([450, 2]); expect(weg({})).toEqual([450, 1]); expect(weg({}, {})).toEqual([0, 0]);
  });
  it("la ville le dit : chez le Fuhrpark 7,5 Std., 0 Std. en retour s'il est seul", () => {
    const h = bedingungBlock(M([s("a", { ...ABW, bedingungen: drei })]), "fahrzeug"); expect(h).toContain("7,5 Std."); expect(h).toContain("0 Std., es fehlt noch etwas anderes");
  });
});

describe("AU-5.6 : quatre comptes", () => {
  const l = [s("a", { besetzt: false }), s("b", { besetzt: false }), s("c", { besetzt: false, datum: "2026-12-24", stunden: 6 }), s("d"), s("e"), s("f"), s("g", { datum: "2026-12-24" }), s("h", { datum: "2026-12-24" })];
  const wer = { d: "x1", e: "x2", f: "x3", g: "x1", h: "x4" };
  it("trois postes ouverts, deux groupes, quatre personnes, 21 heures : les quatre diffèrent", () => {
    expect(vierZahlen(l, (x) => wer[x.id])).toEqual({ posten: 3, gruppen: 2, personen: 4, ohnePerson: 0, minuten: 1260 });
  });
  it("autre fonction ou autre heure : un autre groupe ; personne illisible : un minimum, jamais un compte sûr", () => {
    expect(vierZahlen([l[0], { ...l[1], funktion: "BüP" }]).gruppen).toBe(2); expect(vierZahlen(l, () => null)).toMatchObject({ personen: 0, ohnePerson: 5 });
  });
  it("visible dans « Überblick », chaque compte avec son nom", () => {
    const h = ueberblickBlock(M(l), auf); for (const t of ["Offene Posten</dt><dd>3", "Funktion)</dt><dd>2", "mindestens 0", "21 Std."]) expect(h).toContain(t);
  });
});

describe("AU-2.2 : la cause, le délai, le prochain geste", () => {
  const war = (st, x = {}) => s("a", { gezaehlt: true, faellig: true, stufen: { 1: "ja", 2: "ja", ...st }, ...x }), nach = T("2026-12-23", "15:00");
  it("une confirmation en retard n'est pas une perte ; « non exécuté » constaté en est une", () => {
    const spaet = M([war({ 3: "nein" })], nach), x = spaet.schritt(spaet.stand.schichten[0]);
    expect(x).toMatchObject({ grund: "Bestätigung fehlt", stand: "ueberfaellig", verlust: false, frist: T("2026-12-23", "06:00") });
    expect(schrittSatz(x)).toContain("überfällig seit 23.12.2026, 06:00 Uhr. Nächster Schritt: Antwort einholen oder Schicht bestätigen"); expect(schrittSatz(x)).toContain("kein Verlust");
    expect(gliedBlock(spaet, 3, auf)).toContain("kein Verlust");
    const weg = M([war({ 3: "ja", 4: "nein" })], nach); expect(weg.schritt(weg.stand.schichten[0])).toMatchObject({ stand: "verloren", verlust: true });
  });
  it("toucher « 7,5 » : la Schicht qui manque déjà et celles qui courent encore ne se mélangent pas", () => {
    const x = { stufen: { 1: "ja", 2: "ja", 3: "nein" } }, h = gliedBlock(M([war({ 3: "nein" }), s("b", { ...x, zeit: { von: "08:00", bis: "16:00" } }), s("c", { ...x, zeit: { von: "09:00", bis: "17:00" } })], nach), 3, auf);
    expect(h).toContain("3 Schichten · 7,5 Std. davon fehlen schon in der Zahl oben, 15 Std. gehören zu Schichten, die noch laufen"); expect(h.match(/Fehlt oben\./g)).toHaveLength(1); expect(h.match(/Läuft noch\./g)).toHaveLength(2);
    expect(gliedBlock(M([war({ 3: "nein" })], nach), 3, auf)).not.toMatch(/Fehlt oben|laufen/);
  });
  it("chaque étape a son geste ; une étape plus loin déjà là ne redemande pas la précédente", () => {
    const g = (x, t = nach, o) => naechsterSchritt(x, M([x], t), o);
    expect(g(war({ 3: "ja", 4: "offen" }))).toMatchObject({ schritt: "Durchführung feststellen", stand: "wartet" });
    expect(g(war({ 3: "nein", 4: "ja", 5: "offen" })).schritt).toBe("Leistungsnachweis holen");
    expect(g(war({ 3: "ja", 4: "ja", 5: "offen" }), nach, { lnStand: "abgelehnt" })).toMatchObject({ stand: "korrektur", schritt: "Leistungsnachweis korrigieren" });
    expect(g(war({ 3: "ja", 4: "ja", 5: "ja" })).stand).toBe("erledigt");
    expect(g(s("z"), VOR).grund).toBe("Alles bereit"); expect(g(s("z", { besetzt: false }), VOR)).toMatchObject({ schritt: "Person einplanen", stand: "wartet" });
    expect(g(war({ 2: "nein" }, { besetzt: false })).schritt).toContain("schon begonnen"); expect(g(s("z", { datum: "" }))).toBeNull();
  });
});

describe("AU-3.2, AU-3.3 : ce que la tête de PLAN-PROFILE prend ici", () => {
  it("le futur menacé ne se mélange jamais à l'écart déjà dû", () => {
    const st = probeStand(), alt = minuten(st.summe.verlust); st.schichten.push(s("z", { besetzt: false })); const m = modellBauen({ stand: st, jetzt: VOR });
    expect(minuten(m.stand.summe.verlust)).toBe(alt); expect(m.vorUns.minuten).toBe(450); expect(m.vorUns.schichten.map((x) => x.s.id)).toEqual(["z"]);
  });
  it("changer une donnée change la cause qui libère le plus", () => {
    const l = (b1, b2) => distinkt([s("a", { bedingungen: { [b1]: "blockiert" } }), s("b", { datum: "2026-12-24", bedingungen: { [b1]: "blockiert" } }), s("c", { datum: "2026-12-25", bedingungen: { [b2]: "blockiert" } })]).ursachen.sort((a, b) => b.gewinn - a.gewinn)[0];
    expect(l("fahrzeug", "unterkunft")).toMatchObject({ key: "fahrzeug", gewinn: 900 }); expect(l("unterkunft", "fahrzeug").key).toBe("unterkunft");
  });
});
