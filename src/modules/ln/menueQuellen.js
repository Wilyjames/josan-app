// ============================================================
//  01.10.2026 · CLAUSE 305 (mission MENU-305) : LES SOURCES DU
//  LEISTUNGSNACHWEIS POUR LES PASTILLES DU MENU.
//
//  le propriétaire : « les menu n ont pas de notification..c est pas normal », puis
//  « les menus c est incomplet..les notifications st manquantes ». La pastille
//  « ln » du menu compte par `zaehlerFuerMenue` sur le monde `menueWelt` de la
//  coque ; ce monde ne portait que `lnFehlt`, et les huit autres sources des
//  règles du Leistungsnachweis s'y taisaient.
//
//  CE FICHIER NE COMPTE RIEN UNE SECONDE FOIS. Les six sources du Postfach
//  viennent de `postfachLage.js#useLnPostfachQuellen`, la composition même de
//  l'écran du Postfach et du cockpit GF ; l'escalade des refus vient de
//  `management.js#eskalierteLn`, la fonction que les deux cockpits appellent
//  déjà. Une seule source était sans producteur nulle part :
//  `lnKorrekturAngefordert`. Elle naît ici, pure.
//
//  TROIS ÉTATS. `null` dit « pas lu » ; une liste, vide ou pleine, dit « lu ».
//  Le combinateur du menu (`lnMenueQuellen`) traduit `null` en `undefined`,
//  pour que `weltFuerKoordination` laisse la clé ABSENTE et que la file écrive
//  « nicht gemessen ». Aucun zéro par défaut, aucun repli sur un objet vide.
//
//  CE FICHIER EST PUR : aucune I/O, aucune horloge.
// ============================================================
import { eskalierteLn } from "./management.js";
import { normDokument, D_KORREKTUR, D_ANGENOMMEN, Z_ARCHIVIERT } from "../../lib/dokument/objekt.js";
import { korrekturAnfrageAusEntscheidung, KORREKTUR_ANFRAGE_ART } from "../../lib/dokument/vertrauen.js";
import { istLeistungsnachweisVorlage } from "../../lib/lnwVordruck.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les deux arts de demande qui vont VERS le manager (concept LN digital,
 *  §3.2 et §3.5). La demande du manager lui-même va dans l'autre sens, vers
 *  le terrain, et le choix du papier n'ouvre aucune tâche : ni l'une ni
 *  l'autre n'est la décision que la règle `ln_korrektur_angefordert` nomme
 *  (« Das Feld oder der Kunde hat eine Korrektur angefordert »). */
export const KORREKTUR_ZUM_MANAGER = Object.freeze([
  KORREKTUR_ANFRAGE_ART.FELD, KORREKTUR_ANFRAGE_ART.KUNDE,
]);

/**
 *  Les demandes de correction ENCORE OUVERTES d'un document, dans l'ordre où
 *  elles sont arrivées. `null` quand ce n'est pas un document lisible.
 *
 *  « OUVERTE » SE LIT COMME LA PORTE LA LIT (`ablage.js#korrekturAnfordern`,
 *  Q-B1 ⑥) : aucune acceptation de cette version n'est venue APRÈS elle. Une
 *  décision ne s'efface pas ; la demande se ferme par ce qui la suit.
 *  `vertrauen.js#korrekturAnfragenOffen` ne regarde pas l'acceptation (il
 *  sert l'écran du document, qui montre l'histoire entière) : on ne le
 *  réutilise donc pas pour compter ce qui attend encore.
 */
export function offeneKorrekturenZumManager(dokument) {
  const d = normDokument(dokument);
  if (!d) return null;
  const E = d.entscheidungen;
  const out = [];
  E.forEach((e, i) => {
    if (!e || e.art !== D_KORREKTUR) return;
    const a = korrekturAnfrageAusEntscheidung(e);
    if (!a || !KORREKTUR_ZUM_MANAGER.includes(a.art)) return;
    // Une demande posée sur une AUTRE version que celle-ci ne la concerne pas.
    if (a.version !== null && a.version !== d.version) return;
    const entschieden = E.slice(i + 1)
      .some((s) => s && s.art === D_ANGENOMMEN && s.version === d.version);
    if (!entschieden) out.push(a);
  });
  return out;
}

/**
 *  LA SOURCE `lnKorrekturAngefordert` (règle `ln_korrektur_angefordert`).
 *
 *  Un objet PAR DOCUMENT qui porte au moins une demande ouverte : c'est une
 *  décision du manager sur une version, pas une par cellule. La clé est
 *  l'identifiant du document (`id`), la même que celle des tâches du Postfach
 *  (`<règle>:<dossier>`).
 *
 *  DEUX CAS SONT DÉCIDÉS SANS ACCEPTATION, ET ILS SONT NOMMÉS :
 *   · la version a une SUITE (un document dont `vorgaenger` la nomme) : le
 *     manager a répondu en corrigeant, la demande vise un texte remplacé ;
 *   · le document est ARCHIVÉ : l'état final ne bouge plus
 *     (`ENDZUSTAENDE`), aucune acceptation ne peut plus venir, et le garder
 *     ouvert ferait une tâche que personne ne peut jamais finir.
 *
 *  @param {Array|null|undefined} dokumente la liste de `dokumentAblage.liste()`
 *  @returns {Array|null} `null` quand la liste n'a pas été lue.
 */
