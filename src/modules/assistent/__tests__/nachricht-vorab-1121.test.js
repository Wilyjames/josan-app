// ============================================================
//  SMART-FIN-1121 · LOT 7 — « Schick eine Nachricht » N'ÉCHOUE QU'APRÈS LE OUI.
//
//  VU AU NAVIGATEUR (local, ?demo=dispo, Administrator, 21.11.2026, avec
//  `josan.handeln` allumée) : « Schick eine Nachricht » montre l'ordre
//  « Nachricht senden » avec « Ja, ausführen » ; après le oui : « Nicht
//  vollständig ausgeführt … Ohne Personalkennung lässt sich niemand
//  benachrichtigen. » L'ordre voisin « Erinnere … » dit ce manque AVANT le oui
//  (« Empfänger unbekannt »), parce qu'il a un brouillon ; « Nachricht
//  senden » n'en a pas.
//
//  CE QUE LE BANC TIENT. Sous la clé `josan:nachricht_vorab_1121` allumée
//  (« an », avec `josan.handeln`), l'ordre « nachricht-senden » reçoit le même
//  brouillon que « erinnern » : le destinataire est cherché par la porte de
//  l'hôte (`empfaengerFuer`, la MÊME que le lot joue après le oui) ; inconnu,
//  le brouillon est bloqué et rien ne part. Connu, il attend le oui. Aucune
//  étape n'est ajoutée à l'ordre. Clé éteinte : le befehl d'hier, l'objet
//  lui-même (témoin des cartes).
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { handelnBefehl, PRUEFUNG, HANDELN_ART, NACHRICHT_VORAB_SCHALTER, nachrichtVorabAn } from "../handeln.js";
import { zuAuftrag } from "../../../lib/assistent/auftragKatalog.js";

const CLE = "josan:nachricht_vorab_1121";
const HANDELN = "josan.handeln";
const ALLE = ["sende", "logEreignis", "gehZu", "ketteStarten"];
const befehlVon = (lesart) => ({ ...zuAuftrag(lesart, { tueren: ALLE }), titel: null, lesart });
const OHNE = { verb: "schick", roh: "Schick eine Nachricht" };
const MIT = { verb: "schick", person: "Berta Muster", roh: "Schick Berta Muster eine Nachricht: Treffpunkt 6 Uhr" };
const FREMD = { verb: "schick", person: "Niemand Hier", roh: "Schick Niemand Hier eine Nachricht" };
const KRANK = { verb: "schick", person: "Berta Muster", roh: "Schick Berta Muster eine Nachricht, sie ist krank" };

function tueren() {
  const ruf = { sende: 0, empfaengerFuer: 0, ketteStarten: 0 };
  const t = {
    sende: async () => { ruf.sende += 1; return { ok: true }; },
    logEreignis: async () => {},
    empfaengerFuer: async (n) => { ruf.empfaengerFuer += 1; return n === "Berta Muster" ? "ma:berta-m" : null; },
    ketteStarten: async () => { ruf.ketteStarten += 1; return { ok: true }; },
  };
  return { t, ruf };
}

beforeEach(() => _readFromFuerBank(null));
afterAll(() => _readFromFuerBank(null));

describe("SMART-FIN-1121 · lot 7 — la clé", () => {
  it("son nom ; lue « an » seulement, dans un try/catch (témoin des cartes)", () => {
    expect(NACHRICHT_VORAB_SCHALTER).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) {
      _readFromFuerBank(k); expect(nachrichtVorabAn(), JSON.stringify(k)).toBe(false);
    }
    _readFromFuerBank({ [CLE]: "an" }); expect(nachrichtVorabAn()).toBe(true);
  });
  it("l'ordre du catalogue est bien « nachricht-senden »", () => {
    expect(befehlVon(OHNE).auftrag.id).toBe("nachricht-senden");
  });
});

describe("SMART-FIN-1121 · lot 7 — clé éteinte : le befehl d'hier", () => {
  for (const [nom, karte] of [["tout éteint", null], ["josan.handeln seule", { [HANDELN]: "ein" }], ["la clé sans josan.handeln", { [CLE]: "an" }]])
    it(`${nom} : l'objet lui-même, aucune porte appelée`, async () => {
      _readFromFuerBank(karte);
      const { t, ruf } = tueren();
      for (const l of [OHNE, MIT, FREMD]) { const b = befehlVon(l); expect(await handelnBefehl(b, { tueren: t })).toBe(b); }
      expect(ruf).toEqual({ sende: 0, empfaengerFuer: 0, ketteStarten: 0 });
    });
});

