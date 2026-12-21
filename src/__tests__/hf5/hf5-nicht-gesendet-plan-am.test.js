// ============================================================
//  HF5 (16.11.2026, DIAG) — « ÄNDERUNG NICHT GESENDET » SUR CHAQUE LIGNE
//  ALORS QUE LE PLAN EST ENVOYÉ.
//  nichtGesendeteSchichten (planSenden.js) jugeait « geaendert » sur le
//  tampon BRUT D.stand.am. Or un Mitarbeiter qui écrit sur son jour
//  (Bestätigung, Meldung) pose { ma: true, am: <maintenant>, plan: <date du
//  planificateur> } : chaque réponse de MA faisait passer sa ligne en
//  « Änderung nicht gesendet ». La règle de la maison (hotfix 06.11 a),
//  schichtStand.js planAm) : seul le changement du PLANIFICATEUR compte —
//  la Lage du même fichier le fait déjà. Et deux heures se comparent par
//  amVergleich, pas comme des textes.
//  Clé `plan:nicht_gesendet_plan_am`, livrée AUS : AUS = la marque d'hier.
// ============================================================
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));
import { nichtGesendeteSchichten, planSendenLage, NICHT_GESENDET_PLAN_AM } from "../../modules/einsatzsteuerung/planSenden.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

afterEach(() => schalterLeserSetzen(null));
const AN = () => schalterLeserSetzen(() => ({ [NICHT_GESENDET_PLAN_AM]: "an" }));

const TAG = "16.11-22.11.26";
const GESENDET = "2026-11-15T18:00:00.000Z";
const tag = (stand) => ({ uhrzeit: "07:00-15:30", kunde: "K", status: "", stand });
const woche = (stand) => ({ tag: TAG, monday: "2026-11-16T00:00:00.000Z", blocks: [{
  addr: "Strecke", titles: ["Baustelle", "", "", "", "", "", ""],
  days: [tag(stand), {}, {}, {}, {}, {}, {}],
  pers: [{ perDay: [{ funktion: "SAKRA", gemeldet: "Anna Muster", maId: "ma-anna" }, {}, {}, {}, {}, {}, {}] }],
}] });
const STAMM = { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }] };
const WA = { [wKey(TAG, "Anna Muster")]: GESENDET };
const ID = `${TAG}_0_0_0`;

//  Le MA a confirmé APRÈS l'envoi ; le planificateur n'a rien changé depuis le 15.11 14:00Z.
const MA_STEMPEL = { am: "2026-11-16T07:30:00.000Z", von: "Anna Muster", ma: true, plan: "2026-11-15T14:00:00.000Z" };
//  Le planificateur a changé APRÈS l'envoi.
const PLAN_NACH = { am: "2026-11-16T07:30:00.000Z", von: "Dispo" };
//  Le planificateur a changé AVANT l'envoi, mais l'heure est écrite avec un décalage :
//  « 2026-11-15T19:30:00+02:00 » = 17:30Z, avant 18:00Z ; en TEXTE elle se trie après.
const VERSATZ = { am: "2026-11-15T19:30:00+02:00", von: "Dispo" };

describe("HF5 · AN : seul le changement du planificateur marque « Änderung nicht gesendet »", () => {
  it("la clé porte son nom", () => { expect(NICHT_GESENDET_PLAN_AM).toBe("plan:nicht_gesendet_plan_am"); });
  it("tampon d'un MA après l'envoi → aucune marque", () => {
    AN();
    expect(nichtGesendeteSchichten({ week: woche(MA_STEMPEL), waState: WA, stammdaten: STAMM }).get(ID)).toBeUndefined();
  });
  it("changement du planificateur après l'envoi → « geaendert » (la marque utile reste)", () => {
    AN();
    expect(nichtGesendeteSchichten({ week: woche(PLAN_NACH), waState: WA, stammdaten: STAMM }).get(ID)).toBe("geaendert");
  });
  it("heure avec décalage, en réalité AVANT l'envoi → aucune marque (comparaison par le temps)", () => {
    AN();
    expect(nichtGesendeteSchichten({ week: woche(VERSATZ), waState: WA, stammdaten: STAMM }).get(ID)).toBeUndefined();
  });
  it("la grille dit maintenant la même chose que la Lage (planSendenLage ne compte pas Anna)", () => {
    AN();
    const lage = planSendenLage({ week: woche(MA_STEMPEL), waState: WA, stammdaten: STAMM });
    expect(lage.veraltet).not.toContain("Anna Muster");
    expect(nichtGesendeteSchichten({ week: woche(MA_STEMPEL), waState: WA, stammdaten: STAMM }).size).toBe(0);
  });
  it("jamais reçu → « neu », sous AN comme sous AUS", () => {
    AN();
    expect(nichtGesendeteSchichten({ week: woche(PLAN_NACH), waState: { [wKey(TAG, "Bernd")]: GESENDET }, stammdaten: STAMM }).get(ID)).toBe("neu");
  });
});

describe("HF5 · AUS (défaut) : la marque d'hier, au bit près", () => {
  it("tampon MA après l'envoi → « geaendert » (le défaut d'hier, gardé sous AUS)", () => {
    expect(nichtGesendeteSchichten({ week: woche(MA_STEMPEL), waState: WA, stammdaten: STAMM }).get(ID)).toBe("geaendert");
  });
  it("heure avec décalage → « geaendert » (comparaison texte d'hier)", () => {
    expect(nichtGesendeteSchichten({ week: woche(VERSATZ), waState: WA, stammdaten: STAMM }).get(ID)).toBe("geaendert");
  });
  it("lecteur de carte en échec = AUS", () => {
    schalterLeserSetzen(() => { throw new Error("carte"); });
    expect(nichtGesendeteSchichten({ week: woche(MA_STEMPEL), waState: WA, stammdaten: STAMM }).get(ID)).toBe("geaendert");
  });
});
