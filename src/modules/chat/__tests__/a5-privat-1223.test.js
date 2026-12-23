// 23.12.2026 · A5 — un message privé se trouve dans la liste du destinataire, une seule fois, et sa cloche ouvre CE fil. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { privatKandidaten, privatFaedenLesen, glockenFaden, PRIVAT_MAX } from "../privatFaeden.js";
import { chatsZeilen, chatsZahlen, hinweisZiel } from "../../maTeamB1/chatsZeilen.js";
import { teamUngelesenSumme, neuInTeamGemischt } from "../../maHeute/logic.js";
import { chatNachrichtNotifs, chatNotifIdsFuerKanal } from "../../notifications/ereignisse.js";
import { maTeamStart, glockeNeuLesen } from "../../notifications/maZiel.js";

const BAU = [
  { id: "b_kw1_b0", baustelle: "Probe Nord", zeitraumLabel: "21.12. – 25.12.", teamOhneMich: [{ name: "Alba Testmann" }, { name: "Enno Sandmark" }] },
  { id: "b_kw2_b0", baustelle: "Probe Nord", zeitraumLabel: "28.12. – 01.01.", archiviert: true, teamOhneMich: [{ name: "Alba Testmann" }] },
];
const FADEN = "d_b_kw1_b0_alba-testmann__bruno-probst";
const bilanz = async (gruppen) => gruppen.map(([k]) => (k === "chat:konv:" + FADEN
  ? { anzahl: 1, ungelesen: 1, letzte: { ts: "2026-12-23T10:00:00Z", text: "Schlüssel?", vonName: "Alba Testmann" } } : { anzahl: 0, ungelesen: 0, letzte: null }));

