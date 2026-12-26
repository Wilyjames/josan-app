// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/schirme.js — ce que les ÉCRANS de l'app montrent dans le domaine de chaque profil. PUR (sauf schirmeHolen).
//  La file d'un compte ne prouve rien par son silence : un TÜV expiré visible dans la Fahrzeugliste peut n'y être jamais entré. Les constats
//  viennent de motor/befunde.js (une seule règle pour toute la ville), les lectures de app.innen (déjà faites par la ville : aucune requête neuve).
//   · un constat dû aujourd'hui = une Abweichung de celui qui tient ce domaine ;
//   · écran pas lu ou lu en partie = dit par son nom, jamais « im Ziel », jamais un 0 ;
//   · un objectif qu'un écran (ou la chaîne des Stunden) voit aussi n'est « erreicht » que si cette seconde source, lue en entier, le
//     confirme ; sinon « noch nicht geprüft ». Une règle que rien d'autre ne voit : la mesure de l'app fait foi.
// ============================================================
import { befundeAus, BEFUND_DOMAENEN, PLATZ_QUELLE } from "../motor/befunde.js";
import { haeltVon, liste, txt } from "./daten.js";

const f = Object.freeze;
/** La place dont l'écran voit cette règle. */
export const SCHIRM_REGEL = f({ schicht_problem: "g2", fahrzeug_tuev_laeuft_ab: "bed.fahrzeug", fahrzeug_bedarf: "bed.fahrzeug", panne: "bed.fahrzeug", nachweis_laeuft_ab: "bed.person_regel", einweisung_fehlt: "bed.einweisung",
  nk_bewertung_offen: "bed.einweisung", nk_frist_ueberschritten: "bed.einweisung", nk_wirksamkeit_offen: "bed.einweisung", bestand_niedrig: "bed.material", kraftstoff_offen: "bed.kraftstoff", beleg_fehlt: "bed.kraftstoff",
  unterkunft_fehlt: "bed.unterkunft", fahrt_nach_planaenderung: "bed.fahrt", ma_nicht_planbar: "bed.person_regel", fuehrerschein_laeuft_ab: "bed.person_regel", material_rueckgabe_ueberfaellig: "bed.material" });   // 23.12 : ces écrans existent aussi ; sans eux, une file muette disait « erreicht »
const NK = /^nk_/;
/** Les règles que la chaîne des Stunden mesure elle-même : le maillon qui les prouve. */
/** Les Schichten du plan qui contredisent « erreicht », même à venir : aucune file ne les signale encore. */
export const offeneSchichten = (regel, stand, plan = null) => { const l = liste(stand && stand.schichten); return regel === "schicht_unbestaetigt" ? l.filter((s) => s.besetzt && s.stufen && s.stufen[3] !== "ja") : regel === "schicht_problem" ? unbesetzte(l, plan, stand && stand.fenster && stand.fenster.montag) : []; };
/** Une ligne de l'état = une personne ; sa Schicht = semaine | bloc | jour. */
const zelleVon = (s) => { const m = /^(.+)_(\d+)_(\d+)_[^_]+$/.exec(txt(s.id)); return m ? `${m[1]}|${m[2]}|${m[3]}` : txt(s.id); };
/** Des SCHICHTEN, pas des personnes : sans les annulées, avec celles à qui il manque un Posten. `plan` = schichtenAusWochen ; pas lu : ce que l'état dit seul. */
function unbesetzte(l, plan, montag) {
  const m = new Map(), da = Array.isArray(plan) ? new Map(plan.map((s) => [s.engagementId, s])) : null;
  for (const s of l) if (!s.besetzt) { const k = zelleVon(s), p = da && da.get(k); if (!(p && p.storniert) && !m.has(k)) m.set(k, s); }
  if (da && montag) { const bis = new Date(Date.parse(`${montag}T00:00:00Z`) + 6 * 86400000).toISOString().slice(0, 10);
    for (const s of plan) if (!s.storniert && s.datum >= montag && s.datum <= bis && !m.has(s.engagementId) && ((s.offenePosten || []).length || !liste(s.personen).length)) m.set(s.engagementId, { id: s.engagementId, datum: s.datum, baustelle: s.baustelle, besetzt: false, stufen: {} }); }
  return [...m.values()];
}
const KETTE_REGEL = f({ schicht_unbestaetigt: 3, ln_fehlt: 5 });
export const ortVon = (h) => (h.art === "glied" ? `g${h.nr}` : `bed.${h.key}`);

const GETEILT = f({ unterkunft: ["bed.unterkunft", "Zu wenige Betten", "unterkunft"], fahrzeug: ["bed.fahrzeug", "Fahrzeug doppelt verplant", "fzliste"], material: ["bed.material", "Zu wenig Bestand", "material"], person: ["g2", "Person doppelt eingeteilt", "plan"] });
/**
 * Ce que deux chantiers se disputent (dinge/geteilt.js, « Was hängt woran? ») → des constats de la même forme, seulement s'il reste une Schicht
 * aujourd'hui ou après. Le nom d'une personne n'y entre pas. null : le graphe n'est pas lu.
 */
