// ============================================================
//  LA CORRECTION À LA MAIN DU LEISTUNGSNACHWEIS — 30.09.2026 · Wortlaut 263 ②.
//
//  CE QUE PROPRIETAIRE A DIT : « apres le leistungsnachweis soit vorbeireiten dans
//  l application , le Leistungsnachweismanager avant l envoie au Sakra ( ou a
//  qui de droit ) peut le modifier manuellement ou l ajuster selon la realite
//  sur le terrain », puis « une fois que le leistungsnachweis a ete vorbereitet
//  par l app..le leistungsnachweis manager peut modifier manuellement toutes
//  les infos » (30.09.2026, vers 17h40).
//
//  CE FICHIER EST PUR. Il ne lit ni n'écrit rien : il dit CE QUI se corrige sur
//  un document, en croisant le GABARIT (quelles colonnes existent, lesquelles
//  appartiennent au bureau du donneur d'ordre) et l'OBJET (ce que le document
//  porte aujourd'hui, et ce qui le gèle). La porte est
//  `dokumentAblage.korrigieren` (ablage.js), l'écran est `LnwBearbeiten.jsx`,
//  et les deux lisent CE fichier — jamais leur propre copie de la règle.
//
//  ============================================================
//  CE QUI NE SE CORRIGE PAS, ET POURQUOI CHAQUE REFUS PORTE SON MOTIF.
//
//  ① LES COLONNES DU BUREAU. Le formulaire InfraGO le crie lui-même :
//     « *** Im Büro auszufüllen!!! *** », et la clause 238 ② le tranche — « là
//     où la colonne SVS, et NK ça doit rester vide … tu retires ça ». Ces
//     colonnes portent `art: "frei"` sur le gabarit. Le manager ne les remplit
//     pas davantage que le moteur : ce ne sont pas ses cases.
//  ② LA COLONNE « Unterschrift Mitarbeiter » du FWD (repère 10 du manuel) :
//     chaque salarié signe SA ligne de sa main. Elle porte `art: "frei"` elle
//     aussi, et tombe donc sous la même règle, sans seconde liste.
//  ③ LA LIGNE VIDE APRÈS CHAQUE JOUR (règle 4 des trois manuels, clause 230) :
//     c'est une ligne du vordruck, pas un oubli. `zelleSetzen` (objekt.js) la
//     refuse sur la LIGNE ; ici on ne la propose même pas à l'écriture.
//  ④ UN CONTENU DÉJÀ ATTESTÉ. Dès qu'une zone est signée — dans l'app
//     (Wortlaut 260) ou par une pièce de retour —, la fiche ne se réécrit plus :
//     la correction passe par une VERSION NEUVE, reliée, vierge de signatures.
//     Le refus le dit en toutes lettres, et l'écran offre le geste.
//  ⑤ CE N'EST PAS UN LEISTUNGSNACHWEIS. La clause 263 parle du LN. La
//     Checkliste et la Baustellenkontrolle ont leurs propres écrans et leurs
//     propres règles : `istLnwVorlage` le dit, et rien n'est deviné d'un
//     préfixe.
//
//  CE QUI SE CORRIGE, EN REVANCHE : tout le reste. Les champs de tête du
//  document, chaque champ de gestion de chaque feuille (`b<n>_…`), chaque
//  cellule de chaque `blatt<n>` — heures, pause, lettre de fonction, remarque,
//  colonnes de matériel — et la table du matériel de la Baustelle.
// ============================================================
import { istLnwVorlage } from "../lnwVordruck.js";
import { normGabarit } from "./pdf.js";
import {
  normDokument, dokumentFeld, dokumentZelle, refus,
  istEingefroren, inhaltGesperrt, F2_SCHICHTEN, zeilenIndex,
} from "./objekt.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** La couche de vérité d'une correction manuelle : le manager CONSTATE la
 *  réalité du terrain. Ce n'est plus le plan, ce n'est pas encore une pièce
 *  justificative — c'est « befund », la couche du milieu de F2. */
export const KORREKTUR_SCHICHT = "befund";

/** L'origine inscrite sur chaque valeur posée à la main. Elle voyage avec la
 *  valeur : un lecteur du document sait, champ par champ, ce qui vient du plan
 *  et ce que le Leistungsnachweis-Manager a corrigé. */
