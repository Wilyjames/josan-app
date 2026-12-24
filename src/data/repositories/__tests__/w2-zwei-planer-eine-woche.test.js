// ============================================================
//  W2 · BANC DE CHAÎNE — DEUX PLANIFICATEURS, UNE SEMAINE, UN SEUL MAGASIN.
//  Clause 241 ② : « Plusieur personne doivent pouvoir programmer le plan en
//  meme temps sans qu il y ai collision. »
//
//  DEUX ÉTAGES, ET LE PREMIER DOIT ÊTRE ROUGE.
//   ① ROUGE-AVANT : le chemin d'AUJOURD'HUI (`writeWeek`, le blob entier) sur
//      le MÊME magasin, avec le MÊME compare-and-swap. Ou bien le second est
//      refusé, ou bien il efface le premier. Sans ce rouge-là, le vert du ②
//      ne prouverait rien — il commenterait le désastre.
//   ② KETTE : le chemin neuf (`writeWeekZusammengefuehrt`) sur exactement le
//      même monde : les deux saisies tiennent, un conflit réel est RENDU et
//      non tranché, sa réponse s'exécute, et le Verlauf en porte la ligne.
//
//  LE MONDE N'EST PAS UNE FICTION : c'est `welt()` du banc du n°428, mot pour
//  mot la mécanique de `supabase.js` (attente de version complète → UPDATE
//  conditionnel ; attente absente → upsert inconditionnel). Une SESSION est
//  une copie fraîche du graphe de modules (`vi.resetModules()`), donc ses
//  propres versions lues et sa propre base de fusion, au-dessus du magasin
//  commun. C'est la définition de « deux onglets, un serveur ».
//
//  Toutes les fixtures sont INVENTÉES ; aucune donnée de personne réelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// ============================================================
//  12.10.2026 · n°487 — LA MONTRE DE CE FICHIER, ET POURQUOI ELLE EST LONGUE.
//
//  MESURÉ, pas supposé. Ce banc était rouge dans la suite COMPLÈTE et vert
//  seul : son cas ⑥ a dépassé les 20 s de la montre par défaut, alors que joué
//  seul il prend 165 ms. Ce n'est donc pas un cas lent, c'est un cas AFFAMÉ :
//  chaque `sitzung()` d'ici reconstruit un graphe de modules entier
//  (`vi.resetModules()` puis import, c'est la définition même de « deux onglets,
//  un serveur » — voir l'en-tête), et quand deux mille deux cents fichiers se
//  partagent la machine, ce travail-là n'avance plus. Un banc qui rougit selon
//  la charge de la machine n'accuse pas le code : il apprend à être ignoré.
//
//  La montre est donc posée pour ce que ce fichier FAIT, pas pour ce qu'il
//  mesure, et le facteur est écrit : cent vingt fois le temps du cas le plus
//  lourd joué seul. Si un cas d'ici dépasse cette montre, c'est un vrai défaut.
// ============================================================
vi.setConfig({ testTimeout: 60000, hookTimeout: 60000 });

const TAG = "2026-KW41";
const KEY = "plan:week:" + TAG;
const LOG = "state:eventlog";

// ------------------------------------------------------------
//  LE MAGASIN — la mécanique de `supabase.js`, reprise du banc du n°428.
// ------------------------------------------------------------
function welt() {
  const tisch = new Map();
  let vorSchreiben = null;          // le geste d'un TROISIÈME, glissé entre deux
  const speicher = {
    async get(key) {
      const r = tisch.get(key);
      return r ? { value: r.value, version: r.version, da: true } : null;
    },
    async set(key, value, erwartung) {
      if (vorSchreiben) { const f = vorSchreiben; vorSchreiben = null; await f(key); }
      const r = tisch.get(key);
      if (erwartung && erwartung.v != null && erwartung.da) {
        if (!r || r.version !== erwartung.v) {
          const k = new Error("Kollision: " + key); k.kollision = true; throw k;
        }
        tisch.set(key, { value, version: r.version + 1 });
        return { version: r.version + 1 };
      }
      const v = (r ? r.version : 0) + 1;      // le repli inconditionnel
      tisch.set(key, { value, version: v });
      return { version: v };
    },
    subscribe() { return () => {}; },
  };
  return {
    speicher, tisch,
    dazwischen: (f) => { vorSchreiben = f; },
    saeen: (key, wert) => tisch.set(key, { value: JSON.stringify(wert), version: 1 }),
    lies: (key) => { const r = tisch.get(key); return r ? JSON.parse(r.value) : null; },
  };
}

