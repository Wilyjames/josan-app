// ============================================================
//  PLANSPIEL · WENN-EINS P1 (C2, 22.12.2026, clé planspiel:wenn_eins_1222) — une entrée, des événements COMBINÉS.
//   ① la clé : AUS → la Probe d'hier (wennSim sans `liste`), rien d'autre ; AN → l'entrée unique, même sans l'ancienne clé ;
//   ② le défaut de l'ancien moteur, prouvé : une SAKRA libre et qualifiée existe, `ausfall()` ne la trouve pas ; ici oui ;
//   ③ valeurs calculées À LA MAIN sur une semaine inventée (tableau ci-dessous), chaque question, puis la combinaison
//      « 3 malades + 1 panne + 1 nouvel Auftrag » ;
//   ④ « vorher » = le verdict que l'app affiche (echteVerdikte), Schicht par Schicht ; un seul véhicule = fahrzeugWeg() ;
//   ⑤ rien n'est écrit : état gelé en profondeur ; ni le cache de `lauf` ni son compteur ne bougent ;
//   ⑥ non lu → « nicht gelesen », question fermée ; ce qui a déjà commencé n'est pas joué ;
//   ⑦ l'écran : 7 questions, événements retirables, TT.MM.JJJJ, aucun id, aucun <select>, px seulement 1px ;
//   ⑧ la ville : mots sans chiffre ; la liste sans Hebel sans effet ni phrase fausse, Lohn reste.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { echtStand } from "../../../v2/anschluss/__tests__/_echtWelt.js";
import { echteVerdikte, _laufLeeren, _laufZaehler } from "../../../v2/anschluss/echt.js";
import * as ALT from "../../../v2/ansicht/szenarienEcht/modell.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { berlinMinuten } from "../../../v2/kern/zeit.js";
import * as M from "../wennEinsModell1222.js";
import { WENN_EINS_SCHALTER, wennEinsAn, listeOhneLeeres, stadtMarkenEins, gruppenWort } from "../wennEins1222.js";
import { wennSimAnlegen } from "../wennSimulation1221.js";
import { WennEins } from "../WennEins1222.jsx";
import { weltStand, H, P, LESER, leserMit } from "./_wennEinsWelt.js";

const lies = (p) => fs.readFileSync(path.resolve(__dirname, "../../../../..", p), "utf8");
const tief = (o) => { Object.freeze(o); Object.values(o).forEach((v) => { if (v && typeof v === "object" && !Object.isFrozen(v)) tief(v); }); return o; };
const basis = (st = weltStand(), o = {}) => M.basisLesen(st, { heute: H, profil: "chefin", leser: LESER, ...o });
const kurz = (r) => r.zeilen.map((z) => [z.wo, z.vorher, z.nachher, z.weg.join("+"), z.ersatz.join("+"), z.fehlt.join("+")]);
const person = (k) => M.ereignis("person", P[k]);
const auftrag = (tag, von, bis, posten, fahrzeug = false) => M.ereignis("auftrag", `${tag}|${von}|${JSON.stringify(posten)}`, { tag, uhr: { von, bis }, posten, fahrzeug });
//  la Sperre du serveur AN (comme en prod) : une personne sans le titre n'est jamais proposée
const karte = (k) => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein", ...k }));
beforeEach(() => { karte(); _laufLeeren(); }); afterEach(() => { schalterLeserSetzen(null); _laufLeeren(); });

describe("① la clé", () => {
  it("« an » strict ; AUS : la Probe d'hier, sans `liste`", () => {
    expect(WENN_EINS_SCHALTER).toBe("planspiel:wenn_eins_1222");
    for (const w of [false, undefined, "an", 1]) expect(wennEinsAn(() => w)).toBe(false);
    expect(wennEinsAn(() => { throw new Error("x"); })).toBe(false);
    expect(wennEinsAn(() => true)).toBe(true);
    const alt = {}; wennSimAnlegen(alt, { an: () => true, einsAn: () => false });
    expect(Object.keys(alt.wennSim)).toEqual(["merk", "montieren"]);
    const nichts = {}; wennSimAnlegen(nichts, { an: () => false, einsAn: () => false }); expect("wennSim" in nichts).toBe(false);
    const neu = {}; wennSimAnlegen(neu, { an: () => false, einsAn: () => true }); expect(typeof neu.wennSim.liste).toBe("function"); expect(Object.keys(neu)).toEqual([]);
  });
});