export function lnKorrekturAngefordertQuelle(dokumente) {
  if (!Array.isArray(dokumente)) return null;
  const docs = dokumente.map(normDokument).filter((d) => d && d.id);
  const mitNachfolger = new Set(docs.map((d) => d.vorgaenger).filter(Boolean));
  const out = [];
  for (const d of docs) {
    if (!istLeistungsnachweisVorlage(d.vorlage)) continue;
    if (d.zustand === Z_ARCHIVIERT || mitNachfolger.has(d.id)) continue;
    const offen = offeneKorrekturenZumManager(d);
    if (!offen || !offen.length) continue;
    const letzte = offen[offen.length - 1];
    out.push({
      id: d.id,
      // Le nom que l'écran montre : le chantier, sinon l'A-Nummer, sinon
      // l'identifiant. La même suite que `postfach.js#postfachQuellen`.
      title: d.baustelle || d.anr || d.id,
      baustelle: d.baustelle || "",
      // L'AUTEUR EST UNE PERSONNE : la porte refuse une demande sans
      // personne (`ohne_person`), et c'est son nom qui est ici.
      autor: txt(letzte.von),
      zeit: txt(letzte.am),
      grund: txt(letzte.grund),
      anfragen: offen.length,
      arten: [...new Set(offen.map((a) => a.art))],
    });
  }
  out.sort((a, b) => a.zeit.localeCompare(b.zeit) || a.id.localeCompare(b.id));
  return out;
}

/**
 *  LA SOURCE `lnAbgelehnt2x` (règle `ln_abgelehnt`), sous sa garde.
 *
 *  Les deux cockpits appellent `eskalierteLn(lnState || {}, …)` : un magasin
 *  non lu y devient « lu, aucune escalade ». Ici, un magasin qui n'est pas un
 *  objet n'est pas lu, et un seuil inconnu non plus : la file écrira
 *  « nicht gemessen ». Le RÉSULTAT, lui, est celui des cockpits, objet pour
 *  objet : les deux écrans et le menu disent le même fait.
 *
 *  @returns {Array|null}
 */
export function lnAbgelehntQuelle(lnState, schwelle) {
  if (!lnState || typeof lnState !== "object" || Array.isArray(lnState)) return null;
  const s = Number(schwelle);
  if (!Number.isFinite(s) || s <= 0) return null;
  return eskalierteLn(lnState, s);
}

/** Les noms des sources que le combinateur du menu rend, dans l'ordre des
 *  règles. Le banc de garde les relit pour savoir qui produit quoi. */
export const LN_MENUE_QUELLEN = Object.freeze([
  "lnLeistungOhneNachweis", "lnAbgelehnt2x",
  "lnScanOhneZuordnung", "lnFreigabeOhneEmpfaenger", "lnUnterschriftFehlt",
  "lnRuecklaufZuPruefen", "lnZuordnungAbweichung", "lnKorrekturAngefordert",
]);

const absentWennNull = (v) => (v === null ? undefined : v);

/**
 *  LE MONDE DU LEISTUNGSNACHWEIS POUR LE MENU, d'une seule composition.
 *
 *  `postfach` est ce que `useLnPostfachQuellen` rend (six clés, `undefined`
 *  tant qu'une requête n'a pas répondu) ; on le recopie TEL QUEL, sans le
 *  recalculer. `dokumente` est la liste lue de l'ablage (`undefined` tant
 *  qu'elle ne l'est pas), `lnState` le magasin du flux classique, `schwelle`
 *  le seuil d'escalade acté (`LN_ESKALATION_SCHWELLE`).
 *
 *  `lnFehlt` N'EST PAS ICI : la coque la pose déjà, et elle reste le repli de
 *  la règle `ln_fehlt` quand le radar (`lnLeistungOhneNachweis`) n'a pas été
 *  lu. Une source posée deux fois aurait deux écrivains.
 */
export function lnMenueQuellen({ postfach = null, dokumente, lnState = null, schwelle = null } = {}) {
  const p = postfach && typeof postfach === "object" ? postfach : null;
  const aus = (k) => (p && Object.prototype.hasOwnProperty.call(p, k) ? absentWennNull(p[k]) : undefined);
  return {
    lnLeistungOhneNachweis: aus("lnLeistungOhneNachweis"),
    lnAbgelehnt2x: absentWennNull(lnAbgelehntQuelle(lnState, schwelle)),
    lnScanOhneZuordnung: aus("lnScanOhneZuordnung"),
    lnFreigabeOhneEmpfaenger: aus("lnFreigabeOhneEmpfaenger"),
    lnUnterschriftFehlt: aus("lnUnterschriftFehlt"),
    lnRuecklaufZuPruefen: aus("lnRuecklaufZuPruefen"),
    lnZuordnungAbweichung: aus("lnZuordnungAbweichung"),
    lnKorrekturAngefordert: absentWennNull(lnKorrekturAngefordertQuelle(dokumente)),
  };
}
