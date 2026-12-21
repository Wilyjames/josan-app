// 21.11.2026 · nuit 1121 · M8.ma — Team › fil Disposition (maTeamB1/DispoFaden.jsx) : LIRE le fil pose `rm:true`
//  sur les messages de la Disposition, mais la cloche « Neue Mitteilung » de CE message
//  (`mitteilung:<msgId>:ma:<maId>`, notifications/ereignisse.js mitteilungNotif) restait non lue : la ligne restait
//  en gras dans « Für dich » et comptée, jusqu'à ce que le Mitarbeiter la touche. Le fil de chantier, lui, solde
//  ses cloches à la lecture (chat/repository.js raeumeFadenGlocken).
//  Sous l'interrupteur (AUS par défaut) : fil ouvert + lecture quittancée + pas Nur-Ansicht → markGelesen des
//  cloches non lues des messages Dispo AFFICHÉS, en tâche de fond (RÈGLE DU TRAIN n°1 : le fil n'attend pas la cloche).
//  useEffect est exécuté sur place (pas de DOM dans la suite) : c'est le vrai corps des effets de DispoFaden qui tourne.
import { describe, it, expect, vi, beforeEach } from "vitest";

const SCHALTER = "team:dispofaden_glocke_gelesen_1121";
const AN = new Set();
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => AN.has(k) }));
vi.mock("react", async (orig) => {
  const R = await orig();
  const useEffect = (f) => { f(); };
  return { ...R, default: { ...R, useEffect }, useEffect };
});

const { renderToStaticMarkup } = await import("react-dom/server");
const { default: DispoFaden } = await import("../../modules/maTeamB1/DispoFaden.jsx");
const { mitteilungNotif } = await import("../../modules/notifications/ereignisse.js");
const dispoFaden = await import("../../modules/maTeamB1/dispoFaden.js");

const ME = { id: "ma-13" };
const MSGS = [
  { id: "d1", maId: "ma-13", from: "dispo", text: "Verfügbarkeit für KW 47 melden", ts: "2026-11-20T07:10:00Z", rm: false },
  { id: "d2", maId: "ma-13", from: "dispo", text: "Bitte Rückruf", ts: "2026-11-20T07:12:00Z", rm: true },
  { id: "e1", maId: "ma-13", from: "ma", text: "Mache ich", ts: "2026-11-20T07:15:00Z", rd: false, rm: true },
  { id: "x", maId: "ma-7", from: "dispo", text: "fremd", ts: "2026-11-20T07:11:00Z", rm: false },
];
const g = (maId, msgId, mehr = {}) => ({ ...mitteilungNotif(maId, { msgId, text: "Text", von: "Disposition" }), gelesen_am: null, ...mehr });
const LISTE = () => [
  g("ma-13", "d1"),                                              // la cloche du message affiché, non lue → à solder
  g("ma-13", "d2", { gelesen_am: "2026-11-20T08:00:00Z" }),      // déjà lue → rien
  g("ma-13", "weg"),                                             // message absent du fil → on n'y touche pas
  g("ma-7", "x"),                                                // la cloche d'un autre (ne devrait pas être là) → jamais
  { id: "chat:k1:m9:ma:ma-13", typ: "chat_nachricht", titel: "Neue Nachricht", gelesen_am: null },   // un autre type → jamais
];
const D1 = "mitteilung:d1:ma:ma-13";
const rendern = (glocke, mehr = {}) => {
  const setMsgs = vi.fn();
  const h = renderToStaticMarkup(<DispoFaden me={ME} name="MA-13" msgs={MSGS} setMsgs={setMsgs} glocke={glocke} {...mehr} />);
  return { setMsgs, h };
};

beforeEach(() => { AN.clear(); });

