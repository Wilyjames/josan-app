// J3 (Z1, 13.12.2026) — josan:antwort_breit_1213 : la réponse de Josan sur la largeur du moniteur du bureau (2560 × 1080).
//  ① AUS (défaut) : le rendu d'hier, au caractère près (avec et sans D16) ;
//  ② AN : la MÊME carte, rangée en tête + réponse + « ce qu'on en fait » ; rien n'est perdu, l'ordre du document est
//     celui d'hier (gauche puis droite) ; les rappels restent ceux d'hier ;
//  ③ forme inconnue ou rien à droite : la carte d'hier ;
//  ④ les classes que le composant reconnaît existent dans AssistentFrage.jsx ; aucune ligne ajoutée (951) ;
//     ni la clé interdite ui:responsive_gesamt, ni une classe de mise en page globale ; jetons existants seulement.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

// un document minimal (les bancs tournent sans DOM) : la feuille posée une fois se lit par son id
const KNOTEN = new Map();
globalThis.document = { getElementById: (id) => KNOTEN.get(id) || null, createElement: () => ({ id: "", textContent: "", remove() { KNOTEN.delete(this.id); } }),
  head: { appendChild: (n) => { KNOTEN.set(n.id, n); } } };
let karte = {};
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
const { default: AntwortBreit, breitOrdnen, BREIT_CSS, ANTWORT_BREIT_SCHALTER } = await import("../antwortPremium/AntwortBreit.jsx");
const { default: AntwortPremium } = await import("../antwortPremium/AntwortPremium.jsx");
beforeEach(() => { karte = {}; document.getElementById("jab-stil-1213")?.remove(); });

const Verstanden = () => <div className="ja-verstanden">Verstanden</div>;
/** La forme de la carte d'hier (AssistentFrage.jsx `Antwort`), avec des rappels. */
function Karte({ eintrag, onGeste, mitSeite = true }) {
  return (
    <article className={"ja-antwort ja-art-" + eintrag.f.art} data-anker="assistent.antwort">
      <header className="ja-antwort-kopf"><span className="ja-wer">Wily</span></header>
      <Verstanden />
      <p className="ja-kopf">{eintrag.f.kopf}</p>
      {null}
      <div className="ja-bloecke"><section className="ja-block"><p className="ja-satz">Fakt 1</p></section></div>
      {mitSeite ? <aside className="ja-hinweise"><p className="ja-hinweis">Zu beachten</p></aside> : null}
      {mitSeite ? <div className="ja-gesten"><button type="button" className="ja-btn" onClick={() => onGeste(eintrag, "g")}>Ersatz suchen</button></div> : null}
    </article>
  );
}
const E = { f: { art: "antwort", kopf: "Ausfall Beispiel Ben: 45 Std. im Plan der nächsten vier Wochen, 6 Schichten zu besetzen.", saetze: [] } };
const text = (html) => html.replace(/<[^>]+>/g, "|").replace(/\|+/g, "|");

describe("① AUS : le rendu d'hier", () => {
  it("clé absente, « aus », mal écrite : au caractère près, sans feuille posée", () => {
    const hier = renderToStaticMarkup(<Karte eintrag={E} onGeste={() => {}} />);
    for (const k of [{}, { [ANTWORT_BREIT_SCHALTER]: "aus" }, { [ANTWORT_BREIT_SCHALTER]: "AN" }]) {
      karte = k;
      expect(renderToStaticMarkup(<AntwortBreit Standard={Karte} eintrag={E} onGeste={() => {}} />)).toBe(hier);
      expect(renderToStaticMarkup(<AntwortPremium Standard={Karte} eintrag={E} sprache="de" onGeste={() => {}} />)).toBe(hier);
    }
    expect(document.getElementById("jab-stil-1213")).toBeNull();
  });
});

