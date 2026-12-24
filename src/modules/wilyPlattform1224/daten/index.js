// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LES TROIS CROCHETS DES DONNÉES RÉELLES (agent ANFORDERUNGEN).
//   · useKopfDaten(ctx)   → la tête : nombres des onglets, épingles de la scène, « Stand hh:mm », portes vers la ville ;
//   · useBlick(ctx)       → « Heute im Blick » : trois cartes au plus ;
//   · useSmart(ctx)       → l'onglet « Smart » : la carte de nuit, « Auch bereit », et le nombre de propositions.
//  `ctx` = le contrat de la plateforme (Plattform.jsx). AUCUN nombre n'est calculé ici : la liste commune de la Lage
//  (liste.js), le jour du métier (tag.js), ce que Smart tient prêt (smartStand.js, smart.js). Pas lu : null, jamais 0.
//  Chaque nombre ouvre ce qu'il compte : l'onglet « Heute », l'écran où cela se règle, la question à Wily, la ville.
// ============================================================
import { useEffect, useMemo, useRef } from "react";
import { auftraegeLesen } from "../../../lib/assistent/auftraege.js";
import { simulierenDarf } from "../../../lib/planspielRecht1223.js";
import { stadtZeigen } from "../../planspielFassung/josan/oeffnen.js";
import { geraeteSpeicher } from "../../smart/speicher.js";
import { stadtTuer } from "../stadtTuer.js";
import { blickKarten } from "./blick.js";
import { nurMitlesen, standUhr, useGemeinsameListe, zahlHeute } from "./liste.js";
import { ortSachen, orteVon } from "./orte.js";
import { ortWaehlen, useOrtWahl } from "./ortWahl.js";
import { profilVon, wartenAufJa, zeitVon } from "./quellen.js";
import { smartBild } from "./smart.js";
import { useSmartTeile } from "./smartStand.js";
import { useProfilTagDaten } from "./tag.js";
import { planVorschlag } from "./vorschlag.js";

/** Le dernier `ctx` : les gestes gardés d'un rendu à l'autre parlent toujours aux portes du moment. */
function useAktuell(ctx) { const r = useRef(ctx); useEffect(() => { r.current = ctx; }); return r; }

/** Un geste décrit ({ art: "reiter" | "frage" | "ziel", … }) → la fonction qui le fait, par les portes de `ctx`. */
export function tatAus(tat, ref) {
  if (!tat) return null;
  if (tat.art === "reiter") return () => { const c = ref.current; return c && typeof c.setReiter === "function" ? c.setReiter(tat.id) : undefined; };
  if (tat.art === "frage") return () => { const c = ref.current; return c && typeof c.stellen === "function" ? c.stellen(tat.satz) : undefined; };
  if (tat.art === "ziel") return () => { const c = ref.current, geh = c && c.tueren && c.tueren.gehZu; return typeof geh === "function" ? geh(tat.ziel) : false; };
  return null;
}

/** Les ordres donnés à Wily, gardés sur l'appareil : la même lecture qu'AssistentFrage ; relus quand l'onglet ou la réponse change. */
function useGeraetAuftraege(ctx) {
  const reiter = ctx && ctx.reiter, antwort = ctx && ctx.letzteAntwort;
  return useMemo(() => { void reiter; void antwort; try { return auftraegeLesen(geraeteSpeicher()); } catch { return null; } }, [reiter, antwort]);
}
const minuteVon = (ctx) => Math.floor(zeitVon(ctx).getTime() / 6e4);

/** L'onglet « Smart » : { nacht, karten, zahl, laedt } (smart.js) et `teile`, ce que chaque pièce a rendu. `offen` : l'onglet est à l'écran ; ailleurs, aucune lecture ne part. */
export function useSmart(ctx, opt = undefined) {
  const teile = useSmartTeile(ctx, opt);
  return useMemo(() => ({ ...smartBild(teile), teile }), [teile]);
}

