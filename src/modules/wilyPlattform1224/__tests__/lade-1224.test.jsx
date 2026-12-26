// ============================================================
//  24.12.2026 · LOT 5 — LA FENÊTRE « WILY » DES AUTRES ÉCRANS (Lade.jsx). Monde inventé, rendu sans navigateur.
//   ① la porte : clé éteinte, le tiroir d'hier ; ② les phrases : une en grand, les autres en ligne, un seul bouton ; le silence et « pas lu » se disent ;
//   ③ le meilleur plan : seulement sur sa semaine, avec le droit ; ④ l'écran ou la conversation ; ⑤ le Brief et la présence de la plateforme ; ⑥ le rendu et ses ancres.
// ============================================================
import { afterEach, describe, expect, it } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import AssistentFrage from "../../assistent/components/AssistentFrage.jsx";
import { istEntwurfZeile } from "../../assistent/handelnKonto.js";
import JosanTiroir from "../../smart/components/JosanTiroir.jsx";
import { BEIFAHRER_GRUND } from "../../../lib/smart/beifahrer.js";
import { tiroirKontext } from "../../../lib/smart/tiroir.js";
import { weekLabel } from "../../../lib/dates.js";
import Lade from "../Lade.jsx";
import { wilyPlattformSetzen } from "../schalter.js";
import { SITZ, briefVon, ladeBild, planBild, planOrt, seheWort, sitzNach } from "../daten/lade.js";
import { anfang, briefLegen, briefLesen, briefWeg, plattformAbonnieren, plattformDa, plattformMelden } from "../zustand.js";

const JETZT = Date.parse("2026-12-24T10:00:00Z"), WOCHE = { monday: "2026-12-21", tag: "21.12-27.12.26" }, nix = () => {};
const PLAN = tiroirKontext({ schirm: "Wochenplan", woche: weekLabel(WOCHE) });
const satz = (id, mehr = {}) => ({ id, regel: "regel_x", dimension: "kompass", schwere: "info", text: `Sache ${id}`, ursache: "Weil es so ist.", namen: ["Testdorf BÜ"], wochentag: null, anzahl: null, aktion: { view: "plan", anker: null }, geste: "Schicht im Wochenplan ansehen", bis: null, ...mehr });
const band = (saetze, mehr = {}) => ({ gelesen: true, grund: null, saetze, weitere: 0, anderswo: 0, ...mehr });
const feld = h(AssistentFrage, { kontext: { drole: "einsatzleiter", person: { name: "Alba Testmann" }, schreibRechte: null }, welt: () => ({ data: { weeks: [WOCHE] } }), speicher: null, meldungen: [], tueren: { gehZu: nix } });
const props = (mehr = {}) => ({ offen: true, onZu: nix, kontext: PLAN, beifahrer: band([satz("a"), satz("b")]), onGehZu: nix, onSpaeter: nix, onDossier: nix, onGanz: nix, onLage: nix, ...mehr });
const fenster = (mehr) => r(h(Lade, props(mehr), feld));
afterEach(() => { wilyPlattformSetzen(null); briefWeg(); });

describe("① la porte", () => {
  it("clé éteinte : le tiroir d'hier ; fermé : rien", () => {
    wilyPlattformSetzen(false);
    const html = r(h(JosanTiroir, props(), feld));
    expect(html).toContain('class="jd-tiroir jt"'); expect(html).not.toContain("wpl-lade"); expect(r(h(JosanTiroir, props({ offen: false }), feld))).toBe("");
  });
  it("clé allumée : jamais les deux", () => { wilyPlattformSetzen(true); expect(r(h(JosanTiroir, props(), feld))).not.toContain("jd-tiroir"); });
});

