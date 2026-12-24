// ============================================================
//  HOTFIX 22.11.2026 (2) · PLANUNG NACH VERTRAG — LE RÉGLAGE « SEMAINE OU MOIS »
//  ET LES DEUX SOMMES.
//
//  ORDRE DU PROPRIÉTAIRE (22.11) : « S'il faut une Freigabe, on doit savoir
//  POURQUOI : la somme du mois et la somme de la semaine, les deux infobulles.
//  Il doit y avoir un second réglage : est-ce qu'on bloque par rapport au mois
//  ou par rapport à la semaine ? »
//
//  Sous la clé `planung:vertrag_kontingent_monat_1122` :
//   · le réglage `planung:vertrag_kontingent_basis_1122` : absent = selon le
//     contrat (au mois → mois, à la semaine → semaine) ; « woche » ; « monat » ;
//     « beide » (le plus sévère des deux).
//   · chaque jugement porte `beides` : la semaine ET le mois, et lequel juge.
//  Monde inventé, novembre 2026. Aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { emptyBlock } from "../../woche.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { kontingentFuerName, kontingentText, kontingentWochenMerken, _kontingentFreigabenLeeren, _kontingentRegelungLokalLeeren,
  kontingentBasis, basisLesen, kontingentGrundText, kontingentInfobulle,
  KONTINGENT_SCHALTER, KONTINGENT_MONAT_SCHALTER, KONTINGENT_BASIS_SCHLUESSEL, STUFE } from "../vertragsKontingent.js";

const MINI = "Monat Testperson";       // Geringfügig 40 Std. / Monat → 9,2 Std. / Woche
const WOCHE_V = "Woche Testperson";    // 10 Std. / Woche (Lohnbuchhaltung) → 43,3 Std. / Monat
const SD = {
  mitarbeiter: [{ id: "ma-m-1", name: MINI, vertrag: "geringfuegig_40" }, { id: "ma-w-1", name: WOCHE_V }],
  vertragsWochenstunden: { "ma-w-1": [{ ab: "2026-01-01", stunden: 10 }] },
};
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function kasten(tage, name) {
  const b = emptyBlock();
  for (const [d, u] of Object.entries(tage)) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: u, kunde: "Musterbahn" }; }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (tage[d] ? { ...leer(), funktion: "100 SI", gemeldet: name } : leer())) }];
  return b;
}
const ACHT = "07:00-15:30", VIER = "07:00-11:00";   // 8 h et 4 h nettes
const woche = (tag, tagImMonat, blocks) => ({ tag, monday: new Date(2026, 10, tagImMonat).toISOString(), blocks });

let karte = {};
const AN = (basis) => ({ [KONTINGENT_SCHALTER]: "an", [KONTINGENT_MONAT_SCHALTER]: "an", ...(basis ? { [KONTINGENT_BASIS_SCHLUESSEL]: basis } : {}) });
beforeEach(() => { karte = {}; schalterLeserSetzen(() => karte); _kontingentFreigabenLeeren(); _kontingentRegelungLokalLeeren(); kontingentWochenMerken(null); });
afterEach(() => { schalterLeserSetzen(null); _kontingentFreigabenLeeren(); kontingentWochenMerken(null); });

/** MINI : 8 h en KW45, 16 h en KW47 → semaine 16 / 9,2 (über), mois 24 / 40 (frei). */
const miniWelt = () => { const w = woche("KW47", 16, [kasten({ 0: ACHT, 1: ACHT }, MINI)]); kontingentWochenMerken([woche("KW45", 2, [kasten({ 0: ACHT }, MINI)]), w]); return w; };
/** WOCHE_V : 3 semaines à 16 h (KW45, KW46, KW48) + KW47 à 4 h → semaine 4 / 10 (frei), mois 52 / 43,3 (+20 %, über). */
const wochenWelt = () => {
  const voll = (t, d) => woche(t, d, [kasten({ 0: ACHT, 1: ACHT }, WOCHE_V)]);
  const w = woche("KW47", 16, [kasten({ 0: VIER }, WOCHE_V)]);
  kontingentWochenMerken([voll("KW45", 2), voll("KW46", 9), w, voll("KW48", 23)]); return w;
};

describe("le réglage", () => {
  it("son nom ; quatre valeurs ; tout le reste = selon le contrat", () => {
    expect(KONTINGENT_BASIS_SCHLUESSEL).toBe("planung:vertrag_kontingent_basis_1122");
    for (const v of ["woche", "monat", "beide"]) expect(basisLesen(v)).toBe(v);
    for (const v of [null, undefined, "", "an", "Monat", "vertrag", 3, {}]) expect(basisLesen(v), String(v)).toBe("vertrag");
  });
  it("ne vaut que sous la clé du mois : éteinte, pas de réglage et le jugement d'hier, sans `beides`", () => {
    karte = { [KONTINGENT_SCHALTER]: "an", [KONTINGENT_BASIS_SCHLUESSEL]: "monat" };
    expect(kontingentBasis()).toBeNull();
    const u = kontingentFuerName({ week: miniWelt(), sd: SD, name: MINI });
    expect(u.stufe).toBe(STUFE.UEBER); expect(u.beides).toBeUndefined(); expect(u.monat).toBeUndefined();
    expect(kontingentText(u)).toBe("16,0 Std. / 9,2 Std. Vertrag (+73,9 %) — über dem Toleranzbereich 15 %");
  });
  it("allumée : absent → « vertrag », sinon la valeur", () => {
    karte = AN(); expect(kontingentBasis()).toBe("vertrag");
    karte = AN("beide"); expect(kontingentBasis()).toBe("beide");
    karte = AN("quatsch"); expect(kontingentBasis()).toBe("vertrag");
  });
});

