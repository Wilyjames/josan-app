// ============================================================
//  V2-MZ (plan 1217) — « Mein digitaler Zwilling » pour le bureau (concept 10.4, 11.1–11.3), clé concept:v2_ecran_mz_1217.
//  ① le modèle : chaque profil de bureau reçoit SON action (verbe métier), l'heure limite utile, le résultat attendu ;
//    un profil agit par résultat ; mêmes ids que la Lage ; au plus 3 en tête, l'urgente toujours ; les six blocs.
//  ② vie privée et détail : jamais le motif privé ; les métiers hors planification ne voient pas les raisons de personnel.
//  ③ passation et retour (11.3) : la suppléance du jour, son périmètre, son retour ; la paie jamais transférée.
//  ④ données : copie (clé réelle AUS) ou réel (AN, anschluss) ; réel sans Wochenplan → « Noch nicht vollständig geprüft ».
//  ⑤ clé AUS (absente, « aus », « AN », « true », vide) : l'hôte rend l'élément d'hier lui-même ; AN : le bloc en tête.
//  ⑥ gardes : MeinZwilling.jsx 268 lignes, une ligne existante complétée ; App.jsx et AssistentFrage.jsx intouchés ;
//    textes (pas de <select>, pas de px hors 1px, « Std. » jamais « h ») ; aucune paie, aucun supabase ; fiche.
//  Données INVENTÉES (copie 17.2 : A, B, X ; _echtWelt.js), aucune personne réelle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_MZ, v2MzAn } from "../schalter.js";
import { mzModell, kopieVerdikte, KOPIE_JETZT, REGELN, PROFIL_NAME, privatFrei, gruendeFuer, unsicherText, restText, zeitpunktText, profilVonFunktion, PRIO_MAX } from "../modell.js";
import { V2MeinZwilling, mzVorne } from "../V2MeinZwilling.jsx";
import { referenzVerdikte, dossier172 } from "../../tranche172.js";
import { V2_ECHTE_DATEN } from "../../../anschluss/schalter.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { echteVerdikte } from "../../../anschluss/echt.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
beforeEach(() => _appStandLeeren());
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); });
const AUS_WERTE = [undefined, "aus", "AN", "true", "", "ein"];
const M = (profile, extra = {}) => mzModell({ profile, verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: "2026-12-14", ...extra });
const verben = (m) => m.prioritaer.concat(m.weitere).map((a) => `${a.verb}·${a.baustelle}`).sort();

