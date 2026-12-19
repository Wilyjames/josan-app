// ============================================================
//  V2 · C2-MODES (compte 2, lot 21, 19.12) — concept 10.3 « Digitaler Zwilling et ses quatre modes ».
//  Banc en LECTURE SEULE : il prouve les quatre modes à partir des écrans et moteurs EXISTANTS, sans rien ajouter ni
//  modifier (aucune clé, aucune migration, aucun écran ; `ansicht/krise` seulement lu).
//   ① Entreprise : services des prochaines heures (Lage complète), points uniques de rupture (resilienz/ruptur),
//     options qui expirent bientôt (resilienz/letzterMoment), changé depuis la dernière lecture (modell/auftrag).
//   ② Carte et dépendances : lieux sans GPS, lieu manquant → « Fahrten nicht berechenbar » ; graphe ouvert sur UN objet,
//     dépendances proches puis prochaine conséquence (propagation/dossier `ausbreiten`), lisible en liste ; filtre
//     par période et par service APRÈS le calcul.
//   ③ Scénarios : une seule entrée « Szenarien » (Zwilling-Steuerung) réunit Krise et exercices ; le mode exercice
//     garde le bandeau permanent « Simulation · keine Änderungen am Einsatzplan ».
//   ④ Organisation : Berichte, Kalender, Aufträge, Vertretung, Ziele, Offene Berichte, Lernen restent des onglets du
//     Digitaler Zwilling ; le point d'entrée actuel (vue tagesberichte_team) est conservé.
//  Données INVENTÉES (A, B, V-1…, H1) ; aucun nom réel, aucune paie lue.
// ============================================================
import fsRoh from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { einsatzListe, entscheidung, SIMULATION_BAND } from "../ansicht/lage/modell.js";
import { kopieVerdikte, KOPIE_JETZT } from "../ansicht/lage/kopie.js";
import { bruchstellen } from "../resilienz/ruptur.js";
import { optionenNachDringlichkeit } from "../resilienz/letzterMoment.js";
import { ortLesen, bedarfVersion, bedarfGeaendert } from "../modell/auftrag.js";
import { ausbreiten } from "../propagation/dossier.js";
import { schichtSegment, berlinMinuten } from "../kern/index.js";
import { V2Krise } from "../ansicht/V2Krise.jsx";
import { V2_ECRAN_KRISE } from "../ansicht/schalter.js";
import { MODUL_KARTE } from "../../zwillingRegler/etape5/modulKarte.js";
// I158i (C2-BANCS-C2-SANS-PAIE) : le parcours ne voit JAMAIS un fichier de paie, donc ne le lit pas. PAIE_REGEL = copie exacte de
// scripts/paie-garde.mjs:15 (reprise/c-paie-scripts-1219 @ 6389f71fe3), insensible à la casse ; même filtre que gardeFs (l.29).
const PAIE_REGEL = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;
const istPaie = (p) => PAIE_REGEL.test(String(p).split("\\").join("/"));
const fs = { ...fsRoh, readdirSync: (d, o) => fsRoh.readdirSync(d, o).filter((e) => !istPaie(`${d}/${typeof e === "string" ? e : e.name}`)) };

