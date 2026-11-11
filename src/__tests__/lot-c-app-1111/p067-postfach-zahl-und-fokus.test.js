// P067-3 / P057-1 — « Jetzt erledigen » disait « Alle Nachrichten gelesen » alors que Team › Postfach
// portait « 1 ungelesen » : `unread` ne lisait que l'ancien `state:msgs`. Attendu : ancien compte + le
// chiffre de la pastille Postfach (usePostfachUngelesen, même drole et même id de lecture que KommTeam).
// P067-2 — la cloche « Neue Nachricht » posait `chatZiel`, que l'écran Team ne recevait pas : attendu,
// <TeamChat> reçoit `fokusKonvId={chatZiel}` et le vide par `onFokusVerbraucht`.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren, jsxElement, jsxAusfuehren, APP } from "./_app.js";

const z = zeile('m.from==="ma"&&!m.rd&&topics.includes(msgTopic(m))&&!vorStichtag(m.ts)).length;');
function unread({ post, msgs = [], dispoIchId = "d-7", kontoId = "k-1" }) {
  const rufe = [];
  const r = ausfuehren(`${z}\nreturn { unread };`, {
    usePostfachUngelesen: (drole, lesId) => { rufe.push([drole, lesId]); return post; },
    drole: "gf", dispoIch: () => (dispoIchId ? { id: dispoIchId } : null), props: { account: { email: "a@b.de", id: kontoId }, dispoProfiles: {} },
    msgs, topics: ["allg"], msgTopic: () => "allg", vorStichtag: () => false,
  });
  return { ...r, rufe };
}
describe("LOT C · P067-3 / P057-1 — « Nachrichten » compte aussi le Postfach de ce profil", () => {
  it("un fil Postfach non lu, aucun ancien message : 1 (c'était 0)", () => {
    expect(unread({ post: 1 }).unread).toBe(1);
  });
  it("ancien compte + Postfach", () => {
    const msgs = [{ from: "ma", rd: false, ts: 1 }, { from: "ma", rd: true, ts: 2 }, { from: "dispo", rd: false, ts: 3 }];
    expect(unread({ post: 2, msgs }).unread).toBe(3);
    expect(unread({ post: 0, msgs }).unread).toBe(1);
  });
  it("le même id de lecture que KommTeam : dispoIch, sinon le compte", () => {
    expect(unread({ post: 0 }).rufe).toEqual([["gf", "d-7"]]);
    expect(unread({ post: 0, dispoIchId: null }).rufe).toEqual([["gf", "k-1"]]);
  });
  it("le compteur vient du module (une seule source), importé une fois", () => {
    expect(APP.filter((l) => l.includes('import { usePostfachUngelesen } from "../modules/dispoteam/komm/postfachZahl.js";')).length).toBe(1);
  });
});
describe("LOT C · P067-2 — la cible de la cloche arrive à l'écran Team", () => {
  it("<TeamChat> reçoit chatZiel et le vide une fois ouvert", async () => {
    const el = jsxElement("TeamChat", "ziel={oeffneZiel}");
    const gesetzt = [];
    const r = await jsxAusfuehren(el, { chatZiel: "a_gf_m1", setChatZiel: (x) => gesetzt.push(x), TeamChat: "TeamChat" });
    expect(r.props.fokusKonvId).toBe("a_gf_m1");
    r.props.onFokusVerbraucht();
    expect(gesetzt).toEqual([null]);
  });
});
describe("LOT C · P067-3 — la ligne « Nachrichten » de la Lage ouvre là où le compte se lit", () => {
  it("chaque appel de dispoErledigen passe ungelesenView : Team s'il y a du Postfach non lu, sinon comme avant", async () => {
    const { dispoErledigen } = await import("../../lib/smart/startTag.js");
    const stuecke = APP.flatMap((l) => [...l.matchAll(/ungelesen:unread,(ungelesenView:[^,]*),/g)].map((m) => m[1]));
    expect(stuecke.length).toBe(APP.join("\n").split("dispoErledigen({").length - 1);
    expect(stuecke.length).toBeGreaterThan(0);
    for (const st of stuecke) {
      const tuer = (postUngelesen) => dispoErledigen({ ungelesen: 1, ...ausfuehren(`return ({${st}});`, { postUngelesen }) }).find((r) => r.id === "msgs").view;
      expect(tuer(1)).toBe("showroom");
      expect(tuer(0)).toBe("msgs");
    }
  });
});
