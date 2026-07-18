// Tests « Wer hat nicht bestätigt » + retour WhatsApp validé (P2) :
// zeilen du board (ancienneté/deadline/stufe), règle de priorité (la
// décision app la plus récente garde priorité), application des statuts
// à la validation Einsatzleiter, planungs_fall documenté en cas de
// conflit, refus tracé, seed démo (2 retours en attente).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import {
  bestaetigungRepository, rueckRepository, seedeDemoBestaetigung,
  CONF_KEY, CONF2_KEY, RUECK_KEY, FAELLE_KEY, ERINNER_KEY,
} from "../repository.js";
import { sKey, wKey, schnappschuss, fingerprint, wochenStatus } from "../logic.js";
import {
  unbestaetigteZeilen, stufeFuer, neueRueckmeldung, gedeckteEinsaetze,
  wendeRueckAn, vorZeit, BESTAETIGUNG_FRIST_H,
} from "../rueck.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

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
      0: { u: "07:00-19:00", tp: "Gleis 1", p: [["100 SiPO", "Daniel Hebinger"], ["150 SA", "Franck Nami"]] },
      1: { u: "07:00-17:00", p: [["100 SiPO", "Daniel Hebinger"], ["150 SA", "Franck Nami"]] } }),
    mk("Mannheim Rbf", {
      1: { u: "06:00-16:00", p: [["300 SAS", "Teddy Noumsi"], ["200 ARB", "Mesut Akbas"]] } }),
  ] };
}

const statusVon = async (w) =>
  wochenStatus(w, (await bestaetigungRepository.list(w.tag)).conf, (await bestaetigungRepository.list(w.tag)).conf2);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // backend kv sur MEM — exactement le chemin de la recette
});

// ------------------------------------------------------------
//  Board « Wer hat nicht bestätigt »
// ------------------------------------------------------------
describe("unbestaetigteZeilen — qui doit encore répondre", () => {
  it("liste offen/pendeln/geändert, PAS les semaines toutes vertes ni les refus purs", async () => {
    const w = mkDemoWeek();
    const teddy = weekEinsaetze(w).find((e) => e.name === "Teddy Noumsi");
    const mesut = weekEinsaetze(w).find((e) => e.name === "Mesut Akbas");
    // Daniel tout vert (v1), Teddy pendeln, Mesut abgelehnt, Franck sans réponse
    MEM[CONF_KEY] = { [wKey(w.tag, "Daniel Hebinger")]: "2026-07-16T10:00:00Z" };
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Teddy Noumsi", schichtKey: sKey(teddy),
      status: "pendeln", snap: schnappschuss(teddy, w.monday) });
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Mesut Akbas", schichtKey: sKey(mesut),
      status: "abgelehnt", grund: "krank", snap: schnappschuss(mesut, w.monday) });
    const map = await statusVon(w);
    const zeilen = unbestaetigteZeilen(w, map, {});
    const namen = zeilen.map((z) => z.name);
    expect(namen).toContain("Teddy Noumsi");   // pendeln → en attente
    expect(namen).toContain("Franck Nami");    // offen (non répondu)
    expect(namen).not.toContain("Daniel Hebinger"); // tout vert
    expect(namen).not.toContain("Mesut Akbas");     // refus = réponse définitive
    const franck = zeilen.find((z) => z.name === "Franck Nami");
    expect(franck.offen).toHaveLength(2);
    expect(franck.gesendetAm).toBeNull(); // plan jamais envoyé (state:wa vide)
  });

  it("ancienneté + deadline 24 h (überfällig) + stufe de relance escaladante", () => {
    const w = mkDemoWeek();
    const map = wochenStatus(w, {}, {}); // tout offen
    const jetzt = new Date("2026-07-16T12:00:00Z");
    const zeilen = unbestaetigteZeilen(w, map, {
      waState: {
        [wKey(w.tag, "Franck Nami")]: "2026-07-15T10:00:00Z",   // envoyé il y a 26 h → überfällig
        [wKey(w.tag, "Teddy Noumsi")]: "2026-07-16T09:00:00Z",  // envoyé il y a 3 h → dans les temps
      },
      erinnerungen: { [wKey(w.tag, "Franck Nami")]: ["2026-07-16T08:00:00Z"] },
      jetzt,
    });
    const franck = zeilen.find((z) => z.name === "Franck Nami");
    const teddy = zeilen.find((z) => z.name === "Teddy Noumsi");
    expect(franck.deadline).toBe(new Date(new Date("2026-07-15T10:00:00Z").getTime() + BESTAETIGUNG_FRIST_H * 3600000).toISOString());
    expect(franck.ueberfaellig).toBe(true);
    expect(franck.stufe).toBe(2);          // 1 relance → stufe 2
    expect(teddy.ueberfaellig).toBe(false);
    expect(teddy.stufe).toBe(1);           // demande initiale
    expect(zeilen[0].name).toBe("Franck Nami"); // überfällig trié en premier
  });

  it("stufeFuer plafonne à 3 (escalade Teamleiter)", () => {
    expect(stufeFuer([])).toBe(1);
    expect(stufeFuer(["a"])).toBe(2);
    expect(stufeFuer(["a", "b"])).toBe(3);
    expect(stufeFuer(["a", "b", "c", "d"])).toBe(3);
  });

  it("vorZeit — ancienneté compacte", () => {
    const jetzt = new Date("2026-07-16T12:00:00Z");
    expect(vorZeit("2026-07-16T11:55:00Z", jetzt)).toBe("vor 5 min");
    expect(vorZeit("2026-07-16T09:00:00Z", jetzt)).toBe("vor 3 h");
    expect(vorZeit("2026-07-13T12:00:00Z", jetzt)).toBe("vor 3 T");
  });
});

