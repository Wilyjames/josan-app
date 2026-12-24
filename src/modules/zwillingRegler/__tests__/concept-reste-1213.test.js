// ============================================================
//  Z1 · C16 + C-reste (13.12.2026) — BANC DES FONCTIONS PURES DU RESTE DU CONCEPT (clé zwilling:concept_reste_1213).
//   ① le plan : heures, fin de Schicht (instant de Berlin), constat et LN avec leurs heures
//   ② tri par effet : heures MESURÉES sur le plan (Schicht, personne à partir du jour, chantier + jour), inconnues après
//   ③ « Warum? » vivant : daté, vieilli par rapport à maintenant, premier événement, aucun fait protégé
//   ④ fil de l'objet : personne, Schicht, projet ; vitesse Schicht ; ni paie ni santé ; écran de paie : aucun fil
//   ⑤ temps mort mesuré : médiane, 90 %, cas en attente, observateur ; source non lue = « nicht gemessen »
//   ⑥ fraîcheur de « Mein Regelkreis » : frisch / veraltet / stumm / keine
//   ⑦ drill-down : maillon → projet → profil → action, en heures
//   ⑧ matrice du Regler : objectifs par profil, source, temps mort de la boucle
//   ⑨ feux, tendance, prévision (C-reste ch. 2) ; « Alles erledigt » du Netz seulement si vrai (C-reste M4.1)
//  Données INVENTÉES (fixtures/conceptReste.js).
// ============================================================
import { describe, it, expect } from "vitest";
import { planSchichten, schichtEnde } from "../conceptReste/plan.js";
import { stundenFuerFakt, mitStunden, nachEffektSortieren, summeImSpiel } from "../conceptReste/effekt.js";
import { warumLebendig, alterText } from "../conceptReste/warum.js";
import { objektFaden, fadenObjekte } from "../conceptReste/faden.js";
import { totzeitMessen, quantil, dauerText } from "../conceptReste/totzeit.js";
import { regelkreisFrische, frischeWort, quelleVon } from "../conceptReste/frische.js";
import { drillGlied, verlorenAm } from "../conceptReste/drill.js";
import { reglerZielZeile } from "../conceptReste/reglerZiele.js";
import { feu, ketteAmpel, lueckenTrend } from "../conceptReste/ampel.js";
import { netzAllesErledigtWahr } from "../conceptReste/wahrheit.js";
import { bandMitStunden } from "../conceptReste/bandReste.js";
import { WEEKS, LN_STATE, DURCH_STATE, FAELLE, FAKTEN, JETZT, HEUTE } from "./fixtures/conceptReste.js";

const S = planSchichten(WEEKS, { lnState: LN_STATE, durchState: DURCH_STATE });
const J = new Date(JETZT);
const fall = (id) => FAELLE.find((f) => f.id === id);

describe("① le plan", () => {
  it("chaque Schicht, passée et à venir, avec heures, fin, constat, LN", () => {
    expect(S).toHaveLength(12 + 9);
    const a0 = S.find((s) => s.id === "KW50-erf_0_0_0");
    expect(a0).toMatchObject({ iso: "2026-12-07", stunden: 7.5, ende: "2026-12-07T13:00:00.000Z", durchTs: "2026-12-07T16:00:00Z", bestaetigt: true });
    expect(a0.ln).toEqual({ st: "unterschrieben", ts: "2026-12-08T09:00:00Z", pruefTs: null });
    expect(S.find((s) => s.id === "KW50-erf_0_0_1").durchTs).toBeNull();   // Person B : rien constaté
  });
  it("fin de Schicht en heure de Berlin, nuit au lendemain, illisible = null", () => {
    expect(schichtEnde("2026-07-01", "06:00", "14:00")).toBe("2026-07-01T12:00:00.000Z");   // heure d'été
    expect(schichtEnde("2026-12-01", "22:00", "06:00")).toBe("2026-12-02T05:00:00.000Z");
    expect(schichtEnde("2026-12-01", "", "")).toBeNull();
  });
  it("sources non lues : ni constat ni LN inventés", () => {
    const x = planSchichten(WEEKS, {});
    expect(x.every((s) => s.durchTs === null && s.ln === null)).toBe(true);
  });
});

