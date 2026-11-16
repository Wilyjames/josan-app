// Parcours 015 (Teamleiter, Anträge) et 095 — part App.jsx :
//  P015-F1 : « Genehmigen / Ablehnen / in Prüfung » offerts pour Mitarbeitergespräch et « sonstige » à un profil
//            qui n'écrit pas les Abwesenheiten ; refus serveur muet, erreur non rattrapée. Décision n° 6 : aucun
//            bouton de décision ne lui est offert, aucun droit changé. Et un refus de la porte se dit.
//  P015-F2 : « ☎ Abwesenheit erfassen » affiché sans le droit ; la saisie partait dans le vide.
//  11.11 (prod c600df34a1) : « un refus de la porte se dit » (P015-F1) et P095-F2 → p015-f1-p095-f2-entscheiden.rouge.test.js (FAUTE à A).
import { describe, it, expect } from "vitest";
import { APP, block, zeile, ausfuehren, jsxAusfuehren } from "./_app.js";
import { darfSchreiben } from "../../lib/roles.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

// 15.11.2026 (gel 41, M4 18lt, au 42) : d9c0e7cda9 (T05) ouvre darfEntscheiden par istZeitMeldung(t) ? darfZeitMeldungEntscheiden : …
// (App.jsx:601 importe les deux) ; l ancre suit la ligne et le scope reçoit les deux noms. Les types jugés ici ne sont pas des ZeitMeldungen.
import { istZeitMeldung, darfZeitMeldungEntscheiden } from "../../modules/zeitMeldung/logic.js";
const codeDarf = block("const darfEntscheiden=(t)=>istZeitMeldung(t)?darfZeitMeldungEntscheiden(drole,t):(", 'rechtOderStandard("sonder.antrag_sonstige"');
const darfEntscheiden = (drole) => ausfuehren(`${codeDarf}\nreturn darfEntscheiden;`, { drole, darfSchreiben, rechtOderStandard, istZeitMeldung, darfZeitMeldungEntscheiden, schreibRechteAktuell: () => null });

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
