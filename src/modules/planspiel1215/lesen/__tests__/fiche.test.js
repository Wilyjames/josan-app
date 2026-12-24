// Planspiel 1215 · O7 Fiches — banc de lesen/fiche.js.
// Couverture (chaque élément et chaque ligne du catalogue ont leur fiche), mots (aucun nom technique visible, « Std. »,
// « nicht gemessen »), paie (grise, jamais réglable, jamais chiffrée), contre-calcul contre la vraie source de la prod
// et contre la maquette V23, avec le compte « vérifié / juste / différent ».
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import KATALOG from "../../../../../docs/ZWILLING-1213/KATALOG-1213.json";
import MODELLE from "../../../tagesbericht/__tests__/fixtures/ablaeufe-prod-20261207-nach-v1.json";
import MAQ from "./fixtures/maquette-v23-fiche.json";   // 24.12.2026 : le canal « Josan » s'y appelle « Wily » (28 lignes, le nom seulement)
import VERBOTEN from "./fixtures/verboten-1215.json";
import RELEVE from "../fiche.gen.json";
import { hatMenge, istUebung, istMessung, satzSaeubern, faktSaeubern, nameSaeubern, NICHT_GELESEN as NG, LOHN_SATZ_EINSTELLEN } from "../hilfe/ficheSaeubern.js";
import * as E from "../../../../lib/entscheidungen.js";
import { REGEL_ANKER } from "../../../zwillingRegler/anker.js";
import { DROLE_LABEL, DISPO_ALLOW, DROLE_START } from "../../../../lib/roles.js";
import { PROFIL_REGELKREISE } from "../../../zwillingRegler/etape4/profilRegelkreis.js";
import { HEBEL } from "../../../zwillingRegler/leitstand/ziele.js";
import { KOMPASS_SCHWERPUNKT } from "../../../../lib/kompass.js";
import { WO_PROFIL } from "../../../tagesbericht/ablaufSicht.js";
import { VERTRETUNG_VORSCHLAG } from "../../../zwillingRegler/vertretungVorschlag.js";
import { lesenFiche, ELEMENT_IDS, CODE, BAHNHOF, NICHT_GEMESSEN, NICHT_GELESEN, profilSchritte, zeilenAn, kanalVon, klar, GESCHUETZT_STANDARD } from "../fiche.js";
import { istPaieName } from "../../../../__tests__/_c3-paie/bancGarde.js";   // C3 K-BANCS-ATTRAPE 19.12

const WURZEL = path.resolve(__dirname, "../../../../..");
const PROFIL_NAMEN = DROLE_LABEL;
const SIGNAL_REGELN = [];
for (const v of Object.values(E)) if (Array.isArray(v) && v[0] && v[0].regel && v[0].text) SIGNAL_REGELN.push(...v);
const SIGNAL_TEXTE = Object.fromEntries(SIGNAL_REGELN.map((r) => [r.regel, r.text]));

const QUELLEN = { katalog: KATALOG, signalRegeln: SIGNAL_REGELN, geschuetzt: E.ZWILLING_GESCHUETZT, dispoAllow: DISPO_ALLOW, profilNamen: PROFIL_NAMEN,
  profilRegelkreise: PROFIL_REGELKREISE, hebel: HEBEL, startAnsicht: DROLE_START, kompassSchwerpunkt: KOMPASS_SCHWERPUNKT, woProfil: WO_PROFIL, vertretungVorschlag: VERTRETUNG_VORSCHLAG, ablaufModelle: MODELLE, soll: { soll: [{ ziel: "gesamt", wert: 0.94, einheit: "anteil" }, { ziel: "glied:5", wert: 0.9, einheit: "anteil" }, { ziel: "glied:6", wert: 0.99, einheit: "anteil" }] } };
const ALLE = lesenFiche(QUELLEN, { profil: "einsatzleiter", heute: "2026-12-15" });
const NACH = new Map(ALLE.eintraege.map((f) => [f.id, f]));

