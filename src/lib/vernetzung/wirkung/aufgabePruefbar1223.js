// VIER AUGEN (23.12.2026) — avant le Ja sur « Aufgabe prüfen » : la même règle que la porte (todo/aufgabe.js), lue d'abord. Refusée, la phrase de la porte
// s'affiche et l'ordre reste ouvert pour une autre personne ; sans cela, un Ja sur son propre travail usait l'ordre. Rien n'est écrit ici.
import { koordinationRepository } from "../../../modules/koordination/repository.js";
import { aufgabeStatusFehler, urteilRolle } from "../../../modules/todo/aufgabe.js";
import { wer } from "../wer.js";

export async function aufgabePruefbar(e, ctx) {
  const { todos } = await koordinationRepository.uebersicht();
  const text = aufgabeStatusFehler(todos.find((t) => t && t.id === e.id), { status: "geprueft", rolle: urteilRolle(""), wer: wer(ctx), todos });
  return text ? { ja: false, grund: "vier_augen", text } : { ja: true };
}
