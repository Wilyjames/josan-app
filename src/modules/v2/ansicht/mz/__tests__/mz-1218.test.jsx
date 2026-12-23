// ============================================================
//  V2-MZ (plan 1217) — « Mein digitaler Zwilling » pour le bureau (concept 10.4, 11.1–11.3), clé concept:v2_ecran_mz_1217.
//  ① le modèle : chaque profil de bureau reçoit SON action (verbe métier), l'heure limite utile, le résultat attendu ;
//    un profil agit par résultat ; mêmes ids que la Lage ; au plus 3 en tête, l'urgente toujours ; les six blocs.
//  ② vie privée et détail : jamais le motif privé ; les métiers hors planification ne voient pas les raisons de personnel.
//  ③ passation et retour (11.3) : la suppléance du jour, son périmètre, son retour ; la paie jamais transférée.
//  ④ données : copie (clé réelle AUS) ou réel (AN, anschluss) ; réel sans Wochenplan → « Noch nicht vollständig geprüft ».
//  ⑤ clé AUS (absente, « aus », « AN », « true », vide) : le relais rend l'écran d'hier (même type, mêmes props) ; AN : le bloc en tête.
//  ⑥ gardes : MeinZwilling.jsx à l'octet (relais tagesbericht/index.js, lignes existantes complétées) ; App.jsx, AssistentFrage.jsx intouchés ;
//    textes (pas de <select>, pas de px hors 1px, « Std. » jamais « h ») ; aucune paie, aucun supabase ; fiche.
//  ⑦ LOT 2 · §10.2 (clé concept:v2_libellen_1218) : la ligne « Wo werde ich gebraucht? » au-dessus ; liste commune à part ;
//    lecture incomplète dite (« Eigene Aufgaben noch nicht vollständig geprüft ») ; clé AUS : aucune ligne.
//  Données INVENTÉES (copie 17.2 : A, B, X ; _echtWelt.js), aucune personne réelle.
// ============================================================
import fs from "node:fs";
import { vorParcours } from "../../../../../__tests__/c2-parcours-1222/_komplemente.js";   // V2 §4.2 (concept:v2_parcours_1222, AUS) : ses ajouts exacts retirés avant de comparer
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
// I163j (C2-WACHE-TRANSITIF, recette docs/plan-1217/compte2/audit/BUEHNE-KERN.md) : la paie n'est jamais chargée — les modules
// de paie atteints (rechteKatalog → roles.js…) sont remplacés ; noms d'export relevés chez les importeurs.
vi.mock("../../../../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));   // rechte.js:15, roles.js:1
vi.mock("../../../../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "", lohnEntscheideQuelle: () => {} }));   // backendFlag.js:413, lnAbgleich.js:28, lnOptimierung.js:38, zeitbefund/*
vi.mock("../../../../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));   // backendFlag.js:413
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_MZ, v2MzAn } from "../schalter.js";
import { mzModell, kopieVerdikte, KOPIE_JETZT, REGELN, PROFIL_NAME, privatFrei, gruendeFuer, unsicherText, restText, zeitpunktText, profilVonFunktion, PRIO_MAX } from "../modell.js";
import { V2MeinZwilling, gemeinsamZahl } from "../V2MeinZwilling.jsx";
import { V2_LIBELLEN } from "../../libellen/schalter.js";
import { gemeinsamOffen } from "../../../../zwillingRegler/conceptReste/EinZustand.jsx";
import { mitV2Mz } from "../host.jsx";
import { referenzVerdikte, dossier172 } from "../../tranche172.js";
import { V2_ECHTE_DATEN } from "../../../anschluss/schalter.js";
import { appStandMelden, _appStandLeeren } from "../../../anschluss/appStand.js";
import { echteVerdikte } from "../../../anschluss/echt.js";
import { echtStand } from "../../../anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../../anschluss/__tests__/_rechte.js";   // pose l : la porte filtrée lit les droits
import { ohneReiterEmoji, reiterKomplementListe } from "../../../../../__tests__/c2-reiter-emoji-1222/_komplemente.js";   // css:v2_reiter_ohne_emoji_1222 (P6b, choix (a) COORD2 22.12)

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
    alsProfil("einsatzleiter");
    try {
      const html = r(h(V2MeinZwilling, { profile: ["einsatzleiter"], daten: { heute }, jetzt: 0 }));
      expect(html).toContain('data-echt="ja"');
      for (const id of ids) expect(html).toContain(`data-verdikt-id="${id}"`);
    } finally { rechteLeeren(); }
  });
  it("pose l · une seule porte : sans droit Plan (mitarbeiter) ou sans table lue, aucun verdict réel, aucun id", () => {
    karte({ ...AN, [V2_ECHTE_DATEN]: "an" });
    const s = echtStand();
    appStandMelden(s, { an: () => true });
    const heute = "2026-12-16";
    const ids = echteVerdikte(s, { heute }).map((v) => v.id);
    for (const als of [() => alsProfil("mitarbeiter"), () => rechteLeeren()]) {
      als();
      try {
        const html = r(h(V2MeinZwilling, { profile: ["einsatzleiter"], daten: { heute }, jetzt: 0 }));
        for (const id of ids) expect(html).not.toContain(`data-verdikt-id="${id}"`);
      } finally { rechteLeeren(); }
    }
  });
  it("pose l · le fichier ne lit plus echt.js : il passe par useV2Verdikte (EchtAnsicht → sicht.js)", () => {
    const src = lies("src/modules/v2/ansicht/mz/V2MeinZwilling.jsx");
    expect(src).not.toMatch(/from\s+"[^"]*anschluss\/(echt|lage|index)\.js"/);
    expect(src).toMatch(/import \{ useV2Verdikte \} from "\.\.\/\.\.\/anschluss\/EchtAnsicht\.jsx"/);
  });
});

