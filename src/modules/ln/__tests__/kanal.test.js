// Tests du Sakra-Kanal (P4, cahier §14) : membres (Sakras dédupliqués + rôles),
// tri des messages, badge non-lus (exclut ses propres messages et les déjà lus),
// et fabrique de message.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import {
  sakraKanalMitglieder, kanalNachrichten, kanalBilanz, baueNachricht,
  istKanalRolle, KANAL_ROLLEN, gepinnteNachrichten,
} from "../kanal.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Semaine : Ben (Sakra 150 SA) sur deux jours + Anna (Sakra 100 SiPO). Ben
 *  apparaît deux fois → doit être dédupliqué. Anna est Sakra ; Carl (ARB) non. */
function mkWeek() {
  const b = emptyBlock();
  b.titles[0] = "Bf"; b.titles[1] = "Bf";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  b.pers = [mkPers(), mkPers(), mkPers()];
  b.pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  b.pers[0].perDay[1] = { funktion: "150 SA", gemeldet: "Ben", abgerechnet: "", auto: "" };
  b.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Anna", abgerechnet: "", auto: "X" };
  b.pers[2].perDay[0] = { funktion: "200 ARB", gemeldet: "Carl", abgerechnet: "", auto: "" };
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}
const mkData = () => ({ weeks: [mkWeek()], stammdaten: { mitarbeiter: [
  { id: "ben", name: "Ben", tel: "0170 1", email: "ben@x.de", sprache: "de" },
] } });

describe("istKanalRolle", () => {
  it("les rôles membres du canal sont reconnus", () => {
    expect(istKanalRolle("lnb")).toBe(true);
    expect(istKanalRolle("chefin")).toBe(true);
    expect(istKanalRolle("master")).toBe(true);
    expect(istKanalRolle("kraftstoff")).toBe(false);
    expect(KANAL_ROLLEN.length).toBeGreaterThanOrEqual(3);
  });
});

describe("sakraKanalMitglieder", () => {
  it("liste les Sakras dédupliqués, triés, enrichis des Stammdaten", () => {
    const m = sakraKanalMitglieder(mkData());
    expect(m.map((x) => x.name)).toEqual(["Anna", "Ben"]); // Carl exclu (pas Sakra), Ben unique
    const ben = m.find((x) => x.name === "Ben");
    expect(ben.id).toBe("ben");
    expect(ben.tel).toBe("0170 1");
  });
});

describe("kanalNachrichten", () => {
  it("trie du plus ancien au plus récent", () => {
    const store = { messages: [
      { id: "b", ts: "2026-07-13T10:00:00Z" },
      { id: "a", ts: "2026-07-13T09:00:00Z" },
    ] };
    expect(kanalNachrichten(store).map((m) => m.id)).toEqual(["a", "b"]);
  });
  it("store vide → tableau vide", () => {
    expect(kanalNachrichten(null)).toEqual([]);
    expect(kanalNachrichten({})).toEqual([]);
  });
});

describe("kanalBilanz — non lus", () => {
  const store = { messages: [
    { id: "1", vonId: "ben", gelesenVon: [], ts: "t1" },
    { id: "2", vonId: "drole:lnb", gelesenVon: ["ben"], ts: "t2" },
    { id: "3", vonId: "anna", gelesenVon: [], ts: "t3" },
  ] };
  it("exclut ses propres messages et les déjà lus", () => {
    // Pour Ben : msg1 est de lui (exclu), msg2 déjà lu, msg3 non lu → 1
    expect(kanalBilanz(store, "ben")).toEqual({ gesamt: 3, ungelesen: 1 });
  });
  it("sans lecteur, tout est considéré non lu", () => {
    expect(kanalBilanz(store, null).ungelesen).toBe(3);
  });
});

describe("baueNachricht", () => {
  it("normalise le message avec id, ts et gelesenVon", () => {
    const m = baueNachricht({ text: "  hallo  ", vonName: "LN", vonRolle: "lnb", vonId: "drole:lnb" });
    expect(m.text).toBe("hallo");
    expect(m.vonRolle).toBe("lnb");
    expect(m.vonId).toBe("drole:lnb");
    expect(m.id).toBeTruthy();
    expect(m.ts).toBeTruthy();
    expect(m.gelesenVon).toEqual([]);
    expect(m.gepinnt).toBe(false); // par défaut non épinglé
  });
  it("porte le flag gepinnt quand demandé", () => {
    expect(baueNachricht({ text: "x", gepinnt: true }).gepinnt).toBe(true);
  });
});

describe("gepinnteNachrichten — annonces épinglées (P6)", () => {
  const store = { messages: [
    { id: "1", ts: "2026-07-13T09:00:00Z", gepinnt: false },
    { id: "2", ts: "2026-07-13T10:00:00Z", gepinnt: true },
    { id: "3", ts: "2026-07-13T11:00:00Z", gepinnt: true },
  ] };
  it("ne retient que les épinglés, la plus récente d'abord", () => {
    expect(gepinnteNachrichten(store).map((m) => m.id)).toEqual(["3", "2"]);
  });
  it("aucun épinglé → tableau vide", () => {
    expect(gepinnteNachrichten({ messages: [{ id: "1", gepinnt: false }] })).toEqual([]);
    expect(gepinnteNachrichten(null)).toEqual([]);
  });
});
