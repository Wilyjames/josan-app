// ============================================================
//  WORTLAUT 475 · 08.10.2026 — LE DOCUMENT SE LIT EN ENTIER, EN GRAND, AVANT
//  DE SIGNER.
//
//  « Au moment de la signature le sakra comme le bauüberwacher doivent
//  pouvoir voir le leistungsnachweis dans toute sa taille ..il doit pouvoir
//  bien lire le leistungsnachweis de facon vollständigt » (le propriétaire, CEO).
//
//  CE QUE CE BANC TIENT :
//   ① la géométrie du lecteur, pure : les deux zooms, la borne du pinçage,
//     le point qui reste sous les doigts, la feuille retenue dans le cadre ;
//   ② la peinture nette est bornée (un canvas trop grand ne se peint pas) ;
//   ③ le lecteur rendu : ses ancres, la zone sur la feuille à la place du PDF,
//     le bouton du pad (44 px) seulement quand l'hôte l'a câblé, la page par
//     page, et rien d'inventé sans original (449) ;
//   ④ les trois chemins le montent : le mode client (« Vergrößern » ouvre le
//     lecteur et le pad s'ouvre depuis lui), la Mappe de la Sakra et la
//     Disposition (par DokumentAnsicht, dont les deux hôtes passent la pièce).
//
//  CE QU'IL NE PROUVE PAS : un banc n'est pas un navigateur. Le pinçage au
//  doigt, la netteté et la hauteur de ligne se mesurent au navigateur (voir
//  le rapport de la clause), pas ici.
//
//  DONNÉES INVENTÉES : aucune personne n'est nommée ; une feuille de 842 sur
//  595 points, la taille d'un A4 couché.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DokumentLeser from "../DokumentLeser.jsx";
import {
  LESER_ZOOM, LESER_MAX_SKALA, leserModus, leserSkala, leserGrenzen, leserBegrenzen, leserKlemmen,
  leserZoomUm, leserAnsicht, leserQuer,
} from "../leserGeometrie.js";
import { leserMalBreite, LESER_MAX_BREITE, LESER_MAX_FLAECHE } from "../../lib/dokument/geraet.js";
import { unterschriftFeld } from "../../lib/dokument/original/unterschriftFelder.js";
import { KEIN_ORIGINAL_TEXT } from "../../lib/dokument/nurOriginal.js";
import { ttFor } from "../../i18n.js";
import { css } from "../../styles.js";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const de = (s) => ttFor("de", s);
const SEITE = (nr) => ({ nr, bild: "data:image/png;base64,AA==", breite: 1200, hoehe: 848, pdfBreite: 842, pdfHoehe: 595 });
const roh = (props) => renderToStaticMarkup(createElement(DokumentLeser, { t: de, onSchliessen: () => {}, ...props }));
const anker = (html, a) => html.includes(`data-anker="${a}"`);