describe("① le modèle — chaque profil de bureau, son action", () => {
  it("les verdicts sont ceux de la Lage : mêmes ids, et chaque action porte l'id de son verdict", () => {
    const ids = referenzVerdikte().map((v) => v.id);
    expect(kopieVerdikte().map((v) => v.id)).toEqual(ids);
    const m = M(["einsatzleiter"]);
    for (const a of m.prioritaer) expect(ids).toContain(a.verdiktId);
    expect(m.prioritaer.every((a) => /^v2·[0-9a-f]{4}$/.test(a.kurz))).toBe(true);
  });
  it("Einsatzleitung : B « Posten besetzen » (1 × SA fehlt) avant A « Besetzung bestätigen » ; limite = début de la Schicht", () => {
    const m = M(["einsatzleiter"]);
    expect(m.prioritaer.map((a) => [a.verb, a.baustelle, a.was])).toEqual([["Posten besetzen", "B", "1 × SA fehlt"], ["Besetzung bestätigen", "A", "Plan zulässig, Bestätigung fehlt"]]);
    expect(m.prioritaer[0].fristText).toBe("bis Mo 14.12., 22 Uhr");
    expect(m.prioritaer[0].restText).toBe("noch 14 Std.");
    expect(m.prioritaer[0].ergebnis).toBe("Team vollständig und bestätigt");
    expect(m.satz).toBe("2 eigene Aufgaben offen");
  });
  it("les métiers : verbe précis par profil (10.4), un profil agit par résultat (11.1)", () => {
    expect(verben(M(["fuhrpark"]))).toEqual(["Fahrzeug bestätigen·A", "Fahrzeug bestätigen·B"]);
    expect(verben(M(["unterkunft"]))).toEqual(["Bett prüfen·A", "Bett prüfen·B"]);
    expect(verben(M(["material"]))).toEqual(["Material bereitstellen·A", "Material bereitstellen·B"]);
    expect(verben(M(["teamleiter"]))).toEqual(["Vertretung prüfen·B"]);
    expect(verben(M(["chefin"]))).toEqual(["Einsatz entscheiden·B"]);
    expect(verben(M(["projektmanager"]))).toEqual(["Kundenzusage klären·B"]);
    expect(verben(M(["fahrgemeinschaft"]))).toEqual(["Fahrgemeinschaft prüfen·B"]);
    // sources obligatoires lues dans la copie : Administrator et Verwaltung n'ont rien à faire
    expect(verben(M(["master"]))).toEqual([]);
    expect(verben(M(["verwaltung"]))).toEqual([]);
    // une règle « handeln » par (profil, verdict, verbe) : jamais deux profils pour la même action
    const paare = REGELN.filter((x) => x.art === "handeln").map((x) => `${x.verb}`);
    for (const verb of new Set(paare)) expect(new Set(REGELN.filter((x) => x.verb === verb).map((x) => x.profil)).size, verb).toBe(1);
  });
  it("Im Blick behalten : visible sans action ; qui agit est nommé ; jamais pour un verdict où j'agis", () => {
    const s = M(["statistiker"]);
    expect(s.prioritaer).toEqual([]);
    expect(s.imBlick.map((b) => [b.baustelle, b.was, b.wer])).toEqual([["A", "Kosten und Erlös: nicht gemessen", "Einsatzleitung"], ["B", "Kosten und Erlös: nicht gemessen", "Einsatzleitung"]]);
    expect(s.satz).toBe("Keine eigene Aufgabe offen · 2 im Blick behalten");
    for (const p of ["lnb", "qm", "kraftstoff"]) expect(M([p]).imBlick.length, p).toBeGreaterThan(0);
    const t = M(["teamleiter"]);
    expect(t.imBlick.map((b) => b.baustelle)).toEqual(["A"]);   // B : il agit (Vertretung prüfen)
  });
  it("Keine eigene Aufgabe offen : le périmètre vérifié est dit, les alertes partagées restent à part ; Lohn : rien lu", () => {
    const v = M(["verwaltung"]);
    expect(v.leer).toEqual({ text: "Keine eigene Aufgabe offen", umfang: "Geprüft: 2 Einsätze auf der Kopie für Verwaltung.", geteilt: 1 });
    const l = M(["lohn"]);
    expect(l.leer.umfang).toBe("Lohn wird hier nicht gelesen: Prüfung im Lohnmodul nach deinen Rechten.");
    expect(l.imBlick).toEqual([]);
  });
  it("au plus trois en tête, les urgentes (limite < 6 Std. ou passée) toujours en tête, le reste replié", () => {
    const viele = M(["einsatzleiter", "fuhrpark", "unterkunft", "material"]);
    expect(viele.prioritaer.length).toBe(PRIO_MAX);
    expect(viele.prioritaer.length + viele.weitere.length).toBe(8);
    expect(viele.prioritaer[0].zustand).toBe("nicht_moeglich");
    const spaet = mzModell({ profile: ["einsatzleiter", "fuhrpark", "unterkunft", "material"], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT + 13 * 60, heute: "2026-12-14" });
    expect(spaet.prioritaer.filter((a) => a.dringend).length).toBe(4);   // B : 4 actions, limite dans 1 Std.
    expect(spaet.prioritaer.length).toBe(4);   // les urgentes dépassent la limite de trois
    const vorbei = mzModell({ profile: ["fuhrpark"], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT + 16 * 60, heute: "2026-12-14" });
    expect(vorbei.prioritaer.every((a) => a.ueberschritten && a.dringend)).toBe(true);
    expect(vorbei.prioritaer[0].restText).toBe("seit 2 Std. überschritten");
  });
  it("gain incertain : les heures concernées d'abord, « weitere Bedingung offen » tant qu'une source manque", () => {
    const [, b] = kopieVerdikte();
    expect(unsicherText(b)).toBe("16 Std. betroffen, weitere Bedingung offen");
    expect(unsicherText({ ...b, quellen: { Wochenplan: "gelesen", Qualifikationen: "gelesen", Abwesenheiten: "gelesen", Fahrzeuge: "gelesen", Betten: "gelesen", Material: "gelesen" } })).toBe("16 Std. betroffen");
    expect(unsicherText(kopieVerdikte()[0])).toBe(null);
  });
  it("Noch nicht vollständig geprüft : source obligatoire non lue (contre-épreuve 17.2 « quelle ») → la source est dite", () => {
    const q = dossier172({ szenario: "quelle" });
    const vs = Object.values(q.verdikte).map((v) => ({ ...v, segment: null }));
    const m = mzModell({ profile: ["verwaltung"], verdikte: vs, jetzt: KOPIE_JETZT, heute: "2026-12-14" });
    expect(m.unvollstaendig).toEqual({ text: "Noch nicht vollständig geprüft", grund: "Quelle nicht gelesen: Abwesenheiten.", quellen: ["Abwesenheiten"] });
    expect(m.prioritaer.map((a) => a.verb)).toEqual(["Nachweise prüfen", "Nachweise prüfen"]);
    expect(m.prioritaer[0].fristText).toBe("Frist: nicht gemessen");   // sans Schicht : jamais une limite inventée
    expect(m.prioritaer[0].restText).toBe("nicht gemessen");
    const leer = mzModell({ profile: ["statistiker"], verdikte: [], gelesen: false });
    expect(leer.satz).toBe("Noch nicht vollständig geprüft");
    expect(leer.unvollstaendig.grund).toBe("Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen.");
  });
  it("temps : Berlin, « Std. », jamais « h »", () => {
    expect(zeitpunktText(KOPIE_JETZT)).toBe("Mo 14.12., 8 Uhr");
    expect(restText(90, 0)).toBe("noch 1,5 Std.");
    expect(restText(null, 0)).toBe("nicht gemessen");
  });
});