describe("SMART-FIN-1121 · lot 7 — clé allumée : le destinataire se cherche AVANT le oui", () => {
  const AN = { [HANDELN]: "ein", [CLE]: "an" };
  for (const [nom, lesart] of [["sans destinataire", OHNE], ["destinataire inconnu", FREMD]])
    it(`${nom} : contrôle « verweigert », brouillon bloqué, rien ne part`, async () => {
      _readFromFuerBank(AN);
      const { t, ruf } = tueren();
      const b = await handelnBefehl(befehlVon(lesart), { tueren: t });
      expect(b.entwurf.art).toBe(HANDELN_ART.NACHFASSEN);
      expect(b.pruefungen).toEqual([{ art: "empfaenger", stand: PRUEFUNG.VERWEIGERT, text: "Empfänger unbekannt: niemand bekäme die Nachricht." }]);
      expect(b.blockiert).toBe(true);
      expect(ruf.sende).toBe(0);
    });
  it("destinataire connu : le brouillon attend le oui, rien n'est envoyé", async () => {
    _readFromFuerBank(AN);
    const { t, ruf } = tueren();
    const b0 = befehlVon(MIT);
    const b = await handelnBefehl(b0, { tueren: t });
    expect(b.wartetAufJa).toBe(true);
    expect(b.blockiert).toBe(false);
    expect(b.pruefungen).toEqual([{ art: "empfaenger", stand: PRUEFUNG.OK, text: "Empfänger gefunden." }]);
    expect(b.auftrag.schritte).toEqual(b0.auftrag.schritte);
    expect(ruf.sende).toBe(0);
  });
  it("aucune étape n'est ajoutée à un message, même avec un mot d'absence (la chaîne reste à « Erinnere … »)", async () => {
    _readFromFuerBank(AN);
    const { t, ruf } = tueren();
    const b0 = befehlVon(KRANK);
    const b = await handelnBefehl(b0, { tueren: t });
    expect(b.auftrag.schritte).toEqual(b0.auftrag.schritte);
    expect(b.entwurf.zeilen.map(([k]) => k)).not.toContain("Danach");
    expect(ruf.ketteStarten).toBe(0);
  });
  it("« Erinnere … » ne bouge pas : même brouillon avec et sans la clé", async () => {
    const l = { verb: "erinnere", person: "Berta Muster", roh: "Erinnere Berta Muster an die Stunden" };
    _readFromFuerBank({ [HANDELN]: "ein" }); const aus = await handelnBefehl(befehlVon(l), { tueren: tueren().t });
    _readFromFuerBank(AN); const an = await handelnBefehl(befehlVon(l), { tueren: tueren().t });
    expect(JSON.stringify(an)).toBe(JSON.stringify(aus));
  });
});

// ------------------------------------------------------------
//  REVUE CTRL (22.11.2026) — la mise à l'écart de la Ersatz-Kette pour un
//  message est ELLE AUSSI sous la clé : la ligne lit `nachrichtVorabAn()`.
//  Sous AUS, « nachricht-senden » n'entre pas dans le brouillon (artVon rend
//  null : le befehl est l'objet lui-même, tenu plus haut) ; la branche n'est
//  donc pas atteignable par la porte publique, et le banc tient la garde dans
//  la source, plus les deux comportements observables.
// ------------------------------------------------------------
describe("SMART-FIN-1121 · lot 7 — revue CTRL : l'écart de la Ersatz-Kette est sous la clé", () => {
  it("la source : la ligne ne met la chaîne à l'écart que si la clé est allumée", () => {
    const src = readFileSync(new URL("../handeln.js", import.meta.url), "utf8");
    expect(src).toContain('const k = txt(auftrag.id) === "nachricht-senden" && nachrichtVorabAn() ? null : ketteVorschlag(befehl, l, t, txt(a.an) || txt(l.person));');
    expect(src).not.toContain('txt(auftrag.id) === "nachricht-senden" ? null');
  });
  it("AUS : « Erinnere …, sie ist krank » propose ENCORE « Ersatz-Kette öffnen » ; un message n'a pas de brouillon", async () => {
    _readFromFuerBank({ [HANDELN]: "ein" });
    const { t } = tueren();
    const e = await handelnBefehl(befehlVon({ verb: "erinnere", person: "Berta Muster", roh: "Erinnere Berta Muster, sie ist krank" }), { tueren: t });
    expect(e.entwurf.zeilen).toContainEqual(["Danach", "Ersatz-Kette öffnen"]);
    const b0 = befehlVon(KRANK);
    expect(await handelnBefehl(b0, { tueren: t })).toBe(b0);
  });
  it("AN : « Erinnere …, sie ist krank » la propose toujours ; le message ne la propose pas", async () => {
    _readFromFuerBank({ [HANDELN]: "ein", [CLE]: "an" });
    const { t } = tueren();
    const e = await handelnBefehl(befehlVon({ verb: "erinnere", person: "Berta Muster", roh: "Erinnere Berta Muster, sie ist krank" }), { tueren: t });
    expect(e.entwurf.zeilen).toContainEqual(["Danach", "Ersatz-Kette öffnen"]);
    const m = await handelnBefehl(befehlVon(KRANK), { tueren: t });
    expect(m.entwurf.zeilen.map(([k]) => k)).not.toContain("Danach");
  });
});
