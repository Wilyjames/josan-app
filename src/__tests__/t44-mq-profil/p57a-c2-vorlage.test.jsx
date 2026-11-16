// ============================================================
//  T44.9 · PORTAGE MQ_PROFIL — P57 A ⑥, MESURÉ À L'OUVERTURE DU FORMULAIRE.
//
//  Les clauses de k3-ma-dokumente jugent le TEXTE des fichiers cibles. Celle-ci
//  juge le RÉSULTAT : on ouvre vraiment le sonstiger Antrag et on regarde ce
//  qu'il y a dans le champ.
//
//  CE QUE ÇA ATTRAPE. `antragVorlageSetzen` existe depuis le 30.10 et n'avait
//  AUCUN appelant hors bancs au code 43 : le pré-remplissage n'a jamais marché
//  pour personne. Le chemin ne prouve rien tant qu'on ne l'ouvre pas.
//
//  AUS (défaut) : le formulaire part BLANC, même si le relais a été rempli.
//  C'est la moitié qui compte — la clé est livrée éteinte.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const karte = { wert: {} };
vi.mock("../../data/backendFlag.js", async () => {
  const echt = await vi.importActual("../../data/backendFlag.js");
  return { ...echt, schalterAn: (d) => karte.wert[d] === "an" };
});

const { AENDERUNG_VORLAGE, antragVorlageSetzen } = await import("../../ma/profilHilfen.js");
const { default: MaC2Antrag } = await import("../../modules/ma-einreichen/MaC2Antrag.jsx");

const oeffnen = (typ) => renderToStaticMarkup(<MaC2Antrag typ={typ} onClose={() => {}} onSubmit={() => {}} />);
const anliegen = (html) => { const m = html.match(/<textarea[^>]*id="wf-anl"[^>]*>([\s\S]*?)<\/textarea>/); return m ? m[1] : null; };

beforeEach(() => { karte.wert = {}; });
afterEach(() => { karte.wert = {}; });

describe("P57 A ⑥ · « Änderung melden » — le sonstiger Antrag s'ouvre rempli de son sujet", () => {
  it("ÉTEINT (défaut) : le relais est rempli, le formulaire part quand même BLANC", () => {
    antragVorlageSetzen(AENDERUNG_VORLAGE);
    const t = anliegen(oeffnen("sonstige"));
    expect(t).not.toBeNull();
    expect(t).toBe("");
  });

  it("ALLUMÉ : le champ porte le sujet, mot pour mot", () => {
    karte.wert = { "ma:profil_p57a": "an" };
    antragVorlageSetzen(AENDERUNG_VORLAGE);
    expect(anliegen(oeffnen("sonstige"))).toBe(AENDERUNG_VORLAGE);
  });

  it("ALLUMÉ, sans bouton pressé : rien à prendre, le formulaire reste blanc", () => {
    karte.wert = { "ma:profil_p57a": "an" };
    antragVorlageSetzen("", 0);   //  relais expiré
    expect(anliegen(oeffnen("sonstige"))).toBe("");
  });

  it("ALLUMÉ : le relais ne déborde pas sur les autres formulaires", () => {
    karte.wert = { "ma:profil_p57a": "an" };
    antragVorlageSetzen(AENDERUNG_VORLAGE);
    const h = oeffnen("gespraech");
    expect(h).not.toContain(AENDERUNG_VORLAGE);
  });

  it("le relais se lit DEUX fois sans se vider (StrictMode) puis expire", () => {
    karte.wert = { "ma:profil_p57a": "an" };
    antragVorlageSetzen(AENDERUNG_VORLAGE);
    expect(anliegen(oeffnen("sonstige"))).toBe(AENDERUNG_VORLAGE);
    expect(anliegen(oeffnen("sonstige"))).toBe(AENDERUNG_VORLAGE);
    antragVorlageSetzen(AENDERUNG_VORLAGE, Date.now() - 60000);
    expect(anliegen(oeffnen("sonstige"))).toBe("");
  });
});
