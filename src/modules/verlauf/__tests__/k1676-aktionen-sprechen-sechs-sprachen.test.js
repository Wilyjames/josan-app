// ============================================================
//  03.09.2026 · K-1676 — « L'ÉCRAN VERLAUF AFFICHE LES CODES D'ACTION EN
//  ALLEMAND BRUT, HORS tt() ».
//
//  REJEU FONCTIONNEL, pas une lecture de code : on prend les codes que le
//  DÉPÔT émet réellement (balayage des `logEreignis` / `spure` / `journal`),
//  on les fait passer par la porte d'affichage de l'écran, et on regarde ce
//  qui sort — en allemand, puis dans une langue étrangère.
//
//  AVANT : `aktionLabel = (a) => a.replace(/_/g," ")` — `lohnabzug_bestaetigt`
//  sortait « lohnabzug bestaetigt », jamais traduisible (la chaîne ne passait
//  pas par tt(), et « lohnabzug bestaetigt » n'est même pas de l'allemand).
//  APRÈS : la table `AKTION_LABEL` + tt().
// ============================================================
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { AKTION_LABEL, AKTION_PRAEFIX, AKTION_HISTORISCH, aktionLabel, aktionRepli }
  from "../aktionen.js";
import { aktionenBalayen, fremdeSpur } from "./aktionen-balayage.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(HIER, "../../..");
const BALAYAGE = aktionenBalayen(SRC);

// Une fausse traduction : elle prouve que la chaîne EST passée par tt().
const ttFalsch = (s) => (s ? `[xx]${s}` : s);