// ------------------------------------------------------------
//  12.10.2026 · n°487 — LE MIROIR LOCAL SE FERME AVEC SON CAS.
//
//  LE MONDE est neuf à chaque cas (`w = welt()` dans `beforeEach`), mais le
//  miroir local est un GLOBAL : un appelant le résout au moment où il écrit,
//  pas au moment où il a été lancé. Quand un cas est tué par la montre, le
//  travail qu'il avait en vol continue — et il écrit alors dans le miroir DU
//  CAS SUIVANT, qui n'a rien demandé. C'est ce qui s'est vu le 12.10 : le cas
//  ⑥ a été tué par la montre, et le cas ⑧ (« un enregistrement qui ne change
//  rien ne consomme pas de version ») a échoué derrière lui, sur une semaine
//  qu'il croyait inchangée.
//
//  Un miroir se FERME donc à la fin de son cas : après cela il rend ce qu'il
//  rendait (une lecture ne fait de mal à personne) et il refuse les écritures,
//  qu'il COMPTE. Deux cas ne peuvent plus se parler par cette porte, et si un
//  retardataire frappe, le compteur le dit au lieu de le cacher.
// ------------------------------------------------------------
function stubLocalStorage() {
  const m = new Map();
  let offen = true;
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { if (!offen) { stubLocalStorage.spaet++; return; } m.set(k, v); },
    removeItem: (k) => { if (!offen) { stubLocalStorage.spaet++; return; } m.delete(k); },
    schliessen: () => { offen = false; },
  };
}
stubLocalStorage.spaet = 0;

// ------------------------------------------------------------
//  LA SEMAINE D'ESSAI — deux Kästen, chacun avec ses sid POSÉS.
// ------------------------------------------------------------
const leerTag = (s) => [null, null, null, null, null, null, null, null, "", "", "", "", "", s];
const block = (nr, titel) => ({
  a: "", rn: "", t: Array(7).fill(titel),
  d: Array.from({ length: 7 }, (_, d) => leerTag(`s1-w2-${nr}-${d}`)),
  p: [], m: [],
});
const SAAT = { tag: TAG, monday: "2026-10-05T00:00:00.000Z", blocks: [block("A", "Nordstrecke"), block("B", "Südtunnel")] };
const titel = (w) => (w.blocks || []).map((b) => (b.titles || []).find(Boolean) || "");
/** Un Kasten NEUF, sous la forme DÉPLIÉE — celle qu'un écran ajoute. */
const neuerKasten = (nr, name) => ({
  addr: "", rechnr: "", titles: Array(7).fill(name),
  days: Array.from({ length: 7 }, (_, d) => ({
    uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "",
    tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `s1-w2-${nr}-${d}`,
  })),
  pers: [], mat: [],
});

let w, spiegel;
beforeEach(() => {
  w = welt();
  spiegel = stubLocalStorage();
  // SIM5 T4 · PRÉMISSE RÉÉCRITE AVEC SA SOURCE — 9d0963d99
  // (ABW-PLAN-MAGAZIN-STANDARD-01) : en mode équipe (`window.storage` posé,
  // comme ici), le magasin du plan SANS drapeau n'est plus « kv » mais
  // « tables », et `readWeek` / `wocheAblage.ablegen` attendent la décision
  // d'équipe (`planungBackendBereit`). Ce banc mesure la chaîne du KV avec le
  // compare-and-swap du n°428 (le monde `welt()` ci-dessus) : il la choisit donc
  // EXPLICITEMENT par le drapeau local de recette, comme 9d0963d99 l'a fait pour
  // agenten-konf2-S10. Sans cela, la session part aux tables (fetch réel).
  spiegel.setItem("v2:read_from", "kv");
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", spiegel);
  vi.resetModules();
});
afterEach(() => {
  spiegel.schliessen();            // n°487 : plus un cas ne peut écrire chez le suivant
  vi.unstubAllGlobals();
  vi.resetModules();
});

/** Une SESSION : son propre graphe de modules (donc ses versions lues et sa
 *  propre base de fusion), au-dessus du magasin commun. */
