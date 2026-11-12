// P082 Kasten — VERT au 12.11 (M2.fautes-app) : tous les champs du Kasten sont fermés au lecteur en prod (kasten-treffpunkt par un attribut étalé, HOTFIX-FLOTTE) ; relevé réécrit pour lire cet attribut (déclaré). Historique — ROUGE VOULU : dans un Kasten « Nur lesen » du Wochenplan (profil sans droit plan, ici Materialwirtschaft), Uhrzeit, A-Nr., Projekt-Nr., Share-ID, SAP-Nr., Treffpunkt, Ansprechpartner, Adresse et Rechnungs-Nr. restent ÉDITABLES : la saisie s'affiche puis se perd sans un mot — à verdir par la correction dans src/legacy/App.jsx (l.9997, 10000, 10235, 10247, 10282, 10285, 10288, 10717, 10720 : ajouter `readOnly={nurLesen}` sur la même ligne, comme kasten-hinweis l.9995).
// ============================================================
//  PARCOURS 082 · 11.11.2026 — Material / Lager · heures.
//
//  CE QUE LE PARCOURS A VU (app construite, monde de banc local, 1366×768,
//  compte Materialwirtschaft) : Disposition › Wochenplan › un Kasten. La tête
//  dit « 🔒 Nur Lesen » et « Nur lesen — für den Wochenplan fehlt das
//  Schreibrecht. » ; le titre et « Besondere Anforderungen » sont fermés,
//  « Kunde » est grisé. Mais dans le champ Uhrzeit, « 07:00-15:00 » →
//  « 06:00-18:00 » s'écrit, l'onglet quitté le champ garde la nouvelle
//  heure, AUCUNE requête ne part, AUCUN message : `setDay` (App.jsx:9299)
//  n'écrit pas (la garde serveur et la porte plan tiennent), la saisie est
//  perdue au prochain rendu. L'Uhrzeit est l'heure payée (« sonst zählt die
//  Schicht 0 Stunden (Lohn/Statistik) », App.jsx:10238) : un lecteur croit
//  avoir corrigé des heures. Même chose pour A-Nr. (« A-9999 » accepté).
//
//  LE BANC : ① l'arbre JSX réel d'App.jsx (analyseur Babel, pas un motif de
//  texte) — chaque GeduldigesFeld du Kasten (ankerName « kasten-* ») doit
//  porter readOnly/disabled lié à `nurLesen` ; ② témoin de comportement :
//  GeduldigesFeld transmet bien readOnly à l'<input> (la correction suffit).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { parse } from "@babel/parser";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import GeduldigesFeld from "../../components/GeduldigesFeld.jsx";

const QUELLE = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");

/** Tous les <GeduldigesFeld ankerName="kasten-…"> d'App.jsx, avec leur ligne et leurs attributs. */
function kastenFelder() {
  const ast = parse(QUELLE, { sourceType: "module", plugins: ["jsx"], errorRecovery: true });
  const out = [];
  const besuchen = (n) => {
    if (!n || typeof n.type !== "string") return;
    if (n.type === "JSXOpeningElement" && n.name && n.name.name === "GeduldigesFeld") {
      const attr = Object.fromEntries(n.attributes.filter((a) => a.type === "JSXAttribute")
        .map((a) => [a.name.name, a.value ? (a.value.type === "StringLiteral" ? a.value.value : QUELLE.slice(a.value.start, a.value.end)) : "true"]));
      // RÉÉCRITURE DÉCLARÉE (M2.fautes-app, 12.11) : un champ peut se fermer par un attribut ÉTALÉ — App.jsx:10717
      // (kasten-treffpunkt, HOTFIX-FLOTTE) porte `readOnly={!treffpunktDarf(drole)} {...(nurLesen?{readOnly:true}:{})}` :
      // le second readOnly, posé APRÈS, gagne pour le lecteur. Le relevé ne lisait que les JSXAttribute ; il lit aussi un
      // JSXSpreadAttribute de la forme EXACTE `nurLesen?{readOnly:true}` (ou disabled). Aucune assertion changée.
      const etale = n.attributes.filter((a) => a.type === "JSXSpreadAttribute").map((a) => QUELLE.slice(a.argument.start, a.argument.end))
        .find((t) => /^\(?\s*nurLesen\s*\?\s*\{\s*(readOnly|disabled)\s*:\s*true\s*\}/.test(t));
      if (etale) attr.readOnly = attr.readOnly ? `${attr.readOnly} || ${etale}` : etale;
      if (/^kasten-/.test(attr.ankerName || "")) out.push({ anker: attr.ankerName, zeile: n.loc.start.line, attr });
    }
    for (const k of Object.keys(n)) {
      if (k === "loc" || k === "start" || k === "end") continue;
      const v = n[k];
      if (Array.isArray(v)) v.forEach(besuchen); else if (v && typeof v === "object") besuchen(v);
    }
  };
  besuchen(ast.program);
  return out;
}
const FELDER = kastenFelder();
const gesperrt = (f) => ["readOnly", "disabled"].some((a) => f.attr[a] && /nurLesen/.test(f.attr[a]));

describe("Parcours 082 · le Kasten « Nur lesen » ne laisse rien taper", () => {
  it("le relevé trouve les champs du Kasten (dont Uhrzeit et le témoin kasten-hinweis)", () => {
    const namen = FELDER.map((f) => f.anker);
    for (const a of ["kasten-hinweis", "kasten-uhrzeit", "kasten-anr", "kasten-pnr", "kasten-shareid", "kasten-sap",
      "kasten-treffpunkt", "kasten-ansprechpartner", "kasten-adresse", "kasten-rechnr"]) expect(namen, a).toContain(a);
  });
  it("témoin : « Besondere Anforderungen » (kasten-hinweis) est fermé au lecteur", () => {
    expect(gesperrt(FELDER.find((f) => f.anker === "kasten-hinweis"))).toBe(true);
  });
  it("ROUGE : l'Uhrzeit (l'heure payée) est fermée au lecteur", () => {
    const f = FELDER.find((x) => x.anker === "kasten-uhrzeit");
    expect(gesperrt(f), `App.jsx:${f.zeile}`).toBe(true);
  });
  it("ROUGE : aucun champ du Kasten ne reste ouvert au lecteur", () => {
    const offen = FELDER.filter((f) => !gesperrt(f)).map((f) => `${f.anker} (App.jsx:${f.zeile})`);
    expect(offen).toEqual([]);
  });
  it("témoin de comportement : GeduldigesFeld pose readOnly sur l'<input>", () => {
    const html = renderToStaticMarkup(createElement(GeduldigesFeld, { value: "07:00-15:00", readOnly: true, ankerName: "kasten-uhrzeit", onCommit: () => {} }));
    expect(html).toMatch(/<input[^>]*readOnly=""/);
    expect(html).toContain('value="07:00-15:00"');
  });
});
