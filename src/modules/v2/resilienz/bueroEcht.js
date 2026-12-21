// ============================================================
//  V2 · RACCORD A52 (b) · AUDIT-11 n°25 (19.12.2026) — LES QUATRE LISTES SUR LA LECTURE RÉELLE.
//  bueroAbwesenheit (buero.js) sur ce que l'app lit déjà, sans rien inventer :
//   · `plan`   = la réponse du serveur tagesbericht_vertretungsplan (leitung) : `tage` porte, par fonction et par jour, ce
//                que rend public.tagesbericht_traeger_am (jumelle serveur de traegerAm) → la règle `traeger` est une
//                LECTURE de ces cases ; traegerAm (qui atteint la paie) n'est jamais importé ;
//   · `fristen` = la réponse du serveur tagesbericht_fristen_woche (leitung) : les échéances de la semaine par fonction ;
//                une échéance « erledigt » n'est plus due ;
//   · capacité : aucune plage de travail réelle n'est lue (R29) → `kapazitaet` absent → « nicht gemessen », jamais un calcul.
//  Situation RÉELLE seulement (abwesend : []) : les fenêtres d'absence sont déjà dans les cases du serveur. Une période non
//  couverte par la lecture → « nicht gelesen », jamais une liste vide qui ressemblerait à « rien à faire ».
//  PUR : buero.js seul (kern). Ne lève jamais.
// ============================================================
import { bueroAbwesenheit } from "./buero.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
const tag = (v) => txt(v).slice(0, 10);
const istTag = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v);

/** La règle `traeger(funktionId, tag)` lue dans les cases du serveur (null : pas de case lue pour ce jour). */
export function traegerAusPlan(plan) {
  const zellen = new Map();
  for (const z of liste(plan && plan.tage)) if (z && txt(z.funktion_id) && istTag(tag(z.datum))) zellen.set(`${txt(z.funktion_id)}|${tag(z.datum)}`, z);
  return (funktionId, t) => {
    const z = zellen.get(`${txt(funktionId)}|${tag(t)}`);
    if (!z) return null;
    const tr = Array.isArray(z.traeger) ? z.traeger[0] : z.traeger;
    return { art: txt(z.art) || null, traeger: tr ? txt(tr) : null, rang: z.rang ?? null, konflikt: !!z.konflikt, werktag: z.werktag !== false };
  };
}

/** Les échéances encore dues de la semaine, dans la forme des tâches de bueroAbwesenheit (sans durée : jamais mesurée). */
export function aufgabenAusFristen(fristen) {
  return liste(fristen && fristen.funktionen).flatMap((f) => liste(f && f.termine)
    .filter((t) => t && txt(t.zustand) !== "erledigt" && istTag(tag(t.faellig_am)))
    .map((t) => ({ id: `${txt(t.frist_id)}:${tag(t.faellig_am)}`, titel: txt(t.titel) || txt(t.frist_id), funktion_id: txt(f.funktion_id), frist: tag(t.faellig_am) })));
}

const deckt = (x, von, bis) => !!x && istTag(tag(x.von)) && istTag(tag(x.bis)) && tag(x.von) <= von && tag(x.bis) >= bis;

/** → { gelesen: true, faellig, uebernommen, kapazitaet, ohneEmpfaenger, ersteRisikoFrist, … } ou { gelesen: false, grund } */
export function vierListenEcht({ plan = null, fristen = null, von = "", bis = "" } = {}) {
  try {
    if (!istTag(von) || !istTag(bis)) return { gelesen: false, grund: "Daten fehlen: Zeitraum" };
    if (!deckt(plan, von, bis)) return { gelesen: false, grund: "Vertretungsplan für diese Woche nicht gelesen" };
    if (!deckt(fristen, von, bis)) return { gelesen: false, grund: "Fristen dieser Woche nicht gelesen" };
    const r = bueroAbwesenheit({ aufgaben: aufgabenAusFristen(fristen), traeger: traegerAusPlan(plan), welt: {}, abwesend: [], von, bis, kapazitaet: null });
    if (r.fehler) return { gelesen: false, grund: r.text };
    return { gelesen: true, ...r, kapazitaetQuelle: "nicht gemessen" };
  } catch { return { gelesen: false, grund: "nicht gelesen" }; }
}