const WURZEL = path.resolve(__dirname, "../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => schalterLeserSetzen(null));

// ------------------------------------------------------------
describe("concept 10.3 ① Entreprise — par projet et par engagement", () => {
  const v = kopieVerdikte();
  it("services à tenir dans les prochaines heures : un engagement par ligne, groupé, avec le temps restant avant la Schicht", () => {
    const l = einsatzListe(v, { modus: "prognose", jetzt: KOPIE_JETZT });
    const ids = l.gruppen.flatMap((g) => g.eintraege.map((x) => x.id));
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);   // une ligne par engagement
    expect(l.gruppen.map((g) => g.key)).toEqual(["blockiert", "fragil", "bereit"]);
    const e = entscheidung(v.find((x) => x.id === ids[0]), { jetzt: KOPIE_JETZT });
    expect(e.frist).toMatch(/^noch .+ bis Schichtbeginn$|^Schicht läuft$/);
    expect(e.ort).not.toBe("");
    expect(entscheidung(v[0], {}).frist).toBe("nicht gelesen");   // sans heure : jamais un délai inventé
  });

  it("points uniques de rupture : la ressource sans repli INDÉPENDANT est marquée « einzelpunkt »", () => {
    const OFFEN = [{ von: 0, bis: 9e12 }];
    const fz = (id, e = {}) => ({ typ: "fahrzeug", id, verfuegbar: OFFEN, eigenschaften: { kennzeichen: id, status: "verfuegbar", sitze: 2, ...e } });
    const bedarf = { engagementId: "A", baustelle: "A", segment: schichtSegment("2026-12-14", "22:00", "06:00"), personen: 2, fahrer: [{ personId: "R-A", fuehrerschein: "gueltig" }] };
    const allein = bruchstellen({ fahrzeug: { quellen: { fuehrerscheine: "gelesen" }, bedarfe: [bedarf], fahrzeuge: [fz("V-1")] } });
    expect(allein.rangliste[0]).toMatchObject({ ref: "V-1", einzelpunkt: true });
    const zwei = bruchstellen({ fahrzeug: { quellen: { fuehrerscheine: "gelesen" }, bedarfe: [bedarf], fahrzeuge: [fz("V-1"), fz("V-2")] } });
    expect(zwei.rangliste.filter((x) => x.einzelpunkt)).toEqual([]);
    expect(allein.vollstaendig).toBe(false);   // logements et bureau non lus : dit, jamais supposé
  });

  it("options qui expirent bientôt : la plus urgente d'abord, les expirées à la fin et dites « abgelaufen »", () => {
    const tag = "2026-12-15";
    const jetzt = berlinMinuten(tag, "12:00");
    const opt = (id, bis) => ({ id, beginn: berlinMinuten(tag, "22:00"), fristen: [{ name: `Frist ${id}`, bis: berlinMinuten(tag, bis) }] });
    const s = optionenNachDringlichkeit([opt("spaet", "18:00"), opt("vorbei", "10:00"), opt("bald", "13:00")], jetzt);
    expect(s.map((o) => o.id)).toEqual(["bald", "spaet", "vorbei"]);
    expect(s[0].lm.text.join(" ")).toMatch(/Noch 1 Std\. Zeit/);
    expect(s[2].lm.text.join(" ")).toMatch(/abgelaufen/);
    expect(s.map((o) => o.lm.text.join(" ")).join(" ")).not.toMatch(/\d h\b/);   // « Std. », jamais « h »
  });

  it("événements changés depuis la dernière lecture : gleich / geaendert / unbekannt (jamais deviné)", () => {
    const b = { engagementId: "A", baustelle: "A", segment: schichtSegment("2026-12-15", "06:00", "14:00"), posten: [{ funktion: "SiPo", anzahl: 1 }] };
    const gelesen = bedarfVersion(b);
    expect(bedarfGeaendert(gelesen, b).zustand).toBe("gleich");
    expect(bedarfGeaendert(gelesen, { ...b, posten: [{ funktion: "SiPo", anzahl: 2 }] }).zustand).toBe("geaendert");
    expect(bedarfGeaendert(null, b).zustand).toBe("unbekannt");
  });
});

// ------------------------------------------------------------
describe("concept 10.3 ② Carte et dépendances — aucun GPS, graphe ouvert sur un objet, liste accessible", () => {
  it("lieu connu : lu tel quel ; lieu manquant : « Ort nicht bekannt – Fahrten nicht berechenbar »", () => {
    expect(ortLesen({ ort: "Musterstadt" })).toEqual({ bekannt: true, text: "Musterstadt" });
    expect(ortLesen({})).toEqual({ bekannt: false, text: "Ort nicht bekannt – Fahrten nicht berechenbar" });
    expect(ortLesen(null).bekannt).toBe(false);
  });

  it("aucun suivi GPS dans les moteurs et écrans V2 (lecture des sources)", () => {
    const V2 = path.join(WURZEL, "src/modules/v2");
    const alle = (d) => fs.readdirSync(d).flatMap((n) => {
      const p = path.join(d, n);
      if (fs.statSync(p).isDirectory()) return n === "__tests__" ? [] : alle(p);
      return /\.m?jsx?$/.test(n) ? [p] : [];
    });
    const treffer = alle(V2).filter((f) => /navigator\.geolocation|watchPosition|getCurrentPosition/.test(fs.readFileSync(f, "utf8")));
    expect(treffer).toEqual([]);
  });

  it("graphe : s'ouvre sur UN objet, dépendances proches (profondeur 1), puis la prochaine conséquence (profondeur 2)", () => {
    const z = [
      { ressourceId: "V-1", engagementId: "A" }, { ressourceId: "R-A", engagementId: "A" },
      { ressourceId: "R-A", engagementId: "B" }, { ressourceId: "H1", engagementId: "C" },
    ];
    const nah = ausbreiten(["ressource:V-1"], z, { tiefe: 1 });
    expect([...nah.objekte].sort()).toEqual(["engagement:A", "ressource:V-1"]);
    const weiter = ausbreiten(["ressource:V-1"], z, { tiefe: 2 });
    expect([...weiter.objekte].sort()).toEqual(["engagement:A", "ressource:R-A", "ressource:V-1"]);
    const drei = ausbreiten(["ressource:V-1"], z, { tiefe: 3 });
    expect(drei.objekte.has("engagement:B")).toBe(true);   // l'utilisateur développe : la conséquence suivante
    expect(drei.objekte.has("ressource:H1")).toBe(false);  // rien d'étranger au chemin
    // liste accessible : chaque chemin est une suite lisible de nœuds, sans dessin
    expect(drei.pfade.map((p) => p.join(" → "))).toEqual([
      "ressource:V-1 → engagement:A",
      "ressource:V-1 → engagement:A → ressource:R-A",
      "ressource:V-1 → engagement:A → ressource:R-A → engagement:B",
    ]);
  });

  it("filtre par période (Festgestellt / Prognose) et par service (Umfang) APRÈS le calcul : rien n'est libéré", () => {
    const v = kopieVerdikte();
    const alle = einsatzListe(v, { modus: "simulation", jetzt: KOPIE_JETZT });
    const zaehl = (l) => l.gruppen.reduce((s, g) => s + g.eintraege.length, 0);
    const ort = String(v[0].baustelle);
    const gefiltert = einsatzListe(v, { modus: "simulation", jetzt: KOPIE_JETZT, baustelle: ort });
    expect(zaehl(gefiltert)).toBeLessThanOrEqual(zaehl(alle));
    for (const g of gefiltert.gruppen) for (const e of g.eintraege) {
      const original = v.find((x) => x.id === e.id);
      expect(String(original.baustelle)).toBe(ort);
      expect(original.zustand).toBe(g.zustand);   // le verdict ne change pas avec le filtre
    }
  });
});

