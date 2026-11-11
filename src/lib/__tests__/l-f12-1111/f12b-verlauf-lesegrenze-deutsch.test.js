// ============================================================
//  F12b (diagnose H2) — LE REFUS « JOURNAL TROP LONG » SE LIT EN ALLEMAND.
//
//  Quand le serveur tronque la lecture des tranches du journal, la sauvegarde
//  (`sammleBackup`) et l'effacement des protocoles (`adminProtokolleLoeschen`)
//  refusent — c'est voulu, et ce banc ne touche pas à la garde. Mais le texte
//  du refus arrive tel quel dans le toast du Master (« Backup herunterladen »,
//  « Protokolle löschen ») : il était français. Même tournure que le refus de
//  la sortie d'usine (« … übersteigt die Lesegrenze des Servers … »).
//  Les portes sont les vraies ; seule la lecture par préfixe est pilotée.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const T = { archiv: [], live: [] };   // files de réponses : true = tronquée
vi.mock("../../verlauf.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    archivScheiben: async () => (T.archiv.shift()
      ? { zeilen: [{ key: "state:eventlog_archiv_tag_2026-10-01", wert: [] }], abgeschnitten: true }
      : { zeilen: [], abgeschnitten: false }),
    liveScheiben: async () => (T.live.shift()
      ? { zeilen: [{ key: "state:eventlog_tag_2026-10-15", wert: [] }, { key: "state:eventlog_tag_2026-10-16", wert: [] }], abgeschnitten: true }
      : { zeilen: [], abgeschnitten: false }),
  };
});

const S = await import("../../storage.js");
S.setDemo(true);
const { sammleBackup, adminProtokolleLoeschen } = await import("../../backup.js");

const FRANZ = /sauvegarde|effacement|refus|tranches|plafond|journal|lues|moitié/i;
const LIVE = [{ id: "e1", ts: "2026-10-15T08:01:00.000Z", domaene: "system", aktion: "etwas", akteur: "P-ADMIN" }];

beforeEach(async () => {
  T.archiv = []; T.live = [];
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  await S.sSet("state:eventlog", LIVE);
});
const botschaft = (p) => p.then(() => null, (e) => String(e && e.message));

describe("F12b · la sauvegarde refusée parle allemand", () => {
  it("journal ARCHIVÉ tronqué", async () => {
    T.archiv = [true];
    const m = await botschaft(sammleBackup());
    expect(m).toBe("Sicherung abgebrochen: Der archivierte Verlauf übersteigt die Lesegrenze des Servers (1 Tagesabschnitte gelesen) — es wurde keine Sicherung erstellt.");
    expect(m).not.toMatch(FRANZ);
  });
  it("fenêtre VIVE tronquée", async () => {
    T.live = [true];
    const m = await botschaft(sammleBackup());
    expect(m).toBe("Sicherung abgebrochen: Der aktuelle Verlauf übersteigt die Lesegrenze des Servers (2 Tagesabschnitte gelesen) — es wurde keine Sicherung erstellt.");
    expect(m).not.toMatch(FRANZ);
  });
});

describe("F12b · l'effacement des protocoles refusé parle allemand, et rien n'est effacé", () => {
  const lauf = () => botschaft(adminProtokolleLoeschen({ rolle: "master", wer: "P-ADMIN", grund: "Bank" }));
  it("journal ARCHIVÉ tronqué entre la photo et la garde", async () => {
    T.archiv = [false, true];
    const m = await lauf();
    expect(m).toBe("Löschen abgebrochen: Der archivierte Verlauf übersteigt die Lesegrenze des Servers (1 Tagesabschnitte gelesen) — es wurde nichts gelöscht.");
    expect(m).not.toMatch(FRANZ);
    expect(await S.sGet("state:eventlog", null)).toEqual(LIVE);
  });
  it("fenêtre VIVE tronquée entre la photo et la garde", async () => {
    T.live = [false, true];
    const m = await lauf();
    expect(m).toBe("Löschen abgebrochen: Der aktuelle Verlauf übersteigt die Lesegrenze des Servers (2 Tagesabschnitte gelesen) — es wurde nichts gelöscht.");
    expect(m).not.toMatch(FRANZ);
    expect(await S.sGet("state:eventlog", null)).toEqual(LIVE);
  });
});
