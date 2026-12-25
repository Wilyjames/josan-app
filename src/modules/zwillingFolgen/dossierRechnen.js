// ============================================================
//  UN DOSSIER, DU PROBLÈME À LA PREUVE · CE QUI SE CALCULE (ZWILLING-SMART-2, 25.12.2026 ; clé zwilling:dossier_1225, lue par l'appelant). Lecture seule.
//  Smart, la ville et Wily appellent ces deux portes et reçoivent la même réponse :
//   · dossierLoesungen : V1 (la meilleure solution et deux autres, avec leur effet) et V5 (jusqu'à quand), posées dans le dossier ; les boutons sont ceux du registre, l'appui passe par loesen/ausfuehren.js ;
//   · dossierMachbar : la Machbarkeit à quatre réponses des choses choisies, sur le plan relu.
//  Une lecture qui rate n'efface rien : les boutons du registre restent, la Machbarkeit dit « Nicht geprüft ».
// ============================================================
import { machbarLesen, werJetzt, wissenLesen } from "../../lib/zwilling/loesen/ausfuehren.js";
import { knoepfeFuer } from "../../lib/zwilling/loesen/register.js";
import { offenGesamt, wegeHinter } from "../../lib/zwilling/loesen/u-ersatz.js";
import { dossierGewaehlt, dossierLoesen, dossierRein } from "../../lib/zwilling/dossier1225.js";
import { effektVon, fristAus, loesungenAus } from "../../lib/zwilling/dossierLoesungen1225.js";
import { ANTWORT, ANTWORT_WORT, dossierMachbarkeit, schlimmste } from "../../lib/zwilling/dossierMachbarkeit1225.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { absagenLesen, kommendeSchichten, schichtenVon } from "./ersatzLoesen.js";
import { standLesen, mitFernenWochen } from "./rechnen.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x)).trim();

/** Les boutons du moment → le dossier avec `loesungen` et `frist`. Rien n'est lu ici. */
export function dossierMitLoesungen(dossier, { wer = werJetzt(), geht = null, jetzt = new Date() } = {}) {
  const d = dossierRein(dossier), q = d && dossierLoesen(d); if (!d) return null; if (!q) return { ...d, loesungen: [], frist: null };
  const { knoepfe } = knoepfeFuer(q.ursache, q.dinge, wer, { zeilen: false, geht }), effekt = {}; let frist = null;
  for (const k of knoepfe) { const da = new Set(k.dinge || []), w = wegeHinter(q.ursache, k.id, q.dinge.filter((x) => da.has(x.id))); if (!w.length) continue; effekt[k.id] = effektVon(einmalig(w), { jetzt, ziel: offenGesamt(q.ursache, q.dinge) }); if (k.haupt) frist = fristAus(w.map((x) => x.frist), jetzt); }
  return dossierRein({ ...d, loesungen: loesungenAus(knoepfe, effekt), frist });
}
/** Trois lignes montrent souvent la même Schicht : un chemin compte une fois. */
const einmalig = (l) => [...new Map(l.map((w) => [w.kennung, w])).values()];
/**
 * V1 et V5. @param zeigen (dossier) : appelé tout de suite avec les boutons déjà connus, puis quand le calcul est là. → le dossier final | null
 */
export async function dossierLoesungen(dossier, { wer = werJetzt(), jetzt = () => new Date(), zeigen = null, wissen = wissenLesen, machbar = machbarLesen } = {}) {
  const d = dossierRein(dossier), q = d && dossierLoesen(d); if (!d) return null; const sagen = (x) => { if (zeigen) zeigen(x); return x; }; const erst = sagen(dossierMitLoesungen(d, { wer, jetzt: jetzt() })); if (!q) return erst;
  const [, geht] = await Promise.all([wissen({ ...q, wer }).catch(() => false), machbar({ ...q, wer }).catch(() => null)]); return sagen(dossierMitLoesungen(d, { wer, geht, jetzt: jetzt() }));
}

/**
 * La Machbarkeit des choses choisies. Seulement pour ce qui se passe dans le plan ; une chose qui n'est pas une Schicht à venir (un Beleg, une Rechnung) : pas de réponse, l'écran se tait.
 * @returns {{ …dossierMachbarkeit, dinge: { [ding.id]: { antwort, wort, schichten: [id] } } } | null}
 */
