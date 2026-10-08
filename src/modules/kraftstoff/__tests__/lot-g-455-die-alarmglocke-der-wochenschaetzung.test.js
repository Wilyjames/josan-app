// ============================================================
//  LOT G DU 455 . L ALERTE KRAFTSTOFF SONNE DANS LA FILE DES CLOCHES.
//
//  Decision de la coordination apres le lot Kraftstoff (416 et 419) : quand un
//  Tankgeld est LIBERE (`annehmen`) et que la ligne de la semaine passe le seuil
//  reglable, le profil Kraftstoff l apprend dans la file des cloches. Rien n est
//  bloque (reponse ④). Cle : `ks-schaetzung:<semaine>:<maId>`.
//
//  Le banc rejoue le geste dans l ordre ou l ecran le vit : la semaine est
//  calculee AVANT la liberation (rien ne sonne), la demande est acceptee, la
//  semaine est recalculee (l avis sonne), la Freigabe est corrigee a la baisse
//  (l avis s en va).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import {
  wochenVerbrauch, verbrauchAlarmGlocken, ksSchaetzGlockenId, ksSchaetzPraefixDerWoche,
  KS_SCHAETZ_PRAEFIX, KS_SCHAETZ_EMPFAENGER, VERBRAUCH_PRUEF_TYP,
} from "../verbrauchSchaetzung.js";
import { matrixSchreiben, MATRIX_ART, LAGE } from "../../einsatzsteuerung/logic.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
});

const MA = [
  { id: "ma-1", name: "Anna Fahrer", start: "Hauptstr. 1, 67346 Speyer" },
  { id: "ma-2", name: "Bert Ohneauto", start: "Ringstr. 2, 68159 Mannheim" },
];
const BAU = "Bahnhofstr. 5, 76131 Karlsruhe";
const tagX = (gemeldet, maId, auto = "X") => ({ gemeldet, maId, auto, funktion: "SAKRA" });
function woche() {
  const leer = {};
  return {
    tag: "KW41-2026", monday: "2026-10-05",
    blocks: [{
      titles: ["Karlsruhe Hbf", "", "", "", "", "", ""], addr: BAU,
      days: [{ uhrzeit: "06:00-14:00", status: "Erfolgreich" }, { uhrzeit: "06:00-14:00", status: "Erfolgreich" }, leer, leer, leer, leer, leer],
      pers: [{ perDay: [tagX("Anna Fahrer", "ma-1"), tagX("Anna Fahrer", "ma-1"), {}, {}, {}, {}, {}] }],
    }],
  };
}
const matrixMit = (von, km) => matrixSchreiben({}, { art: MATRIX_ART.MA_BAU, von, nach: BAU },
  { km, lage: LAGE.BERECHNET || "berechnet", quelle: "test", am: "2026-10-01" });
const FZ = [{ id: "fz-1", kennzeichen: "SP-JS 1", mitarbeiterId: "ma-1", verbrauch: 6 }];
const basis = { week: woche(), mitarbeiter: MA, matrix: matrixMit(MA[0].start, 50), fahrzeuge: FZ, preisEurL: 2 };
// Annas Schaetzung : 24 EUR. Seuil 20 % : alles ueber 28,80 EUR ausgezahlt sonne.
const ANFRAGE = (betrag) => ({ id: "a1", maId: "ma-1", name: "Anna Fahrer", status: "angenommen",
  schichtId: "KW41-2026_0_0_0", betragFreigegeben: betrag });
