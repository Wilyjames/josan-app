// ============================================================
//  WORTLAUT 270 ①②③ — TROIS DÉCISIONS DE LA REVUE PREMIUM, APPLIQUÉES.
//  Wilfrid, le 30.09.2026 au soir : « 1. selon ton vorschlag  2. selon ton
//  vorschlag , 3.selon ton vorschlag . 4. teamleiter , geschaftführen ,
//  administrateur ». Le point 4 a son banc à lui
//  (modules/projekte/__tests__/wortlaut-270-qm-freigabe.test.js).
//
//   ① les onglets des Leistungsnachweise prenaient CINQ lignes à 375 px avant
//     le moindre contenu : sous 430 px, une ligne qui défile dans son cadre
//     (comme .aufg-filter), et l'onglet ouvert ramené au milieu ;
//   ② le champ de fichier du Bericht-Leser était celui du navigateur
//     (« Dateien auswählen », dans la langue du navigateur) : un bouton de la
//     maison ouvre le champ, qui reste caché pour recevoir les fichiers ;
//   ③ la barre mobile coupait ses libellés (« Entscheid… », « Zahlen-C… ») :
//     deux lignes, la césure de la langue de l'app, plus de points de
//     suspension, et la même hauteur quelle que soit la vue ouverte.
//
//  Chaque garde a son TÉMOIN : la feuille ou la source d'avant retrouve le
//  défaut. CE QUE CE BANC NE PROUVE PAS : les pixels. Les mesures au
//  navigateur (?dev=dispo, 375 et 1280 px) sont dans le message du commit.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { css } from "../styles.js";
import { resolveur } from "./_kaskade.js";
import { MEM, setDemo } from "../lib/storage.js";
import { setVerlaufAkteur } from "../lib/verlauf.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import { koordinationRepository } from "../modules/koordination/repository.js";
import BerichtLeser from "../modules/koordination/components/BerichtLeser.jsx";

const R = resolveur(css);
const HTML = { tag: "html", classes: [], attrs: {} };
const el = (tag, ...classes) => ({ tag, classes, attrs: {} });
const mes = (Rx, breite, ...els) => Rx.rechnen([HTML, ...els], { thema: "hell", breite });
const roh = (m, prop) => (m.get(prop) ? String(m.get(prop).wert).trim() : null);
function avant(von, nach) {
  expect(css.includes(von), `la correction « ${von.slice(0, 70)} » se retrouve dans la feuille`).toBe(true);
  return resolveur(css.split(von).join(nach));
}
const LIRE = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");

