// D16 (Z1, 13.12.2026) — les réponses de Josan en « cartes à chiffres » (josan:antwort_premium_1213, AUS par défaut).
//  ① zahlen.js : les chiffres clés de la phrase de tête, mot pour mot ; rien de sûr → null (ordinal, date, heure,
//     reste d'un seul mot) ; jamais plus de 4 tuiles ; grille sans trou ;
//  ② rien ne se perd : chaque chiffre et chaque mot de la phrase d'origine est dans titre + tuiles + reste ;
//  ③ AUS (défaut) : `Standard` reçoit exactement les props d'hier (même entrée, mêmes rappels) ;
//  ④ AN : seule la phrase de tête change de forme ; les gestes, propositions et relais repartent avec l'entrée
//     d'origine ; refus, précision, autre langue → comme hier ;
//  ⑤ sur les vraies réponses (faktenraum + formulierung, mondes inventés des bancs J2) : invariants tenus ;
//  ⑥ AssistentFrage.jsx : aucune ligne ajoutée (951), une seule ligne d'appel ; classes de la feuille seulement.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { zwillingWelt, betriebWelt, ressourcenWelt, kfWelt } from "../../../lib/assistent/wissen/__tests__/j2-welten.js";

let karte = {};
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));

const { zahlenKarte, zahlLesen, saetzeTeilen, stueckeTeilen, raster, MAX_ZAHLEN } = await import("../antwortPremium/zahlen.js");
const { default: AntwortPremium, premiumEintrag, antwortPremiumAn, ZahlenKopf, ANTWORT_PREMIUM_SCHALTER } = await import("../antwortPremium/AntwortPremium.jsx");
const { frageStellen } = await import("../../../lib/assistent/faktenraum.js");
const { formulieren } = await import("../../../lib/assistent/formulierung.js");

const BASIS = { "josan:wissen_voll_1213": "an", "josan:wissen_kette_1213": "an", "zwilling:stundenkette_1213": "an", "zwilling:profil_regelkreis_1213": "an",
  "zwilling:regler_1213": "an", "zwilling:ablauf_kontrolle_1213": "an", "zwilling:ein_zustand_1213": "an", "zwilling:katalog_verteilung_1213": "an",
  "zwilling:mein_zwilling_1205": "an", "tagesbericht:modul": "an" };
beforeEach(() => { karte = { ...BASIS }; });

/** Chaque mot et chaque chiffre du texte (sans ponctuation). */
const woerter = (t) => String(t).toLowerCase().match(/[\p{L}\p{N}≈%€]+/gu) || [];
const ohneVerlust = (text, k) => {
  const aus = woerter([k.titel, ...k.zahlen.map((z) => `${z.wert} ${z.wort}`), k.rest].join(" "));
  const fehlt = woerter(text).filter((w) => !aus.includes(w));
  return fehlt;
};

