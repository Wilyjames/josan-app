// ============================================================
//  MOBIL-B (30.11.2026) · P2-5 — L'INFORMATION PORTÉE PAR `title` SEUL, INVISIBLE AU TOUCHER.
//
//  Un `title` ne s'affiche qu'au survol d'une souris. <Hinweis> (src/components/Hinweis.jsx) garde l'élément
//  tel quel et l'ouvre au TAP et au FOCUS (tabIndex, rôle de bouton, bulle légère fermée au tap extérieur, à
//  Échap, au défilement). Dans la carte du Wochenplan — elle-même un bouton, et sous Plansperre — un hôte
//  (HinweisTippHost) montre au tap le `title` d'une liste FERMÉE d'icônes, sans toucher une ligne de la carte.
//  Les boutons qui ne sont qu'une icône reçoivent un `aria-label`.
//  ROUGE sur ec1f65c688 : rien de cela n'existe. Le jeu réel (tap, focus, Échap) : hinweis-chromium.test.js.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import Hinweis from "../../components/Hinweis.jsx";
import { hinweisSchritt, hinweisPlatz } from "../../components/hinweisLogik.js";
import { TIPP_HINWEIS_WAHL } from "../../components/hinweisTippWahl.js";

const lies = (p) => readFileSync(p, "utf8");

