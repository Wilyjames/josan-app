// ============================================================
//  UN DOSSIER, DU PROBLÈME À LA PREUVE · CE QUI SE CALCULE (ZWILLING-SMART-2, 25.12.2026 ; clé zwilling:dossier_1225, lue par l'appelant). Lecture seule.
//  Smart, la ville et Wily appellent ces deux portes et reçoivent la même réponse :
//   · dossierLoesungen : V1 (la meilleure solution et deux autres, avec leur effet) et V5 (jusqu'à quand), posées dans le dossier ; les boutons sont ceux du registre, l'appui passe par loesen/ausfuehren.js ;
//   · dossierMachbar : la Machbarkeit à quatre réponses des choses choisies, sur le plan relu.
//  Une lecture qui rate n'efface rien : les boutons du registre restent, la Machbarkeit dit « Nicht geprüft ».
// ============================================================
import { gleicherName } from "../../lib/format.js"; import { machbarLesen, werJetzt, wissenLesen } from "../../lib/zwilling/loesen/ausfuehren.js";
import { knoepfeFuer } from "../../lib/zwilling/loesen/register.js";
import { offenGesamt, wegeHinter } from "../../lib/zwilling/loesen/u-ersatz.js";
import { dossierGewaehlt, dossierLoesen, dossierRein } from "../../lib/zwilling/dossier1225.js";
import { effektVon, fristAus, loesungenAus } from "../../lib/zwilling/dossierLoesungen1225.js";
import { ANTWORT, ANTWORT_WORT, BEREICH_VON, dossierMachbarkeit, nurBereich, schlimmste } from "../../lib/zwilling/dossierMachbarkeit1225.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { absagenLesen, ersatzVergessen, kommendeSchichten, schichtenVon } from "./ersatzLoesen.js";
import { mitVorher } from "./machbarVorher1225.js";
import { dokumenteVon, nachweiseLesen } from "./nachweise1225.js";
import { standLesen, mitFernenWochen, nachweiseVergessen, sucheFuer } from "./rechnen.js";