const alleKs = async () => (await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" }))
  .filter((n) => n.typ === VERBRAUCH_PRUEF_TYP);

/** Le geste de l ecran : emettre le lot, puis balayer chaque semaine sous SON prefixe. */
async function sentinelle(wochen) {
  const g = verbrauchAlarmGlocken(wochen);
  if (g.lot.length) await notificationsRepository.sendeAlle(g.lot);
  for (const w of g.jeWoche)
    await notificationsRepository.raeumeAuf({ praefix: w.praefix, typen: [VERBRAUCH_PRUEF_TYP], sollIds: w.sollIds });
  return g;
}

describe("la cle et le lecteur", () => {
  it("une semaine, une personne (son identifiant, jamais son nom), un lecteur", () => {
    expect(ksSchaetzGlockenId("KW41-2026", "ma-1")).toBe("ks-schaetzung:KW41-2026:ma-1");
    expect(ksSchaetzGlockenId("KW41-2026", "ma-1").startsWith(ksSchaetzPraefixDerWoche("KW41-2026"))).toBe(true);
    expect(ksSchaetzPraefixDerWoche("KW41-2026").startsWith(KS_SCHAETZ_PRAEFIX)).toBe(true);
    expect(KS_SCHAETZ_EMPFAENGER).toEqual(["kraftstoff"]);
  });
});

describe("la liberation d un Tankgeld fait sonner la file des cloches", () => {
  it("sous le seuil : rien ne sonne ; la semaine est dite lue, sans alerte", async () => {
    const w = wochenVerbrauch({ ...basis, anfragen: [ANFRAGE(20)] });
    const g = await sentinelle([w]);
    expect(g.lot).toEqual([]);
    expect(g.jeWoche).toEqual([{ weekTag: "KW41-2026", praefix: "ks-schaetzung:KW41-2026:", sollIds: [] }]);
    expect(await alleKs()).toHaveLength(0);
  });

  it("la demande est acceptee et passe le seuil : l avis sonne chez le profil Kraftstoff", async () => {
    await sentinelle([wochenVerbrauch({ ...basis, anfragen: [] })]);
    expect(await alleKs()).toHaveLength(0);
    const nachher = wochenVerbrauch({ ...basis, anfragen: [ANFRAGE(30)] });
    const g = await sentinelle([nachher]);
    expect(g.lot).toHaveLength(1);
    const liste = await alleKs();
    expect(liste).toHaveLength(1);
    expect(liste[0].id).toBe("ks-schaetzung:KW41-2026:ma-1");
    expect(liste[0].prioritaet).toBe("warnung");
    expect(liste[0].text).toContain("Anna Fahrer");
    expect(liste[0].text).toContain("30,00");
    expect(liste[0].text).toContain("24,00");
    expect(liste[0].text).toContain("+25");
  });

  it("recalculer la meme semaine REMPLACE l avis, il ne l empile pas", async () => {
    const w = wochenVerbrauch({ ...basis, anfragen: [ANFRAGE(30)] });
    await sentinelle([w]);
    await sentinelle([w]);
    expect(await alleKs()).toHaveLength(1);
  });

  it("la Freigabe corrigee sous le seuil : l avis s en va (§11.1)", async () => {
    await sentinelle([wochenVerbrauch({ ...basis, anfragen: [ANFRAGE(30)] })]);
    expect(await alleKs()).toHaveLength(1);
    await sentinelle([wochenVerbrauch({ ...basis, anfragen: [ANFRAGE(25)] })]);
    expect(await alleKs()).toHaveLength(0);
  });

  it("le balayage d une semaine ne retire pas l avis d une AUTRE semaine", async () => {
    await notificationsRepository.sende({ id: ksSchaetzGlockenId("KW40-2026", "ma-1"),
      an: "dispo:kraftstoff", typ: VERBRAUCH_PRUEF_TYP, titel: "ancienne", text: "x" });
    await sentinelle([wochenVerbrauch({ ...basis, anfragen: [ANFRAGE(20)] })]);
    const ids = (await alleKs()).map((n) => n.id);
    expect(ids).toEqual(["ks-schaetzung:KW40-2026:ma-1"]);
  });

  it("une ligne sans identifiant de personne ne sonne pas, et se compte", () => {
    const w = wochenVerbrauch({ ...basis, anfragen: [ANFRAGE(30)] });
    const ohne = { ...w, zeilen: w.zeilen.map((z) => ({ ...z, maId: "" })) };
    const g = verbrauchAlarmGlocken([ohne]);
    expect(g.lot).toEqual([]);
    expect(g.ohneId).toBe(1);
  });

  it("une estimation incomplete ne sonne pas : un trou n est pas un depassement", () => {
    const w = wochenVerbrauch({ ...basis, matrix: {}, anfragen: [ANFRAGE(300)] });
    expect(verbrauchAlarmGlocken([w]).lot).toEqual([]);
  });
});

describe("l hote : l alerte de tete du Leitstand porte l emission ET la sortie", () => {
  const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "components");
  const quelle = readFileSync(join(ROOT, "VerbrauchWoche.jsx"), "utf8");
  it("elle emet le lot, puis balaie chaque semaine sous son prefixe, apres lecture des sources", () => {
    expect(quelle).toContain("verbrauchAlarmGlocken(wochen");
    expect(quelle).toContain("notificationsRepository.sendeAlle(g.lot)");
    expect(quelle).toContain("notificationsRepository.raeumeAuf({ praefix: w.praefix");
    // `wochen` vaut null tant qu une source n est pas lue : l effet sort avant d emettre ou de retirer
    expect(quelle).toMatch(/if \(!wochen\) return;/);
  });
});
