// ============================================================
//  ERFAHRUNG — la mémoire des bons logements et le bilan prévu contre réel.
//  Wortlaut 271 : « ajoute a mon concept le 4. et le 5..et execute le »
//  (le propriétaire, 30.09 au soir), concept Unterkunft et Tankgeld §10.
//
//  ④ LA MÉMOIRE. Une Unterkunft déjà utilisée près d'un chantier revient
//     en premier, avec son dernier prix par nuit connu, son lien et sa
//     source. D'abord la même Baustelle, puis le même endroit (même code
//     postal ou même lieu), puis la même région. Un logement qu'on a dit
//     « nicht wieder » à la fin d'un séjour ne revient plus.
//
//  ⑤ LE BILAN. La décision a gardé sa prévision (la route tous les jours,
//     l'Unterkunft avec son aller et son retour, l'écart). Après le séjour,
//     on la compare au Tank réellement engagé sur la période et au coût réel
//     de l'Unterkunft. Le coût de la route « si on avait fait la route »
//     reste une prévision : on ne peut pas mesurer ce qui n'a pas eu lieu,
//     et la formule le dit.
//
//  RÈGLES : rien d'inventé (un prix inconnu reste inconnu, un séjour sans
//  prévision n'a pas d'écart) ; aucune adresse privée, seules les adresses
//  de Baustelle servent à dire « près de » ; l'app montre l'écart et ne
//  touche à aucun seuil.
// ============================================================
import { clean, euro, gleicherName } from "../../lib/format.js";
import { naehe } from "../../lib/geo.js"; import { baustellenAdresse } from "../../lib/baustellen-adresse.js";
import { rund2 } from "../kraftstoff/logic.js";
import { missionTank } from "./tankgeld.js";

const NAEHE_RANG = Object.freeze({ gleiche_baustelle: 0, gleicher_ort: 1, region: 2 });
export const NAEHE_TEXT = Object.freeze({
  gleiche_baustelle: "gleiche Baustelle", gleicher_ort: "gleicher Ort", region: "gleiche Region",
});

const aktiv = (e) => e && !e.zurueckgenommen;

/** Le prix par nuit qu'une décision a payé ou prévu : le coût de l'offre
 *  divisé par ses nuits. Sans l'un des deux, `null`. */
export function preisProNachtAus(e) {
  const k = Number(e && e.kostenEuro), n = Number(e && e.naechte);
  if (!(e && e.kostenEuro != null && Number.isFinite(k) && k > 0 && Number.isFinite(n) && n > 0)) return null;
  return rund2(k / n);
}

/** La proximité entre une Baustelle passée et la Baustelle du besoin. Même
 *  nom : la même. Sinon les adresses de Baustelle (jamais un domicile) par
 *  la règle PLZ de lib/geo.js ; « fern » ou inconnu : pas une proposition. */
export function naeheZwischen(bsAlt, bsNeu, baustellenAdr = {}) {
  if (clean(bsAlt) && gleicherName(bsAlt, bsNeu)) return "gleiche_baustelle";
  const a = clean(baustellenAdresse(baustellenAdr || {}, clean(bsAlt))), b = clean(baustellenAdresse(baustellenAdr || {}, clean(bsNeu)));   // MOD-1111 (n°399)
  if (!a || !b) return null;
  const n = naehe(a, b).stufe;
  return n === "nah" ? "gleicher_ort" : (n === "mittel" ? "region" : null);
}

const schluesselVon = (e) => clean(e.unterkunftId) || clean(e.angebotName).toLowerCase();

/** Les logements déjà utilisés près de `baustelle`, du plus proche et du
 *  plus sûr au moins sûr. Un logement se reconnaît à sa maison (nos propres
 *  Unterkünfte) ou à son nom d'offre. Le dernier retour fait foi : « nicht
 *  wieder » l'écarte, même si un séjour plus ancien était bon. */
