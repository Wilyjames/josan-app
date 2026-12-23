// C2-EINSTELLEN K3 (23.12.2026, rollen:vertretung_menue_1223). Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { ansichtenVon, KEIN_PROFIL } from "../../../lib/roles.js";
import { profilEinstieg } from "../../../lib/profil-laden.js";
import { vertretungGueltig, mitVertretung, vertretungMenueAn, berlinTag } from "../vertretungHeute.js";
import VertretungStreifen from "../VertretungStreifen.jsx";

afterEach(() => schalterLeserSetzen(null));
const T = "2026-12-28";
describe("K3 · le remplaçant voit les écrans", () => {
  it("deux clés : l'écran ET les droits du serveur", () => {
    const an = (k) => { schalterLeserSetzen(() => k); return vertretungMenueAn(); };
    expect(an({ "rollen:vertretung_menue_1223": "an" })).toBe(false);
    expect(an({ "fix:vertretung_recht_1217": "an" })).toBe(false);
    expect(an({ "rollen:vertretung_menue_1223": "an", "fix:vertretung_recht_1217": "an" })).toBe(true);
  });
  it("valable aujourd'hui seulement ; jamais lohn ni master, ni inconnu, ni un profil déjà à soi", () => {
    expect(vertretungGueltig([{ profil: "unterkunft", bis: T }, { profil: "unterkunft", bis: T }, { profil: "lohn", bis: T }, { profil: "master", bis: T }, { profil: "nix", bis: T }, { profil: "lnb", bis: T }, { profil: "material", bis: "2026-12-27" }, null], ["lnb"], T))
      .toEqual([{ profil: "unterkunft", bis: T }]);
    expect(vertretungGueltig(null, [], T)).toEqual([]);
  });
  it("à minuit de Berlin le jour change", () => {
    expect(berlinTag(new Date("2026-12-28T22:59:00Z"))).toBe(T); expect(berlinTag(new Date("2026-12-28T23:01:00Z"))).toBe("2026-12-29");
  });
  it("le profil remplacé s'ajoute à la liste ; rien à ajouter : le même tableau ; un compte sans profil n'en gagne pas", () => {
    const l = ["lnb"], v = [{ profil: "unterkunft", bis: T }];
    expect(mitVertretung(l, v)).toEqual(["lnb", "unterkunft"]); expect(mitVertretung(l, [])).toBe(l);
    const k = [KEIN_PROFIL]; expect(mitVertretung(k, v)).toBe(k);
    expect(ansichtenVon("unterkunft")).toContain("unterkunft");
  });
  it("l'entrée dans l'app se décide sur les profils du compte, pas sur le remplacement", () => {
    expect(fs.readFileSync("src/legacy/App.jsx", "utf8")).toContain("profilEinstieg({droleList:droleListEigen,akte");
    expect(profilEinstieg({ droleList: ["lnb"], gemerkt: "unterkunft", kontoDrole: "lnb" })).toEqual({ ziel: "dispo", drole: "lnb" });
  });
  it("la phrase, l'ouverture et le retour", () => {
    const m = (drole) => renderToStaticMarkup(createElement(VertretungStreifen, { vertretung: [{ profil: "unterkunft", bis: T }], drole, eigenes: "lnb", onWechsel: () => {} }));
    expect(m("lnb")).toContain("Heute in Vertretung für <b>Unterkunft</b>"); expect(m("lnb")).toContain("Öffnen: Unterkunft");
    expect(m("unterkunft")).toContain("bis 28.12.2026"); expect(m("unterkunft")).toContain("Zurück zu LN-Management");
    expect(renderToStaticMarkup(createElement(VertretungStreifen, { vertretung: [], drole: "lnb", onWechsel: () => {} }))).toBe("");
  });
});
