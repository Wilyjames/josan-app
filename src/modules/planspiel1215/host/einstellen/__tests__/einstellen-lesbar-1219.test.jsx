// ============================================================
//  ROUGES · 19.12.2026 — banc du HOTFIX fix:planspiel_einstellen_lesbar_1219 (AUS) : les lignes « Zuständige Funktion » d'un
//  signal (netz.signal.<regel>.zuordnung) dans l'onglet « Einstellen » du Planspiel. Lignes LUES dans le catalogue généré
//  (planspiel.gen.js) ; Stamm du Tagesbericht INVENTÉ (noms de fonctions inventés, aucun nom de personne).
//   ① AUS (absente, « aus », « AN », « true ») : même élément (référence), valeur et Probe d'avant ; contre-épreuve : le défaut
//      d'avant est bien là (titre « nicht gelesen », choix en code brut, Probe « Keine Änderung im Entwurf. »/sans différence) ;
//   ② AN : titre = texte officiel de la règle ; choix = noms du Stamm ; aucune fonction hors Stamm ; aucun code brut ; aucun
//      « nicht gelesen » pour une valeur connue ; « Heute in der App » = la ligne de la GF, sinon la table standard ;
//   ③ AN : la Probe dit la vraie différence (« ginge an B statt an A ») et pourquoi rien n'est repris ; même choix → « keine
//      Änderung » ; rien d'écrit, « Ja » fermé (ok: false) ; sans Stamm lu : rien n'est choisissable, dit tel quel ;
//   ④ chaque règle « .zuordnung » du catalogue a un titre officiel, sans « _ » ;
//   ⑤ la lecture du Stamm ne garde que { id, name } et { typ, funktion_id } (aucune personne) ; une erreur → null ;
//   ⑥ source : appDaten.jsx et steuerung.js gardent leur nombre de lignes, lignes complétées seulement ;
//   ⑦ gardes et fiche.
// ============================================================
import { ohneRechteSteuerung } from "../../../../../__tests__/planspiel-rechte-1223/_komplemente.js";   // RECHTE-1223 : liste fermée
import { ohneSchnell1222 } from "../../__tests__/_komplemente-schnell-1222.js";   // C2-VITESSE perf:planspiel_schnell_1222 : liste fermée
import { describe, it, expect, afterEach } from "vitest";
import { ohneGrund1224 } from "./_grundFrei1224.js";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { FIX_PLANSPIEL_EINSTELLEN_LESBAR_SCHALTER as K, ZUORDNUNG_RE, LESBAR_TEXT, regelText, lesbarStammLesen, lesbarElement, lesbarWert, lesbarProbe, heuteFunktion } from "../lesbar1219.js";
import { zeilenFuer, probeMachen } from "../steuerung.js";
import Einstellen from "../Einstellen.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const BASIS = "0dcde1d995";   // tête de reprise/hotfix-planspiel-1219
const GEN = fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/host/planspiel.gen.js"), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const ALLE = { sollRegeln: true, reglerRegeln: true, selbstDarf: true, netzLeitung: true };
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

