// ============================================================
//  08.11.2026 · LAUF 4 · B2 — LE BRANCHEMENT DU GROUPE CÔTÉ MA (CH-06, AU-05).
//  Lit le groupe (team_gruppe_lesen) et confirme une Unterweisung
//  (team_gruppe_bestaetigen), par le client existant chat/gruppen.js.
//  En viewAs / lecture seule (`nurLesen`) : rien n'est écrit, le geste le dit.
//  `server` est injectable pour le banc ; par défaut gruppenServer (démo ou RPC).
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { gruppenServer } from "../chat/gruppen.js";
import { maGruppeAnsicht, wartetAufMich } from "./maGruppeAnsicht.js";

export const NUR_LESEN_GRUND = "Nur lesen: Diese Ansicht bestätigt nichts.";

/** Le geste « Gelesen & verstanden », sans React : le banc le joue tel quel. */
export async function bestaetigenGeste({ server = gruppenServer, gruppe, nachrichtId, nurLesen = false }) {
  if (nurLesen) return { ok: false, grund: NUR_LESEN_GRUND };
  const n = gruppe && (gruppe.nachrichten || []).find((x) => x.id === nachrichtId);
  if (!wartetAufMich(n)) return { ok: false, grund: "Keine Bestätigung offen." };
  await server.bestaetigen(nachrichtId);
  return { ok: true, gruppe: await server.lesen(gruppe.id) };
}

export function useMaGruppe(gruppeId, { server = gruppenServer, nurLesen = false, jetzt = null } = {}) {
  // L'état est rattaché à l'id lu : un autre groupe ouvert ne montre jamais l'ancien.
  const [stand, setStand] = useState({ id: null, gruppe: null, fehler: null });
  useEffect(() => {
    let lebt = true;
    if (!gruppeId) return undefined;
    server.lesen(gruppeId).then((g) => { if (lebt) setStand({ id: gruppeId, gruppe: g, fehler: null }); },
      (e) => { if (lebt) setStand({ id: gruppeId, gruppe: null, fehler: e }); });
    return () => { lebt = false; };
  }, [gruppeId, server]);
  const roh = stand.id === gruppeId ? stand.gruppe : null;
  const bestaetigen = useCallback(async (nachrichtId) => {
    const r = await bestaetigenGeste({ server, gruppe: roh, nachrichtId, nurLesen });
    if (r.ok) setStand({ id: gruppeId, gruppe: r.gruppe, fehler: null });
    return r;
  }, [server, roh, nurLesen, gruppeId]);
  return { ansicht: maGruppeAnsicht(roh, { jetzt }), fehler: stand.id === gruppeId ? stand.fehler : null, bestaetigen };
}
