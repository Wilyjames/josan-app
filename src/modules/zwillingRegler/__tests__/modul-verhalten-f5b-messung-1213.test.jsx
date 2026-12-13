// ============================================================
//  Z1 · F5b tour 2 (13.12.2026) — BANC DU GROUPE « MESSUNG » (module 11, clé zwilling:modul_verhalten_1213) :
//  verlauf / speicher (rückgängig machen par la porte qui existe), diagnose (Vorhersage gegen Ist, figée par semaine),
//  ziele (Ist gemessen, nie erfasst). Pour chacun : la règle pure (rouge/orange/calme), AUS = rien rendu et rien lu, les
//  portes appelées telles quelles (droit, trace), le montage sur une ligne existante, le nombre de lignes de l'hôte.
//  Données INVENTÉES (scènes f5b-szenen-messung.js), aucune personne réelle, aucun montant, aucune donnée de santé.
// ============================================================
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
const KV = { keys: [], werte: {}, gesetzt: [] };
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    sGet: async (k, d) => { KV.keys.push(k); return k in KV.werte ? KV.werte[k] : d; },
    sSet: async (k, v) => { KV.gesetzt.push([k, v]); KV.werte[k] = v; } };
});
const JOURNAL = [];
vi.mock("../../../lib/verlauf.js", async (orig) => {
  const echt = await orig();
  return { ...echt, logEreignis: async (e) => { JOURNAL.push(["log", e]); return e; }, zugriffVerweigert: async (e) => { JOURNAL.push(["verweigert", e]); } };
});
const PK = { calls: [] };
vi.mock("../../papierkorb/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    papierkorbWiederherstellen: async (id) => { PK.calls.push(["wiederherstellen", id]); return id === "pk-nein" ? { ok: false, grund: "monat_geschlossen" } : { ok: true }; },
    papierkorbVerlaufNachziehen: async (roh, was) => { PK.calls.push(["verlauf", roh && roh.id, was]); return null; } };
});
const KO = { calls: [] };
vi.mock("../../koordination/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, koordinationRepository: { ...echt.koordinationRepository,
    entscheidungZuruecknehmen: async (a) => { KO.calls.push(["entscheidung", a]); return { id: a.id }; },
    entscheidungAufschubZuruecknehmen: async (a) => { KO.calls.push(["aufschub", a]); return a; } } };
});

import { rueckwegBefund, papierkorbTreffer, rueckwegKandidaten } from "../verhalten/rueckwegZwilling.js";
import { VerlaufZwillingPanel, SpeicherZwillingPanel, rueckwegAusfuehren, TUEREN } from "../verhalten/GedaechtnisZwilling.jsx";
import { speicherBefund } from "../verhalten/gedaechtnisZwilling.js";
import { diagnoseBefund, VORHERSAGE_SATZ } from "../verhalten/diagnoseZwilling.js";
import DiagnoseZwillingPanel from "../verhalten/DiagnoseZwilling.jsx";
import { vorhersageIstBefund, vorhersagenEintragen, wochenVorhersage, wochenIst } from "../verhalten/vorhersageZwilling.js";
import { _vorhersageRepositoryRoh, VORHERSAGE_KEY } from "../verhalten/vorhersageRepository.js";
import { zieleIstBefund, zielIst } from "../verhalten/zieleZwilling.js";
import ZieleZwillingPanel from "../verhalten/ZieleZwilling.jsx";
import { VL_M, RUECKWEG_QUELLEN, V_WEEKS, V_GESPEICHERT, HEUTE_M, ZIELE_M, TODOS_M, SZENEN_MESSUNG } from "./browser/f5b-szenen-messung.js";
import { LN_STATE, DIAG } from "./browser/f5b-szenen-gedaechtnis.js";

