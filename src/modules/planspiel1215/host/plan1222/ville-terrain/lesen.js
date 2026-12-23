// ============================================================
//  PLANSPIEL 1222 · ville-terrain (K8) — LES LECTURES. Rien de neuf : le Wochenplan et les Anträge que l'app a déjà lus (relais appStand),
//  puis les lectures existantes de chaque écran, seulement si le profil a cet écran (ansichtenVon). Aucune écriture, aucune paie.
//  Une lecture refusée ou tombée reste absente → « nicht gelesen ».
// ============================================================
import { ansichtenVon } from "../../../../../lib/roles.js";
import { hatRecht } from "../../../../../lib/rechte.js";
import { NAMEN_RECHT } from "../../namenRecht.js";

let KP = null;
/** Les calculs de l'app, chargés une fois (clé AN seulement). */
export function rechnerLaden() {
  if (!KP) {
    KP = Promise.all([import("../../terrainOrtKern1221.js"), import("../../../../../lib/dates.js"), import("../../../../v2/ansicht/terrain/maModell.js"), import("../../../../maHeute/logic.js"),
      import("../../../../fuhrpark/logic.js"), import("../../../../unterkunft/logic.js"), import("../../../../v2/anschluss/juges/richter.js"), import("../../../../ln/logic.js"), import("../../../../../lib/smart/vorschauMitarbeiter.js"), import("../../../../fahrgemeinschaft/wagenDerFahrt1223.js")])
      .then(async ([T, D, M, H, F, U, R, L, V, W]) => { const kernK = await T.vueReelleLaden();
        return { kernK, weekEinsaetzeOhnePaie: kernK.weekEinsaetzeOhnePaie, wochenUmHeute: kernK.wochenUmHeute, echteSchichten: T.echteSchichten, echtePersonen: T.echtePersonen, bestaetigungenLesen: T.bestaetigungenLesen,
          appStand: kernK.appStand, appStandAbonnieren: kernK.appStandAbonnieren, dayDate: D.dayDate, isoDay: D.isoDay, maSicht: M.maSicht, fgDerSchicht: H.fgDerSchicht,
          wagenDerFahrt: W.wagenDerFahrt, meinFahrzeug: F.meinFahrzeug, fuehrerscheinStatus: F.fuehrerscheinStatus, maUnterkunftAm: U.maUnterkunftAm, abwesendAm: R.abwesendAm,
          lnGrund: L.lnGrund, deckenderLn: L.deckenderLn, mapStatus: L.mapStatus, lnRecMitInhalt: L.lnRecMitInhalt, vorschauFuerPerson: V.vorschauFuerPerson }; });
    KP.catch(() => { KP = null; });
  }
  return KP;
}
const still = (f) => Promise.resolve().then(f).then((r) => (r == null || (r && r.fehler != null) ? undefined : r), () => undefined);
const kv = (key) => async () => { const S = await import("../../../../../lib/storage.js"), v = await S.sGet(key, null), L = await import("../../../../../lib/leseFehler.js"); return L.leseFehlerFuer(key) ? null : v; };
/** Un dépôt qui rend du vide quand sa clé n'a pas pu être lue : on demande au témoin des lectures. */
const gelesen = async (key, wert) => ((await import("../../../../../lib/leseFehler.js")).leseFehlerFuer(key) ? null : wert);
/** Le Fuhrpark sans les Führerscheine pour qui n'a pas leur écran. PUR. */
export const fuhrparkFuer = (fp, v) => { if (!fp || v.includes("fzfuehrerschein")) return fp; const rest = { ...fp }; delete rest.fuehrerscheine; return rest; };
/** Du dossier du personnel, seulement les pièces et leurs types ; une pièce médicale reste sans nom pour qui n'a pas l'écran Medizinisch. PUR. */
export function papiereFuer(vw, qualis, v, istMedizinisch) {
  if (!vw || !Array.isArray(vw.maDokumente) || !Array.isArray(vw.dokumentTypen)) return null;
  const typen = v.includes("medizinisch") ? vw.dokumentTypen : vw.dokumentTypen.map((t) => (t && istMedizinisch(t.kategorie) ? { ...t, name: "Nachweis" } : t));
  return { maDokumente: vw.maDokumente, dokumentTypen: typen, maFunktionen: vw.maFunktionen || null, qualis: Array.isArray(qualis) ? qualis : null };
}
/** Combien d'Aushänge attendent sa confirmation, règle de l'app (le Wochenplan nomme déjà qui n'a pas confirmé, AushangWarnung). */
const aushaengeLesen = async () => {
  const [R, L] = await Promise.all([import("../../../../anschlaege/repository.js"), import("../../../../anschlaege/logic.js")]);
  const [liste, lesungen] = await Promise.all([R.anschlaegeRepository.list(), R.anschlaegeRepository.lesungen()]);
  if (await gelesen(R.ANSCHLAEGE_KEY, 1) === null || await gelesen(R.LESUNGEN_KEY, 1) === null) return null;
  return ({ person, sakra, jetzt }) => { const o = L.aushaengeZuBestaetigen(liste, lesungen || {}, { id: person.maId || null, name: person.name, istSakra: sakra }, { jetzt }); return o ? o.length : undefined; };
};
/** Combien de documents attendent sa signature : les documents de l'écran Leistungsnachweise, la règle de « Zur Unterschrift » (Heute). */
const unterschriftenLesen = async () => {
  const [A, M, U] = await Promise.all([import("../../../../../lib/dokument/ablage.js"), import("../../../../../lib/sakra-mappe.js"), import("../../../../../lib/dokument/unterschriftKennung.js")]);
  const doks = await gelesen(A.DOKUMENTE_KEY, await A.dokumentAblage.liste()); if (!Array.isArray(doks)) return null;
  return ({ person, weeks, sd }) => { const wer = U.unterschriftPerson({ name: person.name, maId: person.maId || null, drole: "mitarbeiter" }, { mitarbeiter: (sd && sd.mitarbeiter) || null });
    const zu = M.dokumenteZurUnterschrift({ weeks, stammdaten: sd || null }, doks, wer); return zu && zu.gemessen ? zu.liste.filter((d) => d.art === M.ZU_ART.UNTERSCHREIBEN).length : undefined; };
};
/** Une source → l'écran qui la montre aujourd'hui → sa lecture existante. */
export const LESUNGEN = Object.freeze({
  fahrgemeinschaften: ["fahrgemeinschaft", async () => { const { fahrgemeinschaftenRepository } = await import("../../../../fahrgemeinschaft/repository.js"); return fahrgemeinschaftenRepository.liste(); }],
  fuhrpark: ["fzliste", async (v) => { const { fuhrparkRepository } = await import("../../../../fuhrpark/repository.js"); const fp = await fuhrparkRepository.uebersicht(); return gelesen("state:fuhrpark", fuhrparkFuer(fp, v)); }],
  papiere: ["dokumente", (v) => Promise.all([import("../../../../verwaltung/repository.js"), import("../../../../verwaltung/logic.js"), kv("state:qualis")()]).then(async ([m, l, qu]) => gelesen("state:verwaltung", papiereFuer(await m.verwaltungRepository.uebersicht(), qu, v, l.istMedizinisch)))],
  unterkuenfte: ["unterkunft", async () => { const { unterkunftRepository } = await import("../../../../unterkunft/repository.js"); return unterkunftRepository.liste(); }],
  ln: ["ln", kv("state:ln")],
  anwesen: ["plan", kv("state:anwesen")],
  checkins: ["antr", () => import("../../../../antraege/repository.js").then(async (m) => { const r = await m.sonstigeAntraegeRepository.uebersicht(); return gelesen(m.SONSTIGE_KEY, r && r.checkins); })],
  aushaenge: ["plan", aushaengeLesen],
  unterschriften: ["ln", unterschriftenLesen],
});
/** Ce que les deux nœuds de la carte montrent sans personne choisie ; le reste se lit quand une personne est choisie. */
export const NUR_LAGE = Object.freeze(["ln"]);
/** Qui peut voir la chaîne d'une personne nommée : le droit aux noms du Wochenplan (host/namenRecht.js), comme la vue réelle d'hier. */
export function darfPersonen(profil, { recht = hatRecht } = {}) { try { return !!profil && recht(NAMEN_RECHT, profil) === true; } catch { return false; } }

