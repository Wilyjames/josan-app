// ============================================================
//  l-revue-b (11.11.2026) — UN SECOND ENVOI REMPLAÇAIT LA FEUILLE DÉJÀ PARTIE.
//
//  CE QUE LA PERSONNE VOYAIT. Le manager envoie le Leistungsnachweis, puis
//  s'aperçoit qu'il a oublié un destinataire et renvoie. C'est le geste normal
//  de cette porte (Q-B1 ⑥ : « la personne oubliée reçoit donc sa cloche »).
//  Mais la porte tirait un PDF NEUF et le rangeait en `ausgabe` — jsPDF date
//  chaque fabrication, donc d'autres octets et une autre empreinte. Comme
//  `praesentierteEmpreinte` retombe sur `ausgabe.empreinte` quand il n'y a pas
//  de freigabe explicite, une signature prise HORS LIGNE sur le terrain
//  revenait en réexamen (« freigabe_geaendert ») parce que le BUREAU avait
//  ajouté un lecteur — alors que rien du contenu n'avait changé. Et le
//  destinataire oublié recevait une autre feuille que ses collègues.
//
//  LA RÈGLE DE LA MAISON, DÉJÀ ÉCRITE DEUX FOIS :
//   · §3.3 — « la version est PARTIE : son contenu est arrêté ici, sans
//     attendre une signature. Une correction ultérieure fera la version
//     suivante. » (le commentaire est dans `versenden` lui-même) ;
//   · BUGS-947/S050-6 — le MÊME motif a été corrigé dans `exportieren` :
//     « un export ne réécrit pas l'empreinte d'une pièce déjà partie … la
//     feuille partie garde la sienne ». `versenden` ne l'avait pas.
//
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const GLOCKE = vi.hoisted(() => ({ lots: [] }));
vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: {
    async sendeAlle(liste) { GLOCKE.lots.push(liste); return liste; },
    async sende(n) { GLOCKE.lots.push([n]); return n; },
  },
}));

const { MEM, setDemo, sGet, sSeriell } = await import("../../storage.js");
const { setVerlaufAkteur, EVENTLOG_KEY } = await import("../../verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../ablage.js");
const { praesentierteEmpreinte } = await import("../ablage.js");
await import("jspdf");
await import("jspdf-autotable");

const GABARIT = {
  id: "P-VORLAGE-REVB", version: "V0.1 (erfunden)", titel: "P-Prüfbogen Musterstadt",
  kopf: [{ feld: "akte", label: "AKTE" }],
  abschnitte: [{ art: "felder", titel: "A. Leistung", felder: [{ feld: "leistung_soll", label: "SOLL" }] }],
  unterschriften: [{ label: "Ort, Datum" }],
};
const A = { name: "Anna Muster", maId: "ma-anna", an: "ma-anna" };
const B = { name: "Berta Muster", maId: "ma-berta", an: "ma-berta" };

async function journal() {
  await sSeriell(EVENTLOG_KEY, async () => null);
  await sSeriell(EVENTLOG_KEY, async () => null);
  return (await sGet(EVENTLOG_KEY, [])).map((e) => e.aktion);
}
const dok = async () => (await sGet(DOKUMENTE_KEY, []))[0];

beforeEach(async () => {
  setDemo(true);
  GLOCKE.lots.length = 0;
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Clara Muster", drole: "disposition" });
  const e = await dokumentAblage.entwurfAnlegen({
    vorlage: GABARIT.id, vorlageVersion: GABARIT.version, akte: "AKTE-REVB", baustelle: "28.09-04.10.26|0",
    zeitraum: { von: "2026-09-28", bis: "2026-10-04" },
    felder: { akte: { wert: "AKTE-REVB", schicht: "plan", herkunft: "Aktenregister" },
      leistung_soll: { wert: "100 m", schicht: "plan", herkunft: "Wochenplan" } },
    von: "Clara Muster",
  });
  expect(e.refus, JSON.stringify(e.refus || {})).toBeFalsy();
});

describe("versenden · la feuille déjà partie ne se refabrique pas au second envoi", () => {
  it("un destinataire oublié reçoit LA MÊME feuille, et l'empreinte présentée ne bouge pas", async () => {
    const un = await dokumentAblage.versenden((await dok()).id, GABARIT, { empfaenger: [A], von: "Clara Muster" });
    expect(un.refus, JSON.stringify(un.refus || {})).toBeFalsy();
    expect(un.gesendet).toBe(1);
    const nach1 = await dok();
    const ausgabe1 = { ...nach1.ausgabe };
    const empreinte1 = praesentierteEmpreinte(nach1);
    expect(ausgabe1.dateiId, "la feuille est rangée").toBeTruthy();

    GLOCKE.lots.length = 0;
    const deux = await dokumentAblage.versenden(nach1.id, GABARIT, { empfaenger: [A, B], von: "Clara Muster" });
    expect(deux.refus, JSON.stringify(deux.refus || {})).toBeFalsy();
    expect(deux.gesendet, "seul le destinataire oublié est sonné").toBe(1);

    const nach2 = await dok();
    expect(nach2.ausgabe.dateiId, "← rouge avant : un PDF neuf remplaçait la feuille partie").toBe(ausgabe1.dateiId);
    expect(nach2.ausgabe.empreinte).toBe(ausgabe1.empreinte);
    expect(praesentierteEmpreinte(nach2), "une signature hors ligne ne repart pas en réexamen").toBe(empreinte1);
    // la cloche du destinataire oublié porte la feuille des autres
    const envoyee = GLOCKE.lots.flat().map((n) => JSON.stringify(n)).join(" | ");
    expect(envoyee).toContain(ausgabe1.dateiId);
    // et le journal le dit, comme `exportieren` le fait (S050-6)
    const spur = (await sGet(EVENTLOG_KEY, [])).filter((x) => x.aktion === "ausgangsdokument_exportiert").pop();
    expect(JSON.stringify(spur || {})).toContain("ausgabeUnveraendert");
  }, 60000);

  it("témoin — le PREMIER envoi range bien sa feuille, et le journal ne dit pas « inchangée »", async () => {
    const un = await dokumentAblage.versenden((await dok()).id, GABARIT, { empfaenger: [A], von: "Clara Muster" });
    expect(un.refus).toBeFalsy();
    const d = await dok();
    expect(d.ausgabe.dateiId).toBeTruthy();
    expect(d.verteilt && d.verteilt.dateiId).toBe(d.ausgabe.dateiId);
    const spur = (await sGet(EVENTLOG_KEY, [])).filter((x) => x.aktion === "ausgangsdokument_exportiert").pop();
    expect(JSON.stringify(spur || {})).not.toContain("ausgabeUnveraendert");
    expect(await journal()).toContain("ausgangsdokument_gesendet");
  }, 60000);

  it("témoin — rien de neuf : second clic aux MÊMES destinataires, rien n'est tiré, rien ne sonne", async () => {
    await dokumentAblage.versenden((await dok()).id, GABARIT, { empfaenger: [A], von: "Clara Muster" });
    const avant = await dok();
    GLOCKE.lots.length = 0;
    const deux = await dokumentAblage.versenden(avant.id, GABARIT, { empfaenger: [A], von: "Clara Muster" });
    expect(deux.wiederholung).toBe(true);
    expect(deux.gesendet).toBe(0);
    expect(GLOCKE.lots.flat().length).toBe(0);
    expect((await dok()).ausgabe.dateiId).toBe(avant.ausgabe.dateiId);
  }, 60000);
});