function eintrag(k) {
  const i = GEN.indexOf(`{"k":"${k}"`); if (i < 0) return null;
  let t = 0, j = i, s = false;
  for (; j < GEN.length; j += 1) { const c = GEN[j]; if (s) { if (c === "\\") j += 1; else if (c === '"') s = false; continue; } if (c === '"') s = true; else if (c === "{") t += 1; else if (c === "}") { t -= 1; if (t === 0) break; } }
  return JSON.parse(GEN.slice(i, j + 1));
}
const TYPEN = [...new Set([...GEN.matchAll(/"k":"netz\.signal\.([a-z0-9_]+)\.zuordnung"/g)].map((m) => m[1]))];
const ZEILE = "netz.signal.schicht_problem.zuordnung", ZEILE2 = "netz.signal.nachweis_laeuft_ab.zuordnung";
// Stamm INVENTÉ : 4 fonctions (une archivée), une ligne de la GF ; des personnes qui ne doivent pas survivre à la lecture
const STAMM_ROH = {
  funktionen: [{ id: "einsatzleitung", name: "Einsatzleitung Büro" }, { id: "verwaltung", name: "Verwaltung Büro" },
    { id: "qm", name: "Qualitätssicherung" }, { id: "steuer", name: "Steuern alt", archiviert: true }],   // forme du RPC tagesbericht_stamm_lesen
  signale: [{ typ: "schicht_problem", funktion_id: "verwaltung" }],
  personen: [{ id: "p1", name: "Testa Beispiel" }], themen: [], zuordnungen: [],
};
const repo = (x) => ({ stammLesen: async () => x });
const element = (keys) => ({ id: "org.sinne", name: "Sinne", einstellungen: keys.map(eintrag) });
// ⑥ : les fragments ajoutés aux lignes existantes (retirés, la ligne d'avant revient à l'octet)
const FRAGMENTE = [' import { ficheSaeubernPlanen } from "./saeubernSpaet1219.js";', ' ficheSaeubernPlanen(ficheVorwaermen);', ", ficheVorwaermen = null", ", ficheVorwaermen",   // perf:planspiel_saeubern_spaet_1219
  ' import { ehrlichProbe } from "./netzEhrlich1219.js";', ' const eh = ehrlichProbe(zeile, quellenFuer(porten, "netz"), wert); if (eh) return eh;',   // voisin : fix:planspiel_netzverlauf_ehrlich_1219 (ROUGES 19.12)
  ' import { lesbarAn, lesbarStammLesen, lesbarElement, lesbarWert } from "./einstellen/lesbar1219.js";', " get einstellenStamm() { return (app._q || q).einstellenStamm || null; },",
  "const lw = lesbarWert(k, (app._q || q).einstellenStamm); if (lw !== undefined) return lw; ", " import { lesbarProbe } from \"./lesbar1219.js\";",
  "const l = lesbarProbe(zeile, wert, porten && porten.einstellenStamm); if (l) return l; "];
const T5 = [' import { versuchMelden } from "./versuchMelden1222.js";', " versuchMelden(zeile, r, e);",
  ' import { bedingungZiel } from "../../gesten/soll.js";', ' if (bedingungZiel(k)) return { id: "soll", eingabe: { ziel: bedingungZiel(k), geste: "ersetzen", wert: zahl(wert) } };',   // C2-PLAN-REGLER 22.12 (fix:soll_bedingung_1222)
  ' if (/^bedingung:/.test(String(eingabe.ziel || "")) && typeof vorher === "number" && vorher > 0) return { ziel: eingabe.ziel, geste: "ersetzen", wert: vorher };'];   // T5 22.12 (planspiel:konzept_versuche_wenn_1222) : fragments d'un lot voisin, retirés à l'octet
