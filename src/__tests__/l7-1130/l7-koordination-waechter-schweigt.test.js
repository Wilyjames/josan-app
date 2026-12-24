// ============================================================
//  L7 · 30.11.2026 (C43) — LA SENTINELLE SE TAIT QUAND LE SERVEUR MÈNE L'ESCALADE.
//  Sous read_from["koordination:eskalation_server_1130"] = "an", aufgabe_eskalation_fuehren (Wächter-Uhr)
//  pose et retire les cloches « aufgabe-eskal:* » ; KoordinationWaechter ne doit ni les poser ni les
//  retirer (jamais deux émetteurs, jamais un raeumeAuf qui efface ce que le serveur vient de poser).
//  AUS (défaut, ou toute autre valeur) : la sentinelle d'avant. Le composant n'a pas de DOM au banc :
//  la preuve est l'interrupteur lu par la vraie fonction + l'ANCRAGE de la garde dans le texte réel.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { eskalationServerFuehrt, eskalationServerFuehrtEcht, ESKALATION_SERVER_SCHALTER } from "../../modules/koordination/eskalationServer.js";

const QUELLE = readFileSync(new URL("../../modules/koordination/components/KoordinationWaechter.jsx", import.meta.url), "utf8");
afterEach(() => _readFromFuerBank(null));

describe("L7 · KoordinationWaechter et l'escalade serveur", () => {
  it("l'interrupteur : absent, « aus », « ein » → la sentinelle mène ; « an » → le serveur mène", () => {
    expect(ESKALATION_SERVER_SCHALTER).toBe("koordination:eskalation_server_1130");
    _readFromFuerBank({});
    expect(eskalationServerFuehrt()).toBe(false);
    _readFromFuerBank({ [ESKALATION_SERVER_SCHALTER]: "aus" });
    expect(eskalationServerFuehrt()).toBe(false);
    _readFromFuerBank({ [ESKALATION_SERVER_SCHALTER]: "ein" });
    expect(eskalationServerFuehrt()).toBe(false);
    _readFromFuerBank({ [ESKALATION_SERVER_SCHALTER]: "an" });
    expect(eskalationServerFuehrt()).toBe(true);
  });
  it("JUMEAU-2 (24.12.) : la clé seule ne suffit pas — horloge arrêtée ou illisible, la sentinelle garde la famille", async () => {
    const uhr = (s) => async () => s;
    _readFromFuerBank({});
    expect(await eskalationServerFuehrtEcht(uhr({ aktiv: true, uebernommen: [] }))).toBe(false);
    _readFromFuerBank({ [ESKALATION_SERVER_SCHALTER]: "an" });
    expect(await eskalationServerFuehrtEcht(uhr({ aktiv: true, uebernommen: [] }))).toBe(true);
    expect(await eskalationServerFuehrtEcht(uhr({ aktiv: false, uebernommen: [] }))).toBe(false);
    expect(await eskalationServerFuehrtEcht(uhr(null))).toBe(false);
    expect(await eskalationServerFuehrtEcht(async () => { throw new Error("netz"); })).toBe(false);
  });
  it("la garde est AVANT la pose et le retrait, après la garde de lecture", () => {
    expect(QUELLE).toContain('import { eskalationServerFuehrt, eskalationServerFuehrtEcht } from "../eskalationServer.js";');
    const effekt = QUELLE.slice(QUELLE.indexOf("if (!ko.gelesen) return;\n    const serverSchalter = eskalationServerFuehrt();"));
    expect(effekt.length).toBeGreaterThan(0);
    const garde = effekt.indexOf("if (serverSchalter && await eskalationServerFuehrtEcht()) { zuletzt.current = null; return; }");
    expect(garde).toBeGreaterThan(-1);
    expect(garde).toBeLessThan(effekt.indexOf("notificationsRepository.sendeAlle(notifs)"));
    expect(garde).toBeLessThan(effekt.indexOf("notificationsRepository.raeumeAuf({ praefix: AUFGABE_ESKALATION_PRAEFIX"));
  });
});