async function sitzung(drole = "einsatzleiter") {
  vi.resetModules();
  window.storage = w.speicher;
  const S = await import("../../../lib/storage.js");
  S.setDemo(false);
  const V = await import("../../../lib/verlauf.js");
  V.setVerlaufAkteur({ name: "Planer " + drole, rolle: "Einsatzleitung", drole });
  const P = await import("../planung.js");
  return { S, V, P, repo: P.planungRepository };
}

// ------------------------------------------------------------
//  ① ROUGE-AVANT — le chemin d'aujourd'hui perd ou refuse.
// ------------------------------------------------------------
describe("W2 ① ROUGE-AVANT — le blob entier : l'un des deux planificateurs y passe", () => {
  it("le second `writeWeek` est REFUSÉ — sans ce refus, il effacerait la saisie du premier", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung(), B = await sitzung();
    const wa = await A.repo.readWeek(TAG);
    const wb = await B.repo.readWeek(TAG);      // les deux lisent la version 1
    wa.blocks[0].days[1].kunde = "Bahnbau Nord";
    wb.blocks[1].days[2].kunde = "Tunnel Süd";
    await A.repo.writeWeek(TAG, wa);            // A passe
    let refus = null;
    try { await B.repo.writeWeek(TAG, wb); } catch (e) { refus = e; }
    expect(refus, "le blob DOIT refuser — sinon la saisie de A disparaît sans un mot").not.toBeNull();
    expect(refus.kollision).toBe(true);
    // Et la saisie de B n'existe nulle part : c'est le fait que Proprietaire voit.
    const jetzt = w.lies(KEY);
    expect(jetzt.blocks[0].d[1][1]).toBe("Bahnbau Nord");
    expect(jetzt.blocks[1].d[2][1] || "").toBe("");
  });
});

