// ============================================================
//  500 SCÉNARIOS — FAMILLE 11, « Statistik et Baustellen-Controlling »
//  (S251 → S275).
//
//  Contrôles obligatoires, mot pour mot :
//   · aucun coût ne doit DISPARAÎTRE parce qu'il n'est pas attribué ;
//   · aucun coût ne doit être compté DEUX FOIS ;
//   · une Baustelle ne doit pas être VERTE si les données sont trop
//     incomplètes ;
//   · une simulation ne doit JAMAIS modifier les valeurs réelles ;
//   · les économies ESTIMÉES et RÉALISÉES doivent rester séparées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { kostenId, doppelVerdacht, baustellenStatus, prognoseRechnen,
  ursachenAnalyse, simulation, datenQualitaet, wirkungBewerten,
  entscheidungFehler, verwaltungsPauschale, pilotUebersicht,
  ENTSCHEIDUNG_STATUS, WIRTSCHAFT_REGELN_STANDARD,
  wirtschaftsAlarme } from "../modules/statistik/wirtschaft.js";
import { KOSTEN_WIRKUNG, wirkungFuer, kostenInventar, giltInZeitraum,
  offeneVorschlaege, ZUORDNUNG_STATUS } from "../modules/statistik/logic.js";
import { _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const pos = (o) => ({ id: "k1", kategorie: "kraftstoff", quelle: "kraftstoff",
  quelleId: "beleg-1", datum: "2026-08-10", baustelle: "Kaiserslautern Hbf",
  betrag: 62.4, ...o });

// ============================================================
describe("S251 · Baustelle VERTE avec données complètes", () => {
  it("marge au-dessus du seuil : vert, et rien à signaler", () => {
    const s = baustellenStatus({ marge: 18, datenQualitaet: 95 });
    expect(s.stufe).toBe("gruen");
    expect(s.provisorisch).toBe(false);
    expect(s.gruende).toEqual([]);
  });
  it("les seuils sont RÉGLABLES, jamais en dur", () => {
    expect(WIRTSCHAFT_REGELN_STANDARD).toMatchObject({ margeGruen: 12, margeOrange: 5,
      qualitaetMin: 70 });
    expect(baustellenStatus({ marge: 10, regeln: { margeGruen: 8 } }).stufe,
      "avec un objectif à 8 %, 10 % est vert").toBe("gruen");
  });
});

describe("S252 · Baustelle verte mais 20 % de coûts NON AFFECTÉS", () => {
  it("verte + données incomplètes = verte PROVISOIRE, jamais verte tout court", () => {
    const s = baustellenStatus({ marge: 20, datenQualitaet: 55 });
    expect(s.stufe).toBe("gruen");
    expect(s.provisorisch, "c'est le contrôle mot pour mot de la famille").toBe(true);
    expect(s.gruende.join(" ")).toMatch(/Datenqualität 55 %/);
  });
  it("sans marge calculable, le statut est « unvollstaendig » — pas vert", () => {
    const s = baustellenStatus({ marge: null });
    expect(s.stufe).toBe("unvollstaendig");
    expect(s.gruende[0]).toMatch(/keine Marge berechenbar/);
  });
  it("la qualité des données se CHIFFRE, et dit ce qui manque", () => {
    const q = datenQualitaet({ fehlend: [
      { text: "3 Tankbelege fehlen", gewicht: 3 },
      { text: "Unterkunft nicht zugeordnet", gewicht: 2 }] });
    expect(q.prozent).toBe(75);
    expect(q.fehlend).toEqual(["3 Tankbelege fehlen", "Unterkunft nicht zugeordnet"]);
  });
  it("rien ne manque : 100 %", () => {
    expect(datenQualitaet({ fehlend: [] }).prozent).toBe(100);
  });
  it("les coûts NON ATTRIBUÉS remontent — ils ne disparaissent pas", () => {
    const a = wirtschaftsAlarme({ rows: [], nichtZugeordnet: 4 });
    expect(JSON.stringify(a), "4 positions sans chantier doivent se voir")
      .toMatch(/4/);
  });
});

describe("S253 · orange par Lohn · S254 · Kraftstoff · S255 · Unterkunft · S256 · Fuhrpark", () => {
  it("entre les deux seuils : orange, avec le chiffre", () => {
    const s = baustellenStatus({ marge: 8 });
    expect(s.stufe).toBe("orange");
    expect(s.gruende[0]).toMatch(/Marge 8 % unter 12 %/);
  });
  it("l'analyse des causes nomme LA principale, et range les autres", () => {
    const u = ursachenAnalyse({ zeilen: [
      { kostenart: "Lohn", ist: 12000, soll: 9000, strukturell: true },
      { kostenart: "Kraftstoff", ist: 1800, soll: 1500 },
      { kostenart: "Unterkunft", ist: 3000, soll: 2000 },
    ] });
    expect(u[0]).toMatchObject({ bereich: "Lohn", abweichung: 3000, rang: "hauptursache" });
    expect(u[0].art).toBe("strukturell");
    expect(u.map((x) => x.rang).slice(1)).toEqual(["nebenursache", "nebenursache"]);
  });
  it("ce qui est SOUS le plan n'est pas une cause de perte", () => {
    expect(ursachenAnalyse({ zeilen: [{ kostenart: "Lohn", ist: 8000, soll: 9000 }] }))
      .toEqual([]);
  });
  it("sans base de comparaison, on le DIT — on n'invente pas un « über Plan »", () => {
    const u = ursachenAnalyse({ zeilen: [
      { kostenart: "Material", ist: 900, soll: 0, unsicher: true }] });
    expect(u[0].text).toMatch(/ohne Vergleichsbasis/);
    expect(u[0].unsicher).toBe(true);
  });
  it("des Erlöse non sécurisées sont une cause à part entière", () => {
    const u = ursachenAnalyse({ zeilen: [], erloesOffen: 8000,
      erloesGruende: ["2 LN offen"] });
    expect(u[0].bereich).toBe("Erlöse");
    expect(u[0].text).toMatch(/nicht gesichert — 2 LN offen/);
  });
});

describe("S257 · rouge par manque de recette · S258 · rouge par coûts multiples", () => {
  it("sous le seuil bas : rouge", () => {
    expect(baustellenStatus({ marge: 2 }).stufe).toBe("rot");
  });
  it("une Baustelle ENCORE rentable devient rouge si la Prognose perd", () => {
    const s = baustellenStatus({ marge: 15, prognoseMarge: 1 });
    expect(s.stufe, "§H : la Prognose peut dégrader").toBe("rot");
    expect(s.gruende.join(" ")).toMatch(/Verlust absehbar/);
  });
  it("mais la Prognose n'EMBELLIT jamais un rouge", () => {
    const s = baustellenStatus({ marge: 1, prognoseMarge: 40 });
    expect(s.stufe, "une belle prévision ne rembourse pas une perte réelle").toBe("rot");
  });
  it("la Prognose est une PROJECTION assumée, pas un fait", () => {
    const p = prognoseRechnen({ erloesIst: 50000, erloesOffen: 10000, kostenIst: 40000,
      restKosten: 5000, tageGelaufen: 20, tageRest: 10 });
    expect(p.kostenEnde, "40000 + 5000 + (40000/20)×10").toBe(65000);
    // 27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, 2): Prognose symmetrisch — der Erlös läuft im selben Tagesrhythmus weiter wie die Kosten.
    // vorher 60000 (nur 50000 + 10000 offen) ; jetzt + (50000/20)×10 = 85000.
    expect(p.erloesEnde).toBe(85000);
  });
  it("sans temps couru, on ne projette rien — on additionne ce qu'on sait", () => {
    const p = prognoseRechnen({ erloesIst: 100, kostenIst: 80, restKosten: 10 });
    expect(p.kostenEnde).toBe(90);
  });
});

describe("S259 · Fuhrpark sur 3 Baustellen · S260 · Ausbildung · S261 · Unterkunft partagée", () => {
  it("les six façons de répartir un coût sont nommées, la liste est fermée", () => {
    expect(KOSTEN_WIRKUNG).toEqual(["pauschal_tage", "pauschal_umsatz", "pauschal_schichten",
      "pauschal_gleich", "direkt", "aufteilen", "nicht_umlegen"]);
  });
  it("un coût sans modèle reçoit un défaut nommé, pas rien", () => {
    expect(wirkungFuer({ kategorie: "unbekannt" })).toBeTruthy();
  });
  it("un coût hors période ne se répartit pas sur cette période", () => {
    expect(giltInZeitraum({ datum: "2026-08-10" }, "2026-08-10")).toBe(true);
    expect(giltInZeitraum({ von: "2026-08-01", bis: "2026-08-31" }, "2026-09-15")).toBe(false);
  });
  it("l'inventaire des coûts ne perd aucune position", () => {
    const inv = kostenInventar({ kostenPositionen: [
      pos({ id: "k1" }), pos({ id: "k2", kategorie: "unterkunft", baustelle: "" }),
      pos({ id: "k3", kategorie: "material" }),
    ] });
    const total = inv.reduce((s, k) => s + k.anzahl, 0);
    expect(total, "aucune ne s'évapore, même sans chantier").toBe(3);
    const summe = inv.reduce((s, k) => s + k.summe, 0);
    expect(Math.round(summe * 100) / 100, "et aucun euro non plus").toBe(187.2);
    // chaque catégorie porte SA règle de répartition, jamais un vide
    expect(inv.every((k) => KOSTEN_WIRKUNG.includes(k.wirkung))).toBe(true);
  });
});

describe("S262 · Verwaltungskosten en % du Umsatz", () => {
  it("la pauschale se calcule sur l'Erlös et porte son mode dans son libellé", () => {
    const p = verwaltungsPauschale({ zeilen: [{ baustelle: "KL", erloes: 50000, anzahl: 20 }],
      regeln: { verwaltungMethode: "prozent_erloes", verwaltungWert: 6 }, monat: "2026-08" });
    expect(p).toHaveLength(1);
    expect(p[0].betrag).toBe(3000);
    expect(p[0].bezeichnung).toMatch(/6 % vom Erlös/);
    expect(p[0].pauschalisiert).toBe(true);
    expect(p[0].abgeleitet, "elle est DÉDUITE, pas saisie").toBe(true);
  });
  it("des Verwaltungskosten RÉELS rendent la pauschale muette — jamais les deux", () => {
    expect(verwaltungsPauschale({ zeilen: [{ baustelle: "KL", erloes: 50000 }],
      regeln: { verwaltungMethode: "prozent_erloes", verwaltungWert: 6 },
      hatEchteVerwaltung: true }),
    "c'est exactement « aucun coût compté deux fois »").toEqual([]);
  });
  it("méthode « keine » ou valeur nulle : aucune pauschale inventée", () => {
    expect(verwaltungsPauschale({ zeilen: [{ baustelle: "KL", erloes: 50000 }] })).toEqual([]);
    expect(verwaltungsPauschale({ zeilen: [{ baustelle: "KL", erloes: 50000 }],
      regeln: { verwaltungMethode: "prozent_erloes", verwaltungWert: 0 } })).toEqual([]);
  });
  it("l'id de la pauschale est DÉTERMINISTE — recalculer ne double pas", () => {
    const r = { verwaltungMethode: "je_schicht", verwaltungWert: 25 };
    const a = verwaltungsPauschale({ zeilen: [{ baustelle: "KL", anzahl: 20 }],
      regeln: r, monat: "2026-08" });
    const b = verwaltungsPauschale({ zeilen: [{ baustelle: "KL", anzahl: 20 }],
      regeln: r, monat: "2026-08" });
    expect(a[0].id).toBe(b[0].id);
    expect(a[0].betrag).toBe(500);
  });
});

describe("S263 · Material perdu imputé · S264 · Tankbeleg non attribué · S265 · coût sans projet", () => {
  it("l'identité d'un coût est composite — c'est elle qui démasque le double", () => {
    const id = kostenId({ kostenart: "kraftstoff", quellmodul: "kraftstoff",
      quellobjektId: "beleg-1", zeitraum: "2026-08", baustelleId: "KL" });
    expect(id).toBe("kraftstoff|kraftstoff|beleg-1|2026-08|kl");
  });
  it("DEUX positions de même identité : double CERTAIN, dit comme tel", () => {
    const d = doppelVerdacht([pos({ id: "k1" }), pos({ id: "k2" })]);
    const sicher = d.find((x) => x.typ === "gleiche_identitaet");
    expect(sicher, "le même Tankbeleg deux fois n'est pas un soupçon").toBeTruthy();
    expect(sicher.positionen.sort()).toEqual(["k1", "k2"]);
    expect(sicher.text).toMatch(/sicher doppelt/);
  });
  it("la même source rangée sous DEUX catégories : soupçon, jamais suppression", () => {
    const d = doppelVerdacht([pos({ id: "k1", kategorie: "kraftstoff" }),
      pos({ id: "k2", kategorie: "material" })]);
    expect(d.map((x) => x.typ)).toContain("gleiche_quelle");
    expect(d.find((x) => x.typ === "gleiche_quelle").text).toMatch(/doppelt\?/);
  });
  it("même montant, même mois, même chantier, DEUX sources : soupçon", () => {
    const d = doppelVerdacht([
      pos({ id: "k1", quelle: "kraftstoff", quelleId: "b1" }),
      pos({ id: "k2", quelle: "rechnung", quelleId: "r1", kategorie: "fremdleistung" }),
    ]);
    expect(d.map((x) => x.typ)).toContain("gleicher_betrag");
  });
  it("SANS chantier nommé, aucun rapprochement par montant — trop de bruit", () => {
    const d = doppelVerdacht([
      pos({ id: "k1", baustelle: "", quelle: "kraftstoff", quelleId: "b1" }),
      pos({ id: "k2", baustelle: "", quelle: "rechnung", quelleId: "r1" }),
    ]);
    expect(d.map((x) => x.typ)).not.toContain("gleicher_betrag");
  });
  it("une identité INCOMPLÈTE ne fait jurer de rien", () => {
    const d = doppelVerdacht([pos({ id: "k1", quelleId: "" }), pos({ id: "k2", quelleId: "" })]);
    expect(d.map((x) => x.typ)).not.toContain("gleiche_identitaet");
  });
  it("deux coûts VRAIMENT différents ne déclenchent rien", () => {
    expect(doppelVerdacht([pos({ id: "k1" }),
      pos({ id: "k2", quelleId: "beleg-2", betrag: 48.9 })])).toEqual([]);
  });
  it("les quatre états d'une attribution sont nommés", () => {
    expect(ZUORDNUNG_STATUS).toEqual(["vorschlag", "bestaetigt", "manuell", "abgelehnt"]);
  });
  it("les propositions NON tranchées se comptent — elles ne se perdent pas", () => {
    const offen = offeneVorschlaege([pos({ id: "k1" }), pos({ id: "k2" })], {});
    expect(Array.isArray(offen) ? offen.length : offen).toBeGreaterThan(0);
  });
});

describe("S266 · Nachtrag potentiel non créé · S267 · Nachtrag genehmigt", () => {
  it("une décision sans responsable n'existe pas (règle 14)", () => {
    expect(entscheidungFehler({ problem: "P", massnahme: "M", baustelle: "KL" }))
      .toMatch(/Verantwortlicher ist Pflicht/);
  });
  it("ni sans problème, ni sans mesure, ni sans chantier", () => {
    expect(entscheidungFehler({})).toMatch(/Problem ist Pflicht/);
    expect(entscheidungFehler({ problem: "P" })).toMatch(/Maßnahme/);
    expect(entscheidungFehler({ problem: "P", massnahme: "M", verantwortlich: "GF" }))
      .toMatch(/Baustelle ist Pflicht/);
  });
  it("complète, elle passe", () => {
    // 30.10.2026 · QCM K20.15 : « complète » comprend désormais la Frist.
    expect(entscheidungFehler({ problem: "Marge 2 %", massnahme: "1 Fahrzeug abziehen",
      verantwortlich: "Einsatzleitung", baustelle: "KL", frist: "2026-11-10" })).toBeNull();
    expect(entscheidungFehler({ problem: "Marge 2 %", massnahme: "1 Fahrzeug abziehen",
      verantwortlich: "Einsatzleitung", baustelle: "KL" })).toMatch(/Frist ist Pflicht/);
  });
});

describe("S268 · retrait de 2 véhicules · S269 · regroupement Unterkunft · S270 · Überstunden", () => {
  it("la simulation ne TOUCHE à rien : l'avant reste l'avant", () => {
    const erloes = 100000, kosten = 95000;
    const s = simulation({ erloes, kosten, massnahmen: [
      { label: "2 Fahrzeuge weniger", kostenDelta: -4000 }] });
    expect(s.vorher).toMatchObject({ ergebnis: 5000, marge: 5 });
    expect(s.nachher).toMatchObject({ kosten: 91000, ergebnis: 9000, marge: 9 });
    expect([erloes, kosten], "les valeurs d'entrée n'ont pas bougé").toEqual([100000, 95000]);
  });
  it("chaque mesure porte SON pas — on voit ce que chacune apporte", () => {
    const s = simulation({ erloes: 100000, kosten: 95000, massnahmen: [
      { label: "2 Fahrzeuge weniger", kostenDelta: -4000 },
      { label: "Unterkunft zusammenlegen", kostenDelta: -3000 },
      { label: "Überstunden senken", kostenDelta: -2000 },
    ] });
    expect(s.schritte.map((x) => x.ergebnis)).toEqual([9000, 12000, 14000]);
    expect(s.schritte.map((x) => x.label)).toEqual(["2 Fahrzeuge weniger",
      "Unterkunft zusammenlegen", "Überstunden senken"]);
  });
  it("sans mesure, l'après est EXACTEMENT l'avant", () => {
    const s = simulation({ erloes: 100000, kosten: 95000 });
    expect(s.nachher.ergebnis).toBe(s.vorher.ergebnis);
    expect(s.schritte).toEqual([]);
  });
  it("sans Erlös, la marge reste nulle — 0 ne se divise pas", () => {
    const s = simulation({ erloes: 0, kosten: 500, massnahmen: [{ kostenDelta: -100 }] });
    expect(s.nachher.marge).toBeNull();
    expect(s.nachher.ergebnis).toBe(-400);
  });
});

describe("S271 · simulation COMBINÉE pour passer Rot → Grün", () => {
  it("le statut suit la simulation pas à pas — rouge, orange, puis vert", () => {
    const s = simulation({ erloes: 100000, kosten: 98000, massnahmen: [
      { label: "Schritt 1", kostenDelta: -4000 },
      { label: "Schritt 2", kostenDelta: -6000 },
    ] });
    expect(s.vorher.marge).toBe(2);
    expect(s.schritte.map((x) => x.status)).toEqual(["orange", "gruen"]);
    expect(s.nachher.status).toBe("gruen");
  });
  it("mais des données incomplètes empêchent le vert simulé de rassurer", () => {
    const s = simulation({ erloes: 100000, kosten: 80000, datenQualitaet: 40 });
    expect(s.nachher.status).toBe("gruen");
    expect(baustellenStatus({ marge: s.nachher.marge, datenQualitaet: 40 }).provisorisch)
      .toBe(true);
  });
});

describe("S272 · décision refusée · S273 · sans effet · S274/S275 · effet ≠ estimation", () => {
  it("les huit statuts du concept sont là, et « Abgelehnt » en fait partie", () => {
    expect(ENTSCHEIDUNG_STATUS).toHaveLength(8);
    expect(ENTSCHEIDUNG_STATUS).toContain("Abgelehnt");
    expect(ENTSCHEIDUNG_STATUS).toContain("Ohne Wirkung");
    expect(ENTSCHEIDUNG_STATUS).toContain("Wirkung bestätigt");
  });
  it("tant que rien n'est mesuré, le jugement reste OUVERT", () => {
    expect(wirkungBewerten({ geplant: 5000 })).toEqual({ urteil: "offen", quote: null });
  });
  it("effet mesuré NUL : « Ohne Wirkung », dit sans détour", () => {
    expect(wirkungBewerten({ geplant: 5000, erreicht: 0 }).urteil).toBe("Ohne Wirkung");
  });
  it("moins que prévu mais au-dessus de 60 % : la décision a marché", () => {
    const w = wirkungBewerten({ geplant: 5000, erreicht: 3200 });
    expect(w.urteil).toBe("Wirkung bestätigt");
    expect(w.quote, "64 % — estimé et réalisé restent DEUX chiffres").toBe(64);
  });
  it("sous 60 %, elle n'a pas marché — et le taux le dit", () => {
    const w = wirkungBewerten({ geplant: 5000, erreicht: 2000 });
    expect(w.urteil).toBe("Ohne Wirkung");
    expect(w.quote).toBe(40);
  });
  it("PLUS que prévu reste confirmé, avec son taux au-dessus de 100", () => {
    const w = wirkungBewerten({ geplant: 5000, erreicht: 8000 });
    expect(w.urteil).toBe("Wirkung bestätigt");
    expect(w.quote).toBe(160);
  });
  it("sans estimation de départ, un effet POSITIF reste un effet", () => {
    const w = wirkungBewerten({ geplant: 0, erreicht: 1200 });
    expect(w.urteil, "on ne condamne pas faute de plan").toBe("Wirkung bestätigt");
    expect(w.quote, "et on n'invente pas un pourcentage").toBeNull();
  });
  it("le tableau de pilotage range les rouges en premier", () => {
    const p = pilotUebersicht({ zeilen: [
      { baustelle: "Grün", erloes: 100000, kosten: 80000, gewinn: 20000, marge: 20 },
      { baustelle: "Rot", erloes: 100000, kosten: 99000, gewinn: 1000, marge: 1 },
      { baustelle: "Orange", erloes: 100000, kosten: 92000, gewinn: 8000, marge: 8 },
    ] });
    expect(p.rows.map((z) => z.baustelle), "rouges d'abord, verts en dernier")
      .toEqual(["Rot", "Orange", "Grün"]);
    expect(p.kennzahlen).toMatchObject({ rot: 1, orange: 1, gruen: 1 });
  });
});
