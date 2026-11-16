// ============================================================
//  BUGS-947 · L04 · JOSAN-V2-R11 (C-SUR, P2) — LE REFUS AVAIT DEJA DETRUIT.
//
//  `adminProtokolleLoeschen` (src/lib/backup.js) porte deux gardes qui disent
//  exactement ce qu'elles protegent : « en effacer une partie laisserait un
//  journal a moitie vide sans le dire ». Elles vivaient APRES
//
//      await sSet("state:eventlog", []);
//      await sSet("state:eventlog_archiv", []);
//
//  donc le journal etait DEJA en partie efface quand le refus partait. Et le
//  `throw` emportait avec lui l'entree d'audit (`state:admin_reset_audit`) et
//  la ligne de Verlauf : il ne restait ni le journal, ni la trace de qui
//  l'avait fait partir. Un refus qui a deja detruit n'est pas un refus.
//
//  LE BANC. La lecture par tranches est doublee : la premiere lecture (celle
//  de `sammleBackup`, qui photographie avant le menage) repond normalement,
//  et celle de la GARDE repond « tronquee » — c'est precisement la fenetre
//  pour laquelle la garde existe, et le seul moyen d'atteindre le refus sans
//  un serveur. On verifie ensuite que le journal est INTACT.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

// La lecture par prefixe du journal, pilotee : `n` premieres reponses saines,
// puis « tronquee ». Le reste de `verlauf.js` passe tel quel.
let SAINES = 1;
let appels = { archiv: 0, live: 0 };

vi.mock("../../../lib/verlauf.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    archivScheiben: async () => {
      appels.archiv += 1;
      return appels.archiv <= SAINES
        ? { zeilen: [], abgeschnitten: false }
        : { zeilen: [{ key: "state:eventlog_archiv_tag_2026-10-01", wert: [] }], abgeschnitten: true };
    },
    liveScheiben: async () => {
      appels.live += 1;
      return appels.live <= SAINES
        ? { zeilen: [], abgeschnitten: false }
        : { zeilen: [{ key: "state:eventlog_tag_2026-10-15", wert: [] }], abgeschnitten: true };
    },
  };
});

const S = await import("../../../lib/storage.js");
S.setDemo(true);
const { adminProtokolleLoeschen, ADMIN_RESET_AUDIT_KEY } = await import("../../../lib/backup.js");

const EINTRAG = (i) => ({ id: "e" + i, ts: "2026-10-15T08:0" + i + ":00.000Z",
  domaene: "system", aktion: "etwas", akteur: "Anna Weber" });
const LIVE = [EINTRAG(1), EINTRAG(2), EINTRAG(3)];
const ARCHIV = [EINTRAG(4)];

async function journalSaeen() {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  await S.sSet("state:eventlog", LIVE);
  await S.sSet("state:eventlog_archiv", ARCHIV);
  await S.sSet(ADMIN_RESET_AUDIT_KEY, []);
}

beforeEach(async () => {
  appels = { archiv: 0, live: 0 };
  SAINES = 1;
  await journalSaeen();
});

describe("JOSAN-V2-R11 · le refus parle AVANT le premier effacement", () => {
  it("① l'archive tronquee : le geste est refuse", async () => {
    await expect(adminProtokolleLoeschen({ rolle: "master",  wer: "Anna Weber", grund: "Test" }))
      .rejects.toThrow(/archivierte Verlauf/);   // F12b (11.11) : le refus se lit en allemand
  });

  it("② et le journal est INTACT — ni la fenetre vive ni l'archive n'ont bouge", async () => {
    await adminProtokolleLoeschen({ rolle: "master",  wer: "Anna Weber", grund: "Test" }).catch(() => {});
    expect(await S.sGet("state:eventlog", null)).toEqual(LIVE);
    expect(await S.sGet("state:eventlog_archiv", null)).toEqual(ARCHIV);
  });

  it("③ meme chose quand c'est la FENETRE VIVE qui est tronquee", async () => {
    // L'archive repond sainement deux fois (photo + garde), la fenetre vive
    // une seule : le second appel de `liveScheiben` est celui de la garde.
    appels = { archiv: -1, live: 0 };   // l'archive ne passera jamais au-dessus de SAINES
    await expect(adminProtokolleLoeschen({ rolle: "master",  wer: "Anna Weber", grund: "Test" }))
      .rejects.toThrow(/aktuelle Verlauf/);   // F12b
    expect(await S.sGet("state:eventlog", null)).toEqual(LIVE);
    expect(await S.sGet("state:eventlog_archiv", null)).toEqual(ARCHIV);
  });

  it("④ CE QUI NE CHANGE PAS : lectures saines, le journal part et l'audit reste", async () => {
    SAINES = 99;
    const r = await adminProtokolleLoeschen({ rolle: "master",  wer: "Anna Weber", grund: "Jahresende" });
    expect(r.geloescht).toBe(true);
    expect(await S.sGet("state:eventlog_archiv", null)).toEqual([]);
    const audit = await S.sGet(ADMIN_RESET_AUDIT_KEY, []);
    expect(audit).toHaveLength(1);
    expect(audit[0].aktion).toBe("protokolle_geloescht");
    expect(audit[0].grund).toBe("Jahresende");
    expect(audit[0].wer).toBe("Anna Weber");
  });

  it("⑤ le motif reste obligatoire", async () => {
    SAINES = 99;
    await expect(adminProtokolleLoeschen({ rolle: "master",  wer: "Anna Weber", grund: "  " }))
      .rejects.toThrow(/Grund/);
  });
});