// ------------------------------------------------------------
//  ② KETTE — le chemin neuf, sur le même monde.
// ------------------------------------------------------------
describe("W2 ② KETTE — deux Kästen, deux planificateurs, aucune perte", () => {
  it("① les deux saisies tiennent, et personne n'est refusé", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung(), B = await sitzung();
    const wa = await A.repo.readWeek(TAG);
    const wb = await B.repo.readWeek(TAG);
    wa.blocks[0].days[1].kunde = "Bahnbau Nord";
    wb.blocks[1].days[2].kunde = "Tunnel Süd";
    const ra = await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    const rb = await B.repo.writeWeekZusammengefuehrt(TAG, wb);
    expect(ra.gespeichert).toBe(true);
    expect(rb.gespeichert).toBe(true);
    expect(rb.zusammengefuehrt, "B a bien fusionné sur la version de A").toBe(true);
    expect(rb.konflikte).toEqual([]);
    const jetzt = w.lies(KEY);
    expect(jetzt.blocks[0].d[1][1]).toBe("Bahnbau Nord");
    expect(jetzt.blocks[1].d[2][1]).toBe("Tunnel Süd");
  });

  it("② un Kasten ajouté par chacun : les deux sont dans le magasin", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung(), B = await sitzung();
    const wa = await A.repo.readWeek(TAG);
    const wb = await B.repo.readWeek(TAG);
    wa.blocks.push(neuerKasten("M", "Werkstatt"));
    wb.blocks.push(neuerKasten("S", "Ostgleis"));
    await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    await B.repo.writeWeekZusammengefuehrt(TAG, wb);
    const C = await sitzung();
    expect(titel(await C.repo.readWeek(TAG))).toEqual(["Nordstrecke", "Südtunnel", "Werkstatt", "Ostgleis"]);
  });

  it("③ le MÊME champ : le conflit est RENDU, la valeur enregistrée reste, rien n'est tranché", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung(), B = await sitzung();
    const wa = await A.repo.readWeek(TAG);
    const wb = await B.repo.readWeek(TAG);
    wa.blocks[0].days[1].uhrzeit = "06:00";
    wb.blocks[0].days[1].uhrzeit = "22:00";
    await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    const rb = await B.repo.writeWeekZusammengefuehrt(TAG, wb);
    expect(rb.konflikte).toHaveLength(1);
    expect(rb.konflikte[0]).toMatchObject({ pfad: "blocks.0.days.1.uhrzeit", meins: "22:00", server: "06:00" });
    expect(w.lies(KEY).blocks[0].d[1][0]).toBe("06:00");
    // …et la porte le garde pour l'écran qui pose la question.
    expect(B.repo.offeneKonflikte(TAG)).toHaveLength(1);
    expect(A.repo.offeneKonflikte(TAG), "A n'a pas de conflit : ce n'est pas sa question").toEqual([]);
  });

  it("④ la réponse « meine behalten » s'exécute, et le Verlauf en porte la ligne", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung(), B = await sitzung();
    const wa = await A.repo.readWeek(TAG);
    const wb = await B.repo.readWeek(TAG);
    wa.blocks[0].days[1].uhrzeit = "06:00";
    wb.blocks[0].days[1].uhrzeit = "22:00";
    await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    await B.repo.writeWeekZusammengefuehrt(TAG, wb);
    const r = await B.repo.planKonfliktWahlSetzen(TAG, "blocks.0.days.1.uhrzeit", "meins", "Nachtschicht bestellt");
    expect(r.gesetzt).toBe(true);
    expect(w.lies(KEY).blocks[0].d[1][0]).toBe("22:00");
    expect(B.repo.offeneKonflikte(TAG)).toEqual([]);
    const log = w.lies(LOG) || [];
    const e = log.find((x) => x.aktion === "plan_konflikt_geloest");
    expect(e, "la réponse au conflit est au journal").toBeTruthy();
    expect(e.grund).toBe("Nachtschicht bestellt");
    expect(e.details.pfad).toBe("blocks.0.days.1.uhrzeit");
    expect(log.some((x) => x.aktion === "plan_zusammengefuehrt")).toBe(true);
  });

  it("⑤ la réponse « die andere behalten » ne réécrit RIEN et se dit quand même", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung(), B = await sitzung();
    const wa = await A.repo.readWeek(TAG);
    const wb = await B.repo.readWeek(TAG);
    wa.blocks[0].days[1].uhrzeit = "06:00";
    wb.blocks[0].days[1].uhrzeit = "22:00";
    await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    await B.repo.writeWeekZusammengefuehrt(TAG, wb);
    const r = await B.repo.planKonfliktWahlSetzen(TAG, "blocks.0.days.1.uhrzeit", "server", null);
    expect(r.wahl).toBe("server");
    expect(w.lies(KEY).blocks[0].d[1][0]).toBe("06:00");
    expect(B.repo.offeneKonflikte(TAG)).toEqual([]);
    // Un second clic sur le même conflit ne repose rien : il ne le trouve plus.
    const encore = await B.repo.planKonfliktWahlSetzen(TAG, "blocks.0.days.1.uhrzeit", "meins", null);
    expect(encore.gesetzt).toBe(false);
  });

  it("⑤b Rückgängig d'une réponse (JUMEAU-2, 24.12.) : le conflit redevient ouvert avec ses deux valeurs ; la case changée depuis n'est pas écrasée", async () => {
    const F = "blocks.0.days.1.uhrzeit";
    for (const wahl of ["meins", "server"]) {
      w = welt(); w.saeen(KEY, SAAT); const A = await sitzung(), B = await sitzung(), wa = await A.repo.readWeek(TAG), wb = await B.repo.readWeek(TAG);
      wa.blocks[0].days[1].uhrzeit = "06:00"; wb.blocks[0].days[1].uhrzeit = "22:00";
      await A.repo.writeWeekZusammengefuehrt(TAG, wa); await B.repo.writeWeekZusammengefuehrt(TAG, wb);
      const k = JSON.parse(JSON.stringify(B.repo.offeneKonflikte(TAG)[0]));
      expect((await B.repo.planKonfliktWahlSetzen(TAG, F, wahl, "x")).gesetzt).toBe(true); expect(B.repo.offeneKonflikte(TAG)).toEqual([]);
      await B.repo.planKonfliktWiederOffen(TAG, k, wahl, "Rückgängig");
      expect(w.lies(KEY).blocks[0].d[1][0], wahl).toBe("06:00"); expect(B.repo.offeneKonflikte(TAG).map((x) => [x.pfad, x.meins, x.server])).toEqual([[F, "22:00", "06:00"]]);
      await B.repo.planKonfliktWahlSetzen(TAG, F, wahl, "x"); const c = await (await sitzung()).repo; const wc = await c.readWeek(TAG); wc.blocks[0].days[1].uhrzeit = "11:00"; await c.writeWeekZusammengefuehrt(TAG, wc);
      await expect(B.repo.planKonfliktWiederOffen(TAG, k, wahl, "Rückgängig")).rejects.toThrow("Inzwischen geändert"); expect(w.lies(KEY).blocks[0].d[1][0]).toBe("11:00");
    }
  });

  it("⑥ le refus du CAS est REJOUÉ sur l'état frais, et ce qu'un tiers a écrit survit", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung(), B = await sitzung();
    const wb = await B.repo.readWeek(TAG);
    wb.blocks[1].days[2].kunde = "Tunnel Süd";
    // Un TROISIÈME écrit juste avant que l'écriture de B n'atteigne le serveur :
    // le CAS refuse B, `mitWiederholung` rejoue, et la mutation RELIT.
    w.dazwischen(async (key) => {
      if (key !== KEY) return;
      const wa = await A.repo.readWeek(TAG);
      wa.blocks[0].days[1].kunde = "Bahnbau Nord";
      await A.repo.writeWeek(TAG, wa);
    });
    const rb = await B.repo.writeWeekZusammengefuehrt(TAG, wb);
    expect(rb.gespeichert).toBe(true);
    const jetzt = w.lies(KEY);
    expect(jetzt.blocks[0].d[1][1], "ce que le tiers a enregistré n'est pas effacé").toBe("Bahnbau Nord");
    expect(jetzt.blocks[1].d[2][1], "et la saisie de B est là").toBe("Tunnel Süd");
  });

  it("⑥ bis la semaine FUSIONNÉE est RENDUE, et la sauvegarde suivante ne défait pas le collègue", async () => {
    // LE PIÈGE, ET LA RAISON D'ÊTRE DE `woche` DANS LE COMPTE RENDU. Après une
    // fusion, le magasin porte les deux saisies ; l'écran de B ne porte que la
    // sienne. S'il garde son objet, sa PROCHAINE sauvegarde se compare à une
    // base qui contient déjà le travail de A — et l'efface.
    w.saeen(KEY, SAAT);
    const A = await sitzung(), B = await sitzung();
    const wa = await A.repo.readWeek(TAG);
    const wb = await B.repo.readWeek(TAG);
    wa.blocks[0].days[1].kunde = "Bahnbau Nord";
    wb.blocks[1].days[2].kunde = "Tunnel Süd";
    await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    const rb = await B.repo.writeWeekZusammengefuehrt(TAG, wb);
    expect(rb.woche, "la porte rend ce qu'elle a écrit").toBeTruthy();
    expect(rb.woche.blocks[0].days[1].kunde).toBe("Bahnbau Nord");
    // B REPOSE la semaine rendue dans son écran, puis tape encore.
    const weiter = JSON.parse(JSON.stringify(rb.woche));
    weiter.blocks[1].days[3].kunde = "Tunnel Süd Nacht";
    await B.repo.writeWeekZusammengefuehrt(TAG, weiter);
    const jetzt = w.lies(KEY);
    expect(jetzt.blocks[0].d[1][1], "la saisie de A survit au second geste de B").toBe("Bahnbau Nord");
    expect(jetzt.blocks[1].d[3][1]).toBe("Tunnel Süd Nacht");
  });

  it("⑦ SANS BASE LUE, la porte retombe sur l'écriture d'avant — n°428 ne s'affaiblit pas", async () => {
    w.saeen(KEY, SAAT);
    const B = await sitzung();
    // B n'a JAMAIS lu cette semaine au serveur : il n'a pas de base.
    expect(B.P.planBasis(TAG)).toBeNull();
    const neu = JSON.parse(JSON.stringify(SAAT));
    const r = await B.repo.writeWeekZusammengefuehrt(TAG, { tag: TAG, monday: neu.monday, blocks: [] });
    expect(r.zusammengefuehrt, "aucune fusion sans base").toBe(false);
    expect(r.gespeichert).toBe(true);
  });

  it("⑧ un enregistrement qui ne change rien ne consomme pas de version", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung();
    const wa = await A.repo.readWeek(TAG);
    const vorher = w.tisch.get(KEY).version;
    const r = await A.repo.writeWeekZusammengefuehrt(TAG, wa);
    expect(r.unveraendert).toBe(true);
    expect(r.gespeichert).toBe(false);
    expect(w.tisch.get(KEY).version).toBe(vorher);
  });

  // 12.10.2026 · n°487 : la garde du miroir se mesure, sinon elle serait un
  // mécanisme que personne ne garde. Le cas est posé ICI, à la suite des huit
  // qu'il protège, et il ne regarde que la garde.
  it("⑧ bis le miroir local d'un cas FERMÉ n'écrit plus — un retardataire ne pollue pas le suivant", () => {
    const s0 = stubLocalStorage();
    s0.setItem("plan:week:x", "avant");
    const vorher = stubLocalStorage.spaet;
    s0.schliessen();
    s0.setItem("plan:week:x", "apres");
    s0.removeItem("plan:week:x");
    expect(s0.getItem("plan:week:x"), "la lecture reste, l'écriture ne passe plus").toBe("avant");
    expect(stubLocalStorage.spaet - vorher, "et les deux retardataires sont COMPTÉS, pas cachés").toBe(2);
  });

  it("⑨ un profil sans droit sur le plan est refusé À LA PORTE, avec son motif", async () => {
    w.saeen(KEY, SAAT);
    const L = await sitzung("lohn");
    const wl = await L.repo.readWeek(TAG);
    wl.blocks[0].days[1].kunde = "Bahnbau Nord";
    await expect(L.repo.writeWeekZusammengefuehrt(TAG, wl)).rejects.toThrow(/Keine Berechtigung/);
    expect((w.lies(KEY).blocks[0].d[1][1]) || "").toBe("");
  });
});