describe("② les phrases", () => {
  it("« Ich sehe » : l'écran et la semaine, sans ses dates", () => {
    expect(seheWort(PLAN)).toBe("Ich sehe: Wochenplan, KW 52"); expect(seheWort([])).toBe("Dieser Schirm gibt keinen Kontext mit.");
  });
  it("pas lu et silence se disent ; le bouton est le geste, en court", () => {
    expect(ladeBild(null)).toMatchObject({ gelesen: false, still: "Wily hat die Warteschlange noch nicht gelesen." });
    expect(ladeBild(band([], { grund: BEIFAHRER_GRUND.NICHTS })).still).toBe("Auf diesem Schirm hat Wily nichts zu sagen.");
    expect(ladeBild(band([], { grund: BEIFAHRER_GRUND.KOMPASS_HIER, anderswo: 9 }))).toMatchObject({ still: "Auf diesem Schirm steht der Kompass selbst.", mehr: "" });
    expect(ladeBild(band([satz("a")], { weitere: 2, anderswo: 3 }))).toMatchObject({ mehr: "hier", still: "", zeilen: [{ titel: "Sache a", unter: "Testdorf BÜ", knopf: { wort: "Ansehen" } }] });
  });
  it("sans écran où aller : pas de bouton ; une phrase dite trois fois dit trois", () => {
    const [z] = ladeBild(band([satz("a", { aktion: { view: null }, anzahl: 3 })])).zeilen;
    expect(z.knopf).toBe(null); expect(z.unter).toContain("3 Stellen");
  });
});

describe("③ le meilleur plan", () => {
  const wert = { roh: { V: {}, stand: { weeks: [WOCHE] } }, karte: { art: "besser", uebernehmbar: true, zahl: "+22,5", einheit: "Stunden mehr möglich", satz: "Zwei springen ein.", danach: "7,5 Stunden bleiben offen.", liste: "", sicht: {}, schritte: [{ id: "1", wann: "Fr 25. Dez.", was: "Enno Sandmark springt ein", wo: "Testdorf BÜ", gut: false }, { id: "geprueft", wann: "Geprüft", was: "Ruhezeit", wo: "", gut: true }] } };
  const opt = { kontext: PLAN, profil: "einsatzleiter", jetzt: JETZT };
  it("sur sa semaine, avec le droit", () => {
    expect(planBild(wert, opt)).toMatchObject({ titel: "So wären 22,5 Stunden mehr besetzt.", rest: "7,5 Stunden bleiben offen.", fakten: [["Enno Sandmark springt ein", "Fr 25. Dez. · Testdorf BÜ"], ["Geprüft", "Ruhezeit"]] });
    expect(planBild({ ...wert, karte: { ...wert.karte, zahl: "+1", einheit: "Stunde mehr möglich" } }, opt).titel).toBe("So wäre 1 Stunde mehr besetzt.");
  });
  it("ailleurs, une autre semaine, sans le droit, rien à prendre : rien", () => {
    expect(planBild(wert, { ...opt, kontext: tiroirKontext({ schirm: "Lage", woche: weekLabel(WOCHE) }) })).toBe(null);
    expect(planBild(wert, { ...opt, kontext: tiroirKontext({ schirm: "Wochenplan", woche: weekLabel({ monday: "2026-12-28" }) }) })).toBe(null);
    expect(planBild(wert, { ...opt, profil: "mitarbeiter" })).toBe(null);
    expect(planBild({ ...wert, karte: { ...wert.karte, uebernehmbar: false } }, opt)).toBe(null); expect(planBild(null, opt)).toBe(null);
  });
  it("le calcul n'est demandé que là où le plan aurait sa place", () => {
    const o = { kontext: PLAN, weeks: [WOCHE], profil: "einsatzleiter", jetzt: JETZT }; expect(planOrt(o)).toBe(true);
    for (const x of [{ profil: "mitarbeiter" }, { weeks: null }, { jetzt: JETZT + 7 * 864e5 }, { kontext: tiroirKontext({ schirm: "Lage", woche: weekLabel(WOCHE) }) }]) expect(planOrt({ ...o, ...x })).toBe(false);
  });
});

