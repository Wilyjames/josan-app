// PLANSPIEL 1222 · ville-chiffres — données INVENTÉES (stunde/_probe.js, cas du concept V2 6.5 et 6.7). Aucune base, aucun réseau.
import { describe, it, expect } from "vitest";
import { probeStand } from "../../stunde/_probe.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { distinkt, bedrohtVorUns, leitstandAbgleich } from "../distinkt.js";
import { schichtFrist, wasZuerst } from "../frist.js";
import { quellenBewerten, gliedVertrauen } from "../quellen.js";
import { modellBauen, engagementMitFristen } from "../modell.js";
import { ueberblickBlock, gliedBlock, bedingungBlock, distinktSatz } from "../ansicht.js";
import { montieren } from "../teil.js";
import { std } from "../zeit.js";

const T = (iso, u) => berlinMinuten(iso, u);
const frei = Object.fromEntries(["person_regel", "einweisung", "fahrzeug", "fahrt", "unterkunft", "material", "kraftstoff", "system"].map((k) => [k, "frei"]));
const s = (id, x = {}) => ({ id, datum: "2026-12-23", baustelle: "Musterbaustelle 1", projekt: "p1", stunden: 8, gezaehlt: false, faellig: false, besetzt: true, funktion: "Sipo", zeit: { von: "06:00", bis: "14:30" },
  stufen: { 1: "ja", 2: "ja", 3: "ja", 4: null, 5: null, 6: null, 7: null }, ...x, bedingungen: { ...frei, ...(x.bedingungen || {}) } });
const LAGER = { unterkunft: "blockiert", material: "blockiert" };

describe("heures distinctes (6.7)", () => {
  it("deux causes sur la même Schicht : 8 h, chacune des deux garde ses 8 h, 0 h par une seule mesure, 8 h par les deux", () => {
    const d = distinkt([s("a", { bedingungen: LAGER })]);
    expect([d.minuten, d.einzelnMinuten, d.doppeltMinuten, d.alleGewinn]).toEqual([480, 960, 480, 480]);
    expect(d.ursachen.map((u) => [u.key, u.minuten, u.gewinn])).toEqual([["material", 480, 0], ["unterkunft", 480, 0]]);
    expect(distinktSatz(d)).toBe("8 Std. bedroht · 2 Ursachen · 0 Std. zurück durch eine einzelne Maßnahme · 8 Std., wenn beide behoben sind");
  });
  it("la phrase dit les heures des équipes à côté des heures directes : un gain n'y dépasse jamais ce qui est annoncé", () => {
    expect(distinktSatz(distinkt([s("a", { bedingungen: { material: "blockiert" } }), s("b")]))).toBe("8 Std. bedroht, mit den ganzen Teams 16 Std. · 1 Ursache · 16 Std., wenn sie behoben ist");
  });
  it("deux personnes aux mêmes heures restent deux contributions ; l'équipe est indivisible", () => {
    const d = distinkt([s("a", { bedingungen: { unterkunft: "blockiert" } }), s("b")]);
    expect([d.minuten, d.teamMinuten, d.alleGewinn]).toEqual([480, 960, 960]);
    expect(distinkt([s("a", { bedingungen: { unterkunft: "blockiert" } }), s("b", { bedingungen: { unterkunft: "blockiert" } })]).minuten).toBe(960);
  });
  it("les deux services voient les mêmes identifiants ; poste vide et réponse absente sont des causes", () => {
    const d = distinkt([s("a", { bedingungen: LAGER }), s("b", { besetzt: false }), s("c", { stufen: { 1: "ja", 2: "ja", 3: "nein" } })]);
    expect(d.ursachen.find((u) => u.key === "material").schichten).toEqual(d.ursachen.find((u) => u.key === "unterkunft").schichten);
    expect(d.ursachen.map((u) => u.key).sort()).toEqual(["material", "unbesetzt", "unbestaetigt", "unterkunft"]);
  });
  it("une Schicht déjà commencée n'est plus « devant nous » ; condition pas lue : nommée", () => {
    const st = probeStand(); st.schichten = [s("a", { bedingungen: LAGER })];
    expect(bedrohtVorUns(st, T("2026-12-23", "05:59")).minuten).toBe(480);
    const nach = bedrohtVorUns(st, T("2026-12-23", "06:00")); expect(nach.minuten).toBe(0); expect(nach.nichtGelesen).toContain("System");
  });
  it("rapprochement avec le Leitstand : somme des conditions = une fois + doublons + reste", () => {
    const a = leitstandAbgleich(probeStand()); expect(a.leitstand - a.doppelt - a.rest).toBe(a.einmal); expect(a.rest).toBe(0);
  });
  it("la nuit du changement d'heure : les heures comptées restent celles de l'état commun", () => {
    expect(distinkt([s("n", { datum: "2026-10-24", zeit: { von: "22:00", bis: "06:00" }, stunden: 8, bedingungen: { material: "blockiert" } })]).minuten).toBe(480);
  });
});

