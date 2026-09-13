// ============================================================
//  15.08 · DÉFAUT n°161 — « AUSGABE » N'EST PAS « PROBLÈME ».
//
//  TEST 7, clause 5, que le spec nomme mot pour mot : « les traductions ont
//  un SENS — chasse les contresens automatiques (« Ausgabe » n'est pas
//  « problème ») ». Mesuré dans les dictionnaires, puis à l'écran :
//
//    « Ausgabe stornieren »  → « Annuler le problème » · « Cancel issue »
//                              « Sorunu iptal et » · « Anuluj problem »
//                              « Anulează problema »
//    « Ausgabe geplant »     → « Édition prévue » · « Sürüm planlandı »
//    « Ausgabe in Prüfung »  → « Édition en cours de révision »
//    « Ausgabe storniert »   → « Sayı iptal edildi » (le NOMBRE annulé)
//                              « Emisiune anulată » (l'ÉMISSION annulée)
//    « Zustand bei Ausgabe » → « Państwo, o którym mowa » et « söz konusu
//                              devlet » — l'ÉTAT au sens de PAYS.
//
//  Le bouton qui annule une sortie de matériel proposait d'« annuler le
//  problème » ; le champ qui demande l'état du matériel à la remise
//  demandait, en polonais, de quel PAYS il s'agissait.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : la machine a choisi
//  un sens et personne n'a relu sa sortie DANS SON CONTEXTE MÉTIER.
//
//  RÉFÉRENCE : le sens allemand du domaine Material (une Ausgabe est une
//  SORTIE de matériel vers quelqu'un) et le vocabulaire que l'app emploie
//  déjà correctement — jamais la table recopiée.
// ============================================================
import { describe, it, expect } from "vitest";
import { ttFor, LANGS } from "../i18n.js";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
/** Les 13 clés du domaine Material qui parlaient d'autre chose. */
const SCHLUESSEL = [
  "Ausgabe", "Ausgabe erfasst", "Ausgabe fehlgeschlagen", "Ausgabe geplant",
  "Ausgabe in Prüfung", "Ausgabe stornieren", "Ausgabe stornieren?", "Ausgabe storniert",
  "Ausgabe stornieren — Menge kehrt ins Lager zurück, die Buchung bleibt dokumentiert",
  "Ausgabe storniert — Material zurück im Lager", "Ausgabe verbindlich buchen",
  "Ausgabe-Prozess öffnen", "Zustand bei Ausgabe",
];
/** Les sens que le mot allemand N'A PAS ici : incident, édition, version,
 *  sortie-de-données, porte de sortie, et l'État-nation. */