describe("⑤ clé : AUS = l'écran d'hier ; AN = le bloc en tête", () => {
  const Schirm = (p) => h("p", { id: "alt", "data-ich": p.ich ? p.ich.drole : "" }, "hier");
  it("AUS (absente, « aus », « AN », « true », vide, « ein », illisible) : même type, mêmes props, rien n'est lu", () => {
    let gelesen = 0;
    const W = mitV2Mz(Schirm, () => { gelesen += 1; return {}; });
    const props = { ich: { drole: "fuhrpark" }, heute: "2026-12-14" };
    for (const w of AUS_WERTE) {
      karte(w === undefined ? {} : { [V2_ECRAN_MZ]: w });
      expect(v2MzAn()).toBe(false);
      const el = W(props);
      expect(el.type).toBe(Schirm);
      expect(el.props).toEqual(props);
      expect(r(h(W, props))).toBe(r(h(Schirm, props)));
    }
    schalterLeserSetzen(() => { throw new Error("carte illisible"); });
    expect(W(props).type).toBe(Schirm);
    expect(gelesen).toBe(0);
  });
  it("AN mais posé dans la Lage (`eingebettet`) : l'écran d'hier seul", () => {
    karte({ [V2_ECRAN_MZ]: "an" });
    const W = mitV2Mz(Schirm);
    expect(W({ eingebettet: true }).type).toBe(Schirm);
  });
  it("AN : le bloc puis l'écran ; six blocs nommés selon le profil ; « neu · V2 » ; boutons au verbe métier", () => {
    karte({ [V2_ECRAN_MZ]: "an" });
    const W = mitV2Mz(Schirm, () => { throw new Error("start donné : pas de lecture"); });
    const start = { heute: "2026-12-14", vertretung: { ich_vertrete: [{ funktion_id: "unterkunft", funktion: "Unterkunft", datum: "2026-12-14" }] } };
    const html = r(h(W, { ich: { drole: "fuhrpark" }, start }));
    expect(html.indexOf('data-anker="v2.mz"')).toBeLessThan(html.indexOf('id="alt"'));
    for (const t of ["neu · V2", "Meine Aufgaben heute", "Heute in Vertretung", "Fahrzeug bestätigen", "Bett prüfen", "weitere Bedingung offen", "Rückgabe heute um 24 Uhr an Unterkunft", "Deine Rolle heute"]) expect(html).toContain(t);
    const leer = r(h(V2MeinZwilling, { profile: ["qm"] }));
    expect(leer).toContain("Keine eigene Aufgabe offen");
    expect(leer).toContain("Im Blick behalten");
    expect(r(h(V2MeinZwilling, { profile: ["fuhrpark"], daten: { fehler: "x" } }))).toContain("Vertretung: nicht gelesen.");
  });
});

