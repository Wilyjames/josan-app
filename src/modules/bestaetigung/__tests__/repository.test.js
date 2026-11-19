// Tests du repository bestaetigung (backend kv sur la mémoire — même code
// que la démo/recette) : extension rétrocompatible de state:conf,
// matérialisation d'une confirmation v1, « Ganze Woche bestätigen »,
// seed démo avec les 4 états, et garantie « state:conf jamais écrit ici ».
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import {
  bestaetigungRepository, bestaetigungBackend,
  seedeDemoBestaetigung, CONF_KEY, CONF2_KEY,
} from "../repository.js";
import {
  sKey, wKey, schnappschuss, wochenStatus, legacyProjektion, alleSchichtenVon, farbeFuer,
} from "../logic.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Semaine « démo » minimale avec les 5 noms du mode démo. */
function mkDemoWeek() {
  const mk = (titel, tage) => {
    const b = emptyBlock();
    for (const [d, cfg] of Object.entries(tage)) {
      b.titles[+d] = titel;
      b.days[+d] = { ...b.days[+d], uhrzeit: cfg.u, kunde: "InfraGo", status: cfg.st || "", tp: cfg.tp || "" };
      (cfg.p || []).forEach(([fn, who]) => {
        const row = mkPers();
        row.perDay[+d] = { funktion: fn, gemeldet: who, abgerechnet: "", auto: "" };
        b.pers.push(row);
      });
    }
    return b;
  };
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [
    mk("Kaiserslautern Hbf", {
      0: { u: "07:00-19:00", tp: "Gleis 1", p: [["100 SI", "Enno Sandmark"], ["150 SA", "Arvid Brachfeld"]] },
      1: { u: "07:00-17:00", p: [["100 SI", "Enno Sandmark"], ["150 SA", "Arvid Brachfeld"]] } }),
    mk("Mannheim Rbf", {
      1: { u: "06:00-16:00", p: [["300 SAS", "Linus Tannreich"], ["200 ARB", "Sverre Morgental"]] } }),
    mk("BÜ Wiesloch", {
      3: { u: "05:00-13:00", p: [["325 BÜP", "Joris Fernbach"]] } }),
  ] };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // backend kv sur MEM — exactement le chemin de la recette
  setVerlaufAkteur(null);
});

describe("sélection de backend", () => {
  it("DEMO → kv (l'implémentation mémoire, aucune requête réseau)", () => {
    expect(bestaetigungBackend()).toBe("kv");
  });
});

describe("rétrocompat state:conf (l'ancien format reste lisible)", () => {
  it("une entrée v1 existante rend la semaine du MA verte via list()", async () => {
    const w = mkDemoWeek();
    MEM[CONF_KEY] = { [wKey(w.tag, "Enno Sandmark")]: "2026-07-16T10:00:00Z" };
    const { conf, conf2 } = await bestaetigungRepository.list(w.tag);
    const map = wochenStatus(w, conf, conf2);
    for (const e of weekEinsaetze(w).filter((x) => x.name === "Enno Sandmark"))
      expect(map.get(e.id).st).toBe("bestaetigt");
    expect(legacyProjektion(w, "Enno Sandmark", map)).toBe(true);
  });

  it("le repository n'écrit JAMAIS state:conf (la projection reste au setConf legacy)", async () => {
    const w = mkDemoWeek();
    const vorher = { [wKey(w.tag, "Enno Sandmark")]: "2026-07-16T10:00:00Z" };
    MEM[CONF_KEY] = vorher;
    const e = weekEinsaetze(w).find((x) => x.name === "Enno Sandmark");
    await bestaetigungRepository.antwort({ tag: w.tag, name: e.name, schichtKey: sKey(e),
      status: "abgelehnt", grund: "Termin", snap: schnappschuss(e, w.monday),
      alleSchichten: alleSchichtenVon(w, e.name) });
    expect(MEM[CONF_KEY]).toBe(vorher);          // même référence : intouché
    expect(MEM[CONF2_KEY]).toBeDefined();        // le tri-état vit dans la clé à part
  });

  it("matérialisation : refuser UNE Schicht d'une semaine confirmée v1 laisse les AUTRES vertes", async () => {
    const w = mkDemoWeek();
    MEM[CONF_KEY] = { [wKey(w.tag, "Enno Sandmark")]: "2026-07-16T10:00:00Z" };
    const eigene = weekEinsaetze(w).filter((x) => x.name === "Enno Sandmark");
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Enno Sandmark",
      schichtKey: sKey(eigene[0]), status: "abgelehnt", grund: "krank",
      snap: schnappschuss(eigene[0], w.monday), alleSchichten: alleSchichtenVon(w, "Enno Sandmark") });
    // le refus est plus récent que l'entrée v1 → il gagne SUR CETTE Schicht,
    // l'autre reste verte (matérialisée depuis la confirmation v1)
    const { conf2 } = await bestaetigungRepository.list(w.tag);
    const map = wochenStatus(w, {}, conf2); // même sans l'entrée v1 : tout est matérialisé
    expect(map.get(eigene[0].id)).toMatchObject({ st: "abgelehnt", grund: "krank" });
    expect(map.get(eigene[1].id).st).toBe("bestaetigt");
    expect(legacyProjektion(w, "Enno Sandmark", map)).toBe(false); // → le composant retire l'entrée v1
  });
});