describe("en attente ≠ en retard (6.5)", () => {
  const vorbei = s("v", { datum: "2026-12-21", gezaehlt: true, stufen: { 1: "ja", 2: "ja", 3: "ja", 4: "ja", 5: "offen" } });
  it("LN : en attente jusqu'à 72 h après la fin, en retard ensuite", () => {
    expect(schichtFrist(vorbei, 5, T("2026-12-24", "14:29")).stand).toBe("wartet");
    expect(schichtFrist(vorbei, 5, T("2026-12-24", "14:31"))).toMatchObject({ stand: "ueberfaellig", faelligAm: T("2026-12-24", "14:30") });
  });
  it("LN refusé : correction, même avant l'échéance ; source pas lue : à vérifier, jamais rouge", () => {
    expect(schichtFrist(vorbei, 5, T("2026-12-22", "08:00"), { lnStand: "abgelehnt" }).stand).toBe("korrektur");
    expect(schichtFrist(vorbei, 5, T("2026-12-28", "08:00"), { beobachtbar: false }).stand).toBe("zu_pruefen");
  });
  it("une Schicht perdue plus tôt n'est pas aussi en retard plus loin", () => {
    expect(schichtFrist(s("x", { stufen: { 1: "ja", 2: "ja", 3: "nein" } }), 4, T("2026-12-30", "08:00"))).toBe(null);
  });
  it("une urgence dans l'heure passe devant un plus grand écart, et la règle est écrite", () => {
    const st = probeStand(); st.schichten = [s("a", { bedingungen: LAGER })]; const j = T("2026-12-23", "05:20");
    const z = wasZuerst(st, bedrohtVorUns(st, j), j); expect(z[0]).toMatchObject({ id: "a", regel: "wird in 40 Min. unumkehrbar" });
    const frueh = T("2026-12-22", "05:20"); expect(wasZuerst(st, bedrohtVorUns(st, frueh), frueh)[0]).toMatchObject({ art: "glied", regel: "größte Abweichung zum Ziel" });
  });
  it("les gares d'hier prennent les mêmes échéances ; leur valeur ne change pas", () => {
    const st = probeStand(); st.schichten = [vorbei]; const g5 = { nr: 5, wert: 40, anteil: 80, ueberfaellig: 8, offen: 0, farbe: "rot", wer: "LN-Büro", satz: "Nachgewiesen: 40 Std. · 8 Std. überfällig." };
    const bei = (j) => engagementMitFristen({ glieder: [g5] }, modellBauen({ stand: st, jetzt: j }), { std, datumVon: () => "24.12.2026" }).glieder[0];
    expect(bei(T("2026-12-22", "08:00"))).toMatchObject({ wert: 40, farbe: "gelb", ueberfaellig: 0, offen: 8, frist: "24.12.2026" });
    expect(bei(T("2026-12-25", "08:00"))).toMatchObject({ wert: 40, farbe: "rot", ueberfaellig: 8 });
  });
});

describe("un seul chiffre par gare", () => {
  it("« Wahrheit der Zahlen » et le bloc disent les mêmes heures en retard, aujourd'hui compris", () => {
    const st = probeStand(), nein = { 1: "ja", 2: "ja", 3: "nein" }; st.schichten = [s("g", { datum: "2026-12-21", gezaehlt: true, stufen: nein }), s("h", { datum: "2026-12-22", stufen: nein })];
    const M = modellBauen({ stand: st, jetzt: T("2026-12-22", "11:00") }), e = engagementMitFristen({ glieder: [{ nr: 3, wert: 75, anteil: 90.9, wer: "Einsatzleitung", satz: "Bestätigt: 75 Std. · gemessen." }] }, M, { std, datumVon: () => "" }).glieder[0];
    expect(e.ueberfaellig * 60).toBe(M.fristen[1].ueberfaellig.minuten); expect(e.satz).toBe("Bestätigt: 75 Std. · 90,9 % des Bahnhofs davor · 16 Std. überfällig · zuständig: Einsatzleitung.");
    expect(gliedBlock(M, 3, new Set())).toContain("16 Std.");
  });
});

