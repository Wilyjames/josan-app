// ============================================================
//  08.11 · MA-DESIGN-2b (A 10:15Z) — « Neu in Team » du monde palette (dk-heute.png : 3 entrées, « 3 ungelesen »),
//  par les MÊMES sources que NeuInTeamQuellen / neuInTeamDaten et la logique de prod neuInTeamGemischt :
//   · Abteilung Einsatzleitung (chat:konv:<abteilungKonvId("einsatzleitung", MA-13)>, vonRolle → vomBuero), lu ;
//   · Disposition (msgs, from "dispo", maId ma-13), lu (rm) ;
//   · Schicht-Chat BS-014 : dernier message des collègues = MA-14, 3 non lus.
//  Ordre de l'image : MA-2 · Einsatzleitung (06:31) > Disposition (gestern) > MA-14 · BS-014 (gestern).
//  Mutants : Dispo non lue → 4 ungelesen ; Abteilung sans vonRolle → l'entrée disparaît.
// ============================================================
import { describe, it, expect } from "vitest";
import { versenPlan } from "../paletteVersen.js";
import { paletteWelt } from "../../ma-design/seedPalette.js";
import * as plan from "../seedPalette.plan.js";
import * as stunden from "../seedPalette.stunden.js";
import * as chat from "../seedPalette.chat.js";
import { abteilungKonvId, chatBilanz, CHAT_ABTEILUNGEN } from "../../chat/logic.js";
import { CHAT_KONV_KEY } from "../../chat/repository.js";
import { neuInTeamGemischt, teamUngelesenSumme } from "../../maHeute/logic.js";

const ICH = { id: "ma-13", name: "MA-13" };
const welt = () => paletteWelt({ stammdaten: {} }, { "../maDesign2/seedPalette.plan.js": plan, "../maDesign2/seedPalette.stunden.js": stunden, "../maDesign2/seedPalette.chat.js": chat });

/** Ce que meineAbteilungsFaeden rend pour un magasin (mêmes champs). */
const faden = (konvId, store) => {
  const msgs = store.messages; const l = msgs[msgs.length - 1];
  return { konvId, abteilung: CHAT_ABTEILUNGEN.find((a) => a.id === "einsatzleitung"), ungelesen: chatBilanz({ messages: msgs }, ICH.id).ungelesen,
    letzteTs: l.ts, letzterText: l.text, letzterVon: l.vonName || l.vonRolle || "", vomBuero: !!l.vonRolle, archiviert: false };
};
const lage = (w, mutiere = (x) => x) => {
  const p = versenPlan(w);
  const abtKey = CHAT_KONV_KEY(abteilungKonvId("einsatzleitung", ICH.name));
  const abt = p.find(([k]) => k === abtKey); const sch = p.find(([k]) => k.startsWith("chat:konv:b_"));
  const a = mutiere({ abt: abt && abt[1](null), sch: sch && sch[1](null), msgs: w.demoStates.msgs });
  const abteilungen = a.abt ? [faden(abt[0], a.abt)] : [];
  const eintraege = neuInTeamGemischt({ dispoMsgs: a.msgs, maId: ICH.id, michId: ICH.id, name: ICH.name, abteilungen,
    baustellen: [{ konvId: sch[0].slice("chat:konv:".length), baustelle: "BS-014", messages: a.sch.messages }] });
  const dispoUngelesen = a.msgs.filter((m) => m.maId === ICH.id && m.from === "dispo" && !m.rm).length;
  const ungelesen = teamUngelesenSumme({ dispo: dispoUngelesen, schichten: { x: chatBilanz(a.sch, ICH.id).ungelesen }, abteilungen });
  return { eintraege, ungelesen, abtKey, abt };
};

describe("MA-DESIGN-2b · Neu in Team du monde palette (dk-heute.png)", () => {
  it("3 entrées dans l'ordre de l'image, 3 ungelesen", () => {
    const { eintraege, ungelesen, abt } = lage(welt());
    expect(abt).toBeTruthy();
    expect(eintraege.map((e) => [e.art, e.wer, e.wo])).toEqual([
      ["abteilung", "MA-2", "Einsatzleitung"], ["dispo", "Disposition", ""], ["baustelle", "MA-14", "BS-014"]]);
    expect(eintraege[0].text).toBe("Sperrpause ab 07:20 bestätigt. Gleis 4 bleibt befahren, Posten bitte ständig besetzt.");
    expect(eintraege[1].text).toBe("Bitte bis morgen 12:00 deine Verfügbarkeit für KW 48 angeben.");
    expect(eintraege[2].text).toBe("Ich bringe die zweite Warnleuchten-Kiste mit.");
    expect(ungelesen).toBe(3);
  });
  it("mutants : Dispo non lue → 4 ; Abteilung sans vonRolle → l'entrée disparaît", () => {
    const m1 = lage(welt(), (a) => ({ ...a, msgs: a.msgs.map((m) => ({ ...m, rm: false })) }));
    expect(m1.ungelesen).toBe(4);
    const m2 = lage(welt(), (a) => ({ ...a, abt: { ...a.abt, messages: a.abt.messages.map(({ vonRolle, ...m }) => (vonRolle, m)) } }));
    expect(m2.eintraege.map((e) => e.art)).not.toContain("abteilung");
  });
  it("hors monde palette : rien n'est versé", () => {
    expect(versenPlan({ demoStates: chat.chatPalette() })).toEqual([]);
  });
});
