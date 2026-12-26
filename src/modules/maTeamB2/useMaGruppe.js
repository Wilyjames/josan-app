// ============================================================
//  08.11.2026 · LAUF 4 · B2 — LE BRANCHEMENT DU GROUPE CÔTÉ MA (CH-06, AU-05).
//  Lit le groupe (team_gruppe_lesen) et confirme une Unterweisung
//  (team_gruppe_bestaetigen), par le client existant chat/gruppen.js.
//  En viewAs / lecture seule (`nurLesen`) : rien n'est écrit, le geste le dit.
//  `server` est injectable pour le banc ; par défaut gruppenServer (démo ou RPC).
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react"; import { useTabellenRuf } from "../../lib/useTabellenRunde.js";
import { gruppenServer, gruppenText } from "../chat/gruppen.js";
import { kanalWarten } from "../chat/kanalWarten.js"; import { useWartende } from "../../lib/wartelisteHook.js"; import { gruppeZeigen } from "../chat/letzterFaden1225.js"; import { useNachlesen } from "../../lib/letzterStandHook1225.js";   // MA-TELEFON 23.12
import { zitateEinmischen } from "../chat/teamZitate.js";
import { paletteAktiv } from "../ma-design/seedPalette.js";
import { maGruppeAnsicht, wartetAufMich, verlassenVerfuegbar, VERLASSEN_FEHLT, VERLASSEN_UNTERWEISUNG } from "./maGruppeAnsicht.js";
import { funktionFehlt } from "../chat/bilderSchlank.js";

export const NUR_LESEN_GRUND = "Nur lesen: Diese Ansicht bestätigt nichts.";

/** Le geste « Gelesen & verstanden », sans React : le banc le joue tel quel. */
export const PALETTE_GRUND = "Beispielwelt: Es wird nichts gespeichert.";
export async function bestaetigenGeste({ server = gruppenServer, gruppe, nachrichtId, nurLesen = false, palette = paletteAktiv() }) {
  if (nurLesen) return { ok: false, grund: NUR_LESEN_GRUND };
  if (palette) return { ok: false, grund: PALETTE_GRUND };
  const n = gruppe && (gruppe.nachrichten || []).find((x) => x.id === nachrichtId);
  if (!wartetAufMich(n)) return { ok: false, grund: "Keine Bestätigung offen." };
  await server.bestaetigen(nachrichtId);
  // FAUTE-A2-modules-10 (13.11) : la confirmation est POSÉE ; une relecture en panne ne la fait pas passer pour un échec.
  try { return { ok: true, gruppe: await server.lesen(gruppe.id) }; }
  catch { return { ok: true, gruppe: null, grund: BESTAETIGT_OHNE_ANSICHT }; }
}
export const BESTAETIGT_OHNE_ANSICHT = "Bestätigt — Ansicht nicht aktualisiert. Bitte später neu laden.";

/** « Gruppe verlassen » (260200 team_gruppe_verlassen, acceptée, pas encore posée) : le geste ne part
 *  que si le client porte `verlassen` (test de présence), jamais en viewAs, jamais en Unterweisung (G7). */
export async function verlassenGeste({ server = gruppenServer, gruppe, nurLesen = false, palette = paletteAktiv() }) {
  if (nurLesen) return { ok: false, grund: NUR_LESEN_GRUND };
  if (palette) return { ok: false, grund: PALETTE_GRUND };
  if (!gruppe || gruppe.typ === "unterweisung") return { ok: false, grund: VERLASSEN_UNTERWEISUNG };
  if (!verlassenVerfuegbar(server)) return { ok: false, grund: VERLASSEN_FEHLT };
  // FAUTE-A2-modules-09 (13.11) : seule une fonction ABSENTE du serveur dit « noch nicht freigeschaltet » ; un refus dit son motif, une panne dit l'échec.
  try { await server.verlassen(gruppe.id); return { ok: true }; }
  catch (e) { return { ok: false, grund: funktionFehlt(e) ? VERLASSEN_FEHLT : e && e.code === "22023" && e.message ? String(e.message) : VERLASSEN_FEHLGESCHLAGEN }; }
}
export const VERLASSEN_FEHLGESCHLAGEN = "Gruppe verlassen hat nicht geklappt (keine Verbindung oder Fehler). Bitte erneut versuchen.";

