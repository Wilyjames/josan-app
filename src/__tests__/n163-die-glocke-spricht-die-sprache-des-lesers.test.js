// ============================================================
//  15.08 · DÉFAUT n°163 — LES NOTIFICATIONS PARLAIENT ALLEMAND.
//
//  TEST 7, clause 4 : « les notifications sont traduites, pas seulement les
//  écrans ». Cloche ouverte en français, en production : le CADRE l'était
//  (Notifications · Tout marquer comme lu · À TRAITER · Ouvrir · ⏰ Rappel),
//  les TITRES non — « Mindestbestand unterschritten »,
//  « 2× Material-Übergabe abgelehnt », « 2× Neue Kraftstoff-Anfrage ».
//
//  DEUX causes, la seconde plus profonde :
//   ① seize titres sur vingt-deux n'avaient aucune traduction. L'écran
//     appelait pourtant `tt(n.titel)` : le mécanisme était là, le
//     dictionnaire vide (famille iii — rien n'oblige un nouveau titre à
//     apporter ses cinq traductions).
//   ② le titre d'un GROUPE était ASSEMBLÉ — « 2× <titre> — 1 Baustelle(n) » —
//     puis passé à `tt`. Cette clé n'existera jamais : le nombre et le lieu
//     changent à chaque fois. **On composait la phrase, puis on demandait sa
//     traduction.** (famille ii — la valeur traduisible, le NOYAU, n'était
//     lue par personne.)
//
//  Et un troisième fil, découvert en tirant : « la prochaine chose à faire »
//  retrouvait sa notification en comparant les LIBELLÉS. Traduire l'un des
//  deux aurait cassé le clic en silence. On apparie désormais par ID.
//
//  RÉFÉRENCE : les titres réels d'ereignisse.js et le contrat I6 — jamais
//  une liste recopiée.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join as joinP } from "node:path";
import { tt, ttFor, setActiveLang } from "../i18n.js";
import { meldungenGruppieren, naechsteAktion } from "../lib/aktionen.js";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
const EREIGNISSE = readFileSync(new URL("../modules/notifications/ereignisse.js", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
/** Les titres que le module fabrique vraiment. */
const TITEL = [...new Set([...EREIGNISSE.matchAll(/titel:\s*(?:[^"'`\n]*?\?\s*)?"([^"]+)"(?:\s*:\s*"([^"]+)")?/g)]
  .flatMap((m) => [m[1], m[2]]).filter(Boolean))];
const wieAmSchirm = (lang, s) => { setActiveLang(lang); const v = tt(s); setActiveLang("de"); return v; };
afterAll(() => setActiveLang("de"));

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : l'assemblage, seul, avec un traducteur de laboratoire.
// ------------------------------------------------------------
const meldung = (i, over = {}) => ({ id: "m" + i, typ: "material_uebergabe_abgelehnt",
  titel: "Material-Übergabe abgelehnt", baustelle: "Speyer Bf", ...over });

describe("n°163 · UNIT — on traduit AVANT de coller, jamais après", () => {
  it("① sans traducteur, rien ne change — aucun appelant existant ne casse", () => {
    const [g] = meldungenGruppieren([meldung(1), meldung(2)]);
    expect(g.titel).toBe("2× Material-Übergabe abgelehnt — 1 Baustelle(n)");
  });

  it("② avec traducteur, CHAQUE morceau y passe : le noyau ET le mot compté", () => {
    const gesehen = [];
    const t = (s) => { gesehen.push(s); return "«" + s + "»"; };
    const [g] = meldungenGruppieren([meldung(1), meldung(2)], { t });
    expect(gesehen, "le noyau n'a pas été traduit").toContain("Material-Übergabe abgelehnt");
    expect(gesehen, "le mot compté n'a pas été traduit").toContain("Baustelle(n)");
    expect(g.titel).toBe("2× «Material-Übergabe abgelehnt» — 1 «Baustelle(n)»");
  });

  it("③ une seule notification : le titre passe aussi par le traducteur", () => {
    const [g] = meldungenGruppieren([meldung(1)], { t: (s) => "«" + s + "»" });
    expect(g.titel).toBe("«Material-Übergabe abgelehnt»");
  });

  it("④ « la prochaine chose à faire » porte un ID — on n'apparie plus par libellé", () => {
    // `blockiert` donne des points : sans cela la « prochaine action » est
    // nulle par construction, et le banc mesurerait le vide.
    const n = naechsteAktion([meldung(7, { blockiert: true }), meldung(8, { blockiert: true })],
      [], { t: (s) => "«" + s + "»" });
    expect(n, "aucune prochaine action").toBeTruthy();
    expect(n.id, "sans id, le clic retombe sur la première venue").toBe("m7");
    expect(n.titel, "…et son libellé est bien traduit").toContain("«");
  });

  
  it("⑥ garde-fou : on a bien lu les vrais titres du module", () => {
    expect(TITEL.length).toBeGreaterThanOrEqual(20);
    expect(TITEL).toContain("Mindestbestand unterschritten");
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la cloche réelle, avec le vrai `tt`.
// ------------------------------------------------------------
const CENTER = readFileSync(new URL("../modules/notifications/components/NotificationCenter.jsx", import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("n°163 · KETTE — de la cloche au dictionnaire", () => {
  it("⑦ écran → module : la cloche DESCEND son traducteur dans l'assemblage", () => {
    expect(CENTER).toMatch(/meldungenGruppieren\([\s\S]{0,120}\{\s*t:\s*tt\s*\}\)/);
    expect(CENTER).toMatch(/naechsteAktion\([\s\S]{0,80}t:\s*tt\s*\}\)/);
  });

  it("⑧ …et ne re-traduit plus une phrase déjà assemblée", () => {
    expect(CENTER, "tt() sur un titre de groupe déjà traduit").not.toMatch(/tt\(g\.titel\)/);
    expect(CENTER).not.toMatch(/tt\(naechste\.titel\)/);
    // la ligne d'une notification SEULE, elle, passe toujours par tt
    expect(CENTER).toMatch(/tt\(n\.titel\)/);
  });

  it("⑨ le clic retrouve sa notification par IDENTITÉ, plus par libellé", () => {
    expect(CENTER).toMatch(/n\.id === naechste\.id/);
    expect(CENTER, "l'appariement par libellé survit").not.toMatch(/n\.titel === naechste\.titel/);
  });

  
  
  });