describe("② vie privée et niveau de détail", () => {
  it("le motif privé d'une absence ne sort jamais, quel que soit le profil", () => {
    expect(privatFrei("Abwesend: krank gemeldet")).toBe("Abwesend · Grund nicht sichtbar");
    expect(privatFrei("Urlaub bis Freitag")).toBe("Abwesend · Grund nicht sichtbar");
    const v = { ...kopieVerdikte()[1], gruende: ["Mitarbeiter X: Arzttermin", "Team nicht vollständig: 1 × SA fehlt."] };
    for (const p of Object.keys(PROFIL_NAME)) {
      const m = mzModell({ profile: [p], verdikte: [v], jetzt: KOPIE_JETZT });
      const alles = JSON.stringify(m);
      expect(alles, p).not.toMatch(/Arzt/i);
    }
  });
  it("hors planification : les raisons de personnel restent cachées (comptées), seules celles du métier sont dites", () => {
    const b = kopieVerdikte()[1];
    const f = gruendeFuer(b, "fuhrpark", ["Fahrzeug"]);
    expect(f.gruende.some((g) => /Mitarbeiter X/.test(g))).toBe(false);
    expect(f.gruende.every((g) => g.includes("Fahrzeug"))).toBe(true);
    expect(f.verborgen).toBeGreaterThan(0);
    const e = gruendeFuer(b, "einsatzleiter");
    expect(e.gruende.some((g) => /Mitarbeiter X/.test(g))).toBe(true);
    expect(e.verborgen).toBe(0);
  });
});