describe("la source (13.3)", () => {
  const j = T("2026-12-22", "06:50"), daten = { weeks: [], wahr: { durch: {} }, lnState: {} }, st = probeStand();
  const q = (o = {}, jetzt = j) => Object.fromEntries(quellenBewerten({ stand: st, daten, ...o }, jetzt).map((x) => [x.name, x]));
  it("six états, jamais un vert sur une source absente", () => {
    const a = q(); expect(a["LV-Tracker"].zustand).toBe("nicht gelesen"); expect(a["Durchführung"].zustand).toBe("teilweise"); expect(a.Wochenplan.zustand).toBe("gelesen");
    expect(q({}, j + 120).Wochenplan.zustand).toBe("veraltet");
    expect(q({ widerspruch: [{}] })["Durchführung"].zustand).toBe("widerspruch");
    const zu = q({ quellenListe: [{ quelle: "leitstand", zustand: "kein_recht" }] }).Wochenplan; expect(zu).toMatchObject({ zustand: "nicht erlaubt", um: null, deckung: null });
  });
  it("une copie gardée porte SON heure", () => {
    expect(q({ quellenListe: [{ quelle: "leitstand", zustand: "teilweise", teile: [{ teil: "weeks", zustand: "gehalten", gelesenAm: "2026-12-21T20:00:00.000Z" }] }] }).Wochenplan).toMatchObject({ zustand: "veraltet", um: T("2026-12-21", "21:00") });
  });
  it("contradiction : la conclusion de la gare est suspendue ; estimation : dite", () => {
    expect(gliedVertrauen(st, 4, quellenBewerten({ stand: st, daten, widerspruch: [{}] }, j), j).schluss.folge).toBe("ausgesetzt");
    expect(gliedVertrauen(st, 5, quellenBewerten({ stand: st, daten }, j), j).art).toBe("geschaetzt");
  });
});

describe("dans la ville", () => {
  const M = modellBauen({ stand: probeStand(), daten: { weeks: [] }, jetzt: T("2026-12-22", "06:50") });
  it("chaque bloc se construit ; texte échappé ; ni undefined, ni NaN, ni mot de code", () => {
    M.stand.schichten[0].baustelle = "<b>x</b>";
    const alles = [ueberblickBlock(M, new Set()), ...[1, 2, 3, 4, 5, 6, 7].map((n) => gliedBlock(M, n, new Set())), ...M.stand.bedingungen.map((b) => bedingungBlock(M, b.key))].join("");
    expect(alles).not.toMatch(/undefined|NaN|null|\[object|<b>x|ueberfaellig(?!")|zu_pruefen(?!")/); expect(alles).toContain("Zahlen, denen du trauen kannst");
  });
  it("rien de lu : rien n'est ajouté ; clé AUS : rien n'est chargé", async () => { expect(modellBauen({ stand: null, jetzt: 0 })).toBe(null); expect(await montieren({})).toBe(false); });
});

describe("« aus den Schichten gezählt » : en route n'est pas prouvé", () => {
  it("LN lu, aucun là : 0 Std. qui attendent, jamais 75 Std. « nachgewiesen » ; LN pas lu : la valeur d'hier reste", () => {
    const st = probeStand(), x = s("a", { datum: "2026-12-21", gezaehlt: true, faellig: true, stufen: { 1: "ja", 2: "ja", 3: "ja", 4: "ja", 5: "offen" } }); st.schichten = [x]; st.fenster = { ...st.fenster, vorschau: false };
    const g = { nr: 5, name: "Nachgewiesen", wert: 8, nenner: 8, anteil: 100, art: "gezaehlt", wer: "LN-Büro", satz: "Nachgewiesen: 8 Std. · 100 %." }, an = (lnState) => engagementMitFristen({ glieder: [g] }, modellBauen({ stand: st, daten: { weeks: [], lnState }, jetzt: T("2026-12-22", "11:00") }), { std, datumVon: () => "24.12.2026" }).glieder[0];
    expect(an({})).toMatchObject({ wert: 0, anteil: 0, art: "wartet", offen: 8, ueberfaellig: 0, farbe: "gelb" }); expect(an({}).satz).toContain("Nachgewiesen: 0 Std."); expect(an(null)).toMatchObject({ wert: 8, art: "gezaehlt" });
  });
});
