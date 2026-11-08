// ============================================================
//  08.11.2026 · LAUF 4 · B2 — LE GROUPE VU PAR LE MITARBEITER (carte CH-06, AU-05).
//  Modèle pur : ce que l'écran du groupe (fil, fiche Info) montre, calculé à
//  partir de la réponse de `team_gruppe_lesen` (chat/gruppen.js · gruppenServer.lesen).
//  Décision de Wilfrid (08.11, 03:40Z, G7) : dans un groupe Unterweisung, le MA
//  LIT et CONFIRME ; il n'écrit pas. « Gruppe verlassen » attend la RPC serveur
//  (carte CH-06, SERVEUR) : le geste est montré inactif, avec son mot.
//  Aucune horloge, aucune écriture.
// ============================================================

export const VERLASSEN_FEHLT = "Gruppe verlassen ist noch nicht freigeschaltet.";

/** Le MA peut-il écrire dans ce groupe ? Jamais dans une Unterweisung (G7). */
export const darfSchreiben = (g) => !!(g && g.typ !== "unterweisung" && g.verwalter);

/** Une carte Unterweisung attend-elle SA confirmation ? */
export function wartetAufMich(n) {
  return !!(n && n.bestaetigung && !n.zurueckgezogen && !n.mein && !n.bestaetigt);
}

/** La fiche Info : « Du » d'abord, puis l'ordre du serveur ; jamais d'e-mail. */
export function infoMitglieder(g) {
  const m = (g && Array.isArray(g.mitglieder) ? g.mitglieder : []).map((p) => ({
    id: p.id, name: p.ich ? "Du" : String(p.name || ""), verwalter: !!p.verwalter, ich: !!p.ich,
  }));
  return [...m.filter((p) => p.ich), ...m.filter((p) => !p.ich)];
}

/** L'en-tête et le fil, tels que l'écran les dessine. */
export function maGruppeAnsicht(g) {
  if (!g) return null;
  const nachrichten = (Array.isArray(g.nachrichten) ? g.nachrichten : []).map((n) => ({
    id: n.id, am: n.am, wer: n.mein ? "Du" : n.wer, text: n.zurueckgezogen ? null : n.text,
    zurueckgezogen: !!n.zurueckgezogen, unterweisung: !!n.bestaetigung,
    bestaetigt: !!n.bestaetigt, knopf: wartetAufMich(n),
  }));
  const zahl = Array.isArray(g.mitglieder) ? g.mitglieder.length : 0;
  return {
    id: g.id, name: g.name, typ: g.typ,
    untertitel: `Gruppe · ${zahl} ${zahl === 1 ? "Mitglied" : "Mitglieder"}`,
    infoUntertitel: g.typ === "unterweisung" ? "Gruppe · Unterweisung" : "Gruppe",
    nachrichten,
    offen: nachrichten.filter((n) => n.knopf).length,
    schreiben: darfSchreiben(g),
    mitglieder: infoMitglieder(g),
    verlassen: { aktiv: false, grund: VERLASSEN_FEHLT },
  };
}
