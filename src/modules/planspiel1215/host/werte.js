// ============================================================
//  PLANSPIEL 1215 — LES VALEURS RÉELLES DE LA ZWILLING-STEUERUNG, pour la ville (demande de la propriétaire, 15.12. :
//  « tous les réglages faits ici doivent aussi régler la maquette »). Les MÊMES lectures que la Steuerung, avec les
//  mêmes gardes serveur (bureau, clés) ; rien n'est écrit. Une lecture en échec : la clé n'apparaît pas (la ville garde
//  son texte « Stand im Code »), jamais un 0 inventé.
//   · zwilling_soll_lesen               → soll.gesamt, soll.glied.N (en %), soll.bedingung.X (Std.)
//   · zwilling_regler_lesen .fristen    → frist.<art>.<element> (portée « firma » seulement : la valeur du Betrieb)
//   · zwilling_selbststaendigkeit_lesen → selbst.global, selbst.bereich.<bereich>
// ============================================================
import { sollLesen } from "../../zwillingRegler/stundenKetteLaden.js";
import { reglerPorten } from "../../zwillingRegler/etape7/stand.js";
import { selbstPorten } from "../../zwillingRegler/selbst/selbst.js";
import { eingestelltAn, zielOhneEinstellung, HERKUNFT, EINGESTELLT_SCHALTER } from "../lesen/einstellung1221.js";   // C2-PS-EING (planspiel:eingestellt_1221)
import { schalterAn } from "../../../data/backendFlag.js";

const zahl = (x) => (x == null || x === "" || !Number.isFinite(Number(x)) ? null : Number(x));
const prozent = (x) => { const n = zahl(x); return n == null ? null : Math.round(n * 1000) / 10; };

/** Les trois réponses → { clé du Planspiel: valeur }. C2-PS-EING : clé planspiel:eingestellt_1221 AN (carte de l'app, ou `karte`
 *  passée) → les Ziele jamais vides (werteEingestellt) ; AUS : pur, à l'octet. appDaten.jsx n'est pas touché. */
export function werteAus(eingabe = {}) {
  const karte = eingabe && eingabe.karte !== undefined ? eingabe.karte : (() => { try { return schalterAn(EINGESTELLT_SCHALTER) ? { [EINGESTELLT_SCHALTER]: "an" } : null; } catch { return null; } })();
  if (!eingestelltAn(karte)) return werteRoh(eingabe);
  // 1b : l'origine voyage avec les valeurs (propriété non énumérable : Object.keys et les boucles ne la voient pas) ;
  //  la ville l'écrit à côté de chaque valeur (Standard / Automatisch / Manuell). AUS : absente.
  const { werte, herkunft } = werteEingestellt({ ...eingabe, karte });
  Object.defineProperty(werte, "herkunft", { value: herkunft, enumerable: false, configurable: true, writable: true });
  return werte;
}

function werteRoh({ soll = null, regler = null, selbst = null } = {}) {
  const w = {};
  if (soll && Array.isArray(soll.soll)) for (const z of soll.soll) {
    if (!z || typeof z.ziel !== "string") continue;
    const v = z.einheit === "anteil" ? prozent(z.wert) : zahl(z.wert);
    if (v == null) continue;
    if (z.ziel === "gesamt") w["soll.gesamt"] = v;
    else if (/^glied:[1-57]$/.test(z.ziel)) w[`soll.glied.${z.ziel.slice(6)}`] = v;   // jamais glied:6 (statut de la Freigabe, proche de la paie)
    else if (/^bedingung:[a-z_]+$/.test(z.ziel)) w[`soll.bedingung.${z.ziel.slice(10)}`] = v;
  }
  if (regler && Array.isArray(regler.fristen)) for (const f of regler.fristen) {
    if (!f || f.aktiv === false || (f.portee && f.portee !== "firma") || !f.art || !f.element) continue;
    const v = zahl(f.wert); if (v != null) w[`frist.${f.art}.${f.element}`] = v;
  }
  if (selbst && !selbst.fehler) {
    const g = zahl(selbst.global); if (g != null) w["selbst.global"] = g;
    if (Array.isArray(selbst.bereiche)) for (const b of selbst.bereiche) { const s = b && zahl(b.stufe); if (b && b.bereich && s != null) w[`selbst.bereich.${b.bereich}`] = s; }
  }
  return w;
}

/**
 * C2-PS-EING (planspiel:eingestellt_1221 AN) : les valeurs de la ville ne sont jamais vides quand la lecture a réussi —
 * Ziel réglé par la Leitung = « Manuell », sinon déduit (Gesamt-Ziel → Bahnhöfe) = « Automatisch », sinon le Startwert du
 * concept = « Standard ». Lecture ratée : rien (la ville dit « nicht gelesen »). Clé AUS : werteAus seul, à l'octet.
 * → { werte, herkunft: { [clé du Planspiel]: "Standard"|"Automatisch"|"Manuell" } }
 */
export function werteEingestellt({ soll = null, regler = null, selbst = null, karte = null, anteile = null } = {}) {
  const werte = werteRoh({ soll, regler, selbst });
  const herkunft = {};
  if (!eingestelltAn(karte) || !soll || !Array.isArray(soll.soll)) return { werte, herkunft };
  const gesamtRow = soll.soll.find((z) => z && z.ziel === "gesamt") || null;
  for (const [k, ziel] of [["soll.gesamt", "gesamt"], ...[2, 3, 4, 5, 7].map((n) => [`soll.glied.${n}`, `glied:${n}`])]) {
    if (werte[k] != null) { herkunft[k] = HERKUNFT.manuell; continue; }
    const z = zielOhneEinstellung(ziel, { gesamtRow, anteile });
    if (z) { werte[k] = Math.round(z.wert * 1000) / 10; herkunft[k] = z.herkunft; }
  }
  return { werte, herkunft };
}

/** Les trois lectures (en parallèle, chacune peut échouer seule). */
export async function werteLesen({ soll = () => sollLesen(), regler = () => reglerPorten().lesen(), selbst = () => selbstPorten().lesen() } = {}) {
  const sicher = (f) => Promise.resolve().then(f).then((r) => (r && !r.fehler ? r : null), () => null);
  const [s, r, a] = await Promise.all([sicher(soll), sicher(regler), sicher(selbst)]);
  return werteAus({ soll: s, regler: r, selbst: a });
}