const FALSCHER_SINN =
  /probl[eè]m|problem|sorun|issue|[ée]dition|edition|sürüm|wydanie w[ye]|ediți|emisiune|output|dane wyjści|wyjście nie|çıktı|sayı|devlet|państwo|statul în cauză|état en cause/i;

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : le dictionnaire, par sa surface exportée (ttFor).
// ------------------------------------------------------------
describe("n°161 · UNIT — le mot dit ce qu'il désigne", () => {
  it("① aucune des 13 clés ne parle plus d'incident, d'édition, de version ou d'un pays", () => {
    const fautes = [];
    for (const lang of SPRACHEN)
      for (const k of SCHLUESSEL) {
        const v = ttFor(lang, k);
        if (FALSCHER_SINN.test(v)) fautes.push(`${lang} · ${k} → « ${v} »`);
      }
    expect(fautes, fautes.join("\n")).toEqual([]);
  });

  it("② chacune des 13 clés est TRADUITE dans les cinq langues — jamais laissée en allemand", () => {
    const fehlt = [];
    for (const lang of SPRACHEN)
      for (const k of SCHLUESSEL)
        if (ttFor(lang, k) === k) fehlt.push(`${lang} · ${k}`);
    expect(fehlt, fehlt.join(" · ")).toEqual([]);
  });

  it("③ le cas nommé par le spec, dans les cinq langues : on annule une SORTIE", () => {
    // le verbe d'annulation reste, mais l'objet annulé est la sortie de matériel
    expect(ttFor("fr", "Ausgabe stornieren")).toBe("Annuler la sortie");
    expect(ttFor("en", "Ausgabe stornieren")).toBe("Cancel hand-out");
    expect(ttFor("tr", "Ausgabe stornieren")).toBe("Çıkışı iptal et");
    expect(ttFor("pl", "Ausgabe stornieren")).toBe("Anuluj wydanie");
    expect(ttFor("ro", "Ausgabe stornieren")).toBe("Anulează ieșirea");
  });

  it("④ l'état du MATÉRIEL à la remise n'est plus un pays", () => {
    for (const lang of SPRACHEN) {
      const v = ttFor(lang, "Zustand bei Ausgabe");
      expect(v, `${lang} : « ${v} »`).not.toMatch(/devlet|państwo|statul|état en cause|state at issue/i);
    }
    expect(ttFor("pl", "Zustand bei Ausgabe")).toBe("Stan przy wydaniu");
    expect(ttFor("tr", "Zustand bei Ausgabe")).toBe("Çıkıştaki durum");
  });

  it("⑤ le retour accepté, qui n'avait AUCUNE traduction, en a cinq", () => {
    for (const lang of SPRACHEN) {
      const v = ttFor(lang, "Rückgabe akzeptiert");
      expect(v, `${lang} sans traduction`).not.toBe("Rückgabe akzeptiert");
      expect(v.length).toBeGreaterThan(3);
    }
  });

  it("⑥ le terme du domaine est le MÊME dans toute la famille d'une langue", () => {
    // sortie · hand-out · çıkış · wydanie · ieșire — un seul mot par langue,
    // sinon l'écran raconte deux histoires pour un seul objet.
    const stamm = { fr: /sortie/i, en: /hand-out/i, tr: /çıkış/i, pl: /wydani|wydanie/i, ro: /ieșir/i };
    for (const lang of SPRACHEN) {
      const abweichend = SCHLUESSEL
        .filter((k) => k !== "Rückgabe akzeptiert")
        .filter((k) => !stamm[lang].test(ttFor(lang, k)));
      expect(abweichend, `${lang} : ${abweichend.join(" · ")}`).toEqual([]);
    }
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le vrai traducteur de l'app et les vrais écrans.
// ------------------------------------------------------------
import { readFileSync } from "node:fs";
const NETT = (p) => readFileSync(new URL(p, import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const MAT_VIEW = NETT("../modules/material/components/MaterialMaBereich.jsx");
const I18N_SRC = NETT("../i18n.js");

describe("n°161 · KETTE — du dictionnaire jusqu'aux écrans qui emploient le mot", () => {
  it("⑦ les six langues existent bien, et `de` reste la source", () => {
    expect(LANGS.map(([k]) => k)).toEqual(["de", "fr", "en", "tr", "pl", "ro"]);
    for (const k of SCHLUESSEL) expect(ttFor("de", k), "l'allemand ne se traduit pas").toBe(k);
  });

  it("⑧ écran → dictionnaire : les libellés que le MA voit passent par ces clés", () => {
    // n°157 a posé « Ausgabe storniert » / « Ausgabe fehlgeschlagen » dans le
    // registre du Mitarbeiter : ce sont exactement des clés corrigées ici.
    expect(MAT_VIEW).toMatch(/tt\([\s\S]{0,80}"Ausgabe storniert"/);
    expect(MAT_VIEW).toMatch(/"Ausgabe fehlgeschlagen"/);
    for (const k of ["Ausgabe storniert", "Ausgabe fehlgeschlagen"])
      for (const lang of SPRACHEN)
        expect(ttFor(lang, k), `${lang} · ${k}`).not.toBe(k);
  });

  it("⑨ la correction vit dans le bloc CURÉ, après la table générée", () => {
    // sinon le prochain passage de la machine l'écraserait en silence.
    //
    // 13.09.2026 — LA RÈGLE N'A PAS CHANGÉ, SA FORME OUI. La fusion ne
    // s'écrivait plus `I18N_AUTO[lang]` : le tableau des 7 051 chaînes ne part
    // plus au démarrage (841 ko sur le fil pour cinq langues dont un lecteur
    // allemand n'en lit aucune) et arrive par `uebersetzungenEinmischen`. Ce
    // banc cherchait le vieux texte, ne le trouvait plus, et rendait -1 : il
    // aurait pu être effacé comme « périmé », alors que ce qu'il garde est
    // toujours vrai et toujours fragile. Il le garde donc sous la forme neuve,
    // en DEUX temps, parce que la propriété se joue maintenant à deux endroits.
    const iBlock = I18N_SRC.indexOf("function nachtraege(){");
    const iKur = I18N_SRC.indexOf('"Ausgabe stornieren":"Annuler la sortie"');
    expect(iBlock, "le bloc curé doit exister").toBeGreaterThan(0);
    expect(iKur, "la correction doit vivre DANS le bloc curé").toBeGreaterThan(iBlock);

    // ② et le bloc curé doit être rejoué APRÈS la fusion, dans cet ordre.
    const fusion = I18N_SRC.slice(I18N_SRC.indexOf("export function uebersetzungenEinmischen"));
    const iAuto = fusion.indexOf("Object.assign(I18N[lang], auto[lang]");
    const iRejeu = fusion.indexOf("nachtraege();");
    expect(iAuto, "la fusion du tableau généré doit être là").toBeGreaterThan(0);
    expect(iRejeu, "le bloc curé est rejoué AVANT la fusion — il sera écrasé")
      .toBeGreaterThan(iAuto);
  });
});