/** Les causes qui parlent d'une Schicht du plan. Une annonce (« termin », « offen »…) n'en parle que si la recherche y a trouvé une place vide ; un Leistungsnachweis porte aussi le nom d'une Baustelle, sans être une Schicht à remplir. */
const IM_PLAN = new Set(["person", "niemand", "absage", "abwesend", "doppelt", "sakra", "fahrzeug", "bett", "material"]);
/** Un contrat de logement ou une maison vide n'est pas une Schicht, même avec un jour écrit dessus. */
const OHNE_SCHICHT = /^(?:vertrag|haus-leer|problem):/u;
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
  const d = dossierRein(dossier), l = d ? dossierGewaehlt(d).filter((x) => !OHNE_SCHICHT.test(x.id)) : []; if (!l.length || !(IM_PLAN.has(d.art) || offenGesamt(d.art, l))) return null; let stand = null; try { stand = await standLesen(standVon); } catch { stand = null; }
  const heute = berlinTag(new Date(jetzt)), ungelesen = () => ({ ...dossierMachbarkeit({ schichten: l.map((x) => ({ id: x.id })), jetzt: new Date(jetzt) }), dinge: Object.fromEntries(l.map((x) => [x.id, { antwort: ANTWORT.UNGEPRUEFT, wort: ANTWORT_WORT.ungeprueft, schichten: [] }])) });
  if (!stand) return ungelesen();
  const fern = l.flatMap((x) => { const m = /:(\d{4}-\d\d-\d\d):\d+-([0-6])(?:-\d+)?$/.exec(x.id); return m ? [berlinTagPlus(m[1], Number(m[2]))] : x.tag ? [x.tag] : []; }).filter((t) => t >= heute).map((datum) => ({ datum }));
  if (!standVon && fern.length) { stand = await mitFernenWochen(stand, fern, { heute: new Date(jetzt) }); if (!stand) return ungelesen(); }
  const alle = kommendeSchichten(stand.weeks, jetzt), leute = L(stand.sd && stand.sd.mitarbeiter), je = new Map(l.map((x) => { const m = /^(?:mitarbeiter|mensch|person):(.+)$/.exec(x.id), person = m && txt((leute.find((y) => txt(y.id) === m[1]) || {}).name); return [x.id, schichtenVon(x, alle, stand.weeks, { heute, person, antraege: stand.antraege })]; }));
  const S = [...new Map([...je.values()].flat().map((s) => [s.id, s])).values()]; if (!S.length) return null;
  const wartet = {}, [weg, N] = await Promise.all([(async () => (absagen || absagenLesen)(S, stand.weeks, { wartet }))().catch(() => null), nachweise(stand).catch(() => ({ dokumente: dokumenteVon(stand), urteilen: async (f) => f(), offen: () => false }))]);   // sans les Zusagen, « besetzt » serait une promesse
  const mittel = await mittelLesen(stand, S, jetzt).catch((e) => { console.warn("[dossier] Fahrzeug, Bett, Material nicht gerechnet", e && e.message); return Object.fromEntries(S.map((s) => [s.id, { gruende: [], quellen: ["Fahrzeug und Unterkunft"] }])); });
  // les personnes du bouton plein, s'il est déjà calculé (dossierLoesungen avant)
  const wahl = new Map(), geht = []; for (const w of wegeHinter(d.art, `${d.art}-beste-loesung`, l)) { geht.push(...L(w.g && w.g.ohneNachweis)); for (const s of w.g ? w.g.schichten : []) wahl.set(s.id, L(s.personen).map((p) => ({ name: p.name, maId: txt(p.id) }))); }   // `geht` : wer der neuen Person Platz macht, muss dort nicht mehr zusagen
  const rechnen = (dokumente) => dossierMachbarkeit({ schichten: S.map((s) => ({ id: s.id, weekTag: s.weekTag, block: s.block, tag: s.tag, weg: L(weg && weg[s.id]), wartet: L(wartet[s.id]).filter((p) => !geht.some((x) => x.id === s.id && gleicherName(x.name, p.name))), wahl: wahl.get(s.id) || [] })), weeks: stand.weeks, sd: stand.sd, verf: stand.verf || null, antraege: stand.antraege || null, dokumente, jetzt: new Date(jetzt), mittel, mitHilfe });
  const jeDing = (q) => Object.fromEntries([...je].map(([id, s]) => [id, s.filter((x) => q.je[x.id])]).filter(([, s]) => s.length).map(([id, s]) => { const a = schlimmste(s.map((x) => q.je[x.id].antwort)); return [id, { antwort: a, wort: ANTWORT_WORT[a], schichten: s.map((x) => x.id) }]; }));
  if (BEREICH_VON[d.art]) { const q = nurBereich(rechnen(N.dokumente), d.art, mittel); return q && { ...q, dinge: jeDing(q) }; }   // un lit, un véhicule, du matériel : ni les personnes, ni ce qui manque d'autre à cette Schicht
  let r = await N.urteilen(() => rechnen(N.dokumente)); if (N.offen()) r = rechnen({ ...N.dokumente, maDokumente: null });   // le serveur n'a pas répondu sur les Nachweise : « Nicht geprüft », jamais « gesperrt » par défaut
  if (!weg) for (const x of Object.values(r.je)) if (x.antwort === ANTWORT.BEREIT || x.antwort === ANTWORT.BEDINGUNG) Object.assign(x, { antwort: ANTWORT.UNGEPRUEFT, wort: ANTWORT_WORT.ungeprueft, satz: "Nicht gelesen: Zusagen.", quellen: ["Zusagen"] });
  const fertig = weg ? r : { ...r, ...neuZaehlen(r.je) };
  // une réponse qui n'est plus celle d'avant le dit (machbarVorher1225.js) ; avec ou sans la personne du bouton plein, ce sont deux questions
  const s1 = Object.fromEntries(S.map((s) => [s.id, { schicht: `schicht:${berlinTagPlus(s.iso, -s.tag)}:${s.block}-${s.tag}`, ort: s.bau, weekTag: s.weekTag, mit: !!wahl.get(s.id) }])), mitVor = standVon ? fertig : mitVorher(fertig, s1, new Date(jetzt));
  return { ...mitVor, dinge: jeDing(mitVor) };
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
const BEREICH = new Set(["fahrzeug", "unterkunft", "material"]), FACH = Object.freeze({ "state:fuhrpark": "Fuhrpark", "state:unterkunft": "Unterkunft", "state:material": "Material", "state:antraege": "Abwesenheiten", "state:verf": "Verfügbarkeit" });
/** Véhicule, lit, matériel de ces Schichten, jugés par le moteur de la ville, avec sa meilleure solution. Une source tombée (le serveur ne répond pas : l'app montre alors la copie de l'appareil), ou jamais lue, est nommée : le moteur, lui, se tait. */
async function mittelLesen(stand, S, jetzt) {
  const [{ r }, F] = await Promise.all([sucheFuer(stand, { ids: S.map((s) => s.id), anzahl: 1, bis: S.reduce((a, s) => (s.iso > a ? s.iso : a), "") }, jetzt), import("../../lib/leseFehler.js")]); if (!r || r.gelesen !== true) throw new Error("nicht gerechnet");
  const weg = Object.entries(FACH).filter(([k]) => { try { return !!F.leseFehlerFuer(k); } catch { return false; } }).map(([, w]) => w).concat(Object.entries({ Fuhrpark: stand.fuhrpark, Unterkunft: stand.unterkuenfte, Material: stand.material }).filter(([, v]) => !v).map(([w]) => w)).filter((w, i, l) => l.indexOf(w) === i), danach = new Map(L((L(r.optionen)[0] || {}).woche).map((x) => [x.schichtId, L(x.gruende)]));
  return Object.fromEntries(L(r.woche).filter((x) => S.some((s) => s.id === x.schichtId)).map((x) => [x.schichtId, { gruende: L(x.gruende).filter((g) => BEREICH.has(g.bedingung)).map((g) => ({ grund: g.bedingung, text: g.text, loesbar: danach.has(x.schichtId) && !danach.get(x.schichtId).some((y) => y.bedingung === g.bedingung) })),
    quellen: weg }]));
}
/** « Neu lesen » : ce qui a échoué repart vers le serveur, et rien de gardé ne répond à sa place. */
export async function dossierNeuLesen() { ersatzVergessen(); nachweiseVergessen(); const F = await import("../../lib/leseFehler.js"); return F.zustandNeuLesen([...Object.keys(FACH), "state:verwaltung", "app:stammdaten"]); }
