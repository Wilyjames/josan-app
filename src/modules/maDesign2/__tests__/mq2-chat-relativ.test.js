// ============================================================
//  08.11 · MA-DESIGN-2b (A, « seed qui ment ») — le seed chat de « Neu in Team » est daté RELATIVEMENT à l'horloge du
//  monde : MA-2 = maintenant − 9 min, le Schicht-Chat et la Dispo = la veille au soir. Jugé par la logique de prod
//  (neuInTeamGemischt, ordre et entrées) et le libellé de 1b (neuZeit), sous DEUX horloges :
//   · monde des images (lun. 09.11, 06:40) → « 06:31 » / « gestern » / « gestern » ;
//   · horloge réelle de ce jour (dim. 08.11, 15:00) et une autre (mar. 01.12, 09:00) → « hh:mm » / gestern / gestern,
//     aucun message daté du futur.
//  Mutant : l'ancien seed en date ABSOLUE (09.11 06:31, 08.11 soir) → sous l'horloge réelle « 09.11. » (le futur), rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { chatPalette } from "../seedPalette.chat.js";
import { neuInTeamGemischt } from "../../maHeute/logic.js";
import { neuZeit } from "../../ma-design/neuInTeamAnzeige.js";
import { CHAT_ABTEILUNGEN } from "../../chat/logic.js";

const ICH = { id: "ma-13", name: "MA-13" };
const WELT = new Date(2026, 10, 9, 6, 40); const ECHT = new Date(2026, 10, 8, 15, 0); const SPAETER = new Date(2026, 11, 1, 9, 0);

/** Les trois entrées de « Neu in Team » (logique de prod) et leurs libellés, pour un seed et une horloge. */
const karte = (c, jetzt) => {
  const a = c.abteilungChat.messages; const l = a[a.length - 1];
  const abteilungen = [{ konvId: "abt", abteilung: CHAT_ABTEILUNGEN.find((x) => x.id === "einsatzleitung"), ungelesen: 0,
    letzteTs: l.ts, letzterText: l.text, letzterVon: l.vonName, vomBuero: !!l.vonRolle, archiviert: false }];
  const e = neuInTeamGemischt({ dispoMsgs: c.msgs, maId: ICH.id, michId: ICH.id, name: ICH.name, abteilungen,
    baustellen: [{ konvId: "b", baustelle: "BS-014", messages: c.schichtChat.messages }] });
  return { wer: e.map((x) => x.wer), zeit: e.map((x) => neuZeit(x.ts, jetzt)), zukunft: e.filter((x) => new Date(x.ts) > jetzt).length };
};
const hhmm = (d) => d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

/** L'ancien seed (fe4a0833f2) : les mêmes messages, en dates absolues. */
const absolut = () => {
  const c = chatPalette(WELT); const am = (t, u) => new Date(`${t}T${u}:00`).toISOString();
  c.schichtChat.messages = c.schichtChat.messages.map((m, i) => ({ ...m, ts: am("2026-11-08", ["17:10", "18:05", "19:20"][i]) }));
  c.abteilungChat.messages = c.abteilungChat.messages.map((m) => ({ ...m, ts: am("2026-11-09", "06:31") }));
  c.msgs = c.msgs.map((m) => ({ ...m, ts: am("2026-11-08", "19:45") }));
  return c;
};

describe("MA-DESIGN-2b · seed chat daté relativement à l'horloge du monde", () => {
  it("horloge du monde (lun. 09.11 06:40) : 06:31 / gestern / gestern, ordre de l'image", () => {
    expect(karte(chatPalette(WELT), WELT)).toEqual({ wer: ["MA-2", "Disposition", "MA-14"], zeit: ["06:31", "gestern", "gestern"], zukunft: 0 });
  });
  it("horloge réelle (dim. 08.11 15:00) et une autre (01.12) : jamais le futur, même lecture", () => {
    for (const j of [ECHT, SPAETER]) {
      expect(karte(chatPalette(j), j)).toEqual({ wer: ["MA-2", "Disposition", "MA-14"], zeit: [hhmm(new Date(j.getTime() - 9 * 60000)), "gestern", "gestern"], zukunft: 0 });
    }
    expect(chatPalette().abteilungChat.messages[0].ts <= new Date().toISOString()).toBe(true);   // par défaut : l'horloge de la page
  });
  it("mutant : seed en date absolue → sous l'horloge réelle, « 09.11. » dans le futur, rouge", () => {
    const m = karte(absolut(), ECHT);
    expect(m.zukunft).toBeGreaterThan(0);
    expect(m.zeit[0]).toBe("09.11.");
    expect(m).not.toEqual(karte(chatPalette(ECHT), ECHT));
    expect(karte(absolut(), WELT).zeit).toEqual(["06:31", "gestern", "gestern"]);   // il ne trompait qu'hors de l'horloge du monde
  });
});