describe("② tri par effet", () => {
  it("heures mesurées sur le plan", () => {
    expect(stundenFuerFakt(fall("f-einw"), S, { heute: HEUTE })).toEqual({ h: 7.5, quelle: "plan", schichten: 1 });
    expect(stundenFuerFakt(fall("f-nachw"), S, { heute: HEUTE })).toEqual({ h: 22.5, quelle: "plan", schichten: 3 });   // heures FUTURES de la personne
    expect(stundenFuerFakt(fall("f-ln"), S, { heute: HEUTE })).toEqual({ h: 15, quelle: "plan", schichten: 2 });
    expect(stundenFuerFakt(fall("f-ohne"), S)).toBeNull();
    expect(stundenFuerFakt({ stunden: 4 }, S)).toEqual({ h: 4, quelle: "fakt", schichten: null });
  });
  it("la liste se range par heures en jeu, inconnues en dernier, ordre d'avant gardé à égalité", () => {
    const sortiert = nachEffektSortieren(mitStunden(FAELLE, S, { heute: HEUTE }));
    expect(sortiert.map((f) => f.id)).toEqual(["f-nachw", "f-ln", "f-einw", "f-ohne"]);
    expect(summeImSpiel(mitStunden(FAELLE, S, { heute: HEUTE }))).toBe(45);
    const gleich = nachEffektSortieren([{ id: 1 }, { id: 2 }, { id: 3 }], () => null);
    expect(gleich.map((x) => x.id)).toEqual([1, 2, 3]);
  });
  it("la bande : triée, somme et meilleure action suivent ; écran de paie et plan absent : inchangée", () => {
    const s = { schutz: null, faelle: FAELLE, stunden: null, beste: FAELLE[0] };
    const b = bandMitStunden(s, { schichten: S }, { heute: HEUTE });
    expect(b.faelle[0].id).toBe("f-nachw");
    expect(b.stunden).toBe(45);
    expect(b.beste.id).toBe("f-nachw");
    expect(bandMitStunden(s, null)).toEqual({ ...s, stundenStand: "wird gelesen" });
    expect(bandMitStunden(s, { schichten: null }).stundenStand).toBe("nicht gelesen");
    const lohn = { ...s, schutz: "lohn" };
    expect(bandMitStunden(lohn, { schichten: S })).toBe(lohn);
  });
});

describe("③ « Warum? » vivant", () => {
  it("la chaîne réelle, datée, avec le premier événement", () => {
    const k = warumLebendig(fall("f-einw"), { schichten: S, fakten: FAKTEN.fakten, jetzt: J, heute: HEUTE });
    expect(k[0]).toMatchObject({ art: "fakt", text: "Einweisung fehlt", zeit: "2026-12-10T16:00:00Z", alter: "vor 3 Tagen" });
    const erstes = k.find((x) => x.erstes);
    expect(erstes).toMatchObject({ art: "ereignis", text: "Plan geändert", zeit: "2026-12-10T15:00:00Z" });
    expect(k.find((x) => x.art === "betroffen")).toMatchObject({ zahl: 1, stunden: 7.5, tag: "15.12." });
    expect(k.find((x) => x.art === "frist")).toBeUndefined();
    expect(k[k.length - 1].art).toBe("katalog");   // la règle écrite, en dernier
  });
  it("vivant : la même alerte vieillit avec maintenant", () => {
    const a = warumLebendig(fall("f-einw"), { schichten: S, fakten: FAKTEN.fakten, jetzt: new Date("2026-12-10T17:00:00Z") });
    const b = warumLebendig(fall("f-einw"), { schichten: S, fakten: FAKTEN.fakten, jetzt: new Date("2026-12-12T17:00:00Z") });
    expect(a[0].alter).toBe("vor 1 Std.");
    expect(b[0].alter).toBe("vor 2 Tagen");
  });
  it("échéance, Schicht vécue ; jamais un fait protégé ; écran de paie réduit", () => {
    const k = warumLebendig(fall("f-nachw"), { schichten: S, fakten: FAKTEN.fakten, jetzt: J, heute: HEUTE });
    expect(k.find((x) => x.art === "frist")).toMatchObject({ text: "Frist läuft", tag: "14.12." });
    expect(JSON.stringify(k)).not.toContain("GEHEIM");
    const ln = warumLebendig(fall("f-ln"), { schichten: S, fakten: [], jetzt: J });
    expect(ln.some((x) => x.text === "Durchführung festgestellt" || x.text === "Leistungsnachweis eingegangen" || x.text.startsWith("Schicht beendet"))).toBe(true);
    const lohn = warumLebendig(fall("f-ln"), { schichten: S, fakten: FAKTEN.fakten, jetzt: J, schutz: "lohn" });
    expect(lohn.some((x) => x.art === "betroffen" || x.art === "schicht" || x.art === "ln")).toBe(false);
    const ohne = warumLebendig({ id: "z", regel: "x", text: "Ohne Zeit" }, { jetzt: J });
    expect(ohne[ohne.length - 1].art).toBe("unbekannt");
  });
  it("âge en allemand simple", () => {
    expect(alterText("2026-12-13T07:59:30Z", J)).toBe("gerade eben");
    expect(alterText("2026-12-13T07:30:00Z", J)).toBe("vor 30 Min.");
    expect(alterText("2026-12-15T08:00:00Z", J)).toBe("in 2 Tagen");
  });
});