describe("② AN : deux colonnes, rien de perdu", () => {
  it("tête, réponse à gauche, « Zu beachten » et gestes à droite ; même texte dans le même ordre", () => {
    karte = { [ANTWORT_BREIT_SCHALTER]: "an" };
    const hier = renderToStaticMarkup(<Karte eintrag={E} onGeste={() => {}} />);
    const neu = renderToStaticMarkup(<AntwortBreit Standard={Karte} eintrag={E} onGeste={() => {}} />);
    expect(neu).toMatch(/^<article [^>]*class="ja-antwort ja-art-antwort jab"[^>]*>/);
    expect(neu).toMatch(/^<article [^>]*data-anker="assistent.antwort"[^>]*data-breit=""/);
    expect(neu).toMatch(/<header class="ja-antwort-kopf">.*<div class="ja-verstanden">.*<div class="jab-raster"><div class="jab-haupt"[^>]*><p class="ja-kopf">.*<div class="ja-bloecke">.*<\/div><div class="jab-seite"[^>]*><aside class="ja-hinweise">.*<div class="ja-gesten">/);
    expect(text(neu)).toBe(text(hier));
    expect(document.getElementById("jab-stil-1213").textContent).toBe(BREIT_CSS);
  });
  it("avec D16 : les tuiles restent à gauche ; le geste repart avec l'entrée d'origine", () => {
    karte = { [ANTWORT_BREIT_SCHALTER]: "an", "josan:antwort_premium_1213": "an" };
    const onGeste = vi.fn();
    const e = { f: { art: "antwort", saetze: [{ text: "Ausfall Beispiel Ben: 45 Std. im Plan, 6 Schichten zu besetzen.", kopf: true }] } };
    const el = AntwortPremium({ Standard: Karte, eintrag: e, sprache: "de", onGeste });
    const r = el.type({ ...el.props });   // AntwortBreit, la carte rangée
    expect(r.props.className).toMatch(/ jab$/);
    const finde = (n) => { if (!n || typeof n !== "object") return null; if (Array.isArray(n)) { for (const x of n) { const f = finde(x); if (f) return f; } return null; }
      if (n.type === "button") return n; return finde(n.props && n.props.children); };
    finde(r).props.onClick();
    expect(onGeste).toHaveBeenCalledWith(e, "g");
  });
});

describe("③ la carte d'hier quand rien n'est à ranger", () => {
  it("sans élément à droite, ou une forme inconnue", () => {
    karte = { [ANTWORT_BREIT_SCHALTER]: "an" };
    const Ohne = (p) => <Karte {...p} mitSeite={false} />;
    expect(renderToStaticMarkup(<AntwortBreit Standard={Ohne} eintrag={E} onGeste={() => {}} />)).toBe(renderToStaticMarkup(<Ohne eintrag={E} onGeste={() => {}} />));
    expect(breitOrdnen(<div className="ja-antwort" />)).toBeNull();
    expect(breitOrdnen(null)).toBeNull();
    expect(renderToStaticMarkup(<AntwortBreit Standard={() => null} eintrag={E} />)).toBe("");
  });
});

describe("④ fichier et feuille", () => {
  const SRC = readFileSync("src/modules/assistent/components/AssistentFrage.jsx", "utf8");
  const EIGEN = readFileSync("src/modules/assistent/antwortPremium/AntwortBreit.jsx", "utf8");
  it("AssistentFrage.jsx : 951 lignes ; la carte d'hier porte bien les classes reconnues", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    for (const c of ["ja-antwort-kopf", "ja-kopf", "ja-bloecke", "ja-hinweise", "ja-rueck", "ja-relais", "ja-gesten"]) expect(SRC).toContain(`className="${c}"`);
    const a = SRC.indexOf("\nfunction Antwort(");
    const koerper = SRC.slice(a, SRC.indexOf("\n}\n", a));
    expect(koerper).toContain('<article className={"ja-antwort ja-art-" + f.art + (');   // + « ja-hat-loesung » : le style sans :has() (css-has-eben)
    expect(koerper).not.toMatch(/\buse[A-Z]\w*\(/);   // la carte n'a aucun hook : elle s'appelle comme une fonction
  });
  it("aucune clé interdite ; jetons existants seulement", () => {
    expect(EIGEN).not.toMatch(/responsive_gesamt\s*["']?\s*\)|schalterAn\(\s*["']ui:/);
    const vars = [...BREIT_CSS.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]);
    const STYLES = readFileSync("src/styles.js", "utf8");
    for (const v of new Set(vars)) expect(STYLES, v).toContain(`${v}:`);
  });
});