// tout le texte qu'un écran affiche (hors tiroir « Für die Technik »)
function sichtbar(f) {
  const t = [f.name, f.kurz, f.familie, f.pille];
  const r = f.reiter, w = r.was, p = r.passiert;
  t.push(w.satz, w.schutz, w.stand, w.heim && w.heim.text, ...(w.fakten || []).flat());
  if (w.kreis) t.push(w.kreis.ziel, w.kreis.gemessen, w.kreis.abstand, w.kreis.werHandelt);
  t.push(...(p.fakten || []).flat(), p.hinweis);
  for (const a of [...(p.abschnitte || []), ...(p.verbunden || [])]) { t.push(a.titel, a.wert, a.hinweis); for (const x of a.eintraege) t.push(x.text, x.extra, x.wer); }
  t.push(r.einstellen.grund, r.wasWaere.grund);
  return t.filter((x) => x != null && x !== "").map(String);
}

describe("O7 · couverture", () => {
  it("chaque élément du relevé V23 et du registre a sa fiche, sans trou", () => {
    expect(RELEVE.anzahl.ids).toBe(1351);
    expect(RELEVE.anzahl.orte).toBe(51);
    expect(RELEVE.anzahl.register).toBe(1373);
    expect(ELEMENT_IDS.length).toBe(RELEVE.anzahl.elemente);
    const ohne = ELEMENT_IDS.filter((id) => !NACH.has(id));
    expect(ohne).toEqual([]);
    for (const id of ELEMENT_IDS) {
      const f = NACH.get(id);
      expect(f.name, id).toBeTruthy();
      expect(f.reiter.was.satz, id).toBeTruthy();
      expect(f.reiter.passiert, id).toBeTruthy();
      expect(f.reiter.einstellen, id).toBeTruthy();
      expect(f.reiter.wasWaere, id).toBeTruthy();
    }
  });
  it("chaque ligne du catalogue (1535) a sa fiche, sans trou ni doublon", () => {
    expect(KATALOG.length).toBe(1535);
    const z = ALLE.eintraege.filter((f) => f.art === "zeile");
    expect(z.length).toBe(1535);
    expect(new Set(z.map((f) => f.id)).size).toBe(1535);
    for (const r of KATALOG) expect(NACH.has(`kat:${r.id}`), r.id).toBe(true);
    expect(ALLE.eintraege.length).toBe(ELEMENT_IDS.length + 1535);
  });
  it("une fiche seule : élément, ligne par « kat: » et par { zeile }", () => {
    expect(lesenFiche(QUELLEN, { element: "g3" }).eintraege[0].name).toBeTruthy();
    expect(lesenFiche(QUELLEN, { element: `kat:${KATALOG[0].id}` }).eintraege[0].id).toBe(`kat:${KATALOG[0].id}`);
    expect(lesenFiche(QUELLEN, { element: { zeile: KATALOG[1].id } }).eintraege[0].id).toBe(`kat:${KATALOG[1].id}`);
    const x = lesenFiche(QUELLEN, { element: "gibt.es.nicht" });
    expect(x.eintraege).toEqual([]);
    expect(x.nichtGemessen).toContain("gibt.es.nicht");
  });
});