describe("D16 ① — zahlen.js", () => {
  it("la Kette : titre, deux tuiles, le reste mot pour mot", () => {
    const t = "Kette der Stunde (diese und letzte Woche): 135 Std. beauftragt, 30 Std. verloren. Engpass: Nachgewiesen (LN-Management).";
    expect(zahlenKarte(t)).toEqual({ titel: "Kette der Stunde (diese und letzte Woche)",
      zahlen: [{ wert: "135 Std.", wort: "beauftragt", ton: "neutral" }, { wert: "30 Std.", wort: "verloren", ton: "gefahr" }],
      rest: "Engpass: Nachgewiesen (LN-Management)." });
  });
  it("Mein Regelkreis : 0 rouge = vert, « ≈ 32 Std. (geschätzt) blockiert » → « blockiert (geschätzt) », point-virgule", () => {
    const k = zahlenKarte("Mein Regelkreis (Geschäftsführung · Regler des Gesamtziels): 0 von 3 Zielen rot; deine Liste: 5 Fälle, ≈ 32 Std. (geschätzt) blockiert.");
    expect(k.titel).toBe("Mein Regelkreis (Geschäftsführung · Regler des Gesamtziels)");
    expect(k.zahlen).toEqual([{ wert: "0", wort: "von 3 Zielen rot", ton: "ok" }, { wert: "5", wort: "deine Liste: Fälle", ton: "neutral" },
      { wert: "≈ 32 Std.", wort: "blockiert (geschätzt)", ton: "gefahr" }]);
    expect(k.rest).toBe("");
  });
  it("Leistungsnachweise : trois tuiles, 0 abgelehnt en vert ; « rotes Ziel » est rouge", () => {
    expect(zahlenKarte("Leistungsnachweise: 1 fehlen, 0 abgelehnt, 7 zu prüfen.").zahlen.map((z) => z.ton)).toEqual(["gefahr", "ok", "neutral"]);
    expect(zahlenKarte("Alle Regelkreise: 1 von 15 Profilen haben ein rotes Ziel.").zahlen[0].ton).toBe("gefahr");
  });
  it("rien de sûr → null : ordinal, date, heure, sans chiffre, reste d'un seul mot", () => {
    expect(zahlenKarte("Engpass der Kette: 5. Nachgewiesen — 30 Std. von 30 Std. Lücke.")).toBeNull();
    expect(zahlenKarte("Am 16.12. arbeitet Muster Anna.")).toBeNull();
    expect(zahlenKarte("Schicht: 06:00 bis 14:00 in Bahnhof Muster.")).toBeNull();
    expect(zahlenKarte("Alles im Soll.")).toBeNull();
    expect(zahlenKarte("Jede geplante Person mit bestätigter Fahrt: rot, 1 Fall.")).toBeNull();
    expect(zahlenKarte("")).toBeNull();
  });
  it("au plus quatre tuiles ; le cinquième chiffre reste du texte", () => {
    const k = zahlenKarte("Woche: 1 Einsatz, 2 Personen, 3 Baustellen, 4 Fahrzeuge, 5 Unterkünfte.");
    expect(k.zahlen).toHaveLength(MAX_ZAHLEN);
    expect(k.rest).toBe("5 Unterkünfte.");
  });
  it("les phrases et morceaux : « Std. » n'est pas une fin de phrase, la virgule décimale et les parenthèses tiennent", () => {
    expect(saetzeTeilen("30 Std. Lücke bleibt. Zuständig: LN.")).toEqual(["30 Std. Lücke bleibt.", "Zuständig: LN."]);
    expect(stueckeTeilen("rot, weil 30 Std. fehlen (Ist 105 Std., Soll 121,5 Std.)")).toEqual(["rot", "weil 30 Std. fehlen (Ist 105 Std., Soll 121,5 Std.)"]);
    expect(zahlLesen("121,5 Std. geplant")).toEqual({ wert: "121,5 Std.", wort: "geplant", ton: "neutral" });
    expect(zahlLesen("1.250 € offen")).toEqual({ wert: "1.250 €", wort: "offen", ton: "neutral" });
  });
  it("la grille n'a jamais de trou : 1 → 1 colonne ; 2 et 4 → 2 ; 3 → la première sur toute la largeur", () => {
    expect(raster(1)).toEqual({ spalten: 1, heldBreit: false });
    expect(raster(2)).toEqual({ spalten: 2, heldBreit: false });
    expect(raster(3)).toEqual({ spalten: 2, heldBreit: true });
    expect(raster(4)).toEqual({ spalten: 2, heldBreit: false });
  });
});

describe("D16 ② — rien ne se perd", () => {
  it.each([
    "Kette der Stunde (diese und letzte Woche): 135 Std. beauftragt, 30 Std. verloren. Engpass: Nachgewiesen (LN-Management).",
    "Mein Regelkreis (Lohnbuchhaltung · 6. Freigegeben): 1 von 4 Zielen rot; deine Liste: 2 Fälle, ≈ 8 Std. (geschätzt) blockiert.",
    "Entscheidungsliste: 5 offene Punkte, dringendste zuerst.",
    "LN-Postfach: 1 erwartet, noch nicht eingegangen.",
    "Woche: 1 Einsatz, 2 Personen, 3 Baustellen, 4 Fahrzeuge, 5 Unterkünfte.",
  ])("%s", (t) => { expect(ohneVerlust(t, zahlenKarte(t))).toEqual([]); });
});

const eintragVon = (f) => ({ id: "e1", zeit: "2026-12-16T10:00:00", frage: "?", f });
const SATZ = (text, extra = {}) => ({ text, ...extra });

