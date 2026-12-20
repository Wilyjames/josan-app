// ============================================================
//  V2 · ZIEL · infoWert.js (compte 3, K-INFO-WERT, 19.12.2026) — CE QUE VAUT UNE INFORMATION QUI MANQUE (concept 8.1 l.587 :
//  « la proposition la plus utile peut être la demande d'information qui départagera réellement les solutions » ; E1-303).
//  Clé concept:v2_info_wert_1219, AUS par défaut (lecteur `infoWertAn`) ; aucun écran ne l'importe encore.
//   · Pour chaque dépendance NON confirmée des variantes (une personne, un véhicule, un lit, une location à confirmer) :
//     « wenn ja » = la variante qui gagne aujourd'hui (les autres hypothèses tenant) ; « wenn nein » = la recherche refaite SANS
//     cette ressource (zielSuche, copie de calcul) puis classée par le même ordre (abwaegen, même `vorrang`).
//     → « Diese Auskunft entscheidet » si une AUTRE variante gagne (ou plus aucune) ; « ändert die Variante » si la même variante
//       gagne avec une autre couverture ou un autre coût ; sinon « ohne Einfluss ».
//   · Un PRIX manquant compte s'il départage les deux premières variantes (critère « Kosten ») ET ne manque que d'un côté
//     (un poste sans prix commun aux deux ne les sépare pas) : « Preis nicht festgelegt », jamais un prix inventé.
//   · État non lu ou sans engagement → « nicht gelesen » (aucun calcul).
//   · Les questions du mandat marquées « entscheidet » (mandat.js) sont reprises telles quelles (non recalculées).
//   · Les ressources sont nommées par leur rôle et leur site (« eine Verstärkung (SI) für A »), JAMAIS par un identifiant.
//  Rien n'est écrit ni réservé ; zielSuche et abwaegen ne sont pas modifiés. PUR : importe seulement le lot ziel (règle reinheit de ziel) ;
//  la carte des clés est passée par l'appelant.
// ============================================================
import { zielSuche, ANALYSE_MAX } from "./varianten.js";
import { abwaegen, VORRANG_STANDARD } from "./abwaegung.js";

export const INFO_WERT_SCHALTER = "concept:v2_info_wert_1219";
/** La clé, lue dans la carte PASSÉE par l'appelant (ziel reste pur : aucun import hors de v2) ; sans carte → AUS. */
export const infoWertAn = (karte = null) => { try { return typeof karte === "function" && karte(INFO_WERT_SCHALTER) === true; } catch { return false; } };

const HEBEL_TEXT = { verstaerkung: "eine Verstärkung", miete: "ein Mietfahrzeug", intern: null };
const TYP_TEXT = { person: "eine Person", fahrzeug: "ein Fahrzeug", bett: "ein Bett", artikel: "Material" };
const minuten = (v) => (v && v.volumen && Number.isFinite(v.volumen.minuten) ? v.volumen.minuten : 0);
const stunden = (m) => `${String(Math.round((m / 60) * 10) / 10).replace(".", ",")} Std.`;

/** Le libellé d'une ressource, sans identifiant : rôle (levier ou type), fonctions, sites admis. */
export function ressourceText(r) {
  if (!r || typeof r !== "object") return "eine Ressource";
  const e = r.eigenschaften || {};
  const wer = (e.hebel === "miete" && r.typ !== "fahrzeug" ? "eine Miete" : HEBEL_TEXT[e.hebel]) || TYP_TEXT[r.typ] || "eine Ressource";
  const fn = Array.isArray(e.funktionen) && e.funktionen.length ? ` (${e.funktionen.join(", ")})` : "";
  const wo = Array.isArray(e.zulaessig) && e.zulaessig.length ? ` für ${e.zulaessig.join(", ")}` : "";
  return `${wer}${fn}${wo}`;
}

const sieger = (E, vorrang) => {
  if (!E || !Array.isArray(E.varianten) || !E.varianten.length) return null;
  const a = abwaegen(E, { vorrang });
  const key = a.reihenfolge[0].key;
  return { v: E.varianten.find((x) => x.key === key), abw: a };
};
const gleich = (a, b) => !!a && !!b && a.key === b.key && minuten(a) === minuten(b)
  && JSON.stringify([...(a.abgedeckt || [])].sort()) === JSON.stringify([...(b.abgedeckt || [])].sort())
  && (a.kosten && a.kosten.summe) === (b.kosten && b.kosten.summe);

/**
 * @param mandat, zustand  les mêmes entrées que zielSuche (lues, jamais modifiées)
 * @param o.vorrang        l'ordre choisi par le décideur (abwaegung.js) ; défaut : la proposition 8.2
 * @param o.suche          la recherche à utiliser (porte ziel-haus-1219 : `sucheFuer()` côté écran) ; défaut `zielSuche` lui-même = octet identique
 * @returns { gemessen, text, sieger, fragen: [{ art, frage, wennJa, wennNein, wirkung, entscheidet, verlustMinuten, text }], nuetzlichste, hinweise, schreibt }
 */
