// Repris par la revue abwesenheit (ex-.rouge), vert. Défaut d'origine : deux postes de l'Einsatzleitung ouvrent la même Krankmeldung « offen » ; A la confirme, B (resté sur l'écran d'avant) la refuse : la porte ÉCRASE la décision de A sans rien dire (état final « abgelehnt »), alors que le Mitarbeiter a déjà reçu « ✅ genehmigt » et que le message de refus de B est perdu (toast « „Nachrichten“: Ein anderes Gerät war schneller ») — à verdir par la correction dans src/modules/abwesenheit/repository.js l.161-195 (`entscheiden` : paramètre `vorher`, refus `ueberholt`) + src/legacy/App.jsx l.13409 (passer `vorher`).
// ============================================================
//  PARCOURS 025 (11.11.2026) · Einsatzleitung · deux onglets sur le même
//  objet. JOUÉ EN LOCAL (build de prod, monde de banc PGlite) : onglet A
//  1366×768 et onglet B 390×844, même compte, même Krankmeldung « OFFEN ».
//  A : AU ouverte → « Bestätigen » → « Ja, bestätigen » → GENEHMIGT ; le
//  Mitarbeiter reçoit « ✅ Krankmeldung (AU) — genehmigt ». B (rien
//  rechargé, il voit toujours « OFFEN ») : « Ablehnen » + motif → toast
//  « Antrag abgelehnt » et « „Nachrichten“: Ein anderes Gerät war schneller —
//  deine Änderung wurde NICHT gespeichert ». Relu au serveur : la demande est
//  « abgelehnt » (la confirmation de A a disparu) ; dans state:msgs, aucun
//  message de refus : le Mitarbeiter croit sa Krankmeldung acceptée.
//
//  CAUSE. `abwesenheitTor.entscheiden` relit l'état frais (décision 15) mais
//  ne sait pas ce que le décideur VOYAIT : il pose le statut demandé sur
//  n'importe quel état, y compris une décision prise entre-temps par un autre
//  poste. Le passage genehmigt → abgelehnt est permis (bouton « → ablehnen »
//  d'une demande DÉJÀ accordée) : il doit le rester, mais seulement pour qui
//  a vu l'accord.
//
//  CE QUE LE BANC EXIGE : une décision portée sur un état périmé (`vorher` ≠
//  état frais) n'écrit rien et le dit ; avec `vorher` exact, ou sans `vorher`
//  (appelants d'avant), rien ne change.
//  Monde inventé ; magasin de démo en mémoire, aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../modules/abwesenheit/repository.js";

const schreibe = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
const KRANK = { id: "k-erfunden", typ: "krank", name: "Erika Beispiel (erfunden)", status: "eingereicht",
  von: "2026-11-11", bis: "2026-11-11", erstellt: "2026-11-11T05:00:00.000Z", fileId: "au-erfunden" };
/** `vorher` (ce que l'écran montrait) passe dans l'objet ET en second argument :
 *  le banc ne choisit pas la forme de la correction, il juge son effet. */
const entscheide = (o) => abwesenheitTor.entscheiden(o, { vorher: o.vorher });
const status = async () => ((await sGet(ABWESENHEIT_KEY, [])).find((x) => x.id === KRANK.id) || {}).status;

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(ABWESENHEIT_KEY, [KRANK]);
});

describe("P025-F7 · le second poste n'écrase pas la décision qu'il n'a pas vue", () => {
  it("A confirme ce qu'il voyait « eingereicht » : accordé", async () => {
    const a = await entscheide({ id: KRANK.id, status: "genehmigt", vorher: "eingereicht", schreibe });
    expect(a.ok).toBe(true);
    expect(await status()).toBe("genehmigt");
  });

  it("B refuse ce qu'il voyait encore « eingereicht » alors que A l'a accordé : RIEN n'est écrit", async () => {
    await entscheide({ id: KRANK.id, status: "genehmigt", vorher: "eingereicht", schreibe });
    const b = await entscheide({ id: KRANK.id, status: "abgelehnt", grund: "Zweites Gerät", vorher: "eingereicht", schreibe });
    expect(b.ok).toBe(false);
    expect(await status()).toBe("genehmigt");
  });

  it("garde : qui a VU l'accord peut encore le retirer (« → ablehnen », vorher = genehmigt)", async () => {
    await entscheide({ id: KRANK.id, status: "genehmigt", vorher: "eingereicht", schreibe });
    const b = await entscheide({ id: KRANK.id, status: "abgelehnt", grund: "Korrektur", vorher: "genehmigt", schreibe });
    expect(b.ok).toBe(true);
    expect(await status()).toBe("abgelehnt");
  });

  it("garde : un appelant d'avant (sans `vorher`) garde le comportement d'aujourd'hui", async () => {
    const b = await abwesenheitTor.entscheiden({ id: KRANK.id, status: "abgelehnt", grund: "alt", schreibe });
    expect(b.ok).toBe(true);
    expect(await status()).toBe("abgelehnt");
  });
});