describe("④ fil de l'objet", () => {
  it("personne : ses Schichten de tous les modules, ses faits, sans santé", () => {
    const f = objektFaden({ art: "person", name: "Person A (erfunden)" }, { schichten: S, faelle: FAELLE, fakten: FAKTEN.fakten, heute: HEUTE, jetzt: J });
    expect(f.summe).toMatchObject({ schichten: 8, stunden: 60, offen: 1, offenStunden: 22.5 });
    const arten = new Set(f.eintraege.map((e) => e.art));
    for (const a of ["schicht", "durchfuehrung", "ln", "fakt"]) expect(arten.has(a)).toBe(true);
    expect(f.eintraege.filter((e) => e.zukunft).length).toBe(3);
    expect(JSON.stringify(f)).not.toContain("GEHEIM");
    const zeiten = f.eintraege.map((e) => Date.parse(e.zeit));
    expect(zeiten).toEqual([...zeiten].sort((a, b) => b - a));   // chronologique, récent d'abord
  });
  it("Schicht : vitesse Schicht (besetzt, bestätigt, Bedingungen) et événement du serveur", () => {
    const f = objektFaden({ art: "schicht", sid: "KW51-erf-b1-d1" }, { schichten: S, faelle: FAELLE, fakten: FAKTEN.fakten, heute: HEUTE, jetzt: J });
    expect(f.schicht).toEqual({ besetzt: true, bestaetigt: true, bedingungenGruen: false, offen: 1 });
    expect(f.eintraege.some((e) => e.art === "ereignis" && e.text === "Plan geändert")).toBe(true);
  });
  it("projet : tout le chantier ; sources non lues dites", () => {
    const f = objektFaden({ art: "projekt", name: "Baustelle Nord (erfunden)" }, { schichten: S, faelle: FAELLE, heute: HEUTE, jetzt: J });
    expect(f.summe.schichten).toBe(16);
    expect(f.gelesen).toEqual({ plan: true, file: true, server: false });
    expect(objektFaden({ art: "person", name: "" }, {})).toBeNull();
  });
  it("les objets d'un fait : Schicht, personne, projet ; écran de paie et fait protégé : aucun", () => {
    expect(fadenObjekte(fall("f-einw")).map((o) => o.art)).toEqual(["schicht", "projekt"]);
    expect(fadenObjekte(fall("f-nachw")).map((o) => o.art)).toEqual(["person"]);
    expect(fadenObjekte(fall("f-einw"), { schutz: "lohn" })).toEqual([]);
    expect(fadenObjekte({ regel: "abwesenheit_offen", person: "X" })).toEqual([]);
  });
});

describe("⑤ temps mort", () => {
  const tz = totzeitMessen(S, { jetzt: J });
  const t = (k) => tz.find((x) => x.key === k);
  it("Schicht → Durchführung : médiane, 90 %, en attente, observateur", () => {
    expect(t("durchfuehrung")).toMatchObject({ gemessen: true, n: 2, medianH: 11, p90H: 17.4, wartend: 10, aeltesteWartendH: 139, beobachter: true });
  });
  it("Schicht → LN (un LN par case) et LN → geprüft", () => {
    expect(t("ln")).toMatchObject({ gemessen: true, n: 3, medianH: 43, wartend: 4, aeltesteWartendH: 115 });
    expect(t("ruecklauf")).toMatchObject({ gemessen: true, n: 2, medianH: 24, wartend: 1 });
  });
  it("source non lue : « nicht gemessen », jamais 0", () => {
    const x = totzeitMessen(S, { jetzt: J, gelesen: { durch: false, ln: false } });
    expect(x.every((b) => b.gemessen === false && b.medianH === null && b.wartend === null)).toBe(true);
  });
  it("quantiles et texte", () => {
    expect(quantil([1, 2, 3, 4], 0.5)).toBe(2.5);
    expect(quantil([], 0.5)).toBeNull();
    expect(dauerText(26)).toBe("26 Std.");
    expect(dauerText(84)).toBe("3,5 Tage");
    expect(dauerText(null)).toBe("—");
  });
});