describe("① la géométrie du lecteur", () => {
  const tel = { w: 375, h: 700 };
  const quer = { w: 812, h: 280 };
  it("la largeur de l'écran : la feuille prend toute la largeur", () => {
    expect(leserSkala(LESER_ZOOM.BREITE, quer, 842, 595)).toBeCloseTo(812 / 842, 6);
    expect(leserSkala(LESER_ZOOM.BREITE, tel, 842, 595)).toBeCloseTo(375 / 842, 6);
  });
  it("la page entière : la feuille tient en largeur ET en hauteur", () => {
    expect(leserSkala(LESER_ZOOM.SEITE, quer, 842, 595)).toBeCloseTo(280 / 595, 6);
    expect(leserSkala(LESER_ZOOM.SEITE, tel, 842, 595)).toBeCloseTo(375 / 842, 6);
  });
  it("sans taille, aucune échelle inventée", () => {
    expect(leserSkala(LESER_ZOOM.BREITE, { w: 0, h: 0 }, 842, 595)).toBe(0);
    expect(leserSkala(LESER_ZOOM.BREITE, tel, 0, 595)).toBe(0);
  });
  it("le pinçage est borné : jamais plus petit que la page entière, jamais plus de 6 px par point", () => {
    const g = leserGrenzen(quer, 842, 595);
    expect(g.min).toBeCloseTo(280 / 595, 6);
    expect(g.max).toBe(LESER_MAX_SKALA);
    expect(leserBegrenzen(0.01, g)).toBeCloseTo(g.min, 6);
    expect(leserBegrenzen(99, g)).toBe(LESER_MAX_SKALA);
  });
  it("le point sous les doigts reste sous les doigts", () => {
    const a = { x: -100, y: -50, s: 1 };
    const p = { x: 200, y: 120 };
    const z = leserZoomUm(a, 2.5, p);
    // le point de la feuille sous p, avant et après
    expect((p.x - a.x) / a.s).toBeCloseTo((p.x - z.x) / z.s, 9);
    expect((p.y - a.y) / a.s).toBeCloseTo((p.y - z.y) / z.s, 9);
  });
  it("la feuille ne s'échappe pas : centrée quand elle est plus petite, sans bord vide quand elle est plus grande", () => {
    const petit = leserKlemmen({ x: 500, y: 500, s: 0.2 }, quer, 842, 595);
    expect(petit.x).toBeCloseTo((812 - 842 * 0.2) / 2, 6);
    expect(petit.y).toBeCloseTo((280 - 595 * 0.2) / 2, 6);
    const gross = leserKlemmen({ x: 500, y: -99999, s: 2 }, quer, 842, 595);
    expect(gross.x).toBe(0);
    expect(gross.y).toBeCloseTo(280 - 595 * 2, 6);
  });
  it("le zoom de bouton cale la feuille en haut, on lit depuis l'en-tête", () => {
    const v = leserAnsicht(LESER_ZOOM.BREITE, quer, 842, 595);
    expect(v.x).toBe(0);
    expect(v.y).toBe(0);
  });
  it("à l'ouverture, une feuille couchée sur un téléphone debout prend la hauteur de l'écran", () => {
    // mesuré le 08.10 : à la largeur de 375 px, une ligne du LN ne faisait que 7,5 px
    expect(leserModus(LESER_ZOOM.AUTO, tel, 842, 595)).toBe(LESER_ZOOM.HOEHE);
    expect(leserSkala(LESER_ZOOM.AUTO, tel, 842, 595)).toBeCloseTo(700 / 595, 6);
    // l'appareil couché, ou une feuille debout : la largeur de l'écran
    expect(leserModus(LESER_ZOOM.AUTO, quer, 842, 595)).toBe(LESER_ZOOM.BREITE);
    expect(leserModus(LESER_ZOOM.AUTO, tel, 595, 842)).toBe(LESER_ZOOM.BREITE);
    // calée à gauche et en haut : on lit depuis le début des lignes
    const v = leserAnsicht(LESER_ZOOM.AUTO, tel, 842, 595);
    expect(v.x).toBe(0);
    expect(v.y).toBeCloseTo(0, 6);
  });
  it("un Leistungsnachweis est couché : le paysage se propose", () => {
    expect(leserQuer(842, 595)).toBe(true);
    expect(leserQuer(595, 842)).toBe(false);
  });
});

describe("② la peinture nette est bornée", () => {
  it("la largeur demandée passe telle quelle sous les plafonds", () => {
    expect(leserMalBreite(1624, 842, 595)).toBe(1624);
  });
  it("au delà, 4 096 pixels de large et 16 millions de pixels de surface au plus", () => {
    expect(leserMalBreite(99999, 842, 595)).toBe(LESER_MAX_BREITE);
    const hochkant = leserMalBreite(99999, 100, 2000);
    expect(hochkant * hochkant * (2000 / 100)).toBeLessThanOrEqual(LESER_MAX_FLAECHE + hochkant * 40);
  });
  it("sans taille, rien ne se peint", () => {
    expect(leserMalBreite(0, 842, 595)).toBe(0);
    expect(leserMalBreite(800, 0, 595)).toBe(0);
  });
});

