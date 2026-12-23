// ============================================================
//  23.12.2026 — UN CHANTIER ENTIER, la facture. Trouvé en jouant : une facture de lundi ne pouvait pas être
//  confirmée tant que mardi n'avait pas de LN (le serveur refusait la semaine), une facture ouverte de 870 €
//  se lisait « 0,00 € », et la première Baustelle de la semaine était choisie d'avance.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import "react";
import { renderToStaticMarkup } from "react-dom/server";
import { planungRepository } from "../../../data/repositories/planung.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock } from "../../../lib/woche.js";
import { sSet } from "../../../lib/storage.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../rechnungRepository.js";
import { rechnungZuordnenMitPlan, reTageTeilen, reTageJeZiel, reOffenText } from "../rechnungInsPlan.js";
import { rechnungBetragText, baustelleZurRechnung } from "../rechnung.js";
import { eintragKarte } from "../components/EintragKarte.jsx";
import LnStrukturSicht from "../components/LnStrukturSicht.jsx";

const TAG = "2026-11-02";
const als = (drole) => setVerlaufAkteur(drole ? { name: "Test " + drole, drole } : null);
function woche(lnTage) {
  const b = emptyBlock(); b.titles[0] = "ECRAN-TEST";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  [0, 1, 2].forEach((d) => {
    Object.assign(b.days[d], { uhrzeit: "06:00-18:00", kunde: "DB", anr: "A1", ln: lnTage.includes(d) ? "X" : "" });
    b.pers[0].perDay[d].funktion = "100"; b.pers[0].perDay[d].gemeldet = "M01 Jonas Weber";
  });
  return { tag: TAG, monday: new Date("2026-11-02T12:00:00.000Z"), blocks: [b] };
}
const BOX = { key: `${TAG}|0`, bi: 0, title: "ECRAN-TEST", tage: [0, 1, 2] };
const legen = async (lnTage) => { als("einsatzleiter"); await planungRepository.writeWeek(TAG, woche(lnTage)); als("lnb"); await planungRepository.readWeek(TAG); };
const setzen = () => rechnungZuordnenMitPlan({ e: BOX, nr: "RE-1", betrag: 0, akteur: "LN", manuell: true });

describe("le RE ne va que sur les jours qui ont leur LN", () => {
  beforeEach(async () => {
    await sSet("state:ln", { [`${TAG}|0|0`]: { st: "geprueft" } });
    await sSet(RECHNUNG_ZUORDNUNG_KEY, {});
  });
  afterAll(() => { _readFromFuerBank(null); als(null); });

  it("db:pflichten AN : lundi reçoit le RE, mardi et mercredi attendent et sont nommés", async () => {
    _readFromFuerBank({ "db:pflichten": "ein" });
    await legen([0]);
    const r = await setzen();
    expect(r.ohneLn).toEqual([1, 2]);
    const b = (await planungRepository.readWeek(TAG)).blocks[0];
    expect([b.rechnr, b.days[0].re, b.days[1].re || "", b.days[2].re || ""]).toEqual(["RE-1", "X", "", ""]);
    expect(reOffenText(r.ohneLn)).toBe("RE noch offen: Di, Mi (LN fehlt)");
  });

  it("clé éteinte : tous les jours, comme avant — par le geste direct et par le Zeitraum", async () => {
    _readFromFuerBank({});
    await legen([0]);
    expect((await setzen()).ohneLn).toEqual([]);
    const b = (await planungRepository.readWeek(TAG)).blocks[0];
    expect([0, 1, 2].map((d) => b.days[d].re)).toEqual(["X", "X", "X"]);
    expect((await reTageJeZiel(woche([]), [{ ...BOX, gedeckteTage: [0, 1] }])).get(0)).toEqual({ mit: [0, 1], ohne: [] });
  });

  it("un jour déjà « RE » garde le sien ; un Kasten couvert par un document accepté les reçoit tous", () => {
    _readFromFuerBank({ "db:pflichten": "ein" });
    const b = { days: [{ ln: "X" }, { re: "X" }, {}] };
    expect(reTageTeilen(b, [0, 1, 2])).toEqual({ mit: [0, 1], ohne: [2] });
    expect(reTageTeilen(b, [0, 1, 2], true)).toEqual({ mit: [0, 1, 2], ohne: [] });
  });
  it("rien en attente : aucune phrase", () => expect(reOffenText([])).toBe(""));
});

describe("la facture montre son montant et son chantier", () => {
  it("le netto, pas l'argent reçu ; sans netto l'argent reçu est nommé ; sans rien, « Betrag fehlt »", () => {
    expect(rechnungBetragText({ netto: 870, eingNetto: 0 })).toMatch(/^870,00.€ netto$/);
    expect(rechnungBetragText({ eingNetto: 50 })).toMatch(/^50,00.€ eingegangen$/);
    expect(rechnungBetragText({})).toBe("Betrag fehlt");
  });
  it("le chantier vient de la facture ; deux possibles ou aucun : la personne choisit", () => {
    const L = [{ bi: 0, title: "Fremd" }, { bi: 3, vorschlag: { nr: "RE-1" } }, { bi: 4, kandidaten: [{ nr: "RE-2" }] }, { bi: 5, kandidaten: [{ nr: "RE-2" }] }, { bi: 6, rechnr: "RE-2" }];
    expect(baustelleZurRechnung(L, "RE-1")).toBe(3);
    expect(baustelleZurRechnung(L, "RE-2")).toBe(6);
    expect(baustelleZurRechnung(L.slice(0, 4), "RE-2")).toBe(null);
    expect(baustelleZurRechnung(L, "RE-9")).toBe(null);
    expect(baustelleZurRechnung(L, "")).toBe(null);
  });
});

describe("les mots des cartes", () => {
  const e = { key: "k", d: 0, title: "Probe Nord", kunde: "Kunde Vier", anr: "A1", team: [], needsLn: true, lnStatus: "eingereicht", ap: { name: "AP" } };
  it("un LN eingereicht n'est pas « ohne LN » ; un jour sans LN le reste", () => {
    const ctx = { CHIP: {}, ContactActions: () => null, QuelleChip: () => null, data: { stammdaten: {} }, dateien: {}, alleKlaerungen: [], lnState: {}, week: { tag: TAG } };
    const html = (x) => renderToStaticMarkup(eintragKarte(x, ctx));
    expect(html(e)).toContain("LN noch nicht angenommen");
    expect(html(e)).not.toContain("ohne LN");
    expect(html(e)).not.toContain("Kontakt bei fehlendem LN");
    expect(html({ ...e, lnStatus: "angefordert" })).toContain("ohne LN");
  });
  it("« RE setzen » nomme la Baustelle du jour", () => {
    const html = renderToStaticMarkup(<LnStrukturSicht seg="re" arbeit={[{ ...e, needsLn: false, needsRe: true }]} liste={[]} karte={() => null} mgmt={{ week: null }} week={null} />);
    expect(html).toContain("Probe Nord");
  });
});