describe("⑥ gardes", () => {
  const BASIS = execFileSync("git", ["merge-base", "HEAD", "origin/reprise/pose-1217-k"], { cwd: WURZEL }).toString().trim();
  const alt = (p) => execFileSync("git", ["show", `${BASIS}:${p}`], { cwd: WURZEL, maxBuffer: 1 << 26 }).toString();
  it("MeinZwilling.jsx (épinglé, 268) : identique à la base, à l'octet ; tagesbericht/index.js : aucune ligne ajoutée", () => {
    const p = "src/modules/tagesbericht/components/MeinZwilling.jsx";
    // efd91f4cccb (Z1, zwilling:nach_planspiel_1223 AUS) : une condition, ses trois compléments nommés dans la liste fermée, retirés d'abord
    expect(vorParcours(p, lies(p))).toBe(alt(p));
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const i = "src/modules/tagesbericht/index.js";
    // Z1 (23.12, zwilling:nach_planspiel_1223) : l'enveloppe du nouvel écran, sur deux lignes existantes ; tout le reste se compare comme avant.
    const ohneNeu = (t) => t.replace(' import { mitZwillingNeu } from "../zwillingNeu/mein/MeinZwillingTor.jsx"; /* zwilling:nach_planspiel_1223 (AUS : le même élément) */', "")
      .replace("mitPlanspiel(mitZwillingNeu(mitGemeinsamerListe(", "mitPlanspiel(mitGemeinsamerListe(").replace("useV2Verdikte }))))); rueck", "useV2Verdikte })))); rueck" /* la parenthèse de mitLoeschResten, retiré plus bas */).replace("useVerdikte: useV2Verdikte })))); rueckgabeTorSetzen", "useVerdikte: useV2Verdikte }))); rueckgabeTorSetzen");
    const neu = ohneNeu(lies(i)).split("\n"), vor = alt(i).split("\n");
    expect(neu.length).toBe(vor.length);
    const ohneHz = (z) => z.replace(' import { mitLoeschResten } from "../../components/mitLoeschResten.js";', "").replace(' import { mitZwillingNeu } from "../zwillingNeu/mein/MeinZwillingTor.jsx"; /* zwilling:nach_planspiel_1223 (AUS : le même élément) */', "").replace("mitPlanspiel(mitZwillingNeu(", "mitPlanspiel(").replace("useV2Verdikte }))))); rueck", "useV2Verdikte })))); rueck").replace("mitLoeschResten(mitPlanspiel(", "mitPlanspiel(").replace("useV2Verdikte })))); rueck", "useV2Verdikte }))); rueck")   // 23.12.2026 : la ligne « Nicht fertig gelöscht »
      .replaceAll("gemeinsamMeine(gemeinsamOffen(zustandStand()))", "gemeinsamOffen(zustandStand())").replace(' import { gemeinsamMeine } from "../zwillingRegler/conceptReste/gemeinsamFilter.js";', "").replace(' import { zieleQuelleLesen } from "./zieleQuelle.js";', "").replace(' import { mitAudit104 } from "../v2/audit104/HeuteZuerst.jsx"; import { useV2Verdikte } from "../v2/anschluss/EchtAnsicht.jsx";', "")   // RACCORD (19.12) : « Heute zuerst » (concept:v2_audit_10_4_1219)
      .replace("mitAudit104(mitV2Mz(", "mitV2Mz(")
      .replace(', { lesen: () => tagesberichtRepository.meinZwillingLesen(), zieleLesen: zieleQuelleLesen, gemeinsamQuelle: { liste: () => (conceptResteAn() && zustandAn() ? gemeinsamOffen(zustandStand()) : null) }, useVerdikte: useV2Verdikte })', "")
      .replace(" · « Heute zuerst » : concept:v2_audit_10_4_1219 (AUS : l'élément d'hier, rien n'est lu ; koordination chargée à la demande)", "").replace(' import { codeVorladenPlanen } from "../planspiel1215/host/codeVorladen1219.js"; codeVorladenPlanen();', "").replace(" · VITESSE 4 : perf:planspiel_vorladen_1219 (AUS : rien de planifié)", "")   // SELBST (19.12) : VITESSE 4, perf:planspiel_vorladen_1219
      .replace(' import { rueckgabeTorSetzen } from "../v2/a53/rueckgabeLesen.js";', "").replace(/ rueckgabeTorSetzen\(\{ rpc: .*? \} \}\);   \/\/ A53-3 : la porte des décisions du retour, posée hors v2 \(AUS : jamais appelée\) · V2-MZ/, "   // V2-MZ");   // V2-MZ A53-3 (fix:v2_a53_rueckweg_1219) : la porte des décisions du retour, posée hors v2
    const zurueck = (z) => ohneHz(z).replace(' import { mitV2Mz } from "../v2/ansicht/mz/host.jsx"; import { tagesberichtRepository } from "./repository.js"; import { zustandAn, zustandStand, zustandAbonnieren, zustandVersion } from "../zwillingZustand/zustand.js"; import { conceptResteAn } from "../zwillingRegler/conceptReste/schalter.js";', "")
      .replace("{ mitGemeinsamerListe, gemeinsamOffen }", "{ mitGemeinsamerListe }")
      .replace("mitV2Mz(MeinZwillingSchirm, () => tagesberichtRepository.meinZwillingLesen(), { liste: () => (conceptResteAn() && zustandAn() ? gemeinsamOffen(zustandStand()) : null), abonnieren: zustandAbonnieren, version: zustandVersion })", "MeinZwillingSchirm")
      .replace("   // V2-MZ : concept:v2_ecran_mz_1217 (AUS : l'écran d'hier ; MeinZwilling.jsx à l'octet)", "").replace(' import { codeVorladenPlanen } from "../planspiel1215/host/codeVorladen1219.js"; codeVorladenPlanen();', "").replace(" · VITESSE 4 : perf:planspiel_vorladen_1219 (AUS : rien de planifié)", "");   // P (19.12) : perf:planspiel_vorladen_1219, la ligne d'imports de tagesbericht/index.js complétée (1 ligne, aucune ajoutée)
    neu.forEach((z, k) => expect(zurueck(z), `ligne ${k + 1}`).toBe(vor[k]));
  });
  // RACCORD (19.12, ordre COORD) : App.jsx a reçu, après la base, R7-FIX (reprise/wochenplan-gleichzeitig-1218, clé
  // fix:wochenplan_gleichzeitig_1218 AUS → la liste d'hier, titelKonflikt null) : 3 lignes existantes complétées, aucune
  // ajoutée. Sa base devient 7c9d345f77 (même correctif que ecrans-172, 276014a48f) ; le test suivant prouve l'écart.
  const R7 = "7c9d345f77";
  const basisVon = (p) => (p === "src/legacy/App.jsx" ? execFileSync("git", ["show", `${R7}:${p}`], { cwd: WURZEL, maxBuffer: 1 << 28 }).toString() : alt(p));
  it("App.jsx, AssistentFrage.jsx et les autres fichiers épinglés : identiques à la base", () => {
    for (const p of ["src/legacy/App.jsx", "src/modules/assistent/components/AssistentFrage.jsx", "src/modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx",
      "src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx", "src/modules/tagesbericht/components/NetzCockpit.jsx"]) expect(ohneReiterEmoji(vorParcours(p, lies(p)), p) === basisVon(p) ? "" : `${p} modifié`).toBe("");
  });
  it("App.jsx : depuis la base, seul R7-FIX 7c9d345f77 (3 lignes existantes complétées) ; aucune ligne ajoutée", () => {
    const a = alt("src/legacy/App.jsx").split("\n"), b = basisVon("src/legacy/App.jsx").split("\n");
    expect(b.length).toBe(a.length);
    expect(a.map((z, i) => (z === b[i] ? null : i + 1)).filter(Boolean)).toEqual([96, 9892, 22457]);
  });
  it("mz/ : aucun import supabase ni paie ; pas de <select> ; pas de px hors 1px ; « Std. » jamais « h »", () => {
    const dir = path.join(WURZEL, "src/modules/v2/ansicht/mz");
    for (const f of fs.readdirSync(dir).filter((x) => /^[^.].*\.jsx?$/.test(x))) {
      const s = fs.readFileSync(path.join(dir, f), "utf8");
      expect(s, f).not.toMatch(/zwillingZustand|backendFlag|supabase|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle|lohnPruefung/i);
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

describe("⑦ LOT 2 · §10.2 « Wo werde ich gebraucht? » (clé concept:v2_libellen_1218)", () => {
  const MZ = { [V2_ECRAN_MZ]: "an" };
  const STAND = { fakten: [{ id: "k1", quelle: "kompass", titel: "Erfunden 1", schwere: "info" }, { id: "k2", quelle: "assistent", titel: "Erfunden 2", schwere: "orange" },
    { id: "k3", quelle: "ereignis", titel: "Erfunden 3", schwere: "rot" }, { id: "n1", quelle: "netz", titel: "Netz-Schritt" }] };
  const QUELLE = { liste: () => gemeinsamOffen(STAND), abonnieren: () => () => {}, version: () => 1 };
  it("clé AUS (absente, « aus », « AN », vide) : aucune ligne, le bloc d'hier", () => {
    for (const w of [undefined, "aus", "AN", ""]) {
      karte({ ...MZ, ...(w === undefined ? {} : { [V2_LIBELLEN]: w }) });
      const html = r(h(V2MeinZwilling, { profile: ["einsatzleiter"], gemeinsamQuelle: QUELLE }));
      expect(html).not.toContain('data-anker="v2.libell"');
      expect(html).toContain('data-anker="v2.mz"');
    }
  });
  it("AN : la ligne au-dessus du bloc ; eigene = les actions ; liste commune comptée à part (hors Netz), jamais additionnée", () => {
    karte({ ...MZ, [V2_LIBELLEN]: "an", [V2_ECHTE_DATEN]: "aus" });   // KOPIE-BANK (V2-RECETTE 19.12) : ce test affirme la copie → echte_daten figée AUS
    expect(gemeinsamZahl(QUELLE)).toBe(3);   // la file unique, hors étapes du Netz (même règle que « Auch in deiner Liste »)
    const html = r(h(V2MeinZwilling, { profile: ["einsatzleiter"], gemeinsamQuelle: QUELLE }));
    expect(html.indexOf('data-anker="v2.libell"')).toBeLessThan(html.indexOf('data-anker="v2.mz"'));
    expect(html).toContain('data-ort="mein-zwilling"');
    expect(html).toContain("2 eigene Schritte heute offen");
    expect(html).toContain("3 Punkte in der gemeinsamen Liste");
    expect(html).toContain("Meine Aufgaben öffnen");
  });
  it("zéro réel : « Heute keine eigenen Schritte oder Aufträge offen » et « Wo werde ich gebraucht? » ; liste non lue dite", () => {
    karte({ ...MZ, [V2_LIBELLEN]: "an", [V2_ECHTE_DATEN]: "aus" });   // KOPIE-BANK (V2-RECETTE 19.12) : ce test affirme la copie → echte_daten figée AUS
    const html = r(h(V2MeinZwilling, { profile: ["statistiker"] }));
    expect(html).toContain("Heute keine eigenen Schritte oder Aufträge offen");
    expect(html).toContain("Wo werde ich gebraucht?");
    expect(html).toContain("gemeinsame Liste nicht gelesen");
    expect(gemeinsamZahl()).toBe(null);
    expect(gemeinsamZahl({ liste: () => null })).toBe(null);
    expect(gemeinsamZahl({ liste: () => { throw new Error("x"); } })).toBe(null);
  });
  it("lecture incomplète (réel AN, aucun Wochenplan) : « Eigene Aufgaben noch nicht vollständig geprüft » + « Erneut prüfen », jamais « keine »", () => {
    karte({ ...MZ, [V2_LIBELLEN]: "an", [V2_ECHTE_DATEN]: "an" });
    const html = r(h(V2MeinZwilling, { profile: ["statistiker"] }));
    expect(html).toContain("Eigene Aufgaben noch nicht vollständig geprüft");
    expect(html).toContain('data-ton="ungemessen"');
    expect(html).not.toContain("Heute keine eigenen Schritte");
  });
});
