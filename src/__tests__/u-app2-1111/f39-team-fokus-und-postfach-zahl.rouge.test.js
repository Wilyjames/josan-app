// F39 (revue dispoteam, second envoi) = parts App.jsx de P067-2 / P067-3 (H10) / P057-1 :
//  ① l'écran Team (TeamChat, vue « showroom ») ne reçoit pas le fil à ouvrir (`chatZiel`) : une cloche ou la Lage
//     mène à Team, pas au fil. Attendu : fokusKonvId={chatZiel} onFokusVerbraucht={()=>setChatZiel(null)} ;
//  ② le chiffre « non lu » du menu ne compte pas les fils d'Abteilung que la pastille « Postfach » de Team compte.
//     Attendu : unread = ancien compte (Mitarbeiter → Dispo) + usePostfachUngelesen(drole, id de lecture) ;
//  ③ l'import de `usePostfachUngelesen` (modules/dispoteam/komm/postfachZahl.js).
import { describe, it, expect } from "vitest";
import { APP, zeileNr, block, ausfuehren, jsxElement, jsxAusfuehren } from "./_app.js";

describe("A.u-app2 · F39 ① — Team reçoit le fil à ouvrir", () => {
  it("fokusKonvId = chatZiel ; onFokusVerbraucht le remet à null", async () => {
    const rufe = [];
    const el = await jsxAusfuehren(jsxElement("TeamChat", "ziel={oeffneZiel}"), { TeamChat: "TeamChat", chatZiel: "konv-7", setChatZiel: (x) => rufe.push(x) });
    expect(el.props.fokusKonvId).toBe("konv-7");
    expect(typeof el.props.onFokusVerbraucht).toBe("function");
    el.props.onFokusVerbraucht();
    expect(rufe).toEqual([null]);
  });
});

describe("A.u-app2 · F39 ② — « non lu » compte aussi le Postfach d'Abteilung", () => {
  const unread = ({ postfach, dispoIchId = "dp-1", accountId = "acc-9" }) => {
    const gerufen = [];
    const z = zeileNr("&&topics.includes(msgTopic(m))&&!vorStichtag(m.ts)).length;");   // texte épinglé par menue-pastillen-stichtag-0411
    const wert = ausfuehren(`${APP[z]}\nreturn unread;`, {
      msgs: [{ from: "ma", rd: false, ts: 5 }, { from: "ma", rd: true, ts: 5 }, { from: "dispo", rd: false, ts: 5 }, { from: "ma", rd: false, ts: 1 }],
      topics: ["allgemein"], msgTopic: () => "allgemein", vorStichtag: (ts) => ts < 3,
      drole: "verwaltung", props: { account: { email: "x@y.z", id: accountId }, dispoProfiles: [] },
      dispoIch: () => (dispoIchId ? { id: dispoIchId } : null),
      usePostfachUngelesen: (drole, id) => { gerufen.push([drole, id]); return postfach; },
    });
    return { wert, gerufen };
  };
  it("1 message de Mitarbeiter non lu + 2 fils d'Abteilung non lus = 3 ; le hook reçoit le profil et l'id de lecture", () => {
    const r = unread({ postfach: 2 });
    expect(r.wert).toBe(3);
    expect(r.gerufen).toEqual([["verwaltung", "dp-1"]]);
  });
  it("sans profil Dispo nommé : l'id du compte ; Postfach vide : l'ancien compte seul", () => {
    const r = unread({ postfach: 0, dispoIchId: null });
    expect(r.wert).toBe(1);
    expect(r.gerufen).toEqual([["verwaltung", "acc-9"]]);
  });
});

describe("A.u-app2 · F39 ③ — l'import", () => {
  it("usePostfachUngelesen vient de modules/dispoteam/komm/postfachZahl.js, une seule fois", () => {
    const z = APP.filter((l) => l.includes('import { usePostfachUngelesen } from "../modules/dispoteam/komm/postfachZahl.js";'));
    expect(z).toHaveLength(1);
    expect(block("const openA=antraege.filter(", "const unread=")).toContain("usePostfachUngelesen(drole,");
  });
});