/** Ce que ce profil n'ouvre pas, en mots de l'écran (la raison d'un « nicht gelesen »). PUR. */
export const ohneZugang = (v, lesungen = LESUNGEN) => [["fahrgemeinschaften", "Fahrgemeinschaft"], ["fuhrpark", "Fahrzeug"], ["unterkuenfte", "Unterkunft"], ["papiere", "Nachweise"], ["unterschriften", "Unterschriften"]]
  .filter(([n]) => lesungen[n] && !v.includes(lesungen[n][0])).map(([, w]) => w).concat(v.includes("fzfuehrerschein") ? [] : ["Führerschein"]);

/** Ce que ce profil peut lire. `schon` : déjà lu, pas relu. `basis` : le Wochenplan du Planspiel, si l'app n'a pas encore déposé le sien. */
export async function allesLesen({ profil, k, nur = Object.keys(LESUNGEN), schon = {}, basis = null, lesungen = LESUNGEN, sichten = ansichtenVon, bst = null, antraegeLesen = kv("state:antraege") } = {}) {
  let v = []; try { v = sichten(profil) || []; } catch { v = []; }
  if (!v.includes("plan")) return { weeks: null, antraege: null };
  const st = (() => { try { return k.appStand(); } catch { return null; } })();
  const q = { ...schon, ohne: ohneZugang(v, lesungen), weeks: st && Array.isArray(st.weeks) ? st.weeks : Array.isArray(basis) ? basis : null, antraege: st && Array.isArray(st.antraege) ? st.antraege : schon.antraege || null, ...(st && st.sd ? { sd: st.sd } : {}) };
  const namen = nur.filter((n) => lesungen[n] && !(n in schon) && v.includes(lesungen[n][0]));
  const [b, a, ...r] = await Promise.all([q.bst ? q.bst : still(bst || k.bestaetigungenLesen), q.antraege ? q.antraege : still(antraegeLesen), ...namen.map((n) => still(() => lesungen[n][1](v)))]);
  if (b) q.bst = b;
  q.antraege = Array.isArray(a) ? a : null;
  namen.forEach((n, i) => { if (r[i] !== undefined) q[n] = r[i]; });
  return q;
}
