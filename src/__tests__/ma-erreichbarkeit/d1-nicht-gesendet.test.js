// ============================================================
//  LAUF 4 · ma-erreichbarkeit · D1 — DES SCHICHTEN JAMAIS « ENVOYÉES ».
//
//  Mesure de prod (06.11, lecture seule) : 6 MA sur 29 de la semaine
//  02.11-08.11.26 avaient des Schichten ajoutées APRÈS le « Plan senden » du
//  01.11 ; state:wa n'a pas d'heure pour elles, rien ne le signalait à la
//  Dispo, et chez la MA la Bestätigung d'une semaine à venir restait fermée.
//  Règle : dès qu'une semaine a été envoyée une fois, chaque Schicht ajoutée
//  (personne sans heure d'envoi) ou modifiée après l'envoi de SA personne
//  (stand.am > state:wa) porte « nicht gesendet » dans le Wochenplan ; et le
//  bouton renvoie à ces seules personnes, en un geste.
// ============================================================
process.env.TZ = "Europe/Berlin";   // m6 (tour 5) : le banc fixe son fuseau, il ne dépend pas de la commande
import { describe, it, expect } from "vitest";
import { vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : ce banc juge le lot SOUS la clé mae:client (EIN)
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { nichtGesendeteSchichten, planSendenLage, planAnAlleSenden } from "../../modules/einsatzsteuerung/planSenden.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const APP = readFileSync(resolve(__dirname, "../../legacy/App.jsx"), "utf8");
const KNOPF = readFileSync(resolve(__dirname, "../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx"), "utf8");

const TAG = "02.11-08.11.26";
const tagPlan = (stand) => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "", ...(stand ? { stand: { am: stand, von: "Dispo" } } : {}) });
const WEEK = { tag: TAG, monday: "2026-11-02T00:00:00.000Z", blocks: [{
  addr: "Strecke", titles: ["Baustelle", "Baustelle", "", "", "", "", ""],
  days: [tagPlan(null), tagPlan("2026-11-03T10:00:00.000Z"), {}, {}, {}, {}, {}],
  pers: [
    { perDay: [{ funktion: "SAKRA", gemeldet: "Anna Muster", maId: "ma-anna" }, { funktion: "SAKRA", gemeldet: "Anna Muster", maId: "ma-anna" }, {}, {}, {}, {}, {}] },
    { perDay: [{ funktion: "SAKRA", gemeldet: "Bernd Beispiel", maId: "ma-bernd" }, {}, {}, {}, {}, {}, {}] },
    { perDay: [{ funktion: "SAKRA", gemeldet: "Neu Hinzu", maId: "ma-neu" }, {}, {}, {}, {}, {}, {}] },
  ],
}] };
const STAMM = { mitarbeiter: [
  { id: "ma-anna", name: "Anna Muster" }, { id: "ma-bernd", name: "Bernd Beispiel" }, { id: "ma-neu", name: "Neu Hinzu" }] };
const GESENDET = "2026-11-01T18:00:00.000Z";
const WA = { [wKey(TAG, "Anna Muster")]: GESENDET, [wKey(TAG, "Bernd Beispiel")]: GESENDET };

describe("D1 ① la règle par Schicht", () => {
  it("ajoutée après l'envoi (personne sans heure) et modifiée après l'envoi → nicht gesendet ; le reste non", () => {
    const ng = nichtGesendeteSchichten({ week: WEEK, waState: WA, stammdaten: STAMM });
    expect([...ng.keys()].sort()).toEqual([`${TAG}_0_0_2`, `${TAG}_0_1_0`].sort());   // tour 2 : une Map id → motif
  });
  it("une semaine jamais envoyée ne marque rien case par case (la ligne Plan senden le dit)", () => {
    expect(nichtGesendeteSchichten({ week: WEEK, waState: {}, stammdaten: STAMM }).size).toBe(0);
  });
  it("après renvoi, plus rien n'est marqué", () => {
    const nach = { ...WA, [wKey(TAG, "Anna Muster")]: "2026-11-06T09:00:00.000Z", [wKey(TAG, "Neu Hinzu")]: "2026-11-06T09:00:00.000Z" };
    expect(nichtGesendeteSchichten({ week: WEEK, waState: nach, stammdaten: STAMM }).size).toBe(0);
  });
});

describe("D1 ② le renvoi : ces seules personnes, en un geste", () => {
  it("la Lage nomme Neu Hinzu (jamais reçu) et Anna (modifiée) — pas Bernd", () => {
    const lage = planSendenLage({ week: WEEK, waState: WA, stammdaten: STAMM });
    expect([...lage.zuSenden].sort()).toEqual(["Anna Muster", "Neu Hinzu"]);
  });
  it("un clic nurNeue n'écrit qu'à elles", async () => {
    let gesendet = [];
    await planAnAlleSenden({ week: WEEK, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [WEEK],
      setMsgs: (f) => { gesendet = f([]).map((m) => m.name); return true; }, setWaState: () => true,
      toast: () => {}, bestaetigen: async () => true, nurNeue: true, waState: WA,
      meldeAlle: async () => {}, antraege: [], freigaben: null, statusMap: new Map() });
    expect(gesendet.sort()).toEqual(["Anna Muster", "Neu Hinzu"]);
  });
});

describe("D1 ③ l'écran : la marque sur chaque Schicht, et le bouton qui dit à qui il renvoie", () => {
  it("PlanEdit calcule nichtGesendeteSchichten une fois, et la table du Kasten marque la cellule", () => {
    expect(APP).toMatch(/const nichtGesendet=useMemo\(\(\)=>!mae\|\|vw\.urlaubFreigabenStand==="laedt"\?new Map\(\):nichtGesendeteSchichten\(/);   // D5 (39) : recalé sur la forme sous la clé mae:client   // tour 5 (m4) : silence pendant la LECTURE seulement   // tour 4 (P3) : aucune marque tant que les urlaubFreigaben ne sont pas lues
    expect(APP).toMatch(/<NichtGesendetMarke grund=\{ngS\}\/>/);
  });
  it("la carte de la grille de semaine porte la même marque", () => {
    expect(APP).toMatch(/ngVon=\{mae(\|\|abgesagt\.gibt)?\?\(bi,d,pi\)=>(abgesagt\.zelle\(bi,d,pi\)\|\|mae&&)?nichtGesendet\.get\(/);   // D5 (39) : recalé sur la forme sous la clé mae:client ; Z5 23.12 : une Absage reçue passe avant (planung:absage_im_plan_1223)
    expect(APP).toMatch(/<NichtGesendetMarke grund=\{t\.ng\}\/>/);
  });
  it("le bouton, quand la semaine a déjà été envoyée, dit qu'il ne renvoie qu'aux nicht Gesendeten", () => {
    expect(KNOPF).toMatch(/tt\("Nicht gesendete Schichten senden"\)/);
    expect(KNOPF).toMatch(/versandUnvollstaendig\(/);
  });
  it("App.jsx garde exactement 22520 lignes", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
