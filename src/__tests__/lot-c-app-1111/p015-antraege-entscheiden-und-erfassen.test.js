// Parcours 015 (Teamleiter, Anträge) et 095 — part App.jsx :
//  P015-F1 : « Genehmigen / Ablehnen / in Prüfung » offerts pour Mitarbeitergespräch et « sonstige » à un profil
//            qui n'écrit pas les Abwesenheiten ; refus serveur muet, erreur non rattrapée. Décision n° 6 : aucun
//            bouton de décision ne lui est offert, aucun droit changé. Et un refus de la porte se dit.
//  P015-F2 : « ☎ Abwesenheit erfassen » affiché sans le droit ; la saisie partait dans le vide.
//  P095-F2 : le message de refus au Mitarbeiter se perdait en cas de collision → clef dérivée, reposé une fois.
import { describe, it, expect } from "vitest";
import { APP, block, zeile, ausfuehren, jsxAusfuehren } from "./_app.js";
import { darfSchreiben } from "../../lib/roles.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import { nachrichtEinfuegen } from "../../modules/abwesenheit/wirkung.js";
import { berlinDatum } from "../../lib/dates.js";

const codeDarf = block("const darfEntscheiden=(t)=>(", 'rechtOderStandard("sonder.antrag_sonstige"');
const darfEntscheiden = (drole) => ausfuehren(`${codeDarf}\nreturn darfEntscheiden;`, { drole, darfSchreiben, rechtOderStandard, schreibRechteAktuell: () => null });

describe("LOT C · P015-F1 — le bouton de décision suit la porte des Abwesenheiten", () => {
  it("Teamleiter (sans `abwesenheit`) : ni Gespräch, ni sonstige, ni Urlaub, ni Krank", () => {
    expect(darfSchreiben("abwesenheit", "teamleiter", null)).toBe(false);
    const d = darfEntscheiden("teamleiter");
    for (const t of ["gespraech", "sonstige", "urlaub", "krank"]) expect(d(t), t).toBe(false);
  });
  it("Geschäftsführung : tout comme avant ; Tausch et Vorschuss ne dépendent pas de `abwesenheit`", () => {
    const g = darfEntscheiden("chefin");
    for (const t of ["gespraech", "sonstige", "urlaub", "krank"]) expect(g(t), t).toBe(true);
    const t = darfEntscheiden("teamleiter");
    expect(t("tausch")).toBe(rechtOderStandard("sonder.antrag_sonstige", "teamleiter", ["chefin", "teamleiter", "master"]));
    expect(t("vorschuss")).toBe(t("tausch"));
  });
  it("un refus de la porte se dit en allemand, il ne reste pas une erreur non rattrapée", async () => {
    const z = zeile("tor=await abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege});");
    const toasts = [];
    const r = await ausfuehren(`return (async()=>{${z}\nreturn "weiter";})();`, { id: "a1", status: "genehmigt", grund: "", setAntraege: () => {}, tt: (x) => x, fehlerKlartext, toast: (t, k) => toasts.push([t, k]),
      abwesenheitTor: { entscheiden: async () => { throw new Error("Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich „Abwesenheiten“ nicht schreiben"); } } });
    expect(r).toBe(undefined);
    expect(toasts).toHaveLength(1);
    expect(toasts[0][1]).toBe("err");
    expect(toasts[0][0]).toMatch(/Berechtigung/);
  });
});
describe("LOT C · P015-F2 — « ☎ Abwesenheit erfassen » n'existe que pour qui peut l'écrire", () => {
  it("la section est rendue seulement avec le droit `abwesenheit`", async () => {
    const ab = APP.findIndex((l) => l.includes('<Sec anker="verwaltung-abwesenheit-telefonisch"'));
    const bis = APP.findIndex((l, i) => i > ab && l.startsWith("    </Sec>"));
    expect(APP[ab].trim().startsWith('{darfSchreiben("abwesenheit",drole,schreibRechteAktuell())&&<Sec ')).toBe(true);
    expect(APP[bis]).toBe("    </Sec>}");
    const sec = (drole) => jsxAusfuehren(APP.slice(ab, bis + 1).join("\n").trim().slice(1, -1), { Sec: "Sec", drole, darfSchreiben, schreibRechteAktuell: () => null, tt: (x) => x });
    expect(await sec("teamleiter")).toBe(false);
    expect((await sec("verwaltung")).typ).toBe("Sec");
  });
  it("un refus de la porte à la saisie se dit", async () => {
    const z = zeile("let tor;try{tor=await abwesenheitTor.erfassen({neu,schreibe:setAntraege});}");
    const toasts = [];
    await ausfuehren(`return (async()=>{${z}})();`, { neu: {}, setAntraege: () => {}, tt: (x) => x, fehlerKlartext, toast: (t, k) => toasts.push([t, k]), abwesenheitTor: { erfassen: async () => { throw new Error("Keine Berechtigung"); } } });
    expect(toasts).toEqual([[fehlerKlartext("Keine Berechtigung"), "err"]]);
  });
});
describe("LOT C · P095-F2 — le message de refus survit à une collision", () => {
  const code = block("if(status===\"abgelehnt\"&&a){const m=maByName(data&&data.stammdaten,a.name);", "ts:new Date().toISOString(),rd:true,rm:false}");
  async function ablehnen({ erstesOk }) {
    let liste = [{ id: "alt-1", text: "déjà là" }]; let rufe = 0;
    const setMsgs = (f) => { rufe++; if (rufe === 1 && !erstesOk) { f(liste); return Promise.resolve(false); } liste = f(rufe === 1 ? liste : [...liste, { id: "fremd-2", text: "arrivé entre-temps" }]); return Promise.resolve(true); };
    ausfuehren(code, { status: "abgelehnt", a: { id: "a1", name: "Test Person", von: "2026-11-20", bis: "2026-11-24" }, data: { stammdaten: {} }, maByName: () => ({ id: "m1", sprache: "de" }),
      tor: { antraege: [{ id: "a1", entschieden: "2026-11-11T09:00:00.000Z" }] }, msgs: [], grund: "Besetzung", ttFor: (_l, x) => x, berlinDatum, nachrichtEinfuegen, setMsgs, uid: () => "zufall" });
    await new Promise((r) => setTimeout(r, 0)); await new Promise((r) => setTimeout(r, 0));
    return { liste, rufe };
  }
  it("écriture acceptée : un message, une écriture, clef dérivée de l'Antrag et de sa décision", async () => {
    const { liste, rufe } = await ablehnen({ erstesOk: true });
    expect(rufe).toBe(1);
    expect(liste.map((m) => m.id)).toEqual(["alt-1", "abw:a1:abgelehnt:2026-11-11T09:00:00.000Z"]);
    expect(liste[1].text).toBe("❌ Dein Antrag wurde abgelehnt · 20.11.2026 → 24.11.2026: Besetzung");
  });
  it("écriture refusée (collision) : le message est reposé une fois sur la liste fraîche, rien d'étranger n'est perdu", async () => {
    const { liste, rufe } = await ablehnen({ erstesOk: false });
    expect(rufe).toBe(2);
    expect(liste.map((m) => m.id)).toEqual(["alt-1", "fremd-2", "abw:a1:abgelehnt:2026-11-11T09:00:00.000Z"]);
  });
});
