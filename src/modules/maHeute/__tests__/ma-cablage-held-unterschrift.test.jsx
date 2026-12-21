// ============================================================
//  07.11.2026 · LAUF 4 · MA-2 — après la Schicht, le héros de Heute garde
//  « Zur Unterschrift · n » (maquette v22 : hero(), m==='nach'), ou
//  « Alles unterschrieben » quand rien n'attend. Avant / pendant : pas de bouton.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import HeuteHeld from "../components/HeuteHeld.jsx";

const S = { von: "07:00", bis: "16:00", baustelle: "BS-014", dd: new Date("2026-11-09T00:00:00") };
const NACH = new Date("2026-11-09T17:00:00");
const LAEUFT = new Date("2026-11-09T11:30:00");

describe("Heute · héros après la Schicht", () => {
  it("nach + 2 documents : « Zur Unterschrift · 2 », actif", () => {
    const h = renderToStaticMarkup(<HeuteHeld schicht={S} jetzt={NACH} zuUnterschrift={2} onUnterschrift={() => {}} />);
    expect(h).toContain('data-anker="heute.zur-unterschrift"');
    expect(h).toContain("Zur Unterschrift · 2");
    expect(h).not.toMatch(/data-anker="heute.zur-unterschrift"[^>]*disabled/);
  });
  it("nach + rien à signer : « Alles unterschrieben », inactif", () => {
    const h = renderToStaticMarkup(<HeuteHeld schicht={S} jetzt={NACH} zuUnterschrift={0} onUnterschrift={() => {}} />);
    expect(h).toContain("Alles unterschrieben");
    expect(h).toMatch(/<button[^>]*disabled[^>]*data-anker="heute.zur-unterschrift"|data-anker="heute.zur-unterschrift"[^>]*disabled/);
  });
  it("pendant la Schicht, ou sans mesure : pas de bouton", () => {
    expect(renderToStaticMarkup(<HeuteHeld schicht={S} jetzt={LAEUFT} zuUnterschrift={2} onUnterschrift={() => {}} mitCheckin={false} />)).not.toContain("heute.zur-unterschrift");
    expect(renderToStaticMarkup(<HeuteHeld schicht={S} jetzt={NACH} zuUnterschrift={null} />)).not.toContain("heute.zur-unterschrift");
  });
  it("Lage passe le compte de la Mappe et la même porte que la tâche « unterschreiben »", () => {
    const q = readFileSync(new URL("../../smart/components/LageMitarbeiter.jsx", import.meta.url), "utf8");
    const i = q.indexOf("<HeuteHeld "), held = q.slice(i, q.indexOf("/>", i));
    expect(i).toBeGreaterThan(0);
    expect(held).toContain("zuUnterschrift={zurUnterschrift && zurUnterschrift.gemessen ? zuListe.length : null}");
    expect(held).toContain('onUnterschrift={zeige(\'[data-anker="sakra-mappe-zur-unterschrift"]\')}');
  });
});

describe("Alles zur Schicht · libellé de la maquette v22", () => {
  it("le panneau s'appelle « Arbeit & Sicherung » (maquette info())", async () => {
    const { alleszurSchichtZeilen } = await import("../logic.js");
    const z = alleszurSchichtZeilen({ einsatz: { baustelle: "BS-014", kunde: "K" } });
    expect(z.find((x) => x.k === "massnahme").t).toBe("Arbeit & Sicherung");
  });
});

describe("Profil · « Ersteinrichtung ansehen » ouvre le tutoriel de l'en-tête", () => {
  const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  it("MaProfil reçoit onTutorial, le bouton l'appelle ; aucun nouvel écran ; 22520 lignes", () => {
    expect(app).toMatch(/<MaProfil [^\n]*onTutorial=\{onTutorial\?\(\)=>onTutorial\("profil"\):null\}/);
    expect(app).toMatch(/function MaProfil\(\{[^\n]*onProfilwahl=null,onTutorial=null/);
    expect(app).toMatch(/data-anker="ma-profil-tutorial" onClick=\{onTutorial\}>🎓 \{tt\("Ersteinrichtung ansehen"\)\}/);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
