// ============================================================
//  17.11.2026 · HF21 — hotfix du propriétaire (13:40Z) : l'écran MA « Team › Anträge › Leistungsnachweise » retravaillé.
//  Sous ui:ma_ln_suivi_v2 = "an" (AUS : l'écran d'hier). Pur affichage, mêmes données, mêmes gestes. Noms inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SakraLnSuivi from "../../modules/ln/components/SakraLnSuivi.jsx";
import { suiviTag, suiviWann, suiviTeile, LN_SUIVI_V2_SCHALTER, SUIVI_STIL } from "../../modules/ln/sakraLnSuivi.js";

const e = (key, status, tag, x = {}) => ({ key, status, baustelle: "Beispielstadt Hbf", dd: new Date(2026, 10, tag), d: 0, uhrzeit: "22:00-05:00", funktion: "150 SA", kunde: "Kunde X", dateien: [], ...x });
const EIN = [
  e("a", "angefordert", 6), e("b", "abgelehnt", 9, { motiv: "Unterschrift fehlt", note: "bitte neu" }),
  e("c", "eingereicht", 4, { dateien: [{ fileId: "f1", fname: "ln-c.pdf" }], rec: { zeitraum: { von: "2026-11-04", bis: "2026-11-05" } } }),
  e("d", "akzeptiert", 2, { dateien: [{ fileId: "f2", fname: "ln-d.pdf" }] }), e("g", "akzeptiert", 3),
];
const NM = [{ key: "n1", baustelle: "Musterdorf Gbf", datum: "2026-10-06", uhrzeit: "AB 08:00", grund: "unbestaetigt", text: "Schicht nicht bestätigt" },
  { key: "n2", baustelle: "Musterdorf Gbf", datum: "2026-10-07", uhrzeit: "Ab 10h00", grund: "ausfall", text: "Ausfallschicht — nicht gearbeitet" }];
const html = (p = {}) => renderToStaticMarkup(createElement(SakraLnSuivi, { eintraege: EIN, nichtMoeglich: NM, zeitraumVon: () => ({ von: "2026-11-06", bis: "2026-11-06" }), setZr: () => {},
  hochladen: () => {}, zuruecknehmen: () => {}, oeffnen: () => {}, regel: "REGEL-TEXT", hinweis: "HINWEIS-TEXT", kanal: createElement("div", null, "KANAL-INHALT"), ...p }));

describe("HF21 · le rangement (pur)", () => {
  it("le jour et l'heure au format de l'app", () => {
    expect(suiviTag("2026-10-06")).toBe("Di 06.10."); expect(suiviTag(new Date(2026, 10, 6))).toBe("Fr 06.11."); expect(suiviTag("")).toBe(""); expect(suiviTag("irgendwas")).toBe("irgendwas");
    expect(suiviWann("2026-10-06", "22:00-05:00")).toBe("Di 06.10. · 22:00 – 05:00");
    expect(suiviWann("2026-10-06", "AB 08:00")).toBe("Di 06.10. · ab 08:00");
    expect(suiviWann("2026-10-06", "")).toBe("Di 06.10.");
  });
  it("ce qui demande un geste d'abord (le refus en tête), rien n'est perdu", () => {
    const T = suiviTeile(EIN, NM);
    expect(T.zuTun.map((x) => x.key)).toEqual(["b", "a"]); expect(T.inPruefung.map((x) => x.key)).toEqual(["c"]);
    expect(T.erledigt.map((x) => x.key)).toEqual(["g", "d"]);   // les plus récentes d'abord
    expect(T.zahlen).toEqual({ zuTun: 2, inPruefung: 1, erledigt: 2, nichtMoeglich: 2 });
    expect(T.zuTun.length + T.inPruefung.length + T.erledigt.length).toBe(EIN.length);
    expect(suiviTeile(null, null).zahlen).toEqual({ zuTun: 0, inPruefung: 0, erledigt: 0, nichtMoeglich: 0 });
  });
});