export const LN_MANAGER_HERKUNFT = "ln-manager";

/** Les deux formes d'une modification demandée par l'écran :
 *    { art: "feld",  feld, wert }
 *    { art: "zelle", tabelle, zeile, feld, wert }
 *  `wert` : une valeur, `""` (le manager déclare la case vide par règle) ou
 *  `null` (la case retourne à l'inconnu). Voir objekt.js#zelleSetzen. */
export const KORREKTUR_ART = Object.freeze({ FELD: "feld", ZELLE: "zelle" });

/** Le document est-il corrigeable À LA MAIN aujourd'hui ? `null` = oui,
 *  sinon un refus NOMMÉ, que l'écran montre au point du refus (S38). */
export function korrekturPruefen(gabarit, dokument) {
  const G = normGabarit(gabarit);
  const d = normDokument(dokument);
  if (!d) return refus("unbekanntes_dokument");
  if (!G || !istLnwVorlage(G.id)) return refus("kein_leistungsnachweis", { vorlage: (G && G.id) || null });
  if (istEingefroren(d)) return refus("eingefroren", { zustand: d.zustand });
  if (inhaltGesperrt(d)) return refus("inhalt_unterschrieben", { unterschriften: d.unterschriften.length });
  return null;
}

/** Une colonne se corrige-t-elle ? `art: "frei"` = non, et le refus dit
 *  laquelle des deux raisons (bureau du client, main du salarié) s'applique —
 *  le gabarit ne les distingue pas, la phrase reste donc la même pour les
 *  deux, et elle est vraie des deux. */
export function darfSpalteAendern(spalte) {
  if (!spalte || !txt(spalte.feld)) return refus("unbekannte_spalte", { feld: null });
  if (txt(spalte.art) === "frei") return refus("spalte_nicht_korrigierbar", { feld: txt(spalte.feld), label: txt(spalte.label) });
  return null;
}

/** Les sections « tabelle » du gabarit, avec leur clé. Une section sans clé de
 *  table n'est pas une table du document : elle ne se corrige pas. */
const tabellenAbschnitte = (G) =>
  (G && G.abschnitte ? G.abschnitte : []).filter((a) => txt(a.art) === "tabelle" && txt(a.tabelle));

/**
 *  LA CELLULE : le gabarit la connaît-il, et se corrige-t-elle ? `null` = oui.
 *  L'état du document (figé, signé) est jugé par `korrekturPruefen` ; la ligne
 *  vide par `zelleSetzen`. Ici on ne juge que le VORDRUCK.
 */
export function darfZelleAendern(gabarit, tabelle, feld) {
  const G = normGabarit(gabarit);
  const t = txt(tabelle);
  const a = tabellenAbschnitte(G).find((x) => txt(x.tabelle) === t) || null;
  if (!a) return refus("unbekannte_tabelle", { tabelle: t || null });
  const s = (a.spalten || []).find((c) => c && txt(c.feld) === txt(feld)) || null;
  if (!s) return refus("unbekannte_spalte", { tabelle: t, feld: txt(feld) || null });
  return darfSpalteAendern(s);
}

/** Le champ : le gabarit le connaît-il ? Les champs corrigeables sont ceux de
 *  la grille d'en-tête (`kopf`) et ceux des sections « felder » — c'est-à-dire
 *  tout ce que la feuille imprime hors tableau. */
export function darfFeldAendern(gabarit, feld) {
  const G = normGabarit(gabarit);
  const f = txt(feld);
  if (!f) return refus("kein_feldname");
  const alle = korrekturFelder(G);
  return alle.some((x) => x.feld === f) ? null : refus("unbekanntes_feld", { feld: f });
}

/**
 *  LES CHAMPS CORRIGEABLES, dans l'ordre de la feuille : d'abord la grille
 *  d'en-tête, puis chaque section « felder » (les champs de gestion de chaque
 *  feuille), chacun avec le titre de sa section pour que l'écran les groupe.
 */
