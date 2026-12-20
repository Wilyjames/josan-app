// ============================================================
//  HOTFIX 14.12 (DOK, via AUTO-PLAN) — clé client `hotfix:abdeckung_1214`. Fiche : docs/schalter/hotfix-abdeckung-1214.md.
//
//  « Abdeckung der nächsten Wochen » disait « einsetzbar 0 » pour TOUT l'effectif : sous un profil Dispo qui ne lit pas
//  les pièces médicales (medizinVerdeckt), chaque (personne, jour à venir) attend le verdict du serveur
//  (planbar_medizinisch) ; tant qu'il n'est pas rendu, `maPlanbar` dit « wird geprüft » — planbar: false — et la
//  prévision le comptait comme une EXCLUSION (« Nachweis »). La carte ne se refaisait pas à l'arrivée des réponses.
//  Sous la clé (« an ») :
//   · un refus dont TOUS les motifs sont « nicht möglich » (wird geprüft, Prüfung nicht möglich, lecture tombée) n'exclut
//     plus : la personne est « unsicher » (UNSICHER.NACHWEIS_OFFEN), jamais comptée 0 ni comptée einsetzbar ;
//   · un dossier non lu (Verwaltung en chargement ou en erreur) est « unsicher », plus jamais « lu et vide » ;
//   · un effectif vide alors que le plan demande du monde : Stammdaten « nicht gelesen » ;
//   · la carte se refait quand le serveur répond ; elle dit ses unités (Personentage), sépare le déficit SÛR de
//     l'incertain, et nomme le motif dominant.
//  CAUSE RÉELLE (prod 14.12, comptes DOK) : la prévision exigeait AUSSI un titre dans le registre state:qualis (7 titres,
//  aucun SI / SA / MO LF) alors que les preuves sont les pièces Prüfung de la Verwaltung (65 SI, 34 SA valables et
//  contrôlées) → 100 % « Schein fehlt ». Sous la clé : une Prüfung valable et contrôlée au dossier, pour la fonction,
//  VAUT le Schein ; un registre sans titre pour la personne ne l'exclut plus, il la dit « unsicher » (SCHEIN_OFFEN).
//  Un titre EXPIRÉ sans Prüfung valable reste une exclusion (fait daté).
//  AUS (absente, « aus », autre valeur, carte illisible) : l'app d'aujourd'hui, bit pour bit.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { qualifikationFuer } from "./planungsAssistent.js";
import { funktionsSchluessel } from "./funktionen.js";
import { voraussetzungsFunktionen, dokumentPruefung } from "../modules/verwaltung/logic.js"; import { paarAn } from "./zwilling/paar1215.js"; import { chiffresEinsatzAn } from "./hotfixChiffresEinsatz1215.js";

export const HF_ABDECKUNG_SCHALTER = "hotfix:abdeckung_1214";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function hfAbdeckungAn() {
  try { return schalterAn(HF_ABDECKUNG_SCHALTER) === true; } catch { return false; }
}

/** Un verdict `maPlanbar` négatif dont chaque motif dit « la vérification n'a pas pu se faire » (ni fehlt, ni abgelaufen). */
export function nurNichtGeprueft(urteil) {
  const g = urteil && !urteil.planbar && Array.isArray(urteil.gruende) ? urteil.gruende : null;
  return !!g && g.length > 0 && g.every((x) => !!x && (x.nichtMoeglich === true || x.lesefehler === true));
}

/** Une ligne de la prévision (bedarfsprognose) ajoutée à sa semaine (abdeckung4Wochen) : le déficit SÛR
 *  (Bedarf − einsetzbar − unsicher), par fonction, et les Personentage par motif (exclus / unsicher). */
