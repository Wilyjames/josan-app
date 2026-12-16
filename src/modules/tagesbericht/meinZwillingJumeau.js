// ============================================================
//  ADAPT JUMEAU 16.12 · lot 2 — « Meine Signale » de Mein Zwilling par la porte du catalogue (src/lib/zwilling/katalogTor.js).
//  Clés : concept:jumeau_ablaeufe_1216 ET concept:signale_v2_1216 « an » (jumeauSignaleAn). Sinon (AUS) : la réponse du
//  serveur, LE MÊME objet — l'écran d'hier, à l'octet.
//  AN : les signaux que la source unique de SIGNALE (signale1216/anbindung.js · meinZwillingSignale) adresse à CHACUN des
//  profils du compte (drole + droles), dédoublonnés par type ; chaque ligne garde la forme { typ, funktion } que lisent les
//  4 rendus, plus `signalName` (le nom allemand de la source) et `kanal`. Lohn : aucun signal (la source n'en donne pas).
//  Les étapes, Aufträge et la Vertretung ne sont pas touchées. Réponse en erreur : inchangée (« nicht gelesen » d'hier).
//  Pur : aucune lecture de plus (la carte read_from est déjà lue), ne lève jamais.
// ============================================================
import { jumeauSignaleAn, kontoProfile } from "../../lib/zwilling/katalogTor.js";
import { meinZwillingSignale } from "../signale1216/anbindung.js";
import { verlaufAkteur } from "../../lib/verlauf.js";

function weitereProfile(ich) {
  if (ich && Array.isArray(ich.droles)) return ich.droles;
  let a = null;
  try { a = verlaufAkteur(); } catch { a = null; }
  return a && ich && a.drole === ich.drole && Array.isArray(a.droles) ? a.droles : [];
}

/** La réponse de Mein Zwilling avec les signaux de tous les profils du compte. AUS : `daten` tel quel (même objet). */
export function mzSignaleJumeau(daten, ich) {
  try {
    if (!daten || typeof daten !== "object" || daten.fehler || !jumeauSignaleAn()) return daten;
    const profile = kontoProfile(ich && ich.drole, weitereProfile(ich));
    if (!profile.length) return daten;
    const gesehen = new Map();
    for (const p of profile) {
      const r = meinZwillingSignale(daten, p, true);
      for (const s of (r && Array.isArray(r.signale) ? r.signale : [])) if (s && s.typ && !gesehen.has(s.typ)) gesehen.set(s.typ, s);
    }
    return { ...daten, signale: [...gesehen.values()] };
  } catch { return daten; }
}

/** Le texte d'une ligne de signal : AN le nom de la source (`signalName`), sinon le texte d'hier (`alt(typ)`). */
export function mzSignalText(g, alt) {
  return g && g.signalName ? g.signalName : alt(g && g.typ);
}