export function korrekturFelder(gabarit) {
  const G = normGabarit(gabarit);
  if (!G) return [];
  const out = [];
  for (const k of G.kopf || []) {
    if (txt(k.feld)) out.push({ feld: txt(k.feld), label: txt(k.label) || txt(k.feld), abschnitt: "" });
  }
  for (const a of G.abschnitte || []) {
    if (txt(a.art) !== "felder") continue;
    for (const f of a.felder || []) {
      if (txt(f.feld)) out.push({ feld: txt(f.feld), label: txt(f.label) || txt(f.feld), abschnitt: txt(a.titel) });
    }
  }
  return out;
}

/**
 *  LE PLAN DE TRAVAIL DE L'ÉCRAN — ce qu'il montre, case par case, avec ce
 *  que le document porte aujourd'hui et d'où cela vient.
 *
 *  Rend `{ refus }` OU `{ felder, tabellen }` :
 *    felder   [{ feld, label, abschnitt, wert, bekannt, schicht, herkunft }]
 *    tabellen [{ tabelle, titel, spalten: [{ feld, label, ausrichtung, frei,
 *               grund }], zeilen: [{ zeile, leer, zellen: [{ feld, wert,
 *               bekannt, frei, schicht, herkunft }] }] }]
 *
 *  `wert` est la valeur BRUTE, jamais « zu ergänzen » : un champ de saisie
 *  prérempli avec le mot du manque ferait écrire ce mot dans le document.
 *  `bekannt` dit s'il y a une valeur ; l'écran affiche le manque à côté.
 */
export function korrekturPlan(gabarit, dokument) {
  const nein = korrekturPruefen(gabarit, dokument);
  if (nein) return { refus: nein };
  const G = normGabarit(gabarit);
  const d = normDokument(dokument);

  const felder = korrekturFelder(G).map((f) => {
    const w = dokumentFeld(d, f.feld);
    return { ...f, wert: w.bekannt ? String(w.wert) : "", bekannt: w.bekannt, schicht: w.schicht, herkunft: w.herkunft };
  });

  const tabellen = tabellenAbschnitte(G).map((a) => {
    const t = txt(a.tabelle);
    const spalten = (a.spalten || []).filter((c) => c && txt(c.feld)).map((c) => {
      const k = darfSpalteAendern(c);
      return {
        feld: txt(c.feld), label: txt(c.label) || txt(c.feld),
        ausrichtung: txt(c.ausrichtung) || "left",
        frei: !!k, grund: k ? k.text : null,
      };
    });
    // `null` (table jamais alimentée) et `[]` (alimentée, vide) ne disent pas
    // la même chose : `zeilen: null` le garde, et l'écran le dit.
    const roh = d.tabellen && Object.prototype.hasOwnProperty.call(d.tabellen, t) ? d.tabellen[t] : undefined;
    const zeilen = Array.isArray(roh)
      ? roh.map((r, i) => ({
        zeile: i,
        leer: !!(r && typeof r === "object" && r.leer === true),
        zellen: spalten.map((c) => {
          const z = dokumentZelle(d, t, i, c.feld);
          return {
            feld: c.feld, wert: z.bekannt ? String(z.wert) : "", bekannt: z.bekannt,
            frei: z.frei, schicht: z.schicht, herkunft: z.herkunft,
          };
        }),
      }))
      : null;
    return { tabelle: t, titel: txt(a.titel), spalten, zeilen };
  });

  return { felder, tabellen };
}

/**
 *  LA LISTE DES MODIFICATIONS, TRIÉE ET JUGÉE, avant la moindre écriture.
 *  Rend `{ refus }` au premier ordre impossible — un lot à moitié appliqué
 *  serait pire qu'un lot refusé —, sinon `{ aenderungen }` : les ordres
 *  normalisés, DANS L'ORDRE REÇU, et sans ceux qui ne changent rien.
 *
 *  UN LOT QUI NE CHANGE RIEN N'EST PAS UNE ERREUR : la porte n'écrit rien et
 *  le dit (`keine_aenderung`), comme `nachfuehren` rend « unveraendert ».
 */
