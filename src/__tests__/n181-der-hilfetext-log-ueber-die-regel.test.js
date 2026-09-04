// ============================================================
//  16.08 · TEST 16 · DÉFAUT n°181 — LE TEXTE D'AIDE DÉCRIVAIT UN RÉGIME
//  QUI N'ÉTAIT PAS EN VIGUEUR.
//
//  L'écran « Dokumente & Scheine » affirmait, au-dessus des types :
//
//      « PFLICHT = Voraussetzung: FEHLT das Dokument oder ist es
//        abgelaufen/ungeprüft, ist der Mitarbeiter für ALLE Funktionen
//        gesperrt (J-30/J-7 Warnung). »
//
//  Mesuré en production : j'ai créé un type `P-TEST16-DOK` avec
//  `pflicht: true` que PERSONNE ne possède. « WER IST NICHT PLANBAR » est
//  resté à **(0)**.
//
//  Et l'app a raison. Le blocage sur document MANQUANT n'existe que sous le
//  régime `auch_fehlend` — réglable, décision du 24.07 — et le régime par
//  défaut est `nur_abgelaufen` : seul un document PRÉSENT et périmé bloque.
//  Aucun réglage n'est enregistré en production, donc c'est le défaut qui
//  s'applique.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. Le régime est une
//  donnée ; le texte était figé en dur et ne la lisait pas.
//
//  CE QUE ÇA COÛTAIT : quelqu'un qui coche « Pflicht » en lisant cette
//  phrase croit poser une condition d'entrée. L'absence du document ne
//  bloquera personne, et rien ne le lui dira. C'est le contraire d'un faux
//  avertissement — c'est une fausse assurance, et elle est plus dangereuse :
//  on ne vérifie pas ce qu'on croit déjà protégé.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dokumentRegel, DOKUMENT_REGEL_STANDARD, DOKUMENT_REGELN, maPlanbar }
  from "../modules/verwaltung/logic.js";

const SRC = readFileSync(new URL("../../src/modules/verwaltung/components/VerwaltungBereich.jsx",
  import.meta.url), "utf8");
const NOW = new Date("2026-08-16T09:00:00Z");
const TYP_PFLICHT = { id: "t1", name: "P-TEST16-DOK", kategorie: "schein", pflicht: true };

describe("n°181 · UNIT — le régime en vigueur, et ce qu'il fait vraiment", () => {
  it("① le régime par défaut ne bloque PAS sur un document absent", () => {
    expect(DOKUMENT_REGEL_STANDARD).toBe("nur_abgelaufen");
    expect(dokumentRegel(null)).toBe("nur_abgelaufen");
    expect(dokumentRegel({ dokumentRegel: "quatsch" }),
      "une valeur inconnue retombe sur le défaut").toBe("nur_abgelaufen");
  });

  it("② ⭐ le fait mesuré à l'écran : type Pflicht + dossier vide = planifiable", () => {
    const r = maPlanbar([], [TYP_PFLICHT], [], NOW, null);
    expect(r.planbar, "c'est ce que l'app affichait — et elle avait raison").toBe(true);
  });

  it("③ sous le régime strict, le même dossier vide bloque — avec son motif", () => {
    const r = maPlanbar([], [TYP_PFLICHT], [], NOW, { dokumentRegel: "auch_fehlend" });
    expect(r.planbar).toBe(false);
    expect(r.gruende[0]).toMatchObject({ typName: "P-TEST16-DOK", fehlt: true });
  });

  it("④ dans les DEUX régimes, un document présent et périmé bloque", () => {
    const dok = { id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2025-01-01" };
    for (const regel of DOKUMENT_REGELN)
      expect(maPlanbar([dok], [TYP_PFLICHT], [], NOW, { dokumentRegel: regel }).planbar,
        `régime ${regel}`).toBe(false);
  });
});

describe("n°181 · KETTE — le texte affiché suit le régime", () => {
  it("⑤ ⭐ l'écran choisit sa phrase selon `dokumentRegel`", () => {
    expect(SRC.includes("const regel = dokumentRegel(einstellungen)"),
      "le texte doit LIRE le régime, pas le supposer").toBe(true);
    expect(SRC.includes('regel === "auch_fehlend"'),
      "et il doit s'y adapter").toBe(true);
  });

  it("⑥ ⭐ la phrase du régime courant DIT que l'absence ne bloque pas", () => {
    expect(SRC.includes("Ein FEHLENDES Dokument sperrt derzeit NICHT — das ist einstellbar."),
      "sinon on laisse croire à une protection qui n'existe pas").toBe(true);
  });

  it("⑦ la phrase du régime strict reste disponible, mot pour mot", () => {
    expect(SRC.includes("fehlt das Dokument oder ist es abgelaufen/ungeprüft"),
      "elle redevient vraie dès qu'on règle `auch_fehlend`").toBe(true);
  });

  it("⑧ le composant REÇOIT le réglage — sans quoi il lirait toujours le défaut", () => {
    // 04.09 (ronde ABC) : l appel porte aussi akteur / rolle / darfRueckweg (portes de retour de la Verwaltung),
    // sur plusieurs lignes — le reglage voyage toujours en tete.
    expect(/<DokumentTypen vw=\{vw\} toast=\{toast\} einstellungen=\{einstellungen\}[\s\S]{0,300}?\/>/.test(SRC))
      .toBe(true);
  });

  it("⑨ la phrase du régime courant est traduite dans les cinq langues (I6)", () => {
    const i18n = readFileSync(new URL("../../src/i18n.auto.js", import.meta.url), "utf8");
    const LANGS = ["fr", "en", "tr", "pl", "ro"];
    // les bornes de chaque bloc de langue, pour chercher DANS le bloc
    const starts = LANGS.map((lg) => ({ lg, i: i18n.indexOf(`"${lg}": {`) }));
    expect(starts.every((x) => x.i > 0), "les cinq blocs doivent exister").toBe(true);
    const bornes = [...starts].sort((a, b) => a.i - b.i);
    for (let k = 0; k < bornes.length; k++) {
      const bis = k + 1 < bornes.length ? bornes[k + 1].i : i18n.length;
      const bloc = i18n.slice(bornes[k].i, bis);
      expect(bloc.includes("sperrt derzeit NICHT"),
        `traduction manquante : ${bornes[k].lg}`).toBe(true);
    }
  });
});
