// ============================================================
//  22.11.2026 · M3.w12, LOT PAIE — lohn:gruppe_maid_1122, les coûts d'entreprise (firmenSeaue, seau
//  « kategorien ») PAR FICHE. Deux homonymes (fiches H1, H2, taux différents) : sous AN, chacun paie SES
//  absences à SON taux ; un Antrag sans maId au nom partagé n'est payé à personne. La décision « nom partagé »
//  se lit sur les Stammdaten COMPLÈTES, jamais sur la vue réduite à une fiche. AUS : le chemin d'aujourd'hui
//  (empreinte md5 relevée sur la base a5b6a24331). DONNÉES INVENTÉES (noms « Erfunden … »).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd, kategorienLohn } from "../../lib/lohn.js";
import { kategorienAusDaten } from "../../modules/lohn/nachweis.js";
import { firmenSeaue } from "../../modules/statistik/firmenkosten.js";

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const SOLO = { id: "erf-solo", name: "Erfunden Solo", vertrag: "vollzeit_168" };
const LOEHNE = { [H1.id]: { std: 15 }, [H2.id]: { std: 20 }, [SOLO.id]: { std: 18 } };   // taux inventés
const MONAT = "2026-11";
const setze = (an) => { schalter.an = an ? { [KEY]: true } : {}; };
afterEach(() => { schalter.an = {}; });
const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");

const ant = (o) => ({ status: "genehmigt", ...o });
const ANTRAEGE = [
  ant({ id: "a1", typ: "urlaub", name: H1.name, maId: H1.id, von: "2026-11-04", bis: "2026-11-04" }),
  ant({ id: "a2", typ: "krank", name: H2.name, maId: H2.id, von: "2026-11-10", bis: "2026-11-10" }),
  ant({ id: "a3", typ: "urlaub", name: H1.name, von: "2026-11-12", bis: "2026-11-12" }),   // sans maId : à personne sous AN
  ant({ id: "a4", typ: "urlaub", name: SOLO.name, von: "2026-11-13", bis: "2026-11-13" }),
];
const sdHom = () => normSd({ mitarbeiter: [H1, H2, SOLO], loehne: LOEHNE });
const sdSolo = () => normSd({ mitarbeiter: [SOLO], loehne: LOEHNE });
const seau = (sd, an, antraege = ANTRAEGE) => { setze(an); return firmenSeaue({ geld: null, sd, einsaetze: [], antraege, periode: "monat", anker: "2026-11-15" }); };
// le coût attendu d'UNE fiche : ses catégories (Stammdaten complètes : la garde voit les deux homonymes), à son taux
const proFiche = (ma, antraege) => { setze(true); const sd = sdHom(); return kategorienLohn(sd, ma, kategorienAusDaten({ monat: MONAT, ma, antraege, schulungen: [], feiertage: [], einsaetze: [], sd })).betrag; };

describe("AN — deux homonymes, coûts par fiche", () => {
  it("chaque fiche paie SES absences à SON taux ; l'Antrag sans maId n'est payé à personne", () => {
    const h1 = proFiche(H1, ANTRAEGE), h2 = proFiche(H2, ANTRAEGE), solo = proFiche(SOLO, ANTRAEGE);
    expect(h1).toBeGreaterThan(0); expect(h2).toBeGreaterThan(0);
    expect(h2 / h1).toBeCloseTo(20 / 15, 5);   // une journée chacun, au taux de SA fiche
    expect(seau(sdHom(), true).kategorien).toBeCloseTo(h1 + h2 + solo, 2);   // ROUGE sur la base : H2 jamais compté
  });
  it("seul l'Antrag de H2 : le coût est celui de H2, à 20 €/h — pas zéro, pas au taux de H1", () => {
    const nur = [ANTRAEGE[1]];
    expect(seau(sdHom(), true, nur).kategorien).toBeCloseTo(proFiche(H2, nur), 2);   // ROUGE sur la base : 0
  });
  it("seul l'Antrag sans maId au nom partagé : rien n'est payé", () => {
    expect(seau(sdHom(), true, [ANTRAEGE[2]]).kategorien).toBe(0);
  });
});

describe("AUS — le code d'aujourd'hui, à l'octet", () => {
  it("homonymes : empreinte de la base", () => { expect(md5(seau(sdHom(), false))).toBe(md5(BASE_AUS_HOM)); });
  it("monde sans homonyme : AUS = AN = base", () => {
    const solo = [ANTRAEGE[3]];
    expect(md5(seau(sdSolo(), true, solo))).toBe(md5(seau(sdSolo(), false, solo)));
    expect(md5(seau(sdSolo(), false, solo))).toBe(md5(BASE_AUS_SOLO));
  });
});

// relevé sur la base a5b6a24331, AUS (H1 paie par nom les trois Anträge au nom partagé, à 15 €/h, + SOLO)
const BASE_AUS_HOM = { mindest: 0, kategorien: 504, buero: 0, gemeinkosten: 0, offen: 0 };
const BASE_AUS_SOLO = { mindest: 0, kategorien: 144, buero: 0, gemeinkosten: 0, offen: 0 };
