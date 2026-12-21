// ============================================================
//  V2 · PILOT · passage1220.js (lot 26, compte 3, K-CONCEPT-FIN-E, 20.12.2026) — LA VALIDATION DU PASSAGE PAR RÔLE.
//  Concept 17.4 l. 1346 : « Disposition, ressources, métier et direction valident chacun leur part ». plan.js UEBERGANG
//  nomme les quatre points à rôle (`wer`) ; pilot1218.js `passageEntscheiden` reçoit `rollen` mais personne ne les lisait.
//  Clé concept:v2_pilot_passage_1220, livrée AUS. AUS → rien n'est lu ni calculé (`usePassage1220` rend null sans effet).
//  AN → la table public.v2_pilot_passage_validierung (migration écrite dans docs/plan-1217/compte3/besoins/, posée par
//  COORD2) est lue ; table absente → « nicht hinterlegt », les quatre points restent « nicht gemessen ».
//  Une ligne ne compte que si son profil est CELUI du point (le serveur le garantit par RLS ; le client le revérifie).
//  Aucun nom, aucun montant, aucun motif : on montre le profil et la date (TT.MM.JJJJ, Berlin).
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { appSupabase } from "../kern/appTor.js";   // C2-ROUGES-SUITE (21.12) : la porte commune (A61), jamais src/supabase.js (qui tire la paie : keine-paie)
import { UEBERGANG, PROFIL_NAME } from "./plan.js";

export const V2_PILOT_PASSAGE = "concept:v2_pilot_passage_1220";
export const passageAn = () => { try { return schalterAn(V2_PILOT_PASSAGE) === true; } catch { return false; } };

export const TABELLE = "v2_pilot_passage_validierung";
/** Les quatre points à rôle de plan.js (une seule source), et le profil qui seul peut poser chacun. */
export const PUNKT_PROFIL = Object.freeze(Object.fromEntries(UEBERGANG.filter((u) => u.wer).map((u) => [u.key, u.wer])));
export const PUNKTE = Object.freeze(Object.keys(PUNKT_PROFIL));

const TABELLE_FEHLT = new Set(["42P01", "PGRST205", "PGRST204"]);
/** Une erreur de lecture : la table n'existe pas (migration non posée) ? */
export const tabelleFehlt = (e) => !!e && typeof e === "object" && TABELLE_FEHLT.has(String(e.code || ""));

/** Date de Berlin d'un instant, « TT.MM.JJJJ » ; illisible → null. */
export function tagDe(am) {
  const d = am ? new Date(am) : null;
  if (!d || Number.isNaN(d.getTime())) return null;
  try {
    const t = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).format(d);
    return /^\d{2}\.\d{2}\.\d{4}$/.test(t) ? t : null;
  } catch { return null; }
}

/**
 * Le modèle, PUR. roh : { zeilen: [{ punkt, wert, profil, am }] } | { fehlt: true } | { fehler: true } | null (en cours).
 * → { stand: "laedt" | "nicht_hinterlegt" | "nicht_gelesen" | "gelesen", rollen: { <punkt>: true|false|null } | null,
 *     punkte: [{ key, profil, profilName, text, wert, tag }] }
 */
export function passageModell(roh) {
  const leer = (stand) => Object.freeze({ stand, rollen: null, punkte: PUNKTE.map((k) => punktZeile(k, null)) });
  if (roh == null) return leer("laedt");
  if (roh.fehlt) return leer("nicht_hinterlegt");
  if (!Array.isArray(roh.zeilen)) return leer("nicht_gelesen");
  const letzte = {};
  for (const z of roh.zeilen) {
    if (!z || typeof z !== "object" || !PUNKT_PROFIL[z.punkt] || z.profil !== PUNKT_PROFIL[z.punkt] || typeof z.wert !== "boolean") continue;
    const t = Date.parse(z.am);
    if (Number.isNaN(t)) continue;
    if (!letzte[z.punkt] || t >= letzte[z.punkt].t) letzte[z.punkt] = { t, wert: z.wert, am: z.am };
  }
  const rollen = Object.fromEntries(PUNKTE.map((k) => [k, letzte[k] ? letzte[k].wert : null]));
  return Object.freeze({ stand: "gelesen", rollen, punkte: PUNKTE.map((k) => punktZeile(k, letzte[k] || null)) });
}
function punktZeile(key, l) {
  const u = UEBERGANG.find((x) => x.key === key);
  return Object.freeze({ key, profil: PUNKT_PROFIL[key], profilName: PROFIL_NAME[PUNKT_PROFIL[key]], text: u.text,
    wert: l ? l.wert : null, tag: l ? tagDe(l.am) : null });
}

/** Le point que MON profil peut poser (un seul au plus), ou null. */
export const meinPunkt = (profil) => PUNKTE.find((k) => PUNKT_PROFIL[k] === profil) || null;

/** Les portes réseau (injectables pour les bancs). Le client est chargé au premier appel seulement. */
async function client() { return appSupabase(); }   // déposé par src/supabase.js (toujours chargé dans l'app) ; porte vide → null
export function passagePorten(laden = client) {
  return {
    async lesen() {
      const s = await laden();
      if (!s) return { fehler: true };
      const { data, error } = await s.from(TABELLE).select("punkt, wert, profil, am").order("am", { ascending: true }).limit(200);
      if (error) return tabelleFehlt(error) ? { fehlt: true } : { fehler: true };
      return { zeilen: Array.isArray(data) ? data : [] };
    },
    async setzen(punkt, wert) {
      if (!PUNKT_PROFIL[punkt] || typeof wert !== "boolean") return { fehler: true };
      const s = await laden();
      if (!s) return { fehler: true };
      const { error } = await s.from(TABELLE).insert({ punkt, wert, profil: PUNKT_PROFIL[punkt] });
      if (error) return { fehler: true, code: error.code || null, fehlt: tabelleFehlt(error) };
      return { ok: true };
    },
  };
}

/**
 * Le crochet de l'écran. Clé AUS → null, aucun effet, aucune lecture. AN → { modell, setzen(punkt, wert), meldung }.
 */
export function usePassage1220({ an = passageAn, porten = null } = {}) {
  const ein = an();
  const [roh, setRoh] = useState(null);
  const [meldung, setMeldung] = useState(null);
  const [P] = useState(() => porten);
  const lesen = useCallback(() => {
    const p = P || passagePorten();
    return Promise.resolve(p.lesen()).then((r) => r, () => ({ fehler: true }));
  }, [P]);
  useEffect(() => {
    if (!ein) return undefined;
    let lebt = true;
    lesen().then((r) => { if (lebt) setRoh(r); });
    return () => { lebt = false; };
  }, [ein, lesen]);
  const setzen = useCallback(async (punkt, wert) => {
    setMeldung(null);
    const p = P || passagePorten();
    let r;
    try { r = await p.setzen(punkt, wert); } catch { r = { fehler: true }; }
    if (!r || r.fehler) {
      setMeldung(r && r.fehlt ? "Freigabe nicht hinterlegt" : r && r.code === "42501" ? "Nur das zuständige Profil kann diesen Punkt freigeben." : "Nicht gespeichert — bitte erneut versuchen.");
      return;
    }
    setRoh(await lesen());
  }, [P, lesen]);
  if (!ein) return null;
  return { modell: passageModell(roh), setzen, meldung };
}
