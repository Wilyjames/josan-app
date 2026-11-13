// ============================================================
//  BANC · HOTFIX 13.11 (temps 2) — L'ÉCRAN « ARBEITSZEITREGELUNG ».
//
//  ① le droit sonder.arbzg_regelung existe au catalogue client, standard
//    chefin + master, contrôlé par le serveur (SERVER_GEPRUEFT) ;
//  ② l'écran montre l'état et les deux boutons An / Aus ; le texte allemand ;
//  ③ un clic écrit par la RPC arbzg_regelung_setzen et affiche le nouvel état ;
//    un refus du serveur s'affiche, l'état ne change pas ;
//  ④ Stammdaten ne montre la section qu'à qui porte le droit.
//  ROUGE AVANT : ni le droit, ni le composant, ni la section n'existaient.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { standardRollen, SERVER_GEPRUEFT } from "../lib/rechteKatalog.js";
import { hatRecht } from "../lib/rechte.js";

const R = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const mod = await import("../modules/stammdaten/ArbzgRegelungSchalter.jsx").catch(() => null);

describe("hotfix 13.11 · écran Arbeitszeitregelung", () => {
  it("① le droit : chefin + master, contrôlé au serveur ; les autres non", () => {
    expect([...(standardRollen("sonder.arbzg_regelung") || [])].sort()).toEqual(["chefin", "master"]);
    expect(SERVER_GEPRUEFT).toContain("sonder.arbzg_regelung");
    expect(hatRecht("sonder.arbzg_regelung", "chefin")).toBe(true);
    expect(hatRecht("sonder.arbzg_regelung", "master")).toBe(true);
    for (const d of ["einsatzleiter", "teamleiter", "verwaltung", "lohn", "mitarbeiter"]) expect(hatRecht("sonder.arbzg_regelung", d)).toBe(false);
  });

  it("② l'état AUS et AN se lisent, avec les deux boutons et le texte allemand", () => {
    expect(mod).not.toBeNull();
    const aus = renderToStaticMarkup(createElement(mod.default, { anfang: false }));
    expect(aus).toMatch(/data-testid="arbzg-regelung-an"/);
    expect(aus).toMatch(/data-testid="arbzg-regelung-aus"/);
    expect(aus).toMatch(/Jetzt: Aus\./);
    expect(aus).toMatch(/keine ArbZG-Prüfung, keine ArbZG-Warnung, nichts wird gesperrt/);
    const an = renderToStaticMarkup(createElement(mod.default, { anfang: true }));
    expect(an).toMatch(/Jetzt: An\./);
    expect(mod.ARBZG_REGELUNG_TEXT.titel).toBe("Arbeitszeitregelung (ArbZG-Prüfung) — an / aus");
    expect(mod.regelungAusKarte({ "planung:arbzg_streng": "an" })).toBe(true);
    expect(mod.regelungAusKarte({ "planung:arbzg_streng": "aus" })).toBe(false);
    expect(mod.regelungAusKarte(null)).toBe(false);
  });

  it("③ la RPC : nom, paramètre, seule écriture du composant", () => {
    const src = R("src/modules/stammdaten/ArbzgRegelungSchalter.jsx");
    expect(mod.ARBZG_REGELUNG_RPC).toBe("arbzg_regelung_setzen");
    expect(src).toMatch(/supabase\.rpc\(ARBZG_REGELUNG_RPC, \{ p_an: !!an \}\)/);
    expect(src).not.toMatch(/from\("app_config"\)\s*\.\s*(update|upsert|insert)/);
    expect(src).not.toMatch(/setzeReadFrom/);
  });

  it("④ Stammdaten : la section n'existe que sous le droit sonder.arbzg_regelung (App.jsx, au-dessus des Stammdaten ; StammdatenSchirm inchangé)", () => {
    const app = R("src/legacy/App.jsx");
    expect(app).toMatch(/\{view==="stamm"&&arbzgRegelungRecht\("sonder\.arbzg_regelung",drole\)&&<Sec anker="stammdaten\.arbzg_regelung"[^>]*t=\{ARBZG_REGELUNG_TEXT\.titel\}[^>]*><ArbzgRegelungSchalter toast=\{props\.toast\}\/><\/Sec>\}\{view==="stamm"&&<Stammdaten /);
    expect(app).toMatch(/import \{ hatRecht as arbzgRegelungRecht \} from "\.\.\/lib\/rechte\.js";/);
    expect(R("src/modules/stammdaten/StammdatenSchirm.jsx")).not.toMatch(/arbzg_regelung/);
  });
  it("⑤ App.jsx · Dispo : la section n'utilise que des noms qui existent (Stammdaten plantait : `toast` nu, ReferenceError)", () => {
    const app = R("src/legacy/App.jsx");
    const a = app.indexOf("function Dispo(props){");
    const b = app.indexOf("\nfunction ", a + 10);
    const dispo = app.slice(a, b > a ? b : undefined);
    expect(a).toBeGreaterThan(0);
    //  Dispo ne déclare pas `toast` : il le lit dans props. Un `toast={toast}` y lance une ReferenceError au rendu,
    //  et la frontière d'erreur remplace TOUTE la page Stammdaten (vu par nav37b @39de7211fe, chefin et master).
    expect(/(?:const|let|var)\s*(?:\{[^}]*\btoast\b[^}]*\}|\btoast\b)\s*=/.test(dispo)).toBe(false);
    expect(dispo).not.toMatch(/toast=\{toast\}/);
    expect(dispo).toMatch(/<ArbzgRegelungSchalter toast=\{props\.toast\}\/>/);
  });
});
