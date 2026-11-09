// B.finitions-ma 09.11.2026 (ajout de A, 2bnq/6i9o) · les Lesebestätigungen du Team-Chat comme Nachweis reviennent dans le Profil MA.
// Avant la palette : <MaGruppenNachweise> sous « MEINE UNTERWEISUNGEN & SCHULUNGEN » (legacy/App.jsx:21789 de 407c22c317), jamais sous viewAs.
// ProfilMaquette ne les montrait plus. Ici : ① le composant au dessin palette (lignes .mx-mat, pastille « bestätigt »), phrase si vide,
// « nicht abrufbar » si le serveur refuse ; ② ProfilMaquette le pose DANS la carte pf-schul, et jamais sous viewAs ; ③ la même source
// (gruppenServer.nachweise) que l'ancien bloc.
// MUTANT : MUTANT_TN=1 lit ProfilMaquette sans la ligne posée → ROUGE attendu.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import process from "node:process";
import ProfilTeamNachweise from "../ProfilTeamNachweise.jsx";

const ZEILE = { nachricht_id: "n0", gruppe: "Sicherheitsunterweisung Halle 3", text: "Schranke nur mit zweitem Posten öffnen.", gesendet: "2026-11-06T10:00:00Z", bestaetigt: "2026-11-06T15:00:00Z" };
const roh = readFileSync(new URL("../ProfilMaquette.jsx", import.meta.url), "utf8");
const QUELLE = process.env.MUTANT_TN === "1" ? roh.replace(/\{!viewAs && <ProfilTeamNachweise \/>\}/, "") : roh;
const TN = readFileSync(new URL("../ProfilTeamNachweise.jsx", import.meta.url), "utf8");

describe("Profil · Lesebestätigungen du Team-Chat", () => {
  it("① une Lesebestätigung : ligne palette .mx-mat, texte, groupe, date Berlin, pastille verte « bestätigt »", () => {
    const h = renderToStaticMarkup(<ProfilTeamNachweise anfang={[ZEILE]} />);
    expect(h).toContain('data-anker="profil.gruppen-nachweise"');
    expect(h).toContain("Im Team-Chat bestätigt");
    expect(h).toMatch(/<div class="mx-mat mx-prof-u mx-prof-tn-z"><span class="mx-tx"><b>Schranke nur mit zweitem Posten öffnen\.<\/b>/);
    expect(h).toContain("Sicherheitsunterweisung Halle 3 · bestätigt am 06.11.2026, 16:00");
    expect(h).toContain('<span class="mx-mst g">✓ bestätigt</span>');
    expect(h).not.toMatch(/<button|disabled/);
  });
  it("① monde vide : une phrase, pas un bloc muet ; serveur illisible : on le dit", () => {
    expect(renderToStaticMarkup(<ProfilTeamNachweise anfang={[]} />)).toContain('data-tn-stand="keine"');
    expect(renderToStaticMarkup(<ProfilTeamNachweise anfang={null} />)).toContain('data-tn-stand="unlesbar"');
  });
  it("② ProfilMaquette le pose dans la carte « MEINE UNTERWEISUNGEN & SCHULUNGEN », jamais sous viewAs", () => {
    const schul = (/id="pf-schul"[\s\S]*?<\/section>\);/.exec(QUELLE) || [""])[0];
    expect(schul).toContain("{!viewAs && <ProfilTeamNachweise />}");
    expect(QUELLE.split("<ProfilTeamNachweise").length - 1).toBe(1);
  });
  it("③ même source que l'ancien MaGruppenNachweise : gruppenServer.nachweise", () => {
    expect(TN).toMatch(/import \{ gruppenServer \} from "\.\.\/chat\/gruppen\.js"/);
    expect(TN).toContain("server.nachweise()");
  });
});