// ------------------------------------------------------------
describe("concept 10.3 ③ Scénarios — une seule entrée, bandeau Simulation permanent", () => {
  const regler = lies("src/modules/zwillingRegler/etape7/ReglerSeite.jsx");
  it("l'onglet « Szenarien » réunit la Krise (perturbations combinées) et les exercices existants", () => {
    expect(regler).toMatch(/\["szenarien", "Szenarien"\]/);
    expect(regler).toMatch(/tab === "szenarien" \? <V2Krise \/> : null\}\{ok && tab === "szenarien" \? <Wahl p=\{SzenarienPremium\}/);
  });
  it("mode exercice : le bandeau « Simulation · keine Änderungen am Einsatzplan » est rendu (clé AN), la question métier avant le contrôle", () => {
    expect(SIMULATION_BAND).toBe("Simulation · keine Änderungen am Einsatzplan");
    schalterLeserSetzen(() => ({ [V2_ECRAN_KRISE]: "an" }));
    const html = r(h(V2Krise));
    expect(html).toContain(SIMULATION_BAND);
    expect(html.indexOf("Was passiert ist")).toBeGreaterThan(-1);
    expect(html.indexOf("Was passiert ist")).toBeLessThan(html.indexOf("Drei Pläne"));
    expect(html).not.toMatch(/<select/);
  });
  it("le bandeau est le même texte partout où une simulation s'affiche (Krise, Krise 16:40, Lage)", () => {
    for (const p of ["src/modules/v2/ansicht/V2Krise.jsx", "src/modules/v2/ansicht/krise/Krise1640.jsx"]) expect(lies(p)).toContain(SIMULATION_BAND);
  });
  it("clé AUS : la Krise ne rend rien (l'onglet Szenarien d'hier)", () => {
    schalterLeserSetzen(() => ({}));
    expect(r(h(V2Krise))).toBe("");
  });
});

// ------------------------------------------------------------
describe("concept 10.3 ④ Organisation — rapports, calendrier, ordres, rôles, objectifs, échéances, apprentissage", () => {
  const team = lies("src/modules/tagesbericht/components/TagesberichteTeam.jsx");
  it("le Digitaler Zwilling garde son point d'entrée actuel (vue tagesberichte_team, sans seconde bande)", () => {
    expect(MODUL_KARTE.tagesberichte_team).toMatchObject({ bereich: "Zwilling", modul: "Digitaler Zwilling", ohneBand: true });
    expect(team).toMatch(/export const TB_TEAM_VIEW = "tagesberichte_team";/);
  });
  it("les sept contenus du mode Organisation sont des onglets de cette vue, dans la rangée du Zwilling", () => {
    const reihe = team.match(/const ZWILLING_REIHE = Object\.freeze\(\[([^\]]+)\]\)/);
    expect(reihe).not.toBeNull();
    const keys = reihe[1].split(",").map((s) => s.trim().replace(/"/g, ""));
    // rapports · échéances · ordres · rôles (Vertretung) · objectifs · apprentissage · calendrier
    for (const k of ["lesen", "stand", "auftraege", "vertretung", "ziele", "vorschlaege", "kalender"]) expect(keys).toContain(k);
    expect(team).toMatch(/ZWILLING_NAMEN = Object\.freeze\(\{[^}]*lesen: "Berichte"[^}]*stand: "Offene Berichte"[^}]*vorschlaege: "Lernen"/);
    for (const label of ['label: "Kalender"', 'label: "Aufträge"', 'label: "Vertretung"', 'label: "Ziele"']) expect(team).toContain(label);
  });
});