describe("④ l'écran, ou la conversation", () => {
  it("rouverte au même endroit : là où l'on était ; ailleurs : l'écran d'abord ; ouverte, elle suit", () => {
    expect(sitzNach(SITZ, { offen: false, schirm: "Lage" })).toBe(SITZ);
    const a = { ...sitzNach(SITZ, { offen: true, schirm: "Lage" }), ort: "gespraech" }, zu = sitzNach(a, { offen: false, schirm: "Lage" });
    expect(sitzNach(a, { offen: true, schirm: "Lage" })).toBe(a);
    expect(sitzNach(zu, { offen: true, schirm: "Lage" }).ort).toBe("gespraech"); expect(sitzNach(zu, { offen: true, schirm: "Material" }).ort).toBe("start");
    expect(sitzNach(a, { offen: true, schirm: "Material" })).toMatchObject({ ort: "gespraech", wechsel: 1 });
  });
});

describe("⑤ le Brief et la présence", () => {
  it("une question se repose ; un ordre revient avec son brouillon, répondu il ne se redemande pas", () => {
    const offen = { id: "a7", stand: "offen", frage: "Nimm Enno.", geste: null };
    expect(briefVon(null)).toEqual({ reiter: "gespraech" }); expect(briefVon({ frage: "Wer fehlt?", befehl: false })).toEqual({ text: "Wer fehlt?" });
    expect(briefVon({ frage: "Nimm Enno.", befehl: true }, [offen])).toEqual({ text: "Nimm Enno.", entwurfId: "a7" });
    for (const a of [offen, { ...offen, stand: "erledigt" }, { ...offen, geste: { art: "auftrag" } }]) expect("entwurfId" in briefVon({ frage: "Nimm Enno.", befehl: true }, [a])).toBe(istEntwurfZeile(a));
  });
  it("il passe avant le texte de l'hôte, vaut une minute, et part une fois lu", () => {
    briefLegen({ text: "Wer fehlt?" }, JETZT); expect(briefLesen(JETZT + 59000).text).toBe("Wer fehlt?"); expect(briefLesen(JETZT + 61000)).toBe(null);
    expect(anfang("alt", "heute", { text: "Wer fehlt?" })).toEqual({ reiter: "gespraech", frage: { text: "Wer fehlt?", t: 1 }, antwort: null });
    expect(anfang("alt", "heute", { reiter: "smart" }).reiter).toBe("smart"); expect(anfang("", "heute").reiter).toBe("heute");
    briefWeg(); expect(briefLesen(JETZT)).toBe(null);
  });
  it("la plateforme arrive et repart, dite aux abonnés ; partir deux fois ne compte qu'une", () => {
    let n = 0; const ab = plattformAbonnieren(() => { n += 1; }), weg = plattformMelden();
    expect(plattformDa()).toBe(true); weg(); weg(); expect(plattformDa()).toBe(false); expect(n).toBe(2); ab();
  });
});

describe("⑥ le rendu", () => {
  it("une chose en grand, « Auch hier », le champ au pied ; toutes les ancres du tiroir d'hier existent", () => {
    const html = fenster();
    for (const a of ["", "-zu", "-kontext", "-saetze", "-frage", "-ganz"]) expect(html, a).toContain(`data-anker="josan-tiroir${a}"`);
    expect(html).toContain("Zuerst"); expect(html).toContain("Auch hier"); expect(html.match(/id="assistent-eingabe"/g)).toHaveLength(1); expect(html).not.toContain('data-anker="assistent.faden"');
    const quelle = ["Lade.jsx", "LadeInhalt.jsx"].map((n) => fs.readFileSync(new URL(`../${n}`, import.meta.url), "utf8")).join("");
    for (const a of ["still", "ungelesen", "weitere", "lage"]) expect(quelle).toContain(`"josan-tiroir-${a}"`);
  });
  it("fermée : rien ; un geste sans porte n'est pas dessiné", () => {
    expect(fenster({ offen: false })).toBe("");
    expect(fenster({ onGehZu: null, onGanz: null })).not.toMatch(/josan-erledigen|josan-tiroir-ganz/);
  });
  it("sur l'écran « Wily », elle n'existe pas (l'état que le navigateur lit)", () => { expect(fs.readFileSync(new URL("../Plattform.jsx", import.meta.url), "utf8")).toContain("useLayoutEffect(() => plattformMelden(), [])"); });
});
