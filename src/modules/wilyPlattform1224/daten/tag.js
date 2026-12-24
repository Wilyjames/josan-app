// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LE JOUR DU PROFIL (« Dein Tag », « Dein Abend »), pour « Heute im Blick ».
//  PAS UN CALCUL DE PLUS : `profilTag` (smart/profil/tag.js), nourri exactement comme sous la liste de l'onglet « Heute »
//  de Wily (assistent/components/HeuteListe.jsx#Tag → smart/profil/ProfilTag.jsx) : le même monde, le même Kompass, le
//  même plan, les mêmes caches. Les seize fiches (smart/profil/fiche.js) décident ce qui compte pour chaque métier.
//  Rien de lu, profil sans fiche : null — la carte ne s'invente pas.
// ============================================================
import { useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { lageFuer, lageQuellenAus } from "../../../lib/smart/lage.js";
import { wocheMitTag } from "../../../lib/smart/startTag.js";
import { LEHREN_QK } from "../../../lib/erfahrung/lehren.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { berlinTag } from "../../../lib/dates.js";
import { lektionenFuerLage, baustellenDerWoche } from "../../erfahrung/lageQuellen.js";
import { useRadarLage } from "../../smart/radarRepository.js";
import { useProfilQuellen } from "../../smart/profil/quellen.js";
import { profilTag } from "../../smart/profil/tag.js";
import { listeAusApp } from "../../zwillingNeu/kern/teile.js";
import { fileWeltVon, planVon, profilVon, zeitVon } from "./quellen.js";

const ausCache = (qc, key) => { const s = qc.getQueryState(key); return !s ? undefined : s.status === "error" ? null : s.data; };

/** La liste commune sur la file que la coque tient déjà (comme ProfilTag.jsx#listeSicher) : aucune lecture. */
function listeSicher(profil, jetzt) {
  try { const l = listeAusApp(profil, { jetzt }); return { eintraege: l.eintraege, nichtGelesen: l.zahlen.offen === null ? ["Was jetzt bei dir liegt"] : [] }; } catch { return null; }
}

/**
 * Le jour de ce profil, tel que `profilTag` le rend : { phase, tag, zeilen: [{ id, wort, art, zahl, punkte, ton, ziel, stand, satz? }], … }.
 * @param auftraege  les ordres de l'appareil (lus par l'appelant, comme AssistentFrage) ou null
 * @returns l'objet de `profilTag`, ou null (pas de profil de bureau, monde de la file pas lu, clé de la liste éteinte)
 */
export function useProfilTagDaten(ctx, auftraege = null) {
  const profil = profilVon(ctx), qc = useQueryClient(), radar = useRadarLage(profil || null);
  const q = useProfilQuellen({ profil, an: !!profil });
  const welt = fileWeltVon(ctx), zeit = zeitVon(ctx), minute = Math.floor(zeit.getTime() / 6e4);
  const { weeks, sd, antraege } = planVon(ctx)();
  const erlaubt = useMemo(() => (profil ? ansichtenVon(profil) : []), [profil]);
  return useMemo(() => {
    if (!profil || !welt) return null;
    try {
      const jetzt = new Date(minute * 6e4), woche = wocheMitTag(weeks, berlinTag(jetzt));
      const lage = lageFuer(profil, welt, { jetzt: jetzt.toISOString(), erlaubt, quellen: { auftraege,
        ...lageQuellenAus({ ketten: ausCache(qc, ["ketten", "lage"]), projekte: ausCache(qc, ["projekte", "lage"]) }),
        lektionen: lektionenFuerLage(ausCache(qc, [...LEHREN_QK, "lage"]), { baustellen: baustellenDerWoche(woche) }) } });
      if (!lage || !lage.profilWelt) return null;
      const { ketten, varianten, lektionen } = lage.profilWelt, a = lage.auftraege;
      return profilTag(profil, { ...q, welt: lage.profilWelt.welt, weeks, sd, antraege, ketten, varianten, lektionen, kompass: lage.kompass, radar,
        auftraege: a && a.gelesen ? a.liste : null }, { jetzt, erlaubt, liste: listeSicher(profil, minute * 6e4) });
    } catch (e) { console.warn("[wily-plattform] Tag des Profils nicht gerechnet:", String((e && e.message) || e).slice(0, 200)); return null; }
  // le monde et le plan changent d'identité quand ils sont relus ; la minute fait avancer « heute » et les échéances
  }, [profil, welt, weeks, sd, antraege, erlaubt, minute, q, qc, radar, auftraege]);
}
