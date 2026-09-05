// ============================================================
//  05.09.2026 · SUPERVISEUR DES CENT — CONFIRMATION À BLANC.
//
//  DEUX CORRECTIONS D'ÉCRAN, DEUX SCÉNARIOS, ZÉRO BANC — et dans les deux cas
//  la même sorte d'aveu dans le `beweis` :
//
//   · S33 (33.fix ⑥) — « L'écran le DIT, là où on le lit : chip “⚠ Fahrer
//     fehlt” sur la Fahrt (FahrgemeinschaftBereich) et chip “🚪 Empfänger
//     entfernt” sur la position encore dehors (MaterialVerfolgung) ».
//     Beweis, mot pour mot : « classes existantes .wchip.red et .kf-chip.rot
//     (aucun CSS manquant) ; eslint vert. RENDU VISUEL NON MESURÉ À L'ÉCRAN
//     PAR CE CORRECTEUR (SCHIRM non joué). » — la correction elle-même se
//     déclarait non vérifiée.
//   · S17 (17.fix ④) — « Retombée préservée : le banc voisin n°355 ③ exige le
//     littéral {tt(n.text)} dans NotificationCenter. La branche plate le garde
//     textuellement ; seule la branche `textTeile` est neuve. »
//     Beweis : « 24 fichiers / 320 tests verts » — c'est-à-dire les bancs
//     d'avant, dont aucun ne connaît `textTeile`.
//
//  POURQUOI CES DEUX-LÀ COMPTENT. Elles disent la même chose que tout le
//  cahier des cent : la maison ne doit jamais montrer un fait à moitié. Un
//  trajet dont le conducteur a quitté l'entreprise part quand même le matin ;
//  du matériel dehors au nom d'un homme parti reste dehors. Et un message
//  livré en morceaux doit se traduire morceau par morceau chez SON lecteur —
//  sans casser le chemin de ceux qui arrivent encore d'une seule pièce.
//
//  À BLANC : la règle est jouée sur la logique pure (`textAusTeilen`), la
//  chaîne est lue dans le texte des trois écrans. Aucun navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { textAusTeilen } from "../modules/notifications/ereignisse.js";
import auto from "../i18n.auto.js";

const SRC = path.resolve(process.cwd(), "src");
const lis = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");
const FAHRT = lis("modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx");
const VERFOLGUNG = lis("modules/material/components/MaterialVerfolgung.jsx");
// 05.09.2026, KONF2 2ᵉ passe : la règle du chip S33 a quitté l'écran pour
// devenir une autorité du module — le banc la suit là où elle vit.
const LOGIK_MAT = lis("modules/material/logic.js");
const REPO_FG = lis("modules/fahrgemeinschaft/repository.js");
const NC = lis("modules/notifications/components/NotificationCenter.jsx");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

describe("S33 — l'écran DIT ce que le départ a laissé derrière lui", () => {
  it("le magasin pose la marque et son motif — le nom du conducteur, lui, reste", () => {
    // Qui conduisait est un FAIT ; c'est le lien qui part. Sans cela la Fahrt
    // deviendrait anonyme et personne ne saurait plus quoi rattraper.
    expect(REPO_FG).toContain("neu.fahrerId = null;");
    expect(REPO_FG).toContain("neu.fahrerFehlt = true;");
    expect(REPO_FG).toContain("neu.fahrerFehltSeit = jetzt;");
    expect(REPO_FG).toContain('neu.fahrerFehltGrund = "Mitarbeiter entfernt";');
  });

  it("la Fahrt porte son chip « ⚠ Fahrer fehlt », avec le motif en infobulle", () => {
    // Un rouge muet ne vaut pas mieux que rien (n°403) : le `title` porte le
    // motif que le magasin a rangé.
    expect(FAHRT).toContain('<span className="wchip red" title={f.fahrerFehltGrund || ""}>⚠ {tt("Fahrer fehlt")}</span>');
    expect(FAHRT).toContain("{f.fahrerFehlt");
  });

  it("la position encore DEHORS porte son chip « 🚪 Empfänger entfernt »", () => {
    expect(VERFOLGUNG).toContain('🚪 {tt("Empfänger entfernt")}');
    expect(VERFOLGUNG).toContain(
      'title={tt("Der Empfänger wurde aus dem Datencenter entfernt. Nichts wurde automatisch zurückgebucht.")}');
  });

  it("et le chip du matériel ne paraît que sur LA position concernée — article ET chantier", () => {
    // Une marque posée sur tout l'article aurait accusé des lignes que le
    // départ ne touche pas. Le filtre nomme les deux clés.
    // 05.09.2026, KONF2 2ᵉ passe — ADAPTATION, PAS DÉSARMEMENT. La règle était
    // écrite EN CLAIR dans l'écran et comparait la Baustelle BRUTE d'un
    // mouvement à la clef NETTOYÉE de la position : un espace de trop à la
    // saisie, et le seul chip que la confirmation devait lire ne pouvait pas
    // naître. Elle est passée à l'autorité du module (`empfaengerEntferntAuf`).
    // L'exigence de FOND ne bouge pas — les deux clés sont toujours nommées —
    // mais elle se lit là où la règle vit, et l'écran prouve qu'il l'APPELLE.
    expect(VERFOLGUNG).toContain(
      "empfaengerEntferntAuf(bewegungen, { artikelId: o.artikelId, baustelle: o.baustelle })");
    expect(LOGIK_MAT).toContain("export function empfaengerEntferntAuf(bewegungen");
    expect(LOGIK_MAT).toContain("&& b.artikelId === artikelId");
    expect(LOGIK_MAT).toContain('&& (clean(b.baustelle) || "—") === (clean(baustelle) || "—")');
  });

  it("RIEN n'est rebooké : la marque attend une décision humaine, elle ne la prend pas", () => {
    // « Rien ne se rend tout seul » — la doctrine de S33. Le chip est une
    // ATTENTE, pas une écriture : aucune des deux surfaces ne solde quoi que
    // ce soit.
    // Même adaptation datée : le mot `austrittOffen` a suivi la règle dans
    // `material/logic.js`, l'écran appelle le juge. L'INTERDIT est vérifié aux
    // DEUX endroits, au lieu d'un seul.
    expect(LOGIK_MAT).toContain("b.austrittOffen");
    expect(VERFOLGUNG).toContain("empfaengerEntferntAuf");
    expect(VERFOLGUNG).not.toContain("automatischZurueckbuchen");
    expect(LOGIK_MAT).not.toContain("automatischZurueckbuchen");
  });

  it("les deux mots vivent dans les cinq langues", () => {
    for (const m of ["Fahrer fehlt", "Empfänger entfernt",
      "Der Empfänger wurde aus dem Datencenter entfernt. Nichts wurde automatisch zurückgebucht."]) {
      for (const l of LANGUES) expect(auto[l], `${l} · ${m}`).toHaveProperty(m);
    }
  });
});