export async function dossierMachbar(dossier, { standVon = null, jetzt = Date.now(), absagen = null, mitHilfe = true, nachweise = standVon ? async (st) => ({ dokumente: dokumenteVon(st), urteilen: async (f) => f(), offen: () => false }) : nachweiseLesen } = {}) {
  const d = dossierRein(dossier), l = d ? dossierGewaehlt(d) : []; if (!l.length) return null; let stand = null; try { stand = await standLesen(standVon); } catch { stand = null; }
  const heute = berlinTag(new Date(jetzt)), ungelesen = () => ({ ...dossierMachbarkeit({ schichten: l.map((x) => ({ id: x.id })), jetzt: new Date(jetzt) }), dinge: Object.fromEntries(l.map((x) => [x.id, { antwort: ANTWORT.UNGEPRUEFT, wort: ANTWORT_WORT.ungeprueft, schichten: [] }])) });
  if (!stand) return ungelesen();
  const fern = l.flatMap((x) => { const m = /:(\d{4}-\d\d-\d\d):\d+-([0-6])(?:-\d+)?$/.exec(x.id); return m ? [berlinTagPlus(m[1], Number(m[2]))] : x.tag ? [x.tag] : []; }).filter((t) => t >= heute).map((datum) => ({ datum }));
  if (!standVon && fern.length) { stand = await mitFernenWochen(stand, fern, { heute: new Date(jetzt) }); if (!stand) return ungelesen(); }
  const alle = kommendeSchichten(stand.weeks, jetzt), leute = L(stand.sd && stand.sd.mitarbeiter), je = new Map(l.map((x) => { const m = /^(?:mitarbeiter|mensch|person):(.+)$/.exec(x.id), person = m && txt((leute.find((y) => txt(y.id) === m[1]) || {}).name); return [x.id, schichtenVon(x, alle, stand.weeks, { heute, person })]; }));
  const S = [...new Map([...je.values()].flat().map((s) => [s.id, s])).values()]; if (!S.length) return null;
  const [weg, N] = await Promise.all([(async () => (absagen || absagenLesen)(S, stand.weeks))().catch(() => null), nachweise(stand).catch(() => ({ dokumente: dokumenteVon(stand), urteilen: async (f) => f(), offen: () => false }))]);   // sans les Zusagen, « besetzt » serait une promesse
  // les personnes du bouton plein, s'il est déjà calculé (dossierLoesungen avant)
  const wahl = new Map(); for (const w of wegeHinter(d.art, `${d.art}-beste-loesung`, l)) for (const s of w.g ? w.g.schichten : []) wahl.set(s.id, L(s.personen).map((p) => ({ name: p.name, maId: txt(p.id) })));
  const rechnen = (dokumente) => dossierMachbarkeit({ schichten: S.map((s) => ({ id: s.id, weekTag: s.weekTag, block: s.block, tag: s.tag, weg: L(weg && weg[s.id]), wahl: wahl.get(s.id) || [] })), weeks: stand.weeks, sd: stand.sd, verf: stand.verf || null, antraege: stand.antraege || null, dokumente, jetzt: new Date(jetzt), mitHilfe });
  let r = await N.urteilen(() => rechnen(N.dokumente)); if (N.offen()) r = rechnen({ ...N.dokumente, maDokumente: null });   // le serveur n'a pas répondu sur les Nachweise : « Nicht geprüft », jamais « gesperrt » par défaut
  if (!weg) for (const x of Object.values(r.je)) if (x.antwort === ANTWORT.BEREIT || x.antwort === ANTWORT.BEDINGUNG) Object.assign(x, { antwort: ANTWORT.UNGEPRUEFT, wort: ANTWORT_WORT.ungeprueft, satz: "Nicht gelesen: Zusagen.", quellen: ["Zusagen"] });
  const fertig = weg ? r : { ...r, ...neuZaehlen(r.je) };
  return { ...fertig, dinge: Object.fromEntries([...je].filter(([, s]) => s.length).map(([id, s]) => { const a = schlimmste(s.map((x) => r.je[x.id].antwort)); return [id, { antwort: a, wort: ANTWORT_WORT[a], schichten: s.map((x) => x.id) }]; })) };
}
/**
 * Tout d'un coup, dans le bon ordre : les boutons, puis la solution calculée, puis la Machbarkeit de CETTE solution. Pour un écran : une seule porte.
 * @param zeigen ({ dossier, machbar }) : appelé à chaque étape ; machbar null = pas encore, ou rien à juger
 */
export async function dossierRechnen(dossier, { zeigen = null, wer = werJetzt(), jetzt = () => new Date(), wissen = wissenLesen, machbar: kann = machbarLesen, ...o } = {}) {
  let d = null; const sagen = (machbar) => { if (zeigen && d) zeigen({ dossier: d, machbar }); };
  d = await dossierLoesungen(dossier, { wer, jetzt, wissen, machbar: kann, zeigen: (x) => { d = x; sagen(null); } }); if (!d) return null;
  const m = await dossierMachbar(d, { jetzt: jetzt().getTime(), ...o }); d = { ...d, gelesenAm: jetzt().toISOString() }; sagen(m); return { dossier: d, machbar: m };
}
const neuZaehlen = (je) => { const l = Object.values(je), z = (a) => l.filter((x) => x.antwort === a).length, a = schlimmste(l.map((x) => x.antwort)); return { antwort: a, wort: ANTWORT_WORT[a], zahlen: { gesperrt: z("gesperrt"), ungeprueft: z("ungeprueft"), bedingung: 0, bereit: 0 }, satz: "Nicht gelesen: Zusagen.", neuLesen: true }; };
/** Les Nachweise comme le Wochenplan les juge : le dossier de la Verwaltung, avec ses fonctions ; ce que ce profil ne voit pas (médical), le serveur le juge par oui ou non (medizinVorab : demander, attendre, rejouer). */
async function nachweiseLesen(stand) {
  const [st, M] = await Promise.all([import("../../lib/storage.js"), import("../verwaltung/medizinUrteil.js")]), vw = await st.sGet("state:verwaltung", null), da = vw && typeof vw === "object" && !Array.isArray(vw) ? vw : null;
  return { dokumente: dokumenteVon(da ? { ...stand, ...Object.fromEntries(["maDokumente", "dokumentTypen", "schulungen", "maFunktionen"].filter((k) => da[k]).map((k) => [k, da[k]])) } : stand), urteilen: M.medizinVorab, offen: () => M.medizinLage() !== null };
}
/** Le dossier personnel que l'app a déjà lu ; une part non lue reste null, le juge la nomme. */
const dokumenteVon = (st) => { const f = (k) => (Array.isArray(st[k]) ? st[k] : null), o = { maDokumente: f("maDokumente"), dokumentTypen: f("dokumentTypen"), schulungen: f("schulungen"), qualis: f("qualis") }; return Object.values(o).some(Boolean) ? { ...o, ...(st.maFunktionen ? { maFunktionen: st.maFunktionen } : {}) } : null; };
