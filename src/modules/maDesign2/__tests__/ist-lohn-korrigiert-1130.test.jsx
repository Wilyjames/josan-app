// ============================================================
//  30.11.2026 · ISTZEIT LOHN → MITARBEITER ② et ③ — CE QUE LE MITARBEITER VOIT.
//
//  ② « von der Lohnbuchhaltung / Geschäftsführung / vom Büro korrigiert » (selon le rôle du tampon) : quand la case porte le tampon du Lohn-Manager
//     (`geprueft`) et que son heure n'est plus celle de la Meldung du MA, Stunden
//     (ligne et feuille du jour), le Plan MQ2 et la carte MaPlan le disent, avec
//     « Deine Meldung: hh:mm–hh:mm ». Texte seul.
//  ③ « Ist fehlt » : une case geprüft par le Lohn mais pas encore « ok » s'affichait
//     dans Stunden « Ist fehlt » avec l'heure du PLAN, comptait dans la tuile
//     « Ist-Zeit fehlt — Jetzt nachtragen » et offrait « Zeiten erfassen » — une
//     saisie que la porte refuse (maRecht.maZeitFehler / trg_15z : case geprüft).
//     Après : « wird geprüft », l'heure CORRIGÉE, aucun bouton de saisie.
//  ROUGE sur eab71a3d38 (Stunden.jsx, MaPlan.jsx, Plan.jsx d'avant), VERT après.
//  Le `sp` est construit EXACTEMENT comme l'écran (Stunden.jsx, `all`), sur la
//  VRAIE carte du Befund. Monde inventé (palette de démo du module).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { weekEinsaetze } from "../../../lib/woche.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { spiegelFuer } from "../../zeitbefund/spiegel.js";
import { maIstLage, lohnKorrektur, geprueftNichtFrei } from "../../zeitbefund/maLohnSicht.js";
import { wirdGeprueft, konstatWartet, zeile, stundenSumme, TagBlatt } from "../stunden/Stunden.jsx";
import { gemeldeteZeit } from "../stunden/gemeldet.js";
import { stundenPalette, PALETTE_MA_ID } from "../seedPalette.stunden.js";
import { PALETTE_ICH } from "../seedPalette.plan.js";

const welt = stundenPalette();
const kw = welt.weeks[welt.weeks.length - 1];
const roh = weekEinsaetze(kw).find((x) => x.name === PALETTE_ICH);
const e = { ...roh, weekTag: kw.tag, date: new Date("2026-11-05T12:00:00") };
const HEUTE = "2026-11-10";

const MELDUNG = { meldung: { von: "07:00", bis: "15:30", wer: PALETTE_ICH, ts: "2026-11-05T17:00:00.000Z" } };
const STEMPEL = { geprueft: { von: "Lohn (erfunden)", rolle: "lohn", am: "2026-11-06T09:00:00.000Z" } };
const zelle = (extra) => ({ von: "07:00", bis: "15:30", st: "offen", ts: "2026-11-05T17:00:00.000Z", plan: e.net,
  maId: PALETTE_MA_ID, name: PALETTE_ICH, ...MELDUNG, ...extra });
/** Le Lohn a corrigé 07:00–15:30 → 08:00–14:00 et tamponné ; personne n'a encore libéré (« offen »). */
const KORRIGIERT_OFFEN = zelle({ von: "08:00", bis: "14:00", ...STEMPEL });
const karte = (c) => befundKarte({ ist: { [e.id]: c } });
/** Le sp de l'écran (Stunden.jsx, `all`), sans raccourci. */
const spWieSchirm = (k, x) => ({ ...spiegelFuer(x, k), pruef: wirdGeprueft(k, x), gemeldet: gemeldeteZeit(k, x), konstat: konstatWartet(k, x),
  lohn: maIstLage(k && typeof k.istFuer === "function" ? k.istFuer(x) : null, { name: PALETTE_ICH }) });
const zeileVon = (c) => zeile({ ...e, sp: spWieSchirm(karte(c), e) }, HEUTE);
const blatt = (r) => renderToStaticMarkup(createElement(TagBlatt, { r, zu: false, nurLesen: false, onClose: () => {}, onPlan: () => {} }));