describe("② l'ancien moteur ne trouve jamais de remplaçant dans la semaine lue", () => {
  it("SA-1 malade, SA-3 libre et qualifiée : ausfall() dit « nicht möglich », WENN-EINS trouve SA-3", () => {
    const st = weltStand(), w = ALT.wocheLesen(st, { heute: H, profil: "chefin" });
    const alt = ALT.ausfall(w, P.SA1); expect(alt.zeilen.length).toBe(1); expect(alt.zeilen[0].ersatz).toBe(null);
    const r = M.durchspielen(basis(st), [person("SA1")]);
    expect(kurz(r)).toEqual([["Nord", "zu_bestaetigen", "zu_bestaetigen", "Anna SA-1", "Carla SA-3", ""]]);
  });
});

describe("③ valeurs à la main (voir le tableau de _wennEinsWelt.js)", () => {
  it("SI-1 malade : Nord sans SI (SI-2 et SI-3 tiennent Süd et Ost la même nuit) → 1 Schicht, 2 × 8 = 16 Std.", () => {
    const r = M.durchspielen(basis(), [person("SI1")]);
    expect(kurz(r)).toEqual([["Nord", "zu_bestaetigen", "nicht_moeglich", "Bernd SI-1", "", "1 × 100 SI"]]);
    expect([r.vorher.nichtMoeglich, r.nachher.nichtMoeglich, r.nachher.stundenNichtMoeglich]).toEqual([0, 1, "16 Std."]);
    expect(r.unveraendert).toBe(3);
  });
  it("SI-1 malade + Ost weg : SI-3 devient libre et reprend Nord", () => {
    const r = M.durchspielen(basis(), [person("SI1"), M.ereignis("baustelle", "Ost")]);
    expect(kurz(r)).toEqual([["Nord", "zu_bestaetigen", "zu_bestaetigen", "Bernd SI-1", "Detlef SI-3", ""], ["Ost", "zu_bestaetigen", "entfaellt", "", "", ""]]);
    expect(r.zeilen[1].frei).toEqual(["Detlef SI-3"]);
    expect([r.vorher.stunden, r.nachher.stunden]).toEqual(["56 Std.", "48 Std."]);
  });
  it("Fahrzeug F1 weg : F2 est libre → Süd roule avec F2 ; F1 et F2 weg → nicht möglich", () => {
    const eins = M.durchspielen(basis(), [M.ereignis("fahrzeug", "F1")]);
    expect(eins.zeilen.map((z) => [z.wo, z.nachher, z.fahrzeug])).toEqual([["Süd", "zu_bestaetigen", "XX-2"]]);
    const zwei = M.durchspielen(basis(), [M.ereignis("fahrzeug", "F1"), M.ereignis("fahrzeug", "F2")]);
    expect(kurz(zwei)).toEqual([["Süd", "zu_bestaetigen", "nicht_moeglich", "", "", "1 × Fahrzeug"]]);
  });
  it("Neuer Auftrag, même nuit, 1 SA : Carla SA-3 ; 2 SA : une seule libre → nicht möglich, l'existant reste intact", () => {
    const eins = M.durchspielen(basis(), [auftrag("2026-12-15", "22:00", "06:00", [{ funktion: "150", anzahl: 1 }])]);
    expect(kurz(eins)).toEqual([["Neuer Auftrag", "neu", "zu_bestaetigen", "", "Carla SA-3", ""]]);
    const zwei = M.durchspielen(basis(), [auftrag("2026-12-15", "22:00", "06:00", [{ funktion: "150", anzahl: 2 }])]);
    expect(kurz(zwei).map((z) => z.slice(0, 3))).toEqual([["Neuer Auftrag", "neu", "nicht_moeglich"]]);
    expect(zwei.zeilen[0].fehlt).toEqual(["1 × 150 SA"]);
  });
  it("11 Std. de repos : Auftrag du mercredi 06:00–14:00 pour 1 SI, les 3 SI finissent leur nuit à 06:00 → nicht möglich", () => {
    const r = M.durchspielen(basis(), [auftrag("2026-12-16", "06:00", "14:00", [{ funktion: "100", anzahl: 1 }])]);
    expect(kurz(r).map((z) => [z[0], z[2], z[5]])).toEqual([["Neuer Auftrag", "nicht_moeglich", "1 × 100 SI"]]);
  });
  it("Nachweis : le SAKRA de SA-1 expire → la règle de l'app (non bloquant, à confirmer) ; bei Sperre im Dossier läuft der Ersatz", () => {
    const b = basis(), a = M.auswahl(b, "nachweis");
    expect(a.eintraege.map((x) => x.name)).toContain("Anna SA-1 · 150 SA");
    const k = M.kopieMit(b, [M.ereignis("nachweis", `${P.SA1}|150`)]), vor = b.ressource.get(P.SA1), nach = k.welt.personal.ressourcen.find((x) => x.id === P.SA1);
    expect(vor.eigenschaften.funktionen["150"].abgelaufen).toEqual([]);
    const ab = berlinMinuten("2026-12-15"); expect(nach.eigenschaften.funktionen["150"].abgelaufen.some((s) => s.von === ab)).toBe(true);
    expect(nach.eigenschaften.funktionen["150"].gueltig.some((s) => s.von >= ab)).toBe(false);
  });
  it("Bett : la maison de Süd fällt weg → 2 Personen ohne Bett in der Nacht zum 16.12.", () => {
    const r = M.durchspielen(basis(), [M.ereignis("bett", "U1")]);
    expect(r.zeilen.map((z) => z.wo)).toEqual(["Süd"]); expect(r.zeilen[0].fehlt).toEqual(["2 × Bett"]);
    expect(r.zeilen[0].ursachen).toEqual(["bett:U1"]);
  });
  it("Frist : il est 12:00, Nord commence à 22:00 (10 Std.) — 6 Std. de Vorlauf passent (bis 16:00), 12 Std. non (10:00 schon vorbei)", () => {
    const jetzt = berlinMinuten("2026-12-15", "12:00"), b = basis(weltStand(), { jetzt });
    const ok = M.durchspielen(b, [person("SA1"), M.ereignis("frist", 6)]), zu = M.durchspielen(b, [person("SA1"), M.ereignis("frist", 12)]);
    const n = (r) => r.zeilen.find((z) => z.wo === "Nord");
    expect(n(ok).nachher).toBe("zu_bestaetigen"); expect(n(ok).entscheidung).toMatchObject({ vorbei: false, text: "Di 15.12.2026, 16:00 Uhr" });
    expect(n(zu).nachher).toBe("nicht_moeglich"); expect(n(zu).entscheidung).toMatchObject({ vorbei: true, text: "Di 15.12.2026, 10:00 Uhr" });
  });
  it("COMBINAISON : 3 malades (SI-1, SA-1, SA-2) + F1 en panne + Auftrag 1 SA la même nuit", () => {
    // SA restantes : SA-3 seule. SI-1 absent : Nord (SI+SA) perd son SI sans remplaçant → équipe impossible, SA-3 y serait perdue.
    // Süd (SI-2 + SA-2 malade) : SA-3 la complète (existant protégé avant l'Auftrag), F2 remplace F1. Auftrag : plus de SA.
    const r = M.durchspielen(basis(), [person("SI1"), person("SA1"), person("SA2"), M.ereignis("fahrzeug", "F1"), auftrag("2026-12-15", "22:00", "06:00", [{ funktion: "150", anzahl: 1 }])]);
    const z = Object.fromEntries(r.zeilen.map((x) => [x.wo, x]));
    expect(Object.keys(z).sort()).toEqual(["Neuer Auftrag", "Nord", "Süd"]);
    expect([z.Nord.nachher, z["Süd"].nachher, z["Neuer Auftrag"].nachher]).toEqual(["nicht_moeglich", "zu_bestaetigen", "nicht_moeglich"]);
    expect(z["Süd"].ersatz).toEqual(["Carla SA-3"]); expect(z["Süd"].fahrzeug).toBe("XX-2");
    expect(z["Süd"].ursachen).toEqual([`person:${P.SA2}`, "fahrzeug:F1"]);
    expect([r.nachher.nichtMoeglich, r.nachher.stundenNichtMoeglich]).toEqual([2, "24 Std."]);   // Nord 16 + Auftrag 8
  });
  it("les mêmes valeurs avec les clés de calcul de la prod (recherche rapide, permis réels, tous les domaines)", () => {
    karte({ "concept:v2_perf_1219": "an", "fix:v2_fahrer_echt_1219": "an", "concept:v2_domaenen_alle_1219": "an", "hotfix:abdeckung_1214": "an" }); _laufLeeren();
    const r = M.durchspielen(basis(), [person("SI1"), person("SA1"), person("SA2"), M.ereignis("fahrzeug", "F1"), auftrag("2026-12-15", "22:00", "06:00", [{ funktion: "150", anzahl: 1 }])]);
    expect(r.zeilen.map((z) => [z.wo, z.nachher, z.ersatz.join()]).sort()).toEqual([["Neuer Auftrag", "nicht_moeglich", ""], ["Nord", "nicht_moeglich", ""], ["Süd", "zu_bestaetigen", "Carla SA-3"]]);
  });
  it("la réserve du moteur sur un remplaçant est dite : SA-3 n'a pas déclaré sa disponibilité", () => {
    const st = weltStand(); delete st.verf[P.SA3]["2026-12-15"];
    expect(M.durchspielen(basis(st), [person("SA1")]).zeilen[0].vorbehalt).toEqual(["Carla SA-3: Verfügbarkeit nicht erklärt"]);
  });
  it("effet croisé : SA-3 remplace SA-2 à Süd, mais n'a pas de lit dans la maison pleine → 1 Bett fehlt", () => {
    const r = M.durchspielen(basis(), [person("SA2")]);
    expect(r.zeilen.map((z) => [z.wo, z.ersatz.join(), z.fehlt.join()])).toEqual([["Süd", "Carla SA-3", "1 × Bett"]]);
  });
  it("l'ordre des événements ne change rien ; deux fois le même = une fois", () => {
    const E = [person("SI1"), person("SA2"), M.ereignis("fahrzeug", "F1")], b = basis();
    expect(kurz(M.durchspielen(b, E))).toEqual(kurz(M.durchspielen(b, [...E].reverse())));
    expect(M.umschalten(E, person("SI1"))).toEqual(E.slice(1));
    expect(M.umschalten([M.ereignis("frist", 6)], M.ereignis("frist", 12))).toEqual([M.ereignis("frist", 12)]);
  });
});