describe("O7 · mots", () => {
  it("aucun nom technique visible ; les noms exacts vont dans « Für die Technik »", () => {
    const fehler = [];
    for (const f of ALLE.eintraege) for (const t of sichtbar(f)) if (CODE.test(t)) fehler.push(`${f.id}: ${t}`);
    expect(fehler.slice(0, 10)).toEqual([]);
    expect(NACH.get(`kat:${KATALOG[0].id}`).technik.some(([k]) => k === "Zeile")).toBe(true);
  });
  it("« Std. », jamais « h » ; inconnu = « nicht gemessen », jamais 0", () => {
    const fehler = [];
    for (const f of ALLE.eintraege) for (const t of sichtbar(f)) if (/\d\s?h\b/.test(t)) fehler.push(`${f.id}: ${t}`);
    expect(fehler).toEqual([]);
    const g3 = NACH.get("g3").reiter.was.kreis;
    expect(g3.gemessen).toBe(NICHT_GEMESSEN);
    expect(g3.ziel).toBe("noch keins eingestellt");
    expect(NACH.get("g5").reiter.was.kreis.ziel).toBe("90 %");
    const k = lesenFiche({ ...QUELLEN, kette: { glieder: [{ nr: 3, ist: 412.5, gemessen: true }] } }, { element: "g3" }).eintraege[0].reiter.was.kreis;
    expect(k.gemessen).toBe("412,5 Std.");
    expect(klar("8 h Pause")).toBe("8 Std. Pause");
  });
  it("sans lectures : tout est « nicht gelesen », rien n'est inventé", () => {
    const r = lesenFiche({}, {});
    expect(r.nichtGemessen).toEqual(expect.arrayContaining(["katalog", "ablaufModelle", "signalTexte", "profilNamen", "geschuetzteSignale"]));
    expect(r.eintraege.find((f) => f.id === "sig.abwesenheit_offen").reiter.passiert.abschnitte[0].wert).toBe(NICHT_GELESEN);
    expect(r.eintraege.filter((f) => f.art === "zeile")).toEqual([]);
    const p = r.eintraege.find((f) => f.id === "prof.qm").reiter.passiert.abschnitte[0];
    expect(p.wert).toBe(NICHT_GELESEN);
    expect(r.eintraege.find((f) => f.id === "g5").reiter.was.kreis.ziel).toBe(NICHT_GELESEN);
  });
});

