// ============================================================
//  H3 · tour 3 de la relecture (06.11.2026) — LE REFUS DU DÉPLACEMENT SE DIT.
//  `bloeckeVerschieben` (repository.js) s'arrête avant sa première écriture
//  quand un fil ou l'index n'est pas sûrement lu. Son appelant (App.jsx:8556,
//  `.catch(console.warn)`, intouchable ici) avalait le refus. Il s'annonce donc
//  lui-même, par la boîte que l'app monte déjà à sa racine (FrageHost,
//  lib/frage.js) — une BOÎTE de dialogue, pas une cloche (les cloches du chat
//  passent par la fabrique pure, banc « cloche zentral ») : ce qui n'est pas
//  parti, et « Erneut versuchen », qui relance le même déplacement.
//  L'erreur porte la marque `angekuendigt` : un appelant qui l'afficherait un
//  jour (train 22, App.jsx:8556) ne doit pas la dire une seconde fois.
// ============================================================
import { frage } from "../../lib/frage.js";

export const CHAT_VERSCHIEBEN_TITEL = "Chat-Verläufe nicht verschoben";
export const CHAT_VERSCHIEBEN_TEXT = "Der Kasten wurde dupliziert. Die Chat-Verläufe der folgenden Kästen konnten aber nicht sicher gelesen werden und wurden NICHT verschoben — sie hängen noch an der alten Position. Es wurde nichts gelöscht. Bitte erneut versuchen, sobald die Verbindung steht.";

/** Annonce le refus une fois (marque `angekuendigt`) ; « Erneut versuchen » lance `nochmal()`. Rend l'erreur. */
export function verschiebenAnkuendigen(e, nochmal) {
  if (!e || e.angekuendigt) return e;
  e.angekuendigt = true;
  try {
    frage({ titel: CHAT_VERSCHIEBEN_TITEL, text: CHAT_VERSCHIEBEN_TEXT, details: h3KaestenNennen(e), gefahr: false,
      okLabel: "Erneut versuchen", abbrechenLabel: "Später" })
      .then((ja) => (ja && typeof nochmal === "function" ? nochmal() : null))
      .catch(() => { /* le nouvel essai s'annonce lui-même */ });
  } catch { /* sans hôte : la question attend (lib/frage.js) */ }
  return e;
}

// Tour 4 — « der folgenden Kästen » : la boîte les NOMME (les ids sont dans
// `e.chatUnsicher`) ; sans liste (l'index lui-même est tombé), elle le dit.
// Tour 5 — l'index (`state:chatindex`) n'est pas un Kasten : il n'est jamais
// présenté comme tel ; s'il est seul, la boîte dit que la liste elle-même manque.
function h3KaestenNennen(e) {
  const ids = Array.isArray(e && e.chatUnsicher) ? e.chatUnsicher.filter((id) => id && String(id) !== "state:chatindex").map(String) : [];
  const liste = ids.length ? `Betroffene Kästen: ${ids.join(", ")}` : "Betroffene Kästen: unbekannt — die Kastenliste (Index) selbst war nicht lesbar";
  return `${liste}\n${String((e && e.message) || "")}`;
}