export function bekannteUnterkuenfte({ entscheidungen = [], baustelle = "", baustellenAdr = {} } = {}) {
  const gruppen = new Map();
  for (const e of entscheidungen || []) {
    if (!aktiv(e) || clean(e.wahl) !== "unterkunft" || !clean(e.angebotName)) continue;
    const k = schluesselVon(e);
    (gruppen.get(k) || gruppen.set(k, []).get(k)).push(e);
  }
  const out = [];
  for (const liste of gruppen.values()) {
    const sortiert = [...liste].sort((a, b) =>
      (clean(b.bis) || clean(b.von)).localeCompare(clean(a.bis) || clean(a.von)));
    const mitUrteil = sortiert.find((e) => e.rueckblick && typeof e.rueckblick.wieder === "boolean");
    const wieder = mitUrteil ? mitUrteil.rueckblick.wieder : null;
    if (wieder === false) continue;
    const naeheStufen = sortiert.map((e) => naeheZwischen(e.baustelle, baustelle, baustellenAdr)).filter(Boolean);
    if (!naeheStufen.length) continue;
    const naeheBest = naeheStufen.sort((a, b) => NAEHE_RANG[a] - NAEHE_RANG[b])[0];
    const letzte = sortiert[0];
    const mitPreis = sortiert.find((e) => preisProNachtAus(e) != null) || null;
    out.push({
      schluessel: schluesselVon(letzte),
      name: clean(letzte.angebotName), quelle: clean(letzte.quelle), lien: clean(letzte.lien),
      unterkunftId: clean(letzte.unterkunftId) || null,
      preisProNacht: mitPreis ? preisProNachtAus(mitPreis) : null,
      preisVom: mitPreis ? (clean(mitPreis.geprueftAm) || clean(mitPreis.von)) : "",
      letzterAufenthalt: clean(letzte.bis) || clean(letzte.von),
      anzahl: sortiert.length, naehe: naeheBest, wieder,
      notiz: mitUrteil ? clean(mitUrteil.rueckblick.notiz) : "",
    });
  }
  return out.sort((a, b) => (NAEHE_RANG[a.naehe] - NAEHE_RANG[b.naehe])
    || ((b.wieder === true) - (a.wieder === true))
    || b.letzterAufenthalt.localeCompare(a.letzterAufenthalt));
}

// ------------------------------------------------------------
//  ⑤ LE BILAN.
// ------------------------------------------------------------
/** La prévision que la décision garde, tirée du dossier affiché au moment
 *  du choix : le Tank réel d'un jour s'il est connu, sinon la règle de
 *  trajet. Sans montant de route, pas de prévision (`null`). */
export function prognoseAusDossier(d, unterkunftEuro = null) {
  if (!d) return null;
  let pendeln = null, anAbreise = null, quelle = null;
  if (d.tank && d.tank.bekannt) { pendeln = d.tank.pendelnEuro; anAbreise = d.tank.anAbreiseEuro; quelle = "tank"; }
  else if (d.fahrt && d.fahrt.betrag != null) {
    pendeln = d.fahrt.betrag; anAbreise = d.anAbreise ? d.anAbreise.betrag : null; quelle = "regel";
  }
  if (pendeln == null) return null;
  const u = Number(unterkunftEuro);
  const uOk = unterkunftEuro != null && Number.isFinite(u) && u >= 0;
  const mit = uOk ? rund2(u + (anAbreise || 0)) : null;
  return { pendelnEuro: rund2(pendeln), anAbreiseEuro: anAbreise == null ? null : rund2(anAbreise),
    unterkunftEuro: uOk ? rund2(u) : null, mitUnterkunftEuro: mit,
    ersparnisEuro: mit == null ? null : rund2(pendeln - mit), quelle,
    tage: d.tageInFolge ? d.tageInFolge.laenge : null };
}

/** Le bilan d'UNE décision. `fertig` : l'Unterkunft est à l'étape
 *  « beendet », ou la route a dépassé sa date de fin. Avant, on ne compare
 *  pas : un séjour en cours n'a pas encore coûté ce qu'il coûtera. */