describe("HF21 · l'écran", () => {
  const h = html();
  it("le résumé de tête : quatre nombres", () => {
    for (const [a, n] of [["ln-suivi-zutun", 2], ["ln-suivi-pruefung", 1], ["ln-suivi-erledigt", 2], ["ln-suivi-nicht", 2]])
      expect(h).toMatch(new RegExp(`data-anker="ln-suivi\\.zahl\\.${a}"[^>]*><b[^>]*>${n}</b>`));
  });
  it("d'abord ce qui demande un geste, avec son bouton ; la période sur UNE ligne (une grille de → à)", () => {
    expect(h.indexOf('data-anker="ln-suivi.zutun"')).toBeLessThan(h.indexOf('data-anker="ln-suivi.pruefung"'));
    expect(h.indexOf('data-anker="ln-suivi.pruefung"')).toBeLessThan(h.indexOf('data-anker="ln-suivi.erledigt"'));
    expect((h.match(/data-anker="ln-suivi\.hochladen"/g) || []).length).toBe(2);
    expect(h).toContain("Korrigieren &amp; neu hochladen"); expect(h).toContain("Leistungsnachweis hochladen");
    expect(h).toContain("Unterschrift fehlt"); expect(h).toContain("bitte neu");
    expect((h.match(/class="ln-suivi-zr"/g) || []).length).toBe(3); expect(SUIVI_STIL).toContain(".ln-suivi-zr{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)");
    expect((h.match(/data-anker="ln-suivi\.zeitraum"/g) || []).length).toBe(3);   // angefordert, abgelehnt, eingereicht
    // au téléphone chaque champ fait moins de 170 px : l'icône s'efface, le calque passe en petit (même remède que le profil)
    expect((h.match(/class="datum-feld inp mini ln-suivi-dat/g) || []).length).toBe(6);
    expect(SUIVI_STIL).toContain("@container (max-width:170px){.ln-suivi-dat .datum-icon{display:none}"); expect(SUIVI_STIL).not.toMatch(/#[0-9a-f]{3,6}\b/i);
  });
  it("« Akzeptiert » en liste compacte : une ligne par pièce, le PDF ouvrable, aucun bouton de dépôt", () => {
    const s = h.slice(h.indexOf('data-anker="ln-suivi.erledigt"'), h.indexOf('id="ln-suivi-nicht"'));
    expect((s.match(/data-anker="ln-suivi\.zeile"/g) || []).length).toBe(2); expect(s).toContain("ln-d.pdf"); expect(s).not.toContain("ln-suivi.hochladen");
    expect(s).toContain("Mo 02.11. · 22:00 – 05:00");
  });
  it("« Nicht möglich » replié par défaut, une ligne par Schicht, dates et heures au format de l'app", () => {
    expect(h).toMatch(/<details id="ln-suivi-nicht"[^>]*data-anker="ln-sakra\.nicht-moeglich">/); expect(h).not.toMatch(/<details id="ln-suivi-nicht"[^>]* open/);
    expect(h).toContain("Di 06.10. · ab 08:00"); expect(h).toContain("Mi 07.10. · ab 10:00");
    expect(h).not.toContain("2026-10-06"); expect(h).not.toContain("AB 08:00"); expect(h).not.toContain("Ab 10h00");
    expect(h).toContain("Schicht nicht bestätigt"); expect(h).toContain("Ausfallschicht — nicht gearbeitet");
  });
  it("la règle derrière « ⓘ », le Sakra-Kanal replié et renvoyé à Team", () => {
    expect(h).toMatch(/<details data-anker="ln-suivi\.regel"/); expect(h).toContain("REGEL-TEXT"); expect(h).toContain("HINWEIS-TEXT");
    expect(h).not.toContain('data-anker="ln-suivi.kanal"'); expect(h).not.toContain("KANAL-INHALT"); expect(h).not.toContain("auch im Team unter Chats"); // 18.11 : Sakra-Kanal effacé ici, il vit dans Team › Chats
  });
  it("en lecture seule (Ansicht) : les gestes sont éteints ; rien à faire : le dit ; vide : le texte de l'hôte", () => {
    const l = html({ nurLesen: true });
    expect((l.match(/data-anker="ln-suivi\.hochladen"[^>]* disabled/g) || []).length).toBe(2);
    expect(html({ eintraege: [EIN[3]] })).toContain("Nichts zu erledigen");
    const leer = html({ eintraege: [], leer: createElement("div", null, "LEER-TEXT") });
    expect(leer).toContain("LEER-TEXT"); expect(leer).not.toContain("Nichts zu erledigen");
  });
  it("pur affichage ; la clé, sa fiche, le montage ; l'écran d'hier garde ses lignes", () => {
    const S = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
    for (const f of ["modules/ln/components/SakraLnSuivi.jsx", "modules/ln/sakraLnSuivi.js"]) expect(S(f)).not.toMatch(/sSet\(|\.rpc\(|useSakraLn|lnRepository|\.insert\(|\.update\(/);
    expect(LN_SUIVI_V2_SCHALTER).toBe("ui:ma_ln_suivi_v2");
    const B = S("modules/ln/components/SakraLnBereich.jsx");
    expect(B).toContain("return lnSuiviV2An() ? <SakraLnSuivi"); // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(readFileSync(new URL("../../../docs/schalter/ui-ma-ln-suivi-v2.md", import.meta.url), "utf8")).toContain("ui:ma_ln_suivi_v2");
  });
});
