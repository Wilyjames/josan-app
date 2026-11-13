// A3-app-T4-03 (audit métier, 13.11) — EN MODE « ZWILLING » DE LA SEMAINE (simulation), LA
// CORBEILLE D'UNE CASE ET « 🗑 » D'UNE LIGNE ÉCRIVENT POUR DE VRAI ET PRÉVIENNENT LE MA.
// Wochenplan › « Zwilling starten » (ou « Optimierbar › Übernehmen », qui charge la simulation) :
// le bandeau dit « Simulation — niemand wurde benachrichtigt, nichts wurde reserviert » et
// « Im Zwilling: keine Benachrichtigung… ». `setP` détourne bien la pose / le retrait de NOM
// vers la simulation (`if(sim&&!simAus.current)`), mais `delP` (× de la case, App.jsx ~9822) et
// `delPersonenZeile` (🗑 de la ligne, ~9448) n'en savent rien : la case est vidée dans la vraie
// semaine, « Aus Schicht entfernt » (kritisch) part au confirmé, et « Verwerfen » ne rend rien.
// Rouge sur ee18 ; vert quand ces deux gestes passent par la simulation (ou sont fermés pendant).
import { describe, it, expect } from "vitest";
import { quelle } from "../../_quelle.js";

function corps(src, kopf, ende) {
  const a = src.indexOf(kopf);
  expect(a, `introuvable : ${kopf}`).toBeGreaterThan(0);
  return src.slice(a, src.indexOf(ende, a + kopf.length));
}

describe("A3-app-T4-03 · simulation : ce qui vide une case ne doit pas écrire pour de vrai", () => {
  it("témoin : setP, lui, détourne vers la simulation", () => {
    const setP = corps(quelle(), "const setP=(bi,pi,d,f,v)=>{", "const e=zellenEntscheidung(");
    expect(setP).toContain("if(sim&&!simAus.current){");
  });

  it("delP (× de la case) connaît la simulation", () => {
    const src = quelle();
    const delP = corps(src, "const delP=(bi,pi,d)=>{", "// Material je Tag");
    const knopf = src.slice(src.indexOf('className="edp-del" onClick={()=>delP(bi,pi,d)}') - 80, src.indexOf('className="edp-del" onClick={()=>delP(bi,pi,d)}'));
    expect(/\bsim\b/.test(delP) || /\bsim\b/.test(knopf),
      "le × vide la vraie case et envoie « Aus Schicht entfernt » pendant que le bandeau dit « niemand wurde benachrichtigt »").toBe(true);
  });

  it("delPersonenZeile (🗑 de la ligne) connaît la simulation", () => {
    const z = corps(quelle(), "const delPersonenZeile=async(bi,pi)=>{", "const addP=(bi,d)=>{");
    expect(/\bsim\b/.test(z), "« Zeile löschen » efface la vraie ligne pendant la simulation").toBe(true);
  });
});