/** viewAs (remarque 1 de C.aud-droits) : team_gruppe_lesen juge sur auth.uid et rendrait le groupe du
 *  compte RÉEL. En Nur-Ansicht on ne lit donc rien : aucun appel, l'écran dit pourquoi. */
// FIX-TEAM 09.11 · AUDIT DE PARITÉ B2 (A 00:35Z) : écrire dans un groupe Allgemein/Projekt, perdu (champ codé « disabled »).
// MÊME appel que l'ancien TeamGruppen.GruppeFenster.senden : server.senden(id, entwurfId, texte, false) puis relire le groupe.
// Le MA ne demande pas de confirmation (mitBest réservé au verwalter, ancien écran). Jamais en Nur-Ansicht, en monde palette, en Unterweisung.
export const SCHREIBEN_UNTERWEISUNG = "In einer Unterweisung schreibt nur die Disposition.";
export async function sendenGeste({ server = gruppenServer, gruppe, entwurfId, text, nurLesen = false, palette = paletteAktiv(), zitat = null }) {
  if (nurLesen) return { ok: false, grund: NICHT_IN_ANSICHT };
  if (palette) return { ok: false, grund: PALETTE_GRUND };
  if (!gruppe || gruppe.typ === "unterweisung") return { ok: false, grund: SCHREIBEN_UNTERWEISUNG };
  const t = gruppenText(text);
  if (!t || !entwurfId) return { ok: false, grund: null };
  // 09.11 KOMM-12 · lot ② : une réponse citée — seul l'id du cité part (team_gruppe_zitat_senden) ; sans citation, l'appel d'avant
  // MA-TELEFON 23.12 : sans réseau, le message attend sur le téléphone (kanalWarten) au lieu d'être refusé
  if (server === gruppenServer) { const w = await kanalWarten.sendenOderWarten({ id: entwurfId, art: "gruppe", gruppe: gruppe.id, text: t, zitat, am: new Date().toISOString() }); if (w && w.wartet) return { ok: true, gruppe: null, grund: null, wartet: true }; }
  else if (zitat) await server.senden(gruppe.id, entwurfId, t, false, zitat); else await server.senden(gruppe.id, entwurfId, t, false);
  // nuit 1121 (M8.ma) : le message est PARTI ; une relecture en panne ne le fait pas passer pour un échec (règle de FAUTE-A2-modules-10).
  try { return { ok: true, gruppe: await server.lesen(gruppe.id) }; }
  catch { return { ok: true, gruppe: null, grund: GESENDET_OHNE_ANSICHT }; }
}
export const GESENDET_OHNE_ANSICHT = "Gesendet — Ansicht nicht aktualisiert. Bitte später neu laden.";

const KEINE = Object.freeze([]);
export const NICHT_IN_ANSICHT = "In der Ansicht nicht verfügbar.";
export function ladeGruppe({ server = gruppenServer, gruppeId, nurLesen = false, palette = paletteAktiv() }) {
  if (nurLesen || !gruppeId) return null;
  // Monde palette (DEV, ?dev=ma&welt=palette) : le seed, AUCUN appel serveur ; import dynamique, hors du bundle de prod.
  if (palette && import.meta.env.DEV) return import("./seedPalette.maTeamB2.js").then((m) => m.SEED_GRUPPE_LESEN);
  return server === gruppenServer ? gruppeZeigen(gruppeId) : server.lesen(gruppeId);
}