describe("réponses tri-état & « Ganze Woche bestätigen »", () => {
  it("bestaetigt écrit version (fingerprint) + snapshot ; ablehnen porte le motif", async () => {
    const w = mkDemoWeek();
    const e = weekEinsaetze(w).find((x) => x.name === "Linus Tannreich");
    await bestaetigungRepository.antwort({ tag: w.tag, name: e.name, schichtKey: sKey(e),
      status: "bestaetigt", snap: schnappschuss(e, w.monday), alleSchichten: alleSchichtenVon(w, e.name) });
    const eintrag = MEM[CONF2_KEY][wKey(w.tag, e.name)].schichten[sKey(e)];
    expect(eintrag.st).toBe("bestaetigt");
    expect(eintrag.v).toContain("2026-07-14|06:00-16:00|Mannheim Rbf");
    expect(eintrag.snap.u).toBe("06:00-16:00");
  });

  it("wocheBestaetigen confirme offen+pendeln à la version courante et NE touche PAS un refus", async () => {
    const w = mkDemoWeek();
    const fabian = weekEinsaetze(w).filter((x) => x.name === "Arvid Brachfeld");
    // tag 0 : abgelehnt ; tag 1 : pendeln
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Arvid Brachfeld", schichtKey: sKey(fabian[0]),
      status: "abgelehnt", grund: "privat", snap: schnappschuss(fabian[0], w.monday) });
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Arvid Brachfeld", schichtKey: sKey(fabian[1]),
      status: "pendeln", snap: schnappschuss(fabian[1], w.monday) });
    const { conf2 } = await bestaetigungRepository.list(w.tag);
    const map = wochenStatus(w, {}, conf2);
    const faellige = fabian.filter((e) => ["offen", "pendeln"].includes(map.get(e.id).st))
      .map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) }));
    expect(faellige).toHaveLength(1); // seul le pendeln
    await bestaetigungRepository.wocheBestaetigen({ tag: w.tag, name: "Arvid Brachfeld",
      monday: w.monday, faellige, alleSchichten: alleSchichtenVon(w, "Arvid Brachfeld") });
    const map2 = wochenStatus(w, {}, (await bestaetigungRepository.list(w.tag)).conf2);
    expect(map2.get(fabian[0].id).st).toBe("abgelehnt");   // intouché
    expect(map2.get(fabian[1].id).st).toBe("bestaetigt");  // confirmé à la version courante
  });
});

describe("zuruecknehmen (Dispo) — le retrait v1 efface aussi le tri-état", () => {
  it("après zurücknehmen, la semaine du MA retombe à offen", async () => {
    const w = mkDemoWeek();
    const e = weekEinsaetze(w).find((x) => x.name === "Linus Tannreich");
    await bestaetigungRepository.antwort({ tag: w.tag, name: e.name, schichtKey: sKey(e),
      status: "bestaetigt", snap: schnappschuss(e, w.monday), alleSchichten: alleSchichtenVon(w, e.name) });
    await bestaetigungRepository.zuruecknehmen(w.tag, e.name, "Bestätigung war ein Irrtum");
    const map = wochenStatus(w, {}, (await bestaetigungRepository.list(w.tag)).conf2);
    expect(map.get(e.id).st).toBe("offen");
  });
});