describe("les deux sommes, toujours, et laquelle juge", () => {
  it("selon le contrat : le contrat au mois est jugé au mois — la semaine reste dite", () => {
    karte = AN();
    const u = kontingentFuerName({ week: miniWelt(), sd: SD, name: MINI });
    expect(u.stufe).toBe(STUFE.FREI);
    expect(u.beides.basis).toBe("vertrag"); expect(u.beides.grund).toBe("monat");
    expect(u.beides.woche).toMatchObject({ istMin: 960, sollMin: 552, stufe: STUFE.UEBER });
    expect(u.beides.monat).toMatchObject({ schluessel: "2026-11", istMin: 1440, sollMin: 2400, stufe: STUFE.FREI });
  });
  it("selon le contrat : le contrat à la semaine est jugé à la semaine — le mois est dit (10 h × 52 / 12 = 43,3 h)", () => {
    karte = AN();
    const u = kontingentFuerName({ week: wochenWelt(), sd: SD, name: WOCHE_V });
    expect(u.stufe).toBe(STUFE.FREI); expect(u.monat).toBeUndefined();
    expect(u.beides.grund).toBe("woche");
    expect(u.beides.monat).toMatchObject({ schluessel: "2026-11", istMin: 52 * 60, sollMin: 2600, stufe: STUFE.UEBER });
    expect(kontingentText(u)).toBe("4,0 Std. / 10,0 Std. Vertrag · Monat 11.2026: 52,0 Std. / 43,3 Std.");
  });
  it("« woche » : tout le monde à la semaine (le contrat au mois aussi)", () => {
    karte = AN("woche");
    const u = kontingentFuerName({ week: miniWelt(), sd: SD, name: MINI });
    expect(u.stufe).toBe(STUFE.UEBER); expect(u.beides.grund).toBe("woche"); expect(u.monat).toBeUndefined();
    expect(kontingentText(u)).toBe("16,0 Std. / 9,2 Std. Vertrag (+73,9 %) — über dem Toleranzbereich 15 % · Monat 11.2026: 24,0 Std. / 40,0 Std.");
  });
  it("« monat » : tout le monde au mois (le contrat à la semaine aussi)", () => {
    karte = AN("monat");
    const u = kontingentFuerName({ week: wochenWelt(), sd: SD, name: WOCHE_V });
    expect(u.stufe).toBe(STUFE.UEBER); expect(u.beides.grund).toBe("monat");
    expect(u.monat).toMatchObject({ schluessel: "2026-11", istMin: 3120, sollMin: 2600 });
    expect(kontingentText(u)).toBe("Woche 4,0 Std. · Monat 11.2026: 52,0 Std. / 43,3 Std. Vertrag (+20 %) — über dem Toleranzbereich 15 %");
  });
  it("« beide » : le plus sévère des deux juge", () => {
    karte = AN("beide");
    const a = kontingentFuerName({ week: miniWelt(), sd: SD, name: MINI });
    expect(a.stufe).toBe(STUFE.UEBER); expect(a.beides.grund).toBe("woche");
    const b = kontingentFuerName({ week: wochenWelt(), sd: SD, name: WOCHE_V });
    expect(b.stufe).toBe(STUFE.UEBER); expect(b.beides.grund).toBe("monat");
  });
});

describe("pourquoi une Freigabe : la phrase et les deux infobulles", () => {
  it("la phrase nomme ce qui dépasse, avec les chiffres ; rien à dire si rien ne dépasse", () => {
    karte = AN("monat");
    const u = kontingentFuerName({ week: wochenWelt(), sd: SD, name: WOCHE_V });
    expect(kontingentGrundText(u)).toBe("Freigabe nötig: Im Monat 11.2026 sind 52,0 Std. geplant, erlaubt sind 43,3 Std. (+20 %, Toleranz 15 %).");
    karte = AN("woche");
    const v = kontingentFuerName({ week: miniWelt(), sd: SD, name: MINI });
    expect(kontingentGrundText(v)).toBe("Freigabe nötig: In dieser Woche sind 16,0 Std. geplant, erlaubt sind 9,2 Std. (+73,9 %, Toleranz 15 %).");
    karte = AN();
    expect(kontingentGrundText(kontingentFuerName({ week: miniWelt(), sd: SD, name: MINI }))).toBe("");
    expect(kontingentGrundText(null)).toBe("");
  });
  it("deux infobulles : la semaine et le mois, chacune dit si elle compte pour le blocage", () => {
    karte = AN();
    const u = kontingentFuerName({ week: miniWelt(), sd: SD, name: MINI });
    expect(kontingentInfobulle(u, "woche")).toBe("Woche: 16,0 Std. geplant · 9,2 Std. Wochenkontingent (+73,9 %) — nur zur Information");
    expect(kontingentInfobulle(u, "monat")).toBe("Monat 11.2026: 24,0 Std. geplant · 40,0 Std. im Monat — maßgeblich");
    expect(kontingentInfobulle({ stufe: STUFE.FREI, istMin: 0, sollMin: 600 }, "monat")).toBe("");
  });
});