describe("O7 · aucun chiffre ni aucune phrase de l'Übungswelt (demande REPRISE/H1)", () => {
  it("le relevé généré ne porte aucune quantité, aucune mesure, aucun « erfunden » dans nom, kurz, satz, fakten", () => {
    const fehler = [];
    for (const [id, e] of Object.entries(RELEVE.elemente)) {
      if (e.nurRegister) continue;
      for (const t of [e.name, e.kurz]) if (istUebung(t) || hatMenge(t) || istMessung(t)) fehler.push(`${id}: ${t}`);
      if (istUebung(e.satz) || hatMenge(e.satz) || satzSaeubern(e.satz) !== e.satz) fehler.push(`${id}: ${e.satz}`);   // chaque phrase passe la règle
      if (e.name && /^[A-Z]{1,3}\d{1,3}[a-z]?$/.test(e.name)) fehler.push(`${id}: nom = code ${e.name}`);
      for (const [k, v] of e.fakten) if (istUebung(k) || istUebung(v) || hatMenge(v) || istMessung(v)) fehler.push(`${id}: ${k} = ${v}`);
    }
    expect(fehler.slice(0, 10)).toEqual([]);
  });
  it("aucune fiche ne montre un chiffre de la maquette (exemples nommés par H1)", () => {
    const alles = ALLE.eintraege.map((f) => sichtbar(f).join(" | ")).join("\n");
    for (const muster of ["211,5", "69 Std.", "Übungswelt", "erfunden", "rechnet ab · bleibt außen"]) expect(alles, muster).not.toContain(muster);
    for (const f of ALLE.eintraege) if (f.lohn) expect(f.reiter.einstellen.grund, f.id).toBe(LOHN_SATZ_EINSTELLEN);
  });
  it("les 75 motifs « maquette ≠ prod » de H1 (audit/verboten-1215.json) et « Übungswelt » / « (erfunden) » : jamais rendus", () => {
    expect(VERBOTEN.eintraege.length).toBe(75);
    const muster = [...VERBOTEN.eintraege.map((e) => [e.id, new RegExp(e.muster)]), ["uebungswelt", /Übungswelt/], ["erfunden", /\(erfunden\)/]];
    const fehler = [];
    for (const f of ALLE.eintraege) for (const t of sichtbar(f)) for (const [id, re] of muster) if (re.test(t)) fehler.push(`${id} @ ${f.id}: ${t.slice(0, 120)}`);
    for (const [id, e] of Object.entries(RELEVE.elemente)) for (const t of [e.name, e.kurz, e.satz, ...(e.fakten || []).map((x) => `${x[0]} ${x[1]}`)]) if (t) for (const [mid, re] of muster) if (re.test(t)) fehler.push(`${mid} @ relevé ${id}: ${String(t).slice(0, 120)}`);
    expect(fehler.slice(0, 12)).toEqual([]);
    expect(RELEVE.verboten.length).toBe(75);
    expect(NACH.get("prof.kraftstoff").kurz).toBe(PROFIL_REGELKREISE.kraftstoff.rolle);
    expect(Object.fromEntries(NACH.get("g3").reiter.was.fakten)["Stand der Messung"]).toBe(NG);
  });
  it("les règles du nettoyage", () => {
    expect(satzSaeubern("Der Leitstand zeigt alles. Übungswelt: 69 Std. fehlen.")).toBe("Der Leitstand zeigt alles.");
    expect(satzSaeubern("Ist 211,5 Std. fehlen. Hier hakt es.")).toBe("Hier hakt es.");
    expect(satzSaeubern("Ist 211,5 Std.")).toBe("");
    expect(satzSaeubern("Lohn bleibt immer auf Stufe 1.")).toBe("Lohn bleibt immer auf Stufe 1.");
    expect(faktSaeubern(["Ist", "211,5 Std."])).toEqual(["Ist", NG]);
    expect(faktSaeubern(["wo es hakt", "Bahnhof 3"])).toEqual(["wo es hakt", NG]);
    expect(faktSaeubern(["Hält", "Bahnhof 2 und 3"])).toEqual(["Hält", "Bahnhof 2 und 3"]);
    expect(nameSaeubern("Basis: 53 Ablauf-Modelle")).toBe("Basis: Ablauf-Modelle");
    expect(nameSaeubern("Blockaden: 5 Ebenen, 4 Gründe")).toBe("Blockaden: Ebenen, Gründe");
    expect(nameSaeubern("F1 · Was der Fuhrpark unnötig kostet")).toBe("Was der Fuhrpark unnötig kostet");
    expect(nameSaeubern("Baustelle A (erfunden)")).toBe("Baustelle A");
    expect(nameSaeubern("Bahnhof 4 · Durchgeführt")).toBe("Bahnhof 4 · Durchgeführt");
    expect(NACH.get("abl.nachtrag").reiter.was.satz).toMatch(/^Ablauf „.+“: \d+ Schritte\./);
  });
});

describe("O7 · paie", () => {
  it("la paie est grise, jamais réglable, jamais jouée, son Soll jamais affiché", () => {
    const lohn = ALLE.eintraege.filter((f) => f.lohn);
    expect(lohn.length).toBeGreaterThan(100);
    for (const f of lohn) {
      expect(f.pille, f.id).toBe("Lohn · nur sichtbar");
      expect(f.reiter.einstellen.schluessel, f.id).toBeNull();
      expect(f.reiter.wasWaere.schluessel, f.id).toBeNull();
    }
    const g6 = NACH.get("g6");
    expect(g6.lohn).toBe(true);
    expect(g6.reiter.was.kreis.ziel).toBeNull();
    expect(JSON.stringify(g6.reiter)).not.toMatch(/99/);
    expect(NACH.get("prof.lohn").lohn).toBe(true);
  });
  it("les clés transmises à O5 et O4 nomment le lieu et l'élément", () => {
    expect(NACH.get("g3").reiter.einstellen.schluessel).toEqual({ ort: "g3", element: "g3" });
    const abl = NACH.get("abl.nachtrag");
    expect(abl.reiter.einstellen.schluessel.element).toBe("abl.nachtrag");
    expect(abl.reiter.einstellen.schluessel.ort).toBe(RELEVE.elemente["abl.nachtrag"].heim);
    const z = KATALOG.find((r) => r.art === "aktion" && r.d === "planung");
    expect(NACH.get(`kat:${z.id}`).reiter.einstellen.schluessel).toEqual({ ort: "org.haende", zeile: z.id, bereich: "planung", art: "aktion" });
  });
});

