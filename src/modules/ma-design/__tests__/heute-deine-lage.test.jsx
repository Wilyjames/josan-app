// 09.11.2026 · FIX-TEAM — PARITÉ HEUTE (b), lot repris à 2c (A 01:46Z) : « Deine Lage » (ancien smart/components/LageMitarbeiter.jsx
// l.262-290 : horizons Heute / 7 / 30 Tage, dimensions cliquables) avait disparu de Heute palette. Rétabli sous la semaine.
// Sonde réelle (dorian, 412) : « Heute 3 Schichten · Nächste 7 Tage 8 · Nächste 30 Tage 9, 1 offen », dimensions Vorschau / Assistent / Kompass.
//  ① horizons : non lu → « nicht gemessen », vide → « Nichts offen », ouvert → Schichten + offen ; ② dimensions : sans source MA cachée,
//  mesurée → bouton onDimension(id), non mesurée → pastille muette ; ③ MaHeuteTor passe les props de l'ancien composant, MaHeute
//  pose la carte dans la case `woche` (ordre des cartes de 2c intact).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import DeineLageKarte from "../DeineLage.jsx";
import { KopfGesten, lageFuerMenu } from "../MaKopfTor.jsx";
import { deineLageSetzen } from "../deineLageQuelle.js";
import { LAGE_STAND, OHNE_QUELLE } from "../../../lib/smart/lageMitarbeiter.js";

const LAGE = {
  horizonte: [
    { id: "heute", wort: "Heute", stand: LAGE_STAND.LEER, schichten: 0, kompass: { gelesen: true, punkte: [] }, nachweise: { gelesen: true, liste: [] } },
    { id: "woche", wort: "Nächste 7 Tage", stand: LAGE_STAND.OFFEN, schichten: 8, offen: 2, kompass: { gelesen: true, punkte: [{}, {}] }, nachweise: { gelesen: true, liste: [] } },
    { id: "monat", wort: "Nächste 30 Tage", stand: LAGE_STAND.NICHT_GELESEN },
  ],
  dimensionen: [{ id: "kompass", gemessen: true, anzahl: 3 }, { id: "vorschau", gemessen: false, grund: "Die Quelle wurde nicht gelesen." }, { id: "lohn", gemessen: false, grund: OHNE_QUELLE }],
};
const DIM = [{ id: "kompass", wort: "Kompass", ic: "🧭", satz: "Was vor deinen Schichten offen ist" }, { id: "vorschau", wort: "Vorschau", ic: "🔭" }];

