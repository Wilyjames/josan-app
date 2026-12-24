// ============================================================
//  Q1 · CONTRE-AUDIT DU CONCEPT, CHAPITRE 4 « Soll et Ist sans saisie » (13.12.2026) — lignes #51 à #70 du tableau.
//  Un `it` par ligne : il exécute le comportement que la ligne exige, avec les vrais modules (kette.js, stundenKette.js,
//  fristenWirken.js, ziele.js, Leitstand.jsx, ReglerVoll.jsx, ablauf.js, entscheidungen.js, lib/vorschau/fuhrpark.js).
//  Là où la ligne n'est tenue qu'en partie, le test PROUVE aussi le manque (assertion sur ce qui n'agit pas), sans rien
//  corriger. Clés allumées : zwilling:leitstand_voll_1213, zwilling:fristen_wirken_1213 (aucune clé interdite).
//  DONNÉES INVENTÉES. Aucune donnée de paie (statut de Freigabe seul), aucune donnée de santé.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const LS = "zwilling:leitstand_voll_1213";
const FR = "zwilling:fristen_wirken_1213";
const JETZT = "2026-12-13T08:00:00.000Z";
vi.setConfig({ testTimeout: 180000 });

async function lade(karte = {}) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

// Une semaine inventée (KW50, lundi 07.12) : « Baustelle A », lundi et mardi 06–14, deux personnes.
async function woche() {
  const { leererTag } = await import("../../../lib/woche.js");
  const tage = Array.from({ length: 7 }, (_, i) => ({ ...leererTag(`sid-${i}`) }));
  tage[0].uhrzeit = "06:00-14:00"; tage[1].uhrzeit = "06:00-14:00";
  const pers = ["Person A (erfunden)", "Person B (erfunden)"].map((n) => ({ perDay: { 0: { gemeldet: n, funktion: "150" }, 1: { gemeldet: n, funktion: "150" } } }));
  return { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle A", "Baustelle A", "", "", "", "", ""], days: tage, pers }] };
}
const PROJEKT = {
  id: "p1", titel: "Projekt Erfunden", baustellen: ["Baustelle A"], nachtragModell: true,
  zeitraum: { von: "2026-12-07", bis: "2026-12-18" },
  lose: [{ id: "l1", positionen: [{ nr: "01.01.0010", einheit: "h", kurztext: "[h] Einsatz", mengeLV: 100 }],
    abrufe: [{ datum: "2026-12-08", mengen: { "01.01.0010": 6 } }] }],
};
/** Lignes zwilling_kette_woche : n semaines closes (lundis d'octobre-décembre), maillon 1 = 100 h, maillon nr = part × 100. */
function historie(n, parts) {
  const zeilen = [];
  for (let w = 0; w < n; w++) {
    const mo = new Date(Date.UTC(2026, 8, 7 + w * 7)).toISOString().slice(0, 10);
    zeilen.push({ montag: mo, glied: 1, stunden: 100 });
    for (const [nr, p] of Object.entries(parts)) zeilen.push({ montag: mo, glied: Number(nr), stunden: Math.round((Array.isArray(p) ? p[w] : p) * 1000) / 10 });
  }
  return zeilen;
}

describe("Q1 · chapitre 4 — l'Ist n'est jamais saisi", () => {
  it("#51 · § 4 — la boucle ne doit jamais attendre qu'on la paramètre", async () => {
    await lade({ [LS]: "an", [FR]: "an" });
    const { ketteVoll, sollJeGliederVoll } = await import("../leitstand/kette.js");
    const { STARTWERTE } = await import("../stundenKette.js");
    const { fristWirkt, fristenSetzen } = await import("../leitstand/fristenWirken.js");
    // rien n'est entré : ni Soll serveur, ni historique, ni Frist
    const v = ketteVoll([await woche()], { bis: "2026-12-13" });
    expect(v.kette.glieder[0].gemessen).toBe(true);           // l'Ist se mesure depuis le plan seul
    expect(v.kette.glieder[0].wirksam).toBeGreaterThan(0);
    const s = sollJeGliederVoll([], {}, { gemessen: v.gemessen });
    for (const nr of [2, 3, 4, 5, 6, 7]) expect(s[nr]).toMatchObject({ wert: STARTWERTE[nr], quelle: "start", rang: 6 });   // un Soll existe pour chaque maillon
    fristenSetzen(null);
    expect(fristWirkt("vorwarnung", "abfahrt", 72, { einheit: "stunden" })).toBe(72);   // aucune Frist réglée : la valeur déduite vaut
  });

  it("#52 · § 4 — Ist calculé depuis plan, confirmation, Durchführung, LN, Ist-Zeit, documents, véhicules, logements", async () => {
    await lade({ [LS]: "an" });
    const { setDurchfuehrung } = await import("../../../lib/woche.js");
    const { namensSchluessel } = await import("../../../lib/format.js");
    const { wocheMessenVoll } = await import("../leitstand/kette.js");
    const { bedingungenMessen } = await import("../stundenKette.js");
    setDurchfuehrung({ [`KW50-erfunden_${namensSchluessel("Person A (erfunden)")}`]: { schichten: { "b0:t0:p0": { st: "durchgefuehrt" }, "b0:t1:p0": { st: "durchgefuehrt" } } } });
    try {
      const r0 = wocheMessenVoll(await woche(), { bis: "2026-12-13", projekte: [PROJEKT],
        istState: { "KW50-erfunden_0_0_0": { st: "ok" } }, lnState: { "KW50-erfunden|0|0": { st: "akzeptiert" } } });
      const g = r0.jeProjekt["Projekt Erfunden"].glieder;
      expect(g[1].quelle).toMatch(/LV-Hülle/);                    // contrat
      expect(g[2].quelle).toBe("Wochenplan");                     // plan
      expect(g[3].quelle).toBe("Bestätigungen");                  // confirmation
      expect(g[4]).toMatchObject({ quelle: "Durchführung" });     // Durchführung
      expect(g[4].stunden).toBeGreaterThan(0);
      expect(g[5].quelle).toBe("Leistungsnachweise");             // LN
      expect(g[6].quelle).toMatch(/Zeitbefund/);                  // Ist-Zeit (statut de Freigabe seul)
      expect(g[7].quelle).toMatch(/LV-Tracker/);                  // bilan
      // documents (Nachweis), véhicules (TÜV), logements : des faits de la file traduits en heures bloquées
      const ein = r0.einsaetze.map((x) => ({ ...x, sid: x.sid || "sid-0" }));
      const b = bedingungenMessen([{ regel: "nachweis_laeuft_ab", sid: "sid-0" }, { regel: "fahrzeug_tuev_laeuft_ab", sid: "sid-1" }, { regel: "unterkunft_fehlt", sid: "sid-0" }], ein);
      expect(b.find((x) => x.key === "person_regel")).toMatchObject({ faelle: 1, einheit: "h" });
      expect(b.find((x) => x.key === "fahrzeug")).toMatchObject({ faelle: 1, einheit: "h" });
      expect(b.find((x) => x.key === "unterkunft")).toMatchObject({ faelle: 1, einheit: "h" });
      for (const k of ["person_regel", "fahrzeug", "unterkunft"]) expect(b.find((x) => x.key === k).stunden).toBeGreaterThan(0);
    } finally { setDurchfuehrung({}); }
  });

  it("#53 · § 4 — estimation marquée « geschätzt », remplacée par la mesure dès qu'elle existe", async () => {
    await lade({ [LS]: "an" });
    const { stundenVoll } = await import("../leitstand/ziele.js");
    const { wocheMessenVoll } = await import("../leitstand/kette.js");
    const { ketteRechnen } = await import("../stundenKette.js");
    const ein = [{ e: { name: "P" }, sid: "s1", iso: "2026-12-14", stunden: 9.5, baustelle: "B", geplant: true }];
    expect(stundenVoll({ regel: "schicht_problem" }, ein)).toEqual({ h: 8, art: "geschaetzt" });            // sans mesure : estimé, marqué
    expect(stundenVoll({ regel: "schicht_problem", sid: "s1" }, ein)).toEqual({ h: 9.5, art: "plan" });      // le plan remplace l'estimation
    expect(stundenVoll({ regel: "schicht_problem", sid: "s1", stunden: 7 }, ein)).toEqual({ h: 7, art: "gemessen" });   // la mesure remplace tout
    const m = wocheMessenVoll(await woche(), { bis: "2026-12-13", projekte: [PROJEKT] });
    expect(ketteRechnen(m.jeProjekt["Projekt Erfunden"]).glieder[0].geschaetzt).toBe(true);   // la part LV de la semaine est dite « geschätzt »
    // MANQUE prouvé : une mesure EN RETARD (Durchführung non constatée, LN, Freigabe non lus) ne reçoit aucune estimation de
    // l'observateur ; le maillon est « nicht gemessen » (absent), jamais « geschätzt ».
    const k = ketteRechnen(wocheMessenVoll(await woche(), { bis: "2026-12-13" }).jeProjekt["Baustelle A"]);
    expect([3, 4, 5].map((i) => k.glieder[i].gemessen)).toEqual([false, false, false]);
    expect([3, 4, 5].map((i) => k.glieder[i].geschaetzt)).toEqual([false, false, false]);
  });

  it("#54 · § 4 — chaque Ist montre sa fraîcheur et sa source ; trop vieux = « veraltet »", async () => {
    await lade({});
    const { frische, frischeText } = await import("../stundenKette.js");
    const { regelkreisFrische, frischeWort } = await import("../conceptReste/frische.js");
    expect(frische("2026-12-13T07:30:00Z", new Date(JETZT)).stufe).toBe("frisch");
    expect(frische("2026-12-11T07:00:00Z", new Date(JETZT)).stufe).toBe("veraltet");
    expect(frischeText(frische("2026-12-13T07:30:00Z", new Date(JETZT)))).toBe("vor 30 Min.");
    const f = regelkreisFrische("einsatzleiter", { gelesen: true, aufgaben: [], stumm: [{ regel: "schicht_unbestaetigt" }] },
      { file: "2026-12-13T07:55:00Z", server: "2026-12-13T07:20:00Z", jetzt: JETZT });
    expect(f.stufe).toBe("veraltet");                  // la part la plus vieille (40 min > 30) fait foi
    expect(frischeWort(f.stufe, f.minuten)).toBe("veraltet · vor 40 Min.");
    const ziele = Object.values(f.ziele).filter((z) => z.stufe !== "keine");
    expect(ziele.some((z) => z.stufe === "stumm")).toBe(true);   // source muette : jamais un chiffre sûr
    for (const z of ziele) expect(z.quellen.length).toBeGreaterThan(0);   // chaque objectif nomme sa source
    expect(frischeWort("stumm", null)).toBe("Quelle antwortet nicht");
  });
});

describe("Q1 · chapitre 4 — d'où vient le Soll", () => {
  it("#55 · § 4 — six sources du Soll dans l'ordre", async () => {
    await lade({ [LS]: "an" });
    const { SOLL_QUELLEN, sollAbleiten } = await import("../stundenKette.js");
    const { sollJeGliederVoll } = await import("../leitstand/kette.js");
    expect(SOLL_QUELLEN.map((q) => q.key)).toEqual(["leitung", "vertrag", "fristen", "gesamt", "historie", "start"]);
    const alle = { leitung: { wert: 0.99 }, vertrag: { wert: 0.98 }, fristen: { wert: 0.97 }, gesamt: { wert: 0.96 }, historie: { wert: 0.95 }, start: { wert: 0.94 } };
    const keys = ["leitung", "vertrag", "fristen", "gesamt", "historie", "start"];
    keys.forEach((k, i) => {
      const k2 = Object.fromEntries(keys.slice(i).map((x) => [x, alle[x]]));
      expect(sollAbleiten(k2)).toMatchObject({ quelle: k, rang: i + 1 });
    });
    // MANQUE prouvé : la chaîne réelle ne reçoit jamais le rang 3 (« fristen ») — sollJeGliederVoll n'a pas d'entrée pour lui
    const s = sollJeGliederVoll([], {}, { fristen: { 3: 0.99 }, gemessen: new Set([1, 2, 3]) });
    expect(s[3].quelle).toBe("start");
  });

  it("#56 · § 4 — Rang 2 : le contrat (Soll LV, dates du chantier, Versandtermin)", async () => {
    await lade({ [LS]: "an" });
    const { projektSoll, wochenAnteil, wocheMessenVoll, sollJeGliederVoll } = await import("../leitstand/kette.js");
    expect(projektSoll(PROJEKT)).toEqual({ stunden: 100, quelle: "lv" });                       // Soll LV du projet
    expect(projektSoll({ sollStunden: { 150: "40", 100: 20 } })).toEqual({ stunden: 60, quelle: "projekt" });   // Soll par fonction… additionné
    expect(wochenAnteil(PROJEKT, "2026-12-07")).toBeCloseTo(0.5, 5);                             // dates du chantier
    const g1 = wocheMessenVoll(await woche(), { bis: "2026-12-13", projekte: [PROJEKT] }).jeProjekt["Projekt Erfunden"].glieder[1];
    expect(g1).toMatchObject({ stunden: 50, vertrag: true });                                    // maillon 1 = la part LV de la semaine
    // le rang 2 existe pour les maillons 2-7 si on le passe…
    expect(sollJeGliederVoll([], {}, { vertrag: { 5: 1 } })[5]).toMatchObject({ quelle: "vertrag", rang: 2 });
    // …MANQUE prouvé : sans `vertrag` (ce que font Leitstand.jsx, ProfilZieleVoll.jsx, ReglerVoll.jsx, modell.js), aucun
    // maillon 2-7 ne vient du contrat ; le Versandtermin du LN n'est lu nulle part comme Soll.
    const s = sollJeGliederVoll([], {});
    for (const nr of [2, 3, 4, 5, 6, 7]) expect(s[nr].quelle).not.toBe("vertrag");
  });

  it("#57 · § 4 — Rang 3 : les échéances connues (Nachweis, TÜV, Führerschein, Fristen, Monatsabschluss)", async () => {
    await lade({ [LS]: "an", [FR]: "an" });
    const { sollJeGliederVoll } = await import("../leitstand/kette.js");
    // MANQUE prouvé : même avec des Fristen réglées et des échéances connues, aucun Soll ne vient du rang 3
    const s = sollJeGliederVoll([], {}, { fristen: [{ art: "vorwarnung", element: "nachweis", portee: "firma", wert: 30, einheit: "tage" }] });
    for (const nr of [2, 3, 4, 5, 6, 7]) expect(s[nr].rang).not.toBe(3);
    expect(Object.values(s).every((x) => x.quelle === "start")).toBe(true);
  });

  it("#58 · § 4 — Rang 4 : le Soll général descendu au maillon", async () => {
    await lade({ [LS]: "an" });
    const { sollJeGliederVoll, profilSollAusGesamt } = await import("../leitstand/kette.js");
    const { GLIEDER, sollJeGlied } = await import("../stundenKette.js");
    const s = sollJeGliederVoll([{ ziel: "gesamt", wert: 0.95, einheit: "anteil" }], {});
    expect(s[5]).toMatchObject({ quelle: "gesamt", rang: 4, wert: 0.95 });
    expect(s[7]).toMatchObject({ quelle: "gesamt", wert: 0.95 });
    expect(sollJeGlied(200, s[5].wert)).toBe(190);                              // part → heures du maillon
    const kette = { luecke: 30, glieder: GLIEDER.map((g, i) => ({ ...g, gemessen: i < 5, wirksam: [100, 90, 80, 80, 70][i] ?? null, verlust: [0, 10, 10, 0, 10][i] ?? 0 })) };
    expect(profilSollAusGesamt(kette, s, []).lnb.soll_h).toBe(95);              // descendu au profil qui tient le maillon
    // PARTIEL prouvé : le Soll général est COPIÉ tel quel sur les maillons ≥ 5 et n'atteint pas les maillons 2-4 ; aucune
    // dérivation amont (« 97 % de Schichten confirmées deux jours avant » pour prouver 95 %).
    expect([2, 3, 4].map((nr) => s[nr].quelle)).toEqual(["start", "start", "start"]);
    expect(s[3].wert).toBe(0.97);   // Startwert, pas un calcul depuis le Soll général
  });

  it("#59 · § 4 — Rang 5 : médiane des quatre meilleures semaines sur douze", async () => {
    await lade({ [LS]: "an" });
    const { historienSoll } = await import("../stundenKette.js");
    const { anteileAusHistorie, sollJeGliederVoll } = await import("../leitstand/kette.js");
    // 14 semaines : les deux premières (0,99 et 0,99) sortent de la fenêtre de 12 ; meilleures des 12 : .96 .95 .93 .92
    const serie = [0.99, 0.99, 0.80, 0.82, 0.96, 0.85, 0.93, 0.84, 0.95, 0.81, 0.92, 0.83, 0.86, 0.87];
    expect(historienSoll(serie)).toBe(0.94);                 // (0,95 + 0,93) / 2
    expect(historienSoll(serie.slice(0, 3))).toBe(0.99); expect(historienSoll(serie.slice(0, 1))).toBeNull();   // 24.12.2026 : dès deux semaines ; une seule : rien (la source suivante prend la main)
    const a = anteileAusHistorie(historie(14, { 3: serie }));
    expect(a[3]).toHaveLength(14);
    const s = sollJeGliederVoll([], a, { gemessen: new Set([1, 2, 3]) });
    expect(s[3]).toMatchObject({ quelle: "historie", rang: 5, wert: 0.94 });   // branché sur la chaîne
  });

  it("#60 · § 4 — Rang 6 : la valeur de départ du concept", async () => {
    await lade({ [LS]: "an" });
    const { STARTWERTE } = await import("../stundenKette.js");
    const { anteileAusHistorie, sollJeGliederVoll } = await import("../leitstand/kette.js");
    expect(STARTWERTE).toEqual({ 2: 1, 3: 0.97, 4: 0.97, 5: 0.95, 6: 0.95, 7: 0.95 });
    const s = sollJeGliederVoll([], anteileAusHistorie(historie(1, { 3: 0.99 })));   // 1 semaine : pas assez d'historique (24.12.2026 : dès deux semaines, l'historique parle)
    expect(s[3]).toMatchObject({ quelle: "start", rang: 6, wert: 0.97 });
  });

  it("#61 · § 4 — chaque Soll affiche son origine, sa date et la valeur atteignable", async () => {
    await lade({ [LS]: "an" });
    const { LeitstandAnsicht } = await import("../leitstand/Leitstand.jsx");
    const daten = { weeks: [await woche()], lnState: {}, istState: {}, projekte: [],
      soll: { soll: [{ ziel: "glied:3", wert: 0.95, einheit: "anteil", art: "ersetzt", stand: "2026-12-01T09:00:00Z" }], darf_regeln: true },
      historie: { zeilen: historie(8, { 3: 0.98 }) }, fristen: [], quellen: {}, stand: JETZT };
    const html = r(h(LeitstandAnsicht, { daten, faelle: [], heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, offenStart: 3, porten: {} }));
    const block = (html.match(/<h4>Soll<\/h4>([\s\S]*?)<div class="zlv-reihe"/) || ["", ""])[1];
    expect(block.length).toBeGreaterThan(0);
    const soll = text(block);
    expect(soll).toContain("Von der Leitung festgelegt");     // origine
    expect(soll).toContain("erreichbar: 98 %");                // valeur atteignable
    // MANQUE prouvé : la date du Soll (stand = 01.12.2026) n'est affichée nulle part dans le détail
    expect(soll).not.toMatch(/01\.12\.|2026-12-01|1\. Dez/);
    const html2 = r(h(LeitstandAnsicht, { daten, faelle: [], heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, offenStart: 2, porten: {} }));
    expect(text(html2)).toContain("Startwert des Konzepts");   // un Soll déduit dit aussi son origine
  });

  it("#62 · § 4 — la Leitung confirme ou remplace un Soll déduit en un geste ; rien n'attend", async () => {
    await lade({ [LS]: "an" });
    const { LeitstandAnsicht } = await import("../leitstand/Leitstand.jsx");
    const daten = { weeks: [await woche()], lnState: {}, istState: {}, projekte: [], soll: { soll: [], darf_regeln: true }, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: JETZT };
    const html = r(h(LeitstandAnsicht, { daten, faelle: [], heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, offenStart: 2, porten: {} }));
    const ueb = (html.match(/<button[^>]*data-geste="soll-bestaetigen"[^>]*>[^<]*/) || [""])[0];
    expect(ueb).toContain("Übernehmen");
    expect(ueb).not.toContain("disabled");                     // un geste, sur un maillon mesuré
    expect(html).toMatch(/data-geste="soll-ersetzen"[^>]*>Ersetzen/);
    // le Soll déduit vaut déjà, sans confirmation (rien n'est bloqué)
    expect(text(html)).toContain("100 % der beauftragten Stunden");
    // une fois posé par la Leitung : retour au déduit en un geste
    const d2 = { ...daten, soll: { soll: [{ ziel: "glied:2", wert: 0.99, einheit: "anteil", art: "bestaetigt" }], darf_regeln: true } };
    const html2 = r(h(LeitstandAnsicht, { daten: d2, faelle: [], heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, offenStart: 2, porten: {} }));
    expect(html2).toMatch(/data-geste="soll-zuruecksetzen"[^>]*>Abgeleiteten Wert nehmen/);
    // sans droit : aucun bouton
    const html3 = r(h(LeitstandAnsicht, { daten, faelle: [], heute: "2026-12-10", jetzt: new Date(JETZT), darf: false, offenStart: 2, porten: {} }));
    expect(html3).not.toContain('data-geste="soll-');
  });

  it("#63 · § 4 — proposer de resserrer un Soll tenu 4 semaines ; signaler un Soll jamais atteint avec la cause principale", async () => {
    await lade({ [LS]: "an" });
    const { sollBewertung } = await import("../leitstand/kette.js");
    const b = sollBewertung([0.90, 0.91, 0.97, 0.98, 0.99, 0.99], 0.96);
    expect(b).toMatchObject({ gehalten: true, gehaltenWochen: 4, erreichbar: 0.985 });
    expect(b.vorschlag).toBe(0.98);                                                // vers l'atteignable, au plus +2 points
    expect(sollBewertung([0.97, 0.98, 0.95, 0.99], 0.96).gehalten).toBe(false);    // une semaine sous le Soll : pas « tenu »
    const nie = sollBewertung([0.8, 0.81, 0.82, 0.8, 0.79, 0.8, 0.83, 0.8], 0.95);
    expect(nie.nieErreicht).toBe(true);
    expect(sollBewertung([0.8, 0.8, 0.8], 0.95)).toMatchObject({ nieErreicht: true, wochen: 3 });   // 24.12.2026 (COORD 18:21) : dès deux semaines, avec le nombre
    expect(sollBewertung([0.8], 0.95).nieErreicht).toBe(false);                    // une seule semaine : trop court pour conclure
    expect(sollBewertung([0.97, 0.98], 0.96)).toMatchObject({ gehalten: true, gehaltenWochen: 2 });   // tenu deux semaines : dit « Zwei Wochen »
    const { LeitstandAnsicht } = await import("../leitstand/Leitstand.jsx");
    const daten = { weeks: [await woche()], lnState: {}, istState: {}, projekte: [],
      soll: { soll: [{ ziel: "glied:3", wert: 0.95, einheit: "anteil", art: "ersetzt" }, { ziel: "glied:5", wert: 0.95, einheit: "anteil", art: "ersetzt" }], darf_regeln: true },
      historie: { zeilen: historie(8, { 3: 0.98, 5: 0.8 }) }, fristen: [], quellen: {}, stand: JETZT };
    const t3 = text(r(h(LeitstandAnsicht, { daten, faelle: [], heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, offenStart: 3, porten: {} })));
    expect(t3).toContain("Vier Wochen gehalten — Vorschlag: enger stellen auf 97 %");
    expect(t3).toContain("Vorschlag übernehmen");
    const t5 = text(r(h(LeitstandAnsicht, { daten, faelle: [], heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, offenStart: 5, porten: {} })));
    expect(t5).toContain("In den letzten Wochen nie erreicht — Soll prüfen oder die Ursache beheben.");
    // PARTIEL prouvé : le signal ne nomme PAS la cause principale (sollBewertung ne rend aucune cause)
    expect(Object.keys(nie).sort()).toEqual(["erreichbar", "gehalten", "gehaltenWochen", "nieErreicht", "vorschlag", "wochen"]);
  });

  it("#64 · § 4 — un Soll déduit de l'historique vise le meilleur niveau prouvé, pas la moyenne", async () => {
    await lade({ [LS]: "an" });
    const { historienSoll } = await import("../stundenKette.js");
    const serie = [0.70, 0.95, 0.72, 0.94, 0.71, 0.93, 0.73, 0.96, 0.70, 0.72, 0.74, 0.71];
    const moyenne = serie.reduce((a, b) => a + b, 0) / serie.length;
    const s = historienSoll(serie);
    expect(s).toBe(0.945);
    expect(s).toBeGreaterThan(moyenne + 0.1);                           // ne récompense pas la moyenne
    expect(serie.filter((x) => x >= s).length).toBeGreaterThanOrEqual(2);   // atteignable : déjà tenu au moins deux fois
    expect(s).toBeLessThan(Math.max(...serie));                          // pas le pic isolé
  });
});

describe("Q1 · chapitre 4 — toutes les Fristen sont réglables", () => {
  it("#65 · § 4 — aucun délai n'est figé dans le code", async () => {
    await lade({ [FR]: "an" });
    const { fristenSetzen } = await import("../leitstand/fristenWirken.js");
    const { folgeAufgabeEntwurf } = await import("../../tagesbericht/ablauf.js");
    const { entscheidungRang } = await import("../../../lib/entscheidungen.js");
    const { schwelleFuer } = await import("../leitstand/ziele.js");
    const kette = { id: "kette-q1", kontext: { folge: { modell: { id: "aufnahme", name: "Aufnahme" }, schritte: [{ nr: 1, titel: "Ersatz bestätigen", frist_werktage: 2 }] } } };
    fristenSetzen([]);
    expect(folgeAufgabeEntwurf({ kette, nr: 1, empfaengerId: "k1", heute: "2026-12-14" }).deadline).toBe("2026-12-16");   // modèle : 2 jours ouvrés
    fristenSetzen([{ art: "schritt", element: "aufnahme#1", portee: "firma", wert: 5, einheit: "werktage" }]);
    expect(folgeAufgabeEntwurf({ kette, nr: 1, empfaengerId: "k1", heute: "2026-12-14" }).deadline).toBe("2026-12-21");   // réglée : 5 jours ouvrés
    const e = { beginn: "2026-12-17T06:00:00Z", impakt: "termin" };
    fristenSetzen([]);
    const vor = entscheidungRang(e, "2026-12-13T08:00:00Z");
    fristenSetzen([{ art: "vorwarnung", element: "abfahrt", portee: "firma", wert: 200, einheit: "stunden" }]);
    expect(entscheidungRang(e, "2026-12-13T08:00:00Z")).toBeGreaterThan(vor);                                             // fenêtre de la file réglée
    expect(schwelleFuer("lnb", "ln_3t", [{ art: "objektiv", element: "ln_3t", portee: "firma", wert: 5, einheit: "werktage" }])).toMatchObject({ wert: 5, quelle: "leitung" });
    // PARTIEL prouvé : l'avance d'alerte du TÜV reste figée à 30 jours (WARTUNG_WARNUNG.dringend), une Frist réglée n'y change rien
    const { FUHRPARK_HORIZONT_TAGE, fahrzeugTuevQuelle } = await import("../../../lib/vorschau/fuhrpark.js");
    fristenSetzen([{ art: "vorwarnung", element: "fahrzeug_tuev_laeuft_ab", portee: "firma", wert: 60, einheit: "tage" }]);
    expect(FUHRPARK_HORIZONT_TAGE).toBe(30);
    expect(fahrzeugTuevQuelle({ fahrzeuge: [{ id: "f1", kennzeichen: "XX-Q 1", tuevBis: "2027-01-27" }], jetzt: new Date(JETZT) })).toEqual([]);   // 45 jours : rien, malgré 60 réglés
  });

  it("#66 · § 4 — cinq sortes de Frist et leur lieu de réglage", async () => {
    await lade({ [FR]: "an", [LS]: "an" });
    const { FristenTab } = await import("../leitstand/ReglerVoll.jsx");
    const { FRISTEN_KATALOG } = await import("../leitstand/fristenWirken.js");
    const html = r(h(FristenTab, { daten: { darf_regeln: true, fristen: [] }, P: {}, melden: () => {}, neu: async () => {} }));
    const sorten = [...html.matchAll(/<ul class="zrg-chips" aria-label="Sorte">([\s\S]*?)<\/ul>/g)][0][1];
    expect(text(sorten).trim().split(" ").filter(Boolean)).toEqual(["Ziel", "Schritt", "Erinnerung", "Vorwarnung", "Veraltet", "nach"]);
    expect(html).toContain('data-anker="zwilling.regler.fristen"');
    expect(html).not.toMatch(/<select|type="date"/);
    // ce qui AGIT : objectif (ziele.js), étape (ablauf.js), avance « abfahrt » (file) ; PARTIEL prouvé : aucune Frist connue
    // ni lecteur pour « relance » (rythme des relances) et « veraltet » (seuil de retard d'un Ablauf)
    const arten = new Set(FRISTEN_KATALOG.map((f) => f.art));
    expect([...arten].sort()).toEqual(["objektiv", "schritt", "vorwarnung"]);
    expect(arten.has("relance")).toBe(false);
    expect(arten.has("veraltet")).toBe(false);
  });

  it("#67 · § 4 — trois portées ; la plus précise l'emporte", async () => {
    await lade({ [FR]: "an" });
    const { fristGefunden, fristWirkt, fristenSetzen } = await import("../leitstand/fristenWirken.js");
    const l = [
      { art: "vorwarnung", element: "abfahrt", portee: "firma", portee_ref: "", wert: 72, einheit: "stunden" },
      { art: "vorwarnung", element: "abfahrt", portee: "projekt", portee_ref: "P-1", wert: 48, einheit: "stunden" },
      { art: "vorwarnung", element: "abfahrt", portee: "profil", portee_ref: "einsatzleiter", wert: 24, einheit: "stunden" },
    ];
    expect(fristGefunden("vorwarnung", "abfahrt", { projekt: "P-1", profil: "einsatzleiter" }, l).wert).toBe(24);
    expect(fristGefunden("vorwarnung", "abfahrt", { projekt: "P-1", profil: "lohn" }, l).wert).toBe(48);
    expect(fristGefunden("vorwarnung", "abfahrt", {}, l).wert).toBe(72);
    fristenSetzen(l);
    expect(fristWirkt("vorwarnung", "abfahrt", 99, { einheit: "stunden", projekt: "P-1", profil: "einsatzleiter" })).toBe(24);
    // PARTIEL prouvé : les lecteurs de l'app n'envoient ni projet ni profil (ablauf.js l.361, entscheidungen.js l.1120) :
    // sans eux, seule la portée « firma » agit ; et ziele.js fristFuer saute la portée « projekt ».
    expect(fristWirkt("vorwarnung", "abfahrt", 99, { einheit: "stunden" })).toBe(72);
    const { fristFuer } = await import("../leitstand/ziele.js");
    expect(fristFuer([{ art: "objektiv", element: "ln_3t", portee: "projekt", portee_ref: "P-1", wert: 9, einheit: "werktage" }], "lnb", "ln_3t")).toBeNull();
  });

  it("#68 · § 4 — avant de valider, l'effet rejoué sur les 4 dernières semaines (alertes, chaîne de l'heure)", async () => {
    await lade({ [FR]: "an", [LS]: "an" });
    const { FristenTab } = await import("../leitstand/ReglerVoll.jsx");
    // le rejeu des Fristen d'étape existe côté serveur (zwilling_ablauf_rejeu, 28 jours) : banc regler-1213-pglite ③ ⑥.
    // PARTIEL prouvé : l'onglet « Fristen » (toutes sortes) enregistre sans rejeu ni effet sur la chaîne de l'heure.
    const html = r(h(FristenTab, { daten: { darf_regeln: true, fristen: [] }, P: {}, melden: () => {}, neu: async () => {}, start: { art: "objektiv", element: "ln_3t", einheit: "werktage" } }));
    expect(html).toContain('data-geste="frist-speichern"');
    expect(text(html)).not.toMatch(/zu spät|letzte 4 Wochen|Mit der Auswahl|Stunden der Kette/);
  });

  it("#69 · § 4 — chaque Frist garde son origine et l'historique de ses changements", async () => {
    await lade({ [FR]: "an", [LS]: "an" });
    const { FristenTab } = await import("../leitstand/ReglerVoll.jsx");
    // l'origine et le Verlauf sont écrits par le serveur (zwilling_frist.herkunft, zwilling_regler_verlauf) : banc
    // regler-1213-pglite ④ ; à l'écran, la valeur réglée se distingue du Standard, portée comprise.
    const html = r(h(FristenTab, { daten: { darf_regeln: true, fristen: [{ art: "objektiv", element: "ln_3t", portee: "profil", portee_ref: "lnb", wert: 4, einheit: "werktage", herkunft: "leitung" }] }, P: {}, melden: () => {}, neu: async () => {} }));
    const zeile = text((html.match(/<li[^>]*data-frist="objektiv:ln_3t"[\s\S]*?<\/li>/) || [""])[0]);
    expect(zeile).toContain("eingestellt · Profil");
    expect(zeile).toContain("4 Werktage");
    expect(zeile).toContain("Standard 3 Werktage");
    const andere = text((html.match(/<li[^>]*data-frist="objektiv:nk_5t"[\s\S]*?<\/li>/) || [""])[0]);
    expect(andere).toContain("Standard — noch nichts eingestellt");
  });

  it("#70 · § 4 — une échéance de document ne se règle pas ; c'est l'avance de l'alerte qui se règle", async () => {
    await lade({ [FR]: "an" });
    const { FRISTEN_KATALOG, fristenSetzen } = await import("../leitstand/fristenWirken.js");
    // aucune sorte ne règle la validité d'un document : les 5 sortes sont objectif, étape, relance, avance, seuil
    const { FristenTab } = await import("../leitstand/ReglerVoll.jsx");
    const html = r(h(FristenTab, { daten: { darf_regeln: true, fristen: [] }, P: {}, melden: () => {}, neu: async () => {} }));
    expect(text(html)).not.toMatch(/Gültigkeit|TÜV-Datum|Ablaufdatum/);
    // PARTIEL prouvé : l'avance d'alerte d'un document se pose au serveur (regler-1213-pglite ④, « vorwarnung/nachweis »),
    // mais aucune Frist connue ne la porte et aucun producteur ne la lit (TÜV : 30 jours codés)
    expect(FRISTEN_KATALOG.filter((f) => f.art === "vorwarnung").map((f) => f.element)).toEqual(["abfahrt"]);
    const { fahrzeugTuevQuelle } = await import("../../../lib/vorschau/fuhrpark.js");
    const fz = [{ id: "f1", kennzeichen: "XX-Q 1", tuevBis: "2027-01-27" }];
    fristenSetzen([{ art: "vorwarnung", element: "nachweis", portee: "firma", wert: 60, einheit: "tage" }, { art: "vorwarnung", element: "tuev", portee: "firma", wert: 60, einheit: "tage" }]);
    expect(fahrzeugTuevQuelle({ fahrzeuge: fz, jetzt: new Date(JETZT) })).toEqual([]);
    expect(fahrzeugTuevQuelle({ fahrzeuge: [{ ...fz[0], tuevBis: "2027-01-05" }], jetzt: new Date(JETZT) })).toEqual([expect.objectContaining({ stand: "dringend" })]);   // 23 jours : la règle codée
  });
});