describe("③ le lecteur rendu", () => {
  const feld = unterschriftFeld("LNW-INFRAGO", "auftraggeber");
  it("ses ancres : le lecteur, les deux zooms, la fermeture", () => {
    const html = roh({ seiten: [SEITE(1)], feld, zoneLabel: "Sachlich richtig durch Auftraggeber", onUnterschreiben: () => {} });
    for (const a of ["dokument.leser", "dokument.leser-zoom-breite", "dokument.leser-zoom-seite",
      "dokument.leser-schliessen", "dokument.leser-unterschreiben", "dokument.leser-flaeche", "dokument.leser-blatt"]) {
      expect(anker(html, a), a).toBe(true);
    }
    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
  });
  it("la zone à signer est dessinée sur la feuille, à la place que le PDF lui donne", () => {
    const html = roh({ seiten: [SEITE(1)], feld, zoneLabel: "Sachlich richtig durch Auftraggeber", onUnterschreiben: () => {} });
    expect(anker(html, "dokument.leser-feld")).toBe(true);
    const left = (feld.x / 842) * 100;
    expect(html).toContain(`left:${left}%`);
    expect(html).toContain("Sachlich richtig durch Auftraggeber");
  });
  it("le pad s'ouvre depuis le lecteur seulement quand l'hôte le câble", () => {
    const sans = roh({ seiten: [SEITE(1)], feld });
    expect(anker(sans, "dokument.leser-unterschreiben")).toBe(false);
    const mit = roh({ seiten: [SEITE(1)], feld, onUnterschreiben: () => {} });
    expect(mit).toContain("Hier unterschreiben");
    expect(mit).toMatch(/class="btn-prim dle-unterschreiben"/);
  });
  it("un refus de l'hôte se dit sur le bouton, qui ne s'ouvre pas", () => {
    const html = roh({ seiten: [SEITE(1)], feld, onUnterschreiben: () => {}, unterschreibenNein: "Zuerst den Namen eintragen." });
    expect(html).toMatch(/disabled=""[^>]*data-anker="dokument.leser-unterschreiben"|data-anker="dokument.leser-unterschreiben"[^>]*disabled=""/);
    expect(html).toContain('title="Zuerst den Namen eintragen."');
  });
  it("page par page quand il y en a plusieurs ; la zone n'est dessinée que sur SA page", () => {
    const kfeld = unterschriftFeld("JOS-QM-FB-IBK-001", "kontrolleur");
    const html = roh({ seiten: [SEITE(1), SEITE(2)], feld: kfeld, zoneLabel: "Kontrolleur" });
    expect(anker(html, "dokument.leser-seite")).toBe(true);
    expect(html).toContain("1 / 2");
    // la case du Kontrolleur est sur la page 2 : la page 1 ne la porte pas
    expect(anker(html, "dokument.leser-feld")).toBe(false);
    expect(html).toMatch(/Kontrolleur · Seite 2/);
    const page2 = roh({ seiten: [SEITE(1), SEITE(2)], feld: kfeld, zoneLabel: "Kontrolleur", startSeite: 1 });
    expect(anker(page2, "dokument.leser-feld")).toBe(true);
  });
  it("une seule page : pas de navigation", () => {
    expect(anker(roh({ seiten: [SEITE(1)] }), "dokument.leser-seite")).toBe(false);
  });
  it("rien sans original : l'écran le dit, aucune feuille, aucun pad (449)", () => {
    const html = roh({ seiten: [], onUnterschreiben: () => {} });
    expect(html).toContain(KEIN_ORIGINAL_TEXT);
    expect(anker(html, "dokument.leser-ohne-original")).toBe(true);
    expect(anker(html, "dokument.leser-blatt")).toBe(false);
    expect(anker(html, "dokument.leser-unterschreiben")).toBe(false);
    expect(anker(html, "dokument.leser-schliessen")).toBe(true);
  });
  it("les cibles du lecteur font 44 px, et le lecteur passe au dessus du mode client", () => {
    expect(css).toMatch(/\.dle-knopf\{[^}]*min-height:var\(--tap\)/);
    expect(css).toMatch(/\.dle-unterschreiben\{[^}]*min-height:var\(--tap\)/);
    // 507 : le corps est un vrai defileur, le doigt y glisse nativement
    expect(css).toMatch(/\.dle-flaeche\{[^}]*overflow:auto[^}]*touch-action:pan-x pan-y/);
    const z = (sel) => Number((css.match(new RegExp("\\." + sel + "\\{[^}]*z-index:(\\d+)")) || [])[1]);
    expect(z("dle-voile")).toBeGreaterThan(z("kmo-voile"));
  });
});

