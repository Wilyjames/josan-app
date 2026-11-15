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
import { sKey, wKey, schnappschuss, fingerprint, wochenStatus, neueSeitBestaetigung } from "../logic.js";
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
      0: { u: "07:00-19:00", tp: "Gleis 1", p: [["100 SI", "Enno Sandmark"], ["150 SA", "Arvid Brachfeld"]] },
      1: { u: "07:00-17:00", p: [["100 SI", "Enno Sandmark"], ["150 SA", "Arvid Brachfeld"]] } }),
    mk("Mannheim Rbf", {
      1: { u: "06:00-16:00", p: [["300 SAS", "Linus Tannreich"], ["200 ARB", "Sverre Morgental"]] } }),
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
  it("liste offen/pendeln/geändert ET les refus — pas les semaines toutes vertes", async () => {
    const w = mkDemoWeek();
    const timon = weekEinsaetze(w).find((e) => e.name === "Linus Tannreich");
    const milan = weekEinsaetze(w).find((e) => e.name === "Sverre Morgental");
    // Dorian tout vert (v1), Timon pendeln, Milan abgelehnt, Fabian sans réponse
    MEM[CONF_KEY] = { [wKey(w.tag, "Enno Sandmark")]: "2026-07-16T10:00:00Z" };
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Linus Tannreich", schichtKey: sKey(timon),
      status: "pendeln", snap: schnappschuss(timon, w.monday) });
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Sverre Morgental", schichtKey: sKey(milan),
      status: "abgelehnt", grund: "krank", snap: schnappschuss(milan, w.monday) });
    const map = await statusVon(w);
    const zeilen = unbestaetigteZeilen(w, map, {});
    const namen = zeilen.map((z) => z.name);
    expect(namen).toContain("Linus Tannreich");   // pendeln → en attente
    expect(namen).toContain("Arvid Brachfeld");    // offen (non répondu)
    expect(namen).not.toContain("Enno Sandmark"); // tout vert → rien à faire
    // Test final 09.08 · S-002 — CE BANC DISAIT L'INVERSE, ET C'ÉTAIT LE BUG.
    // Un refus n'est pas un dossier clos : c'est le cas le plus urgent du
    // board. En l'excluant, l'écran affichait « Alle eingeplanten Mitarbeiter
    // haben ihre Woche bestätigt » alors que quelqu'un venait de refuser — et
    // la puce « n abgelehnt » comme la proposition de remplaçants n'avaient
    // plus aucun chemin pour s'afficher.
    expect(namen, "un refus reste à traiter — il faut un remplaçant").toContain("Sverre Morgental");
    const milanZ = zeilen.find((z) => z.name === "Sverre Morgental");
    expect(milanZ.abgelehnt.length, "et le board sait dire combien").toBeGreaterThan(0);
    expect(milanZ.wartend, "on n'attend plus sa réponse : il a répondu").toBe(0);
    const fabian = zeilen.find((z) => z.name === "Arvid Brachfeld");
    expect(fabian.offen).toHaveLength(2);
    expect(fabian.gesendetAm).toBeNull(); // plan jamais envoyé (state:wa vide)
  });

  it("ancienneté + deadline 24 h (überfällig) + stufe de relance escaladante", () => {
    const w = mkDemoWeek();
    const map = wochenStatus(w, {}, {}); // tout offen
    const jetzt = new Date("2026-07-16T12:00:00Z");
    const zeilen = unbestaetigteZeilen(w, map, {
      waState: {
        [wKey(w.tag, "Arvid Brachfeld")]: "2026-07-15T10:00:00Z",   // envoyé il y a 26 h → überfällig
        [wKey(w.tag, "Linus Tannreich")]: "2026-07-16T09:00:00Z",  // envoyé il y a 3 h → dans les temps
      },
      erinnerungen: { [wKey(w.tag, "Arvid Brachfeld")]: ["2026-07-16T08:00:00Z"] },
      jetzt,
    });
    const fabian = zeilen.find((z) => z.name === "Arvid Brachfeld");
    const timon = zeilen.find((z) => z.name === "Linus Tannreich");
    expect(fabian.deadline).toBe(new Date(new Date("2026-07-15T10:00:00Z").getTime() + BESTAETIGUNG_FRIST_H * 3600000).toISOString());
    expect(fabian.ueberfaellig).toBe(true);
    expect(fabian.stufe).toBe(2);          // 1 relance → stufe 2
    expect(timon.ueberfaellig).toBe(false);
    expect(timon.stufe).toBe(1);           // demande initiale
    expect(zeilen[0].name).toBe("Arvid Brachfeld"); // überfällig trié en premier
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
    // §3.4 : la semaine de test est passee — inscrire a la place du MA exige
    // un motif et un canal. Sans eux, `validieren` refuse (test dedie plus bas).
    const r = neueRueckmeldung({ tag: w.tag, name: "Arvid Brachfeld", umfang: "woche",
      antwort: "bestaetigt", erfasstVon: "Einsatzplanung",
      grund: "hat im Baucontainer zugesagt, kein Netz" });
    await rueckRepository.erfassen(r);
    // rien d'appliqué tant que l'Einsatzleiter n'a pas validé
    expect(MEM[CONF2_KEY]).toBeUndefined();
    let map = await statusVon(w);
    for (const e of weekEinsaetze(w).filter((x) => x.name === "Arvid Brachfeld"))
      expect(map.get(e.id).st).toBe("offen");
    // validation → statuts appliqués, retour horodaté
    const res = await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "Einsatzleitung" });
    expect(res.angewendet).toHaveLength(2);
    expect(res.uebersprungen).toHaveLength(0);
    map = await statusVon(w);
    for (const e of weekEinsaetze(w).filter((x) => x.name === "Arvid Brachfeld"))
      expect(map.get(e.id)).toMatchObject({ st: "bestaetigt", quelle: "whatsapp" });
    const gespeichert = MEM[RUECK_KEY].find((x) => x.id === r.id);
    expect(gespeichert.st).toBe("validiert");
    expect(gespeichert.entschieden_von).toBe("Einsatzleitung");
    expect(gespeichert.entschieden_am).toBeTruthy();
    expect(MEM[FAELLE_KEY] || []).toHaveLength(0); // aucun conflit → aucun fall
  });

  it("LWW : refus app plus récent que la réception → retour WhatsApp NON appliqué (app gagne), aucun planungs_fall", async () => {
    const w = mkDemoWeek();
    const milan = weekEinsaetze(w).find((e) => e.name === "Sverre Morgental");
    // retour WhatsApp « bestätigt » reçu il y a 4 h …
    const r = neueRueckmeldung({ tag: w.tag, name: "Sverre Morgental", umfang: "schicht",
      schichtKey: sKey(milan), antwort: "bestaetigt", erfasstVon: "Einsatzplanung",
      grund: "telefonisch zugesagt", empfangenAm: new Date(Date.now() - 4 * 3600000).toISOString() });
    await rueckRepository.erfassen(r);
    // … mais le MA a REFUSÉ dans l'app entre-temps (décision plus récente → gagne)
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Sverre Morgental", schichtKey: sKey(milan),
      status: "abgelehnt", grund: "krank", snap: schnappschuss(milan, w.monday) });
    const res = await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "Einsatzleitung" });
    expect(res.angewendet).toHaveLength(0);
    expect(res.uebersprungen).toHaveLength(1);
    // la décision app (plus récente) reste ; PLUS de planungs_fall décisionnel
    const map = await statusVon(w);
    expect(map.get(milan.id)).toMatchObject({ st: "abgelehnt", grund: "krank" });
    expect(MEM[FAELLE_KEY] || []).toHaveLength(0);
  });

  it("LWW inverse : retour WhatsApp plus récent que la décision app → écrase (WhatsApp gagne)", async () => {
    const w = mkDemoWeek();
    const milan = weekEinsaetze(w).find((e) => e.name === "Sverre Morgental");
    // le MA a refusé dans l'app il y a 4 h …
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Sverre Morgental", schichtKey: sKey(milan),
      status: "abgelehnt", grund: "krank", snap: schnappschuss(milan, w.monday) });
    // … puis a re-confirmé par WhatsApp MAINTENANT (empfangen_am récent)
    const r = neueRueckmeldung({ tag: w.tag, name: "Sverre Morgental", umfang: "schicht",
      schichtKey: sKey(milan), antwort: "bestaetigt", erfasstVon: "Einsatzplanung",
      grund: "telefonisch zugesagt", empfangenAm: new Date(Date.now() + 1000).toISOString() });
    await rueckRepository.erfassen(r);
    const res = await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "Einsatzleitung" });
    expect(res.angewendet).toHaveLength(1);
    const map = await statusVon(w);
    expect(map.get(milan.id)).toMatchObject({ st: "bestaetigt", quelle: "whatsapp" });
  });

  it("verwerfen rejette sans rien appliquer (horodaté)", async () => {
    const w = mkDemoWeek();
    const r = neueRueckmeldung({ tag: w.tag, name: "Linus Tannreich", umfang: "woche",
      antwort: "abgelehnt", grund: "per SMS abgesagt" });
    await rueckRepository.erfassen(r);
    await rueckRepository.verwerfen({ id: r.id, entschiedenVon: "Einsatzleitung" });
    const map = await statusVon(w);
    const timon = weekEinsaetze(w).find((e) => e.name === "Linus Tannreich");
    expect(map.get(timon.id).st).toBe("offen"); // rien appliqué
    const gespeichert = MEM[RUECK_KEY].find((x) => x.id === r.id);
    expect(gespeichert).toMatchObject({ st: "verworfen", entschieden_von: "Einsatzleitung" });
    expect(gespeichert.entschieden_am).toBeTruthy();
  });

  it("la validation n'écrit JAMAIS state:conf (projection v1 = setConf legacy)", async () => {
    const w = mkDemoWeek();
    const vorher = {};
    MEM[CONF_KEY] = vorher;
    const r = neueRueckmeldung({ tag: w.tag, name: "Arvid Brachfeld", umfang: "woche",
      antwort: "bestaetigt", grund: "nachtraeglich erfasst" });
    await rueckRepository.erfassen(r);
    await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "EL" });
    expect(MEM[CONF_KEY]).toBe(vorher); // même référence : intouché
  });

  it("erinnern horodate les relances (stufe) sans toucher state:wa", async () => {
    const w = mkDemoWeek();
    MEM["state:wa"] = { [wKey(w.tag, "Arvid Brachfeld")]: "2026-07-15T10:00:00Z" };
    // 02.09.2026, agents — DEUX relances, donc deux INSTANTS. Les deux appels
    // partaient sans `jetzt` et retombaient dans la même milliseconde : depuis
    // que le rejeu du même geste ne pose plus qu'un rappel (règle retenue par
    // Proprietaire), ce banc mesurait le double-clic, pas la relance du lendemain.
    // Ce qu'il veut prouver — deux relances RÉELLES escaladent jusqu'à 3 —
    // s'écrit avec les deux horodatages qu'elles ont dans la vie.
    await rueckRepository.erinnern(w.tag, ["Arvid Brachfeld", "Linus Tannreich"], new Date(2026, 6, 15, 12, 0));
    await rueckRepository.erinnern(w.tag, ["Arvid Brachfeld"], new Date(2026, 6, 16, 9, 0));
    const { erinnerungen } = await rueckRepository.uebersicht(w.tag);
    expect(erinnerungen[wKey(w.tag, "Arvid Brachfeld")]).toHaveLength(2);
    expect(erinnerungen[wKey(w.tag, "Linus Tannreich")]).toHaveLength(1);
    expect(stufeFuer(erinnerungen[wKey(w.tag, "Arvid Brachfeld")])).toBe(3);
    expect(MEM["state:wa"]).toEqual({ [wKey(w.tag, "Arvid Brachfeld")]: "2026-07-15T10:00:00Z" });
  });

  it("gedeckteEinsaetze : semaine entière vs une seule Schicht", () => {
    const w = mkDemoWeek();
    const fabian = weekEinsaetze(w).filter((e) => e.name === "Arvid Brachfeld");
    expect(gedeckteEinsaetze(w, { name: "Arvid Brachfeld", umfang: "woche" })).toHaveLength(2);
    expect(gedeckteEinsaetze(w, { name: "Arvid Brachfeld", umfang: "schicht", schichtKey: sKey(fabian[0]) }))
      .toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  Seed démo — 2 retours WhatsApp en attente de validation
// ------------------------------------------------------------
describe("seed démo — banc de recette Einsatzleiter", () => {
  it("2 retours offen : Timon (sans conflit) et Milan (conflit à la validation)", async () => {
    const w = mkDemoWeek();
    seedeDemoBestaetigung(w);
    const { rueck, faelle } = await rueckRepository.uebersicht(w.tag);
    expect(rueck.filter((r) => r.st === "offen")).toHaveLength(2);
    expect(faelle).toHaveLength(0);
    // Timon : pendeln app (vor 3 h) < réception WhatsApp (vor 1 h) → validable
    const timon = rueck.find((r) => r.name === "Linus Tannreich");
    const resT = await rueckRepository.validieren({ id: timon.id, week: w, entschiedenVon: "EL" });
    expect(resT.uebersprungen).toHaveLength(0);
    expect(resT.angewendet.length).toBeGreaterThan(0);
    // Milan : refus app (vor 2 h) PLUS RÉCENT que la réception (vor 4 h) → LWW : WhatsApp
    // sauté (l'app plus récente gagne), AUCUN planungs_fall décisionnel.
    const milan = rueck.find((r) => r.name === "Sverre Morgental");
    const resM = await rueckRepository.validieren({ id: milan.id, week: w, entschiedenVon: "EL" });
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

// ------------------------------------------------------------
//  §3.4 — APRÈS LA SCHICHT, C'EST QUELQU'UN D'AUTRE QUI ÉCRIT
//  « MA ne confirme plus lui-même ; EL rétroactivement avec motif ;
//    source enregistrée. »
// ------------------------------------------------------------
describe("§3.4 · inscription rétroactive", () => {
  it("une Schicht PASSÉE ne s'inscrit pas sans motif — la validation refuse", async () => {
    const w = mkDemoWeek(); // 13.07.26 : entièrement derrière nous
    const r = neueRueckmeldung({ tag: w.tag, name: "Arvid Brachfeld", umfang: "woche",
      antwort: "bestaetigt", erfasstVon: "Einsatzplanung" }); // AUCUN motif
    MEM[RUECK_KEY] = [r]; // court-circuite erfassen pour viser la vraie barrière
    await expect(rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "EL" }))
      .rejects.toThrow(/Grund/);
    // rien n'a été appliqué
    const map = await statusVon(w);
    for (const e of weekEinsaetze(w).filter((x) => x.name === "Arvid Brachfeld"))
      expect(map.get(e.id).st).toBe("offen");
  });

  it("erfassen refuse déjà, plutôt que de laisser saisir ce qui sera rejeté", async () => {
    const w = mkDemoWeek();
    const r = neueRueckmeldung({ tag: w.tag, name: "Arvid Brachfeld", umfang: "woche",
      antwort: "bestaetigt", erfasstVon: "Einsatzplanung" });
    await expect(rueckRepository.erfassen(r, { week: w, istEinsatzleiter: true }))
      .rejects.toThrow(/Grund/);
    expect(MEM[RUECK_KEY] || []).toHaveLength(0);
  });

  it("une Schicht À VENIR n'exige rien — le Mitarbeiter peut encore répondre", async () => {
    // même semaine, mais déplacée dans le futur : plus rien n'est rétroactif
    const w = mkDemoWeek();
    w.monday = new Date(Date.now() + 7 * 86400000).toISOString();
    const r = neueRueckmeldung({ tag: w.tag, name: "Arvid Brachfeld", umfang: "woche",
      antwort: "bestaetigt", erfasstVon: "Einsatzplanung" });
    await rueckRepository.erfassen(r, { week: w, istEinsatzleiter: true });
    const res = await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "EL" });
    expect(res.angewendet.length).toBeGreaterThan(0);
  });

  it("la SOURCE est enregistrée : un accord au téléphone ne devient pas un WhatsApp", async () => {
    const w = mkDemoWeek();
    const r = neueRueckmeldung({ tag: w.tag, name: "Arvid Brachfeld", umfang: "woche",
      antwort: "bestaetigt", grund: "am Telefon zugesagt", quelle: "telefon" });
    await rueckRepository.erfassen(r, { week: w, istEinsatzleiter: true });
    await rueckRepository.validieren({ id: r.id, week: w, entschiedenVon: "EL" });
    const map = await statusVon(w);
    const e = weekEinsaetze(w).find((x) => x.name === "Arvid Brachfeld");
    expect(map.get(e.id)).toMatchObject({ st: "bestaetigt", quelle: "telefon" });
  });

  it("une source inventée retombe sur whatsapp — jamais une valeur libre en base", () => {
    expect(neueRueckmeldung({ tag: "x", name: "n", umfang: "woche",
      antwort: "bestaetigt", quelle: "brieftaube" }).quelle).toBe("whatsapp");
  });
});

// ------------------------------------------------------------
//  §3.4 — « GANZE WOCHE » NE SIGNE PAS POUR DEMAIN
// ------------------------------------------------------------
describe("§3.4 · ce que la confirmation groupée couvre", () => {
  it("une Schicht ajoutée APRÈS reste offen — et se voit comme nouvelle", async () => {
    const w = mkDemoWeek();
    const alle = weekEinsaetze(w).filter((e) => e.name === "Arvid Brachfeld");
    await bestaetigungRepository.wocheBestaetigen({ tag: w.tag, name: "Arvid Brachfeld",
      faellige: alle.map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) })),
      alleSchichten: alle.map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) })) });
    // la Disposition ajoute un jour de plus au MÊME bloc, après coup
    w.blocks[0].titles[2] = "Kaiserslautern Hbf";
    w.blocks[0].days[2] = { ...w.blocks[0].days[2], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
    w.blocks[0].pers[1].perDay[2] = { funktion: "150 SA", gemeldet: "Arvid Brachfeld", abgerechnet: "", auto: "" };
    const map = await statusVon(w);
    const neuE = weekEinsaetze(w).find((e) => e.name === "Arvid Brachfeld" && e.tag === 2);
    expect(map.get(neuE.id).st).toBe("offen");
    const { conf2 } = await bestaetigungRepository.list(w.tag);
    const ns = neueSeitBestaetigung(w, "Arvid Brachfeld", conf2, map);
    expect(ns.neue.map((e) => e.tag)).toEqual([2]);
    expect(ns.am).toBeTruthy();
  });

  it("répondre à cette Schicht la fait sortir de la liste des nouvelles", async () => {
    const w = mkDemoWeek();
    const alle = weekEinsaetze(w).filter((e) => e.name === "Arvid Brachfeld");
    await bestaetigungRepository.wocheBestaetigen({ tag: w.tag, name: "Arvid Brachfeld",
      faellige: alle.map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) })),
      alleSchichten: alle.map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, w.monday) })) });
    w.blocks[0].titles[2] = "Kaiserslautern Hbf";
    w.blocks[0].days[2] = { ...w.blocks[0].days[2], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
    w.blocks[0].pers[1].perDay[2] = { funktion: "150 SA", gemeldet: "Arvid Brachfeld", abgerechnet: "", auto: "" };
    const neuE = weekEinsaetze(w).find((e) => e.name === "Arvid Brachfeld" && e.tag === 2);
    await bestaetigungRepository.antwort({ tag: w.tag, name: "Arvid Brachfeld", schichtKey: sKey(neuE),
      status: "bestaetigt", snap: schnappschuss(neuE, w.monday) });
    const { conf2 } = await bestaetigungRepository.list(w.tag);
    expect(neueSeitBestaetigung(w, "Arvid Brachfeld", conf2, await statusVon(w)).neue).toHaveLength(0);
  });

  it("sans confirmation groupée, rien n'est signalé comme « nouveau »", async () => {
    const w = mkDemoWeek();
    const map = await statusVon(w);
    expect(neueSeitBestaetigung(w, "Arvid Brachfeld", (await bestaetigungRepository.list(w.tag)).conf2, map))
      .toEqual({ am: null, neue: [] });
  });
});
