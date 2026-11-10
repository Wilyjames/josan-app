// ROUGE VOULU : la boîte « Antrag genehmigen? » s'ouvre avec l'icône CORBEILLE 🗑 et un bouton ROUGE « Ja, genehmigen » — la mise en forme d'un effacement pour un accord — à verdir par la correction dans src/legacy/App.jsx (l. 13595 bouton « Genehmigen », l. 13614 « → genehmigen » : passer `gefahr:false`)
// ============================================================
//  PARCOURS 095 · Administrator (master) · /antr.
//
//  JOUÉ À L'ÉCRAN (1366×768) : « Genehmigen » sur un Urlaub → boîte
//  « Antrag genehmigen? » avec la pastille rouge 🗑 et le bouton rouge. Même
//  chose sur « → genehmigen » (depuis Abgelehnt) et sur « Krankmeldung
//  bestätigen? ». `FrageHost` rend `gefahr={aktuelle.gefahr !== false}` et
//  `Bestaetigen` peint alors 🗑 + rouge : une question SANS `gefahr:false`
//  est un effacement. Le geste le plus fréquent de l'écran ressemble au plus
//  dangereux — on apprend à cliquer le rouge sans lire.
//
//  Ce banc EXÉCUTE les deux gestes tels qu'ils sont livrés et lit la question posée.
// ============================================================
import { describe, it, expect } from "vitest";
import { ausschnitt, auswerten } from "./_quelle.js";

const a = { id: "u-1", typ: "urlaub", name: "Erfunden, Eins", status: "eingereicht", von: "2026-11-20", bis: "2026-11-20" };

function spielen(code, extra = {}) {
  const fragen = []; const status = [];
  const handler = auswerten(code, {
    tt: (s) => s, a, M: { label: "Urlaub / Abwesenheit" }, label: "Eingereicht", st: a.status,
    urlaubVorschau: () => null, vorschauZeile: () => "", genehmigungDetails: () => "Die beantragten Tage werden vom Urlaubskonto abgezogen.",
    frage: async (o) => { fragen.push(o); return false; },   // « Abbrechen » : on lit seulement la question
    setStatus: (...x) => status.push(x), ...extra,
  });
  return { handler, fragen, status };
}

describe("parcours 095 · F5 — un accord n'a pas la forme d'un effacement", () => {
  it("bouton principal « Genehmigen » (Urlaub)", async () => {
    const code = ausschnitt('async()=>{const v=urlaubVorschau(a);if(v&&v.insMinus', 'setStatus(a.id,"genehmigt");}');
    const s = spielen(code);
    await s.handler();
    expect(s.fragen).toHaveLength(1);
    expect(s.fragen[0].titel).toBe("Antrag genehmigen?");
    expect(s.fragen[0].gefahr).toBe(false);   // ROUGE : undefined → FrageHost peint 🗑 + rouge
  });
  it("lien « → genehmigen »", async () => {
    const debut = APP_DEBUT;
    const code = ausschnitt(debut, 'setStatus(a.id,"genehmigt");}');
    const s = spielen(code);
    await s.handler();
    expect(s.fragen[0].titel).toBe("Antrag genehmigen?");
    expect(s.fragen[0].gefahr).toBe(false);   // ROUGE : gefahr:true
  });
});
const APP_DEBUT = 'async()=>{\n                    if(!await frage({titel:tt("Antrag genehmigen?")';
