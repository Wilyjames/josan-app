// ============================================================
//  15.10.2026 (LAUF 4 · K1) — UNE CLOCHE QUI TOMBE NE DÉ-ÉCRIT PAS UN MESSAGE.
//
//  LIGNE REÇUE DE LA COORDINATION : `D-PORTE-CASSE-A-VIDE` sur
//  `chatRepository.dispoSenden` (`chat/repository.js:784`), 2 gestes.
//
//  LA LIGNE NOMME MAL SON DÉFAUT, ET C'EST MESURÉ AVANT D'ÊTRE DIT : appelée
//  SANS AUCUN argument, cette porte ne lève pas — `dispoSenden()` rend
//  `{ verboten: "keinRecht" }`, proprement. Le vrai défaut est ailleurs, et la
//  preuve du banc le dit mot pour mot (`BEWEIS-BANC-2026-12-13.jsonl`, geste
//  `2026-12-13|einsatzleiter|chat-antwort|B08-anfahrt-M10#woche3`) :
//
//      « l'oracle attend « ok », le banc obtient « refus » :
//        (empfaenger || []).map is not a function »
//
//  L'APPELANT NOMMAIT UN SEUL DESTINATAIRE PAR SON ID (`empfaenger: ma.id`,
//  une CHAÎNE), là où l'écran passe une LISTE de personnes. Et la porte se
//  gardait de l'ABSENCE (`empfaenger || []`) sans se garder de la FORME : deux
//  prédicats voisins lus l'un pour l'autre — « rien » n'est pas « pas une
//  liste ».
//
//  ET LE DOMMAGE N'EST PAS UN TROU DE ROBUSTESSE D'UNE LIGNE : la levée tombe
//  APRÈS `fassadeSenden`, donc LE MESSAGE EST DÉJÀ ÉCRIT. L'écran attrape
//  l'exception et dit à l'homme « Die Nachricht konnte nicht gesendet werden. »
//  — un message envoyé, annoncé perdu, et personne de prévenu.
//
//  DEUX CHOSES À TENIR, ET LA SECONDE EST UNE PROMESSE DE LA MAISON :
//   ① la porte accepte qu'on lui nomme UN destinataire (id nu ou personne),
//     comme elle accepte déjà qu'on ne lui en nomme aucun ;
//   ② `laeuteAlle` est documentée « best-effort, jamais fatal à l'envoi » et
//     son `try` ne couvrait que l'ÉMISSION du lot, pas sa FABRICATION — la
//     garde existait, elle était d'un cran trop tard. AUCUNE donnée de cloche,
//     quelle qu'elle soit, ne doit dé-écrire un message écrit.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { chatRepository } from "../repository.js";
import { abteilungKonvId } from "../logic.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { CHAT_NACHRICHT_TYP } from "../../notifications/ereignisse.js";

const KONV = () => abteilungKonvId("einsatzleitung", "Tobias Reim");
const BUERO = { drole: "einsatzleiter", schreibRechte: null };
const boite = async (id) => (await notificationsRepository.list({ art: "ma", id }))
  .filter((n) => n.typ === CHAT_NACHRICHT_TYP);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  // `setDemo(false)` : le fil ET la cloche vivent dans MEM, donc un effacement
  // de MEM remet vraiment le banc a zero (en demo, les avis se relisent d un
  // jeu seme ailleurs et le cas ④ heritait de la cloche du cas ③).
  setDemo(false);
  setVerlaufAkteur({ name: "Sabine Einsatz", rolle: "einsatzleiter" });
});
afterEach(() => { setVerlaufAkteur(null); });

describe("K1 · dispoSenden — nommer UN destinataire ne casse pas la porte", () => {
  it("① un id NU (la forme de l'appelant du banc) : le message passe ET la cloche part à cet homme", async () => {
    const konvId = KONV();
    const r = await chatRepository.dispoSenden(konvId,
      { text: "Anfahrt ist frei.", vonName: "Sabine Einsatz" },
      { ...BUERO, empfaenger: "m10" });
    expect(r && r.msg, "le message est rendu à l'appelant, pas une exception").toBeTruthy();
    expect((await chatRepository.nachrichten(konvId)).map((m) => m.text)).toEqual(["Anfahrt ist frei."]);
    expect(await boite("m10"), "l'homme nommé est prévenu").toHaveLength(1);
  });

  it("② une donnée de cloche qui LÈVE à la fabrication ne dé-écrit pas le message", async () => {
    const konvId = KONV();
    // Générique, et indépendant du cas ① : la lecture de `id` jette. Rien de ce
    // qu'un appelant met dans `empfaenger` ne doit coûter le message.
    const piege = [{ get id() { throw new Error("cette donnée est impossible"); } }];
    let gelevee = null, r = null;
    try {
      r = await chatRepository.dispoSenden(konvId,
        { text: "Schranke ist zu.", vonName: "Sabine Einsatz" },
        { ...BUERO, empfaenger: piege });
    } catch (e) { gelevee = e; }
    expect(gelevee, "une cloche tombée ne remonte pas en exception : `laeuteAlle` promet « jamais fatal à l'envoi »").toBeNull();
    expect(r && r.msg, "le message écrit est rendu").toBeTruthy();
    expect((await chatRepository.nachrichten(konvId)).map((m) => m.text)).toEqual(["Schranke ist zu."]);
  });

  it("③ la forme de l'ÉCRAN ne change pas d'un cheveu : liste de personnes, trous compris", async () => {
    const konvId = KONV();
    // `partnerAus` rend `null` quand il ne reconnaît pas le nom : l'écran passe
    // donc des trous, et la porte les écartait déjà. Elle le fait encore.
    await chatRepository.dispoSenden(konvId,
      { text: "Treffpunkt 05:30", vonName: "Sabine Einsatz" },
      { ...BUERO, empfaenger: [{ id: "m10" }, null, { id: "m11" }, { id: "" }] });
    expect(await boite("m10")).toHaveLength(1);
    expect(await boite("m11")).toHaveLength(1);
    expect(await boite(""), "un trou ne sonne nulle part").toHaveLength(0);
  });

  it("④ et AUCUN destinataire reste AUCUN destinataire — la tolérance n'a rien ouvert", async () => {
    const konvId = KONV();
    const r = await chatRepository.dispoSenden(konvId,
      { text: "Notiz für die Akte", vonName: "Sabine Einsatz" }, { ...BUERO });
    expect(r && r.msg).toBeTruthy();
    expect(await boite("m10")).toHaveLength(0);
    // Et la porte sans droit refuse toujours AVANT d'écrire quoi que ce soit.
    expect(await chatRepository.dispoSenden(konvId, { text: "Ich mische mich ein." },
      { drole: "kraftstoff", empfaenger: "m10" })).toEqual({ verboten: "keinRecht" });
  });
});
