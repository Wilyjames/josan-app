// ============================================================
//  12.11.2026 · M2 — LE REFUS « nicht_planbar » CÔTÉ CLIENT.
//  Serveur : 20261111429900 (branche m2/zero-plansperre-srv-1111), sous
//  read_from["plan.sperre_serveur"] = "ein", plan_woche_schreiben refuse
//  l'AJOUT d'un homme gesperrt : { ok:false, code:"nicht_planbar", meldung,
//  kaesten, zeilen:[{kasten,tag,zeile,funktion}], woche, gelesen } — rien
//  n'est écrit, aucun nom dans la réponse.
//  ROUGE avant (planung.js:490 `PLAN_TABELLEN_REFUS` sans nicht_planbar) :
//   · l'écran disait « plan_woche_schreiben: nicht_planbar » ;
//   · la semaine retenue au rejeu tombait en « unbekannt », erneut: true —
//     « Erneut versuchen » renvoyait une semaine que le serveur refuse encore.
//  VERT après : une phrase allemande, jamais rejouée (erneut: false), la
//  saisie de l'écran intacte, les autres codes inchangés.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const faux = vi.hoisted(() => ({ aufrufe: [], antworten: {} }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      const a = faux.antworten[nom];
      return { data: typeof a === "function" ? a(args) : a, error: null };
    },
  },
}));

import * as P from "../../data/repositories/planung.js";
import { PAPIERKORB_GRUND } from "../../modules/papierkorb/logic.js";
import { packWeek, emptyBlock } from "../../lib/woche.js";

const { planungRepository, FLAG_KEY, PLAN_TABELLEN_REFUS, rejeuInDieTabellen } = P;
const TAG = "16.11-22.11.26";
function woche(person = null) {
  const b = emptyBlock();
  b.titles[0] = "Musterstrecke";
  b.days = b.days.map((d) => ({ ...d, uhrzeit: "07:00 - 15:00", kunde: "DB Netz" }));
  if (person) b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? { gemeldet: person, funktion: "SiPo" } : {})) }];
  return { tag: TAG, monday: new Date(2026, 10, 16).toISOString(), blocks: [b] };
}
const gelesen = { struktur: "s1", bloecke: ["h1"] };
// La réponse exacte du noyau greffé (20261111429900, plan_woche_schreiben_kern).
const refus = () => ({
  ok: false, code: "nicht_planbar",
  meldung: "Mitarbeiter nicht planbar (Plansperre: Nachweis fehlt oder abgelaufen) — nicht planbar als SiPo. Die Woche wurde nicht übernommen.",
  kaesten: [0], zeilen: [{ kasten: 0, tag: 0, zeile: 0, funktion: "SiPo" }],
  woche: packWeek(woche()), gelesen,
});
const schreibAufrufe = () => faux.aufrufe.filter((a) => a.nom === "plan_woche_schreiben" || a.nom === "plan_woche_schreiben_zeile");