/** « Heute im Blick » : [{ id, ueber, zahl, wort, zeile, smart, onSmart, onOeffnen, bild, stand }] — trois au plus. */
export function useBlick(ctx) {
  const ref = useAktuell(ctx), profil = profilVon(ctx), liste = useGemeinsameListe(ctx), auftraege = useGeraetAuftraege(ctx);
  const tag = useProfilTagDaten(ctx, auftraege), minute = minuteVon(ctx), { teile } = useSmart(ctx);
  const schreibRechte = (ctx && ctx.kontext && ctx.kontext.schreibRechte) || null;
  const einsatz = useMemo(() => (profil ? planVorschlag(teile, minute * 6e4) : null), [profil, minute, teile]);
  return useMemo(() => blickKarten({ liste, tag, profil, jetzt: minute * 6e4, schreibRechte, smart: { einsatz } })
    .map(({ oeffnen, smart, ...k }) => ({ ...k, smart: smart ? smart.text : null, onSmart: smart ? tatAus(smart.tat, ref) : null, onOeffnen: tatAus(oeffnen, ref) })),
  [liste, tag, profil, minute, schreibRechte, einsatz, ref]);
}

/**
 * La tête de la plateforme.
 * @returns { zahlen: { heute, smart, auftraege }, orte: [{ id, name, zahl, aktiv, offen, onClick }], stand, darfPlanspiel, stadtOeffnen(ziel?), planspielOeffnen() }
 */
export function useKopfDaten(ctx) {
  const ref = useAktuell(ctx), profil = profilVon(ctx), liste = useGemeinsameListe(ctx), auftraege = useGeraetAuftraege(ctx), heute = zahlHeute(liste), smart = useSmart(ctx).zahl;
  const tueren = useMemo(() => ({
    /** La ville : sans but, la pilule « Digitaler Zwilling » ; avec un but ({ fall } | { haus, raum? } | { ausfall }), elle s'ouvre dessus. */
    stadtOeffnen: (ziel = null) => stadtTuer(ref.current, ziel && typeof ziel === "object" && !ziel.nativeEvent ? ziel : null),
    /** « Planspiel » : la même porte — simuler et reprendre se fait dans la ville (mode « Simulation »), qui juge elle-même le droit. */
    planspielOeffnen: () => stadtTuer(ref.current, null),
  }), [ref]);
  // le droit « planspiel.simulieren » (lib/planspielRecht1223.js) ; sa clé éteinte : la règle d'hier, qui voit le bouton de la ville
  const darfPlanspiel = useMemo(() => { try { return !!profil && simulierenDarf(stadtZeigen(profil)) === true; } catch { return false; } }, [profil]);
  // une épingle ouvre SES choses, autant que son nombre, sous le champ (Start.jsx) ; de là, une porte mène à sa maison dans la ville
  const wahl = useOrtWahl(), orte = useMemo(() => orteVon(liste, profil).map(({ rot, ...o }) => ({ ...o, dringend: rot, offen: o.id === wahl, onClick: () => ortWaehlen(o.id === wahl ? null : o.id) })), [liste, profil, wahl]);
  return useMemo(() => ({ zahlen: { heute, smart, auftraege: wartenAufJa(auftraege) }, orte, stand: standUhr(liste), darfPlanspiel, ...tueren }),
    [liste, heute, smart, auftraege, orte, darfPlanspiel, tueren]);
}

/** La maison ouverte par son épingle : { id, name, sachen: [{ eintraege, rot }], mitlesen, schliessen(), inDerStadt() } ; aucune : null. */
export function useOrt(ctx) {
  const ref = useAktuell(ctx), profil = profilVon(ctx), liste = useGemeinsameListe(ctx), wahl = useOrtWahl();
  return useMemo(() => { const o = ortSachen(liste, profil, wahl); return o ? { ...o, liste, mitlesen: nurMitlesen(liste), schliessen: () => ortWaehlen(null), inDerStadt: () => stadtTuer(ref.current, { haus: o.id }) } : null; }, [liste, profil, wahl, ref]);
}

export { blickKarten, wilyAuftrag } from "./blick.js";
export { ortGruppe, orteVon } from "./orte.js";
export { smartBild } from "./smart.js";
