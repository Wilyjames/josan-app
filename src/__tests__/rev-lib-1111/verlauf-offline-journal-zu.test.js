// Repris du parcours 001 (P001-5), vert depuis rev-lib 11.11. Avant : ROUGE : un geste du Mitarbeiter fait HORS LIGNE (« Bestätigen » sur le Plan) met en file une écriture
// ENTIÈRE de `state:eventlog` — un journal KV fermé à ce compte (S1, 42501). Au retour du réseau, la file la rejoue,
// le serveur refuse (403) et le Mitarbeiter lit « 1 Eingabe vom Server abgelehnt · Verlauf — keine Berechtigung.
// Nicht gespeichert — sie liegt im Papierkorb dieses Geräts. » ; la ligne de Verlauf n'arrive pas dans la table —
// à verdir par la correction dans src/lib/verlauf.js:525 (la garde « journal fermé » exige `frischGelesen`, ce qui
// est impossible hors ligne : la ligne doit partir à la table / à la file `verlauf:offen`, jamais au KV fermé).
//
// PARCOURS 001 (Mitarbeiter, Plan) — joué à l'écran (build local MA_SCHLANK an, monde de banc, 390×844, réseau coupé
// au niveau du backend) : read_from.verlauf = "dual" (« Prod heute », docs/schalter/verlauf-nur-insert.md) et "kv" :
// toast d'erreur + 403 POST app_state (state:eventlog) au retour ; avec "verlauf:kv" = "aus" : aucune erreur.
import { describe, it, expect, vi, beforeEach } from "vitest";

const geschrieben = [];
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    istTeamModus: () => true, DEMO: false,
    frischGelesen: () => false,                       // hors ligne : rien n'a pu être relu
    sGet: async (_k, d) => d,                         // la copie locale vide (la tranche du jour n'a pas de copie)
    sSeriell: async (_k, fn) => fn(),
    sSet: async (k, v) => { geschrieben.push(k); return { ok: true, wartet: true, v }; },   // la file hors ligne accepte
  };
});
vi.mock("../../lib/verlaufTabelle.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    verlaufModus: () => "dual",
    verlaufNurEinfuegen: () => false,
    kvJournalOffen: async () => false,                // le journal KV est FERMÉ à ce compte (S1) — verdict connu
    tabelleAnhaengen: async () => { throw Object.assign(new TypeError("Failed to fetch"), { netz: true }); },
  };
});
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), konfigAusstehend: () => false, konfigZuletzt: () => ({ verlauf: "dual" }), verlaufKvAus: () => false }));

beforeEach(() => { geschrieben.length = 0; globalThis.window = globalThis.window || { storage: {} }; });

describe("Verlauf hors ligne d'un compte au journal KV fermé", () => {
  it("le geste ne met PAS en file une écriture de state:eventlog (elle serait refusée 42501 au retour)", async () => {
    const { logEreignis } = await import("../../lib/verlauf.js");
    await logEreignis({ aktion: "schicht_bestaetigt", akteur: "Bank Person", rolle: "mitarbeiter", domaene: "bestaetigung", ref: "bank" })
      .catch(() => { /* hors ligne : la ligne peut rester dans la file verlauf:offen — c'est permis */ });
    const kv = geschrieben.filter((k) => String(k).startsWith("state:eventlog"));
    expect(kv, "écriture KV du journal mise en file pour un compte qui n'y a pas droit").toEqual([]);
  });
});
