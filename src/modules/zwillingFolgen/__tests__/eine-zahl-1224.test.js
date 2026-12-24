// ============================================================
//  24.12.2026 · T2 (ordre COORD 18:55) — UN SEUL MOTEUR, UN SEUL NOMBRE. La ligne « avant le geste » (zwillingFolgen, simkern dans l'app) et
//  « Was passiert, wenn … ausfällt? » de Wily (planspielFassung/josan/antwort.js, LE fichier de calcul que la page sert, bâti depuis le simkern)
//  reçoivent le même monde inventé (_woche.js) et la même absence, d'aujourd'hui à dimanche : les heures, le nombre de Schichten et ce qui
//  reste ouvert après le meilleur remplacement sont les mêmes, cas par cas. Données INVENTÉES ; rien n'est lu ni écrit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { _readFromFuerBank, readFromKarte } from "../../../data/backendFlag.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../v2/anschluss/werkzeugTor.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../fuhrpark/logic.js";
import { sitzplaetze } from "../../fahrgemeinschaft/logic.js";
import { weltLesen, scheinVon } from "../../planspiel1215/host/plan1222/simkern/lesen.js";
import { rechnen } from "../../planspiel1215/host/plan1222/simkern/index.js";
import { voll, DI, MO, SO, IDS, KARTE } from "../../planspiel1215/host/plan1222/simkern/__tests__/_woche.js";
import { kernSchalter, KERN_SCHALTER } from "../../planspielFassung/direkt/kern/schalter.js";
import { kernWelt, scheinZeiten } from "../../planspielFassung/direkt/kern/welt.js";
import { berlinMinuten } from "../../v2/kern/zeit.js";
import { antwortAus } from "../../planspielFassung/josan/antwort.js";
import { werkNeu } from "../../planspielFassung/josan/__tests__/_werk.js";
import { ereignisseAus } from "../ereignis.js";
import { folgenSicht } from "../sicht.js";

const alleAn = Object.fromEntries(KERN_SCHALTER.map((k) => [k, /^(funktion|plan|plansperre)\.|av02/.test(k) ? "ein" : "an"]));
const W = werkNeu();
beforeAll(() => v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze }));
afterAll(() => { W.halt(); _readFromFuerBank({}); _werkzeugeLeeren(); });

/** Le monde inventé sous ses deux formes : l'état de l'app (la ligne) et Z_kern (la page et Wily), comme direkt/bauer/kern.js le bâtit. */
function welten(karte) {
  _readFromFuerBank(karte);
  const st = voll(), w = weltLesen(st, [MO]), jetzt = berlinMinuten(DI, "06:00"), namen = Object.fromEntries(w.namen);
  const roh = { welt: { ...w.welt, schalter: kernSchalter(readFromKarte()) }, namen, fremd: w.fremd, schein: scheinZeiten(IDS, (id, t) => scheinVon(st, t)(id), [...w.welt.engagements.map((e) => e.segment.bis), berlinMinuten(SO, "23:59")]), mehrdeutig: [...w.mehrdeutig], nichtGelesen: w.nichtGelesen };
  const D1 = { ma: IDS.map((id) => ({ n: namen[id] || id })), bs: [], o: [] };
  const kern = JSON.parse(JSON.stringify(kernWelt(roh, { heute: DI, jetzt, wk: "x", haeuser: D1, kennung: {}, stamm: IDS.map((id) => ({ id })), tarif: {} })));
  return { st, jetzt, namen, b: { D1, kern } };
}
const zahlen = (t) => ({ std: (/([\d.,]+) Std\./.exec(t) || [])[1] || null, schichten: (/in (\d+) Schicht/.exec(t) || [])[1] || null, rest: (/Davon bleib(?:t nichts|en ([\d.,]+) Std\.) offen/.exec(t) || [null])[0] });

describe("T2 · la ligne et Wily : un seul moteur, un seul nombre", () => {
  let faelle = 0; const mitZahl = [];
  for (const [name, karte] of [["clés éteintes", KARTE], ["clés allumées", { ...KARTE, ...alleAn }]]) {
    for (const p of IDS) it(`${name} · ${p} fällt aus (heute bis Sonntag) : mêmes heures, mêmes Schichten, même reste`, async () => {
      const { st, jetzt, namen, b } = welten(karte), wer = namen[p] || p;
      // la ligne : le geste « Urlaub genehmigen » de l'écran, joué par le simkern de l'app
      const q = ereignisseAus("urlaub", { antrag: { id: "a", name: wer, maId: p, von: DI, bis: SO } });
      const zeile = folgenSicht(rechnen({ stand: st, heute: DI, jetzt, wege: null, gruppen: null, huellen: null, ln: null, katalog: null }, q.ereignisse));
      // Wily : la question, jouée par le fichier de calcul de la page
      const a = await antwortAus({ art: "wenn", wer }, b, (f) => W.frage(b, f), { heute: DI });
      expect(a && a.art).toBe("antwort");
      const satz = a.saetze[0].text;
      if (zeile.art === "ruhig" || !/reißt das/.test(satz)) {   // rien ne s'ouvre : les deux le disent, aucun nombre d'un côté seulement
        expect([p, zeile.art === "ruhig" || /schon offen/.test(zeile.satz), /keine (neue offene )?Schicht|wird nichts offen|fehlt die Person/.test(satz)]).toEqual([p, true, true]);
      } else {
        expect([p, zahlen(zeile.satz)]).toEqual([p, zahlen(satz)]);
        expect(zahlen(satz).std).not.toBeNull(); mitZahl.push(`${p}: ${zeile.satz} | ${satz}`);
      }
      faelle += 1;
    }, 60000);
  }
  it("dix cas au moins ont été joués, dont des cas où des heures s'ouvrent vraiment", () => { expect(faelle).toBeGreaterThanOrEqual(10); expect(mitZahl.length).toBeGreaterThanOrEqual(8); });
});