describe("④ ⑤ ⑥ même vérité que l'app, rien d'écrit, rien d'inventé", () => {
  it("« vorher » = echteVerdikte ; un véhicule seul = les mêmes dégradations que fahrzeugWeg()", () => {
    const st = weltStand(), V = echteVerdikte(st, { heute: H }), r = M.durchspielen(basis(st), [person("SI1"), M.ereignis("fahrzeug", "F1"), M.ereignis("fahrzeug", "F2")]);
    expect(r.zeilen.length).toBeGreaterThan(1);
    for (const z of r.zeilen) expect(z.vorher).toBe(V.find((v) => v.engagementId === z.id).zustand);
    const nurF2 = { ...weltStand() }; nurF2.fuhrpark = { ...nurF2.fuhrpark, fahrzeuge: nurF2.fuhrpark.fahrzeuge.slice(0, 1) };
    const alt = ALT.fahrzeugWeg(nurF2, "F1", { heute: H }), neu = M.durchspielen(basis(nurF2), [M.ereignis("fahrzeug", "F1")]);
    expect(alt.zeilen.length).toBe(1); expect(neu.zeilen.map((z) => [z.wo, z.wann, z.nachher])).toEqual(alt.zeilen.map((z) => [z.wo, z.wann, z.zustand]));
  });
  it("état gelé inchangé ; le cache et le compteur de lauf ne bougent pas", () => {
    const st = tief(weltStand()), avant = JSON.stringify(st), n = _laufZaehler();
    M.durchspielen(basis(st), [person("SI1"), M.ereignis("nachweis", `${P.SA1}|150`), M.ereignis("bett", "U1"), M.ereignis("baustelle", "Ost")]);
    expect(JSON.stringify(st)).toBe(avant); expect(_laufZaehler()).toBe(n);
  });
  it("asynchrone (Worker) = dans la page", async () => {
    const { gesamtPruefen } = await import("../../../v2/szenario/gesamt.js");
    const E = [person("SI1"), M.ereignis("fahrzeug", "F1")];
    expect(await M.durchspielenAsync(basis(), E, async (w) => gesamtPruefen(JSON.parse(JSON.stringify(w))))).toEqual(M.durchspielen(basis(), E));
  });
  it("sources absentes : « nicht gelesen », jamais une liste vide qui ferait croire à zéro", () => {
    const st = weltStand(); delete st.fuhrpark; delete st.unterkuenfte; st.qualis = null; const b = basis(st);
    for (const art of ["fahrzeug", "bett", "nachweis"]) { const a = M.auswahl(b, art); expect(a.gelesen, art).toBe(false); expect(a.grund, art).toMatch(/nicht gelesen/); }
    for (const s of [null, {}, { weeks: [] }]) expect(M.basisLesen(s, { heute: H, leser: LESER }).gelesen).toBe(false);
  });
  it("mercredi 10:00 : les nuits du mardi sont passées, elles ne sont ni proposées ni jouées", () => {
    const b = basis(weltStand(), { heute: "2026-12-16", jetzt: berlinMinuten("2026-12-16", "10:00") });
    expect(M.auswahl(b, "baustelle").eintraege.map((x) => x.name)).toEqual(["West"]);
    expect(M.auftragVorgaben(b).tage[0].name).toBe("Mi 16.12.2026");
    expect(M.durchspielen(b, [person("SI1")]).zeilen).toEqual([]);
  });
  it("la semaine montrée est finie : la suivante est prise ; on peut en choisir une autre", () => {
    const st = weltStand(), w2 = JSON.parse(JSON.stringify(st.week)); w2.tag = "KW52-2026"; w2.monday = "2026-12-20T23:00:00.000Z"; st.weeks = [st.week, w2];
    const jetzt = berlinMinuten("2026-12-22", "09:00"), b = basis(st, { heute: "2026-12-22", jetzt });
    expect(b.von).toBe("2026-12-21"); expect(b.wochen.map((x) => x.name)).toEqual(["21.12.2026 – 27.12.2026"]);
    const mi = basis(st, { montag: "2026-12-21" }); expect(mi.von).toBe("2026-12-21"); expect(mi.wochen.length).toBe(2); expect(basis(st).von).toBe("2026-12-14");
  });
  it("une double affectation déjà dans le plan ne bloque plus le calcul : elle est dite", () => {
    const b = M.basisLesen(echtStand(), { heute: "2026-12-14", profil: "chefin", leser: LESER }), r = M.durchspielen(b, [M.ereignis("person", "e05")]);
    expect(r.fehler).toBeUndefined(); expect(r.hinweise.join()).toMatch(/doppelt eingeteilt/);
  });
});

