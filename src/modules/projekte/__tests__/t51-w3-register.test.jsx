// ============================================================
//  T51 · W3 — LE REGISTRE À L'ÉCRAN (rendu statique, sans navigateur) et L'INTERRUPTEUR AUS.
//   ① AUS (read_from["projekte:nachtrag_tracker"] absent) : le registre n'est pas monté ; la liste d'aujourd'hui reste
//     telle quelle dans ProjekteBereich (le montage n'ajoute qu'un composant qui rend null) ; le LV compte
//     comme avant sur des Nachträge sans `mengeGenehmigt`
//   ② AN : colonnes B–O, une ligne par position, « ? », pastille du Los, K « fehlt » en rouge (B-REG-E2),
//     filtre Status = les 4 mots, storniert masqué, pas de brutto sans taux, ligne d'aide
//  Rouge sans le composant, vert avec.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import TrackerRegister from "../components/TrackerRegister.jsx";
import { nachtragMengenDesLos } from "../lvLose.js";
import { TRACKER_HILFE } from "../trackerStatus.js";
import { PROJEKT, NACHTRAEGE, P1 } from "./fixtures/t51-w3-register.js";

const zeilen = (html) => (html.match(/data-zeile="/g) || []).length;

describe("T51 W3 · TrackerRegister", () => {
  it("① AUS : rien ; le montage dans ProjekteBereich ne touche pas la liste d'aujourd'hui", () => {
    expect(renderToStaticMarkup(<TrackerRegister projekt={PROJEKT} nachtraege={NACHTRAEGE} an={false} />)).toBe("");
    const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(src.match(/<TrackerRegister /g)).toHaveLength(1);
    expect(src).toMatch(/\{schalterAn\(NACHTRAG_TRACKER_SCHALTER\) && <TrackerRegister projekt=\{projekt\} nachtraege=\{projektNachtraege\} \/>\}\{\/\*[^*]*\*\/\}<div className="kf-liste">/);
    expect((src.match(/import \{[^}]*\bNACHTRAG_TRACKER_SCHALTER\b/g) || []).length, "la clé de l'interrupteur est importée une seule fois (celle de W1)").toBe(1);
    expect(src, "les cartes et leurs gestes restent").toMatch(/data-anker="projekte\.nachtrag-status" data-wert=\{s\}/);
  });
  it("① AUS : sans `mengeGenehmigt`, le LV compte exactement l'ancienne règle (Menge demandée)", () => {
    const alt = (losId, l) => {   // la formule de la prod @41e9dfc9f7, recopiée
      const aus = {};
      l.forEach((n) => { if (n.ref !== `lv:${losId}` || !["genehmigt", "abgerechnet"].includes(n.status)) return;
        (n.positionen || []).forEach((p) => { const m = +p.menge || 0; const k = String(p.nr || "").trim().replace(/\.+$/, ""); if (k && m > 0) aus[k] = Math.round(((aus[k] || 0) + m) * 1000) / 1000; }); });
      return aus;
    };
    const ohne = NACHTRAEGE.map((n) => ({ ...n, positionen: n.positionen.map(({ mengeGenehmigt, ...p }) => p) }));   // eslint-disable-line no-unused-vars
    for (const id of ["los_010", "los_011", "los_012", "los_013"]) expect(nachtragMengenDesLos(id, ohne), id).toEqual(alt(id, ohne));
  });
  it("② AN : colonnes, lignes, pastilles, K « fehlt », filtre, aide", () => {
    const html = renderToStaticMarkup(<TrackerRegister projekt={PROJEKT} nachtraege={NACHTRAEGE} an />);
    for (const k of ["Los", "NT-Nr.", "Position", "Kurztext", "Preis €", "Menge beantragt", "Betrag beantragt netto", "beantragt am", "Status",
      "Menge genehmigt", "genehmigt am", "Betrag genehmigt netto", "Bemerkung"]) expect(html, k).toMatch(new RegExp(`<th(?: class="pj-reg-mehr")? title="${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
    // 04.12 (M11, PROJEKT-FORMAT-1204, M3 points 2-3) : les 13 colonnes B–O restent, chacune avec son libellé ENTIER du
    // tableur en infobulle (title) et en étiquette de carte (data-lbl) ; l'en-tête visible est court (« Menge gen. »).
    expect(html, "sans taux de MwSt : pas de brutto").not.toContain("brutto");
    expect(zeilen(html), "7 lignes (storniert masqué)").toBe(7);
    expect(html).not.toContain('data-wort="storniert"');
    expect(html).toContain('<span class="kf-chip blau">Los 010</span>');
    expect(html).toContain('<span class="kf-chip grau">ohne Los</span>');
    // M11 · PROJEKT-FORMAT-1204 (04.12) : chaque cellule porte son étiquette (data-lbl) pour la forme carte — même contenu
    expect(html).toMatch(/<td data-lbl="Menge genehmigt" class="rot" data-menge-fehlt="1">fehlt<\/td>/);
    expect(html).toContain(P1);
    expect(html).toContain('title="In Prüfung"'.replace("In Prüfung", "Eingereicht"));
    const src = readFileSync(new URL("../components/TrackerRegister.jsx", import.meta.url), "utf8");   // Wortlaut 459 : JosanWahl, la liste de la maison, ne rend ses options qu'ouverte
    expect(src, "le filtre Status = les 4 mots").toContain("{TRACKER_WOERTER.map((w) => <option key={w} value={w}>{tt(w)}</option>)}");
    expect(src, "aucune liste native").not.toMatch(/<select\b/);
    expect(html).toContain(TRACKER_HILFE.replace(/„/g, "„"));
    const mit = renderToStaticMarkup(<TrackerRegister projekt={{ ...PROJEKT, mwstSatz: 0.19 }} nachtraege={NACHTRAEGE} an />);
    expect(mit).toContain('title="Genehmigt brutto"');   // 04.12 (M11) : en-tête court + infobulle
    expect(mit).toContain("19.040,00 €");
  });
  it("② un Nachtrag sans positions : une ligne, position « — »", () => {
    const html = renderToStaticMarkup(<TrackerRegister projekt={PROJEKT} an
      nachtraege={[{ id: "h1", nr: "N-020", projektId: PROJEKT.id, status: "erfasst", betreff: "Mehrstunden", betrag: 120, menge: 3 }]} />);
    expect(zeilen(html)).toBe(1);
    expect(html).toMatch(/<td data-lbl="Position">—<\/td><td data-lbl="Kurztext">Mehrstunden<\/td>/);   // M11 PROJEKT-FORMAT-1204 : data-lbl
  });
});
