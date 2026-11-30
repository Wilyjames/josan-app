// ============================================================
//  BANC · ZWILLING — LE CATALOGUE UNIFIÉ (src/lib/zwilling/katalog.js), étape 3 du concept Josan-Netz, Q-F.
//   ① l'instantané des modèles : 48 Abläufe, 227 étapes, 17 fonctions, sans titre ;
//   ② la fusion : ids réels des deux côtés, aucune chaîne inventée, la liste des lignes sans chaîne ;
//   ③ la forme unique d'étape : fonction connue, délai ≥ 0 ou « sans délai », fin = clé, geste connu ;
//   ④ les niveaux (Q-A) et les garde-fous §7 (jamais au-dessus de 1) ;
//   ⑤ le contrôle katalogPruefen, en vert sur le catalogue et en rouge sur un catalogue abîmé ;
//   ⑥ le réseau sait, pour un Ablauf, sa chaîne exécutante (lecture seule) ;
//   ⑦ la pureté.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  KATALOG, KATALOG_KETTEN, KATALOG_FUSION_IDS, AKTION, SCHUTZ_ARTEN, ROLLE_FUNKTION,
  katalogEintrag, katalogSchritte, niveauDefaut, niveauMax, katalogPruefen, katalogKette, katalogVerknuepfungen,
} from "../katalog.js";
import MODELLE from "../katalogModelle.gen.json";
import { DRAHT_VORSCHLAEGE } from "../drahtVorschlaege.js";
import { KETTE_KOMPASS_DEFINITIONEN } from "../../ketten/ketteKompass.js";
import { netzBauen, netzPruefen, ausfuehrendeKette } from "../ablaufNetz.js";

const ROOT = process.cwd();
const alleSchritte = () => KATALOG.flatMap((z) => katalogSchritte(z.id));

describe("① l'instantané des modèles de la prod", () => {
  it("48 Abläufe, 227 étapes, 17 fonctions ; export du 28.11 (sha256) ; aucun titre ni nom", () => {
    expect(MODELLE.modelle).toHaveLength(48);
    expect(MODELLE.modelle.reduce((n, m) => n + m.schritte.length, 0)).toBe(227);
    expect(MODELLE.funktionen).toHaveLength(17);
    expect(MODELLE.sha256.startsWith("10d3afec")).toBe(true);
    const roh = fs.readFileSync(path.join(ROOT, "src/lib/zwilling/katalogModelle.gen.json"), "utf8");
    expect(roh).not.toMatch(/"(titel|name)"/);
  });
  it("les 5 modèles marqués « Ergänzung zur Kette » sont dans la fusion", () => {
    const erg = MODELLE.modelle.filter((m) => m.ergaenzung).map((m) => m.id).sort();
    expect(erg).toEqual(["abwesenheit_ersatz", "audit_probe", "baustellenende", "neue_baustelle", "neueinstellung"]);
    for (const id of erg) expect(katalogEintrag(id).kette, id).not.toBeNull();
  });
});