// C2-PLAN-QUELLEN 1222 (fix:planspiel_quellen_halten_1222) : les fragments d'appDaten.jsx, chacun ramené à sa forme d'avant
const QUELLEN_1222 = Object.freeze([
  [" import { lesungStadtAnlegen } from \"./plan1222/quellen/lesungStadt.js\";", ""],
  [" lesungStadtAnlegen(app, { profil, laden, leser: LESER, nachladen: appDatenLaden });", ""],
  ["import { neuMalen } from \"./neuMalen.js\"; import { quellenNachSicht, namenNachSicht, innenStammNachSicht } from \"./baustelleSicht1222.js\";   /* C2-KONZEPT-RECHTE P1 (§16.5) */", "import { neuMalen } from \"./neuMalen.js\";"],   // C2-KONZEPT-RECHTE P1
  ["const q = quellenNachSicht(quellen || {});   /* concept:v2_baustelle_rechte_1222 (AUS, ou compte sans restriction : le même objet) */", "const q = quellen || {};"],   // C2-KONZEPT-RECHTE P1
  ["q.baustellenNamen = namenNachSicht(await stammHalten(\"baustellenNamen\", baustellenNamenLesen));", "q.baustellenNamen = await stammHalten(\"baustellenNamen\", baustellenNamenLesen);"],   // C2-KONZEPT-RECHTE P1
  ["q.innenStamm = innenStammNachSicht(await stammHalten(\"innenStamm\", innenStammdatenLesen));", "q.innenStamm = await stammHalten(\"innenStamm\", innenStammdatenLesen);"],   // C2-KONZEPT-RECHTE P1
  ["import { tor, quellenHaltenAnlegen, stammHalten } from \"./plan1222/quellen/anlegen.js\";", "import { tor } from \"../../zwillingRegler/leitstand/laden.js\";"],
  [" quellenHaltenAnlegen(app, { profil, laden, nachladen: appDatenLaden });", ""],
  ["await stammHalten(\"baustellenNamen\", baustellenNamenLesen);", "await baustellenNamenLesen();"],
  ["await stammHalten(\"innenStamm\", innenStammdatenLesen);", "await innenStammdatenLesen();"],
  [" import { heuteBereit } from \"./plan1222/heute/platz.js\"; import { heuteBauen } from \"./plan1222/heute/einbauen.js\"; heuteBereit(heuteBauen);   /* PLAN 1222 : seulement déposé ; calculé clé fix:planspiel_stand_heute_1222 AN */", ""],   // fix:planspiel_stand_heute_1222
]);
const ohneT5 = (l) => QUELLEN_1222.reduce((x, [a, b]) => x.split(a).join(b), T5.reduce((x, f) => x.split(f).join(""), l));
const ohneLesbar = (l) => { let x = l; for (const f of FRAGMENTE) x = x.split(f).join("");
  x = x.replace(/   if \(lesbarAn\(\) && (?:PLANSPIEL_LEITUNG\.includes\(profil\)|rechtOderListe1219\("sonder\.vollzugriff", profil, PLANSPIEL_LEITUNG\))\) q\.einstellenStamm = .*$/, "").replace(/   \/\/ ROUGES 19\.12 : Zuordnung d'un signal → la vraie différence \(AUS : null\)$/, "");   // fusion essai : la ligne lesbar sous le même droit que autopilotStufen (PLANSPIEL 11:47Z)
  return x.replace("const el2 = lesbarElement(", "const el2 = ").replace(" : element, (app._q || q).einstellenStamm);", " : element;"); };
const porten = (stamm) => ({ wert: (k) => lesbarWert(k, stamm), get einstellenStamm() { return stamm; } });

describe("fix:planspiel_einstellen_lesbar_1219", () => {
  it("① AUS : même élément, valeur et Probe d'avant ; contre-épreuve : le défaut d'avant", async () => {
    const stamm = await lesbarStammLesen(repo(STAMM_ROH));
    const el = element([ZEILE, ZEILE2]);
    for (const w of [undefined, "aus", "AN", "true"]) {
      karte(w === undefined ? {} : { [K]: w });
      expect(lesbarElement(el, stamm), String(w)).toBe(el);
      expect(lesbarWert(ZEILE, stamm), String(w)).toBeUndefined();
      expect(lesbarProbe({ key: ZEILE }, "qm", stamm), String(w)).toBeNull();
    }
    karte({});
    const z = zeilenFuer(el, "chefin", ALLE).find((x) => x.key === ZEILE);
    expect(z.name).toBe("nicht gelesen");                                         // (1) d'avant : le titre
    expect(z.optionen.map((o) => o.n)).toContain("buchhaltung");                    // (2) d'avant : le code brut
    const p = await probeMachen(z, "qm", { grund: "Prüfstand: nur eine Probe.", porten: { quellen: { netz: { verlauf: { stand: "x", stufen: [], schutz: {} } } } } });
    expect(p.satz).not.toMatch(/ginge an/);                                         // (3) d'avant : aucune différence dite
  });

  it("② AN : titre officiel, noms du Stamm, aucun code brut, « Heute in der App » lu", async () => {
    karte({ [K]: "an" });
    const stamm = await lesbarStammLesen(repo(STAMM_ROH));
    const el2 = lesbarElement(element([ZEILE, ZEILE2]), stamm);
    const z = zeilenFuer(el2, "chefin", ALLE, { wert: (k) => lesbarWert(k, stamm) });
    expect(z[0].name).toBe("Zuständige Funktion · Schicht auf Problem-Status");
    expect(z[1].name).toBe("Zuständige Funktion · Nachweis läuft vor einer geplanten Schicht ab");
    for (const x of z) {
      expect(x.optionen.map((o) => o.n)).toEqual(["Einsatzleitung Büro", "Verwaltung Büro", "Qualitätssicherung"].filter((n) => x.optionen.some((o) => o.n === n)));
      for (const o of x.optionen) { expect(o.n).not.toMatch(/_|nicht gelesen/); expect(o.zu).toBe(false); }
      expect(x.optionen.some((o) => o.w === "steuer" || o.w === "buchhaltung" || o.w === "")).toBe(false);   // archivée, hors Stamm, « wählen »
    }
    expect(z[0].heute).toBe("verwaltung");                                          // la ligne de la GF
    expect(heuteFunktion("schicht_problem", stamm)).toBe("verwaltung");
    expect(z[1].heute).toBe("verwaltung");                                          // la table standard (VORRAT_STANDARD)
    const html = text(renderToStaticMarkup(h(Einstellen, { element: el2, profil: "chefin", rechte: ALLE, porten: porten(stamm), offen: ZEILE })));
    expect(html).toContain("Zuständige Funktion · Schicht auf Problem-Status");
    expect(html).toContain("Verwaltung Büro");
    expect(html).not.toMatch(/nicht gelesen|buchhaltung|ln_ausgang|schicht_problem/);
    const liste = text(renderToStaticMarkup(h(Einstellen, { element: el2, profil: "chefin", rechte: ALLE, porten: porten(stamm) })));
    expect(liste).not.toMatch(/nicht gelesen|_/);
  });

  it("③ AN : la Probe dit la vraie différence et pourquoi rien n'est repris ; même choix → keine Änderung ; sans Stamm : dit tel quel", async () => {
    karte({ [K]: "an" });
    const stamm = await lesbarStammLesen(repo(STAMM_ROH));
    const z = zeilenFuer(lesbarElement(element([ZEILE]), stamm), "chefin", ALLE, { wert: (k) => lesbarWert(k, stamm) })[0];
    const p = await probeMachen(z, "qm", { grund: "Prüfstand: nur eine Probe.", porten: porten(stamm) });
    expect(p.ok).toBe(false); expect(p.geschrieben).toBe(false);
    expect(p.satz).toBe(LESBAR_TEXT.anders("Schicht auf Problem-Status", "Qualitätssicherung", "Verwaltung Büro"));
    expect(p.satz).toMatch(/^Probe · nichts wird gespeichert: /); expect(p.satz).toMatch(/Übernehmen ist hier nicht möglich/);
    const g = await probeMachen(z, "verwaltung", { grund: "Prüfstand: nur eine Probe.", porten: porten(stamm) });
    expect(g.satz).toBe(LESBAR_TEXT.gleich("Verwaltung Büro"));
    // sans Stamm lu : les choix sont fermés et le disent ; la valeur d'aujourd'hui n'est pas inventée
    const ohne = zeilenFuer(lesbarElement(element([ZEILE]), null), "chefin", ALLE, { wert: (k) => lesbarWert(k, null) })[0];
    expect(ohne.optionen.every((o) => o.zu && o.n === LESBAR_TEXT.ohneStamm)).toBe(true);
    expect(ohne.optionen).toHaveLength(1);   // un seul choix fermé, pas un par code
    expect(ohne.heute).toBeNull();
    expect(ohne.name).toBe("Zuständige Funktion · Schicht auf Problem-Status");
  });

  it("④ chaque règle « .zuordnung » du catalogue a un titre officiel, sans code", () => {
    expect(TYPEN.length).toBeGreaterThanOrEqual(40);
    for (const t of TYPEN) { const r = regelText(t); expect(r, t).toBeTruthy(); expect(r, t).not.toMatch(/_|—|Sakra/); expect(ZUORDNUNG_RE.test(`netz.signal.${t}.zuordnung`)).toBe(true); }
    expect(new Set(TYPEN.filter((t) => t.startsWith("anforderung_ueberfaellig_")).map(regelText)).size).toBe(TYPEN.filter((t) => t.startsWith("anforderung_ueberfaellig_")).length);
  });

  it("⑤ la lecture du Stamm : noms et lignes de la GF seulement ; erreur → null", async () => {
    const s = await lesbarStammLesen(repo(STAMM_ROH));
    expect(Object.keys(s).sort()).toEqual(["namen", "signale"]);
    expect(s.namen).toEqual({ einsatzleitung: "Einsatzleitung Büro", verwaltung: "Verwaltung Büro", qm: "Qualitätssicherung" });
    expect(JSON.stringify(s)).not.toMatch(/Testa|p1/);
    expect(await lesbarStammLesen(repo({ fehler: "kein Recht", code: "42501" }))).toBeNull();
    // Stamm vide (monde réel de la boot-bank) ou seulement archivé → null : « Name nicht gelesen », fermé, jamais une liste vide
    const leer = await lesbarStammLesen(repo({ funktionen: [], signale: [], themen: [], personen: [], zuordnungen: [] }));
    expect(leer).toBeNull();
    expect(await lesbarStammLesen(repo({ funktionen: [{ id: "steuer", name: "Steuern alt", archiviert: true }], signale: [] }))).toBeNull();
    const el = lesbarElement(element([ZEILE]), leer, { schalter: () => true }).einstellungen[0];
    expect(el.optionen.every((o) => o.zu === true && o.n === LESBAR_TEXT.ohneStamm)).toBe(true);
    expect(el.optionen).toHaveLength(1);   // un seul choix fermé, pas un par code
    expect(await lesbarStammLesen({ stammLesen: async () => { throw new Error("x"); } })).toBeNull();
  });

  it("⑥ source : nombre de lignes gardé, lignes complétées seulement", () => {
    for (const [datei, n] of [["src/modules/planspiel1215/host/appDaten.jsx", 7], ["src/modules/planspiel1215/host/einstellen/steuerung.js", 2]]) {
      const roh = fs.readFileSync(path.join(WURZEL, datei), "utf8"); const neu = (datei.endsWith("appDaten.jsx") ? ohneSchnell1222(roh) : ohneGrund1224(ohneRechteSteuerung(roh))).split("\n").map(ohneT5);
      // fusion prod → essai (SELBST 19.12) : dans l'essai, appDaten.jsx porte d'autres lots (O5 erhalten, Ablauf, E3…) → base = l'essai adef2cda20 (sans lesbar) ; 5 lignes lesbar + 2 saeubern (fusion n°3)
      const basis = datei.endsWith("appDaten.jsx") && neu.some((l) => l.includes("o5Gemerkt")) ? "adef2cda20" : BASIS;
      const alt = execFileSync("git", ["show", `${basis}:${datei}`], { cwd: WURZEL, maxBuffer: 64 << 20 }).toString("utf8").split("\n");
      expect(neu.length, datei).toBe(alt.length);
      const g = neu.map((l, i) => [l, alt[i]]).filter(([a, b]) => a !== b);
      expect(g.length, datei).toBe(n);
      for (const [a, b] of g) expect(ohneLesbar(a), `${datei}: ${b.slice(0, 80)}`).toBe(b);   // mes fragments retirés → la ligne d'avant, à l'octet
    }
  });

  it("⑦ gardes et fiche", () => {
    const s = fs.readFileSync(path.join(WURZEL, "src/modules/planspiel1215/host/einstellen/lesbar1219.js"), "utf8");
    expect(s).not.toMatch(/supabase|\/lohn|lohn\.js|woche\.js|AbwesenheitenView|vertretungQuelle|lohnPruefung|fetch\(|localStorage|\.rpc\(|\.insert\(|\.update\(|stammSchreiben/i);
    const f = fs.readFileSync(path.join(WURZEL, "docs/schalter/fix-planspiel-einstellen-lesbar-1219.md"), "utf8");
    expect(f).toContain("fix:planspiel_einstellen_lesbar_1219"); expect(f).toMatch(/Empfehlung: an/); expect(f).toMatch(/\*\*Rückweg\*\* :/); expect(f).toMatch(/\*\*Profil\*\* :/);
  });
});