let store;
beforeEach(() => {
  store = {};
  globalThis.localStorage = {
    getItem: (k) => (k === FLAG_KEY ? "tables" : store[k] ?? null),
    setItem: (k, v) => { store[k] = v; },
    removeItem: (k) => { delete store[k]; },
  };
  faux.aufrufe = [];
  faux.antworten = { plan_woche_lesen: { woche: packWeek(woche()), gelesen }, plan_woche_schreiben: refus };
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { delete globalThis.localStorage; vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("nicht_planbar · la phrase", () => {
  it("① PLAN_TABELLEN_REFUS connaît nicht_planbar : gesperrt, pas planifiable, semaine non écrite, sans promesse", () => {
    const t = PLAN_TABELLEN_REFUS.nicht_planbar;
    expect(t).toBeTypeOf("string");
    expect(t).toMatch(/nicht planbar/);
    expect(t).toMatch(/Plansperre/);
    expect(t).toMatch(/gesperrte Person kann nicht eingeplant werden/);
    expect(t).toMatch(/Die Woche wurde nicht übernommen/);
    expect(t).not.toMatch(/Beim nächsten Speichern|wird zusammengeführt|automatisch|später/i);
    expect(t).not.toMatch(/Keine Berechtigung/);   // ce n'est pas un refus de droit (istRechtRefus)
  });
});

describe("nicht_planbar · l'écriture de l'écran", () => {
  it("② writeWeekZusammengefuehrt : refus nommé, phrase allemande, UN SEUL appel à la RPC", async () => {
    await planungRepository.readWeek(TAG);
    const meins = woche("Max Muster");
    await expect(planungRepository.writeWeekZusammengefuehrt(TAG, meins))
      .rejects.toMatchObject({ code: "nicht_planbar", message: PLAN_TABELLEN_REFUS.nicht_planbar });
    expect(schreibAufrufe()).toHaveLength(1);
  });

  it("③ la saisie locale n'est pas perdue : l'objet de l'écran intact, la base remise, le KV non écrit", async () => {
    await planungRepository.readWeek(TAG);
    const basisVorher = JSON.stringify(P.planBasis(TAG));
    const meins = woche("Max Muster");
    const meinsVorher = JSON.stringify(meins);
    const kvVorher = JSON.stringify(Object.keys(store).filter((k) => k.includes("plan:week:")).map((k) => [k, store[k]]));
    const e = await planungRepository.writeWeekZusammengefuehrt(TAG, meins).catch((x) => x);
    expect(e).toBeInstanceOf(Error);
    expect(e.message, "le refus se DIT, jamais en silence").toBe(PLAN_TABELLEN_REFUS.nicht_planbar);
    expect(JSON.stringify(meins), "la semaine de l'écran garde la personne saisie").toBe(meinsVorher);
    expect(JSON.stringify(P.planBasis(TAG)), "la base de fusion revient où elle était").toBe(basisVorher);
    expect(JSON.stringify(Object.keys(store).filter((k) => k.includes("plan:week:")).map((k) => [k, store[k]]))).toBe(kvVorher);
  });

  it("④ writeWeek (sans fusion) : même refus, un seul appel", async () => {
    await planungRepository.readWeek(TAG);
    await expect(planungRepository.writeWeek(TAG, woche("Max Muster"))).rejects.toMatchObject({ code: "nicht_planbar" });
    expect(schreibAufrufe()).toHaveLength(1);
  });
});

describe("nicht_planbar · le rejeu (semaine déposée sur l'appareil)", () => {
  it("⑤ jamais rejoué : retenue avec sa phrase, erneut: false, « Erneut versuchen » n'envoie rien", async () => {
    const json = JSON.stringify(packWeek(woche("Max Muster")));
    expect(await rejeuInDieTabellen("plan:week:" + TAG, json)).toBe(false);
    expect(schreibAufrufe()).toHaveLength(1);
    const offen = P.planRejeuOffen();
    expect(offen).toHaveLength(1);
    expect(offen[0]).toMatchObject({ tag: TAG, grund: "nicht_planbar", erneut: false, text: PLAN_TABELLEN_REFUS.nicht_planbar });
    expect(JSON.parse(store[P.PLAN_REJEU_OFFEN_KEY])[TAG].json, "la saisie reste sur l'appareil").toBe(json);
    store["plan:week:" + TAG] = json;   // la copie KV porte encore exactement cette semaine
    expect(await P.planRejeuErneut()).toBe(0);
    expect(await P.planRejeuErneut({ nurNetz: true })).toBe(0);
    expect(schreibAufrufe(), "aucun second envoi").toHaveLength(1);
    expect(P.planRejeuOffen()[0].grund).toBe("nicht_planbar");
  });

  it("⑥ le bandeau dit la phrase, propose « Verstanden », jamais « Erneut versuchen »", async () => {
    await rejeuInDieTabellen("plan:week:" + TAG, JSON.stringify(packWeek(woche("Max Muster"))));
    vi.stubGlobal("navigator", { onLine: true });
    vi.stubGlobal("window", { storage: {}, addEventListener() {}, removeEventListener() {} });
    const OfflineLeiste = (await import("../../components/OfflineLeiste.jsx")).default;
    const html = renderToStaticMarkup(createElement(OfflineLeiste));
    expect(html).toMatch(/Plan-Woche nicht übernommen/);
    expect(html).toContain("eine gesperrte Person kann nicht eingeplant werden");
    expect(html).toMatch(/Verstanden/);
    expect(html).not.toMatch(/Erneut versuchen/);
    P.planRejeuVerstanden(TAG);
    expect(P.planRejeuOffen()).toEqual([]);
  });
});

describe("nicht_planbar · les autres codes inchangés", () => {
  it("⑦ les phrases voisines, mot pour mot", () => {
    expect(PLAN_TABELLEN_REFUS.kasten_geaendert).toBe("Dieser Kasten wurde gerade von jemand anderem geändert. Deine Eingabe wurde NICHT gespeichert — bitte erneut eintragen.");
    expect(PLAN_TABELLEN_REFUS.struktur_geaendert).toBe("Die Woche wurde gerade umgebaut (Kasten hinzugefügt, entfernt oder verschoben). Beim nächsten Speichern wird zusammengeführt.");
    expect(PLAN_TABELLEN_REFUS.erst_lesen).toBe("Die Woche muss zuerst neu geladen werden.");
    expect(PLAN_TABELLEN_REFUS.woche_ohne_montag).toBe("Diese Woche hat keinen Montag und kann nicht in die Tabellen geschrieben werden.");
    expect(PLAN_TABELLEN_REFUS.spalten_recht).toBe("Keine Berechtigung für diese Spalte des Wochenplans — nur die eigene Spalte (plan_spalten_rechte). Die Woche wurde nicht übernommen.");
    // 14.11.2026 · train 41 (C-PLAN-a) : la tete du gel 39 porte en plus `monat_geschlossen`
    // (T14, 20261112431130). Le banc fige la LISTE : il la relit telle qu'elle est aujourd'hui.
    expect(Object.keys(PLAN_TABELLEN_REFUS).sort()).toEqual(["erst_lesen", "kasten_geaendert", "monat_geschlossen", "nicht_planbar", "spalten_recht", "struktur_geaendert", "woche_ohne_montag"]);
  });

  it("⑧ le rejeu des autres codes : kasten_geaendert rejouable, spalten_recht = recht sans rejeu, inconnu = unbekannt", async () => {
    const json = JSON.stringify(packWeek(woche("Max Muster")));
    const grund = async (antwort) => {
      faux.antworten.plan_woche_schreiben = antwort;
      await rejeuInDieTabellen("plan:week:" + TAG, json);
      const [e] = P.planRejeuOffen(); P.planRejeuVerstanden(TAG); return e;
    };
    expect(await grund({ ok: false, code: "kasten_geaendert", gelesen })).toMatchObject({ grund: "kasten_geaendert", erneut: true, text: PLAN_TABELLEN_REFUS.kasten_geaendert });
    expect(await grund({ ok: false, code: "spalten_recht", gelesen })).toMatchObject({ grund: "recht", erneut: false, text: P.PLAN_REJEU_TEXT.recht });
    expect(await grund({ ok: false, code: "struktur_geaendert", gelesen })).toMatchObject({ grund: "struktur_geaendert", erneut: true });
    expect(await grund({ ok: false, code: "voellig_neu", gelesen })).toMatchObject({ grund: "unbekannt", erneut: true, text: P.PLAN_REJEU_TEXT.unbekannt });
  });

  it("⑨ kasten_geaendert reste refusionné jusqu'à 3 fois (nicht_planbar n'emprunte pas ce chemin)", async () => {
    await planungRepository.readWeek(TAG);
    faux.antworten.plan_woche_schreiben = { ok: false, code: "kasten_geaendert", kaesten: [0], gelesen };
    await expect(planungRepository.writeWeekZusammengefuehrt(TAG, woche("Max Muster"))).rejects.toMatchObject({ code: "kasten_geaendert" });
    expect(schreibAufrufe(), "champs différents : relu et refusionné, borné à 3").toHaveLength(3);
  });
});

describe("nicht_planbar · Papierkorb", () => {
  it("⑩ papierkorb_wiederherstellen rend grund = nicht_planbar : la phrase existe et ne promet rien", () => {
    expect(PAPIERKORB_GRUND.nicht_planbar).toMatch(/nicht planbar/);
    expect(PAPIERKORB_GRUND.nicht_planbar).toMatch(/nichts wiederhergestellt/);
    expect(PAPIERKORB_GRUND.kasten_geaendert).toBe("Die Woche wurde gerade geändert — bitte erneut versuchen.");
  });
});