describe("D16 ③ ④ — le composant", () => {
  it("la clé est AUS par défaut et se lit sous son nom", () => {
    expect(ANTWORT_PREMIUM_SCHALTER).toBe("josan:antwort_premium_1213");
    expect(antwortPremiumAn()).toBe(false);
    karte[ANTWORT_PREMIUM_SCHALTER] = "an";
    expect(antwortPremiumAn()).toBe(true);
  });
  it("AUS : Standard reçoit exactement les props d'hier", () => {
    const e = eintragVon({ art: "antwort", saetze: [SATZ("Leistungsnachweise: 1 fehlen, 0 abgelehnt, 7 zu prüfen.")] });
    let erhalten = null;
    const Standard = (p) => { erhalten = p; return null; };
    const onVorschlag = () => {}, onGeste = () => {}, onRelais = () => {};
    renderToStaticMarkup(<AntwortPremium Standard={Standard} eintrag={e} sprache="de" onVorschlag={onVorschlag} onGeste={onGeste} onRelais={onRelais} relais={null} />);
    expect(erhalten.eintrag).toBe(e);
    expect(erhalten.onVorschlag).toBe(onVorschlag);
    expect(erhalten.onGeste).toBe(onGeste);
    expect(erhalten.onRelais).toBe(onRelais);
    expect(erhalten.Standard).toBeUndefined();
  });
  it("AN : seule la phrase de tête change ; les rappels repartent avec l'entrée d'origine", () => {
    karte[ANTWORT_PREMIUM_SCHALTER] = "an";
    const kopf = SATZ("Leistungsnachweise: 1 fehlen, 0 abgelehnt, 7 zu prüfen.", { quelleText: "Leistungsnachweise" });
    const zweiter = SATZ("Baustelle Muster: 1 fehlt.", { block: "fakten" });
    const e = eintragVon({ art: "antwort", saetze: [kopf, zweiter], gesten: [{ id: "g" }] });
    let erhalten = null;
    const Standard = (p) => { erhalten = p; return null; };
    const rufe = [];
    renderToStaticMarkup(<AntwortPremium Standard={Standard} eintrag={e} sprache="de"
      onVorschlag={(x, v) => rufe.push(["v", x, v])} onGeste={(x, g) => rufe.push(["g", x, g])} onRelais={(x, r) => rufe.push(["r", x, r])} />);
    expect(erhalten.eintrag).not.toBe(e);
    expect(erhalten.eintrag.f.saetze[1]).toBe(zweiter);
    expect(erhalten.eintrag.f.saetze[0].quelleText).toBe("Leistungsnachweise");
    expect(erhalten.eintrag.f.gesten).toBe(e.f.gesten);
    const html = renderToStaticMarkup(<p className="ja-kopf">{erhalten.eintrag.f.saetze[0].text}</p>);
    expect(html).toContain("Leistungsnachweise</span>");
    expect((html.match(/data-anker="assistent.zahl"/g) || []).length).toBe(3);
    expect(html).not.toMatch(/class="kpis/);
    expect(html).not.toContain("grid-");   // 24.12.2026 : les chiffres se lisent sur une ligne, sans tuile ni grille
    erhalten.onVorschlag(erhalten.eintrag, "V"); erhalten.onGeste(erhalten.eintrag, "G"); erhalten.onRelais(erhalten.eintrag, "R");
    expect(rufe.map((r) => r[1])).toEqual([e, e, e]);
    expect(rufe.map((r) => r[2])).toEqual(["V", "G", "R"]);
    // L'entrée d'origine n'est pas touchée : la voix lit toujours la phrase entière.
    expect(e.f.saetze[0].text).toBe("Leistungsnachweise: 1 fehlen, 0 abgelehnt, 7 zu prüfen.");
  });
  it("AN : refus, précision, autre langue, rien de sûr → comme hier", () => {
    karte[ANTWORT_PREMIUM_SCHALTER] = "an";
    const t = "Leistungsnachweise: 1 fehlen, 0 abgelehnt, 7 zu prüfen.";
    expect(premiumEintrag(eintragVon({ art: "refus", saetze: [SATZ(t)] }))).toBeNull();
    expect(premiumEintrag(eintragVon({ art: "praezisierung", saetze: [SATZ(t), SATZ("Welche?")] }))).toBeNull();
    expect(premiumEintrag(eintragVon({ art: "antwort", saetze: [SATZ(t)] }), "fr")).toBeNull();
    expect(premiumEintrag(eintragVon({ art: "antwort", saetze: [SATZ("Alles im Soll.")] }))).toBeNull();
    expect(premiumEintrag({ id: "x" })).toBeNull();
  });
  it("la tête : chiffres et libellés lisibles (aucune pastille minuscule : .ja-karte-z, pas .kl)", () => {
    const html = renderToStaticMarkup(<ZahlenKopf karte={zahlenKarte("Kette: 135 Std. beauftragt, 30 Std. verloren.")} />);
    expect(html).toContain('class="kv"');
    expect(html).toContain('class="ja-karte-z"');
    expect(html).not.toContain('class="kl"');
    expect(html).toContain("var(--st-gefahr)");
  });
});

describe("D16 ⑤ — sur les vraies réponses de Wily", () => {
  const FRAGEN = [
    [zwillingWelt, "chefin", "Wie steht die Kette der Stunde?"],
    [zwillingWelt, "chefin", "Wie steht mein Regelkreis?"],
    [zwillingWelt, "chefin", "Sind alle Regelkreise grün?"],
    [zwillingWelt, "chefin", "Welche Bedingungen blockieren Stunden?"],
    [zwillingWelt, "chefin", "Was ist der Engpass?"],
    [zwillingWelt, "chefin", "Warum ist Nachgewiesen rot?"],
    [zwillingWelt, "lnb", "Wie steht mein Regelkreis?"],
    [zwillingWelt, "chefin", "Was steht in der Entscheidungsliste?"],
    [betriebWelt, "chefin", "Welche Schichten sind unbesetzt?"],
    [betriebWelt, "chefin", "Welche Urlaubsanträge sind offen?"],
    [betriebWelt, "chefin", "Wie sieht der Wochenplan aus?"],
    [ressourcenWelt, "chefin", "Welche Fahrzeuge haben wir?"],
    [kfWelt, "chefin", "Wie viele Leistungsnachweise fehlen?"],
  ];
  it.each(FRAGEN)("%#  %s %s — %s", (welt, drole, frage) => {
    karte[ANTWORT_PREMIUM_SCHALTER] = "an";
    const f = formulieren(frageStellen(frage, { drole }, welt()), "de");
    const kopf = (f.saetze || []).filter((s) => !s.grenze).find((s) => s.kopf) || (f.saetze || []).filter((s) => !s.grenze)[0];
    const k = kopf && typeof kopf.text === "string" ? zahlenKarte(kopf.text) : null;
    const neu = premiumEintrag(eintragVon(f));
    expect(!!neu).toBe(!!k && f.art === "antwort");
    if (!k) return;
    expect(k.zahlen.length).toBeGreaterThan(0);
    expect(k.zahlen.length).toBeLessThanOrEqual(MAX_ZAHLEN);
    for (const z of k.zahlen) {
      expect(z.wert).toMatch(/\d/);
      expect(z.wort.length).toBeGreaterThan(0);
      expect(z.wort.length).toBeLessThanOrEqual(42);
      expect(`${z.wert} ${z.wort}`).not.toMatch(/undefined|null|NaN/);
    }
    expect(ohneVerlust(kopf.text, k)).toEqual([]);
  });
  it("au moins la moitié de ces réponses porte des chiffres en tuiles (sinon la carte ne servirait à rien)", () => {
    karte[ANTWORT_PREMIUM_SCHALTER] = "an";
    const mit = FRAGEN.filter(([welt, drole, frage]) => premiumEintrag(eintragVon(formulieren(frageStellen(frage, { drole }, welt()), "de"))));
    expect(mit.length).toBeGreaterThanOrEqual(Math.ceil(FRAGEN.length / 2));
  });
});

describe("D16 ⑥ — AssistentFrage.jsx et la feuille", () => {
  const SRC = readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8");
  it("aucune ligne ajoutée (951) ; la réponse passe par AntwortPremium, une seule fois", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(SRC.match(/<AntwortPremium Standard=\{Antwort\} eintrag=\{zeigen\(x\)\}/g)).toHaveLength(1);
    expect(SRC.match(/<Antwort /g) || []).toHaveLength(0);
    expect(SRC).toMatch(/from "\.\.\/\.\.\/\.\.\/lib\/assistent\/lesart\.js"; import AntwortPremium from "\.\.\/antwortPremium\/AntwortPremium\.jsx";/);
  });
  it("les classes de la tête existent dans la feuille commune", () => {
    const css = readFileSync("src/styles.js", "utf8");
    for (const c of ["kpi", "ka", "kv", "ja-karte-z", "ja-satz", "ja-kopf"]) expect(css).toMatch(new RegExp(`\\.${c}\\{`));
    const jetons = css + readFileSync("src/styles/tokens.js", "utf8");   // les tailles (--fs-*) sont déclarées dans tokens.js
    for (const v of ["--st-gefahr", "--st-ok", "--akzent", "--fs-3xl", "--fs-2xl", "--sp-2", "--sp-3"]) expect(jetons).toMatch(new RegExp(`${v}["']?\\s*:`));
  });
});
