// ============================================================
//  REVUE PREMIUM DU 30.09.2026 — LES DÉFAUTS VUS SUR LES CLICHÉS, CORRIGÉS.
//  Clause 228 (« mobile responsive, raffiné, premium, téléphone ET
//  ordinateur ») ; le propriétaire, sur la revue : « corrige et continu ».
//
//  Chacun a été MESURÉ au navigateur avant d'être corrigé (?dev=dispo, à 375,
//  768 et 1280 px), puis remesuré après. Ce banc garde la RÈGLE dans la
//  cascade hors ligne (_kaskade.js), et chaque garde a son TÉMOIN : la même
//  mesure, sur la feuille d'avant, retrouve le défaut.
//    ① Schicht-Detail, 375 : en colonne, la base de LARGEUR des champs
//      (160 et 180 px) devenait leur hauteur ;
//    ② Schicht-Detail, 375 : le corps .modal-b défile, et son air (16 px)
//      laissait le contenu passer au-dessus de l'en-tête collé ; au bureau,
//      où la carte .modal défile sans air, aucun décalage n'est posé ;
//    ③ menu : le cadenas .side-grp-pin retombait dans le flux (44 px de vide
//      sous chaque titre de groupe) ;
//    ④ barre du haut : la langue se lisait « Deuts » (375) et « Deutscl » (768) ;
//    ⑤ tiroir fermé : son ombre débordait sur le bord gauche de l'écran ;
//    ⑥ en-tête d'écran (patron P0), 375 : le titre gardait sa base de
//      largeur en hauteur (Zeiterfassung : 280 px pour 45 de titre) ;
//    ⑦ mois : « September 2026 » se lisait « September 202 » (12 signes pour
//      14), et le champ se laissait rétrécir dans l'en-tête .sec-h ;
//    ⑧ Büro et Zeiterfassung : les jours se lisaient « 2026-09-28 ».
//
//  CE QU'IL NE PROUVE PAS : les pixels. Les mesures d'écran, avant et après,
//  sont dans le message du commit et sur la planche de revue
//  (docs/AUTOPILOT/REVUE-PREMIUM-30-09).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";
import { resolveur } from "./_kaskade.js";

const R = resolveur(css);
const HTML = { tag: "html", classes: [], attrs: {} };
const el = (tag, ...classes) => ({ tag, classes, attrs: {} });
const elA = (tag, attrs, ...classes) => ({ tag, classes, attrs });
const mes = (Rx, breite, ...els) => Rx.rechnen([HTML, ...els], { thema: "hell", breite });
/** La valeur gagnante TELLE QU'ÉCRITE : un var() posé sur un élément (et non
 *  à la racine) ne se déroule pas, on le lit comme la feuille le dit. */
const roh = (m, prop) => (m.get(prop) ? String(m.get(prop).wert).trim() : null);
/** La feuille d'avant : UNE correction défaite par son texte exact. */
function avant(von, nach) {
  expect(css.includes(von), `la correction « ${von} » se retrouve dans la feuille`).toBe(true);
  return resolveur(css.split(von).join(nach));
}

// ============================================================
describe("① Schicht-Detail au téléphone : un champ garde sa hauteur", () => {
  const feld = (Rx, breite, tag, ...cls) => mes(Rx, breite,
    el("div", "sd", ...(breite <= 430 ? ["sd-telefon"] : [])), el("div", "sd-neu"), el(tag, ...cls));
  it("à 375 px, la base des enfants de .sd-neu redevient « auto »", () => {
    expect(roh(feld(R, 375, "input", "inp"), "flex")).toBe("0 0 auto");
    expect(roh(feld(R, 375, "select", "inp", "sd-kat"), "flex")).toBe("0 0 auto");
  });
  it("au bureau, la ligne garde ses bases de largeur", () => {
    expect(roh(feld(R, 1280, "input", "inp"), "flex")).toBe("1 1 160px");
    expect(roh(feld(R, 1280, "select", "inp", "sd-kat"), "flex")).toBe("0 1 180px");
  });
  it("TÉMOIN — la feuille d'avant laissait en colonne les bases de 160 et 180 px", () => {
    const R0 = avant(".sd-telefon .sd-neu>*{flex:0 0 auto}", "");
    expect(roh(feld(R0, 375, "input", "inp"), "flex")).toBe("1 1 160px");
    expect(roh(feld(R0, 375, "select", "inp", "sd-kat"), "flex")).toBe("0 1 180px");
  });
});

