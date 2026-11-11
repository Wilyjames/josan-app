// ROUGE VOULU (P025-F7) — Anträge, deux appareils sur la même Krankmeldung « offen » : A « Bestätigen »,
// puis B (liste pas rechargée) « Ablehnen » + motif. B écrasait la décision de A sans le dire.
// Attendu : la ligne de décision compare ce que le décideur VOYAIT (`a.status`, le rendu) à l'état frais
// de la porte (`abwesenheitTor.liste()`) ; une décision prise ailleurs entre-temps n'est pas écrasée :
// refus dit, rien n'est écrit. Qui a VU l'accord peut toujours le retirer.
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { abwesenheitUnentschieden } from "../../modules/abwesenheit/logic.js";

const Z = zeile("tor=await abwesenheitTor.entscheiden({id,status,grund,schreibe:setAntraege});");
const CODE = Z.slice(0, Z.indexOf("return;}", Z.indexOf("catch(e)")) + "return;}".length);
/** Joue la vraie ligne : `gesehen` = le statut au rendu de B, `frisch` = le statut au serveur. */
async function entscheide({ gesehen, frisch, status, listeWirft = false }) {
  const rufe = [], toasts = [];
  const abwesenheitTor = {
    liste: async () => { if (listeWirft) throw new Error("kein Netz"); return frisch == null ? [] : [{ id: "a1", status: frisch }, { id: "a2", status: "eingereicht" }]; },
    entscheiden: async (o) => { rufe.push(o); return { ok: true, antraege: [] }; },
  };
  const setAntraege = () => true;
  const weiter = await ausfuehren(`return (async()=>{${CODE}\nreturn tor;})();`, { abwesenheitTor, abwesenheitUnentschieden, id: "a1", status, grund: "Grund",
    a: { id: "a1", typ: "krank", name: "MA 1", status: gesehen }, setAntraege, toast: (...x) => toasts.push(x), tt: (x) => x, fehlerKlartext: (e) => e.message });
  return { rufe, toasts, weiter };
}

describe("LOT C · P025-F7 — une décision prise sur un autre appareil ne s'écrase pas en silence", () => {
  it("B voyait « eingereicht », A a confirmé entre-temps : le refus de B n'est pas écrit, et c'est dit", async () => {
    const r = await entscheide({ gesehen: "eingereicht", frisch: "genehmigt", status: "abgelehnt" });
    expect(r.rufe).toEqual([]);
    expect(r.weiter).toBeUndefined();
    expect(r.toasts).toHaveLength(1);
    expect(r.toasts[0][0]).toMatch(/inzwischen auf einem anderen Gerät entschieden/);
    expect(r.toasts[0][0]).toMatch(/nichts wurde geändert/);
    expect(r.toasts[0][1]).toBe("err");
    expect((await entscheide({ gesehen: "eingereicht", frisch: "abgelehnt", status: "genehmigt" })).rufe).toEqual([]);
    expect((await entscheide({ gesehen: "in_pruefung", frisch: "storniert", status: "genehmigt" })).rufe).toEqual([]);
  });
  it("témoins : ce qui passait continue de passer, avec le même appel à la porte", async () => {
    const gleich = await entscheide({ gesehen: "eingereicht", frisch: "eingereicht", status: "abgelehnt" });
    expect(gleich.rufe).toHaveLength(1);
    expect(gleich.rufe[0]).toMatchObject({ id: "a1", status: "abgelehnt", grund: "Grund" });
    expect(gleich.toasts).toEqual([]);
    expect((await entscheide({ gesehen: "genehmigt", frisch: "genehmigt", status: "abgelehnt" })).rufe).toHaveLength(1);    // qui a VU l'accord peut le retirer
    expect((await entscheide({ gesehen: "eingereicht", frisch: "in_pruefung", status: "genehmigt" })).rufe).toHaveLength(1);   // « in Prüfung » n'est pas une décision
    expect((await entscheide({ gesehen: "eingereicht", frisch: "genehmigt", status: "genehmigt" })).rufe).toHaveLength(1);     // même décision : la porte répond « unverändert »
    expect((await entscheide({ gesehen: "eingereicht", frisch: null, status: "genehmigt" })).rufe).toHaveLength(1);            // demande disparue : la porte dit « fehlt »
    expect((await entscheide({ gesehen: "eingereicht", frisch: "genehmigt", status: "abgelehnt", listeWirft: true })).rufe).toHaveLength(1);   // lecture impossible : la porte parle
  });
});
