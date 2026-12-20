// 12.3 règle 2 (l. 915) · lot c3/v2-signale-buendeln-1220 — clé concept:v2_signale_buendeln_1220 (AUS : « Meine Signale » à l'octet).
import { describe, it, expect, afterEach } from "vitest";
import { echtStand } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2MeineSignale } from "../signaleTor.js";
import { meineV2Signale } from "../signale.js";
import { segmentText } from "../echt.js";
import { V2_SIGNALE_BUENDELN, v2SignaleBuendelnAn } from "../schalter.js";
import { buendeln } from "../../propagation/benachrichtigung.js";

alsProfil("einsatzleiter");
afterEach(() => schalterLeserSetzen(null));
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const DI_MITTAG = min("2026-12-15T11:00:00Z");
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const basis = (extra = {}) => ({ an: () => true, stand: MITTWOCH_NEIN, jetzt: () => DI_MITTAG, zustaende: () => false, ...extra });

const sig = (id, extra = {}) => ({ id: `signal:${id}|einsatzleiter`, an: { profil: "einsatzleiter" }, ort: "mein_zwilling", dossierId: id, was: "x", handeln: "du", bis: 100,
  wichtig: false, anzahl: 1, kanal: "normal", eskalation: null, zustand: "neu", erinnerungen: [], hinweis: null, ...extra });
const dos = (id) => ({ id, engagements: [`${id}|e`], gesundheit: true, ursachen: [], aenderung: [] });
const SIGNALE = [sig("d1", { bis: 300 }), sig("d2", { bis: 200 }), sig("d3", { bis: 250 }), sig("d4", { wichtig: true }), sig("d5", { kanal: "vorrang" }),
  sig("d6", { eskalation: { an: { profil: "einsatzleiter" }, ab: 90, grund: "g", ohneInhalt: true } })];
const WELT = { signale: SIGNALE, dossiers: SIGNALE.map((s) => dos(s.dossierId)), baustelle: Object.fromEntries(SIGNALE.map((s) => [`${s.dossierId}|e`, { baustelle: "B", zeit: "08:00–12:00" }])) };

describe("Bündeln · clé AUS = octet", () => {
  it("la clé : absente ou ≠ « an » → AUS", () => {
    schalterLeserSetzen(() => ({}));
    expect(v2SignaleBuendelnAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_SIGNALE_BUENDELN]: "aus" }));
    expect(v2SignaleBuendelnAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_SIGNALE_BUENDELN]: "an" }));
    expect(v2SignaleBuendelnAn()).toBe(true);
  });
  it("meineV2Signale : sans option, option false et option omise → sérialisation identique, avec et sans zustaende", () => {
    for (const zu of [false, true]) {
      const hier = JSON.stringify(meineV2Signale(WELT, "einsatzleiter", { zustaende: zu }));
      expect(JSON.stringify(meineV2Signale(WELT, "einsatzleiter", { zustaende: zu, buendeln: false }))).toBe(hier);
      expect(JSON.parse(hier).length).toBe(7);   // 3 informatives + important + prioritaire + signal d'escalade (ligne du dossier) + ligne d'escalade
    }
  });
  it("v2MeineSignale (porte) : clé AUS → lignes identiques à l'appel sans la porte buendeln", () => {
    const heute = v2MeineSignale("einsatzleiter", basis());
    expect(JSON.stringify(v2MeineSignale("einsatzleiter", basis({ buendeln: () => false })))).toBe(JSON.stringify(heute));
    expect(heute.length).toBeGreaterThan(0);
    expect(heute.some((z) => z.gebuendelt)).toBe(false);
  });
});

describe("Bündeln · clé AN", () => {
  it("3 informatives → UNE ligne ; important, prioritaire et escalade restent à part", () => {
    const aus = meineV2Signale(WELT, "einsatzleiter", {});
    const an = meineV2Signale(WELT, "einsatzleiter", { buendeln: true });
    const g = an.filter((z) => z.gebuendelt);
    expect(g.length).toBe(1);
    expect(g[0].anzahl).toBe(3);
    expect(g[0].signalName).toBe("3 Hinweise gebündelt");
    expect(g[0].funktion).toBe(`ohne Ton · 3 Hinweise zusammengefasst: 3× Schicht ohne Besetzung · frühestens bis ${segmentText({ von: 200, bis: 201 }).replace(/–.*$/, " Uhr")}`);   // la plus proche des 3 échéances (200)
    expect(g[0].kanal).toBe("still");
    expect(an.length).toBe(aus.length - 3 + 1);
    // les 3 autres lignes du dossier + l'escalade : identiques à hier
    const reste = (l) => l.filter((z) => !z.gebuendelt && !["d1", "d2", "d3"].some((d) => z.typ === `v2:signal:${d}|einsatzleiter`));
    expect(JSON.stringify(reste(an))).toBe(JSON.stringify(reste(aus)));
  });
  it("même règle que buendeln du moteur : ce qui est groupé = ce que buendeln groupe", () => {
    const g = buendeln(SIGNALE).find((x) => x.gebuendelt);
    expect(g.anzahl).toBe(3);
    expect(g.dossiers.sort()).toEqual(["d1", "d2", "d3"]);
  });
  it("une seule ligne informative : rien à regrouper, la ligne est celle d'hier", () => {
    const eins = { ...WELT, signale: [SIGNALE[0], SIGNALE[3]] };
    expect(JSON.stringify(meineV2Signale(eins, "einsatzleiter", { buendeln: true }))).toBe(JSON.stringify(meineV2Signale(eins, "einsatzleiter", {})));
  });
  it("aucune échéance lisible → « ohne Frist » ; la ligne groupée ne porte ni lieu, ni id de dossier, ni nom", () => {
    const o = { ...WELT, signale: [sig("d1", { bis: null }), sig("d2", { bis: null })], dossiers: [dos("d1"), dos("d2")] };
    const g = meineV2Signale(o, "einsatzleiter", { buendeln: true }).find((z) => z.gebuendelt);
    expect(g.funktion).toContain("frühestens bis ohne Frist");
    const txt = JSON.stringify([g.signalName, g.funktion]);
    expect(txt).not.toMatch(/d1|d2|08:00|\bB\b/);
    expect(g.dossierId).toBeUndefined();
  });
  it("un autre profil ne reçoit pas la ligne groupée de celui-ci", () => {
    expect(meineV2Signale(WELT, "chefin", { buendeln: true })).toEqual([]);
  });
  it("avec zustaende : le lien vers le Wochenplan V2 garde les Schichten regroupées", () => {
    const g = meineV2Signale(WELT, "einsatzleiter", { zustaende: true, buendeln: true }).find((z) => z.gebuendelt);
    expect(g.ziel).toEqual({ view: "plan", anker: "v2.wochenplan.band", engagements: ["d1|e", "d2|e", "d3|e"] });
  });
  it("de bout en bout (porte, clé AN, données réelles du banc) : lignes groupées sans fuite, rien d'écrit", () => {
    const heute = v2MeineSignale("einsatzleiter", basis());
    const an = v2MeineSignale("einsatzleiter", basis({ buendeln: () => true }));
    const info = heute.filter((z) => !/Frist erreicht/.test(z.signalName));
    if (info.length >= 2) {
      expect(an.filter((z) => z.gebuendelt).length).toBe(1);
      expect(an.length).toBe(heute.length - info.length + 1);
    } else {
      expect(JSON.stringify(an)).toBe(JSON.stringify(heute));
    }
    expect(JSON.stringify(an)).not.toMatch(/€|Abwesenheitsgrund|Urlaub|Krank/);
  });
});
