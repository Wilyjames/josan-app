import { describe, it, expect } from "vitest";
import { optionenAus, annahmenSauber } from "../optionen.js";
import { bescheidAktion, bescheidVon, dossierId, ueberfluessig, merkenAus, neuesSeit } from "../bescheide.js";
import { bestandAnlegen } from "../bestand.js";
import { todoFehler } from "../../../../../koordination/logic.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { JETZT, GELESEN, stand, dienst, posten } from "./_welt.js";

const offen = posten({ bestaetigt: false }), A = annahmenSauber();
const opt = (d = {}, x = {}) => optionenAus(stand({ dienste: [dienst({ posten: [offen], ...d })], ...x }));
const Z = (d) => opt(d).zeilen[0];

describe("ville-fristen · règles de notification (12.3)", () => {
  it("un Bescheid dit quoi, à qui, avant quand ; l'app l'accepte tel quel", () => {
    const a = bescheidAktion(Z()); expect(a.werte).toMatchObject({ besitzerRolle: "einsatzleiter", titel: "Zusagen für Musterstadt Gbf am 22.12.2026 · entscheiden bis 22.12.2026, 21:30 Uhr", prioritaet: "wichtig" });
    expect(Date.parse(a.werte.deadline) / 60000).toBe(berlinMinuten("2026-12-22", "21:30")); expect(todoFehler({ ...a.werte, quelle: "zugewiesen", zugewiesenVon: "Dora Leitung", status: "offen" })).toBeFalsy();
  });
  it("quatre états distincts : lire n'est pas prendre en charge", () => {
    const z = Z(), k = `${dossierId(z)}|einsatzleiter`, f = (m) => bescheidVon(z, { marken: { [k]: m } }).zustand;
    expect([f({}), f({ gelesen: true }), f({ uebernommen: true }), f({ ausgefuehrt: true }), f({ ergebnisGeprueft: true })]).toEqual(["neu", "gelesen", "uebernommen", "ausgefuehrt", "ergebnis_geprueft"]); expect(bescheidVon(z).zustand).toBe(null);
  });
  it("réponse sur une version dépassée : montrée, la demande actuelle reste ouverte", () => {
    const alt = Z(), neu = Z({ von: "20:00" }), b = bescheidVon(neu, { marken: { [`${dossierId(alt)}|einsatzleiter`]: { uebernommen: true } }, todos: [{ id: "t", titel: bescheidAktion(alt).werte.titel, status: "in_arbeit", besitzerRolle: "einsatzleiter" }] });
    expect(b).toMatchObject({ zustand: "neu", aufgabe: null, hinweis: expect.stringContaining("alten Stand") }); expect(b.alte.map((t) => t.id)).toEqual(["t"]);
  });
  it("tâche dite erledigt alors que la solution manque : dit, pas fermé", () => {
    const z = Z(), b = bescheidVon(z, { todos: [{ id: "t", titel: bescheidAktion(z).werte.titel, status: "erledigt", besitzerRolle: "einsatzleiter" }] });
    expect(b.zustand).toBe("ausgefuehrt"); expect(b.hinweis).toContain("bleibt offen");
  });
  it("affaire réglée : son Bescheid est inutile ; une source non lue ne retire rien ; les autres Aufgaben ne sont pas touchées", () => {
    const t = [{ id: "t", titel: bescheidAktion(Z()).werte.titel, status: "offen" }, { id: "x", titel: "Reifen prüfen", status: "offen" }, { id: "y", titel: bescheidAktion(Z()).werte.titel, status: "erledigt" }], leer = optionenAus(stand());
    expect(ueberfluessig(leer, t).map((x) => x.id)).toEqual(["t"]); expect(ueberfluessig(opt(), t)).toEqual([]); expect(ueberfluessig(optionenAus(stand({ gelesen: { ...GELESEN, fahrten: false } })), t)).toEqual([]); expect(ueberfluessig(leer, null)).toEqual([]);
  });
  it("important = dit à part ; informatif = regroupé ; libellé = rien", () => {
    const g = { gelesen: GELESEN, annahmen: A, jetzt: JETZT }, m = merkenAus(opt(), A); expect(JSON.stringify(m)).not.toContain("Falk");
    expect(neuesSeit(opt(), m, g)).toEqual({ einzeln: [], neu: 0, weg: 0 }); expect(neuesSeit(opt({ baustelle: "Musterstadt Güterbahnhof" }), m, g).einzeln).toEqual([]);
    expect(neuesSeit(opt({ von: "20:00" }), m, g).einzeln[0]).toMatchObject({ was: "Grenze jetzt heute, 19:30 Uhr, vorher heute, 21:30 Uhr", wer: "einsatzleiter" });
    const mehr = optionenAus(stand({ dienste: [dienst({ posten: [offen] }), dienst({ id: "b", posten: [offen] }), dienst({ id: "c", iso: "2026-12-28", posten: [offen] }), dienst({ id: "d", iso: "2026-12-29", posten: [offen] })] }));
    expect(neuesSeit(mehr, m, g)).toMatchObject({ einzeln: [{ was: "neu" }], neu: 2 }); expect(neuesSeit(optionenAus(stand()), m, g)).toEqual({ einzeln: [], neu: 0, weg: 1 });
    expect(neuesSeit(optionenAus(stand()), m, { ...g, gelesen: { ...GELESEN, plan: false } }).weg).toBe(0); expect(neuesSeit(opt(), null, g)).toBe(null); expect(neuesSeit(opt(), m, { ...g, annahmen: annahmenSauber({ reserveMin: 10 }) })).toBe(null);
  });
  it("l'état commun : premier regard sans annonce, puis l'écart, puis « Gesehen »", async () => {
    const S = new Map(), speicher = { getItem: (k) => S.get(k) ?? null, setItem: (k, v) => { S.set(k, v); } }; let von = "22:00";
    const b = bestandAnlegen({ _profil: "chefin" }, { register: async () => ({ um: JETZT }), uhr: () => JETZT, speicher, bauen: () => stand({ dienste: [dienst({ von, posten: [offen] })] }) });
    await b.lesen(); expect(b.jetzt().neues).toBe(null); von = "20:00"; await b.lesen(); expect(b.jetzt().neues.einzeln).toHaveLength(1); b.gesehen(); expect(b.jetzt().neues.einzeln).toHaveLength(0);
  });
});
