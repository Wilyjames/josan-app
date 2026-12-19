// ============================================================
//  HF6 (17.11.2026) — « ÄNDERUNG NICHT GESENDET » RESTE APRÈS « PLAN SENDEN ».
//
//  Ordre du propriétaire : « corriger pourquoi le Änderung n'est pas gesendet
//  alors que le planificateur a déjà cliqué sur Plan senden ».
//
//  LA CAUSE (planSenden.js). Deux juges pour le même fait :
//   · la marque (`nichtGesendeteSchichten`) jugeait au grain du JOUR DU KASTEN :
//     le tampon du jour (`stand.am`) plus récent que l'heure d'envoi de la
//     personne. Or ce tampon bouge dès que N'IMPORTE QUOI change dans la Schicht
//     (la ligne d'un collègue, le matériel) — `planStandStempeln` signe la
//     Schicht entière ;
//   · le bouton (`planSendenLage`, puis `planAnAlleSenden` en `nurNeue`) juge par
//     PERSONNE, sur la COPIE ENVOYÉE (hotfix du 07.11) : ne repart que l'homme
//     dont SA case montre autre chose que ce qu'il a reçu.
//  Donc : on change la ligne de Bert ; Anna, dans la même Schicht, est marquée
//  « Änderung nicht gesendet » ; « Plan senden » n'envoie qu'à Bert (c'est juste :
//  rien n'a changé pour Anna) ; l'heure d'envoi d'Anna ne bouge pas, et sa marque
//  reste — pour toujours, le bouton disant « rien à envoyer ».
//  Même défaut quand on change puis qu'on revient à l'état envoyé.
//
//  LA CORRECTION. Sous `plan:nicht_gesendet_plan_am`, dès que la personne a une
//  copie envoyée dans la semaine, la marque se juge comme le bouton : sur SA
//  copie. Sans copie (envoi d'avant le 07.11) : la règle du tampon, inchangée.
//  Clé AUS : la marque d'hier, à l'identique.
//  Noms inventés.
// ============================================================
process.env.TZ = "Europe/Berlin";
import "../_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));
import { nichtGesendeteSchichten, planSendenLage, planAnAlleSenden, NICHT_GESENDET_PLAN_AM } from "../../modules/einsatzsteuerung/planSenden.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { planStandStempeln } from "../../lib/planStand.js";

afterEach(() => schalterLeserSetzen(null));
const AN = () => schalterLeserSetzen(() => ({ [NICHT_GESENDET_PLAN_AM]: "an" }));

const TAG = "16.11-22.11.26";
const ANNA = "Anna Beispiel", BERT = "Bert Muster";
const STAMM = { mitarbeiter: [{ id: "ma-anna", name: ANNA }, { id: "ma-bert", name: BERT }] };
const T0 = "2026-11-14T10:00:00.000Z";   // le plan est écrit
const T1 = "2026-11-15T18:00:00.000Z";   // premier « Plan senden », aux deux
const T2 = "2026-11-16T07:30:00.000Z";   // le planificateur modifie
const ID_ANNA = `${TAG}_0_0_0`, ID_BERT = `${TAG}_0_0_1`;

const woche0 = () => ({ tag: TAG, monday: "2026-11-16T00:00:00.000Z", blocks: [{
  addr: "Strecke", titles: ["Baustelle", "", "", "", "", "", ""],
  days: [{ sid: "s-mo", uhrzeit: "07:00-15:30", kunde: "K", status: "", stand: { am: T0, von: "Dispo" } }, {}, {}, {}, {}, {}, {}],
  pers: [
    { perDay: [{ funktion: "SAKRA", gemeldet: ANNA, maId: "ma-anna" }, {}, {}, {}, {}, {}, {}] },
    { perDay: [{ funktion: "SAKRA", gemeldet: BERT, maId: "ma-bert" }, {}, {}, {}, {}, {}, {}] },
  ],
}] });
//  L'état après le premier envoi : une heure par personne, et la copie de ce que chacun a reçu.
const gesendetAnBeide = () => ({ week: kopieStempeln(woche0(), [ANNA, BERT], T1),
  wa: { [wKey(TAG, ANNA)]: T1, [wKey(TAG, BERT)]: T1 } });
//  Le planificateur change UNE ligne ; la porte d'écriture date la Schicht (planStandStempeln).
const aendern = (week, pi, feld, wert, jetzt = T2) => {
  const neu = { ...week, blocks: week.blocks.map((b) => ({ ...b,
    pers: b.pers.map((p, i) => (i !== pi ? p : { ...p, perDay: p.perDay.map((z, d) => (d === 0 ? { ...z, [feld]: wert } : z)) })) })) };
  return planStandStempeln(week, neu, { jetzt, von: "Dispo" }).woche;
};
//  Le clic « Plan senden » de la ligne du Wochenplan (nurNeue), avec ce qu'il écrit vraiment.
const planSenden = async (week, wa) => {
  let ws = wa, w = week, an = [];
  const ok = await planAnAlleSenden({ week, wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [week],
    setMsgs: (f) => { an = f([]).map((m) => m.name); return true; },
    setWaState: (f) => { ws = f(ws); return true; }, setWaOhne: async (f) => { f({}); return true; },
    kopieSchreiben: async (_tag, namen, am) => { w = kopieStempeln(w, namen, am); },
    toast: () => {}, bestaetigen: async () => true, nurNeue: true, waState: wa,
    meldeAlle: async () => {}, antraege: [], freigaben: null, statusMap: new Map() });
  return { ok, wa: ws, week: w, an };
};
const marken = (week, wa) => nichtGesendeteSchichten({ week, waState: wa, stammdaten: STAMM });