// ------------------------------------------------------------
//  Last-write-wins (logique pure) — Wortlaut 18.07 : la dernière décision
//  gagne (ts = empfangen_am du retour) ; le MA peut toujours re-changer.
// ------------------------------------------------------------
describe("wendeRueckAn — last-write-wins (ts = empfangen_am), quelle:'whatsapp'", () => {
  it("applique bestätigt (fingerprint version courante) ; SAUTE une décision app STRICTEMENT plus récente", () => {
    const rueck = { antwort: "bestaetigt", empfangen_am: "2026-07-16T08:00:00Z" };
    const snap = { d: "2026-07-13", u: "07:00-19:00", b: "Kaiserslautern Hbf", t: "Gleis 1" };
    const basis = { k2: { st: "abgelehnt", ts: "2026-07-16T10:00:00Z", quelle: "app" } };
    const { schichten, angewendet, uebersprungen } = wendeRueckAn(basis, rueck,
      [{ schichtKey: "k1", snap }, { schichtKey: "k2", snap }]);
    expect(angewendet).toEqual(["k1"]);
    expect(uebersprungen).toEqual(["k2"]);
    expect(schichten.k1).toMatchObject({ st: "bestaetigt", quelle: "whatsapp", v: fingerprint(snap), ts: "2026-07-16T08:00:00Z" });
    expect(schichten.k2.st).toBe("abgelehnt"); // décision app plus récente reste (LWW)
  });

  it("écrase une décision app PLUS ANCIENNE (retour WhatsApp plus récent gagne)", () => {
    const rueck = { antwort: "bestaetigt", empfangen_am: "2026-07-16T12:00:00Z" };
    const basis = { k1: { st: "abgelehnt", ts: "2026-07-16T06:00:00Z", quelle: "app" } };
    const { schichten, angewendet, uebersprungen } = wendeRueckAn(basis, rueck, [{ schichtKey: "k1", snap: null }]);
    expect(angewendet).toEqual(["k1"]);
    expect(uebersprungen).toEqual([]);
    expect(schichten.k1).toMatchObject({ st: "bestaetigt", quelle: "whatsapp", ts: "2026-07-16T12:00:00Z" });
  });

  it("abgelehnt porte le motif du retour", () => {
    const rueck = { antwort: "abgelehnt", grund: "Familie", empfangen_am: "2026-07-16T08:00:00Z" };
    const { schichten } = wendeRueckAn({}, rueck, [{ schichtKey: "k1", snap: null }]);
    expect(schichten.k1).toMatchObject({ st: "abgelehnt", quelle: "whatsapp", grund: "Familie" });
  });
});

