// ============================================================
//  M8.planung · nuit 21.11.2026 · CONF2-3 — RETIRÉ APRÈS AVOIR CONFIRMÉ, PUIS
//  REMIS DANS LA MÊME CASE : L'ANCIENNE CONFIRMATION REVIT, ET PERSONNE NE LE
//  LUI DIT.
//
//  Retirer de la case un homme qui a confirmé ne touche pas `state:conf2`
//  (rueckgaengig/wiederMelden.js : « conf2 n'a jamais été touché par la
//  suppression »). Il reçoit la cloche critique « Aus Schicht entfernt — du
//  bist für diesen Einsatz NICHT mehr eingeplant » (App.jsx `meldeEntfernt`).
//  Si la Disposition le remet ensuite dans la même case À LA MAIN (pas par
//  « Rückgängig », qui retire cette cloche), son entrée conf2 est toujours là,
//  l'empreinte est la même : la case redevient « bestätigt » aussitôt. Et
//  comme sa copie envoyée n'a pas changé, « Plan senden » ne le compte pas :
//  aucune Mitteilung, aucune cloche. Le dernier mot qu'il a reçu dit « NICHT
//  mehr eingeplant » ; le plan de la Disposition dit « bestätigt ».
//  Cahier §2 : « Une ancienne confirmation ne doit jamais confirmer
//  automatiquement les futures planifications. »
//
//  REMÈDE (a), préféré par M6 (OUI de M3 sur la tête) : aucune écriture de
//  conf2. La cloche « Aus Schicht entfernt » encore ouverte, posée après son
//  envoi, pour la case où il est de nouveau, le fait compter par « Plan
//  senden » ; l'envoi réussi la retire. Sous l'interrupteur
//  `einsatzsteuerung:entfernt_wieder_senden_1121` (AUS = l'app d'hier). Le banc
//  pose donc la cloche du retrait comme App.jsx `meldeEntfernt`, et la lit
//  comme le bouton (`entferntGlockenLesen`, PlanSendenKnopf `useSendeLage`).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { sKey, wKey, schnappschuss, alleSchichtenVon, wochenStatus } from "../../modules/bestaetigung/logic.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { planSendenLage } from "../../modules/einsatzsteuerung/planSenden.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { entferntWiederSetzen, entferntGlockenLesen, entferntGlockenZurueckziehen, ENTFERNT_WIEDER_SCHALTER } from "../../modules/einsatzsteuerung/entferntWieder.js";

const B = "Erfunden, Berta";
const SD = { mitarbeiter: [{ id: "ma-berta", name: B, tel: "+49 000 000000" }] };
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const belegt = () => ({ ...leer(), funktion: "300 SAS", gemeldet: B, maId: "ma-berta" });
function woche(zelle) {
  const b = emptyBlock();
  b.titles[2] = "ERFUNDEN-NORD";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Erfunden" };
  b.pers.push({ perDay: Array(7).fill(null).map((_, i) => (i === 2 ? zelle : leer())) });
  return { tag: "23.11-29.11.26", monday: new Date(2026, 10, 23).toISOString(), blocks: [b] };
}
const mit = (w, zelle) => ({ ...w, blocks: w.blocks.map((b) => ({ ...b, pers: b.pers.map((p) => ({ ...p, perDay: p.perDay.map((z, i) => (i === 2 ? zelle : z)) })) })) });

/** La cloche du retrait, telle que App.jsx `meldeEntfernt` la pose (Kasten 0, mercredi). */
const entferntMelden = (w) => notificationsRepository.sende({ an: "ma:ma-berta", typ: "schicht_entfernt", prioritaet: "kritisch", titel: "Aus Schicht entfernt",
  text: "ERFUNDEN-NORD · Mittwoch — du bist für diesen Einsatz NICHT mehr eingeplant.", ziel: { tab: "plan", wi: 0, weekTag: w.tag, block: 0, tag: 2 } });
const offeneEntfernt = async () => (await notificationsRepository.meldungenVomTyp(["schicht_entfernt"])).filter((n) => n.an === "ma:ma-berta" && !n.zurueckgezogen_am);

beforeEach(async () => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setBestaetigungsTor(null); entferntWiederSetzen(true);   // interrupteur einsatzsteuerung:entfernt_wieder_senden_1121 EIN
  for (const n of await notificationsRepository.meldungenVomTyp(["schicht_entfernt"])) await notificationsRepository.zurueckziehenAlle([n.id]); });
afterEach(() => { entferntWiederSetzen(null); schalterLeserSetzen(null); });

