// ============================================================
//  C2-EINSTELLEN K1 (23.12.2026) — LES MESSAGES DE TOUS LES PROFILS DU COMPTE.
//  Clé `glocke:alle_profile_1223` (fiche docs/schalter/glocke-alle-profile-1223.md), AUS : aucune lecture de plus, la cloche d'hier.
//  Constat : un compte à plusieurs profils reçoit ses lignes (glocke_empfaenger, une par adresse), mais la cloche ne montre que le profil ACTIF
//  (logic.js#wirdGeliefert). Depuis le 14.12., 168 messages sur 169 d'un deuxième profil n'ont jamais été lus.
//  Ce que l'on montre pour un autre profil du MÊME compte : ce qui compte à SA pastille (son tri, son état lu), adressé à lui, ou diffusé à toute
//  la Disposition quand le profil actif ne le reçoit pas. Un message ne se compte qu'une fois. L'état lu reste celui de chaque profil (r33).
// ============================================================
import { useEffect, useMemo } from "react";
import { useQueries, useQueryClient } from "@tanstack/react-query";
import { schalterAn } from "../../lib/schalterKarte.js";
import { istProfil } from "../../lib/roles.js";
import { glockeSelect } from "./glockeNoetig.js";
import { glockeNetzIntervall, glockeTeilen } from "./hooks.js";
import { istKontoZiel, vergleicheZuErledigen, wirdGeliefert, zaehleUngelesen, prioNorm } from "./logic.js";
import { notificationsRepository, notifKey } from "./repository.js";

export const ALLE_PROFILE_SCHALTER = "glocke:alle_profile_1223";
export function alleProfileAn() { try { return schalterAn(ALLE_PROFILE_SCHALTER) === true; } catch { return false; } }

/** Les autres profils du compte, sans doublon ni profil inconnu. */
export function andereProfileVon(who, droles) {
  if (!who || who.art !== "dispo" || !Array.isArray(droles)) return [];
  return droles.filter((d, i) => istProfil(d) && d !== who.drole && droles.indexOf(d) === i);
}
export const alsProfil = (who, drole) => ({ ...who, drole });

/** listen : { profil: [messages livrés à ce profil] } → [{ profil, list, anzahl, wichtig }], sans les profils vides.
 *  `gezeigt` : ce que la cloche du profil actif montre déjà. */
export function andereAuswahl(who, listen, gezeigt = []) {
  const gesehen = new Set((gezeigt || []).filter(Boolean).map((n) => n.id));
  const aus = [];
  for (const [profil, roh] of Object.entries(listen || {})) {
    const list = (glockeSelect(alsProfil(who, profil))(roh || []) || []).filter((n) => {
      if (!n || gesehen.has(n.id) || istKontoZiel(n.an) || zaehleUngelesen([n]) !== 1) return false;
      if (n.an !== "dispo:" + profil && (n.an !== "dispo" || wirdGeliefert(n, who))) return false;
      gesehen.add(n.id);
      return true;
    }).sort(vergleicheZuErledigen);
    if (list.length) aus.push({ profil, list, anzahl: list.length, wichtig: list.filter((n) => prioNorm(n.prioritaet) !== "info").length });
  }
  return aus;
}

export const ANDERE_LEER = Object.freeze({ gruppen: [], anzahl: 0, fehler: null, refresh: () => {}, gelesen: async () => {} });
/** Rend null : il LIT, et donne son résultat à la cloche. Il n'est monté que clé AN et compte à plusieurs profils — sinon aucune lecture, aucun hook. */
export function AndereLesen({ who, profile, gezeigt, onStand }) {
  const wer = notifKey(who);
  const qs = useQueries({ queries: profile.map((d) => ({
    // Sous la racine « notifications » : tout ce qui relit la cloche relit aussi ceci (les lignes du compte se partagent, zeilenGeteilt).
    queryKey: ["notifications", "andere", wer, d],
    queryFn: () => notificationsRepository.list(alsProfil(who, d)),
    structuralSharing: glockeTeilen,
    refetchOnWindowFocus: true, refetchInterval: () => glockeNetzIntervall(), refetchIntervalInBackground: false,
  })) });
  const qc = useQueryClient();
  // useQueries rend un tableau neuf à chaque rendu : ce qui compte, ce sont les heures de lecture (data) et d'échec.
  const gelesenUm = qs.map((q, i) => `${profile[i]}|${q.dataUpdatedAt}|${q.errorUpdatedAt}`).join(",");
  const stand = useMemo(() => {
    const gruppen = andereAuswahl(who, Object.fromEntries(profile.map((d, i) => [d, qs[i].data])), gezeigt);
    return {
      gruppen, anzahl: gruppen.reduce((s, g) => s + g.anzahl, 0),
      fehler: qs.map((q) => (q.data === undefined ? q.error : null)).find(Boolean) || null,
      refresh: () => qc.refetchQueries({ queryKey: ["notifications", "andere", wer] }),
      gelesen: (profil, id) => notificationsRepository.markGelesen(alsProfil(who, profil), id),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `who` se résume à `wer`, `qs` et `profile` à `gelesenUm`
  }, [gelesenUm, gezeigt, wer, qc]);
  useEffect(() => { onStand(stand); }, [stand, onStand]);
  useEffect(() => () => onStand(ANDERE_LEER), [onStand]);
  return null;
}