// ------------------------------------------------------------
//  Repository — erfassen → validieren / verwerfen (horodaté, tracé)
// ------------------------------------------------------------
describe("rueckRepository — file de validation Einsatzleiter", () => {
  it("erfassen n'applique RIEN ; validieren applique la semaine entière (quelle whatsapp) et trace la décision", async () => {
    const w = mkDemoWeek();
    const r = neueRueckmeldung({ tag: w.tag, name: "Franck Nami", umfang: "woche",
      antwort: "bestaetigt", erfasstVon: "Einsatzplanung" });
    await rueckRepository.erfassen(r);
    // rien d'appliqué tant que l'Einsatzleiter n'a pas validé
    expect(MEM[CONF2_KEY]).toBeUndefined();
    let map = await statusVon(w);
    for (const e of weekEinsaetze(w).filter((x) => x.name === "Franck Nami"))
      expect(map.get(e.id).st).toBe("offen");
    // validation → statuts appliqués, retour horodaté
    const res = await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "Einsatzleitung" });
    expect(res.angewendet).toHaveLength(2);
    expect(res.uebersprungen).toHaveLength(0);
    map = await statusVon(w);
    for (const e of weekEinsaetze(w).filter((x) => x.name === "Franck Nami"))
      expect(map.get(e.id)).toMatchObject({ st: "bestaetigt", quelle: "whatsapp" });
    const gespeichert = MEM[RUECK_KEY].find((x) => x.id === r.id);
    expect(gespeichert.st).toBe("validiert");
    expect(gespeichert.entschieden_von).toBe("Einsatzleitung");
    expect(gespeichert.entschieden_am).toBeTruthy();
    expect(MEM[FAELLE_KEY] || []).toHaveLength(0); // aucun conflit → aucun fall
  });

  it("LWW : refus app plus récent que la réception → retour WhatsApp NON appliqué (app gagne), aucun planungs_fall", async () => {
    const w = mkDemoWeek();
    const mesut = weekEinsaetze(w).find((e) => e.name === "Mesut Akbas");
    // retour WhatsApp « bestätigt » reçu il y a 4 h …
    const r = neueRueckmeldung({ tag: w.tag, name: "Mesut Akbas", umfang: "schicht",
      schichtKey: sKey(mesut), antwort: "bestaetigt", erfasstVon: "Einsatzplanung",
      empfangenAm: new Date(Date.now() - 4 * 3600000).toISOString() });
    await rueckRepository.erfassen(r);
    // … mais le MA a REFUSÉ dans l'app entre-temps (décision plus récente → gagne)
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Mesut Akbas", schichtKey: sKey(mesut),
      status: "abgelehnt", grund: "krank", snap: schnappschuss(mesut, w.monday) });
    const res = await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "Einsatzleitung" });
    expect(res.angewendet).toHaveLength(0);
    expect(res.uebersprungen).toHaveLength(1);
    // la décision app (plus récente) reste ; PLUS de planungs_fall décisionnel
    const map = await statusVon(w);
    expect(map.get(mesut.id)).toMatchObject({ st: "abgelehnt", grund: "krank" });
    expect(MEM[FAELLE_KEY] || []).toHaveLength(0);
  });

  it("LWW inverse : retour WhatsApp plus récent que la décision app → écrase (WhatsApp gagne)", async () => {
    const w = mkDemoWeek();
    const mesut = weekEinsaetze(w).find((e) => e.name === "Mesut Akbas");
    // le MA a refusé dans l'app il y a 4 h …
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Mesut Akbas", schichtKey: sKey(mesut),
      status: "abgelehnt", grund: "krank", snap: schnappschuss(mesut, w.monday) });
    // … puis a re-confirmé par WhatsApp MAINTENANT (empfangen_am récent)
    const r = neueRueckmeldung({ tag: w.tag, name: "Mesut Akbas", umfang: "schicht",
      schichtKey: sKey(mesut), antwort: "bestaetigt", erfasstVon: "Einsatzplanung",
      empfangenAm: new Date(Date.now() + 1000).toISOString() });
    await rueckRepository.erfassen(r);
    const res = await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "Einsatzleitung" });
    expect(res.angewendet).toHaveLength(1);
    const map = await statusVon(w);
    expect(map.get(mesut.id)).toMatchObject({ st: "bestaetigt", quelle: "whatsapp" });
  });

  it("verwerfen rejette sans rien appliquer (horodaté)", async () => {
    const w = mkDemoWeek();
    const r = neueRueckmeldung({ tag: w.tag, name: "Teddy Noumsi", umfang: "woche", antwort: "abgelehnt" });
    await rueckRepository.erfassen(r);
    await rueckRepository.verwerfen({ id: r.id, entschiedenVon: "Einsatzleitung" });
    const map = await statusVon(w);
    const teddy = weekEinsaetze(w).find((e) => e.name === "Teddy Noumsi");
    expect(map.get(teddy.id).st).toBe("offen"); // rien appliqué
    const gespeichert = MEM[RUECK_KEY].find((x) => x.id === r.id);
    expect(gespeichert).toMatchObject({ st: "verworfen", entschieden_von: "Einsatzleitung" });
    expect(gespeichert.entschieden_am).toBeTruthy();
  });

  it("la validation n'écrit JAMAIS state:conf (projection v1 = setConf legacy)", async () => {
    const w = mkDemoWeek();
    const vorher = {};
    MEM[CONF_KEY] = vorher;
    const r = neueRueckmeldung({ tag: w.tag, name: "Franck Nami", umfang: "woche", antwort: "bestaetigt" });
    await rueckRepository.erfassen(r);
    await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "EL" });
    expect(MEM[CONF_KEY]).toBe(vorher); // même référence : intouché
  });

  it("erinnern horodate les relances (stufe) sans toucher state:wa", async () => {
    const w = mkDemoWeek();
    MEM["state:wa"] = { [wKey(w.tag, "Franck Nami")]: "2026-07-15T10:00:00Z" };
    await rueckRepository.erinnern(w.tag, ["Franck Nami", "Teddy Noumsi"]);
    await rueckRepository.erinnern(w.tag, ["Franck Nami"]);
    const { erinnerungen } = await rueckRepository.uebersicht(w.tag);
    expect(erinnerungen[wKey(w.tag, "Franck Nami")]).toHaveLength(2);
    expect(erinnerungen[wKey(w.tag, "Teddy Noumsi")]).toHaveLength(1);
    expect(stufeFuer(erinnerungen[wKey(w.tag, "Franck Nami")])).toBe(3);
    expect(MEM["state:wa"]).toEqual({ [wKey(w.tag, "Franck Nami")]: "2026-07-15T10:00:00Z" });
  });

  it("gedeckteEinsaetze : semaine entière vs une seule Schicht", () => {
    const w = mkDemoWeek();
    const franck = weekEinsaetze(w).filter((e) => e.name === "Franck Nami");
    expect(gedeckteEinsaetze(w, { name: "Franck Nami", umfang: "woche" })).toHaveLength(2);
    expect(gedeckteEinsaetze(w, { name: "Franck Nami", umfang: "schicht", schichtKey: sKey(franck[0]) }))
      .toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  Seed démo — 2 retours WhatsApp en attente de validation
// ------------------------------------------------------------
describe("seed démo — banc de recette Einsatzleiter", () => {
  it("2 retours offen : Teddy (sans conflit) et Mesut (conflit à la validation)", async () => {
    const w = mkDemoWeek();
    seedeDemoBestaetigung(w);
    const { rueck, faelle } = await rueckRepository.uebersicht(w.tag);
    expect(rueck.filter((r) => r.st === "offen")).toHaveLength(2);
    expect(faelle).toHaveLength(0);
    // Teddy : pendeln app (vor 3 h) < réception WhatsApp (vor 1 h) → validable
    const teddy = rueck.find((r) => r.name === "Teddy Noumsi");
    const resT = await rueckRepository.validieren({ id: teddy.id, week: w, entschiedenVon: "EL" });
    expect(resT.uebersprungen).toHaveLength(0);
    expect(resT.angewendet.length).toBeGreaterThan(0);
    // Mesut : refus app (vor 2 h) PLUS RÉCENT que la réception (vor 4 h) → LWW : WhatsApp
    // sauté (l'app plus récente gagne), AUCUN planungs_fall décisionnel.
    const mesut = rueck.find((r) => r.name === "Mesut Akbas");
    const resM = await rueckRepository.validieren({ id: mesut.id, week: w, entschiedenVon: "EL" });
    expect(resM.angewendet).toHaveLength(0);
    expect(resM.uebersprungen).toHaveLength(1);
    expect((await rueckRepository.uebersicht(w.tag)).faelle).toHaveLength(0);
  });

  it("le seed réinitialise relances et fälle (recette reproductible)", async () => {
    const w = mkDemoWeek();
    MEM[ERINNER_KEY] = { alt: ["x"] };
    MEM[FAELLE_KEY] = [{ id: "alt", tag: w.tag, status: "offen" }];
    seedeDemoBestaetigung(w);
    expect(MEM[ERINNER_KEY]).toEqual({});
    expect(MEM[FAELLE_KEY]).toEqual([]);
  });
});