describe("⑥ fraîcheur de « Mein Regelkreis »", () => {
  const kompass = { gelesen: true, aufgaben: [], stumm: [{ regel: "schicht_unbestaetigt" }] };
  it("la part la plus vieille fait foi ; source muette ; objectif sans règle", () => {
    const f = regelkreisFrische("einsatzleiter", kompass, { file: "2026-12-13T07:55:00Z", server: "2026-12-13T07:20:00Z", jetzt: J });
    expect(f).toMatchObject({ stufe: "veraltet", minuten: 40 });
    expect(f.ziele.plan_bestaetigt.stufe).toBe("stumm");
    expect(f.ziele.unbesetzt).toMatchObject({ stufe: "veraltet", minuten: 40 });
    expect(f.ziele.unbesetzt.quellen).toContain("Einsatzsteuerung");
    const l = regelkreisFrische("lohn", { gelesen: true, aufgaben: [], stumm: [] }, { file: "2026-12-13T07:58:00Z", jetzt: J });
    expect(l.stufe).toBe("frisch");
    expect(l.ziele.au_3t.stufe).toBe("keine");
    expect(regelkreisFrische("einsatzleiter", { gelesen: false }, { jetzt: J }).stufe).toBe("stumm");
  });
  it("mots", () => {
    expect(frischeWort("veraltet", 40)).toBe("veraltet · vor 40 Min.");
    expect(frischeWort("frisch", 1)).toBe("gerade eben");
    expect(frischeWort("stumm", null)).toBe("Quelle antwortet nicht");
    expect(quelleVon("ln_fehlt")).toBe("Leistungsnachweise");
  });
});

describe("⑦ drill-down", () => {
  it("maillon 4, projet Nord : Schichten perdues, profils, actions, en heures", () => {
    const d = drillGlied(4, "Baustelle Nord (erfunden)", { schichten: S, faelle: FAELLE, heute: HEUTE });
    expect(d.schichten).toHaveLength(8);
    expect(d.verlustPlan).toBe(60);
    expect(d.profile.map((p) => p.profil)).toEqual(["einsatzleiter", "lnb"]);
    expect(d.profile[0].aktionen[0]).toMatchObject({ art: "glied", view: "durchfuehrung", stunden: 60 });
    expect(d.profile[1].aktionen[0]).toMatchObject({ art: "fakt", view: "ln", stunden: 15 });
  });
  it("maillon 5 sans LN lu : rien n'est perdu ; projet inconnu : null", () => {
    expect(verlorenAm(5, S[0], { lnGelesen: false })).toBe(false);
    expect(drillGlied(9, "x", {})).toBeNull();
    expect(drillGlied(4, "", {})).toBeNull();
  });
});

describe("⑧ matrice du Regler", () => {
  it("objectifs par profil, mesurables ou non, avec source et temps mort", () => {
    const tz = totzeitMessen(S, { jetzt: J });
    const l = reglerZielZeile("lnb", { totzeit: tz });
    expect(l.ziele).toHaveLength(3);
    expect(l.ziele.every((z) => z.herkunft === "Startwert Kap. 11" && z.messbar)).toBe(true);
    expect(l.totzeit.map((t) => t.key)).toEqual(["ln", "ruecklauf"]);
    const lohn = reglerZielZeile("lohn");
    expect(lohn.ziele.find((z) => z.id === "au_3t").messbar).toBe(false);
    expect(reglerZielZeile("inconnu")).toBeNull();
  });
});

describe("⑨ feux, tendance, prévision ; « Alles erledigt » du Netz", () => {
  it("feu vert / orange / rouge contre le Soll", () => {
    expect(feu(0.97, 0.97)).toBe("gruen");
    expect(feu(0.93, 0.97)).toBe("orange");
    expect(feu(0.8, 0.97)).toBe("rot");
    expect(feu(null, 0.97)).toBeNull();
    const k = { glieder: [{ nr: 1, gemessen: true, wirksam: 100 }, { nr: 2, gemessen: true, wirksam: 100 }, { nr: 3, gemessen: true, wirksam: 94 }, { nr: 4, gemessen: false, wirksam: null }] };
    const a = ketteAmpel(k, { 2: { wert: 1 }, 3: { wert: 0.97 }, 4: { wert: 0.97 } });
    expect(a[2].feu).toBe("gruen"); expect(a[3].feu).toBe("orange"); expect(a[4].feu).toBeNull();
  });
  it("tendance et prévision seulement avec deux semaines mesurées", () => {
    const eins = lueckenTrend([WEEKS[0]], { lnState: LN_STATE, bis: HEUTE });
    expect(eins.tendenz).toBeNull();
    const zwei = lueckenTrend(WEEKS, { lnState: LN_STATE, bis: "2026-12-31" });
    expect(zwei.werte).toHaveLength(2);
    expect(["steigt", "faellt", "gleich"]).toContain(zwei.tendenz);
    expect(zwei.prognose).toBeGreaterThanOrEqual(0);
    expect(zwei.prognose).toBeLessThanOrEqual(1);
  });
  it("« Alles erledigt » seulement si rien n'attend, aucun problème, aucune erreur", () => {
    expect(netzAllesErledigtWahr({ zahlen: { warten: 0, probleme: 0 } })).toBe(true);
    expect(netzAllesErledigtWahr({ zahlen: { warten: 0, probleme: 2 } })).toBe(false);
    expect(netzAllesErledigtWahr({ zahlen: { warten: 0, probleme: 0 }, fehler: ["laufend"] })).toBe(false);
    expect(netzAllesErledigtWahr(null)).toBe(false);
  });
});