export function geteiltAus(graph, heute) {
  if (!graph || !Array.isArray(graph.geteilt)) return null;
  const datum = (id) => { const d = graph.dinge.get(id); return txt(d && d.roh && d.roh.datum); };
  const g = (graph.welt && graph.welt.gelesen) || {};
  return { betten: g.unterkuenfte === true && g.plan !== false && liste(graph.welt.unterkuenfte).every((u) => u.plaetze != null),
    liste: graph.geteilt.filter((k) => k.konflikt && GETEILT[k.art]).map((k) => ({ k, tage: k.schichten.map(datum).filter((t) => t >= heute).sort() })).filter((x) => x.tage.length)
      .map(({ k, tage }) => ({ id: `geteilt:${k.ding}`, platz: GETEILT[k.art][0], titel: `${GETEILT[k.art][1]}${k.art === "person" ? "" : `: ${k.name}`}`, text: k.art === "person" ? null : k.text, schwere: "rot", frist: tage[0], seit: null, regel: null, wer: null, ziel: GETEILT[k.art][2], stunden: k.std })) };
}

/**
 * je : { [domaine]: modèle de l'écran | null (refusé) } ; un domaine absent = en cours de lecture.
 * → { zeit, quelle(platz) → { zustand: "voll"|"teil"|"nicht"|"laedt", fehlt, name } | null (aucun écran ne voit cette place),
 *     faellig(profil), alle(profil), anPlatz(platz), jeRegel(regel), belegt(regel, stand) }
 */
export function schirmStand({ je = null, schichten = null, zeit = null, geteilt = null } = {}, heute = "") {
  const B = befundeAus(je, { heute: heute || "0000-01-01", schichten, jetzt: zeit });
  const faelligIst = (b) => b.schwere === "rot" || (b.schwere === "orange" && (!b.frist || b.frist <= heute));
  const l = heute ? [...B.liste.filter((b) => b.schwere !== "info"), ...(geteilt ? geteilt.liste : [])] : [];
  const quelle = (platz) => { const q = PLATZ_QUELLE[platz]; if (!q) return null; if (!je || !(q[0] in je)) return { zustand: je ? "laedt" : "nicht", fehlt: [q[1]], name: q[1] }; 
    const x = B.quellen[platz], fehlt = platz === "bed.unterkunft" && geteilt && geteilt.betten ? x.fehlt.filter((t) => t !== "fehlende Betten") : x.fehlt;   // les lits sont comptés par le graphe
    return { ...x, fehlt, zustand: x.zustand === "teil" && !fehlt.length ? "voll" : x.zustand, name: q[1] }; };
  const alle = (profil) => { const orte = haeltVon(profil).map(ortVon); return l.filter((b) => (b.wer ? b.wer === profil : orte.includes(b.platz))); };
  // au Wochenplan, une Schicht ou un Posten sans personne n'a pas de règle : c'est « 0 unbesetzte Schichten »
  const jeRegel = (regel) => l.filter((b) => b.regel === regel || (regel === "schicht_problem" && b.platz === "g2" && !b.regel));
  return { zeit, schichten, quelle, alle, faellig: (p) => alle(p).filter(faelligIst), anPlatz: (platz) => l.filter((b) => b.platz === platz && faelligIst(b)), jeRegel,
    belegt: (regel, stand) => {
      const nr = KETTE_REGEL[regel]; if (offeneSchichten(regel, stand, schichten).length) return false; if (nr) { const g = liste(stand && stand.glieder).find((x) => x.nr === nr); return !g || (!!g.messung && !g.messung.nichtGelesen && !g.messung.geschaetzt && g.messung.ist != null && g.messung.abstandStunden != null && g.messung.abstandStunden <= 0 && !g.offenStunden); }
      const platz = SCHIRM_REGEL[regel]; if (!platz) return true;
      const q = quelle(platz);
      return !!q && q.zustand === "voll" && !jeRegel(regel).length && !l.some((b) => NK.test(regel) && b.wer === "qm");
    } };
}
/** « Fuhrpark: nicht gelesen » en un mot : pourquoi cette place n'est pas prouvée ; null = lue en entier. */
export const grundVon = (q) => (!q || q.zustand === "voll" ? null : q.zustand === "laedt" ? `${q.name} wird gerade gelesen` : q.fehlt.join(", ") || q.name);
/** « TÜV abgelaufen: XX-UE 101 » → le fait ; « Fahrgemeinschaft: Fahrzeug-Problem » → le problème (le premier mot n'est que le domaine). */
export const kopfVon = (b) => { const t = txt(b.titel).split(": "); return t[0] === "Fahrgemeinschaft" && t[1] ? t.slice(1).join(": ") : t[0]; };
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
export async function schirmeHolen(app, { zuerst = [], schichtenAus = null, graph = null, fertig = () => {}, jetzt = () => new Date() } = {}) {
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
  app._p22Schirme = { je, schichten, zeit, geteilt: alt ? alt.geteilt : null }; fertig();
  if (graph) { const g = await Promise.resolve().then(graph).then((x) => geteiltAus(x, app._heute || ""), () => null); if (app._p22SchirmeQ !== q) return false; app._p22Schirme = { je, schichten, zeit, geteilt: g }; fertig(); }   // le graphe commun, déjà gardé par dinge/ : en dernier, rien n'attend
  return true;
}
/** Pour le modèle : les écrans lus ; pas encore = « wird gerade gelesen » ; la ville ne sait pas les lire = null. */
const LAEDT = f({ je: f({}) });
export const schirmeVon = (app) => (app && app._p22Schirme) || (app && app.innen ? LAEDT : null);
/** Le ou les domaines lus d'abord pour ce profil. */
export const domaenenVon = (profil) => haeltVon(profil).map((h) => PLATZ_QUELLE[ortVon(h)]).filter(Boolean).map((x) => x[0]);