export function wocheSicherZaehlen(w, z) {
  const u = Array.isArray(z.unsicher) ? z.unsicher.length : Number(z.unsicher) || 0;
  const s = paarAn() && Number.isFinite(z.defizitSicher1215) ? z.defizitSicher1215 : Math.max(0, (Number(z.bedarf) || 0) - (Number(z.kapazitaet) || 0) - u);
  w.defizitSicher = (w.defizitSicher || 0) + s; if (paarAn() && z && z.detail && Number.isFinite(z.detail.geteilt)) w.geteilt = Math.max(w.geteilt || 0, z.detail.geteilt);
  if (!w.funktionenSicher) w.funktionenSicher = [];
  if (s > 0) {
    w.funktionenSicher.push({ funktion: z.funktionKurz || z.funktion, code: z.funktion || null, defizit: s });
    w.funktionenSicher.sort((a, b) => b.defizit - a.defizit);
  }
  const d = (z && z.detail) || {};
  w.nachGrund = { ...(w.nachGrund || {}) };
  if (chiffresEinsatzAn() && Array.isArray(d.ausgenommen)) {
    // hotfix:chiffres_einsatz_1215 : une personne absente un jour compte UNE fois par motif, pas une fois par fonction
    if (!w._aSeen) Object.defineProperty(w, "_aSeen", { value: new Set(), enumerable: false });
    for (const x of d.ausgenommen) {
      if (!x || !x.grund) continue;
      for (const tg of Array.isArray(x.tage) ? x.tage : []) { const k = `${x.grund}|${x.maId || x.name}|${tg}`; if (!w._aSeen.has(k)) { w._aSeen.add(k); w.nachGrund[x.grund] = (w.nachGrund[x.grund] || 0) + 1; } }
    }
  } else for (const [g, n] of Object.entries(d.nachGrund || {})) w.nachGrund[g] = (w.nachGrund[g] || 0) + (Number(n) || 0);
  w.unsicherGrund = { ...(w.unsicherGrund || {}) };
  for (const x of Array.isArray(d.unsicher) ? d.unsicher : []) {
    if (x && x.grund && paarAn()) { if (!w._uSeen) Object.defineProperty(w, "_uSeen", { value: new Set(), enumerable: false }); for (const tg of Array.isArray(x.tage) ? x.tage : []) { const k = `${x.grund}|${x.maId || x.name}|${tg}`; if (!w._uSeen.has(k)) { w._uSeen.add(k); w.unsicherGrund[x.grund] = (w.unsicherGrund[x.grund] || 0) + 1; } } } else if (x && x.grund) w.unsicherGrund[x.grund] = (w.unsicherGrund[x.grund] || 0) + (Array.isArray(x.tage) ? x.tage.length : 1);   // hotfix:machbarkeit_paar_1215 : une personne-jour une fois par motif
    // les personnes sans réponse sur leur disponibilité (« nicht erklärt ») : une entrée par personne, les jours cumulés
    if (x && x.grund === "verfuegbarkeit_nicht_erklaert") {
      if (!w.ohneRueckmeldung) w.ohneRueckmeldung = [];
      const k = x.maId || `name:${x.name}`;
      const da = w.ohneRueckmeldung.find((p) => p.k === k);
      const tage = Array.isArray(x.tage) ? x.tage : [];
      if (da) da.tage = [...new Set([...da.tage, ...tage])].sort(); else w.ohneRueckmeldung.push({ k, name: x.name || "", maId: x.maId || null, tage: [...new Set(tage)].sort() });
    }
  }
  return w;
}

/** Une pièce au dossier, d'un type exigé pour `code`, valable le jour `iso` et contrôlée (geprüft ou Bestandsschutz). */
export function pruefungDeckt(docs, dokumentTypen, code, iso) {
  if (!Array.isArray(docs) || !docs.length || !Array.isArray(dokumentTypen)) return false;
  const ks = funktionsSchluessel([code]);
  if (!ks.length) return false;
  const typen = new Set(dokumentTypen.filter((t) => t && !t.deletedAt && voraussetzungsFunktionen(t).some((k) => ks.includes(k))).map((t) => t.id));
  if (!typen.size) return false;
  return docs.some((d) => d && !d.deletedAt && typen.has(d.typId)
    && (!d.ablaufAm || String(d.ablaufAm).slice(0, 10) >= String(iso || "").slice(0, 10)) && dokumentPruefung(d) === "geprueft");
}

/** Le Schein d'une personne pour une fonction, ce jour-là, sous la clé :
 *  « ja » (registre ou Prüfung au dossier), « abgelaufen » (titre expiré, aucune Prüfung valable), « offen » (rien au
 *  registre, aucune Prüfung valable : pas un verdict sur la personne), « unbekannt » / « ungelesen » comme avant. */
export function scheinLage(qualis, ma, maId, code, datum, iso, docs, dokumentTypen) {
  const s = qualifikationFuer(qualis, ma && ma.name, code, datum, maId);
  if (s !== "fehlt" && s !== "abgelaufen") return s;
  if (pruefungDeckt(docs, dokumentTypen, code, iso)) return "ja";
  return s === "fehlt" ? "offen" : s;
}