// ------------------------------------------------------------
//  ③ LA PRÉSENCE — best-effort, jamais bloquante, jamais personnelle.
// ------------------------------------------------------------
describe("W2 ③ « wer plant gerade »", () => {
  it("① je vois le collègue, jamais moi-même", async () => {
    const A = await sitzung(), B = await sitzung();
    await A.repo.praesenzSetzen(TAG, "Nordstrecke");
    expect(await A.repo.praesenzLesen(TAG)).toEqual([]);
    const beiB = await B.repo.praesenzLesen(TAG);
    expect(beiB).toHaveLength(1);
    expect(beiB[0].kasten).toBe("Nordstrecke");
    expect(beiB[0].name).toBe("Planer einsatzleiter");
  });

  it("② le battement qui ne dit rien de neuf n'écrit pas", async () => {
    const A = await sitzung();
    await A.repo.praesenzSetzen(TAG, "Nordstrecke");
    const v = w.tisch.get("plan:praesenz:" + TAG).version;
    const r = await A.repo.praesenzSetzen(TAG, "Nordstrecke");
    expect(r.unveraendert).toBe(true);
    expect(w.tisch.get("plan:praesenz:" + TAG).version).toBe(v);
  });

  it("③ une entrée périmée n'est jamais rendue — 90 s, pas plus", async () => {
    const A = await sitzung();
    const roh = { "sz-alt": { name: "Alt", kasten: "Südtunnel", seit: "x", bis: Date.now() - 1 },
      "sz-jetzt": { name: "Jetzt", kasten: "Nordstrecke", seit: "y", bis: Date.now() + 60000 } };
    expect(A.P.praesenzLebend(roh).map((e) => e.sitzung)).toEqual(["sz-jetzt"]);
    expect(A.P.PRAESENZ_TTL_MS).toBe(90000);
  });

  it("④ quitter retire la pastille tout de suite ; ouvrir/refermer sans écrire ne laisse aucun acte (R3.5)", async () => {
    const A = await sitzung(), B = await sitzung();
    await A.repo.praesenzSetzen(TAG, "Nordstrecke");
    await A.repo.praesenzVerlassen(TAG);
    expect(await B.repo.praesenzLesen(TAG)).toEqual([]);
    const log = w.lies(LOG) || [];
    expect(log.some((x) => x.aktion === "plan_kasten_uebernommen")).toBe(false);
    expect(log.some((x) => x.aktion === "plan_kasten_freigegeben")).toBe(false);
  });

  it("⑤ la présence ne touche JAMAIS la clé du plan", async () => {
    w.saeen(KEY, SAAT);
    const A = await sitzung();
    const v = w.tisch.get(KEY).version;
    await A.repo.praesenzSetzen(TAG, "Nordstrecke");
    await A.repo.praesenzVerlassen(TAG);
    expect(w.tisch.get(KEY).version).toBe(v);
  });
});