describe("③ Stunden : une case geprüft par le Lohn, pas encore « ok »", () => {
  it("préalable : la carte rend la case avec son tampon et sa Meldung", () => {
    expect(roh, "la palette porte une Schicht du Mitarbeiter").toBeTruthy();
    const r = karte(KORRIGIERT_OFFEN).istFuer(e);
    expect(r && r.geprueft && r.meldung).toBeTruthy();
    expect(geprueftNichtFrei(r)).toBe(true);
  });

  it("« wird geprüft » — pas « Ist fehlt » ; elle ne compte pas dans « Ist-Zeit fehlt »", () => {
    expect(wirdGeprueft(karte(KORRIGIERT_OFFEN), e)).toBe(true);
    const z = zeileVon(KORRIGIERT_OFFEN);
    expect(z.src, "« plan » = pastille « Ist fehlt »").toBe("pruef");
    expect(z.istFehlt).toBe(false);
  });

  it("la ligne montre l'heure CORRIGÉE (pas la Meldung, pas le plan)", () => {
    expect(zeileVon(KORRIGIERT_OFFEN).ist).toBe("08:00 – 14:00");
  });

  it("la feuille du jour : « wird geprüft », l'heure corrigée, aucun bouton de saisie", () => {
    const h = blatt(zeileVon(KORRIGIERT_OFFEN));
    expect(h).toContain("Ist (wird geprüft)");
    expect(h).toContain("08:00 – 14:00");
    expect(h).not.toContain("Ist-Zeit fehlt");
    expect(h).not.toContain("Zeiten erfassen");
    expect(h).not.toContain("um die Zeiten zu korrigieren");
    expect(h).toContain("Von der Lohnbuchhaltung geprüft — nur lesend");   // F4 (vague 3) : le libellé suit le rôle du tampon (ici lohn)
  });

  it("une case geprüft et libérée (« ok ») : « Ist », et toujours aucune saisie proposée", () => {
    const z = zeileVon({ ...KORRIGIERT_OFFEN, st: "ok" });
    expect(z.src).toBe("ist");
    const h = blatt(z);
    expect(h).not.toContain("Zeiten erfassen");
    expect(h).not.toContain("um die Zeiten zu korrigieren");
  });

  it("témoins inchangés : sans Ist → « Ist fehlt » + « Zeiten erfassen » ; déclaré sans tampon → « wird geprüft » + la Meldung", () => {
    const leer = zeile({ ...e, sp: spWieSchirm(befundKarte({ ist: {} }), e) }, HEUTE);
    expect(leer.src).toBe("plan");
    expect(blatt(leer)).toContain("Zeiten erfassen");
    const gemeldet = zeileVon(zelle({}));
    expect(gemeldet.src).toBe("pruef");
    expect(gemeldet.ist).toBe("07:00 – 15:30");
    expect(gemeldet.lohnKorr || null).toBe(null);
    expect(blatt(gemeldet)).toContain("um die Zeiten zu korrigieren");
  });
});

