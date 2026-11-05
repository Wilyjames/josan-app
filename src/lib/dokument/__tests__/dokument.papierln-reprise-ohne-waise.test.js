// ============================================================
//  dokumentAblage.papierLnAnlegen — LA REPRISE APRÈS COLLISION NE LAISSE PAS
//  DE FICHIER ORPHELIN (05.11.2026, trouvé par STALE VERSION/CAS au banc).
//
//  Deux onglets déposent le MÊME scan papier. Le premier range son fichier,
//  puis l'écriture de la fiche tombe en collision (l'autre onglet vient
//  d'écrire la sienne). La reprise relit la liste, y trouve la fiche de
//  l'autre (même empreinte) et la rend : c'est juste. Mais le fichier que la
//  première tentative avait rangé restait au fileindex, sans fiche.
//
//  Le banc joue le conflit sur le serveur à versions du LAUF 4
//  (scripts/v10/lauf4/banc/teamspeicher.mjs) : le magasin de la maison tourne
//  en mode équipe, avec sa vraie reprise. Aucune requête ne sort.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { setSchreibRechteAktuell } from "../../roles.js";
import { dokumentAblage, DOKUMENTE_KEY } from "../ablage.js";
import { teamAn, serverAlsMem, fileLeeren } from "../../../../scripts/v10/lauf4/banc/teamspeicher.mjs";

const SCAN = "data:application/pdf;base64," + Buffer.from("%PDF-1.4 LN Papier KW48 B05").toString("base64");
const ablegen = (name) => dokumentAblage.papierLnAnlegen({ datei: { name, type: "application/pdf", data: SCAN }, herkunft: "Postfach", empfangAm: "2026-11-28", von: "Carla Ihde" });
const index = (mem) => (Array.isArray(mem["state:fileindex"]) ? mem["state:fileindex"] : []).map((z) => (typeof z === "string" ? z : z && z.id));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setSchreibRechteAktuell(null);
  setVerlaufAkteur({ name: "Carla Ihde", drole: "lnb" });
});

describe("papierLnAnlegen · la reprise après collision", () => {
  it("le même scan déposé par deux onglets : une fiche, un fichier, aucun orphelin au fileindex", async () => {
    // ① l'autre onglet, seul : ce qu'il écrit.
    const b = await ablegen("LN_KW48_B05_onglet2.pdf");
    expect(b.refus).toBeUndefined();
    const sb = { ...MEM };
    const fremd = b.dateiId;
    const schluessel = Object.keys(sb).filter((k) => k === DOKUMENTE_KEY || k === "state:fileindex" || k.startsWith("file:"));
    // ② mon onglet, sur le serveur à versions : l'autre écrit entre ma lecture et mon écriture.
    for (const k of Object.keys(MEM)) delete MEM[k];
    const wert = {}; for (const k of schluessel) wert[k] = sb[k];
    const team = teamAn({}, { schluessel, wert });
    let a;
    try { a = await ablegen("LN_KW48_B05_onglet1.pdf"); await fileLeeren(); }
    finally { await team.aus(); }
    const fin = serverAlsMem(team.server);
    expect(team.stats.kollisionen).toBeGreaterThan(0);          // le conflit a bien eu lieu
    expect(a.wiederholung).toBe(true);                         // la reprise rend la fiche de l'autre
    expect(a.dateiId).toBe(fremd);
    expect((fin[DOKUMENTE_KEY] || []).length).toBe(1);          // une seule fiche
    expect(index(fin)).toEqual([fremd]);                        // un seul fichier, celui de la fiche
    for (const k of Object.keys(fin)) if (k.startsWith("file:") && k !== "file:" + fremd) expect(fin[k], k).toBe(null);
  });
});
