// rev-chat-1111 · V-03 (vidéo MA, monde palette ; relayée par M1.t-mateam, 11.11.2026) — Team du Mitarbeiter : les fils
// BS-014, BS-021 et ceux des Abteilungen annoncent des messages (pastille 3), mais ouverts ils disaient
// « Noch keine Nachrichten ». Le dépôt de démo du chat ne lisait pas le monde palette.
// Désormais, dans le monde palette SEULEMENT (paletteLaden : import dynamique sous DEV, rien au bundle de prod),
// nachrichten(konvId) sert aussi SEED_MA_TEAM_B1.faeden[konvId], en plus de ce qu'on y a envoyé soi-même.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const pal = vi.hoisted(() => ({ seed: null }));
vi.mock("../../maTeamB1/paletteLaden.js", () => ({ paletteLaden: async () => ({ paletteTeam: () => pal.seed, paletteGruppenMeine: () => null }) }));

const FAEDEN = {
  bs014: [
    { von: "MA-13", text: "Bin um 6:45 am Gleis 3.", ts: "2026-11-09T06:30:00" },
    { von: "MA-17", text: "Sperrpause ist bestätigt, wir fangen pünktlich an.", ts: "2026-11-09T06:41:00" },
    { von: "MA-20", text: "Absperrung steht.", ts: "2026-11-09T06:50:00" },
    { von: "MA-17", text: "Signalhorn für Posten 2 fehlt noch.", ts: "2026-11-09T06:58:00" },
  ],
  "abt:qm:ma-13": [{ von: "Qualitätsstelle", text: "Deine Erklärung ist gefragt: Abweichung auf BS-014", ts: "2026-11-09T07:12:00" }],
};

let chatRepository, setDemo;
beforeEach(async () => { vi.resetModules(); ({ setDemo } = await import("../../../lib/storage.js")); setDemo(true); ({ chatRepository } = await import("../repository.js")); });
afterEach(() => { setDemo(false); pal.seed = null; });

describe("V-03 · monde palette : un fil annoncé montre ses messages", () => {
  it("Baustelle bs014 : 4 messages, le dernier « Signalhorn für Posten 2 fehlt noch. »", async () => {
    pal.seed = { faeden: FAEDEN };
    const l = await chatRepository.nachrichten("bs014");
    expect(l.map((m) => m.text)).toEqual(FAEDEN.bs014.map((m) => m.text));
    expect(l[3].vonName).toBe("MA-17");
  });
  it("fil d'Abteilung : son message", async () => {
    pal.seed = { faeden: FAEDEN };
    expect((await chatRepository.nachrichten("abt:qm:ma-13")).map((m) => m.text)).toEqual([FAEDEN["abt:qm:ma-13"][0].text]);
  });
  it("mon envoi s'ajoute après le seed, le seed n'est pas écrit au magasin", async () => {
    pal.seed = { faeden: FAEDEN };
    await chatRepository.senden("bs014", { text: "Bringe ich mit.", vonId: "ma-13", vonName: "MA-13" });
    const l = await chatRepository.nachrichten("bs014");
    expect(l.length).toBe(5); expect(l[4].text).toBe("Bringe ich mit.");
    expect(l.filter((m) => m.text === "Absperrung steht.").length).toBe(1);
  });
  it("hors monde palette (seed null) : rien ne change", async () => {
    pal.seed = null;
    expect(await chatRepository.nachrichten("bs014")).toEqual([]);
  });
});