export function istBilanz({ entscheidung = null, anfragen = [], weeks = [], heute = "" } = {}) {
  const e = entscheidung;
  if (!aktiv(e)) return null;
  const wahl = clean(e.wahl);
  if (wahl !== "unterkunft" && wahl !== "fahrt") return null;
  const bis = clean(e.bis).slice(0, 10) || clean(e.von).slice(0, 10);
  const fertig = wahl === "unterkunft" ? clean(e.schritt) === "beendet" : (!!bis && !!heute && bis < heute);
  const p = e.prognose && typeof e.prognose === "object" ? e.prognose : null;
  const m = missionTank({ anfragen, weeks, maId: e.mitarbeiterId || "", maName: e.mitarbeiterName || "",
    baustelle: e.baustelle, entscheidung: { ...e, wahl: "unterkunft" } });
  const tankIst = m.freigegebenEuro;
  if (wahl === "fahrt") {
    const plan = p ? p.pendelnEuro : null;
    return { art: "fahrt", fertig, prognose: p, tankIstEuro: tankIst,
      abweichungEuro: plan == null ? null : rund2(tankIst - plan),
      text: plan == null ? "keine Prognose gespeichert"
        : `Tank geplant ${euro(plan)} · bezahlt ${euro(tankIst)}` };
  }
  // ============================================================
  //  BUGS-947 · S197-8 — LA CHAÎNE VIDE PASSAIT POUR UN COÛT DE ZÉRO.
  //
  //  `Number("")` vaut 0, et 0 est fini : un `istUnterkunftEuro` à "" (le
  //  champ du Rückblick laissé vide, ou un enregistrement d'avant) passait
  //  le test et devenait un coût RÉEL de 0 €, source « ist ». Le logement
  //  était alors compté gratuit, l'économie réelle s'en trouvait gonflée du
  //  prix entier du séjour, et la ligne affirmait tenir ce chiffre du
  //  TERRAIN. Le repli sur `kostenEuro` — le prix de l'offre, ce qu'on sait
  //  vraiment — ne se déclenchait jamais.
  //
  //  Une absence n'est pas un zéro : "" et `null` disent tous deux « non
  //  renseigné », et un vrai 0 saisi (un logement offert par le client)
  //  reste un vrai 0.
  //
  //  16.10 — ET UN CHAMP D'ESPACES EST LA MÊME ABSENCE. Mon premier jet ne
  //  comparait qu'à la chaîne vide ; `Number("   ")` vaut 0 lui aussi, et
  //  un champ où l'homme a laissé une espace rouvrait très exactement le
  //  même trou. Mon propre banc l'a trouvé. On coupe donc les blancs avant
  //  de juger, une fois pour toutes les écritures du vide.
  // ============================================================
  const istRoh = e.istUnterkunftEuro;
  const istGesagt = istRoh != null && String(istRoh).trim() !== ""
    && Number.isFinite(Number(istRoh));
  const uIst = istGesagt
    ? Number(istRoh) : (e.kostenEuro != null ? Number(e.kostenEuro) : null);
  const uQuelle = istGesagt ? "ist" : (e.kostenEuro != null ? "angebot" : null);
  const istGesamt = uIst == null ? null : rund2(uIst + tankIst);
  const ersparnisIst = p && istGesamt != null ? rund2(p.pendelnEuro - istGesamt) : null;
  const geplant = p ? p.ersparnisEuro : null;
  return {
    art: "unterkunft", fertig, prognose: p, tankIstEuro: tankIst,
    unterkunftIstEuro: uIst == null ? null : rund2(uIst), unterkunftQuelle: uQuelle,
    istGesamtEuro: istGesamt, ersparnisGeplantEuro: geplant, ersparnisIstEuro: ersparnisIst,
    abweichungEuro: geplant != null && ersparnisIst != null ? rund2(ersparnisIst - geplant) : null,
    text: !p ? "keine Prognose gespeichert"
      : `Ersparnis geplant ${geplant == null ? "unbekannt" : euro(geplant)}`
        + ` · tatsächlich ${ersparnisIst == null ? "unbekannt" : euro(ersparnisIst)}`
        + ` (tägliche Fahrt bleibt eine Schätzung: ${euro(p.pendelnEuro)})`,
  };
}

/** Le bilan de tous les séjours TERMINÉS, avec une prévision. */
export function bilanzGesamt(bilanzen = []) {
  const uk = (bilanzen || []).filter((b) => b && b.fertig && b.art === "unterkunft"
    && b.ersparnisGeplantEuro != null && b.ersparnisIstEuro != null);
  const fa = (bilanzen || []).filter((b) => b && b.fertig && b.art === "fahrt" && b.abweichungEuro != null);
  const summe = (xs, f) => rund2(xs.reduce((s, x) => s + f(x), 0));
  return {
    unterkunft: { anzahl: uk.length, geplantEuro: summe(uk, (b) => b.ersparnisGeplantEuro),
      istEuro: summe(uk, (b) => b.ersparnisIstEuro) },
    fahrt: { anzahl: fa.length, mehrAlsGeplantEuro: summe(fa, (b) => b.abweichungEuro) },
  };
}
