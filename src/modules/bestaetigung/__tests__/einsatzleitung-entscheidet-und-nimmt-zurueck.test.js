// ============================================================
//  12.10.2026 — CE QUE L'EINSATZLEITUNG A DÉCIDÉ NE PARAÎT PLUS À FAIRE,
//  ET SE REPREND.
//
//  Proprietaire : « quand l'Einsatzleiter bestätigen ou refuse, la proposition
//  doit diminuer et être enlevée ; on doit voir les bestätigt et les non
//  bestätigt ; le chemin retour doit pouvoir se faire ; la proposition
//  traitée ne doit pas paraître comme si elle était non traitée ».
//
//  Mesuré à l'écran avant correction : un refus saisi par l'Einsatzleiter
//  laissait le Mitarbeiter dans « Wer hat nicht bestätigt » (« abgelehnt —
//  Ersatz nötig »), le badge ne bougeait pas, et aucun geste ne reprenait
//  une décision.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { bestaetigungRepository, rueckRepository, CONF_KEY, RUECK_KEY } from "../repository.js";
import { sKey, wKey, schnappschuss, wochenStatus } from "../logic.js";
import { unbestaetigteZeilen, neueRueckmeldung, nimmRueckZurueck, zuruecknehmbar } from "../rueck.js";
import { rueckmeldungZuruecknehmen, projektionAus } from "../befehle.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

function woche() {
  const b = emptyBlock();
  b.titles[1] = "Mannheim Rbf";
  b.days[1] = { ...b.days[1], uhrzeit: "06:00-16:00", kunde: "InfraGo", status: "", tp: "" };
  for (const who of ["Linus Tannreich", "Sverre Morgental"]) {
    const row = mkPers();
    row.perDay[1] = { funktion: "200 ARB", gemeldet: who, abgerechnet: "", auto: "" };
    b.pers.push(row);
  }
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}
const einsatzVon = (w, name) => weekEinsaetze(w).find((e) => e.name === name);
const karte = async (w) => {
  const d = await bestaetigungRepository.list(w.tag);
  return wochenStatus(w, d.conf, d.conf2);
};
const namen = async (w) => unbestaetigteZeilen(w, await karte(w), {}).map((z) => z.name);

// La Schicht est passée (juillet) : l'Einsatzleitung inscrit avec motif et canal.
async function entscheide(w, name, antwort) {
  const r = await rueckRepository.erfassen(neueRueckmeldung({
    tag: w.tag, name, umfang: "woche", antwort, grund: "telefonisch", quelle: "telefon",
    erfasstVon: "Nadine Roth" }), { week: w });
  await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "Nadine Roth" });
  return r.id;
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("la liste à traiter ne garde pas ce que l'Einsatzleitung a décidé", () => {
  it("un refus inscrit par l'Einsatzleitung quitte « Wer hat nicht bestätigt »", async () => {
    const w = woche();
    expect(await namen(w)).toContain("Linus Tannreich");
    await entscheide(w, "Linus Tannreich", "abgelehnt");
    expect(await namen(w)).not.toContain("Linus Tannreich");
    // …mais il reste un refus : le plan le montre rouge.
    expect((await karte(w)).get(einsatzVon(w, "Linus Tannreich").id).st).toBe("abgelehnt");
  });

  it("le refus donné par le Mitarbeiter lui-même reste à traiter (S-002)", async () => {
    const w = woche();
    const e = einsatzVon(w, "Sverre Morgental");
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Sverre Morgental", schichtKey: sKey(e),
      status: "abgelehnt", grund: "krank", snap: schnappschuss(e, w.monday) });
    const z = unbestaetigteZeilen(w, await karte(w), {}).find((x) => x.name === "Sverre Morgental");
    expect(z && z.abgelehnt).toHaveLength(1);
  });
});