const abschnitt = (f, titel) => f.reiter.passiert.abschnitte.find((a) => a.titel === titel);
describe("O7 · fiche du profil (audit H1 befund-profile.json, contre le code)", () => {
  const BUERO = Object.keys(DROLE_LABEL);
  it("rôle, objectifs, Hebel, vue de départ, « Wo? », Kompass : la source de la prod", () => {
    for (const p of BUERO) {
      const f = NACH.get(`prof.${p}`), fakt = Object.fromEntries(f.reiter.was.fakten);
      expect(fakt.Rolle, p).toBe(PROFIL_REGELKREISE[p].rolle);
      expect(abschnitt(f, "Meine Ziele").eintraege.map((x) => x.text), p).toEqual(PROFIL_REGELKREISE[p].ziele.map((z) => z.text));
      if (HEBEL[p]) expect(abschnitt(f, "Deine Hebel").eintraege.map((x) => x.text), p).toEqual(HEBEL[p].map((h) => h.text));
      expect(f.technik.find(([k]) => k === "Startansicht")[1], p).toBe(DROLE_START[p]);
      expect(fakt["Wo?"], p).toBe(WO_PROFIL[p] || "kein eigener Ort: „Wo?“ steht beim Schritt");
      if (KOMPASS_SCHWERPUNKT[p]) expect(abschnitt(f, "Oben in deiner Liste (Kompass)").anzahl, p).toBe(KOMPASS_SCHWERPUNKT[p].length);
      expect(abschnitt(f, "Deine eigenen Fenster").eintraege.map((x) => x.text), p).toEqual(["Mein Regelkreis", "Mein Zwilling", "Mein digitaler Zwilling", "Cockpit · Mein Teil des Netzes"]);
    }
    expect(PROFIL_REGELKREISE.projektmanager.rolle).toMatch(/Soll/);
    const ziele = BUERO.reduce((n, p) => n + PROFIL_REGELKREISE[p].ziele.length, 0);
    expect(ziele).toBe(44);
  });
  it("écrans propres : état des clés lu, sinon « Stand nicht gelesen »", () => {
    expect(abschnitt(NACH.get("prof.qm"), "Deine eigenen Fenster").eintraege[0].extra).toMatch(/Stand nicht gelesen/);
    const f = lesenFiche({ ...QUELLEN, schalterStand: { "zwilling:profil_regelkreis_1213": true } }, { element: "prof.qm" }).eintraege[0];
    expect(abschnitt(f, "Deine eigenen Fenster").eintraege[0].extra).toBe("Lage · in der Produktion an");
  });
  it("Vertretung : la réglée d'abord, la proposition à côté ; « Getragen von » pour la Leitung seule", () => {
    expect(abschnitt(NACH.get("prof.qm"), "Vertretung").wert).toBe(NICHT_GELESEN);
    const q = { ...QUELLEN, vertretungGesetzt: { qm: "verwaltung", lnb: null }, traeger: { qm: ["Konto A"] } };
    const f = lesenFiche(q, { element: "prof.qm", profil: "chefin" }).eintraege[0], v = abschnitt(f, "Vertretung");
    expect(v.wert).toBe("Verwaltung");
    expect(v.eintraege[0]).toMatchObject({ ziel: "prof.verwaltung", extra: "eingestellt" });
    expect(v.eintraege[1].extra).toBe("Vorschlag der App");
    expect(abschnitt(f, "Getragen von").eintraege).toEqual([{ text: "Konto A" }]);
    expect(abschnitt(lesenFiche(q, { element: "prof.lnb" }).eintraege[0], "Vertretung").wert).toBe("keine eingestellt");
    expect(abschnitt(lesenFiche(q, { element: "prof.qm", profil: "qm" }).eintraege[0], "Getragen von")).toBeUndefined();
  });
  it("pas Lohn et Geld : titre seul, « Bleibt bei dir », jamais cachés, sans Frist", () => {
    const b = abschnitt(NACH.get("prof.lohn"), "Bleibt bei dir");
    expect(b.anzahl).toBeGreaterThan(0);
    for (const x of b.eintraege) { expect(x.extra).toMatch(/Schritt \d+ von \d+ · (Lohn|Geld)$/); expect(x.extra).not.toMatch(/Frist/); }
  });
  it("Lohn : réglages « in der App », jamais ici ; Mitarbeiter et Sakra", () => {
    const l = NACH.get("prof.lohn");
    expect(l.reiter.einstellen.schluessel).toBeNull();
    expect(l.reiter.einstellen.grund).toBe("Lohn stellst du im Lohnbereich ein, nicht hier.");
    expect(l.kurz).toBe("Lohn stellst du im Lohnbereich ein, nicht hier.");
    expect(abschnitt(l, "Sichtbar, nie gespielt")).toBeTruthy();
    expect(abschnitt(NACH.get("prof.mitarbeiter"), "Mein digitaler Zwilling (Karte auf „Heute“)").eintraege.map((x) => x.text)).toEqual(["Schicht", "Fahrt", "Unterkunft", "Material", "Dokumente"]);
    expect(abschnitt(NACH.get("prof.sakra"), "Eine Rolle, kein Profil")).toBeTruthy();
  });
});

