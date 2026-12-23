// ============================================================
//  HF2 · Q1 chantier ③ #48 (13.12.2026) — CHAQUE ACTION DU CATALOGUE PORTE SES EFFETS SUR LES AUTRES MAILLONS
//  (clé zwilling:q1_konzept_1213 ; AUS : rien de ce fichier n'est lu). Pur.
//   · L'effet d'une ligne (action / décision) se lit dans la ligne elle-même, sans colonne neuve en base :
//       direct  : les maillons tenus par ses profils (v) — et, pour un profil de condition, le maillon 4 (une condition
//                 bloque des heures planifiées : sans elle, la Schicht n'est pas « Durchgeführt ») ;
//       quer    : ce que son domaine déplace ailleurs (table QUER) : le concept l'écrit pour le remplaçant venu de loin —
//                 « couvre la Schicht mais demande un logement et consomme l'enveloppe LV plus vite ».
//   · Les options sont classées par leur effet sur la BOUCLE GÉNÉRALE (somme des écarts au Soll des maillons aidés, le
//     goulot d'abord), pas sur le chiffre d'un seul profil. Rien d'inventé : sans écart mesuré, l'effet compte 1 par maillon.
// ============================================================
import { GLIEDER, BEDINGUNGEN } from "../stundenKette.js";
import { PROFIL_REGELKREISE } from "../etape4/profilRegelkreis.js";

const GLIED_NR = Object.freeze({ bestellt: 1, beauftragt: 1, geplant: 2, bestaetigt: 3, durchgefuehrt: 4, nachgewiesen: 5, freigegeben: 6, bilanz: 7 });
const BED = new Map(BEDINGUNGEN.map((b) => [b.key, b]));
const BED_KEY = Object.freeze({ person: "person_regel", einweisung: "einweisung", fahrzeug: "fahrzeug", fahrt: "fahrt", unterkunft: "unterkunft", material: "material", kraftstoff: "kraftstoff", system: "system" });

/** Ce qu'un domaine du catalogue déplace sur les autres maillons / conditions. `art` : hilft | belastet. */
export const QUER = Object.freeze({
  planung: [
    { bedingung: "unterkunft", art: "belastet", warum: "Eine andere Person braucht vielleicht ein Bett." },
    { bedingung: "fahrt", art: "belastet", warum: "Die Fahrgemeinschaft muss neu gebildet werden." },
    { bedingung: "einweisung", art: "belastet", warum: "Die neue Person braucht eine Einweisung." },
    { glied: 1, art: "belastet", warum: "Ein Ersatz von weit verbraucht die LV-Hülle schneller." },
  ],
  ressourcen: [
    { glied: 4, art: "hilft", warum: "Ohne Fahrzeug, Material und Bett wird die Schicht nicht durchgeführt." },
    { bedingung: "kraftstoff", art: "belastet", warum: "Unterkunft oder Tankgeld: die eine Entscheidung ändert die andere." },
  ],
  konformitaet: [{ glied: 4, art: "hilft", warum: "Eine Person ohne Einweisung darf nicht arbeiten, ohne gültigen Nachweis nur dann nicht, wenn die Sperre dafür eingeschaltet ist." }],
  terrain: [{ glied: 5, art: "hilft", warum: "Was auf der Baustelle festgehalten ist, kann nachgewiesen werden." }],
  leistung: [{ glied: 7, art: "hilft", warum: "Ein versendeter Nachweis wird zur Bilanz." }],
  geld: [{ glied: 7, art: "hilft", warum: "Geld, das freigegeben oder nachgetragen ist, schließt die Bilanz." }, { glied: 1, art: "hilft", warum: "Ein Nachtrag vergrößert die Hülle." }],
});

/**
 * L'effet d'une ligne du catalogue.
 * @returns { id, direkt: [nr], bedingungen: [key], quer: [{ glied?|bedingung?, art, warum }] } | null (avis, ligne inconnue)
 */
export function katalogWirkung(zeile) {
  if (!zeile || !zeile.id || zeile.art === "meldung") return null;
  const direkt = new Set(), bedingungen = new Set();
  for (const p of Array.isArray(zeile.v) ? zeile.v : []) {
    const d = PROFIL_REGELKREISE[p];
    if (!d) continue;
    for (const g of d.glieder || (d.glied ? [d.glied] : [])) if (GLIED_NR[g]) direkt.add(GLIED_NR[g]);
    const b = BED_KEY[d.bedingung];
    if (b && BED.has(b)) { bedingungen.add(b); if (BED.get(b).stunden) direkt.add(4); }
  }
  const quer = (QUER[zeile.d] || []).filter((q) => q.art === "belastet" || (q.glied ? !direkt.has(q.glied) : !bedingungen.has(q.bedingung)));   // une charge reste une charge, même pour un profil qui reçoit la ligne
  return { id: zeile.id, direkt: [...direkt].sort((a, b) => a - b), bedingungen: [...bedingungen], quer };
}

/**
 * Le poids d'un effet sur la boucle générale : la somme des écarts au Soll (h) des maillons aidés, le goulot compté double ;
 * sans écart mesuré, 1 par maillon aidé. Chaque charge retire la moitié d'un maillon.
 * @param kette  ketteMitSollEngpass(...) | null — sollLuecke {nr: h} (écart MESURÉ au Soll), engpass
 */
export function wirkungGewicht(w, kette = null) {
  if (!w) return 0;
  const sl = kette && kette.sollLuecke && typeof kette.sollLuecke === "object" ? kette.sollLuecke : {};
  const luecke = (nr) => { const x = sl[nr]; return typeof x === "number" && x > 0 ? x : 0; };
  const hilft = new Set([...w.direkt, ...w.quer.filter((q) => q.glied && q.art === "hilft").map((q) => q.glied)]);
  let s = 0;
  for (const nr of hilft) s += (luecke(nr) || 1) * (kette && kette.engpass === nr ? 2 : 1);
  const lasten = w.quer.filter((q) => q.art === "belastet").length;
  return Math.round((s - lasten * 0.5) * 10) / 10;
}

/** Le texte court d'un effet (allemand, pour l'écran) : « Wirkt auf Geplant, Durchgeführt · belastet Unterkunft, LV ». */
export function wirkungText(w) {
  if (!w) return "";
  const name = (nr) => (GLIEDER[nr - 1] || {}).label || String(nr);
  const hilft = [...new Set([...w.direkt, ...w.quer.filter((q) => q.glied && q.art === "hilft").map((q) => q.glied)])].sort((a, b) => a - b).map(name);
  const last = w.quer.filter((q) => q.art === "belastet").map((q) => (q.glied ? name(q.glied) : (BED.get(q.bedingung) || {}).label || q.bedingung));
  return [hilft.length ? `Wirkt auf ${hilft.join(", ")}` : "", last.length ? `belastet ${[...new Set(last)].join(", ")}` : ""].filter(Boolean).join(" · ");
}