// ------------------------------------------------------------
//  23.12.2026 · A1 — la question reste posée jusqu'à la réponse (lib/planKonfliktOffen1223.js).
// ------------------------------------------------------------
describe("A1 — « Meine behalten » ne disparaît pas sans réponse", () => {
  const FELD = "blocks.0.days.1.uhrzeit";
  /** A écrit 06:00, B 22:00, dans la même case du Kasten « Nordstrecke » : B a un conflit ouvert. */
  const streit = async () => {
    w.saeen(KEY, SAAT); const A = await sitzung(), B = await sitzung();
    const wa = await A.repo.readWeek(TAG), wb = await B.repo.readWeek(TAG);
    wa.blocks[0].days[1].uhrzeit = "06:00"; wb.blocks[0].days[1].uhrzeit = "22:00";
    await A.repo.writeWeekZusammengefuehrt(TAG, wa); const r = await B.repo.writeWeekZusammengefuehrt(TAG, wb);
    return { A, B, woche: r.woche };
  };
  const mit = async (X, f) => { const x = await X.repo.readWeek(TAG); f(x); return X.repo.writeWeekZusammengefuehrt(TAG, x); };

  it("une saisie ailleurs ne le ferme pas, et la réponse s'exécute encore", async () => {
    const { B, woche } = await streit(); woche.blocks[1].days[4].kunde = "Tunnel Süd"; await B.repo.writeWeekZusammengefuehrt(TAG, woche);
    expect(B.repo.offeneKonflikte(TAG)).toMatchObject([{ pfad: FELD, meins: "22:00", server: "06:00" }]);
    expect((await B.repo.planKonfliktWahlSetzen(TAG, FELD, "meins", null)).gesetzt).toBe(true);
    expect(w.lies(KEY).blocks[0].d[1][0]).toBe("22:00"); expect(B.repo.offeneKonflikte(TAG)).toEqual([]);
  });
  it("un Kasten inséré devant : la réponse va dans le bon Kasten", async () => {
    const { A, B } = await streit(); await mit(A, (x) => x.blocks.unshift(neuerKasten("N", "Werkstatt"))); await mit(B, (x) => { x.blocks[2].days[4].kunde = "Tunnel Süd"; });
    const [k] = B.repo.offeneKonflikte(TAG); expect(k.pfad).toBe("blocks.1.days.1.uhrzeit"); await B.repo.planKonfliktWahlSetzen(TAG, k.pfad, "meins", null);
    const nach = await A.repo.readWeek(TAG); expect(titel(nach)).toEqual(["Werkstatt", "Nordstrecke", "Südtunnel"]); expect(nach.blocks.map((b) => b.days[1].uhrzeit)).toEqual(["", "22:00", ""]);
  });
  it("la même case ressaisie vaut réponse ; le collègue qui change encore met « gespeichert » à jour", async () => {
    const eins = await streit(); await mit(eins.A, (x) => { x.blocks[0].days[1].uhrzeit = "07:00"; }); await mit(eins.B, (x) => { x.blocks[1].days[4].kunde = "Tunnel Süd"; });
    expect(eins.B.repo.offeneKonflikte(TAG)).toMatchObject([{ meins: "22:00", server: "07:00" }]);
    await mit(eins.B, (x) => { x.blocks[0].days[1].uhrzeit = "21:00"; }); expect(eins.B.repo.offeneKonflikte(TAG)).toEqual([]); expect(eins.B.P.planRejeuOffen()).toEqual([]);
  });
  it("page rechargée sans réponse : le bandeau nomme la case et les deux valeurs, une fois ; la page au panneau ne le dit pas deux fois", async () => {
    const { B } = await streit(); expect(B.P.planRejeuOffen()).toEqual([]);
    const C = await sitzung(), [z, ...rest] = C.P.planRejeuOffen(); expect(rest).toEqual([]);
    expect(z).toMatchObject({ tag: TAG, erneut: false }); expect(z.text).toContain("Nordstrecke, Di, Uhrzeit: deine Eingabe „22:00“ wurde nicht übernommen, gespeichert ist „06:00“");
    C.P.planRejeuVerstanden(TAG); expect(C.P.planRejeuOffen()).toEqual([]); expect((await sitzung()).P.planRejeuOffen()).toEqual([]);
  });
  it("après une coupure, la case déjà nommée au bandeau n'est pas dite une 2e fois ; une autre case, si", async () => {
    await streit(); const C = await sitzung(), k = C.P.PLAN_REJEU_OFFEN_KEY, o = JSON.parse(localStorage.getItem(k)), satz = "Nordstrecke, Di, Uhrzeit: deine Eingabe „22:00“ wurde nicht übernommen, gespeichert ist „06:00“";
    const mitBand = (t) => { localStorage.setItem(k, JSON.stringify({ ...o, [TAG]: { tag: TAG, json: "{}", grund: "funkloch_streit", text: t, erneut: false } })); const l = C.P.planRejeuOffen(); expect(l).toHaveLength(1); return l[0].text; };
    const eins = `Während der Unterbrechung hat noch jemand dieselbe Stelle geändert. ${satz}. Bitte im Wochenplan prüfen.`; expect(mitBand(eins)).toBe(eins);
    expect(mitBand(eins.replace("Di:", "Mi:")).split(satz)).toHaveLength(2);
  });
  it("une réponse donnée, rien n'est redit après un rechargement", async () => {
    const { B } = await streit(); await B.repo.planKonfliktWahlSetzen(TAG, FELD, "server", null); expect((await sitzung()).P.planRejeuOffen()).toEqual([]);
  });
  it("le Kasten a disparu : la question se ferme, et c'est dit tout de suite", async () => {
    const { A, B } = await streit(); await mit(A, (x) => x.blocks.splice(0, 1)); await mit(B, (x) => { x.blocks[0].days[4].kunde = "Tunnel Süd"; });
    expect(B.repo.offeneKonflikte(TAG)).toEqual([]); expect(B.P.planRejeuOffen()[0].text).toContain("Nordstrecke, Di, Uhrzeit: deine Eingabe „22:00“ wurde nicht übernommen");
  });
});