describe("S17 — un message en morceaux se traduit morceau par morceau", () => {
  const tr = (s) => ({ "Baustelle": "Chantier", "storniert": "annulé" }[s] || s);

  it("(A) la règle : ce qui porte `t` se traduit, ce qui porte `v` se recopie", () => {
    // Le nom d'un chantier et un motif saisi à la main ne se traduisent pas ;
    // les mots de la maison, si. C'est toute la règle du n°163 ②.
    expect(textAusTeilen(
      [{ t: "Baustelle" }, { v: "P-S41-BAHNHOF-NORD" }, { t: "storniert" }], tr))
      .toBe("Chantier P-S41-BAHNHOF-NORD annulé");
  });

  it("(A) sans traducteur, les morceaux restent lisibles — jamais « undefined »", () => {
    expect(textAusTeilen([{ t: "Baustelle" }, { v: "Nord" }]))
      .toBe("Baustelle Nord");
  });

  it("(A) un morceau vide ne fabrique pas d'espace en trop", () => {
    expect(textAusTeilen([{ v: "" }, { t: "Baustelle" }, { v: "   " }, { v: "Nord" }], tr))
      .toBe("Chantier Nord");
    expect(textAusTeilen([], tr)).toBe("");
    expect(textAusTeilen(null, tr)).toBe("");
  });

  it("(B) KETTE : la branche PLATE est intacte — le littéral que le n°355 ③ surveille", () => {
    // Ce que la correction promettait : ne rien casser du chemin d'avant.
    // Le banc voisin lit ce littéral ; ce banc-ci dit POURQUOI il doit rester.
    expect(NC).toContain("{!n.textTeile && n.text && <div className=\"nc-x\">{tt(n.text)}</div>}");
  });

  it("(B) KETTE : la branche en MORCEAUX est neuve, et exclusive de l'autre", () => {
    // Les deux branches ne peuvent pas s'afficher ensemble : un message ne
    // s'écrit pas deux fois sur la même carte.
    expect(NC).toContain('import { textAusTeilen } from "../ereignisse.js"');
    expect(NC).toContain("{n.textTeile && <div className=\"nc-x\">{textAusTeilen(n.textTeile, tt)}</div>}");
    const a = NC.indexOf("{n.textTeile &&");
    const b = NC.indexOf("{!n.textTeile && n.text &&");
    expect(a, "les deux branches existent").toBeGreaterThan(0);
    expect(b, "et la seconde est bien la négation de la première").toBeGreaterThan(a);
  });

  it("(B) KETTE : le TITRE de la cloche passe toujours par tt() chez le lecteur", () => {
    // n°163 : le titre est écrit en allemand par l'émetteur et traduit chez
    // celui qui lit. La correction S17 ne touche pas à cette règle.
    expect(NC).toContain("<span>{tt(n.titel)}</span>");
  });
});