// ============================================================
describe("② Schicht-Detail : rien ne défile au-dessus de l'en-tête collé", () => {
  const koerper = (Rx, breite) => mes(Rx, breite, el("div", "modal-bg"), el("div", "modal"), el("div", "modal-b"));
  const kopf = (Rx, breite) => mes(Rx, breite, el("div", "modal-bg"), el("div", "modal"), el("div", "modal-b"),
    el("div", "sd"), el("header", "sd-kopf"));
  it("l'air de .modal-b est nommé (16 px), et son rembourrage haut le cite", () => {
    expect(roh(koerper(R, 1280), "--modal-b-oben")).toBe("16px");
    expect(roh(koerper(R, 1280), "padding-top")).toBe("var(--modal-b-oben)");
  });
  it("au téléphone, .modal-b défile : l'en-tête colle à l'opposé de son air", () => {
    expect(roh(koerper(R, 375), "overflow-y")).toBe("auto");
    expect(roh(koerper(R, 375), "--modal-b-klebt")).toBe("var(--modal-b-oben)");
    expect(roh(kopf(R, 375), "top")).toBe("calc(var(--modal-b-klebt, 0px) * -1)");
  });
  it("au bureau, .modal-b ne défile pas : aucun décalage, le titre n'est pas coupé", () => {
    expect(roh(koerper(R, 1280), "--modal-b-klebt")).toBeNull();
    expect(roh(koerper(R, 1280), "overflow-y")).toBeNull();
  });
  it("TÉMOIN — la feuille d'avant collait l'en-tête à 0 dans un défileur de 16 px d'air", () => {
    const R0 = avant("top:calc(var(--modal-b-klebt, 0px) * -1)", "top:0");
    expect(roh(kopf(R0, 375), "top")).toBe("0");
    expect(roh(koerper(R0, 375), "overflow-y")).toBe("auto");
  });
});

// ============================================================
describe("③ Menu : le cadenas d'un groupe ne prend pas de ligne", () => {
  const pin = (Rx, breite) => mes(Rx, breite, el("aside", "side", "no-print"), el("nav", "side-nav"),
    el("div", "side-grp"), el("button", "side-grp-pin", "no-print"));
  it("au bureau comme en tiroir, il est en position absolue, en haut à droite de son groupe", () => {
    for (const b of [1280, 768, 375]) expect(roh(pin(R, b), "position"), `${b} px`).toBe("absolute");
  });
  it("TÉMOIN — la feuille d'avant le laissait à position:relative, dans le flux", () => {
    const R0 = avant(".side-nav button.side-grp-pin{position:absolute}", "");
    for (const b of [1280, 768, 375]) expect(roh(pin(R0, b), "position"), `${b} px`).toBe("relative");
  });
});

// ============================================================
describe("④ La langue se lit entière dans la barre du haut", () => {
  const sel = (Rx, breite) => mes(Rx, breite, el("div", "mainbar"), el("div", "mainbar-tools"), el("select", "mbt-lang"));
  it("à 768 et à 375 px, sa borne suit la police (6,5 em et la place de la flèche)", () => {
    expect(roh(sel(R, 768), "max-width")).toBe("calc(6.5em + 24px)");
    expect(roh(sel(R, 375), "max-width")).toBe("calc(6.5em + 24px)");
  });
  it("au bureau, la borne de 92 px reste (la langue y tient, 84 px mesurés)", () => {
    expect(roh(sel(R, 1280), "max-width")).toBe("92px");
  });
  it("TÉMOIN — la feuille d'avant bornait à 78 et 60 px, sous les 84 et 80 px mesurés", () => {
    const teile = css.split("max-width:calc(6.5em + 24px)");
    expect(teile.length, "les deux bornes corrigées, dans l'ordre de la feuille").toBe(3);
    const R0 = resolveur(teile[0] + "max-width:78px" + teile[1] + "max-width:60px" + teile[2]);
    expect(roh(sel(R0, 768), "max-width")).toBe("78px");
    expect(roh(sel(R0, 375), "max-width")).toBe("60px");
  });
});

// ============================================================
describe("⑤ Le tiroir fermé ne jette pas d'ombre sur l'écran", () => {
  const seite = (Rx, breite, ...mehr) => mes(Rx, breite, el("aside", "side", "no-print", ...mehr));
  it("fermé, aucune ombre ; ouvert, l'ombre du tiroir", () => {
    for (const b of [768, 375]) {
      expect(roh(seite(R, b), "box-shadow"), `${b} px fermé`).toBe("none");
      expect(roh(seite(R, b, "open"), "box-shadow"), `${b} px ouvert`).toBe("26px 0 64px rgba(0,0,0,.5)");
    }
  });
  it("le glissement ne change pas (le banc du 11.09 le garde aussi)", () => {
    expect(roh(seite(R, 768), "transform")).toBe("translateX(-106%)");
  });
  it("TÉMOIN — la feuille d'avant portait l'ombre au tiroir fermé", () => {
    const R0 = avant("padding:0;box-shadow:none;border-top:none", "padding:0;box-shadow:26px 0 64px rgba(0,0,0,.5);border-top:none");
    expect(roh(seite(R0, 768), "box-shadow")).toBe("26px 0 64px rgba(0,0,0,.5)");
  });
});