describe("③ passation et retour (11.3)", () => {
  const VT = { ich_vertrete: [{ funktion_id: "f-unterkunft", funktion: "Unterkunft", datum: "2026-12-14", titular: "Titular U" }, { funktion_id: "f-x", funktion: "Andere", datum: "2026-12-20" }], mich_vertreten: [{ funktion_id: "f", name: "V", rang: 1, heute: true }] };
  it("Fuhrpark remplace Unterkunft aujourd'hui : ses « Bett prüfen » arrivent, marqués, avec périmètre et retour ; la paie exclue", () => {
    const m = M(["fuhrpark"], { vertretung: VT });
    expect(m.vertretungen.length).toBe(1);   // le 20.12 n'est pas aujourd'hui
    const x = m.vertretungen[0];
    expect([x.funktion, x.profil, x.dauer, x.titular]).toEqual(["Unterkunft", "unterkunft", "heute", "Titular U"]);
    expect(x.umfang).toEqual(["Bett prüfen"]);
    expect(x.aufgaben.map((a) => [a.verb, a.baustelle, a.fuer])).toEqual([["Bett prüfen", "B"], ["Bett prüfen", "A"]].map((z) => [...z, "Unterkunft"]));
    expect(x.rueckgabe.offen).toBe(2);
    expect(x.rueckgabe.ausgeschlossen).toEqual(["Lohn wird nie übertragen"]);
    expect(x.rueckgabe.text).toBe("Rückgabe heute um 24 Uhr an Unterkunft: 2 offen gehen mit, mit Zusammenfassung.");
    expect(m.eigene).toBe(4);
    expect(m.michVertreten).toBe(1);
  });
  it("une fonction sans profil de bureau : la suppléance est dite, sans action inventée", () => {
    expect(profilVonFunktion({ funktion_id: "f9", funktion: "Baustellenkontrolle" })).toBe(null);
    expect(profilVonFunktion({ funktion_id: "fuhrpark", funktion: "" })).toBe("fuhrpark");
    const m = M(["einsatzleiter"], { vertretung: { ich_vertrete: [{ funktion_id: "f9", funktion: "Baustellenkontrolle", datum: "2026-12-14" }] } });
    expect(m.vertretungen[0].aufgaben).toEqual([]);
    expect(m.vertretungen[0].umfang).toEqual([]);
  });
});

describe("④ données : copie ou réel (anschluss, même voie que la Lage)", () => {
  const AN = { [V2_ECRAN_MZ]: "an" };
  it("clé réelle AUS : la copie, bandeau « Kopie », ids de la Lage", () => {
    karte(AN);
    const html = r(h(V2MeinZwilling, { profile: ["einsatzleiter"] }));
    expect(html).toContain("alle Daten erfunden");
    expect(html).toContain('data-echt="nein"');
    for (const v of referenzVerdikte()) expect(html).toContain(`data-verdikt-id="${v.id}"`);
  });
  it("clé réelle AN sans Wochenplan ouvert : « Noch nicht vollständig geprüft », aucune donnée inventée", () => {
    karte({ ...AN, [V2_ECHTE_DATEN]: "an" });
    const html = r(h(V2MeinZwilling, { profile: ["einsatzleiter"] }));
    expect(html).toContain("Noch nicht vollständig geprüft");
    expect(html).toContain("Noch kein Wochenplan geöffnet");
    expect(html).not.toContain("alle Daten erfunden");
    for (const v of referenzVerdikte()) expect(html).not.toContain(v.id);
  });
  it("clé réelle AN avec l'état de l'app : les verdicts réels, mêmes ids que echteVerdikte (la Lage réelle)", () => {
    karte({ ...AN, [V2_ECHTE_DATEN]: "an" });
    const s = echtStand();
    appStandMelden(s, { an: () => true });
    const heute = "2026-12-16";
    const ids = echteVerdikte(s, { heute }).filter((v) => v.zustand !== "bereit").map((v) => v.id);
    expect(ids.length).toBeGreaterThan(0);
    const html = r(h(V2MeinZwilling, { profile: ["einsatzleiter"], daten: { heute }, jetzt: 0 }));
    expect(html).toContain('data-echt="ja"');
    for (const id of ids) expect(html).toContain(`data-verdikt-id="${id}"`);
  });
});