// ============================================================
describe("① Les onglets des Leistungsnachweise tiennent sur une ligne au téléphone", () => {
  const reihe = (Rx, breite) => mes(Rx, breite, el("div", "ln-mgmt"), el("div", "plan-toolbar"),
    el("div", "seg2", "wrap", "ln-reiter"));
  const knopf = (Rx, breite) => mes(Rx, breite, el("div", "ln-mgmt"), el("div", "plan-toolbar"),
    el("div", "seg2", "wrap", "ln-reiter"), el("button"));
  const BLOCK_ANFANG = "@media(max-width:430px){\n .seg2.wrap.ln-reiter{";

  it("à 375 px la rangée ne revient pas à la ligne : elle défile dans son cadre", () => {
    expect(roh(reihe(R, 375), "flex-wrap")).toBe("nowrap");
    expect(roh(reihe(R, 375), "overflow-x")).toBe("auto");
    expect(roh(reihe(R, 375), "overscroll-behavior-x")).toBe("contain");
    expect(roh(reihe(R, 375), "max-width")).toBe("100%");
    expect(roh(knopf(R, 375), "flex"), "un onglet garde sa largeur, il ne s'écrase pas").toBe("none");
  });

  it("au bureau, rien ne change : la rangée revient à la ligne comme avant", () => {
    expect(roh(reihe(R, 1280), "flex-wrap")).toBe("wrap");
    expect(roh(reihe(R, 1280), "overflow-x")).toBeNull();
  });

  it("TÉMOIN — sans le bloc, la rangée repasse à la ligne à 375 px (cinq lignes au navigateur)", () => {
    const i = css.indexOf(BLOCK_ANFANG);
    expect(i, "le bloc des onglets est dans la feuille").toBeGreaterThan(0);
    const bloc = css.slice(i, css.indexOf("\n}\n", i) + 3);
    const R0 = avant(bloc, "");
    expect(roh(reihe(R0, 375), "flex-wrap")).toBe("wrap");
    expect(roh(reihe(R0, 375), "overflow-x")).toBeNull();
  });

  it("l'écran ramène l'onglet ouvert dans le cadre, en faisant défiler la rangée et jamais la page", () => {
    const src = LIRE("src/modules/ln/components/LnManagementView.jsx");
    expect(src).toContain(`<div className="seg2 wrap ln-reiter" ref={reiterRef}>`);
    const i = src.indexOf("const reiterRef = useRef(null);");
    expect(i, "la ref de la rangée").toBeGreaterThan(0);
    const effekt = src.slice(i, src.indexOf("}, [seg]);", i) + 10);
    expect(effekt, "l'effet suit l'onglet ouvert").toContain("}, [seg]);");
    expect(effekt).toContain('leiste.querySelector("button.on")');
    expect(effekt, "seule la rangée défile").toContain("leiste.scrollLeft +=");
    expect(effekt.replace(/\/\/.*$/gm, ""), "scrollIntoView ferait défiler la fenêtre aussi").not.toContain("scrollIntoView");
    expect(effekt, "au bureau, une rangée qui ne déborde pas ne bouge pas")
      .toContain("leiste.scrollWidth <= leiste.clientWidth");
  });
});

// ============================================================
describe("② Le champ de fichier du Bericht-Leser est celui de la maison", () => {
  const CHEF = { name: "C. Erfunden", rolle: "Geschäftsführung", drole: "chefin" };
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true);
    _resetDemo();
    setVerlaufAkteur(CHEF);
  });
  afterEach(() => { setVerlaufAkteur(null); });

  const anlegen = () => koordinationRepository.berichtSpeichern({
    abteilung: "kraftstoff", titel: "Wochenbericht Erfunden-Süd", text: "Die Lage der Woche ist ruhig geblieben.",
    periode: "woche", datum: "2099-01-05", autor: "K. Erfunden",
  });
  const rendern = (b, mehr = {}) => renderToStaticMarkup(createElement(BerichtLeser, {
    bericht: b, akteur: CHEF.name, drole: "chefin", aufgaben: [],
    onSchliessen: () => {}, onStatus: () => {},
    onAnlageNachreichen: () => {}, onAnlageEntfernen: () => {},
    onAufgabeNeu: () => {}, onAufgabeVerweis: () => {},
    ...mehr,
  })).replace(/&quot;/g, '"');

  it("le geste est un BOUTON de la maison, et le champ natif est caché", async () => {
    const h = rendern(await anlegen());
    expect(h).toMatch(/<button type="button" class="btn-ghost blr-datei-knopf" data-anker="bericht-leser-anlage-waehlen"/);
    expect(h).toContain("Dateien wählen");
    expect(h).toMatch(/<input id="blr-datei" type="file" multiple="" class="blr-datei-in"/);
    expect(h, "le champ natif ne porte plus la classe d'un champ de saisie").not.toMatch(/type="file"[^>]*class="inp"/);
  });

  it("un profil sans droit lit le bouton fermé ET son motif (règle du 09.08)", async () => {
    const h = rendern(await anlegen(), { drole: "material", akteur: "M. Erfunden" });
    expect(h).toMatch(/data-anker="bericht-leser-anlage-waehlen" disabled="" title="Diese Rolle darf hier keinen Anhang nachreichen\."/);
  });

  it("la feuille cache le champ, garde le bouton à sa largeur au bureau et le pose sur la ligne au pouce", () => {
    const feld = (breite) => mes(R, breite, el("div", "blr"), el("div", "field", "blr-neu"), el("input", "blr-datei-in"));
    const knopf = (breite) => mes(R, breite, el("div", "blr"), el("div", "field", "blr-neu"), el("button", "btn-ghost", "blr-datei-knopf"));
    expect(roh(feld(1280), "display")).toBe("none");
    expect(roh(feld(375), "display")).toBe("none");
    expect(roh(knopf(1280), "align-self")).toBe("flex-start");
    expect(roh(knopf(375), "align-self")).toBe("stretch");
    expect(roh(knopf(375), "min-height")).toBe("var(--tap)");
  });

  it("TÉMOIN — la règle qui habillait le champ natif est partie avec lui", () => {
    expect(css).not.toContain(".blr-neu .inp[type=file]{");
    const R0 = avant(".blr-datei-in{display:none}", "");
    const feld = mes(R0, 375, el("div", "blr"), el("div", "field", "blr-neu"), el("input", "blr-datei-in"));
    expect(roh(feld, "display"), "sans la règle, le champ natif se remontre").toBeNull();
  });
});