describe("⑦ l'écran", () => {
  const html = (o = {}) => renderToStaticMarkup(createElement(WennEins, { stand: weltStand(), heute: H, jetzt: berlinMinuten(H), profil: "chefin", leser: LESER, ...o }));
  const ohneCss = (h) => h.replace(/<style>[\s\S]*?<\/style>/, "");
  it("7 questions d'abord, aucun résultat avant un événement", () => {
    const h = html(); expect((h.match(/data-we-frage=/g) || []).length).toBe(7);
    for (const f of M.FRAGEN) expect(h).toContain(f.frage);
    expect(h).not.toContain("data-we-ergebnis"); expect(h).not.toMatch(/<select/);
  });
  it("événements et résultat gardés par l'hôte : lisibles, sans id technique", () => {
    const st = weltStand(), jetzt = berlinMinuten(H), merk = {}; html({ stand: st, merk });
    const E = [person("SI1"), person("SA2"), M.ereignis("fahrzeug", "F1"), M.ereignis("bett", "U1"), M.ereignis("frist", 24)], b = merk.basis.b;
    merk.ereignisse = E; merk.frage = "person"; merk.ergebnis = { b, s: E.map((e) => e.id).join("§"), r: M.durchspielen(b, E) };
    const h = ohneCss(html({ stand: st, merk, jetzt }));
    expect((h.match(/aria-label="Entfernen:/g) || []).length).toBe(5); expect(h).toContain("data-we-ergebnis"); expect(h).toContain("Alles zurücksetzen");
    expect(h).toMatch(/Di 15\.12\.2026/); expect(h).toContain("deine Annahme");
    expect(h.replace(/<[^>]*>/g, " ")).not.toMatch(/KW51|v2·|\bp0\d\b|\bF1\b|\bU1\b|wenn-neu|undefined|null|NaN|\[object/);
  });
  it("sans semaine lue : « nicht gelesen », aucune question ; les noms : Mitarbeiter ne voit que « eine Person »", () => {
    expect(html({ stand: null })).toMatch(/Wochenplan: nicht gelesen/); expect(html({ stand: null })).not.toContain("data-we-frage");
    const h = ohneCss(html({ profil: "mitarbeiter", merk: { frage: "person" } })); expect(h).toContain("eine Person"); expect(h).not.toMatch(/Anna|Bernd/);
  });
  it("deux blocs voisins n'ont jamais la même clé React : sinon l'ancien résultat reste sous le nouveau après une relecture", () => {
    const schluessel = [...lies("src/modules/planspiel1215/host/WennEins1222.jsx").matchAll(/<(?:Zusatz|Hier|Ergebnis|AuftragNachweis) key=\{([^ ]*(?: \$\{sig\}`)?)\}/g)].map((x) => x[1]);
    expect(schluessel.length).toBeGreaterThanOrEqual(2); expect(new Set(schluessel).size).toBe(schluessel.length);
  });
  it("source : pas de <select>, px seulement 1px, aucun supabase, aucun lookbehind, la porte n'importe pas la V2", () => {
    for (const f of ["wennEins1222.js", "wennEinsModell1222.js", "WennEins1222.jsx"]) {
      const s = lies(`src/modules/planspiel1215/host/${f}`);
      expect(s, f).not.toMatch(/<select[\s>]/); expect(s, f).not.toMatch(/supabase/i); expect(s, f).not.toMatch(/\(\?<[=!]/);
      expect((s.match(/\d*\.?\d+px/g) || []).filter((x) => x !== "1px"), f).toEqual([]);
    }
    expect(lies("src/modules/planspiel1215/host/wennEins1222.js")).not.toMatch(/from "[^"]*\/v2\//);
  });
});

describe("⑧ la ville", () => {
  it("étiquettes en mots, par profil concerné et Projekt der Woche", () => {
    const r = M.durchspielen(basis(), [person("SI1"), M.ereignis("fahrzeug", "F1"), M.ereignis("baustelle", "Ost")]);
    const m = stadtMarkenEins(r, [{ name: "Nord" }, { name: "Süd" }, { name: "Ost" }]);
    expect(m.karte["bs.B"]).toEqual(["Probe: Ersatz gefunden", "gold"]); expect(m.karte["bs.C"]).toEqual(["Probe: fällt weg", "rot"]);
    expect(m.karte["prof.fuhrpark"]).toEqual(["Probe: Ersatz gefunden", "gold"]);
    for (const [t] of Object.values(m.karte)) expect(t).not.toMatch(/\d/);
    expect(stadtMarkenEins(null)).toBe(null); expect(stadtMarkenEins({ ereignisse: [], zeilen: [] })).toBe(null); expect(gruppenWort([])[0]).toBe("Probe: nicht betroffen");
  });
  it("la liste : les Hebel sans effet et la phrase devenue fausse partent, Lohn et les Vertretungen restent ; AUS : même tableau", () => {
    const E = [{ art: "vertretung" }, { art: "hebel" }, { art: "machbarkeit", grau: true }, { art: "lohn", grau: true }];
    const r = listeOhneLeeres({ stand: 1, eintraege: E, nichtGemessen: [{ id: "hebel:master:x:wirkung" }, { id: "vertretung:matrix" }] });
    expect(r.eintraege.map((e) => e.art)).toEqual(["vertretung", "lohn"]); expect(r.nichtGemessen.map((x) => x.id)).toEqual(["vertretung:matrix"]); expect(r.stand).toBe(1);
    const p = lies("docs/planspiel-1215/plan/p1b-app.js");
    expect(p).toContain("A.wennSim && A.wennSim.liste ? A.wennSim.liste(r) : r;");
    expect(lies("src/modules/planspiel1215/host/planspiel.gen.js")).toContain("A.wennSim.liste(r) : r;");
  });
});

describe("⑨ les droits : le filtre de la V2 (anschluss/sicht.js), le même que Lage et Wochenplan", () => {
  it("sans droit « plan » ou sans lecteur : rien n'est calculé, l'écran dit pourquoi", () => {
    for (const leser of [null, undefined, leserMit(["plan"])]) expect(M.basisLesen(weltStand(), { heute: H, leser }).gelesen).toBe(false);
    const h = renderToStaticMarkup(createElement(WennEins, { stand: weltStand(), heute: H, jetzt: berlinMinuten(H), profil: "teamleiter", leser: leserMit(["plan"]) }));
    expect(h).toContain("Keine Berechtigung für den Wochenplan"); expect(h).not.toContain("Nord"); expect(h).not.toContain("data-we-frage");
  });
  it("sans Fuhrpark, Unterkunft ou Verwaltung : la question est fermée et le détail ne sort pas", () => {
    const b = basis(weltStand(), { leser: leserMit(["fuhrpark", "unterkunft", "verwaltung", "personalakte"]) });
    expect(M.auswahl(b, "fahrzeug")).toEqual({ gelesen: false, grund: "Fuhrpark: keine Berechtigung.", eintraege: [] });
    expect(M.auswahl(b, "bett").grund).toBe("Unterkünfte: keine Berechtigung."); expect(M.auswahl(b, "nachweis").grund).toBe("Qualifikationen: keine Berechtigung.");
    expect(M.auftragVorgaben(b).fahrzeugZu).toBe("Fuhrpark: keine Berechtigung.");
    // le manque d'un véhicule reste compté (l'état est le même), son détail non
    const st = weltStand(); st.fuhrpark = { ...st.fuhrpark, fahrzeuge: [] };
    const r = M.durchspielen(basis(st, { leser: leserMit(["fuhrpark"]) }), [M.ereignis("person", P.SA2)]), s = r.zeilen.find((z) => z.wo === "Süd");
    expect(JSON.stringify(s.fehlt)).not.toMatch(/XX-|Sitz|Schein/);
  });
  it("un chantier caché (concept:v2_sicht_baustelle_1220) n'est ni proposé ni montré, mais il est compté et on le dit", () => {
    const b = basis(); b.sichtbar = (o) => o !== "Süd"; b.gezeigt = b.offeneBedarfe.filter((x) => b.sichtbar(x.baustelle)); b.wahl = null;
    expect(M.auswahl(b, "baustelle").eintraege.map((x) => x.name)).toEqual(["Nord", "Ost", "West"]);
    const r = M.durchspielen(b, [M.ereignis("person", P.SA2)]);
    expect(JSON.stringify(r)).not.toContain("Süd"); expect(r.vorher.stunden).toBe("40 Std."); expect(r.hinweise.join(" ")).toContain("mitgerechnet, aber nicht gezeigt");
  });
});

describe("⑩ la ville repeint le tiroir : le bloc est déplacé, jamais recréé", () => {
  it("wennSimAnlegen : un nœud à lui, remis dans le nouveau conteneur ; démonté à la fermeture seulement", () => {
    const h = lies("src/modules/planspiel1215/host/wennSimulation1221.js");
    expect(h).toContain("if (eins) { einsMontieren(el); return; }"); expect(h).toContain("if (knoten && knoten.parentNode === el) return;");
    // un faux DOM minimal : deux conteneurs successifs, le même nœud
    const el = () => ({ kinder: [], closest: () => null, appendChild(k) { k.parentNode = this; this.kinder.push(k); } }), alt = globalThis.document; let n = 0;
    globalThis.document = { createElement: () => { n += 1; return { isConnected: true, addEventListener() {}, remove() { this.weg = true; } }; }, activeElement: null };
    try {
      const app = {}; wennSimAnlegen(app, { an: () => false, einsAn: () => true }); const a = el(), b = el();
      app.wennSim.montieren(a); app.wennSim.montieren(a); app.wennSim.montieren(b); expect(n).toBe(1); expect(a.kinder[0]).toBe(b.kinder[0]);
      app.wennSim.montieren(null); expect(a.kinder[0].weg).toBe(true); app._profil = "chefin"; app.wennSim.montieren(el()); expect(n).toBe(2); app.wennSim.montieren(null);
    } finally { globalThis.document = alt; }
  });
});
