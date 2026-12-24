// ============================================================
//  Z1 · HOTFIX 4 (13.12.2026) — « Digitaler Zwilling » ULTRA PREMIUM (clé zwilling:digzw_premium_1213, AUS par défaut).
//  L'en-tête « Lage » de CHAQUE onglet de la vue tagesberichte_team : un titre qui dit le fait, le statut par forme et
//  couleur, les chiffres clés, UNE action principale évidente. Langage commun : zwillingRegler/premium/Lage.jsx.
//  Les chiffres sont ceux que l'écran montre (mêmes lectures : le même cache de requêtes, ou `onLage` de l'onglet).
//  Ce qui n'est pas lu (clé éteinte, lecture en échec, en cours) est « nicht gemessen », jamais 0.
//  Les fonctions pures : ../digzwLage.js.
// ============================================================
import { useMemo } from "react";
import { heuteIso } from "../../../lib/dates.js";
import { ZwLage, ZwFehler } from "../../zwillingRegler/premium/Lage.jsx";
import { uebersichtLage, stammLage } from "../digzwLage.js";
import { useVertretungsplan, useStamm } from "../hooks.js";
import { useFristenWoche } from "../fristenHooks.js";
import { wochenAnfang } from "../fristen.js";
import { planProjizieren, ungedecktJeFunktion } from "../vertretungQuelle.js";
import { tagesberichtVertretungAn, tagesberichtFristenAn, tagesberichtUngedecktKachelAn } from "../schalter.js";
import { planZeitraum } from "./Vertretungsplan.jsx";

const sicher = (f) => { try { return f() === true; } catch { return false; } };

/** Rend une Lage (props) ou son échec ; rien tant qu'elle est inconnue. */
export function LageAus({ lage, stil = true }) {
  if (!lage) return null;
  if (lage.fehler) return <ZwFehler anker="digzw.lage.fehler" text={typeof lage.fehler === "string" ? lage.fehler : lage.fehler.fehler || null} />;
  return <ZwLage {...lage} stil={stil} />;
}

// ---------------------------------------------------------------- conteneurs (lectures du même cache)
/** Übersicht : la Lage + le repli des tuiles du Cockpit sans Befund (Ungedeckt, Fristen). */
/** L'export par défaut (audit-schirm-rendu) : sans props, il peint la Lage d'un jour sans lecture — « nicht gemessen ». */
export default function UebersichtLage({ heute = heuteIso(), heuteDaten = [], fehlerHeute = null, gesehen = new Set(), gesamt = null, periode = "", gesten = {} } = {}) {
  const vertrAn = sicher(tagesberichtVertretungAn) && sicher(tagesberichtUngedecktKachelAn);
  const { von, bis } = planZeitraum(heute);
  const vp = useVertretungsplan(von, bis, { an: vertrAn });
  const ungedeckt = useMemo(() => (vertrAn && !vp.fehler ? ungedecktJeFunktion(planProjizieren(vp.plan, { heute }), heute) : null), [vertrAn, vp.plan, vp.fehler, heute]);
  const fristAn = sicher(tagesberichtFristenAn);
  const fw = useFristenWoche(wochenAnfang(heute), { an: fristAn });
  const fristen = fristAn && !fw.fehler && fw.daten ? (fw.daten.funktionen || []).reduce((n, f) => n + (f.termine || []).length, 0) : null;
  return <LageAus lage={uebersichtLage({ heute: heuteDaten, fehlerHeute, gesehen, gesamt, periode, ungedeckt, fristen }, gesten)} />;
}

export function StammLage({ heute }) {
  const { stamm, fehler } = useStamm();
  return <LageAus lage={fehler ? { fehler } : stammLage(stamm, heute)} />;
}