describe("② « von der Lohnbuchhaltung korrigiert » — Deine Meldung: hh:mm–hh:mm", () => {
  it("le texte suit le rôle du tampon : lohn / chefin / master ou autre (décision de la coordination, 30.11)", () => {
    const mit = (rolle) => lohnKorrektur(zelle({ von: "08:00", bis: "14:00", geprueft: { ...STEMPEL.geprueft, rolle } })).label;
    expect(mit("lohn")).toBe("von der Lohnbuchhaltung korrigiert");
    expect(mit("chefin")).toBe("von der Geschäftsführung korrigiert");
    expect(mit("master")).toBe("vom Büro korrigiert");
    expect(mit("teamleiter")).toBe("vom Büro korrigiert");
    expect(mit("")).toBe("vom Büro korrigiert");
    const z = zeileVon(zelle({ von: "08:00", bis: "14:00", geprueft: { ...STEMPEL.geprueft, rolle: "chefin" } }));
    expect(blatt(z)).toContain("von der Geschäftsführung korrigiert");
    expect(blatt(z), "F4 (vague 3) : « geprüft — nur lesend » suit aussi le rôle").toContain("Von der Geschäftsführung geprüft — nur lesend");
    expect(blatt(z)).not.toContain("Lohn-Manager geprüft");
  });

  it("Stunden : la ligne et la feuille du jour le disent", () => {
    const z = zeileVon(KORRIGIERT_OFFEN);
    expect(z.lohnKorr && z.lohnKorr.text).toBe("Deine Meldung: 07:00–15:30");
    const h = blatt(z);
    expect(h).toContain("von der Lohnbuchhaltung korrigiert");
    expect(h).toContain("Deine Meldung: 07:00–15:30");
  });

  it("aucune marque quand l'heure est celle de la Meldung, sans tampon, ou sans Meldung", () => {
    expect(lohnKorrektur(zelle({ ...STEMPEL }))).toBe(null);                          // tamponnée telle quelle
    expect(lohnKorrektur(zelle({ von: "08:00", bis: "14:00" }))).toBe(null);           // changée SANS tampon (Einsatzleitung)
    expect(lohnKorrektur({ von: "08:00", bis: "14:00", st: "ok", ...STEMPEL })).toBe(null);   // posée par le Lohn, pas de Meldung
    expect(lohnKorrektur(zelle({ von: "7:00", bis: "15:30", ...STEMPEL }))).toBe(null);   // « 7:00 » = « 07:00 »
    expect(blatt(zeileVon(zelle({ ...STEMPEL })))).not.toContain("korrigiert</b>");
  });

  it("une Meldung faite par le Sakra pour lui : « Gemeldet », pas « Deine Meldung »", () => {
    const k = lohnKorrektur(zelle({ von: "08:00", bis: "14:00", ...STEMPEL, meldung: { von: "07:00", bis: "15:30", wer: "Sakra Erfunden" } }), { name: PALETTE_ICH });
    expect(k.text).toBe("Gemeldet: 07:00–15:30");
  });

  it("MaPlan et Plan MQ2 lisent la case brute (`st`) par la même règle", () => {
    const l = maIstLage(KORRIGIERT_OFFEN, { name: PALETTE_ICH });
    expect(l).toMatchObject({ geprueft: true, offen: true, von: "08:00", bis: "14:00", korrektur: { label: "von der Lohnbuchhaltung korrigiert", text: "Deine Meldung: 07:00–15:30" } });
    expect(maIstLage(zelle({}), { name: PALETTE_ICH })).toMatchObject({ geprueft: false, korrektur: null });
  });

  it("MaPlan et Plan MQ2 : la marque est posée, et la saisie se ferme sur une case geprüft", () => {
    const MAPLAN = readFileSync(new URL("../../ma/MaPlan.jsx", import.meta.url), "utf8");
    const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
    for (const [n, src] of [["MaPlan", MAPLAN], ["Plan", PLAN]]) {
      expect(src, n).toContain('data-anker="ma-ist-lohn-korrigiert"');
      expect(src, n).toContain('data-anker="ma-ist-geprueft"');
      expect(src, n).toMatch(/maIstLage\(/);
    }
    expect(MAPLAN).toMatch(/lage&&lage\.geprueft\?<span[^>]*data-anker="ma-ist-geprueft"/);
    expect(MAPLAN).toContain("{istOpen[e.id]&&!(lage&&lage.geprueft)&&");
    expect(PLAN).toMatch(/istLage && istLage\.geprueft \? <span[^>]*data-anker="ma-ist-geprueft"/);
    expect(PLAN).toContain("{istAuf && !(istLage && istLage.geprueft) && (");
  });
});

describe("②③ affichage seul : les heures comptées ne bougent pas", () => {
  it("la ligne garde les minutes de l'arbitre de paie (spiegelFuer → istEinsatz), la somme aussi", () => {
    for (const c of [KORRIGIERT_OFFEN, { ...KORRIGIERT_OFFEN, st: "ok" }, zelle({}), zelle({ ...STEMPEL })]) {
      const k = karte(c);
      const z = zeile({ ...e, sp: spWieSchirm(k, e) }, HEUTE);
      expect(z.net).toBe(spiegelFuer(e, k).echt);
      expect(stundenSumme([z]).net).toBe(spiegelFuer(e, k).echt);
    }
    expect(spiegelFuer(e, karte(KORRIGIERT_OFFEN)).echt, "pas encore « ok » : la paie garde le plan").toBe(e.net);
  });
});
