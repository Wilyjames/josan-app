// ============================================================
//  ZERO-PR 1111 · PR-gf-c-12 (suite) — L'ÉCRAN LIT L'INTERRUPTEUR SERVEUR
//  `app_config.read_from["stammdaten.adresse_nur_recht"]` (migration 20261111428800,
//  branche m2/zero-gf-c-12-recht-1111). Valeur ON : « ein » ; absent ou autre : AUS.
//   AUS : règle d'aujourd'hui — le droit baustellen.adresse_bearbeiten OU un Bereich
//         plan / verwaltung / stammdaten_import ouvre le champ.
//   EIN : le serveur n'ouvre plus que par le DROIT et jette l'adresse sans message
//         (PATCH 200). L'écran verrouille donc le champ (« 🔒 Nur lesen ») pour un
//         profil sans le droit : aucun geste perdu en silence.
//  ROUGE avant la correction (l'écran ignorait l'interrupteur), VERT après.
//  CAS INVENTÉS.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement, Children, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import BaustellenAdressenPanel from "../../modules/stammdaten/BaustellenAdressenPanel.jsx";
import { darfBaustellenAdresseBearbeiten, BAUSTELLEN_ADRESSE_RECHT, ADRESSE_NUR_RECHT_SCHALTER, adresseNurRechtAn } from "../../modules/stammdaten/baustellenAdressen.js";
import { darfSchreiben, setSchreibRechteAktuell } from "../../lib/roles.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { mitBaustellenAdresse } from "../../lib/baustellen-adresse.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

afterEach(() => { setRechteZeilen(null); setSchreibRechteAktuell(null); _readFromFuerBank(null); });
const nurAdmin = () => setRechteZeilen([{ rolle: "administrator", permission: BAUSTELLEN_ADRESSE_RECHT }]);
const mitRecht = (rolle) => setRechteZeilen([{ rolle: "administrator", permission: BAUSTELLEN_ADRESSE_RECHT }, { rolle, permission: BAUSTELLEN_ADRESSE_RECHT }]);
const ein = () => _readFromFuerBank({ "stammdaten.adresse_nur_recht": "ein" });

// Le panneau lu sans DOM : l'arbre rendu, ses champs, et un départ de curseur simulé sur une ligne.
const SD = mitBaustellenAdresse({}, "Gleis Nord", { strasse: "Altweg 1", plz: "67346", ort: "Speyer" });
function panel(drole) {
  const geschrieben = [];
  let baum = null;
  const H = () => { baum = BaustellenAdressenPanel({ weeks: [], stammdaten: SD, mutiereStammdaten: async (f) => { geschrieben.push(f); }, drole }); return null; };
  renderToStaticMarkup(createElement(H));
  const html = renderToStaticMarkup(createElement(BaustellenAdressenPanel, { weeks: [], stammdaten: SD, mutiereStammdaten: async () => {}, drole }));
  const sammle = (n, aus = []) => { if (Array.isArray(n)) n.forEach((x) => sammle(x, aus)); else if (isValidElement(n)) { aus.push(n); Children.forEach(n.props.children, (c) => sammle(c, aus)); } return aus; };
  const felder = sammle(baum).filter((e) => e.type === "input");
  const tippen = () => {   // l'utilisateur change la rue puis quitte la ligne
    const werte = { strasse: "Neuweg 7", plz: "67346", ort: "Speyer", land: "Deutschland" };
    const tr = { contains: () => false, querySelector: (sel) => ({ value: werte[/data-feld="(\w+)"/.exec(sel)[1]] }) };
    felder[0].props.onBlur({ target: { closest: () => tr }, relatedTarget: null });
  };
  return { html, felder, tippen, geschrieben };
}

describe("PR-gf-c-12 · l'écran Baustellen-Adressen lit stammdaten.adresse_nur_recht", () => {
  it("la clé et la valeur ON sont celles de la migration 428800", () => {
    expect(ADRESSE_NUR_RECHT_SCHALTER).toBe("stammdaten.adresse_nur_recht");
    expect(adresseNurRechtAn()).toBe(false);                  // absent = AUS
    _readFromFuerBank({ "stammdaten.adresse_nur_recht": "an" });
    expect(adresseNurRechtAn()).toBe(false);                  // « an » n'est pas la valeur du serveur
    ein();
    expect(adresseNurRechtAn()).toBe(true);
  });

  it("AUS : règle inchangée — Bereich plan sans le droit écrit, sans Bereich ni droit : nur lesen", () => {
    nurAdmin();
    expect(darfSchreiben("plan", "chefin", null)).toBe(true);
    expect(darfBaustellenAdresseBearbeiten("chefin")).toBe(true);
    expect(darfBaustellenAdresseBearbeiten("unterkunft")).toBe(false);
    const p = panel("chefin");
    expect(p.html).not.toContain("Nur lesen");
    expect(p.felder.every((f) => !f.props.disabled)).toBe(true);
    p.tippen();
    expect(p.geschrieben).toHaveLength(1);
  });

  it("EIN : Bereich plan SANS le droit — champ verrouillé, « 🔒 Nur lesen », rien n'est envoyé", () => {
    nurAdmin(); ein();
    expect(darfSchreiben("plan", "chefin", null)).toBe(true);
    expect(darfBaustellenAdresseBearbeiten("chefin")).toBe(false);
    const p = panel("chefin");
    expect(p.html).toContain("🔒");
    expect(p.html).toContain("Nur lesen");
    expect(p.felder.length).toBeGreaterThan(0);
    expect(p.felder.every((f) => f.props.disabled === true)).toBe(true);
    p.tippen();
    expect(p.geschrieben).toHaveLength(0);
  });

  it("EIN : un profil AVEC le droit écrit", () => {
    mitRecht("geschaeftsfuehrung"); ein();   // rolle serveur → drole « chefin »
    expect(darfBaustellenAdresseBearbeiten("chefin")).toBe(true);
    const p = panel("chefin");
    expect(p.html).not.toContain("Nur lesen");
    expect(p.felder.every((f) => !f.props.disabled)).toBe(true);
    p.tippen();
    expect(p.geschrieben).toHaveLength(1);
  });

  it("EIN : un profil avec le droit mais sans Bereich de « stamm » écrit aussi", () => {
    mitRecht("unterkunft"); ein();
    expect(darfBaustellenAdresseBearbeiten("unterkunft")).toBe(true);
  });

  it("profil vide : jamais, AUS comme EIN", () => {
    expect(darfBaustellenAdresseBearbeiten("")).toBe(false);
    ein();
    expect(darfBaustellenAdresseBearbeiten("")).toBe(false);
  });
});