// rev-mateam : une lecture qui rend « rien » (plus membre, groupe archivé) est un échec DIT — sinon l'écran restait « wird geladen » (mod-mateam 5)
export const gruppeGelesen = (id, g) => (g && typeof g === "object" ? { id, gruppe: g, fehler: null } : { id, gruppe: null, fehler: new Error("Gruppe nicht gefunden") });
export function useMaGruppe(gruppeId, { server = gruppenServer, nurLesen = false, jetzt = null } = {}) {
  // L'état est rattaché à l'id lu : un autre groupe ouvert ne montre jamais l'ancien.
  const [stand, setStand] = useState({ id: null, gruppe: null, fehler: null });
  useEffect(() => {
    let lebt = true;
    const laden = ladeGruppe({ server, gruppeId, nurLesen });
    if (!laden) return undefined;
    laden.then((g) => { if (lebt) setStand(gruppeGelesen(gruppeId, g)); },
      (e) => { if (lebt) setStand({ id: gruppeId, gruppe: null, fehler: e }); });
    return () => { lebt = false; };
  }, [gruppeId, server, nurLesen]);
  // MA-TELEFON 23.12 : ce qui attend le réseau dans CE groupe ; une ligne arrivée → le fil se relit
  const zitateRef = useRef(() => {}); const neuLesen = () => { const l = ladeGruppe({ server, gruppeId, nurLesen }); if (l) l.then((g) => { if (g) setStand(gruppeGelesen(gruppeId, g)); }, () => {}); }; useNachlesen((arten) => { if (arten.has("g:" + gruppeId)) neuLesen(); }); useTabellenRuf(/^team_gruppen/, () => { neuLesen(); zitateRef.current(); });
  const wartend = useWartende(kanalWarten, neuLesen)
    .filter((e) => e.art === "gruppe" && e.gruppe === gruppeId);
  // 09.11 KOMM-12 · lot ② : les citations du groupe { id : citation }, lues à côté (jamais en Nur-Ansicht ni en monde palette)
  const [karte, setKarte] = useState({ id: null, k: null });
  const zitateLaden = useCallback(() => {
    if (nurLesen || !gruppeId || paletteAktiv() || typeof server.zitate !== "function") return;
    Promise.resolve(server.zitate(gruppeId)).then((k) => setKarte({ id: gruppeId, k: k || null }), () => {});
  }, [server, gruppeId, nurLesen]);
  useEffect(() => { zitateRef.current = zitateLaden; zitateLaden(); }, [zitateLaden]);
  const roh0 = stand.id === gruppeId ? stand.gruppe : null;
  const roh = useMemo(() => (roh0 && karte.id === gruppeId && karte.k ? { ...roh0, nachrichten: zitateEinmischen(roh0.nachrichten, karte.k) } : roh0), [roh0, karte, gruppeId]);
  const bestaetigen = useCallback(async (nachrichtId) => {
    const r = await bestaetigenGeste({ server, gruppe: roh, nachrichtId, nurLesen });
    if (r.ok && r.gruppe) setStand({ id: gruppeId, gruppe: r.gruppe, fehler: null });   // FAUTE-A2-modules-10 : sans relecture, on garde la vue d avant
    return r;
  }, [server, roh, nurLesen, gruppeId]);
  const verlassen = useCallback(() => verlassenGeste({ server, gruppe: roh, nurLesen }), [server, roh, nurLesen]);
  const senden = useCallback(async (entwurfId, text, zitat = null) => {
    const r = await sendenGeste({ server, gruppe: roh, entwurfId, text, nurLesen, zitat });
    if (r.ok && r.gruppe) { setStand({ id: gruppeId, gruppe: r.gruppe, fehler: null }); if (zitat) zitateLaden(); }
    return r;
  }, [server, roh, nurLesen, gruppeId, zitateLaden]);
  return { verlassen, senden, wartend: nurLesen ? KEINE : wartend, ansicht: maGruppeAnsicht(roh, { jetzt, verlassenDa: verlassenVerfuegbar(server) }), fehler: stand.id === gruppeId ? stand.fehler : null, bestaetigen };
}