describe("le chemin retour d'une décision", () => {
  it("reprendre un accord remet le refus que le Mitarbeiter avait donné, à l'identique", async () => {
    const w = woche();
    const e = einsatzVon(w, "Sverre Morgental");
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Sverre Morgental", schichtKey: sKey(e),
      status: "abgelehnt", grund: "krank", snap: schnappschuss(e, w.monday) });
    const id = await entscheide(w, "Sverre Morgental", "bestaetigt");
    expect((await karte(w)).get(e.id).st).toBe("bestaetigt");
    const rueck = (await sGet(RUECK_KEY, [])).find((r) => r.id === id);
    expect(zuruecknehmbar(rueck)).toBe(true);

    const res = await rueckRepository.zuruecknehmen({ id, week: w, entschiedenVon: "Nadine Roth", grund: "TRAIN 4, essai : Entscheidung zu frueh festgehalten" });
    expect(res.wiederhergestellt).toEqual([sKey(e)]);
    const st = (await karte(w)).get(e.id);
    expect(st).toMatchObject({ st: "abgelehnt", grund: "krank" });
    expect(st.stellvertretend).toBeFalsy();
    expect(await namen(w), "son refus redevient à traiter").toContain("Sverre Morgental");
    const danach = (await sGet(RUECK_KEY, [])).find((r) => r.id === id);
    expect(danach.st).toBe("zurueckgenommen");
    expect(zuruecknehmbar(danach), "une décision reprise ne se reprend pas deux fois").toBe(false);
  });

  it("reprendre une décision sans réponse d'avant remet la Schicht à « offen »", async () => {
    const w = woche();
    const id = await entscheide(w, "Linus Tannreich", "abgelehnt");
    await rueckRepository.zuruecknehmen({ id, week: w, entschiedenVon: "Nadine Roth", grund: "TRAIN 4, essai : Entscheidung zu frueh festgehalten" });
    expect((await karte(w)).get(einsatzVon(w, "Linus Tannreich").id).st).toBe("offen");
    expect(await namen(w)).toContain("Linus Tannreich");
  });

  it("une réponse donnée APRÈS la décision n'est pas écrasée par le retour", () => {
    const rueck = { id: "wr-1", angewendet: ["b0:t1:p0"], vorher: { "b0:t1:p0": null } };
    const neuer = { st: "bestaetigt", ts: "2026-07-20T08:00:00Z", quelle: "app" };
    const { schichten, wiederhergestellt, uebersprungen } =
      nimmRueckZurueck({ "b0:t1:p0": neuer }, rueck);
    expect(schichten["b0:t1:p0"]).toBe(neuer);
    expect(wiederhergestellt).toEqual([]);
    expect(uebersprungen).toEqual(["b0:t1:p0"]);
  });

  it("la marque v1 « semaine verte » posée par la décision ne garde pas l'homme vert après le retour", async () => {
    const w = woche();
    const e = einsatzVon(w, "Sverre Morgental");
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Sverre Morgental", schichtKey: sKey(e),
      status: "abgelehnt", grund: "krank", snap: schnappschuss(e, w.monday) });
    const id = await entscheide(w, "Sverre Morgental", "bestaetigt");
    // ce que l'écran fait après une validation (`projiziere`, écrivain v1)
    MEM[CONF_KEY] = { [wKey(w.tag, "Sverre Morgental")]: new Date(Date.now() + 1000).toISOString() + "|whatsapp" };
    const { auswirkungen } = await rueckmeldungZuruecknehmen({ week: w, drole: "einsatzleiter",
      id, entschiedenVon: "Nadine Roth", grund: "TRAIN 4, essai : Marke v1 muss fallen" });
    expect(projektionAus(auswirkungen), "l'écran doit retirer la marque v1").toBe(false);
  });

  it("le retour laisse sa ligne au Verlauf", async () => {
    const w = woche();
    const id = await entscheide(w, "Linus Tannreich", "bestaetigt");
    await rueckRepository.zuruecknehmen({ id, week: w, entschiedenVon: "Nadine Roth", grund: "TRAIN 4, essai : Entscheidung zu frueh festgehalten" });
    const spur = JSON.stringify(MEM);
    expect(spur).toContain("whatsapp_rueckmeldung_zurueckgenommen");
  });
});