describe("A1 — un refus ArbZG ou Kontingent est un refus : la valeur revient, elle ne se redemande pas sans fin", () => {
  afterEach(() => { vi.doUnmock("../../backendFlag.js"); vi.doUnmock("../../../lib/arbzgSchreiben.js"); vi.doUnmock("../../../lib/planung/kontingentDurchgehend.js"); });
  for (const [name, schalter, datei, tor] of [["ArbZG", "planung:arbzg_streng", "../../../lib/arbzgSchreiben.js", "arbzgSchreibTor"], ["Kontingent", "planung:vertrag_kontingent_durchgehend_1120", "../../../lib/planung/kontingentDurchgehend.js", "kontingentSchreibTor"]]) {
    it(name + " : l'écriture lève, `planAbgelehnt` dit oui, rien n'est au magasin", async () => {
      vi.doMock(datei, async (echt) => ({ ...(await echt()), [tor]: async () => "Nicht gespeichert — Muster Eins (Tag 2: Ruhezeit)" }));
      w.saeen(KEY, SAAT); vi.doMock("../../backendFlag.js", async (echt) => ({ ...(await echt()), konfigZuletzt: () => ({ [schalter]: "an" }) })); const A = await sitzung();
      const x = await A.repo.readWeek(TAG); x.blocks[0].days[1].uhrzeit = "06:00"; const f = await A.repo.writeWeekZusammengefuehrt(TAG, x).then(() => null, (e) => e);
      expect(f && f.message).toContain("Ruhezeit"); expect(A.P.planAbgelehnt(f)).toBe(true); expect(w.lies(KEY).blocks[0].d[1][0]).toBe(SAAT.blocks[0].d[1][0]);
    });
  }
});