describe("nuit 1121 · fil Disposition du Mitarbeiter — la cloche « Neue Mitteilung » se solde à la lecture", () => {
  it("ROUGE sur la base : sous EIN, lire le fil marque lue la cloche du message affiché, et elle seule", () => {
    AN.add(SCHALTER);
    const markGelesen = vi.fn(() => Promise.resolve());
    const { setMsgs } = rendern({ list: LISTE(), markGelesen });
    expect(setMsgs).toHaveBeenCalledTimes(1);                    // la quittance rm d'avant, inchangée
    expect(markGelesen.mock.calls.map((c) => c[0])).toEqual([D1]);
  });
  it("AUS (prod d'aujourd'hui) : la cloche n'est pas touchée", () => {
    const markGelesen = vi.fn(() => Promise.resolve());
    const { setMsgs } = rendern({ list: LISTE(), markGelesen });
    expect(setMsgs).toHaveBeenCalledTimes(1);
    expect(markGelesen).not.toHaveBeenCalled();
  });
  it("vue empruntée (quittiert faux) ou Nur-Ansicht : jamais, même sous EIN", () => {
    AN.add(SCHALTER);
    const a = vi.fn(() => Promise.resolve()); rendern({ list: LISTE(), markGelesen: a }, { quittiert: false });
    const b = vi.fn(() => Promise.resolve()); rendern({ list: LISTE(), markGelesen: b }, { nurLesen: true });
    expect(a).not.toHaveBeenCalled(); expect(b).not.toHaveBeenCalled();
  });
  it("porte muette : une cloche qui ne répond jamais ne retient ni le fil ni la quittance", () => {
    AN.add(SCHALTER);
    const markGelesen = vi.fn(() => new Promise(() => {}));
    const { setMsgs, h } = rendern({ list: LISTE(), markGelesen });
    expect(markGelesen).toHaveBeenCalledTimes(1);
    expect(setMsgs).toHaveBeenCalledTimes(1);
    expect(h).toContain("Verfügbarkeit für KW 47 melden"); expect(h).toContain("mx-comp");
  });
  it("porte qui lève (tout de suite, ou plus tard) : rien ne remonte, le fil est rendu", async () => {
    AN.add(SCHALTER);
    const wirft = vi.fn(() => { throw new Error("glocke kaputt"); });
    const weist = vi.fn(() => Promise.reject(new Error("42501")));
    const ungefangen = vi.fn(); process.on("unhandledRejection", ungefangen);
    try {
      expect(rendern({ list: LISTE(), markGelesen: wirft }).h).toContain("mx-comp");
      expect(rendern({ list: LISTE(), markGelesen: weist }).h).toContain("mx-comp");
      await new Promise((r) => setTimeout(r, 20));
      expect(wirft).toHaveBeenCalledTimes(1); expect(weist).toHaveBeenCalledTimes(1);
      expect(ungefangen).not.toHaveBeenCalled();
    } finally { process.off("unhandledRejection", ungefangen); }
  });
  it("sans cloche passée (palette, ancien hôte), liste vide ou sans markGelesen : rien ne casse", () => {
    AN.add(SCHALTER);
    expect(rendern(undefined).h).toContain("mx-comp");
    expect(rendern({ list: [], markGelesen: vi.fn() }).h).toContain("mx-comp");
    expect(rendern({ list: LISTE() }).h).toContain("mx-comp");
  });
  it("une tentative par cloche et par montage : un refus ne relance pas l'appel à chaque relecture de la liste", () => {
    const { fadenGlockenOffen, glockenLesen, DISPO_GLOCKE_SCHALTER } = dispoFaden;
    expect(DISPO_GLOCKE_SCHALTER).toBe(SCHALTER);
    const ids = fadenGlockenOffen({ an: true, quittiert: true, maId: "ma-13", msgs: MSGS, liste: LISTE() });
    expect(ids).toEqual([D1]);
    expect(fadenGlockenOffen({ an: false, quittiert: true, maId: "ma-13", msgs: MSGS, liste: LISTE() })).toEqual([]);
    expect(fadenGlockenOffen({ an: true, quittiert: true, maId: "", msgs: MSGS, liste: LISTE() })).toEqual([]);
    const markGelesen = vi.fn(() => Promise.reject(new Error("42501"))); const versucht = new Set();
    expect(glockenLesen(ids, markGelesen, versucht)).toBe(1);
    expect(glockenLesen(ids, markGelesen, versucht)).toBe(0);
    expect(markGelesen).toHaveBeenCalledTimes(1);
  });
});