describe("CONF2-3 — retiré après confirmation, puis remis dans la même case", () => {
  it("la case ne redevient pas « bestätigt » sans que l'homme reçoive un nouvel envoi", async () => {
    const am = "2026-11-20T08:00:00.000Z";
    const gesendet = kopieStempeln(woche(belegt()), [B], am);          // « Plan senden » : Berta a sa copie
    const waState = { [wKey(gesendet.tag, B)]: am };
    const e = weekEinsaetze(gesendet).find((x) => x.name === B);
    await bestaetigungRepository.antwort({ tag: gesendet.tag, name: B, schichtKey: sKey(e), snap: schnappschuss(e, gesendet.monday),
      alleSchichten: alleSchichtenVon(gesendet, B), status: "bestaetigt", quelle: "app" });   // elle confirme

    const ohne = mit(gesendet, leer());                                // la Dispo la retire : cloche « NICHT mehr eingeplant »
    expect(weekEinsaetze(ohne).some((x) => x.name === B)).toBe(false);
    await entferntMelden(ohne);
    const wieder = mit(ohne, belegt());                                // … puis la remet à la main, même case

    const { conf, conf2 } = await bestaetigungRepository.list(wieder.tag);
    const e2 = weekEinsaetze(wieder).find((x) => x.name === B);
    const st = (wochenStatus(wieder, conf, conf2).get(e2.id) || {}).st;
    const lage = planSendenLage({ week: wieder, waState, stammdaten: SD, entfernt: await entferntGlockenLesen() });   // comme le bouton
    // Soit la question lui est reposée, soit « Plan senden » le compte : l'un des deux au moins.
    expect({ bestaetigtOhneNeueAntwort: st === "bestaetigt", wirdNeuGesendet: lage.zuSenden.includes(B) })
      .not.toEqual({ bestaetigtOhneNeueAntwort: true, wirdNeuGesendet: false });
  });

  it("témoin : tant qu'elle est retirée, « Plan senden » la compte (case quittée)", async () => {
    const am = "2026-11-20T08:00:00.000Z";
    const gesendet = kopieStempeln(woche(belegt()), [B], am);
    const waState = { [wKey(gesendet.tag, B)]: am };
    const ohne = mit(gesendet, leer());
    const lage = planSendenLage({ week: ohne, waState, stammdaten: SD, eins: weekEinsaetze(gesendet) });
    expect(lage.veraltet).toContain(B);
  });
  it("l'envoi qui la reprend retire la cloche « NICHT mehr eingeplant » de la case où elle est de nouveau — et seulement celle-là", async () => {
    const am = "2026-11-20T08:00:00.000Z";
    const gesendet = kopieStempeln(woche(belegt()), [B], am);
    await entferntMelden(gesendet);
    await notificationsRepository.sende({ an: "ma:ma-berta", typ: "schicht_entfernt", prioritaet: "kritisch", titel: "Aus Schicht entfernt", text: "autre case",
      ziel: { tab: "plan", wi: 0, weekTag: gesendet.tag, block: 0, tag: 4 } });   // vendredi : elle n'y est pas remise
    entferntGlockenZurueckziehen({ week: gesendet, entfernt: await entferntGlockenLesen(), empfaenger: [{ maId: "ma-berta", name: B }] });
    await new Promise((r) => setTimeout(r, 20));
    expect((await offeneEntfernt()).map((n) => n.ziel.tag)).toEqual([4]);
  });

  it("une cloche de retrait plus ANCIENNE que son dernier envoi ne la fait pas compter (elle a déjà reçu le plan d'après)", async () => {
    const gesendet = kopieStempeln(woche(belegt()), [B], "2999-01-01T00:00:00.000Z");
    await entferntMelden(gesendet);
    const lage = planSendenLage({ week: gesendet, waState: { [wKey(gesendet.tag, B)]: "2999-01-01T00:00:00.000Z" }, stammdaten: SD, entfernt: await entferntGlockenLesen() });
    expect(lage.zuSenden).not.toContain(B);
  });
});

describe("CONF2-3 — TÉMOIN de l'interrupteur einsatzsteuerung:entfernt_wieder_senden_1121", () => {
  const szene = async () => {
    const am = "2026-11-20T08:00:00.000Z";
    const gesendet = kopieStempeln(woche(belegt()), [B], am);
    await entferntMelden(gesendet);
    return { w: mit(mit(gesendet, leer()), belegt()), waState: { [wKey(gesendet.tag, B)]: am } };
  };
  for (const wert of [undefined, "", "aus", "ein", true, "AN"]) {
    it(`carte ${JSON.stringify(wert) ?? "absente"} → AUS : aucune cloche lue, « Plan senden » ne la compte pas (l'app d'hier)`, async () => {
      entferntWiederSetzen(null);
      schalterLeserSetzen(() => (wert === undefined ? {} : { [ENTFERNT_WIEDER_SCHALTER]: wert }));
      const { w, waState } = await szene();
      const entfernt = await entferntGlockenLesen();
      expect(entfernt).toBeNull();
      expect(planSendenLage({ week: w, waState, stammdaten: SD, entfernt: entfernt || undefined }).zuSenden).not.toContain(B);
      // même une liste passée à la main ne change rien sous AUS
      expect(planSendenLage({ week: w, waState, stammdaten: SD, entfernt: await notificationsRepository.meldungenVomTyp(["schicht_entfernt"]) }).zuSenden).not.toContain(B);
    });
  }
  it("carte \"an\" → EIN : la cloche est lue, « Plan senden » la compte", async () => {
    entferntWiederSetzen(null);
    schalterLeserSetzen(() => ({ [ENTFERNT_WIEDER_SCHALTER]: "an" }));
    const { w, waState } = await szene();
    expect(planSendenLage({ week: w, waState, stammdaten: SD, entfernt: await entferntGlockenLesen() }).zuSenden).toContain(B);
  });
  it("carte illisible (le lecteur lève) → AUS", async () => {
    entferntWiederSetzen(null);
    schalterLeserSetzen(() => { throw new Error("Karte unlesbar"); });
    expect(await entferntGlockenLesen()).toBeNull();
  });
});
