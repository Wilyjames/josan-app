// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : la boîte « Bitte Wert prüfen » (999 l/100 km, 38 050 € …) s'ouvre avec l'icône 🗑 rouge d'une suppression — à verdir par la correction dans src/modules/fuhrpark/components/FuhrparkBereich.jsx:107
//
//  Parcours 039 (Disposition · profil Fuhrpark, téléphone 390×844) : Fuhrpark ›
//  Einstellungen — Verbrauch › « Bus l/100 km » = 999 › « Verbrauch speichern ».
//  Obtenu : boîte « 🗑 Bitte Wert prüfen — 999 l/100 km ist ungewöhnlich hoch … »,
//  pastille ROUGE à la poubelle : on croit qu'on va effacer quelque chose. Rien
//  n'est effacé ; c'est une question de plausibilité (AUD-D10-302).
//  Cause : `plausibelBestaetigt` appelle `frage({...})` sans `gefahr: false` ; la
//  boîte de la maison (Bestaetigen.jsx:80-81) prend alors 🗑 sur fond rouge.
//  Attendu : la pastille « ? » de la maison (gefahr: false), comme les 13 autres
//  questions non destructrices de l'app.
//  Banc de COMPORTEMENT : la fonction est exécutée telle qu'écrite dans la source
//  (même procédé que k4-plus-formulare.test.js), la question qu'elle pose est
//  rendue par la vraie boîte (FrageHost : `gefahr={aktuelle.gefahr !== false}`).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import Bestaetigen from "../../components/Bestaetigen.jsx";

const src = readFileSync(new URL("../../modules/fuhrpark/components/FuhrparkBereich.jsx", import.meta.url), "utf8");

function plausibelBestaetigtAusQuelle(frage) {
  const i = src.indexOf("const plausibelBestaetigt = async");
  expect(i, "plausibelBestaetigt introuvable").toBeGreaterThan(0);
  const j = src.indexOf(";", src.indexOf("abbrechenLabel", i));
  const koerper = src.slice(i, src.indexOf("})", j - 3) + 2) + ";";
  return new Function("frage", "tt", `${koerper}\nreturn plausibelBestaetigt;`)(frage, (x) => x);
}

describe("parcours 039 · « Bitte Wert prüfen » n'est pas une suppression", () => {
  it("la question de plausibilité s'affiche sans la poubelle rouge", async () => {
    const gestellt = [];
    const frage = async (o) => { gestellt.push(o); return false; };
    const plausibelBestaetigt = plausibelBestaetigtAusQuelle(frage);
    await plausibelBestaetigt("999 l/100 km ist ungewöhnlich hoch (mehr als 30). Wirklich so speichern?");
    expect(gestellt).toHaveLength(1);
    const o = gestellt[0];
    expect(o.titel).toBe("Bitte Wert prüfen");
    // FrageHost.jsx : gefahr={aktuelle.gefahr !== false}
    const html = renderToStaticMarkup(<Bestaetigen titel={o.titel} text={o.text} okLabel={o.okLabel}
      abbrechenLabel={o.abbrechenLabel} gefahr={o.gefahr !== false} onOk={() => {}} onAbbrechen={() => {}} />);
    expect(html).toContain("Bitte Wert prüfen");
    expect(html, "pastille poubelle d'une suppression sur une simple vérification").not.toContain("🗑");
  });
  it("témoin : aucune question quand la valeur est plausible", async () => {
    const gestellt = [];
    const plausibelBestaetigt = plausibelBestaetigtAusQuelle(async (o) => { gestellt.push(o); return true; });
    expect(await plausibelBestaetigt(null)).toBe(true);
    expect(gestellt).toHaveLength(0);
  });
});