// recopiés du banc modèle (modul-verhalten-f5b-1213.test.jsx) : l'importer y enregistrerait ses propres blocs.
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
function aufBestehenderZeile(datei, stueck) {
  const t = lies(datei);
  expect(t.split(stueck).length - 1, `${datei} : ${stueck}`).toBe(1);
  const l = t.split("\n").find((x) => x.includes(stueck));
  expect(l.replace(stueck, "").replace(/\/\*[^*]*\*\//g, "").trim().length, `${datei} : ligne neuve ?`).toBeGreaterThan(5);
  expect(l.slice(0, l.indexOf(stueck)), `${datei} : après un commentaire // ?`).not.toMatch(/\/\/[^"'`]*$/);
}
const SCHALTER = "zwilling:modul_verhalten_1213";
const BASIS = "54a96c400a";
const basisZeilen = (f) => execSync(`git show ${BASIS}:${f}`, { encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").length;
const zeilenGleich = (f) => expect(lies(f).split("\n").length, f).toBe(basisZeilen(f));
const JETZT = new Date("2026-12-13T16:30:00Z");
const AUS_FREI = (html) => { expect(html).toBe(""); expect(KV.keys).toEqual([]); };
const DARF = { lesen: true, papierkorb: true, entscheidung: true };

beforeEach(() => { KARTE.an = new Set(); KV.keys = []; KV.werte = {}; KV.gesetzt = []; JOURNAL.length = 0; PK.calls = []; KO.calls = []; });

describe("verlauf : rückgängig machen — seulement par la porte inverse qui existe", () => {
  it("Papierkorb encore plein → Wiederherstellen ; déjà restauré → ok ; absent → kein Rückweg ; décision au registre → zurücknehmen ; dans un Dossier → pas ici", () => {
    const b = rueckwegBefund({ eintraege: VL_M, ...RUECKWEG_QUELLEN, darf: DARF });
    const par = Object.fromEntries(b.zeilen.map((z) => [z.wer, z]));
    expect(par["Angebot Baustelle Nord (erfunden)"].tuer).toEqual({ art: "papierkorb", id: "pk1", was: "Angebot Baustelle Nord (erfunden)" });
    expect(par["akte-7"].ton).toBe("ok"); expect(par["akte-7"].tuer).toBe(null);
    expect(par["B-JS 303 (erfunden)"].grund).toMatch(/Kein Rückweg in der App/);
    expect(par["fakt-plan-12"].tuer).toEqual({ art: "entscheidung", id: "fakt-plan-12" });
    expect(par["fakt-ln-3"].tuer).toEqual({ art: "aufschub", lfd: "fakt-ln-3|vertagt|2026-12-18", id: "fakt-ln-3" });
    expect(par["fakt-qm-9"].tuer).toBe(null); expect(par["fakt-qm-9"].grund).toMatch(/Dossier/);
    expect(b.offen).toBe(3); expect(b.zeilen[0].tuer).not.toBe(null);   // les retours possibles d'abord
  });
  it("aucun inverse inventé : sans droit pas de bouton ; source non lue → nicht geprüft ; décision rouverte → rien à faire", () => {
    const ohne = rueckwegBefund({ eintraege: VL_M, ...RUECKWEG_QUELLEN, darf: {} });
    expect(ohne.zeilen.filter((z) => z.tuer)).toEqual([]);
    expect(ohne.titel).toMatch(/nicht mit diesem Profil/);
    const nl = rueckwegBefund({ eintraege: VL_M, papierkorb: null, register: null, dossiers: null, darf: DARF });
    expect(nl.zeilen.every((z) => !z.tuer && /nicht geprüft/.test(z.grund))).toBe(true);
    const zu = rueckwegBefund({ eintraege: VL_M, ...RUECKWEG_QUELLEN, register: { entscheidungen: [], entscheidungAufschuebe: [] }, darf: DARF });
    expect(zu.zeilen.find((z) => z.wer === "fakt-plan-12").grund).toMatch(/Bereits wieder geöffnet/);
    expect(rueckwegKandidaten([{ ts: "2026-12-01T00:00:00Z", aktion: "schicht_geaendert" }])).toEqual([]);
  });
  it("le Papierkorb se lit par l'id, sinon par la même écriture (même domaine, ±2 min, une seule ligne)", () => {
    const e = { ts: "2026-12-11T10:00:00Z", aktion: "dokument_geloescht", domaene: "verwaltung", ref: { titel: "x" } };
    expect(papierkorbTreffer(e, [{ id: "a", domaene: "dokumente", entfernt_am: "2026-12-11T10:01:00Z" }]).id).toBe("a");
    expect(papierkorbTreffer(e, [{ id: "a", domaene: "dokumente", entfernt_am: "2026-12-11T10:01:00Z" }, { id: "b", domaene: "akten", entfernt_am: "2026-12-11T09:59:30Z" }])).toBe(null);   // deux candidats : on ne devine pas
    expect(papierkorbTreffer(e, [{ id: "a", domaene: "plan", entfernt_am: "2026-12-11T10:01:00Z" }])).toBe(null);
  });
  it("le geste : Rückfrage d'abord (non → rien appelé) ; décision sans Grund → rien ; puis LA porte", async () => {
    const tueren = { wiederherstellen: vi.fn(async () => ({ ok: true, text: "ok" })), entscheidungZurueck: vi.fn(async () => ({ ok: true, text: "ok" })) };
    const pk = { key: "k", wer: "Angebot", tuer: { art: "papierkorb", id: "pk1" } };
    expect(await rueckwegAusfuehren(pk, { fragen: async () => false, tueren })).toBe(null);
    expect(tueren.wiederherstellen).not.toHaveBeenCalled();
    await rueckwegAusfuehren(pk, { fragen: async () => true, tueren, papierkorb: RUECKWEG_QUELLEN.papierkorb });
    expect(tueren.wiederherstellen).toHaveBeenCalledWith("pk1", RUECKWEG_QUELLEN.papierkorb);
    const ent = { key: "e", wer: "f", tuer: { art: "entscheidung", id: "fakt-plan-12" } };
    expect(await rueckwegAusfuehren(ent, { fragen: async () => ({ ok: true, text: "  " }), tueren })).toBe(null);
    await rueckwegAusfuehren(ent, { fragen: async (o) => { expect(o.eingabe.pflicht).toBe(true); return { ok: true, text: "Plan doch geändert" }; }, tueren, wer: "Anna Beispiel" });
    expect(tueren.entscheidungZurueck).toHaveBeenCalledWith(ent.tuer, "Plan doch geändert", "Anna Beispiel");
  });
  it("les portes réelles : papierkorb_wiederherstellen + ligne au Verlauf ; refus serveur en clair ; retour de décision avec motif", async () => {
    const ok = await TUEREN.wiederherstellen("pk1", RUECKWEG_QUELLEN.papierkorb);
    expect(ok.ok).toBe(true);
    expect(PK.calls).toEqual([["wiederherstellen", "pk1"], ["verlauf", "pk1", "Angebot Baustelle Nord (erfunden)"]]);
    const nein = await TUEREN.wiederherstellen("pk-nein", []);
    expect(nein).toEqual({ ok: false, text: expect.stringMatching(/Lohnmonat/) });
    await TUEREN.entscheidungZurueck({ art: "entscheidung", id: "fakt-plan-12" }, "Grund A", "Anna Beispiel");
    await TUEREN.entscheidungZurueck({ art: "aufschub", lfd: "fakt-ln-3|vertagt|2026-12-18", id: "fakt-ln-3" }, "Grund B", "Anna Beispiel");
    expect(KO.calls).toEqual([["entscheidung", { id: "fakt-plan-12", grund: "Grund A", wer: "Anna Beispiel" }], ["aufschub", { lfd: "fakt-ln-3|vertagt|2026-12-18", grund: "Grund B", wer: "Anna Beispiel" }]]);
  });
  it("AUS : rien rendu, rien lu ; AN : le Gedächtnis puis la liste des retours ; l'hôte inchangé (même ligne, même nombre de lignes)", () => {
    AUS_FREI(r(h(VerlaufZwillingPanel, { eintraege: VL_M })));
    KARTE.an.add(SCHALTER);
    const html = r(h(VerlaufZwillingPanel, { eintraege: VL_M, rueckweg: { quellen: RUECKWEG_QUELLEN, darf: DARF } }));
    expect(html).toContain("ohne Beleg des Urhebers"); expect(html).toContain("Wiederherstellen"); expect(html).toContain("Zurücknehmen");
    expect(KV.keys).toEqual([]);   // rendu serveur : aucune lecture (les portes ne se lisent qu'au montage réel)
    const f = "src/modules/verlauf/components/VerlaufView.jsx";
    aufBestehenderZeile(f, "<VerlaufZwillingPanel eintraege={quelle} nachspielen={setQ} />");
    zeilenGleich(f);
  });
});

describe("speicher : la Freigabe est endgültig — et la porte de retour n'existe pas", () => {
  it("dit qu'aucune porte ne rend une Datei freigegeben ; aucune action", () => {
    const b = speicherBefund({ lnState: LN_STATE });
    expect(b.sub).toMatch(/keine Tür zurück/); expect(b.zeilen[0].warum.join(" ")).toMatch(/Papierkorb nimmt Dateien nicht auf/);
    expect(b.aktion).toBe(null);
    AUS_FREI(r(h(SpeicherZwillingPanel, { lnState: LN_STATE })));
    const f = "src/modules/dateien/SpeicherView.jsx";
    aufBestehenderZeile(f, "<SpeicherZwillingPanel lnState={lnState}/>");
    zeilenGleich(f);
  });
});

describe("diagnose : Vorhersage gegen Ist — figée par semaine, comparée après le dimanche", () => {
  it("la Vorhersage d'une semaine = la règle Monat/Quartal ; l'Ist = les Schichten au statut posé", () => {
    expect(wochenVorhersage(V_WEEKS, "2026-12-14", HEUTE_M)).toMatchObject({ stunden: 120, schichten: 15, ohne: 0 });
    expect(wochenIst(V_WEEKS, "2026-11-23")).toMatchObject({ stunden: 88, ohne: 0 });
    expect(wochenIst(V_WEEKS, "2026-11-30").ohne).toBe(1);
  });
  it("écart ≥ 15 % → orange ; < 15 % → ok ; Ist sans statut → unvollständig (pas d'écart dit) ; semaine en cours → läuft ; non figée → le bouton", async () => {
    const fest = vi.fn();
    const b = vorhersageIstBefund({ vorhersagen: V_GESPEICHERT, weeks: V_WEEKS, heute: HEUTE_M, festhalten: fest });
    const t = Object.fromEntries(b.zeilen.map((z) => [z.key, [z.klein, z.ton]]));
    expect(t).toEqual({ "l|2026-12-07": ["läuft", "info"], "u|2026-11-30": ["Ist unvollständig", "orange"], "v|2026-11-23": ["−27\u00a0%", "orange"], "v|2026-11-16": ["+2\u00a0%", "ok"], "f|2026-12-14": ["nicht festgehalten", "info"] });
    expect(b.zahlen.map((z) => z.n)).toEqual([2, "15\u00a0%", 2]);
    b.aktion.los();
    expect(fest.mock.calls[0][0].map((x) => x.montag)).toEqual(["2026-12-14"]);
    const leer = vorhersageIstBefund({ vorhersagen: [], weeks: V_WEEKS, heute: HEUTE_M, festhalten: fest });
    expect(leer.titel).toBe("Noch keine Vorhersage gespeichert"); expect(leer.aktion.text).toBe("2 Vorhersagen festhalten");
    expect(vorhersageIstBefund({ vorhersagen: null, weeks: V_WEEKS, heute: HEUTE_M }).ruhigText).toMatch(/nicht gemessen/);
    expect(vorhersageIstBefund({ vorhersagen: [], weeks: null, heute: HEUTE_M }).ruhigSub).toMatch(/Plan/);
  });
  it("figer : la première de la semaine gagne, jamais réécrite ; droit (vollzugriff) ; trace au Verlauf ; refus tracé", async () => {
    const neu = vorhersagenEintragen(V_GESPEICHERT, [{ montag: "2026-12-07", stunden: 99, schichten: 3 }, { montag: "2026-12-14", stunden: 120, schichten: 15 }], { jetzt: "2026-12-13T16:30:00Z", wer: "Anna Beispiel" });
    expect(neu.neu.map((x) => x.montag)).toEqual(["2026-12-14"]);
    expect(neu.liste.find((x) => x.montag === "2026-12-07").stunden).toBe(120);
    expect(vorhersagenEintragen(V_GESPEICHERT, [{ montag: "2026-12-07", stunden: 1, schichten: 1 }]).refus.code).toBe("schon_festgehalten");
    const nein = await _vorhersageRepositoryRoh.festhalten({ eintraege: [{ montag: "2026-12-14", stunden: 120, schichten: 15 }], wer: "Bero Probe", rolle: "lnb" });
    expect(nein.refus.code).toBe("kein_recht"); expect(KV.gesetzt).toEqual([]); expect(JOURNAL[0][0]).toBe("verweigert");
    KV.werte[VORHERSAGE_KEY] = V_GESPEICHERT;
    const ja = await _vorhersageRepositoryRoh.festhalten({ eintraege: [{ montag: "2026-12-14", stunden: 120, schichten: 15 }], wer: "Anna Beispiel", rolle: "master" });
    expect(ja.neu).toHaveLength(1);
    expect(KV.gesetzt[0][0]).toBe(VORHERSAGE_KEY); expect(KV.gesetzt[0][1].wochen).toHaveLength(5);
    expect(JOURNAL.at(-1)[1]).toMatchObject({ aktion: "zwilling_vorhersage_festgehalten", ref: "2026-12-14", rolle: "master" });
    expect(await _vorhersageRepositoryRoh.liste()).toHaveLength(5);
  });
  it("le panneau Gesundheit : sans semaine comparée la phrase d'hier ; avec, l'écart moyen", () => {
    expect(diagnoseBefund(DIAG).zahlen[2]).toEqual({ n: "—", text: "Vorhersage nicht gemessen", ton: "info" });
    expect(diagnoseBefund(DIAG).sub).toContain(VORHERSAGE_SATZ);
    const mit = diagnoseBefund({ ...DIAG, vorhersage: { verglichen: 2, mittel: "15 %" } });
    expect(mit.zahlen[2].n).toBe("15 %"); expect(mit.sub).toMatch(/2 Wochen gemessen/);
  });
  it("AUS : rien rendu, rien lu ; AN : les deux panneaux ; l'hôte inchangé", () => {
    AUS_FREI(r(h(DiagnoseZwillingPanel, DIAG)));
    KARTE.an.add(SCHALTER);
    const html = r(h(DiagnoseZwillingPanel, { ...DIAG, jetzt: JETZT.getTime(), vorhersage: { heute: HEUTE_M, quellen: { vorhersagen: V_GESPEICHERT, weeks: V_WEEKS }, tueren: { festhalten: async () => ({}) } } }));
    expect(html).toContain("Zwilling · Gesundheit"); expect(html).toContain("Vorhersage festhalten"); expect(html).toContain("2 Wochen verglichen");
    expect(KV.keys).toEqual([]);
    const f = "src/modules/diagnose/components/DiagnoseView.jsx";
    aufBestehenderZeile(f, "<DiagnoseZwillingPanel pruefung={autoPruefung} fehler={fehler} sync={sync} serverSpeicher={serverSpeicher} />");
    zeilenGleich(f);
  });
});

describe("ziele : jedes Ziel mit seinem Ist, gemessen, nie erfasst", () => {
  it("« erreicht » démenti par la mesure → rouge ; überfällig → orange ; tout dans la Frist → ok ; sans Kennzahl → nicht gemessen", () => {
    const b = zieleIstBefund({ ziele: ZIELE_M, todos: TODOS_M, gelesen: true, jetzt: JETZT });
    const t = Object.fromEntries(b.zeilen.map((z) => [z.key, [z.tag, z.ton]]));
    expect(t).toEqual({ "g|z1": ["1/3", "rot"], "g|z3": ["0/1", "orange"], "g|z4": ["0/1", "info"], "n|z5": ["—", "info"], "n|z6": ["—", "info"], "g|z2": ["2/2", "ok"] });
    expect(b.zahlen.map((z) => z.n)).toEqual([4, 1, 2]);
    expect(b.zeilen.find((z) => z.key === "n|z5").was).not.toContain("Anna");   // aucun nom de personne repris
    expect(zielIst(ZIELE_M[0], TODOS_M, JETZT)).toMatchObject({ alle: 3, inFrist: 1, spaet: 1, ueber: 1 });
  });
  it("période finie sans verdict : la règle du Regler (QUELLEN_MESSEN.ziele, teamleiter:ziele_zu) → orange, même tout dans la Frist", () => {
    const alt = [{ id: "z9", titel: "Vorwoche", periode: "woche", datum: "2026-11-30", rolle: "fuhrpark", status: "offen" }];
    const todo = [{ id: "t9", besitzerRolle: "fuhrpark", deadline: "2026-12-02", status: "erledigt", erledigtAm: "2026-12-01T08:00:00Z" }];
    const z = zieleIstBefund({ ziele: alt, todos: todo, jetzt: JETZT }).zeilen[0];
    expect([z.tag, z.ton]).toEqual(["1/1", "orange"]); expect(z.grund).toMatch(/ohne Urteil/);
    expect(zieleIstBefund({ ziele: [{ ...alt[0], status: "erreicht" }], todos: todo, jetzt: JETZT }).zeilen[0].ton).toBe("ok");
  });
  it("liste non lue → « nicht gemessen », jamais 0 ; aucun Ziel → calme", () => {
    expect(zieleIstBefund({ ziele: ZIELE_M, todos: [], gelesen: false, jetzt: JETZT }).ruhigText).toMatch(/nicht gemessen/);
    expect(zieleIstBefund({ ziele: [], todos: TODOS_M, jetzt: JETZT }).ruhig).toBe(true);
  });
  it("AUS : rien ; AN : le panneau ; monté sur des lignes existantes de TeamleiterBereich ; même nombre de lignes", () => {
    const ko = { ziele: ZIELE_M, todos: TODOS_M, gelesen: true };
    AUS_FREI(r(h(ZieleZwillingPanel, { ko })));
    KARTE.an.add(SCHALTER);
    expect(r(h(ZieleZwillingPanel, { ko, jetzt: JETZT.getTime() }))).toContain("„erreicht“ erfasst, aber nicht so gemessen");
    const f = "src/modules/koordination/components/TeamleiterBereich.jsx";
    aufBestehenderZeile(f, "<ZieleZwillingPanel ko={ko} />");
    aufBestehenderZeile(f, 'import ZieleZwillingPanel from "../../zwillingRegler/verhalten/ZieleZwilling.jsx";');
    zeilenGleich(f);
  });
});

describe("scènes", () => {
  it("chaque scène du groupe se calcule (les règles rendent un Befund)", () => {
    for (const [view, liste] of Object.entries(SZENEN_MESSUNG)) for (const s of liste) {
      if (s.rechne) expect(s.rechne(s.daten).titel, view).toBeTruthy();
      else expect(s.el, view).toBeTruthy();
    }
  });
});
