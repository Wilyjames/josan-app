// ============================================================
//  WORTLAUT 270 ①②③ — TROIS DÉCISIONS DE LA REVUE PREMIUM, APPLIQUÉES.
//  Proprietaire, le 30.09.2026 au soir : « 1. selon ton vorschlag  2. selon ton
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
    // 01.10.2026 — CETTE LIGNE DISAIT « anywhere », ET ELLE AVAIT TORT. La
    // chaîne sur 16bcff1c l'a dit : la garde du 13.09
    // (v10.ein-wort-bricht-nicht-in-der-mitte) réserve « anywhere » aux
    // seules règles qui portent un jeton insécable, parce qu'il ramène la
    // largeur MINIMALE de la boîte à UN caractère — le défaut
    // « GESPERR / T FÜR / BÜP » que Proprietaire a fait corriger partout. Le
    // secours voulu par la clause 270 ③ (couper plutôt que cacher la fin,
    // quand le navigateur n'a pas de dictionnaire pour la langue) est porté
    // par « break-word », qui coupe le même mot au même endroit SANS cette
    // largeur minimale. Ce n'est pas un compromis mais le même rendu : le
    // test suivant le prouve par la feuille, pas par l'idée.
    // 01.10.2026, SECONDE CORRECTION DU MÊME JOUR, par la clause 307 et par la
    // mesure d'écran. Ce matin cette ligne passait d'« anywhere » à
    // « break-word », et c'était juste FACE À « anywhere ». Mais Proprietaire a vu
    // sur sa capture ce que ni l'un ni l'autre ne réparait : « Entscheidu /
    // ngen », un mot UNIQUE coupé en son milieu, mesuré à 375 px en deux
    // rectangles de 85,8 et 7,3 px. Le commentaire d'origine de la règle disait
    // « jamais au milieu de leur premier mot », et c'était vrai des CINQ
    // libellés à plusieurs mots qu'il avait mesurés ; un libellé d'un seul mot
    // plus large que son bouton n'en était pas.
    // La place est venue du NOMBRE d'entrées (deux plus « Mehr » jusqu'à
    // 430 px, donc 121 px utiles à 375), et la coupure au milieu d'un mot a
    // cessé : au-dessus de 370 px le libellé ne se coupe plus qu'à son trait
    // d'union, mesuré « Zahlen- » (44,8 px) puis « Cockpit » (44,3 px).
    // La valeur attendue est l'ABSENCE de déclaration, et non le mot
    // « normal » : le résolveur rend ce que la feuille ÉCRIT, pas la valeur
    // initiale du navigateur. Rien n'est déclaré ici, donc rien ne force une
    // coupure, et c'est exactement l'intention de la clause 307 ②.
    expect(roh(m, "overflow-wrap"), "à 375 px, plus rien ne doit forcer une coupure (clause 307 ②)").toBeNull();
    expect(roh(m, "text-overflow")).toBeNull();
    expect(roh(m, "-webkit-line-clamp"), "deux lignes restent le plafond").toBe("2");
    expect(roh(m, "text-align")).toBe("center");
  });

  it("« break-word » coupe le même mot qu'« anywhere » : le bouton ne tire pas sa largeur du texte", () => {
    // Ce qui rend les deux valeurs équivalentes ICI est une mesure, pas une
    // opinion : le bouton est un élément flexible à base nulle qui a renoncé
    // à sa largeur minimale automatique. Sa largeur vient donc de la barre
    // (un cinquième de 375 px), jamais du plus long mot ; et le libellé est
    // borné à cette largeur. Un mot plus long qu'elle ne peut être placé sur
    // aucune ligne à lui seul : « break-word » le coupe, exactement comme
    // « anywhere » l'aurait fait. Si un jour .mobbar button reprenait sa
    // largeur minimale automatique, ce test tomberait AVANT que la barre ne
    // déborde à l'écran.
    const b = mes(R, 375, el("div", "shell"), el("nav", "mobbar", "no-print"), el("button"));
    expect(roh(b, "flex"), "base nulle : la largeur vient du partage, pas du contenu").toBe("1 1 0");
    expect(roh(b, "min-width"), "sans ce 0, la largeur minimale du contenu pousserait le bouton").toBe("0");
    expect(roh(label(R, 375), "max-width"), "le libellé est borné à la largeur du bouton").toBe("100%");
    // Le résolveur éclate les raccourcies : « overflow » se lit sur ses deux axes.
    expect(roh(label(R, 375), "overflow-x"), "ce qui dépasse les deux lignes est caché, pas rendu").toBe("hidden");
    expect(roh(label(R, 375), "overflow-y")).toBe("hidden");
    // La césure de la LANGUE, elle, dépend du lang de la racine : i18n.js le
    // pose à chaque changement de langue, et le banc
    // n348-das-html-lang-folgt-der-sprache le garde pour les six langues.
    expect(css, "la césure de la langue reste demandée").toContain("-webkit-hyphens:auto;hyphens:auto;");
  });

  it("SOUS 370 PX le filet revient, parce que quatre libellés allemands ne tiennent pas", () => {
    // Mesure des 68 libellés du menu dans les SIX langues, plus long morceau
    // indivisible : allemand 117,8 px (« Leistungsnachweise »), français 90,3,
    // polonais 82,5, anglais 81,7, turc 81,3, roumain 68,6. L'allemand décide
    // seul. Avec trois cases la place utile vaut 121 px à 375 et 102,7 à 320 :
    // quatre libellés allemands n'y tiennent pas, et la règle porte
    // `overflow:hidden`. Sans filet ils seraient ROGNÉS SANS AUCUN SIGNE, ce
    // que la clause 270 ③ refuse plus durement encore qu'une coupure.
    expect(roh(label(R, 320), "overflow-wrap"), "le filet manque sous 370 px").toBe("break-word");
    expect(roh(label(R, 430), "overflow-wrap"), "et le filet ne déborde pas au-dessus de son seuil").toBeNull();
  });

  it("TÉMOIN — « anywhere » est bien le mot interdit, et la garde du 13.09 le nomme", () => {
    const garde = LIRE("src/__tests__/v10.ein-wort-bricht-nicht-in-der-mitte.test.js");
    expect(garde, "la garde existe et nomme la liste fermée").toContain("JETONS_INSECABLES");
    expect(garde).not.toContain(".mobbar button span");
    // Le témoin se pose désormais sur la règle TELLE QU'ELLE EST : la feuille
    // n'écrit plus `overflow-wrap` dans la règle de base, donc on y réintroduit
    // le mot interdit pour vérifier que le résolveur le verrait. Sans ce
    // témoin, le cas ci-dessus serait vert pour une feuille vide.
    const R0 = avant("-webkit-hyphens:auto;hyphens:auto;", "-webkit-hyphens:auto;hyphens:auto;overflow-wrap:anywhere;");
    expect(roh(label(R0, 375), "overflow-wrap"), "le résolveur doit voir un `anywhere` réintroduit").toBe("anywhere");
  });

  it("les deux lignes sont réservées : la barre garde sa hauteur quand la vue ouverte change", () => {
    const m = label(R, 375);
    expect(roh(m, "min-height")).toBe("calc(2em * var(--lh-eng))");
    // 2 × 12 px × 1,25 = 30 px de libellé ; avec le rembourrage du bouton
    // (6 + 6), le pictogramme (18 px mesurés) et l'écart (2), la barre fait
    // 62 px (12 px depuis le 23.12.2026, 11,5 avant), sous les 64 px que .mobbar-platz lui réserve.
    expect(css, "l'échelle du téléphone (≤ 640 px) : la micro vaut 12 px").toContain("--fs-3xs:12px; --fs-xxs:12px;");
    expect(roh(mes(R, 375, el("div", "shell"), el("nav", "mobbar", "no-print"), el("button")), "font-size"))
      .toBe("var(--t-mikro)");
    expect(R.jeton("--t-mikro")).toBe("var(--fs-xxs)");
    expect(R.jeton("--lh-eng")).toBe("1.25");
    expect(2 * 12 * 1.25 + 6 + 6 + 18 + 2).toBeLessThanOrEqual(64);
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
