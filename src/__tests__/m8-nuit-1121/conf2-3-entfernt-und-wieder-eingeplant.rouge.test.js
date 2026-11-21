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
//  BANC ROUGE, sans correctif : le remède touche à state:conf2 ou au juge de
//  l'envoi (M6 ; bestaetigung → OUI de M3). Ne pas fusionner tel quel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { sKey, wKey, schnappschuss, alleSchichtenVon, wochenStatus } from "../../modules/bestaetigung/logic.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { planSendenLage } from "../../modules/einsatzsteuerung/planSenden.js";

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

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setBestaetigungsTor(null); });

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
    const wieder = mit(ohne, belegt());                                // … puis la remet à la main, même case

    const { conf, conf2 } = await bestaetigungRepository.list(wieder.tag);
    const e2 = weekEinsaetze(wieder).find((x) => x.name === B);
    const st = (wochenStatus(wieder, conf, conf2).get(e2.id) || {}).st;
    const lage = planSendenLage({ week: wieder, waState, stammdaten: SD });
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
});