describe("④ les trois chemins de la signature montent le même lecteur", () => {
  const km = lies("src/components/KundenModus.jsx");
  const da = lies("src/modules/dateien/components/DokumentAnsicht.jsx");
  it("le mode client : « Vergrößern » ouvre le lecteur, plus d'image étirée à 200 %", () => {
    expect(km).toMatch(/import DokumentLeser from "\.\/DokumentLeser\.jsx"/);
    expect(km).toMatch(/data-anker="kundenmodus\.zoom"[\s\S]{0,200}onClick=\{\(\) => setLesen\(true\)\}>\{tt\("Vergrößern"\)\}/);
    expect(km).not.toMatch(/kmo-gross/);
    expect(css).not.toMatch(/\.kmo-gross/);
  });
  it("le mode client : le pad s'ouvre depuis le lecteur, et le lecteur reçoit la pièce pour la repeindre", () => {
    expect(km).toMatch(/<DokumentLeser seiten=\{seiten\} datei=\{datei\} feld=\{feld\}/);
    expect(km).toMatch(/onUnterschreiben=\{schritt === "ansehen" \|\| schritt === "zeichnen" \? \(\) => \{[\s\S]{0,80}setSchritt\("zeichnen"\)/);
    expect(km).toMatch(/setDatei\(r && r\.datei \? r\.datei : null\)/);
  });
  it("la Mappe de la Sakra et la Disposition : DokumentAnsicht monte le lecteur et ouvre le pad depuis lui", () => {
    expect(da).toMatch(/import DokumentLeser from "\.\.\/\.\.\/\.\.\/components\/DokumentLeser\.jsx"/);
    expect(da).toMatch(/<DokumentLeser seiten=\{ansicht\.seiten\} datei=\{ansicht\.datei \|\| null\}/);
    expect(da).toMatch(/setZeichnen\(\(alt\) => \(alt && alt\.zone === leserZone\.id \? alt : \{ zone: leserZone\.id/);
    for (const a of ["dokument.pdf-ansicht.lesen", "dokument.unterschrift-lesen", "dokument.unterschrift-lesen-im-pad"]) {
      expect(da.includes(`data-anker="${a}"`), a).toBe(true);
    }
  });
  it("les deux hôtes de DokumentAnsicht passent la pièce (`datei`) avec ses pages", () => {
    // La Sakra, depuis sa Mappe : MaDokument rend `pdfAnsehen(datei)`, qui porte `datei`.
    const ma = lies("src/components/MaDokument.jsx");
    expect(ma).toMatch(/const r = await pdfAnsehen\(datei\);\s*return \{ \.\.\.r, plan \};/);
    // La Disposition.
    const phc = lies("src/modules/phasec/PhaseCSchirme.jsx");
    expect(phc).toMatch(/return \{ \.\.\.\(await pdfAnsehen\(datei\)\), plan, gekuerzt \};/); // R34 : + le texte coupé sur le formulaire
    // Et `pdfAnsehen` rend bien la pièce.
    expect(lies("src/lib/dokument/geraet.js")).toMatch(/return \{ anzahl: seiten\.length, seiten, datei, herunterladen/);
  });
});
