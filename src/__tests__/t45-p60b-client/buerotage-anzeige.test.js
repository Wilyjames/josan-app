// ============================================================
//  T45.3 · P60 (b) CLIENT (M6.diag, ticket M6 x0rl ; serveur : 20261119100100, M6.a-mig t2av).
//  Clé NEUVE AUS `ma:buerotage_anzeige`. Données inventées.
//   ① la clé : AUS par défaut, son nom ;
//   ② la porte de lecture : `state:buero` n'est lu « en part » (kvEigen.eigenSchluessel) que clé AN ;
//      AUS = la lecture d'aujourd'hui (aucune autre clé ne bouge) ;
//   ③ L'URLAUBSKONTO (signalé par M6.a-mig) : AUS, le Mitarbeiter ne reçoit rien de state:buero (refus muet,
//      p60b-r9) — son compte ne voit aucun jour Büro, COMME AUJOURD'HUI, et diffère donc de celui du bureau.
//      AN, il reçoit sa part (ses jours CONFIRMÉS, { id, maId, datum, geprueft }) — et son compte devient
//      ÉGAL à celui que le bureau calcule avec la ligne entière : un Urlaub posé un jour Büro confirmé est
//      rendu au compte (« verdrängt »). C'est le comportement voulu, et il est dit dans la fiche.
//   ④ le bloc du profil (Stunden.jsx) n'existe que clé AN ; il ne montre que la date.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { BUEROTAGE_SCHALTER, buerotageAnzeigeAn, buerotageAnzeigeSetzen } from "../../lib/buerotageAnzeige.js";
import { eigenSchluessel } from "../../lib/kvEigen.js";
import { belegteTageAusFakten, urlaubGenommenEffektiv } from "../../modules/verwaltung/logic.js";
import { eigeneBueroTage } from "../../modules/verwaltung/bueroTageEigene.js";

afterEach(() => buerotageAnzeigeSetzen(null));

const MA = { id: "ma-anna", name: "Anna Muster", urlaubstage: 30 };
//  La ligne entière (ce que lit le bureau) : ses jours, un jour pas encore confirmé, un collègue.
const LIGNE = [
  { id: "b1", maId: "ma-anna", datum: "2026-11-10", geprueft: true, stunden: 8, projekt: "P-X" },
  { id: "b2", maId: "ma-anna", datum: "2026-11-12", geprueft: false, stunden: 8 },
  { id: "b3", maId: "ma-bert", datum: "2026-11-11", geprueft: true, stunden: 4 },
];
//  La part « ma » que rend le serveur au Mitarbeiter (20261119100100) : ses jours confirmés, réduits.
const PART = [{ id: "b1", maId: "ma-anna", datum: "2026-11-10", geprueft: true }];
//  Un Urlaub du lundi au mercredi : le mardi 10.11 est aussi un jour Büro confirmé.
const URLAUB = [{ id: "u1", typ: "urlaub", status: "genehmigt", maId: "ma-anna", name: "Anna Muster", von: "2026-11-09", bis: "2026-11-11" }];
const konto = { jahr: 2026, anspruch: 30, genommen: 3, gebuchteAntraege: { u1: { tageListe: ["2026-11-09", "2026-11-10", "2026-11-11"] } } };
const belegt = (buero) => belegteTageAusFakten({ ma: MA, antraege: URLAUB, buero, heute: "2026-11-19" });

describe("T45.3 ① ② la clé et la porte de lecture", () => {
  it("① AUS par défaut, nom exact", () => {
    expect(BUEROTAGE_SCHALTER).toBe("ma:buerotage_anzeige");
    expect(buerotageAnzeigeAn()).toBe(false);
  });
  it("② AUS : state:buero n'est PAS lu en part (la lecture d'aujourd'hui) ; AN : il l'est, demo: compris", () => {
    expect(eigenSchluessel("state:buero")).toBe(false);
    expect(eigenSchluessel("demo:state:buero")).toBe(false);
    buerotageAnzeigeSetzen(true);
    expect(eigenSchluessel("state:buero")).toBe(true);
    expect(eigenSchluessel("demo:state:buero")).toBe(true);
  });
  it("② les autres clés ne bougent pas, AN ou AUS", () => {
    const ZEUGEN = ["state:buerokonfig", "state:bueroabschluss", "state:verf", "plan:week:09.11-15.11.26", "state:buero_x", "state:bueros"];
    const aus = ZEUGEN.map(eigenSchluessel);
    buerotageAnzeigeSetzen(true);
    expect(ZEUGEN.map(eigenSchluessel)).toEqual(aus);
  });
});

describe("T45.3 ③ l'Urlaubskonto du Mitarbeiter", () => {
  it("le bureau (ligne entière) : le mardi Büro rend un jour d'Urlaub — c'est la référence", () => {
    const b = belegt(LIGNE);
    expect(b["2026-11-10"]).toBe("Büro");
    expect(b["2026-11-12"], "un jour pas encore confirmé ne compte pas").toBeUndefined();
    expect(b["2026-11-11"], "le jour du collègue ne compte pas").toBe("Urlaub");
  });
  it("AUS (aujourd'hui) : le Mitarbeiter reçoit [] → aucun jour Büro, son compte diffère de celui du bureau", () => {
    const ma = belegt([]), buero = belegt(LIGNE);
    expect(ma["2026-11-10"]).toBe("Urlaub");
    expect(urlaubGenommenEffektiv(konto, ma).effektiv).toBeGreaterThan(urlaubGenommenEffektiv(konto, buero).effektiv);
  });
  it("AN : sa part suffit — son compte est ÉGAL à celui du bureau, jour pour jour", () => {
    expect(belegt(PART)).toEqual(belegt(LIGNE));
    expect(urlaubGenommenEffektiv(konto, belegt(PART))).toEqual(urlaubGenommenEffektiv(konto, belegt(LIGNE)));
  });
  it("AN : le bloc ne montre que ses dates confirmées, rien d'autre", () => {
    expect(eigeneBueroTage({ buero: PART, maId: "ma-anna" })).toEqual(["2026-11-10"]);
    expect(eigeneBueroTage({ buero: LIGNE, maId: "ma-anna" }), "même avec la ligne entière : ni le collègue ni le jour non confirmé").toEqual(["2026-11-10"]);
  });
});

describe("T45.3 ④ le profil (Stunden.jsx) : le bloc n'existe que clé AN", () => {
  const S = readFileSync(new URL("../../modules/maDesign2/stunden/Stunden.jsx", import.meta.url), "utf8");
  it("le bloc est gardé par la clé, et la liste ne sert qu'à lui sous AN", () => {
    expect(S).toContain("const bueroAn = buerotageAnzeigeAn(); const bueroTage = bueroAn ? eigeneBueroTage({ buero: bueroU, maId: ma && ma.id }) : [];");
    expect(S).toContain("const buerotage = bueroAn ? <div className=\"mx-q-buero\" data-anker=\"ma-stunden-buerotage\">");
    expect((S.match(/\{buerotage\}/g) || []).length, "monté une fois, DANS la carte Urlaub (téléphone et large la partagent)").toBe(1);
    expect(S).toContain("{meldungAn && <MeineMeldungen antraege={meineA} name={name} />}{buerotage}\n        </section>");
    expect(S, "les lignes de mise en page restent celles d'aujourd'hui (mq2-stunden-leer)").toContain("<>{held}{kpis}{ganzLeer ? leerKarte : <>{balken}{verlauf}</>}{urlaub}</>");
  });
});