describe("HF6 · AN : modifier → Plan senden → la marque disparaît", () => {
  it("le tampon de la Schicht bouge bien quand la ligne d'un collègue change (c'est le terrain du défaut)", () => {
    const { week } = gesendetAnBeide();
    expect(aendern(week, 1, "funktion", "SIPO").blocks[0].days[0].stand.am).toBe(T2);
  });
  it("la ligne de Bert change : Bert est marqué, Anna — dont rien n'a changé — ne l'est pas", () => {
    AN();
    const { week, wa } = gesendetAnBeide();
    const ng = marken(aendern(week, 1, "funktion", "SIPO"), wa);
    expect(ng.get(ID_BERT)).toBe("geaendert");
    expect(ng.get(ID_ANNA), "Anna a reçu exactement ce que sa case montre").toBeUndefined();
  });
  it("la marque et le bouton disent la même chose : qui est marqué est dans « zu senden »", () => {
    AN();
    const { week, wa } = gesendetAnBeide();
    const w = aendern(week, 1, "funktion", "SIPO");
    expect(planSendenLage({ week: w, waState: wa, stammdaten: STAMM }).zuSenden).toEqual([BERT]);
    expect([...marken(w, wa).keys()]).toEqual([ID_BERT]);
  });
  it("après le clic « Plan senden », plus aucune marque — le fait rapporté par le propriétaire", async () => {
    AN();
    const { week, wa } = gesendetAnBeide();
    const w = aendern(week, 1, "funktion", "SIPO");
    const nach = await planSenden(w, wa);
    expect(nach.ok).toBe(true);
    expect(nach.an).toEqual([BERT]);
    expect([...marken(nach.week, nach.wa).entries()]).toEqual([]);
  });
  it("la propre ligne d'Anna change : marquée ; après « Plan senden », la marque part", async () => {
    AN();
    const { week, wa } = gesendetAnBeide();
    const w = aendern(week, 0, "funktion", "SIPO");
    expect(marken(w, wa).get(ID_ANNA)).toBe("geaendert");
    const nach = await planSenden(w, wa);
    expect(nach.an).toEqual([ANNA]);
    expect(marken(nach.week, nach.wa).size).toBe(0);
  });
  it("changé puis remis à l'état envoyé : rien à renvoyer, donc aucune marque", () => {
    AN();
    const { week, wa } = gesendetAnBeide();
    const zurueck = aendern(aendern(week, 0, "funktion", "SIPO"), 0, "funktion", "SAKRA", "2026-11-16T08:00:00.000Z");
    expect(planSendenLage({ week: zurueck, waState: wa, stammdaten: STAMM }).zuSenden).toEqual([]);
    expect(marken(zurueck, wa).size).toBe(0);
  });
  it("l'heure de la Schicht change : tous ceux de la Schicht sont marqués (la marque utile reste)", () => {
    AN();
    const { week, wa } = gesendetAnBeide();
    const neu = { ...week, blocks: week.blocks.map((b) => ({ ...b, days: b.days.map((D, d) => (d === 0 ? { ...D, uhrzeit: "08:00-16:30" } : D)) })) };
    const w = planStandStempeln(week, neu, { jetzt: T2, von: "Dispo" }).woche;
    expect([...marken(w, wa).keys()].sort()).toEqual([ID_ANNA, ID_BERT]);
  });
});

describe("HF6 · ce qui ne change pas", () => {
  it("sans copie envoyée (envoi d'avant le 07.11) : la règle du tampon, comme avant", () => {
    AN();
    const wa = { [wKey(TAG, ANNA)]: T1, [wKey(TAG, BERT)]: T1 };
    const ng = marken(aendern(woche0(), 1, "funktion", "SIPO"), wa);
    expect([...ng.keys()].sort()).toEqual([ID_ANNA, ID_BERT]);
  });
  it("clé AUS : la marque d'hier, à l'identique (au grain du jour)", () => {
    const { week, wa } = gesendetAnBeide();
    const ng = marken(aendern(week, 1, "funktion", "SIPO"), wa);
    expect([...ng.keys()].sort()).toEqual([ID_ANNA, ID_BERT]);
  });
  it("une personne ajoutée après l'envoi reste « neu »", () => {
    AN();
    const { week } = gesendetAnBeide();
    expect(marken(week, { [wKey(TAG, ANNA)]: T1 }).get(ID_BERT)).toBe("neu");
  });
});