// ============================================================
describe("⑥ En-tête d'écran au téléphone : le titre garde sa hauteur", () => {
  const titel = (Rx, breite) => mes(Rx, breite, el("div", "ze"), el("header", "schirm-kopf", "ze-kopf"), el("div", "ze-kopf-t"));
  const akt = (Rx, breite) => mes(Rx, breite, el("div", "ze"), el("header", "schirm-kopf", "ze-kopf"), el("div", "schirm-akt", "ze-akt"));
  it("à 375 px, la base du titre est « auto » ; au bureau, elle reste une largeur", () => {
    expect(roh(titel(R, 375), "flex-basis")).toBe("auto");
    expect(roh(titel(R, 1280), "flex-basis")).toBeNull();
    expect(roh(titel(R, 1280), "flex")).toBe("1 1 280px");
  });
  it("la rangée d'actions n'est pas visée : elle garde sa règle", () => {
    expect(roh(akt(R, 375), "flex-basis")).toBeNull();
  });
  it("TÉMOIN — la feuille d'avant laissait au titre mis en colonne sa base de 280 px", () => {
    const R0 = avant(".schirm-kopf>:not(.schirm-akt){flex-basis:auto}", "");
    expect(roh(titel(R0, 375), "flex-basis")).toBeNull();
    expect(roh(titel(R0, 375), "flex")).toBe("1 1 280px");
  });
});

// ============================================================
describe("⑦ Un mois se lit entier", () => {
  const monat = (Rx, breite, ...vor) => mes(Rx, breite, ...vor, elA("input", { type: "month" }, "inp"));
  it("un champ de mois a la largeur d'un mois (15 signes), un champ de date celle d'une date", () => {
    expect(roh(monat(R, 1280), "width")).toBe("calc(15ch + 44px)");
    expect(roh(monat(R, 768), "width")).toBe("calc(15ch + 44px)");
    expect(roh(mes(R, 1280, elA("input", { type: "date" }, "inp")), "width")).toBe("calc(12ch + 44px)");
  });
  it("sous 560 px, la pleine largeur reste la règle", () => {
    expect(roh(monat(R, 375), "width")).toBe("100%");
  });
  it("dans un en-tête .sec-h, le mois ne se laisse pas rétrécir", () => {
    expect(roh(monat(R, 768, el("div", "sec-h")), "flex")).toBe("0 0 auto");
  });
  it("TÉMOIN — la feuille d'avant donnait au mois douze signes, et le laissait rétrécir", () => {
    const R0 = resolveur(css.split("input[type=month].inp{width:calc(15ch + 44px)}").join("")
      .split(".sec-h>.inp[type=month]{flex:0 0 auto}").join(""));
    expect(roh(monat(R0, 1280), "width")).toBe("calc(12ch + 44px)");
    expect(roh(monat(R0, 768, el("div", "sec-h")), "flex")).toBeNull();
  });
});

// ============================================================
describe("⑧ Büro : un jour se lit « 28.09.2026 »", () => {
  const DIR = path.resolve(process.cwd(), "src/modules/lohn/components");
  const tab = fs.readFileSync(path.join(DIR, "BueroTab.jsx"), "utf8");
  const kal = fs.readFileSync(path.join(DIR, "BueroKalender.jsx"), "utf8");
  // Et le jour d'un Kasten de la Zeiterfassung, vu en « 2026-09-30 » sous le
  // nom du chantier sur les clichés refaits.
  const ze = fs.readFileSync(path.resolve(process.cwd(), "src/modules/zeitbefund/components/Zeiterfassung.jsx"), "utf8");
  it("la forme du Lohn : berlinDatum rend le jour allemand, quelle que soit l'heure de la machine", async () => {
    const { berlinDatum } = await import("../lib/dates.js");
    expect(berlinDatum("2026-09-28")).toBe("28.09.2026");
    expect(berlinDatum("2026-01-01")).toBe("01.01.2026");
  });
  it("la cellule du tableau, la corbeille et les deux textes montrés passent par elle", () => {
    expect(tab).toContain('data-lbl={tt("Datum")}>{berlinDatum(e.datum)}</td>');
    expect(tab).toContain("<b>{berlinDatum(e.datum)}</b>");
    expect(tab).toContain("text: `${berlinDatum(e.datum)} · ");
    expect(kal).toContain("text: `${berlinDatum(t.datum)} · ");
    expect(kal).toContain("schlecht.push(`${berlinDatum(e.datum)}: ");
    expect(ze).toContain('{k.tag ? berlinDatum(k.tag) : tt("ohne Datum")}');
  });
  it("TÉMOIN — plus aucune clé brute n'est montrée ; les attributs gardent la leur", () => {
    expect(tab).not.toMatch(/>\{e\.datum\}</);
    expect(tab).not.toMatch(/`\$\{e\.datum\} · /);
    expect(kal).not.toMatch(/text: `\$\{t\.datum\} · /);
    expect(ze).not.toContain('{k.tag || tt("ohne Datum")}');
    expect(kal, "la clé ISO reste la clé de la case").toContain("data-datum={t.datum}");
  });
});