describe("<Hinweis> : l'élément d'hier, atteignable au doigt et au clavier", () => {
  it("même balise, mêmes classes, `title` gardé ; tabIndex, rôle de bouton, état fermé", () => {
    const html = renderToStaticMarkup(<Hinweis className="kf-chip rot" text="letzter Stand älter als 7 Tage">⏰ überfällig</Hinweis>);
    expect(html).toMatch(/^<span /);
    expect(html).toContain('class="kf-chip rot"');
    expect(html).toContain('title="letzter Stand älter als 7 Tage"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain('role="button"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("⏰ überfällig");
  });
  it("sans `text`, la bulle dit le `title` de l'élément (le site garde son `title` mot pour mot)", () => {
    const html = renderToStaticMarkup(<Hinweis className="ub-stufe s2" title="Eskalationsstufe der Erinnerungen">Stufe 2</Hinweis>);
    expect(html).toContain('title="Eskalationsstufe der Erinnerungen"');
    expect(html).toContain('role="button"');
  });
  it("une icône seule reçoit son nom (`label`) ; `as` change la balise", () => {
    const html = renderToStaticMarkup(<Hinweis as="div" className="x" label="Hinweis" text="Entscheidung und Note stimmen nicht überein">⚠</Hinweis>);
    expect(html).toMatch(/^<div /);
    expect(html).toContain('aria-label="Hinweis"');
  });
  it("sans texte : l'élément nu, rien de plus (aucun arrêt de tabulation inutile)", () => {
    const html = renderToStaticMarkup(<Hinweis className="kf-chip gruen" text="">🛟 ADAC</Hinweis>);
    expect(html).toBe('<span class="kf-chip gruen">🛟 ADAC</span>');
  });
});

describe("la règle des événements (hinweisLogik.js)", () => {
  const nach = (...ev) => ev.reduce((z, e) => hinweisSchritt(z, e), { offen: false, zeiger: false });
  it("tap (pointerdown, focus, click) : OUVERT — le focus venu du doigt ne referme pas", () => {
    expect(nach("zeiger", "fokus", "klick").offen).toBe(true);
  });
  it("second tap sur l'élément : FERMÉ", () => {
    expect(nach("zeiger", "fokus", "klick", "zeiger", "klick").offen).toBe(false);
  });
  it("clavier : le focus ouvre ; Entrée bascule ; Échap ferme", () => {
    expect(nach("fokus").offen).toBe(true);
    expect(nach("fokus", "taste").offen).toBe(false);
    expect(nach("fokus", "escape").offen).toBe(false);
  });
  it("tap ailleurs, défilement, perte du focus : FERMÉ", () => {
    for (const e of ["aussen", "rollen", "blur"]) expect(nach("fokus", e).offen).toBe(false);
  });
  it("la bulle reste dans l'écran d'un téléphone de 320 px (marge 8 px), au-dessus quand le bas manque", () => {
    const p = hinweisPlatz({ left: 300, top: 100, bottom: 120, width: 16 }, { w: 320, h: 640 }, { w: 300, h: 72 });
    expect(p.left).toBeGreaterThanOrEqual(8);
    expect(p.left + p.maxWidth).toBeLessThanOrEqual(312);
    expect(p.top).toBe(126);
    const o = hinweisPlatz({ left: 10, top: 600, bottom: 620, width: 16 }, { w: 320, h: 640 }, { w: 300, h: 72 });
    expect(o.bottom).toBe(46);
    expect(o.top).toBeUndefined();
  });
});

describe("les informations utiles au travail portent <Hinweis>", () => {
  const FAELLE = [
    ["src/modules/statistik/components/WirtschaftCockpit.jsx", 'title={r.status.gruende.join(" · ")}', "wchip (la marge et ses motifs)"],
    ["src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", '<Hinweis className={"ub-stufe s" + z.stufe} title={tt("Eskalationsstufe der Erinnerungen")}>', "ub-stufe"],
    ["src/modules/verwaltung/components/VerwaltungBereich.jsx", '<Hinweis text={anspr.ausVertrag ? tt(anspruchHinweis(m)) : tt("abweichend vom Standard gespeichert")}>{anspr.wert}</Hinweis>', "td[urlaub-anspruch]"],
    ["src/modules/material/components/MaterialVerfolgung.jsx", '<Hinweis className="kf-chip rot" title={tt(ueberfaelligGrundLabel(o.grund))}>', "kf-chip rot (überfällig)"],
    ["src/modules/material/components/MaterialVerfolgung.jsx", '<Hinweis key={t.name} className="kf-chip orange" title={tt("Ohne Telefon oder E-Mail', "kf-chip orange (ohne Kontakt)"],
    ["src/modules/fuhrpark/components/FuhrparkBereich.jsx", '<Hinweis className={"kf-chip " + tuev.farbe} title={tt(fz02An()', "kf-chip (TÜV-Ampel)"],
    ["src/modules/fuhrpark/components/FuhrparkBereich.jsx", '<Hinweis className="kf-chip rot" title={tt(sperre)}>{fz4I("⛔")}', "kf-chip rot (Sperre)"],   // M12 lot 4 (05.12, GO M3) : le texte vit sous fuhrpark:emoji_lot4_1205 (AUS = hier au caractère près)
    ["src/modules/kraftstoff/components/LeitstandBelege.jsx", '<Hinweis className="kf-chip rot" title={tt("km-Stand kleiner als beim vorigen Tanken', "kf-chip rot (km-Stand)"],
    ["src/modules/notation/components/StellungnahmeBereich.jsx", '<Hinweis label={tt("Entscheidung und Note stimmen nicht überein")} className="kf-chip orange" title={tt("Entscheidung', "kf-chip orange ⚠ (icône seule)"],
  ];
  for (const [datei, stueck, was] of FAELLE) it(was, () => expect(lies(datei)).toContain(stueck));
});

describe("le Wochenplan : l'hôte des icônes, monté une fois, liste fermée, aucune ligne de la carte touchée", () => {
  it("la liste nomme les six icônes du plan, et elles seules", () => {
    for (const k of [".wm-warn[title]", ".wm-car.wm-sperre[title]", ".wm-car[title]", ".wm-uk[title]", ".wm-fn[title]", ".conf-pill[title]"])
      expect(TIPP_HINWEIS_WAHL).toContain(k);
    expect(TIPP_HINWEIS_WAHL.split(",")).toHaveLength(6);
  });
  it("App.jsx monte DateiAusgabeHost et HinweisTippHost à côté de FrageHost ; la carte garde ses `title`", () => {
    const app = lies("src/legacy/App.jsx");
    expect(app).toContain("    <DateiAusgabeHost/><HinweisTippHost/><FrageHost/>");
    expect(app).toContain('<span className="wm-warn" title={tt("Hinweis: Zertifikat / Arbeitszeit prüfen")}>⚠</span>');
    expect(app).toContain('className="wm-car" title={tt("mit Fahrzeug")}>🚗</span>');
    expect(app).toContain('className="wm-fn" title={t.fn||""}');
  });
});

describe("les boutons qui ne sont qu'une icône ont un nom", () => {
  it("Verwaltung : Kosten ✎ 🗑, Dokumenttyp ✎ 🗑, Pflicht", () => {
    const s = lies("src/modules/verwaltung/components/VerwaltungBereich.jsx");
    expect(s).toContain('title={tt("Entfernen")} aria-label={tt("Entfernen")} onClick={() => loeschen(p.id)} data-anker="verwaltung.verwaltung.kosten-loeschen"');
    expect(s).toContain('title={tt("Bearbeiten")} aria-label={tt("Bearbeiten")} onClick={() => setForm({ ...p, betrag: p.betrag })}>✎</button>');
    expect(s).toContain('aria-label={tt("Dokumenttyp bearbeiten")}');
    expect(s).toContain('title={tt("Dokumenttyp löschen")} aria-label={tt("Dokumenttyp löschen")}');
    expect(s).toContain('aria-pressed={!!pflichtFuerAlle(t)} aria-label={tt("Pflicht für alle")}');
  });
  it("Material-Woche (App.jsx) : 🗑 « Position löschen » ; Fuhrpark Kfz-Kosten ✎ 🗑", () => {
    expect(lies("src/legacy/App.jsx")).toContain('<button className="edp-del" title={tt("Position löschen")} aria-label={tt("Position löschen")} data-anker="material-woche-position-editer"');
    const f = lies("src/modules/fuhrpark/components/FuhrparkBereich.jsx");
    expect(f).toContain('aria-label={tt("Bearbeiten")} title={tt("Bearbeiten")} onClick={() => setForm({ ...p, betrag: p.betrag })}>{fz4I("✎", { allein: true })}</button>');   // M12 lot 4 (05.12, GO M3) : le texte vit sous fuhrpark:emoji_lot4_1205 (AUS = hier au caractère près)
    expect(f).toContain('aria-label={tt("Löschen")} title={tt("Löschen")} data-anker="fuhrpark.fuhrpark.kfz-kosten-loeschen"');
  });
});
