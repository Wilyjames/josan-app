// ============================================================
//  LAUF 4 · ma-erreichbarkeit · D6 — LES REFUS DU GESTE « BESTÄTIGEN » NE
//  LAISSAIENT AUCUNE TRACE.
//
//  Schicht passée, autre personne, motif manquant : la commande
//  `schichtBestaetigen` refusait, l'écran montrait un toast, et rien n'était
//  journalisé — la Dispo ne pouvait pas savoir que des Mitarbeiter butaient.
//  Règle : chaque refus écrit UNE entrée de Verlauf : aktion, motif (un code,
//  pas une phrase), étape, semaine. L'ACTEUR reste celui du journal d'audit
//  (la MA qui fait le geste, posé par logEreignis / verlauf_anhaengen —
//  décision de la coordination, tour 2) ; la CHARGE UTILE ne porte ni le nom
//  de la Schicht, ni maId, ni le texte libre tapé.
//  Tour 2 : les refus de l'étape ③ schreiben (garde du magasin « Nur die
//  eigene Schicht », refus du serveur) sont journalisés aussi.
// ============================================================
process.env.TZ = "Europe/Berlin";   // m6 (tour 5) : le banc fixe son fuseau, il ne dépend pas de la commande
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : ce banc juge le lot SOUS la clé mae:client (EIN)
import { schichtBestaetigen } from "../../modules/bestaetigung/befehle.js";
import { verlaufDienst } from "../../lib/dienste.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { befehlDefinieren, OHNE } from "../../lib/befehle.js";

const WEEK = { tag: "02.11-08.11.26", monday: "2026-11-02T00:00:00.000Z", blocks: [] };
const E = (o = {}) => ({ id: "x", name: "Anna Muster", maId: "ma-anna", block: 0, tag: 6, pi: 0,
  uhrzeit: "07:00-15:00", von: "07:00", bis: "15:00", baustelle: "B", ...o });

let spur;
beforeEach(() => { spur = vi.spyOn(verlaufDienst, "schreibe").mockResolvedValue(null); });
afterEach(() => { spur.mockRestore(); vi.useRealTimers(); setVerlaufAkteur(null); });

async function refus(eingabe) {
  let fehler = null;
  try { await schichtBestaetigen(eingabe); } catch (e) { fehler = e; }
  expect(fehler, "la commande refuse").toBeTruthy();
  const eintraege = spur.mock.calls.map((c) => c[0]).filter((e) => e && e.aktion === "bestaetigung_verweigert");
  expect(eintraege.length, "une entrée de Verlauf par refus").toBe(1);
  return eintraege[0];
}

const PERSONNEL = /Anna|Muster|ma-anna|krank/i;

describe("D6 — chaque refus est journalisé (charge utile : motif, étape, semaine)", () => {
  it("autre personne → motif andere_person", async () => {
    const e = await refus({ week: WEEK, einsatz: E(), name: "Bernd Beispiel", status: "bestaetigt" });
    expect(e.grund).toBe("andere_person");
    expect(e.details).toMatchObject({ befehl: "schichtBestaetigen", schritt: "rechte", motiv: "andere_person" });
    expect(JSON.stringify(e)).not.toMatch(PERSONNEL);
    expect(JSON.stringify(e)).not.toMatch(/Bernd|Beispiel/);
  });

  it("motif manquant sur un refus → motif grund_fehlt", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-03T08:00:00.000Z"));
    const e = await refus({ week: WEEK, einsatz: E(), name: "Anna Muster", status: "abgelehnt", grund: "" });
    expect(e.grund).toBe("grund_fehlt");
    expect(e.details.schritt).toBe("pruefen");
    expect(JSON.stringify(e)).not.toMatch(PERSONNEL);
  });

  it("Schicht passée → motif schicht_vorbei, et le texte libre tapé n'est pas copié", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-20T08:00:00.000Z"));
    const e = await refus({ week: WEEK, einsatz: E({ tag: 0 }), name: "Anna Muster", status: "abgelehnt", grund: "bin krank" });
    expect(e.grund).toBe("schicht_vorbei");
    expect(JSON.stringify(e)).not.toMatch(PERSONNEL);
  });

  it("étape schreiben : session Anna sur une Schicht de Bernd → refus du magasin journalisé (andere_person)", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-03T08:00:00.000Z"));
    setVerlaufAkteur({ name: "Anna Muster", drole: "mitarbeiter", rolle: "mitarbeiter", maId: "ma-anna" });
    const e = await refus({ week: WEEK, einsatz: E({ name: "Bernd Beispiel", maId: "ma-bernd" }), name: "Bernd Beispiel", status: "bestaetigt" });
    expect(e.details).toMatchObject({ befehl: "schichtBestaetigen", schritt: "schreiben", motiv: "andere_person" });
    expect(e.grund).toBe("andere_person");
    expect(JSON.stringify(e)).not.toMatch(/Bernd|Beispiel|ma-bernd|ma-anna/);
  });
});

describe("D6 — le moteur : un refus à l'écriture (serveur, réseau) passe par le même journal", () => {
  it("schreiben lève → une entrée, étape schreiben, et l'erreur remonte telle quelle", async () => {
    const befehl = befehlDefinieren("d6ProbeSchreibFehler", { bereich: "bestaetigung", titel: "Probe",
      rechte: OHNE("banc"), pruefen: OHNE("banc"),
      schreiben: async () => { throw new Error("RPC refusée"); },
      auswirkungen: OHNE("banc"), verlauf: OHNE("banc"), meldungen: OHNE("banc"), invalidieren: OHNE("banc"),
      ablehnung: (ctx, schritt, text) => ({ aktion: "probe_verweigert", details: { schritt, text } }) });
    await expect(befehl({})).rejects.toThrow("RPC refusée");
    const e = spur.mock.calls.map((c) => c[0]).filter((x) => x && x.aktion === "probe_verweigert");
    expect(e).toEqual([{ aktion: "probe_verweigert", details: { schritt: "schreiben", text: "RPC refusée" } }]);
  });
});
