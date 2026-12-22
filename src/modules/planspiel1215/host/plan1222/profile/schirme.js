// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/schirme.js — ce que les ÉCRANS de l'app montrent dans le domaine de chaque profil. PUR (sauf schirmeHolen).
//  La file d'un compte ne prouve rien par son silence : un TÜV expiré visible dans la Fahrzeugliste peut n'y être jamais entré. Les constats
//  viennent de motor/befunde.js (une seule règle pour toute la ville), les lectures de app.innen (déjà faites par la ville : aucune requête neuve).
//   · un constat dû aujourd'hui = une Abweichung de celui qui tient ce domaine ;
//   · écran pas lu ou lu en partie = dit par son nom, jamais « im Ziel », jamais un 0 ;
//   · un objectif qu'un écran (ou la chaîne des Stunden) voit aussi n'est « erreicht » que si cette seconde source, lue en entier, le
//     confirme ; sinon « keine Meldung ». Une règle que rien d'autre ne voit : la mesure de l'app fait foi.
// ============================================================
import { befundeAus, BEFUND_DOMAENEN, PLATZ_QUELLE } from "../motor/befunde.js";
import { haeltVon, liste, txt } from "./daten.js";

const f = Object.freeze;
/** La place dont l'écran voit cette règle. */
export const SCHIRM_REGEL = f({ schicht_problem: "g2", fahrzeug_tuev_laeuft_ab: "bed.fahrzeug", fahrzeug_bedarf: "bed.fahrzeug", panne: "bed.fahrzeug", nachweis_laeuft_ab: "bed.person_regel", einweisung_fehlt: "bed.einweisung",
  nk_bewertung_offen: "bed.einweisung", nk_frist_ueberschritten: "bed.einweisung", nk_wirksamkeit_offen: "bed.einweisung", bestand_niedrig: "bed.material", kraftstoff_offen: "bed.kraftstoff", beleg_fehlt: "bed.kraftstoff" });
const NK = /^nk_/;
/** Les règles que la chaîne des Stunden mesure elle-même : le maillon qui les prouve. */
const KETTE_REGEL = f({ schicht_unbestaetigt: 3, ln_fehlt: 5 });
export const ortVon = (h) => (h.art === "glied" ? `g${h.nr}` : `bed.${h.key}`);

/**
 * je : { [domaine]: modèle de l'écran | null (refusé) } ; un domaine absent = en cours de lecture.
 * → { zeit, quelle(platz) → { zustand: "voll"|"teil"|"nicht"|"laedt", fehlt, name } | null (aucun écran ne voit cette place),
 *     faellig(profil), alle(profil), anPlatz(platz), jeRegel(regel), belegt(regel, stand) }
 */
export function schirmStand({ je = null, schichten = null, zeit = null } = {}, heute = "") {
  const B = befundeAus(je, { heute: heute || "0000-01-01", schichten });
  const faelligIst = (b) => b.schwere === "rot" || (b.schwere === "orange" && (!b.frist || b.frist <= heute));
  const l = heute ? B.liste.filter((b) => b.schwere !== "info") : [];
  const quelle = (platz) => { const q = PLATZ_QUELLE[platz]; if (!q) return null; if (!je || !(q[0] in je)) return { zustand: je ? "laedt" : "nicht", fehlt: [q[1]], name: q[1] }; return { ...B.quellen[platz], name: q[1] }; };
  const alle = (profil) => { const orte = haeltVon(profil).map(ortVon); return l.filter((b) => (b.wer ? b.wer === profil : orte.includes(b.platz))); };
  // au Wochenplan, une Schicht ou un Posten sans personne n'a pas de règle : c'est « 0 unbesetzte Schichten »
  const jeRegel = (regel) => l.filter((b) => b.regel === regel || (regel === "schicht_problem" && b.platz === "g2" && !b.regel));
  return { zeit, quelle, alle, faellig: (p) => alle(p).filter(faelligIst), anPlatz: (platz) => l.filter((b) => b.platz === platz && faelligIst(b)), jeRegel,
    belegt: (regel, stand) => {
      const nr = KETTE_REGEL[regel]; if (nr) { const g = liste(stand && stand.glieder).find((x) => x.nr === nr); return !g || (!!g.messung && !g.messung.nichtGelesen && !g.messung.geschaetzt && g.messung.ist != null && g.messung.abstandStunden != null && g.messung.abstandStunden <= 0 && !g.offenStunden); }
      const platz = SCHIRM_REGEL[regel]; if (!platz) return true;
      const q = quelle(platz);
      return !!q && q.zustand === "voll" && !jeRegel(regel).length && !l.some((b) => NK.test(regel) && b.wer === "qm");
    } };
}
/** « Fuhrpark: nicht gelesen » en un mot : pourquoi cette place n'est pas prouvée ; null = lue en entier. */
export const grundVon = (q) => (!q || q.zustand === "voll" ? null : q.zustand === "laedt" ? `${q.name} wird gerade gelesen` : q.fehlt.join(", ") || q.name);
export const kopfVon = (b) => txt(b.titel).split(": ")[0];
export const objektName = (b) => txt(b.titel).split(": ").slice(1).join(": ") || null;

