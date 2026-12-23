// ============================================================
//  Z4 · 23.12.2026 — « HEUTE » DÈS LA PREMIÈRE OUVERTURE DU JOUR (clé perf:ma_heute_sofort_1223, AUS par défaut).
//  La coque du Mitarbeiter montre sa Schicht d'après une carte que l'app a posée sur ce téléphone (MSK.A). Chaque matin, et la première
//  fois, cette carte manque ou date d'hier : la coque dit « nicht gelesen » jusqu'à l'arrivée de l'app (≈ 5,5 s sur un téléphone en 4G).
//  Ici la coque demande la carte au serveur : SA part de quatre semaines et de sa fiche (`app_state_eigen_viele_lesen`, la porte que l'app
//  prend déjà : le serveur décide seul de ce qui est à lui).
//  · LE MÊME CALCUL QUE L'APP : le nom de la fiche par la maId de la session, unpackWeek, nextShifts, heuteKarteBauen. Rien n'est recopié.
//  · Tout ce qui n'est pas lu rend null → « nicht gelesen ». Jamais une Schicht devinée, jamais « kein Einsatz » sans la semaine lue.
//  · LE JOUR ENTIER : nextShifts laisse tomber une Schicht commencée il y a plus de 6 h. À 13 h, celle de 07:00 avait disparu et la carte de
//    l'app disait « Heute kein Einsatz. » à quelqu'un qui travaillait. Ici on part d'hier : la Schicht d'aujourd'hui reste celle d'aujourd'hui,
//    et la nuit commencée hier est « Heute » jusqu'à sa fin.
//  · N'écrit rien, ni sur le serveur ni sur l'appareil : la carte gardée reste celle de l'app.
//  Chargé par import() depuis MaSchlank.jsx ; sous perf:ma_leicht_1223 (build) lib/woche.js a son petit morceau (geteilt-heute).
// ============================================================
import { supabase } from "../supabase.js";
import { eigenVieleRoh } from "../lib/kvEigen.js";
import { unpackWeek, nextShifts } from "../lib/woche.js";
import { isoDay, weekTagFor } from "../lib/dates.js";
import { heuteKarteBauen } from "../modules/einsatzsteuerung/maHeuteKarte.js";

export const WOCHEN = 4;
const STAMM = "app:stammdaten", WOCHE = "plan:week:";

/** Les étiquettes de cette semaine et des suivantes (lundi local, midi : ni changement d'heure ni minuit). */
export function wochenTagsAb(jetzt = new Date(), n = WOCHEN) {
  const mo = new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() - ((jetzt.getDay() + 6) % 7), 12);
  return Array.from({ length: n }, (_, i) => weekTagFor(new Date(mo.getFullYear(), mo.getMonth(), mo.getDate() + 7 * i, 12)));
}
/** Lundi, avant midi : la Schicht de nuit de dimanche est dans la semaine d'avant. Sinon : rien de plus à lire. */
export const wocheVorher = (jetzt = new Date()) => (jetzt.getDay() === 1 && jetzt.getHours() < 12 ? weekTagFor(new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() - 7, 12)) : null);
const uhr = (d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
const wert = (roh, k) => { const z = roh[k]; if (!z || z.value == null || z.quelle_fehlt) return null; return typeof z.value === "string" ? JSON.parse(z.value) : z.value; };

/** Pur : la réponse du serveur → la carte, ou null (« nicht gelesen »). */
export function karteAusAntwort(roh, { konto, maId, jetzt = new Date() } = {}) {
  try {
    if (!roh || !konto || !maId) return null;
    const stamm = wert(roh, STAMM), ich = ((stamm && stamm.mitarbeiter) || []).find((x) => x && x.id === maId);
    if (!ich || !ich.name) return null;
    const wochen = wochenTagsAb(jetzt).map((t) => wert(roh, WOCHE + t));
    if (!wochen[0]) return null;   // la semaine d'aujourd'hui n'est pas lue : on ne dit rien
    const vorTag = wocheVorher(jetzt), vor = vorTag ? wert(roh, WOCHE + vorTag) : null;
    if (vorTag && !vor) return null;   // la nuit de dimanche n'est pas lue : pas de « kein Einsatz »
    const weeks = vor ? [unpackWeek(vor)] : []; for (const w of wochen) { if (!w) break; weeks.push(unpackWeek(w)); }   // un trou : la « nächste Schicht » d'après ne serait pas sûre
    const zeilen = nextShifts({ weeks }, ich.name, new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() - 1, 6)).slice(0, 15).map((e) => ({ tag: isoDay(e.start), ort: e.baustelle, zeit: e.uhrzeit, von: e.von, bis: e.bis }));
    const k = heuteKarteBauen({ zeilen, konto, heute: isoDay(jetzt) });
    if (k && k.nacht && uhr(jetzt) < k.nacht.bis) return { heute: { ort: k.nacht.ort, zeit: k.nacht.zeit }, naechste: k.heute ? { tag: isoDay(jetzt), ...k.heute } : k.naechste };   // comme maSchale.js heuteKarteLesen
    return k && (k.heute || k.naechste) ? { heute: k.heute, naechste: k.naechste } : null;
  } catch { return null; }
}

/** La carte, lue au serveur. Ne lève jamais. */
export async function heuteSofortLesen({ konto, maId, jetzt = new Date(), client = supabase } = {}) {
  if (!konto || !maId) return null;
  try { return karteAusAntwort(await eigenVieleRoh(client, [STAMM, ...[wocheVorher(jetzt), ...wochenTagsAb(jetzt)].filter(Boolean).map((t) => WOCHE + t)]), { konto, maId, jetzt }); } catch { return null; }
}