describe("A1 — le renvoi après un rechargement (`ausServer`) juge la colonne contre la semaine relue, pas avant", () => {
  it("Material : sa colonne part ; une autre colonne reste refusée ; un profil sans aucune colonne, dès l'entrée", async () => {
    w.saeen(KEY, SAAT); const M = await sitzung("material"); await M.repo.readWeek(TAG);
    const nach = (f) => ({ ausServer: (s) => { const x = JSON.parse(JSON.stringify(s)); f(x); return x; } });
    const r = await M.repo.writeWeekZusammengefuehrt(TAG, null, nach((x) => x.blocks[0].mat.push({ name: "Prüfkoffer", menge: "1", tag: 1 })));
    expect(r.gespeichert).toBe(true); expect(JSON.stringify(w.lies(KEY).blocks[0].m)).toContain("Prüfkoffer");
    await expect(M.repo.writeWeekZusammengefuehrt(TAG, null, nach((x) => { x.blocks[0].days[1].uhrzeit = "06:00"; }))).rejects.toThrow(/Keine Berechtigung/); expect(w.lies(KEY).blocks[0].d[1][0] || null).toBe(null);
    const Q = await sitzung("mitarbeiter"); await expect(Q.repo.writeWeekZusammengefuehrt(TAG, null, nach(() => {}))).rejects.toThrow(/Keine Berechtigung/);
  });
});