export function korrekturPruefenAlle(gabarit, dokument, aenderungen) {
  const nein = korrekturPruefen(gabarit, dokument);
  if (nein) return { refus: nein };
  const d = normDokument(dokument);
  const liste = Array.isArray(aenderungen) ? aenderungen.filter(Boolean) : [];
  if (!liste.length) return { refus: refus("keine_aenderung") };
  const out = [];
  for (const a of liste) {
    const art = txt(a.art) || (txt(a.tabelle) ? KORREKTUR_ART.ZELLE : KORREKTUR_ART.FELD);
    const wert = a.wert === null ? null : (typeof a.wert === "string" ? a.wert.trim() : a.wert);
    if (art === KORREKTUR_ART.FELD) {
      const f = txt(a.feld);
      const k = darfFeldAendern(gabarit, f);
      if (k) return { refus: k };
      const jetzt = dokumentFeld(d, f);
      const alt = jetzt.bekannt ? String(jetzt.wert) : null;
      const neu = wert === null ? null : String(wert);
      if (alt === neu) continue;
      out.push({ art: KORREKTUR_ART.FELD, feld: f, wert: neu });
      continue;
    }
    if (art !== KORREKTUR_ART.ZELLE) return { refus: refus("unbekannte_aenderung", { art }) };
    const t = txt(a.tabelle);
    const f = txt(a.feld);
    const k = darfZelleAendern(gabarit, t, f);
    if (k) return { refus: k };
    const i = zeilenIndex(a.zeile); if (i === null) return { refus: refus("unbekannte_zeile", { tabelle: t, zeile: a.zeile === undefined ? null : a.zeile }) }; // n°48, fin de fichier
    const z = dokumentZelle(d, t, i, f);
    if (z.leer) return { refus: refus("leerzeile_bleibt_leer", { tabelle: t, zeile: i }) };
    const alt = z.bekannt ? String(z.wert) : (z.frei ? "" : null);
    const neu = wert === null ? null : String(wert);
    if (alt === neu) continue;
    out.push({ art: KORREKTUR_ART.ZELLE, tabelle: t, zeile: i, feld: f, wert: neu });
  }
  if (!out.length) return { refus: refus("keine_aenderung") };
  return { aenderungen: out };
}

/** La couche et l'origine d'une correction, en un seul endroit : la porte et
 *  l'écran les lisent, ils ne les recopient pas. */
export const korrekturHerkunft = Object.freeze({
  schicht: KORREKTUR_SCHICHT, herkunft: LN_MANAGER_HERKUNFT,
});

/** Témoin : la couche employée ici est bien l'une des trois de F2. Un jour où
 *  `F2_SCHICHTEN` changerait, ce fichier le dirait au premier banc. */
export const KORREKTUR_SCHICHT_GUELTIG = F2_SCHICHTEN.includes(KORREKTUR_SCHICHT);

// korrekturPruefenAlle — note du n°48 (l-revue-b, repliée en fin de fichier, règle de forme s-lib37) :
// ------------------------------------------------------------
//  l-revue-b (11.11.2026) · n°48 — LA LIGNE D'UN ORDRE DE CORRECTION.
//
//  Ceci lisait `Number(a.zeile)`. Or `Number("")`, `Number(null)`,
//  `Number(false)` et `Number([])` valent **0** : un ordre qui ne nommait PAS
//  sa ligne corrigeait la PREMIÈRE ligne de la feuille, sans un mot. Et c'est
//  une forme que ce module invite lui-même, puisque `art` est déduit de la
//  présence de `tabelle` : `{ tabelle, feld, wert }` est un ordre complet à ses
//  yeux. Mesuré sur un vrai FWD : « von = 07:30 » sans ligne écrivait les
//  heures de la ligne 0 — un salarié nommé, sur une feuille qui part chez le
//  donneur d'ordre. §6.1 (« un PDF déjà transmis reste retrouvable tel qu'il
//  est parti ») ne protège rien si la version suivante tire la mauvaise ligne.
//
//  Le juge est `zeilenIndex` (`objekt.js`) : UN SEUL corps pour les deux
//  lectures de la maison — celle qui prépare le lot (ici) et celle qui écrit
//  (`zelleSetzen`). Le refus porte le code que la maison a déjà : pas de texte
//  neuf, pas d'interrupteur AUS — un ordre sans ligne n'a jamais été un droit.
// ------------------------------------------------------------