describe("② la fusion modèle ↔ chaîne (Q-F)", () => {
  it("une ligne par modèle, ids uniques, même ordre que l'instantané", () => {
    expect(KATALOG.map((z) => z.id)).toEqual(MODELLE.modelle.map((m) => m.id));
    expect(new Set(KATALOG.map((z) => z.id)).size).toBe(48);
    for (const z of KATALOG) expect(z.modell).toBe(z.id);
  });
  it("les chaînes du catalogue SONT celles du code (KETTEN_DEFINITIONEN via ketteKompass) ; chacune exécute au moins un modèle", () => {
    expect(Object.keys(KATALOG_KETTEN).sort()).toEqual(Object.keys(KETTE_KOMPASS_DEFINITIONEN).sort());
    const benutzt = new Set(KATALOG.flatMap((z) => z.kette || []));
    for (const k of benutzt) expect(KETTE_KOMPASS_DEFINITIONEN[k], k).toBeTruthy();
    expect([...benutzt].sort()).toEqual(Object.keys(KETTE_KOMPASS_DEFINITIONEN).sort());
  });
  it("9 modèles fusionnés avec une chaîne ; 20 lignes du §5 sans chaîne, chacune avec motif et fichier réel ; 19 hors §5", () => {
    const mit = KATALOG.filter((z) => z.kette).map((z) => z.id);
    expect(mit).toEqual(["abwesenheit_ersatz", "audit_probe", "baustellenende", "fahrzeug", "fuehrerschein_kontrolle",
      "material_qr", "nachweis_ablauf", "neue_baustelle", "neueinstellung"]);
    const ohne5 = KATALOG.filter((z) => z.imParagraph5 && !z.kette);
    expect(ohne5.map((z) => z.id)).toEqual(["arbeitsunfall", "fahrzeug_nehmen", "fahrzeug_rueckgabe", "fahrzeug_schaden",
      "ln_anforderung", "material_verlust", "materialbestellung", "mietmaterial", "monatsabschluss_lohn", "nachtrag",
      "nichtkonformitaet", "schicht_tausch", "strafzettel", "tank_beleg_fehlt", "tankbeleg", "unterkunft", "unterkunft_auszug",
      "unterkunft_einzug", "urlaub_antrag", "wochenplan_bestaetigung"]);
    for (const z of ohne5) {
      expect(z.motiv, z.id).toBeTruthy();
      expect(fs.existsSync(path.join(ROOT, z.fluss)), z.fluss).toBe(true);
    }
    expect(KATALOG_FUSION_IDS).toHaveLength(29);
    expect(KATALOG.filter((z) => !z.imParagraph5)).toHaveLength(19);
    for (const z of KATALOG.filter((x) => !x.imParagraph5)) expect([z.kette, z.fluss, !!z.motiv]).toEqual([null, null, true]);
  });
  it("chaque étape de chaîne est décrite une fois par ligne ; chaque `zu` vise une étape existante du modèle", () => {
    for (const z of KATALOG) for (const k of z.kette || []) {
      const def = KETTE_KOMPASS_DEFINITIONEN[k];
      expect(z.kettenSchritte.filter((s) => s.kette === k).map((s) => s.ketteSchritt)).toEqual(def.schritte.map((s) => s.code));
    }
    for (const s of KATALOG.flatMap((z) => z.kettenSchritte)) if (s.zu != null) {
      const m = katalogEintrag(s.ablauf).schritte.find((x) => x.nr === s.zu);
      expect(m, `${s.ablauf}:${s.ketteSchritt}`).toBeTruthy();
      expect([m.kette, m.ketteSchritt]).toEqual([s.kette, s.ketteSchritt]);
      expect([s.funktion, s.frist]).toEqual([m.funktion, m.frist]);   // le modèle DÉCRIT : fonction et délai
    }
  });
  it("le porteur d'une étape de chaîne : une Abteilung de l'export mène à une fonction de cette Abteilung", () => {
    const abt = new Map(MODELLE.funktionen.map((f) => [f.id, f.abteilung]));
    const abteilungen = new Set(MODELLE.funktionen.map((f) => f.abteilung).filter(Boolean));
    for (const [rolle, f] of Object.entries(ROLLE_FUNKTION)) {
      expect(abt.has(f), rolle).toBe(true);
      if (abteilungen.has(rolle)) expect(abt.get(f), rolle).toBe(rolle);
    }
  });
});