describe("K-1676 · chaque action du journal a un libellé, et il est traduisible", () => {
  it("① le balayage trouve bien le dépôt (garde-fou de l'outil lui-même)", () => {
    expect(BALAYAGE.codes.length, "le dépôt émet des codes d'action").toBeGreaterThan(150);
    // Les cinq codes nommés au dossier K-1676 sont bien vus par le balayage.
    for (const c of ["artikel_angelegt", "schulung_geloescht", "nachricht_gesendet",
      "faeden_verschoben", "lohnabzug_bestaetigt"]) {
      expect(BALAYAGE.codes, `« ${c} » est émis par le dépôt`).toContain(c);
    }
  });

  it("①b l'homonyme de la page Planspiel n'est écarté que tant qu'il n'écrit pas au journal", () => {
    const p = "modules/planspielFassung/direkt/autopilotWache.js";
    const lokal = "const spur = (w, e) => ({ ...w, spur: [] })\n";
    expect(fremdeSpur(p, "spur", lokal)).toBe(true);
    expect(fremdeSpur(p, "spur", 'import { spur } from "x";\n')).toBe(false);
    expect(fremdeSpur(p, "spur", `${lokal}logEreignis({})`)).toBe(false);
    expect(fremdeSpur(p, "journal", lokal)).toBe(false);
    expect(fremdeSpur("modules/lohn/x.js", "spur", lokal)).toBe(false);
  });

  it("② CHAQUE code émis par le dépôt a son libellé allemand", () => {
    const ohne = BALAYAGE.codes.filter((c) => !AKTION_LABEL[c]);
    expect(ohne, `sans libellé : ${ohne.join(", ")}`).toEqual([]);
  });

  it("③ le défaut mesuré : les codes du dossier sortaient en allemand bricolé", () => {
    // Ce que faisait l'écran AVANT — conservé comme repli, et mesuré ici.
    expect(aktionRepli("lohnabzug_bestaetigt")).toBe("lohnabzug bestaetigt");
    // Ce qu'il fait MAINTENANT : de l'allemand, et passé par tt().
    expect(aktionLabel("lohnabzug_bestaetigt", ttFalsch)).toBe("[xx]Lohnabzug bestätigt");
    expect(aktionLabel("artikel_angelegt", ttFalsch)).toBe("[xx]Artikel angelegt");
    expect(aktionLabel("schulung_geloescht", ttFalsch)).toBe("[xx]Schulung gelöscht");
    expect(aktionLabel("nachricht_gesendet", ttFalsch)).toBe("[xx]Nachricht gesendet");
    expect(aktionLabel("faeden_verschoben", ttFalsch)).toBe("[xx]Gesprächsfäden verschoben");
  });

  it("④ TOUT code du dépôt sort traduit — aucun n'échappe à tt()", () => {
    const stumm = BALAYAGE.codes.filter((c) => !aktionLabel(c, ttFalsch).startsWith("[xx]"));
    expect(stumm, `hors tt() : ${stumm.join(", ")}`).toEqual([]);
  });

  it("⑤ les libellés sont de l'ALLEMAND, pas le code déguisé", () => {
    // Un libellé qui vaut le code lui-même (ou son repli) ne dit rien de plus.
    const faul = BALAYAGE.codes.filter((c) => AKTION_LABEL[c] === c
      || AKTION_LABEL[c] === aktionRepli(c));
    expect(faul, `libellés paresseux : ${faul.join(", ")}`).toEqual([]);
    // Et aucun ne garde un souligné : c'était la marque du code brut.
    const strich = Object.entries(AKTION_LABEL).filter(([, l]) => l.includes("_"));
    expect(strich.map(([c]) => c)).toEqual([]);
  });

  it("⑥ les familles DYNAMIQUES (préfixe + donnée) se nomment aussi", () => {
    // `"kontrolle_" + status` (durchfuehrung/kontrolle.js l.112) : le suffixe
    // vient du magasin, il ne s'énumère pas — le préfixe, lui, se traduit.
    expect(BALAYAGE.praefixe.length, "le dépôt a des familles dynamiques").toBeGreaterThan(0);
    const ohne = BALAYAGE.praefixe.filter((p) => !AKTION_PRAEFIX[p]);
    expect(ohne, `préfixes sans libellé : ${ohne.join(", ")}`).toEqual([]);
    expect(aktionLabel("kontrolle_in Klärung", ttFalsch)).toBe("[xx]Kontrolle: [xx]in Klärung");
    expect(aktionLabel("nachtrag_eingereicht", ttFalsch)).toBe("[xx]Nachtrag: [xx]eingereicht");
    expect(aktionLabel("praesenz_anwesend", ttFalsch)).toBe("[xx]Präsenz: [xx]anwesend");
  });

  it("⑦ un code INCONNU garde le repli d'avant — le journal est append-only", () => {
    // Une version de 2024 a pu écrire n'importe quoi ; l'écran le montre.
    expect(aktionLabel("nie_gesehener_code", (s) => s)).toBe("nie gesehener code");
    expect(aktionLabel("", (s) => s)).toBe("");
    expect(aktionLabel(null, (s) => s)).toBe("");
    expect(aktionLabel(undefined, (s) => s)).toBe("");
  });

  it("⑧ elle ne tombe JAMAIS, quoi qu'elle lise (sœur de personText, n°128)", () => {
    for (const mauvais of [{ a: 1 }, [1, 2], 42, true, Symbol.iterator]) {
      expect(() => aktionLabel(mauvais, (s) => s)).not.toThrow();
    }
    // même si tt() lui-même explose : un écran d'audit ne dépend de personne.
    expect(aktionLabel("artikel_angelegt", () => { throw new Error("i18n kaputt"); }))
      .toBe("artikel angelegt");
  });

  it("⑨ les codes MORTS de la table sont EXACTEMENT les codes historiques", () => {
    // 03.09 (16 h) : codes en souligné, le balayage lit spur/pauseSpur.
    // Un plafond en dur (« au plus dix ») ne disait rien de juste : il montait
    // avec la dette et masquait le fait qu'un code puisse mourir sans que
    // personne le déclare. La règle exacte : un code de la table que le dépôt
    // n'émet plus EST un code historique, et un code historique n'est plus
    // émis. Les deux sens rougissent — le mort non déclaré ET l'historique
    // ressuscité.
    const tot = Object.keys(AKTION_LABEL).filter((c) => !BALAYAGE.codes.includes(c)).sort();
    const nichtErklaert = tot.filter((c) => !AKTION_HISTORISCH.includes(c));
    expect(nichtErklaert,
      `codes morts non déclarés historiques : ${nichtErklaert.join(", ")}`).toEqual([]);
    const wiederbelebt = AKTION_HISTORISCH.filter((c) => BALAYAGE.codes.includes(c));
    expect(wiederbelebt,
      `codes « historiques » encore émis : ${wiederbelebt.join(", ")}`).toEqual([]);
    // …et chaque historique a bien un libellé (une ligne de production sans
    // libellé, c'est le défaut K-1676 lui-même).
    expect([...AKTION_HISTORISCH].sort()).toEqual(tot);
  });
});
