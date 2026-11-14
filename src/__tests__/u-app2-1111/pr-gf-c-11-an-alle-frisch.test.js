// ============================================================
// Repris tel quel du banc de M2.p-gf-c (m2/p-gf-c-1111@68eb4a95c) par A.u-app2 ; vert avec App.jsx:13698, 13701, 13714.
//  PR-gf-c-11 (M2.p-gf-c, 11.11.2026) — ROUGE VOULU. PERTE DE DONNÉES, PRIORITÉ HAUTE.
//  Kommunikation › Mitteilungen › « 📢 An ALLE » (et « Senden »).
//  ① La Geschäftsführung clique « An ALLE » et tape SENDEN (plusieurs secondes).
//     Pendant ce temps un Mitarbeiter écrit (Krankmeldung, Absage) ; le temps
//     réel pose son message dans l'état. Au retour de la boîte, l'écran écrit
//     `[...msgs, ...neue]` avec le `msgs` du rendu d'AVANT la boîte :
//     `frischerWert` reçoit un TABLEAU (pas une fonction) et le pose tel quel ;
//     la version fraîche a déjà été lue, donc le contrôle de version ne refuse
//     pas → le message du Mitarbeiter est effacé de `state:msgs`, en silence.
//     C'est le défaut L01 décrit en tête de src/lib/bugs947/frischerWert.js,
//     non appliqué ici.
//  ② La cloche part et le champ se vide SANS attendre le verdict de l'écriture
//     (`setMsgs` rend pourtant la promesse, App.jsx:1965) : en collision, le
//     Mitarbeiter reçoit une cloche pour un message qui n'existe pas et l'écran
//     dit « Broadcast an N Mitarbeiter gesendet ». `planAnAlleSenden`
//     (einsatzsteuerung/planSenden.js) fait le bon geste.
//
//  Cause : src/legacy/App.jsx:13701-13703 (`send`) et :13714-13718 (`broadcast`).
//  À verdir : `const ok = await setMsgs((p) => [...(p || []), ...neue]); if (ok === false) return;`
//  AVANT `laeute(...)`, `setTxt("")` et le toast (même chose dans `send`).
// ============================================================
import { describe, it, expect } from "vitest";
import { frischerWert } from "../../lib/bugs947/frischerWert.js";
import { appMitMsgsView } from "../t36/appMitMsgsView.js";

const APP = appMitMsgsView();   // T36 W3 : MsgsView vit dans modules/mitteilungen ; App.jsx lu avec MsgsView remis à sa place (réécriture déclarée)
const corps = (nom) => { const a = APP.indexOf(`const ${nom}=`); return APP.slice(a, APP.indexOf("};", a) + 2); };

describe("PR-gf-c-11 · « An ALLE » n'efface pas un message arrivé pendant la question", () => {
  it("témoin du mécanisme : un tableau du rendu efface le message frais, la forme fonction le garde", () => {
    const a = { id: "a" }, vomMa = { id: "krank" }, x = { id: "x" };
    const box1 = { current: { msgs: [a, vomMa] } };
    expect(frischerWert(box1, "msgs", [...[a], x])).not.toContainEqual(vomMa);        // ce que l'écran fait aujourd'hui
    const box2 = { current: { msgs: [a, vomMa] } };
    expect(frischerWert(box2, "msgs", (p) => [...p, x])).toContainEqual(vomMa);        // ce qu'il doit faire
  });
  it("« send » et « broadcast » écrivent sur la valeur fraîche", () => {
    expect(corps("send")).not.toMatch(/setMsgs\(\[\.\.\.msgs/);
    const debut = APP.indexOf("const broadcast=async");
    expect(APP.slice(debut, debut + 1600)).not.toMatch(/setMsgs\(\[\.\.\.msgs/);
  });
  it("la cloche et le toast attendent le verdict de l'écriture", () => {
    const debut = APP.indexOf("const broadcast=async");
    expect(APP.slice(debut, debut + 1600)).toMatch(/await setMsgs\(/);
  });
});