describe("③ la forme unique d'étape", () => {
  const FELDER = ["seite", "ablauf", "nr", "funktion", "frist", "ende", "aktion", "endSignal", "schutz", "kette", "ketteSchritt", "bedingung", "zu"];
  it("mêmes champs des deux côtés ; fonction parmi les 17 ; délai entier ≥ 0 (ou null côté chaîne seulement)", () => {
    const fn = new Set(MODELLE.funktionen.map((f) => f.id));
    for (const s of alleSchritte()) {
      for (const k of FELDER) expect(Object.prototype.hasOwnProperty.call(s, k), `${s.ablauf}:${k}`).toBe(true);
      expect(fn.has(s.funktion), `${s.ablauf}#${s.nr}`).toBe(true);
      if (s.seite === "modell") expect(Number.isInteger(s.frist) && s.frist >= 0).toBe(true);
      else expect(s.frist === null || (Number.isInteger(s.frist) && s.frist >= 0)).toBe(true);
      expect(Object.keys(AKTION)).toContain(s.aktion);
    }
    expect(KATALOG.reduce((n, z) => n + z.schritte.length, 0)).toBe(227);
  });
  it("une fin observée est une CLÉ réelle : glocke = un lien « meldet » validé vers cette étape ; bedingung = condition d'une étape de chaîne", () => {
    const meldet = new Set(DRAHT_VORSCHLAEGE.filter((d) => d.wirkung === "meldet").map((d) => `${d.von}>${d.nach}`));
    for (const s of alleSchritte()) {
      if (s.ende === null) continue;
      const [q, rest] = [s.ende.split(":")[0], s.ende.slice(s.ende.indexOf(":") + 1)];
      if (q === "glocke") expect(meldet.has(`${s.ende}>${s.ablauf}#${s.nr}`), s.ende).toBe(true);
      else {
        expect(q).toBe("bedingung");
        const [k, b] = rest.split(".");
        expect(KETTE_KOMPASS_DEFINITIONEN[k].schritte.some((x) => x.bedingungCode === b), s.ende).toBe(true);
      }
    }
  });
  it("le signal de fin : relais vers l'étape suivante, `ende:<ablauf>` pour la dernière", () => {
    for (const z of KATALOG) z.schritte.forEach((s, i) => {
      expect(s.endSignal).toBe(i === z.schritte.length - 1 ? `ende:${z.id}` : `schritt:${z.id}#${z.schritte[i + 1].nr}`);
    });
  });
  it("une étape qui ouvre un sous-Ablauf (lien validé `schritt:`) démarre, sauf garde-fou", () => {
    const sub = DRAHT_VORSCHLAEGE.filter((d) => d.von.startsWith("schritt:")).map((d) => d.von.slice(8));
    for (const key of sub) {
      const [a, nr] = key.split("#");
      const s = katalogEintrag(a).schritte.find((x) => x.nr === Number(nr));
      if (!s.schutz.length && !s.ende) expect(s.aktion, key).toBe("starten");
    }
  });
});

describe("④ niveaux (Q-A) et garde-fous §7", () => {
  it("défaut : 3 rappel / fermeture observée, 2 démarrage / relais, 1 le reste", () => {
    const n = (aktion, schutz = []) => niveauDefaut({ aktion, schutz });
    expect([n("erinnern"), n("schliessen"), n("starten"), n("weitergeben"), n("vorbereiten"), n("inconnu")]).toEqual([3, 3, 2, 2, 1, 1]);
    expect([niveauMax({ schutz: [] }), niveauMax({ schutz: ["kunde"] }), niveauMax(null)]).toEqual([3, 1, 3]);
  });
  it("un garde-fou plafonne à 1, quel que soit le geste", () => {
    for (const a of Object.keys(AKTION)) for (const g of SCHUTZ_ARTEN) expect(niveauDefaut({ aktion: a, schutz: [g] })).toBe(1);
    for (const s of alleSchritte()) if (s.schutz.length) {
      expect(niveauDefaut(s), `${s.ablauf}#${s.nr}`).toBeLessThanOrEqual(1);
      expect(niveauMax(s)).toBe(1);
    }
  });
  it("paie : toute étape de personal_lohn, tout le Monatsabschluss et l'Urlaub ; non réversible ou « ohne Tür » ⇒ unumkehrbar", () => {
    for (const s of alleSchritte()) if (s.funktion === "personal_lohn" && s.seite === "modell") expect(s.schutz, `${s.ablauf}#${s.nr}`).toContain("paie");
    for (const id of ["monatsabschluss_lohn", "urlaub_antrag"]) for (const s of katalogEintrag(id).schritte) expect(s.schutz).toContain("paie");
    for (const s of KATALOG.flatMap((z) => z.kettenSchritte)) {
      const def = KETTE_KOMPASS_DEFINITIONEN[s.kette].schritte.find((x) => x.code === s.ketteSchritt);
      if (def.umkehrbar === false || def.zielTor === "ohne Tür") expect(s.schutz, s.ketteSchritt).toContain("unumkehrbar");
    }
  });
  it("répartition par défaut (chiffres figés : un changement se voit)", () => {
    const z = { 1: 0, 2: 0, 3: 0 };
    for (const s of alleSchritte()) z[niveauDefaut(s)] += 1;
    expect(alleSchritte()).toHaveLength(227 + 42);   // 36 étapes de chaîne + ersatz_schichten répété sur 3 lignes de plus
    expect(z).toEqual({ 1: 87, 2: 138, 3: 44 });
  });
});