// ============================================================
describe("③ La barre mobile lit ses libellés en entier", () => {
  const label = (Rx, breite) => mes(Rx, breite, el("div", "shell"), el("nav", "mobbar", "no-print"),
    el("button"), el("span"));
  const ALT = ".mobbar button span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}";
  const NEU_ANFANG = ".mobbar button span{max-width:100%;overflow:hidden;white-space:normal;";

  it("à 375 px : deux lignes, la césure de la langue, et plus de points de suspension", () => {
    const m = label(R, 375);
    expect(roh(m, "white-space")).toBe("normal");
    expect(roh(m, "hyphens")).toBe("auto");
    expect(roh(m, "-webkit-hyphens"), "Safari, donc l'app iOS").toBe("auto");
    expect(roh(m, "overflow-wrap"), "sans dictionnaire, le mot se coupe au lieu de disparaître").toBe("anywhere");
    expect(roh(m, "text-overflow")).toBeNull();
    expect(roh(m, "-webkit-line-clamp"), "deux lignes restent le plafond").toBe("2");
    expect(roh(m, "text-align")).toBe("center");
  });

  it("les deux lignes sont réservées : la barre garde sa hauteur quand la vue ouverte change", () => {
    const m = label(R, 375);
    expect(roh(m, "min-height")).toBe("calc(2em * var(--lh-eng))");
    // 2 × 11,5 px × 1,25 = 28,75 px de libellé ; avec le rembourrage du bouton
    // (6 + 6), le pictogramme (18 px mesurés) et l'écart (2), la barre fait
    // 61,5 px au navigateur, sous les 64 px que .mobbar-platz lui réserve.
    expect(css, "l'échelle du téléphone (≤ 640 px) : la micro vaut 11,5 px").toContain("--fs-3xs:11px; --fs-xxs:11.5px;");
    expect(roh(mes(R, 375, el("div", "shell"), el("nav", "mobbar", "no-print"), el("button")), "font-size"))
      .toBe("var(--t-mikro)");
    expect(R.jeton("--t-mikro")).toBe("var(--fs-xxs)");
    expect(R.jeton("--lh-eng")).toBe("1.25");
    expect(2 * 11.5 * 1.25 + 6 + 6 + 18 + 2).toBeLessThanOrEqual(64);
    const platz = mes(R, 375, el("div", "shell"), el("div", "mobbar-platz", "no-print"));
    expect(roh(platz, "height")).toBe("calc(64px + var(--sicher-unten))");
  });

  it("TÉMOIN — la règle d'avant coupait le libellé sur une ligne, avec des points de suspension", () => {
    const i = css.indexOf(NEU_ANFANG);
    expect(i, "la règle neuve est dans la feuille").toBeGreaterThan(0);
    const neu = css.slice(i, css.indexOf("}", i) + 1);
    const R0 = avant(neu, ALT);
    const m = label(R0, 375);
    expect(roh(m, "text-overflow")).toBe("ellipsis");
    expect(roh(m, "white-space")).toBe("nowrap");
  });
});