// ---------- contre-calcul : « vérifié » = comparé ; « juste » = égal ; « différent » = écart (nommé) ----------
const BILAN = {};
const zaehle = (feld, gleich, id, detail) => {
  const b = (BILAN[feld] = BILAN[feld] || { geprueft: 0, gleich: 0, anders: 0, liste: [] });
  b.geprueft += 1; if (gleich) b.gleich += 1; else { b.anders += 1; b.liste.push(detail ? `${id} (${detail})` : id); }
};
// FOND-V23 §1 : chiffres attendus recalculés sur la copie prod (252 étapes) — Abläufe / étapes par profil
const FOND_V23 = { einsatzleiter: [32, 43], verwaltung: [25, 36], fuhrpark: [16, 26], projektmanager: [12, 25], master: [22, 24], lnb: [10, 23], qm: [12, 22], unterkunft: [10, 18], material: [8, 17], lohn: [13, 15], kraftstoff: [10, 13], fahrgemeinschaft: [4, 4], statistiker: [3, 4], teamleiter: [3, 4], chefin: [0, 0] };

describe("O7 · contre-calcul", () => {
  it("prod : 53 Abläufe, 252 étapes, 9 sans profil ; chiffres par profil = registre FOND-V23", () => {
    const s = MODELLE.ablaeufe.flatMap((a) => a.schritte);
    expect(MODELLE.ablaeufe.length).toBe(53);
    expect(s.length).toBe(252);
    expect(s.filter((x) => !x.profil && !(x.teile && x.teile.length)).length).toBe(9);
    for (const [p, [na, ns]] of Object.entries(FOND_V23)) {
      const r = profilSchritte(MODELLE.ablaeufe, p);
      zaehle("profil ↔ FOND-V23 (prod)", r.ablaeufe.length === na && r.schritte.length === ns, p, `${r.ablaeufe.length}/${r.schritte.length} gegen ${na}/${ns}`);
      const f = NACH.get(`prof.${p}`).reiter.passiert.abschnitte[0];
      if (p !== "lohn") expect(f.anzahl, p).toBe(ns);
    }
    expect(BILAN["profil ↔ FOND-V23 (prod)"].anders).toBe(0);
  });
  it("lignes du catalogue : destinataires et canal = maquette ; texte = KATALOG-1213 de la prod", () => {
    const m = new Map(MAQ.kat.map((z) => [z.id, z]));
    for (const z of KATALOG) {
      const f = NACH.get(`kat:${z.id}`), mz = m.get(z.id);
      const wer = f.reiter.passiert.abschnitte[0].eintraege.map((x) => x.ziel.slice(5)).filter((p) => p !== "mitarbeiter" && p !== "sakra");
      zaehle("ligne · destinataires", JSON.stringify(wer) === JSON.stringify(mz.wer.filter((p) => p !== "mitarbeiter" && p !== "sakra")), z.id);
      zaehle("ligne · canal", kanalVon(z) === mz.kanal, z.id);
    }
    expect(BILAN["ligne · destinataires"].anders).toBe(0);
    expect(BILAN["ligne · canal"].anders).toBe(0);
  });
  it("signaux : nom = texte de entscheidungen.js ; maquette identique", () => {
    for (const [r, t] of Object.entries(MAQ.sig)) {
      if (!SIGNAL_TEXTE[r]) { zaehle("signal · nom", false, r, "pas de règle dans entscheidungen.js"); continue; }
      zaehle("signal · nom", NACH.get(`sig.${r}`).name === t && t === SIGNAL_TEXTE[r], r);
    }
    // les 4 protégés (FOND-V23 §3, contrôlé contre le code) : 9 · 4 · 3 · 4 profils
    const GESCH = { abwesenheit_offen: ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "verwaltung", "lohn", "qm"], lohn_ist_abweichung: ["master", "chefin", "lohn", "qm"], monat_nicht_abschliessbar: ["master", "chefin", "lohn", "qm"], lohn_abrechnung_ungesehen: ["master", "chefin", "teamleiter"] };
    for (const [r, soll] of Object.entries(GESCH)) {
      const f = NACH.get(`sig.${r}`).reiter.passiert.abschnitte[0];
      expect(f.geschuetzt).toBe(true);
      zaehle("signal protégé · destinataires (écran cible)", JSON.stringify(f.eintraege.map((x) => x.ziel.slice(5)).sort()) === JSON.stringify([...soll].sort()), r);
    }
    expect(BILAN["signal protégé · destinataires (écran cible)"].anders).toBe(0);
    expect(GESCHUETZT_STANDARD).toEqual([...E.ZWILLING_GESCHUETZT]);
    for (const [r, a] of Object.entries(REGEL_ANKER)) if (NACH.has(`sig.${r}`) && !E.ZWILLING_GESCHUETZT.includes(r)) {
      const z = KATALOG.find((x) => x.id === a.id), f = NACH.get(`sig.${r}`).reiter.passiert.abschnitte[0];
      zaehle("signal · destinataires (REGEL_ANKER → catalogue)", f.anzahl === [...new Set((z.v || []).map((p) => (p === "cockpit" ? "chefin" : p)))].length, r);
    }
    expect(BILAN["signal · destinataires (REGEL_ANKER → catalogue)"].anders).toBe(0);
  });
  it("profils : la maquette contre la prod (étapes, Abläufe, Bahnhöfe, lignes reçues)", () => {
    for (const p of MAQ.profil || Object.keys(MAQ.prof)) {
      const mp = MAQ.prof[p], r = profilSchritte(MODELLE.ablaeufe, p);
      zaehle("profil · étapes (maquette)", mp.schritte === r.schritte.length, p, `maquette ${mp.schritte}, prod ${r.schritte.length}`);
      zaehle("profil · Abläufe (maquette)", [...mp.ablaeufe].sort().join() === [...r.ablaeufe].sort().join(), p, `maquette ${mp.ablaeufe.length}, prod ${r.ablaeufe.length}`);
      const bh = Object.entries(BAHNHOF).filter(([, b]) => b.halter.includes(p)).map(([n]) => +n);
      zaehle("profil · Bahnhöfe (maquette)", JSON.stringify(bh) === JSON.stringify(mp.bahnhoefe), p, `maquette ${mp.bahnhoefe}, concept ${bh}`);
      zaehle("profil · nom (roles.js)", NACH.get(`prof.${p}`).name === PROFIL_NAMEN[p], p);
      expect(zeilenAn(KATALOG, p)).not.toBeNull();
    }
    expect(BILAN["profil · nom (roles.js)"].anders).toBe(0);
  });
  it("Abläufe : nom et nombre d'étapes = prod ; la maquette comparée", () => {
    for (const [id, a] of Object.entries(MAQ.abl)) {
      const pm = MODELLE.ablaeufe.find((x) => x.id === id), f = NACH.get(`abl.${id}`);
      expect(f.name).toBe(pm.name);
      zaehle("Ablauf · nom (maquette)", a.name === pm.name, id, `maquette „${a.name}“`);
      zaehle("Ablauf · étapes (maquette)", a.schritte === pm.schritte.length, id, `maquette ${a.schritte}, prod ${pm.schritte.length}`);
      expect(f.reiter.passiert.abschnitte[0].anzahl).toBe(pm.schritte.length);
      const ohne = pm.schritte.filter((s) => !s.profil && !(s.teile && s.teile.length)).length;
      expect(f.reiter.passiert.abschnitte[0].eintraege.filter((x) => x.wer === "Träger der Funktion an diesem Tag").length).toBe(ohne);
    }
  });
  it("registre « point dessiné → moteur réel » : le fichier existe dans la prod et nomme la fonction", () => {
    const cache = new Map();
    for (const id of ELEMENT_IDS) {
      const m = RELEVE.elemente[id].motor; if (!m || !m.datei) continue;
      if (/katalogModelle-1204/.test(m.datei)) { zaehle("registre · source interdite remplacée par profilVerteilungV2", false, id); continue; }
      const d = m.datei.split(/[ #·]/)[0];
      const paieDatei = istPaieName(d);   // C3 K-BANCS-ATTRAPE 19.12 : un fichier de PAIE n'est jamais lu (présence par stat seul ; « nom dans le fichier » : NON PROUVÉ)
      if (!cache.has(d)) cache.set(d, fs.existsSync(path.join(WURZEL, d)) && fs.statSync(path.join(WURZEL, d)).isFile() ? (paieDatei ? "" : fs.readFileSync(path.join(WURZEL, d), "utf8")) : null);
      const text = cache.get(d);
      zaehle("registre · fichier présent", text != null, id, d);
      if (paieDatei) continue;
      // les noms de code de la colonne « funktion » (camelCase, snake_case, MAJUSCULES) : au moins un se trouve dans le fichier
      const woerter = (String(m.funktion || "").match(/[A-Za-z_$][A-Za-z0-9_$]*/g) || []).filter((w) => /[a-z][A-Z]|_|^[A-Z]{2,}/.test(w) && w.length > 3);
      if (text != null && woerter.length) zaehle("registre · nom dans le fichier", woerter.some((w) => text.includes(w)), id, `${woerter[0]} @ ${d}`);
    }
    expect(BILAN["registre · fichier présent"].geprueft).toBeGreaterThan(1000);
  });
  it("la source interdite (katalogModelle-1204) n'apparaît dans aucune fiche", () => {
    const s = JSON.stringify(ALLE.eintraege);
    expect(s).not.toMatch(/katalogModelle-1204/);
  });
  it("bilan « vérifié / juste / différent »", () => {
    const zeilen = Object.entries(BILAN).map(([k, b]) => `${k}: vérifié ${b.geprueft} · juste ${b.gleich} · différent ${b.anders}${b.anders ? ` → ${b.liste.slice(0, 12).join("; ")}${b.liste.length > 12 ? " …" : ""}` : ""}`);
    const total = Object.values(BILAN).reduce((s, b) => ({ g: s.g + b.geprueft, j: s.j + b.gleich, d: s.d + b.anders }), { g: 0, j: 0, d: 0 });
    zeilen.push(`TOTAL: vérifié ${total.g} · juste ${total.j} · différent ${total.d}`);
    if (process.env.O7_BILAN) fs.writeFileSync(process.env.O7_BILAN, `${zeilen.join("\n")}\n`);
    console.log(zeilen.join("\n"));
    expect(total.g).toBeGreaterThan(5000);
  });
});