describe("⑤ le contrôle katalogPruefen", () => {
  it("vert sur le catalogue ; il nomme les lignes sans chaîne et les étapes sans délai", () => {
    const p = katalogPruefen();
    expect(p.fehler).toEqual([]);
    expect(p.ok).toBe(true);
    expect(p.hinweise.filter((h) => h.code === "ohne_kette")).toHaveLength(39);
    expect(p.hinweise.filter((h) => h.code === "ohne_frist").length).toBeGreaterThan(0);
  });
  it("rouge sur un catalogue abîmé : id en double, modèle et chaîne inconnus, fonction inconnue, délai négatif, fin en texte libre", () => {
    const z = katalogEintrag("nachweis_ablauf");
    const kaputt = [...KATALOG, { ...z }, { ...z, id: "erfunden", modell: "erfunden", kette: ["erfunden"],
      schritte: [{ ...z.schritte[0], funktion: "erfunden", frist: -1, ende: "der Ersatz hat bestätigt", aktion: "zaubern", schutz: ["kunde"] }],
      kettenSchritte: [] }];
    const codes = katalogPruefen({ katalog: kaputt }).fehler.map((f) => f.code);
    for (const c of ["id_doppelt", "modell_unbekannt", "kette_unbekannt", "funktion_unbekannt", "frist_ungueltig", "ende_kein_schluessel", "aktion_unbekannt"])
      expect(codes, c).toContain(c);
    expect(katalogPruefen({ modelle: [...MODELLE.modelle, { id: "neu", schritte: [] }] }).fehler).toEqual([{ code: "modell_ohne_zeile", ref: "neu" }]);
    expect(katalogPruefen({ ketten: {} }).fehler.filter((f) => f.code === "kette_unbekannt")).toHaveLength(13);
  });
});

describe("⑥ le réseau sait la chaîne exécutante d'un Ablauf (lecture seule)", () => {
  const ablaeufe = MODELLE.modelle.map((m) => ({ id: m.id, schritte: m.schritte }));
  it("sans lien déclaré : le catalogue répond ; avec un lien « ergaenzt » déclaré : il l'emporte", () => {
    const netz = netzBauen({ ablaeufe, ketten: Object.values(KATALOG_KETTEN) });
    expect(ausfuehrendeKette(netz, "neue_baustelle")).toEqual({ ablauf: "neue_baustelle", ketten: ["neuer_auftrag"], quelle: "katalog", motiv: null, bekannt: ["neuer_auftrag"] });
    const n2 = netzBauen({ ablaeufe, verknuepfungen: [{ art: "ergaenzt", von: "neue_baustelle", nach: "baustellenende" }] });
    expect(ausfuehrendeKette(n2, "neue_baustelle")).toMatchObject({ ketten: ["baustellenende"], quelle: "verknuepfung", bekannt: null });
    expect(ausfuehrendeKette(netz, "auslagen")).toMatchObject({ ketten: null, quelle: null, bekannt: null });
    expect(ausfuehrendeKette(netz, "auslagen").motiv).toBeTruthy();
    expect(ausfuehrendeKette(netz, "gibt_es_nicht")).toMatchObject({ ketten: null, motiv: "unbekannt" });
    expect(katalogKette("material_qr").ketten).toEqual(["erneuerung_material", "ersatz_schichten"]);
  });
  it("les liens « ergaenzt » du catalogue passent le contrôle du réseau", () => {
    const v = katalogVerknuepfungen();
    expect(v).toHaveLength(13);
    const netz = netzBauen({ ablaeufe, ketten: Object.values(KATALOG_KETTEN), verknuepfungen: v });
    expect(netzPruefen(netz).filter((b) => b.code === "verknuepfung_ungueltig")).toEqual([]);
  });
});

describe("⑦ la pureté", () => {
  it("le catalogue est figé ; aucune horloge, aucun réseau, aucune table de paie dans katalog.js", () => {
    expect(Object.isFrozen(KATALOG)).toBe(true);
    for (const z of KATALOG) { expect(Object.isFrozen(z)).toBe(true); for (const s of z.schritte) expect(Object.isFrozen(s)).toBe(true); }
    const src = fs.readFileSync(path.join(ROOT, "src/lib/zwilling/katalog.js"), "utf8").replace(/\/\/.*$/gm, "");
    expect(src).not.toMatch(/Date\.now|new Date|fetch\(|supabase|localStorage|from\(["'](lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)/i);
  });
  it("deux lectures rendent le même catalogue", () => {
    expect(JSON.stringify(katalogPruefen())).toBe(JSON.stringify(katalogPruefen()));
    expect(katalogSchritte("audit_probe")).toEqual(katalogSchritte("audit_probe"));
    expect(katalogSchritte("rien")).toEqual([]);
  });
});
