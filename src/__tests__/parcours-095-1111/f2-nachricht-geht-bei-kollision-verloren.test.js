// Repris par la revue abwesenheit (ex-.rouge), vert. Défaut d'origine : quand l'écriture de state:msgs est refusée (« Ein anderes Gerät war schneller »), le message de décision au Mitarbeiter est PERDU — personne ne le repose — à verdir par la correction dans src/modules/abwesenheit/wirkung.js (abwesenheitWirkung, l. 238-241) et, pour le refus, dans src/legacy/App.jsx (message n°214, l. 13454-13458)
// ============================================================
//  PARCOURS 095 · Administrator (master) · Anträge & Abwesenheit.
//
//  JOUÉ À L'ÉCRAN (monde de banc local) : deux onglets ouverts sur /antr. Un
//  Antrag est décidé dans le premier onglet ; dans le second (sa copie de
//  state:msgs a un temps de retard), un autre Antrag est REFUSÉ avec motif.
//  Mesuré : l'Antrag passe bien à « abgelehnt » (porte fraîche), le compte
//  est rendu (« Tage zurückgebucht: 1 »)… puis le toast « „Nachrichten“: Ein
//  anderes Gerät war schneller — deine Änderung wurde NICHT gespeichert ».
//  En base : state:msgs n'a JAMAIS reçu le « ❌ abgelehnt » (PATCH → []), ni
//  state:notifv2. Le Mitarbeiter garde dans ses messages un « ✅ … erfasst »
//  sur une demande refusée ; et la personne au bureau lit « NICHT
//  gespeichert » sur une décision qui, elle, est enregistrée.
//
//  CAUSE. `abwesenheitWirkung` pose le message par `setMsgs(...)` sans en
//  lire le verdict (App.jsx:1965 rend pourtant celui de `spiegelSchreiben`).
//  Le message a une clef DÉRIVÉE (`abw:<id>:<statut>`) et `nachrichtEinfuegen`
//  est idempotent : le reposer sur la liste fraîche ne peut rien doubler.
//
//  LE REFUS a son propre message (n°214, App.jsx:13454-13458, `setMsgs` nu,
//  `nachricht:false` côté wirkung) : même défaut, même remède — c'est lui
//  qui a été perdu dans la mesure à l'écran. Ce banc tient la porte commune
//  (`abwesenheitWirkung`, accord d'un Urlaub) avec un écrivain qui refuse UNE fois.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { abwesenheitWirkung, nachrichtEinfuegen } from "../../modules/abwesenheit/wirkung.js";

const MA = { id: "MA-P095", name: "Erfunden, Paula", sprache: "de" };
const data = { stammdaten: { mitarbeiter: [MA], zuschlaege: { feiertage: [] } }, weeks: [] };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
});

/** Le magasin state:msgs : un autre poste vient d'y écrire ; la première
 *  écriture de CE poste est refusée (collision), les suivantes passent. */
function postfachMitKollision() {
  let magasin = [{ id: "fremd-1", text: "vom anderen Gerät" }];
  let versuche = 0;
  const set = (f) => {
    versuche += 1;
    if (versuche === 1) return Promise.resolve(false);   // refus : rien n'est écrit
    magasin = typeof f === "function" ? f(magasin) : f;
    return Promise.resolve(true);
  };
  return { set, liste: () => magasin, versuche: () => versuche };
}

describe("parcours 095 · F2 — le message de décision survit à une collision", () => {
  it("témoin : nachrichtEinfuegen est idempotent (reposer ne double rien)", () => {
    const m = { id: "abw:x:genehmigt", text: "✅" };
    expect(nachrichtEinfuegen(nachrichtEinfuegen([], m), m)).toHaveLength(1);
  });

  it("un accord (genehmigt) dont l'écriture de state:msgs est refusée une fois : le message arrive quand même", async () => {
    const pf = postfachMitKollision();
    const vorher = { id: "U-P095", typ: "urlaub", name: MA.name, maId: MA.id, status: "eingereicht", von: "2026-11-20", bis: "2026-11-20" };
    const nachher = { ...vorher, status: "genehmigt" };
    await abwesenheitWirkung({ vorher, nachher, data, akteur: "Administrator", setMsgs: pf.set, herkunft: "entscheidung" });
    await new Promise((r) => setTimeout(r, 50));
    const ids = pf.liste().map((m) => m.id);
    expect(ids).toContain("fremd-1");                 // la ligne de l'autre poste survit
    expect(ids).toContain("abw:U-P095:genehmigt");    // ROUGE : jamais reposé
  });
});
