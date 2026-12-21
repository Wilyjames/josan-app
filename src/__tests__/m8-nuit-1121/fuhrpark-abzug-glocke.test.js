// ============================================================
//  NUIT 21.11 · n°238 (OUI M3 ulyq, paie) — fuhrparkAbzug.js : `melde` avalait
//  l'échec de la cloche. Le Lohn confirmait/refusait un Abzug, la notification
//  au salarié ou au Fuhrpark se perdait (adresse refusée, réseau), et personne
//  ne le savait : ni le journal, ni l'écran, ni l'appelant.
//  Clé neuve AUS : lohn:fuhrpark_abzug_glocke_1121 (lue === true).
//   AN  : melde rend le succès ; glocke "gesendet" | "verloren" au logEreignis
//         et au retour ; l'écran le dit.
//   AUS : l'app d'hier, mot pour mot (aucun champ glocke, aucun message).
//  Conditions M3 : aucun montant changé ; aucun Abzug en double (2 appels → 1).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const LOG = vi.hoisted(() => []);
vi.mock("../../lib/verlauf.js", async (orig) => {
  const m = await orig();
  return { ...m, logEreignis: async (e, ...r) => { LOG.push(e); return m.logEreignis(e, ...r); } };
});

import { _readFromFuerBank } from "../../data/backendFlag.js";
import { MEM, setDemo, sSet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _resetDemo, notificationsRepository } from "../../modules/notifications/repository.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";
import { fuhrparkAbzugTuer } from "../../modules/fuhrpark/abzugTuer.js";
import { fuhrparkAbzugRepository } from "../../modules/lohn/fuhrparkAbzug.js";
import { abzuegeJeMitarbeiter } from "../../modules/lohn/logic.js";

const K = "lohn:fuhrpark_abzug_glocke_1121";
const FZ = { id: "fz-1", kennzeichen: "SP-JO 1", typ: "auto", status: "aktiv" };
const A = { id: "ma-a", name: "Fahrer A" };
const karte = (v) => _readFromFuerBank({ "fuhrpark:bussgeld_abzug": "an", ...(v === undefined ? {} : { [K]: v }) });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  LOG.length = 0; vi.restoreAllMocks();
  setDemo(true); _resetDemo(); karte(undefined);
  setVerlaufAkteur({ name: "Büro", rolle: "Fuhrpark" });
  await sSet("state:fuhrpark", { fahrzeuge: [FZ], zuordnungen: [], protokolle: [], ereignisse: [], kfzKosten: [], versicherungen: [], einstellungen: {} });
});

async function vorschlag() {
  const e = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "bussgeld", datum: "2026-11-03", uhrzeit: "10:00",
    beschreibung: "Geschwindigkeit", kosten: 115, dateiId: "file-bescheid", fname: "bescheid.pdf",
    fahrerMaId: A.id, fahrerName: A.name, fahrerQuelle: "protokoll", wer: "Büro" });
  await fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 115, monat: "2026-11", bearbeiter: "Büro" });
  return (await fuhrparkAbzugRepository.uebersicht()).offen[0];
}
// la cloche du Fuhrpark (ou du salarié) se perd : sende lève pour cette adresse
function verliere(an) {
  const echt = notificationsRepository.sende.bind(notificationsRepository);
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { if (n && n.an === an) throw new Error("Adresse refusée"); return echt(n); });
}
const logVon = (aktion) => LOG.filter((e) => e && e.aktion === aktion);
const paie = async () => abzuegeJeMitarbeiter({ monat: "2026-11", fuhrpark: await fuhrparkAbzugRepository.bestaetigte() });
const summe = (m) => [...m.values()].reduce((s, x) => s + (Array.isArray(x) ? x.reduce((t, y) => t + (Number(y.betrag) || 0), 0) : Number(x && x.summe) || Number(x) || 0), 0);