describe("Heute · Deine Lage (parité b)", () => {
  it("① les trois horizons et leurs états", () => {
    const h = renderToStaticMarkup(<DeineLageKarte lage={LAGE} dimensionen={DIM} />);
    expect(h).toMatch(/data-horizont="heute"><small>Heute<\/small><b class="mx-lage-ruhig">Nichts offen<\/b>/);
    expect(h).toMatch(/data-horizont="woche"><small>Nächste 7 Tage<\/small><b>8 <span>Schichten<\/span><\/b><span class="mx-lage-z" data-anker="heute.lage.offen">2 offen<\/span>/);
    expect(h).toMatch(/class="mx-lage-h mx-lage-auf" data-anker="heute.lage.horizont" data-horizont="woche"/);
    expect(h).toMatch(/data-horizont="monat"><small>Nächste 30 Tage<\/small><em>nicht gemessen<\/em>/);
    expect(renderToStaticMarkup(<DeineLageKarte lage={null} />)).toContain('data-anker="heute.lage.stumm"');
  });
  it("② dimensions : mesurée cliquable, non mesurée muette, sans source MA absente", () => {
    const h = renderToStaticMarkup(<DeineLageKarte lage={LAGE} dimensionen={DIM} onDimension={() => {}} />);
    expect(h).toMatch(/<button type="button" class="mx-lage-d" data-anker="heute.lage.dimension" data-dimension="kompass" title="Was vor deinen Schichten offen ist">.*Kompass.*<b>3<\/b><\/button>/);
    expect(h).toMatch(/<span class="mx-lage-d mx-lage-stumm" data-anker="heute.lage.dimension" data-dimension="vorschau"/);
    expect(h).not.toContain('data-dimension="lohn"');
    expect(renderToStaticMarkup(<DeineLageKarte lage={LAGE} dimensionen={DIM} />)).not.toContain("<button");
  });
  it("③ branché par MaHeuteTor, posé sous la semaine sans bouger l'ordre de 2c", () => {
    const tor = readFileSync(new URL("../MaHeuteTor.jsx", import.meta.url), "utf8");
    expect(tor).toContain("lage={lage} dimensionen={L.dimensionen || []} onDimension={L.onDimension || null}");
    const h = readFileSync(new URL("../MaHeute.jsx", import.meta.url), "utf8");
    // Fusion 2c (décision A 02:00Z) : la carte passe par la case `lageKarte` de 2c, en dernier, sur les deux mises en page.
    expect(tor).toContain("lageKarte={lage ? <DeineLageKarte lage={lage}");
    expect(h).toContain("{zu}{alles}{weitere}{woche}{neu}{lageKarte}");
    // DÉCISION A 03:25Z : au téléphone, la carte n'est plus montée dans Heute (voir ⑤).
    expect(h).toContain("{held}{unterwegs}{alles}{weitere}{woche}{aushaenge}{aufgaben}{zu}{leise}{josan}</>)}");
  });
  // DÉCISION A 09.11 02:55Z : ouverte par défaut, la carte (+256 px au téléphone) mettait la porte Heute 390 au rouge (13,37 %).
  it("④ repliée par défaut : en-tête + résumé d'une ligne, ouverture au toucher mémorisée", () => {
    const h = renderToStaticMarkup(<DeineLageKarte lage={LAGE} dimensionen={DIM} />);
    expect(h.startsWith('<details class="mx-card mx-lage" data-anker="heute.lage"><summary class="mx-lage-kopf"><b>Deine Lage</b>')).toBe(true);   // pas d'attribut open
    expect(h).toContain('<small data-anker="heute.lage.kurz">Heute: nichts offen · 7 Tage: 2 offen · 30 Tage: nicht gemessen</small>');
    const src = readFileSync(new URL("../DeineLage.jsx", import.meta.url), "utf8");
    const ANFANG = "const [auf, setAuf] = useState(offen === null ? lageOffenGemerkt : !!offen);";   // hors feuille : le souvenir (défaut replié)
    expect(src).toContain(ANFANG);
    expect(src).toContain('getItem(SPEICHER) === "auf"');
    // mutant : ouverte par défaut → rouge
    const mut = src.replace("offen === null ? lageOffenGemerkt : !!offen", "true");
    expect(mut).not.toContain(ANFANG);
    const css = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
    expect(css).toMatch(/\.maapp \.mx-lage-kopf>small\{[^}]*white-space:nowrap/);   // une seule ligne
  });
  // DÉCISION A 09.11 03:25Z : téléphone = une ligne « Deine Lage » dans le menu de l'avatar, qui ouvre une feuille avec la carte
  // (zéro hauteur dans Heute : porte Heute 390 ~4,34 %) ; bureau = la carte repliée.
  it("⑤ téléphone : pas de carte dans Heute, une ligne du menu de l'en-tête qui ouvre la carte", () => {
    const h = readFileSync(new URL("../MaHeute.jsx", import.meta.url), "utf8");
    const telefon = h.slice(h.indexOf("</>) : (<>"));
    expect(telefon).not.toContain("{lageKarte}");
    expect(h.replace("{josan}</>)}", "{josan}{lageKarte}</>)}").slice(h.indexOf("</>) : (<>"))).toContain("{lageKarte}");   // mutant : montée au téléphone → rouge
    expect(h).toContain("<div className=\"mx-col\">{zu}{alles}{weitere}{woche}{neu}{lageKarte}</div>");   // bureau : gardée
    const tor = readFileSync(new URL("../MaHeuteTor.jsx", import.meta.url), "utf8");
    expect(tor).toContain("deineLageSetzen(lage ? { lage, dimensionen: L.dimensionen || [], onDimension: L.onDimension || null } : null);");
    const z = (p) => renderToStaticMarkup(<KopfGesten zu={() => {}} {...p} />);
    const mit = z({ lage: { lage: LAGE }, onLage: () => {} });
    expect(mit).toMatch(/<button type="button" class="mx-row" data-anker="ma-kopf-lage">.*<b>Deine Lage<\/b>/);
    expect(z({ lage: null, onLage: () => {} })).not.toContain("ma-kopf-lage");   // sans Lage : pas de ligne
    const kopf = readFileSync(new URL("../MaKopfTor.jsx", import.meta.url), "utf8");
    expect(kopf).toContain("<DeineLageKarte {...lageBlatt} offen />");
    expect(kopf.replace(/\{lage && typeof onLage[\s\S]*?: null\}/, "")).not.toContain('data-anker="ma-kopf-lage"');   // mutant : entrée absente → rouge
    expect(renderToStaticMarkup(<DeineLageKarte lage={LAGE} dimensionen={DIM} offen />)).toMatch(/^<details class="mx-card mx-lage" data-anker="heute.lage" open="">/);
  });
  // A 04:13Z (recette APRÈS-A) : app ouverte sur Plan → la ligne manquait tant que Heute n'avait pas été rendu. La coque passe
  // `lageQuelle` (mêmes props que Heute) à l'en-tête.
  it("⑥ la ligne du menu existe sur tout onglet, sans attendre Heute", () => {
    deineLageSetzen(null);   // Heute jamais rendu
    const Q = () => ({ lage: LAGE, dimensionen: DIM, onDimension: () => {} });
    expect(lageFuerMenu(Q)).toMatchObject({ lage: LAGE, dimensionen: DIM });
    expect(lageFuerMenu(null)).toBe(null);
    expect(lageFuerMenu(() => ({ lage: null }))).toBe(null);
    expect(lageFuerMenu(() => { throw new Error("x"); })).toBe(null);
    deineLageSetzen({ lage: { horizonte: [] } });   // Heute rendu : sa source d'abord
    expect(lageFuerMenu(Q).lage).toEqual({ horizonte: [] });
    deineLageSetzen(null);
    const kopf = readFileSync(new URL("../MaKopfTor.jsx", import.meta.url), "utf8");
    const PIN = "lage={lageFuerMenu(lageQuelle)} onLage={() => setLageBlatt(lageFuerMenu(lageQuelle))}";
    expect(kopf).toContain(PIN);
    expect(kopf.replace(PIN, "onLage={() => setLageBlatt(deineLageQuelle())}")).not.toContain(PIN);   // mutant : source de Heute seule → rouge
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const kopfTag = app.slice(app.indexOf("<MaHeuteTor.Kopf"), app.indexOf("altEl={<header className=\"mahead\">"));
    const ZAEHLT = ",zaehlt:(e)=>{const w=e&&e.monday?{tag:e.weekTag,monday:e.monday}:null;return !!w&&schichtFreigegeben({tag:w.tag,monday:w.monday,name,waState})&&!(abs&&isAbsent(abs,name,e.date||dayDate(e.monday,e.tag)));}";   /* AUDIT2-1113 A2-ma-16 (OUI M1 …073600Z-gx7f) : menu et Heute, le MÊME zaehlt */ expect(kopfTag).toContain("lageQuelle={()=>({lage:lageMitarbeiter({data,person:maPerson,jetzt:new Date(),welt:maWelt,vorschau:maVorschau,auftraege:smartAuftraegeLesen(smartSpeicher())" + ZAEHLT + "}),dimensionen:DIMENSIONEN,"); expect(app).toContain("lage={lageMitarbeiter({data,person:maPerson,jetzt:new Date(),welt:maWelt,vorschau:maVorschau,auftraege:smartAuftraegeLesen(smartSpeicher())" + ZAEHLT + "})}");
  });
});