describe("A5 · fils privés du Mitarbeiter", () => {
  it("les candidats : un par chantier et par collègue, jamais deux fois, bornés à 200", () => {
    const k = privatKandidaten([...BAU, BAU[0]], "Bruno Probst");
    expect(k.map((x) => x.konvId)).toEqual([FADEN, "d_b_kw1_b0_bruno-probst__enno-sandmark", "d_b_kw2_b0_alba-testmann__bruno-probst"]);
    expect(privatKandidaten(BAU, "")).toEqual([]);
    expect(privatKandidaten([{ id: "b_x_b0", teamOhneMich: Array.from({ length: 300 }, (_, i) => ({ name: "Probe " + i })) }], "Bruno Probst")).toHaveLength(PRIVAT_MAX);
  });
  it("seul le fil qui existe devient une ligne, comptée une fois partout", async () => {
    const privat = await privatFaedenLesen(privatKandidaten(BAU, "Bruno Probst"), "ma-2", { bilanz, viele: async () => ({}) });
    expect(privat).toHaveLength(1);
    const z = chatsZeilen({ baustellen: BAU, privat, jetzt: new Date("2026-12-23T12:00:00Z") }).filter((x) => x.art === "direkt");
    expect(z).toHaveLength(1);
    expect(z[0]).toMatchObject({ konvId: FADEN, titel: "Alba Testmann", vorschau: "Privat: Schlüssel?", ungelesen: 1, archiviert: false });
    expect(chatsZahlen(z).chats).toBe(1);
    expect(teamUngelesenSumme({ privat })).toBe(1);
    expect(neuInTeamGemischt({ privat, name: "Bruno Probst" })[0].ziel).toEqual({ art: "direkt", konvId: FADEN, von: "Alba Testmann" });
    expect(neuInTeamGemischt({ privat, name: "Alba Testmann" })).toEqual([]);
  });
  it("serveur muet (null) : le magasin lui-même est lu", async () => {
    const viele = async () => ({ ["chat:konv:" + FADEN]: { messages: [{ id: "m1", vonId: "ma-1", vonName: "Alba Testmann", ts: "2026-12-23T10:00:00Z", text: "Hallo", gelesenVon: [] }] } });
    const p = await privatFaedenLesen(privatKandidaten(BAU, "Bruno Probst"), "ma-2", { bilanz: async () => null, viele });
    expect(p).toHaveLength(1);
    expect(p[0].ungelesen).toBe(1);
  });
  it("un mot non lu d'un chantier fini reste visible ; lu, il va dans Archiviert", () => {
    const p = (ungelesen) => [{ konvId: "d_x", partner: "Alba Testmann", schicht: BAU[1], ungelesen, letzterText: "Hallo", letzterVon: "Alba Testmann", letzteTs: "2026-12-23T10:00:00Z" }];
    expect(chatsZeilen({ privat: p(1) })[0].archiviert).toBe(false);
    expect(chatsZeilen({ privat: p(0) })[0].archiviert).toBe(true);
  });
  it("la cloche nomme SON fil, aussi celles déjà en base ; « Neue Mitteilung » mène à la Disposition", () => {
    const n = { typ: "chat_nachricht", quelle_id: `chat:${FADEN}:m1:ma:ma-2`, titel: "Neue Nachricht: Alba Testmann", ziel: { tab: "chat" } };
    expect(glockenFaden(n)).toEqual({ konvId: FADEN, von: "Alba Testmann" });
    expect(maTeamStart(n.ziel, n)).toEqual({ konvId: FADEN, von: "Alba Testmann" });
    expect(hinweisZiel(n)).toEqual({ team: { art: "faden", konvId: FADEN, von: "Alba Testmann" } });
    expect(maTeamStart({ tab: "chat" }, { typ: "mitteilung" })).toEqual({ dispo: true });
    expect(glockenFaden({ typ: "urlaub", quelle_id: "chat:x:y" })).toBe(null);
    expect(maTeamStart({ team: { art: "gruppe", gruppeId: "g1" } }, { typ: "team_nachricht" })).toEqual({ gruppe: "g1" });
  });
  it("l'id d'une cloche privée tient dans 160 signes, garde le destinataire, et distingue deux messages", () => {
    const faden = "d_b_21-12-27-12-26_b0_alba-testmann__bruno-probst-probe";
    const msg = (u) => "c-s-d-b-21-12-27-12-26-b0-alba-testmann-bruno-probst-probe-pa-ma-01-" + u;
    const an = "0a1b2c3d-1111-4222-8333-444455556666";
    const id = (u) => chatNachrichtNotifs({ konvId: faden, msgId: msg(u), vonName: "Alba Testmann", text: "Hallo", empfaengerMaIds: [an] })[0].id;
    const a = id("a74d733b-6d9d-4aee-9870-9b05d31b9b95"), b = id("a74d733b-6d9d-4aee-9870-9b05d31b9b96");
    expect(a.length).toBeLessThanOrEqual(160);
    expect(a.endsWith(":ma:" + an)).toBe(true);
    expect(a).not.toBe(b);
    expect(id("a74d733b-6d9d-4aee-9870-9b05d31b9b95")).toBe(a);   // renvoyé : la même cloche
    expect(glockenFaden({ typ: "chat_nachricht", quelle_id: a }).konvId).toBe(faden);
    expect(chatNotifIdsFuerKanal([{ typ: "chat_nachricht", id: a }], faden, "ma:" + an)).toEqual([a]);
  });
  it("le clic relit le fil qu'il ouvre, et rien d'autre", () => {
    const z = [], q = []; const o = { zustand: (k) => z.push(...k), abfragen: { invalidateQueries: ({ queryKey }) => q.push(queryKey) } };
    glockeNeuLesen({ typ: "mitteilung", quelle_id: "mitteilung:m1:ma:x" }, o);
    glockeNeuLesen({ typ: "chat_nachricht", quelle_id: `chat:${FADEN}:m1:ma:ma-2` }, o);
    glockeNeuLesen({ typ: "urlaub", ziel: { tab: "antr" } }, o); glockeNeuLesen(null, o);
    expect(z).toEqual(["state:msgs"]);
    expect(q).toEqual([["chat", FADEN]]);
  });
});