describe("⑤ clé : AUS = l'élément d'hier ; AN = le bloc en tête", () => {
  it("AUS (absente, « aus », « AN », « true », vide, « ein ») : mzVorne rend `alt` lui-même, rien n'est lu", () => {
    const alt = h("p", null, "hier");
    for (const w of AUS_WERTE) {
      karte(w === undefined ? {} : { [V2_ECRAN_MZ]: w });
      expect(v2MzAn()).toBe(false);
      let gelesen = 0;
      expect(mzVorne(alt, null, () => { gelesen += 1; return {}; })).toBe(alt);
      expect(mzVorne(null, null, () => { gelesen += 1; return {}; })).toBe(null);
      expect(gelesen).toBe(0);
    }
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(mzVorne(alt)).toBe(alt);
  });
  it("AN : le bloc puis `alt` ; six blocs nommés selon le profil ; « neu · V2 » ; boutons au verbe métier", () => {
    karte({ [V2_ECRAN_MZ]: "an" });
    const html = r(mzVorne(h("p", { id: "alt" }, "hier"), { drole: "fuhrpark" }, () => ({ heute: "2026-12-14", vertretung: { ich_vertrete: [{ funktion_id: "unterkunft", funktion: "Unterkunft", datum: "2026-12-14" }] } })));
    expect(html.indexOf('data-anker="v2.mz"')).toBeLessThan(html.indexOf('id="alt"'));
    expect(html).toContain("neu · V2");
    expect(html).toContain("Meine Aufgaben heute");
    expect(html).toContain("Heute in Vertretung");
    expect(html).toContain("Fahrzeug bestätigen");
    expect(html).toContain("Bett prüfen");
    expect(html).toContain("weitere Bedingung offen");
    expect(html).toContain("Rückgabe heute um 24 Uhr an Unterkunft");
    expect(html).toContain("Deine Rolle heute");
    const leer = r(h(V2MeinZwilling, { profile: ["qm"] }));
    expect(leer).toContain("Keine eigene Aufgabe offen");
    expect(leer).toContain("Im Blick behalten");
  });
});

describe("⑥ gardes", () => {
  const BASIS = execFileSync("git", ["merge-base", "HEAD", "origin/reprise/pose-1217-k"], { cwd: WURZEL }).toString().trim();
  const alt = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString();
  it("MeinZwilling.jsx : 268 lignes (garde H4), aucune ligne ajoutée ; seules les lignes d'import et de `ms2` complétées", () => {
    const p = "src/modules/tagesbericht/components/MeinZwilling.jsx";
    const neu = lies(p).split("\n"), vor = alt(p).split("\n");
    expect(neu.length).toBe(vor.length);
    expect(neu.length - 1).toBe(268);
    const anders = neu.map((z, i) => (z === vor[i] ? null : i + 1)).filter(Boolean);
    expect(anders.length).toBeLessThanOrEqual(2);
    const zurueck = (z) => z.replace(' import { mzVorne } from "../../v2/ansicht/mz/V2MeinZwilling.jsx";', "")
      .replace("mzVorne(ms2An() ? <MeineSchritteV2 drole={ich && ich.drole} /> : null, ich, () => daten)", "ms2An() ? <MeineSchritteV2 drole={ich && ich.drole} /> : null")
      .replace(" · V2-MZ : le bloc V2 du bureau en tête (concept:v2_ecran_mz_1217 ; AUS : ms2 tel quel)", "");
    for (const i of anders) expect(zurueck(neu[i - 1]), `ligne ${i}`).toBe(vor[i - 1]);
    expect(neu.join("\n")).toContain("mzVorne(ms2An() ? <MeineSchritteV2 drole={ich && ich.drole} /> : null, ich, () => daten)");
  });
  it("App.jsx et AssistentFrage.jsx : identiques à la base", () => {
    for (const p of ["src/App.jsx", "src/components/AssistentFrage.jsx"]) {
      if (!fs.existsSync(path.join(WURZEL, p))) continue;
      expect(lies(p), p).toBe(alt(p));
    }
  });
  it("mz/ : aucun import supabase ni paie ; pas de <select> ; pas de px hors 1px ; « Std. » jamais « h »", () => {
    const dir = path.join(WURZEL, "src/modules/v2/ansicht/mz");
    for (const f of fs.readdirSync(dir).filter((x) => /\.jsx?$/.test(x))) {
      const s = fs.readFileSync(path.join(dir, f), "utf8");
      expect(s, f).not.toMatch(/supabase|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle|lohnPruefung/i);
      expect(s, f).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, ""), f).not.toMatch(/\d+px\b/);
      expect(s, f).not.toMatch(/\d\s?h\b(?!\w)/);
    }
  });
  it("la fiche existe et dit son Rückweg", () => {
    const fiche = lies("docs/schalter/concept-v2-ecran-mz-1217.md");
    expect(fiche).toContain("concept:v2_ecran_mz_1217");
    expect(fiche).toMatch(/Rückweg/);
  });
});