export function infoWert(mandat = {}, zustand = {}, { vorrang = VORRANG_STANDARD, suche = zielSuche } = {}) {
  if (!zustand || !Array.isArray(zustand.engagements) || !Array.isArray(zustand.ressourcen) || !zustand.engagements.length)
    return { gemessen: false, text: "nicht gelesen", sieger: null, fragen: [], nuetzlichste: null, hinweise: [], schreibt: false };
  let E;
  try { E = suche(mandat, zustand); } catch { E = null; }
  const s = sieger(E, vorrang);
  if (!s) return { gemessen: false, text: "nicht messbar: keine Variante berechnet", sieger: null, fragen: [], nuetzlichste: null, hinweise: [], schreibt: false };
  const ressourcen = Array.isArray(zustand.ressourcen) ? zustand.ressourcen : [];
  const nachId = new Map(ressourcen.map((r) => [r.id, r]));
  const offen = [...new Set(E.varianten.flatMap((v) => v.abhaengigkeiten || []))].sort();
  const hinweise = [];
  if (offen.length > ANALYSE_MAX) hinweise.push(`${ANALYSE_MAX} von ${offen.length} offenen Abhängigkeiten nachgerechnet; die übrigen sind nicht bewertet.`);
  const fragen = [];
  for (const id of offen.slice(0, ANALYSE_MAX)) {
    const name = ressourceText(nachId.get(id));
    let ohne;
    try { ohne = sieger(suche(mandat, { ...zustand, ressourcen: ressourcen.filter((r) => r.id !== id) }, { analyse: false }), vorrang); } catch { ohne = null; }
    const nein = ohne ? ohne.v : null;
    const verlust = Math.max(0, minuten(s.v) - minuten(nein));
    const wirkung = !nein || nein.key !== s.v.key ? "entscheidet" : gleich(nein, s.v) ? "ohne_einfluss" : "aendert";
    const neinText = nein ? `„${nein.titel}“${verlust ? ` (${stunden(verlust)} weniger)` : ""}` : "keine tragfähige Variante";
    fragen.push({ art: "bestaetigung", frage: `Wird ${name} bestätigt?`, wennJa: `„${s.v.titel}“`, wennNein: neinText, wirkung,
      entscheidet: wirkung === "entscheidet", verlustMinuten: verlust,
      text: wirkung === "entscheidet" ? `Diese Auskunft entscheidet: wenn ja „${s.v.titel}“, wenn nein ${neinText}.`
        : wirkung === "aendert" ? `Ändert die Variante: „${s.v.titel}“ bleibt vorne, aber anders besetzt oder zu anderen Kosten.`
          : "Ohne Einfluss auf die Wahl." });
  }
  // un prix manquant, s'il départage les deux premières (critère Kosten de l'ordre choisi)
  const erster = s.abw.vergleiche[0];
  if (erster && /Kosten/.test(erster.kriterium || "")) {
    const a = E.varianten.find((x) => x.key === erster.vorne); const b = E.varianten.find((x) => x.key === erster.hinten);
    // K-INFO-WERT-ECHT (remarque A3) : `vorne` ou `hinten` sans variante → aucune question de prix (jamais `undefined.titel`)
    if (a && b) {
      // un poste sans prix présent dans LES DEUX variantes ne peut pas les départager : seuls comptent ceux d'un seul côté
      const ids = (v) => new Set(((v && v.kosten && v.kosten.fehlt) || []).map((x) => x && x.id));
      const ia = ids(a); const ib = ids(b);
      const fehlt = [...ia].filter((x) => !ib.has(x)).concat([...ib].filter((x) => !ia.has(x)));
      if (fehlt.length) fragen.push({ art: "preis", frage: "Welcher Preis gilt für die noch nicht bepreisten Posten?", wennJa: "Preis nicht festgelegt", wennNein: "Preis nicht festgelegt",
        wirkung: "entscheidet", entscheidet: true, verlustMinuten: 0,
        text: `Diese Auskunft entscheidet: der fehlende Preis trennt „${a.titel}“ und „${b.titel}“ (Preis nicht festgelegt).` });
    }
  }
  for (const f of (E.mandat && E.mandat.fragen) || []) if (f && f.entscheidet) {
    fragen.push({ art: "auftrag", frage: f.text, wennJa: null, wennNein: null, wirkung: "entscheidet", entscheidet: true, verlustMinuten: 0, text: `Aus dem Auftrag: ${f.text}` });
  }
  const RANG = { entscheidet: 0, aendert: 1, ohne_einfluss: 2 };
  fragen.sort((x, y) => RANG[x.wirkung] - RANG[y.wirkung] || y.verlustMinuten - x.verlustMinuten || x.frage.localeCompare(y.frage, "de"));
  const n = fragen.filter((f) => f.entscheidet).length;
  return {
    gemessen: true, sieger: { key: s.v.key, titel: s.v.titel }, fragen, nuetzlichste: fragen.find((f) => f.entscheidet) || null, hinweise,
    text: !fragen.length ? `Keine offene Auskunft: „${s.v.titel}“ hängt an keiner unbestätigten Annahme.`
      : n ? `${n === 1 ? "Eine Auskunft entscheidet" : `${n} Auskünfte entscheiden`} zwischen den Varianten; heute vorne: „${s.v.titel}“.`
        : `Keine offene Auskunft ändert die Wahl; heute vorne: „${s.v.titel}“.`,
    schreibt: false,
  };
}