describe("seed démo — les 4 états visibles pour la recette", () => {
  it("bestätigt / pendeln / abgelehnt / geändert (+ offen non répondu)", async () => {
    const w = mkDemoWeek();
    MEM[CONF_KEY] = { [wKey(w.tag, "Enno Sandmark")]: "2026-07-16T10:00:00Z" }; // comme demoData()
    seedeDemoBestaetigung(w);
    const { conf, conf2 } = await bestaetigungRepository.list(w.tag);
    const map = wochenStatus(w, conf, conf2);
    const stVon = (name) => weekEinsaetze(w).filter((e) => e.name === name && e.wirk.zaehlt)
      .map((e) => map.get(e.id).st);
    expect(stVon("Enno Sandmark").every((s) => s === "bestaetigt")).toBe(true);
    expect(stVon("Linus Tannreich").every((s) => s === "pendeln")).toBe(true);
    expect(stVon("Sverre Morgental").every((s) => s === "abgelehnt")).toBe(true);
    expect(stVon("Arvid Brachfeld")).toContain("geaendert");                    // ancienne version confirmée
    expect(stVon("Joris Fernbach").every((s) => s === "offen")).toBe(true); // non répondu
    // et le Wochenboard les colore vert / orange / rouge — « offen » est orange depuis QCM K07.12
    expect(farbeFuer(stVon("Enno Sandmark")[0])).toBe("gruen");
    expect(farbeFuer(stVon("Linus Tannreich")[0])).toBe("orange");
    expect(farbeFuer(stVon("Sverre Morgental")[0])).toBe("rot");
    expect(farbeFuer(stVon("Joris Fernbach")[0])).toBe("orange");   // offen (QCM K07.12)
    // le motif du refus est visible (carte MA + futur écran Dispo)
    const milan = weekEinsaetze(w).find((e) => e.name === "Sverre Morgental");
    expect(map.get(milan.id).grund).toBe("Bin krank — AU kommt");
  });
});

// ============================================================
//  Bloc 2 (mission 48) : la CONFIRMATION est une action importante —
//  elle doit apparaître dans le Verlauf central avec date+heure,
//  utilisateur, RÔLE, ancien→nouveau statut et motif.
// ============================================================
describe("Bloc 2 — la Bestätigung écrit le Verlauf central", () => {
  it("antwort : ancien→nouveau, acteur, rôle de session, motif", async () => {
    setVerlaufAkteur({ name: "Sverre Morgental", rolle: "mitarbeiter" });
    const w = mkDemoWeek();
    const e = weekEinsaetze(w).find((x) => x.name === "Sverre Morgental");
    await bestaetigungRepository.antwort({ tag: w.tag, name: e.name, schichtKey: sKey(e),
      status: "abgelehnt", grund: "Bin krank", snap: schnappschuss(e, w.monday),
      alleSchichten: alleSchichtenVon(w, e.name) });
    const v = await verlaufListe("bestaetigung");
    expect(v.length, "① la réponse est tracée").toBeGreaterThanOrEqual(1);
    const ev = v.find((x) => x.aktion === "schicht_abgelehnt");
    expect(ev.ts, "② date+heure complètes").toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(ev.akteur, "③ utilisateur").toBe("Sverre Morgental");
    expect(ev.rolle, "④ rôle — hérité de la session").toBe("mitarbeiter");
    expect([ev.vorher, ev.nachher], "⑤ ancien→nouveau").toEqual(["offen", "abgelehnt"]);
    expect(ev.grund, "⑥ motif").toBe("Bin krank");
    expect(ev.ref.tag).toBe(w.tag);
  });

  it("zurücknehmen (Dispo) : l'annulation est tracée avec le rôle Dispo", async () => {
    setVerlaufAkteur({ name: "Proprietaire", rolle: "einsatzleiter" });
    const w = mkDemoWeek();
    const e = weekEinsaetze(w).find((x) => x.name === "Enno Sandmark");
    await bestaetigungRepository.antwort({ tag: w.tag, name: e.name, schichtKey: sKey(e),
      status: "bestaetigt", snap: schnappschuss(e, w.monday),
      alleSchichten: alleSchichtenVon(w, e.name) });
    await bestaetigungRepository.zuruecknehmen(w.tag, e.name, "Bestätigung war ein Irrtum");
    const ev = (await verlaufListe("bestaetigung"))
      .find((x) => x.aktion === "bestaetigung_zurueckgenommen");
    expect(ev, "l'annulation apparaît").toBeTruthy();
    expect(ev.rolle, "avec le rôle de celui qui l'a faite").toBe("einsatzleiter");
    expect([ev.vorher, ev.nachher]).toEqual(["bestaetigt", "offen"]);
  });
});