/** La file d'un profil complétée par ses écrans : pour une même règle, le plus complet des deux, jamais les deux. null (file pas lue) reste null. */
export function faelleMit(faelle, schirm, profil) {
  if (!Array.isArray(faelle) || !schirm) return faelle;
  const b = schirm.alle(profil).filter((x) => x.regel), regeln = [...new Set(b.map((x) => x.regel))];
  const zahl = (r) => faelle.filter((x) => x && x.regel === r && !x.nichtGemessen).reduce((s, x) => s + (x.anzahl > 0 ? x.anzahl : 1), 0);
  const besser = new Set(regeln.filter((r) => b.filter((x) => x.regel === r).length > zahl(r)));
  return [...faelle.filter((x) => x && !besser.has(x.regel)), ...b.filter((x) => besser.has(x.regel)).map((x) => ({ id: x.id, regel: x.regel, anzahl: 1, sid: null, baustelle: objektName(x), person: null, tag: x.frist, fallText: kopfVon(x), nichtGemessen: false }))];
}

/**
 * Lit les écrans que la ville sait déjà lire, un par un, celui du profil d'abord ; relu quand la ville a relu ses sources (app._innenQ).
 * Pose app._p22Schirme (un nouvel objet à chaque pas : le modèle se recalcule) et appelle `fertig` à chaque pas utile.
 */
export async function schirmeHolen(app, { zuerst = [], schichtenAus = null, fertig = () => {}, jetzt = () => new Date() } = {}) {
  const L = app && app.innen && typeof app.innen.lesen === "function" ? app.innen.lesen : null, q = app && app._innenQ;
  if (!L || !q || app._p22SchirmeQ === q) return false;
  app._p22SchirmeQ = q;
  const alt = app._p22Schirme, je = {}, w = app._q && app._q.leitstand && app._q.leitstand.weeks, zeit = jetzt().toISOString();
  const schichten = (() => { try { return schichtenAus && Array.isArray(w) ? schichtenAus(w) : null; } catch { return null; } })();
  for (const domaene of [...new Set([...zuerst.filter((d) => BEFUND_DOMAENEN.includes(d)), ...BEFUND_DOMAENEN])]) {
    try { const r = await L({ domaene, ziel: null }); je[domaene] = (r && r.modell) || null; } catch { je[domaene] = null; }
    if (app._p22SchirmeQ !== q) return false;   // la ville a relu entre-temps
    if (!alt && zuerst.length === 1 && domaene === zuerst[0]) { app._p22Schirme = { je: { ...je }, schichten, zeit }; fertig(); }   // la première fois, le sien tout de suite ; ensuite l'ancien reste jusqu'au bout
  }
  app._p22Schirme = { je, schichten, zeit }; fertig(); return true;
}
/** Pour le modèle : les écrans lus ; pas encore = « wird gerade gelesen » ; la ville ne sait pas les lire = null. */
const LAEDT = f({ je: f({}) });
export const schirmeVon = (app) => (app && app._p22Schirme) || (app && app.innen ? LAEDT : null);
/** Le ou les domaines lus d'abord pour ce profil. */
export const domaenenVon = (profil) => haeltVon(profil).map((h) => PLATZ_QUELLE[ortVon(h)]).filter(Boolean).map((x) => x[0]);