describe("n°238 · clé AN : la cloche perdue se voit", () => {
  it("bestaetigen : la cloche du Fuhrpark se perd → glocke « verloren » au retour et au journal ; le montant ne change pas", async () => {
    karte("an"); const v = await vorschlag(); verliere("dispo:fuhrpark");
    const d = await fuhrparkAbzugRepository.bestaetigen({ id: v.id, monat: "2026-11", bearbeiter: "Lohn", rolle: "lohn" });
    expect(d.glocke).toBe("verloren");
    expect(d.betrag).toBe(115);
    const l = logVon("fuhrpark_lohnabzug_bestaetigt"); expect(l).toHaveLength(1);
    expect(l[0].details.glocke).toBe("verloren");
  });
  it("bestaetigen : les deux cloches partent → « gesendet »", async () => {
    karte("an"); const v = await vorschlag();
    const d = await fuhrparkAbzugRepository.bestaetigen({ id: v.id, monat: "2026-11", bearbeiter: "Lohn", rolle: "lohn" });
    expect(d.glocke).toBe("gesendet");
    expect(logVon("fuhrpark_lohnabzug_bestaetigt")[0].details.glocke).toBe("gesendet");
  });
  it("ablehnen : la cloche du salarié se perd → « verloren » au retour et au journal", async () => {
    karte("an"); const v = await vorschlag(); verliere("ma:" + A.id);
    const d = await fuhrparkAbzugRepository.ablehnen({ id: v.id, grund: "Widerspruch", bearbeiter: "Lohn", rolle: "lohn" });
    expect(d.glocke).toBe("verloren");
    expect(logVon("fuhrpark_lohnabzug_abgelehnt")[0].details.glocke).toBe("verloren");
  });
  it("la décision STOCKÉE ne porte pas la cloche (la paie lit le magasin tel qu'hier)", async () => {
    karte("an"); const v = await vorschlag(); verliere("dispo:fuhrpark");
    await fuhrparkAbzugRepository.bestaetigen({ id: v.id, monat: "2026-11", rolle: "lohn" });
    const best = await fuhrparkAbzugRepository.bestaetigte();
    expect(best).toHaveLength(1); expect("glocke" in best[0]).toBe(false);
  });
  it("l'écran du Lohn dit la cloche perdue (FuhrparkAbzuegeTeil passe le retour au juge, pour les deux gestes)", () => {
    const src = readFileSync("src/modules/lohn/components/FuhrparkAbzuegeTeil.jsx", "utf8");
    expect((src.match(/glockeHinweis\(/g) || []).length).toBe(2);
  });
});

describe("n°238 · aucun Abzug en double (condition M3)", () => {
  for (const v of ["an", undefined]) {
    it(`2 appels concurrents de bestaetigen → 1 seul Abzug de 115 (clé ${v ?? "absente"})`, async () => {
      karte(v); const p = await vorschlag();
      const r = await Promise.allSettled([
        fuhrparkAbzugRepository.bestaetigen({ id: p.id, monat: "2026-11", rolle: "lohn" }),
        fuhrparkAbzugRepository.bestaetigen({ id: p.id, monat: "2026-11", rolle: "lohn" }),
      ]);
      expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
      expect(await fuhrparkAbzugRepository.bestaetigte()).toHaveLength(1);
      expect(summe(await paie())).toBe(115);
    });
  }
});

describe("n°238 · témoin des cartes : tout sauf true = AUS = l'app d'hier", () => {
  for (const v of [undefined, "", "aus", "ein", true, "AN"]) {
    it(`clé = ${JSON.stringify(v)} : aucun champ glocke, ni au retour ni au journal ; écran muet`, async () => {
      karte(v); const p = await vorschlag(); verliere("dispo:fuhrpark");
      const d = await fuhrparkAbzugRepository.bestaetigen({ id: p.id, monat: "2026-11", rolle: "lohn" });
      expect("glocke" in d).toBe(false);
      expect("glocke" in logVon("fuhrpark_lohnabzug_bestaetigt")[0].details).toBe(false);
      let hinweis = "";
      try { hinweis = (await import("../../modules/lohn/abzugGlocke.js")).glockeHinweis({ glocke: "verloren" }); } catch { hinweis = ""; }
      expect(hinweis).toBe("");
    });
  }
  it("clé « an » : le juge de l'écran parle", async () => {
    karte("an");
    const { glockeHinweis } = await import("../../modules/lohn/abzugGlocke.js");
    expect(glockeHinweis({ glocke: "verloren" })).toMatch(/nicht zugestellt/);
    expect(glockeHinweis({ glocke: "gesendet" })).toBe("");
  });
});
