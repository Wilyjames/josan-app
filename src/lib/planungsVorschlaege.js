// ============================================================
//  W4 · 29.09.2026 (clause 241 ④) — LES PROPOSITIONS DE L'ASSISTANT.
//
//  LE WORTLAUT : « meme le systeme e fonction de son style doit pouvoir lui
//  faire des propositions ».
//
//  CE QU'UNE PROPOSITION EST ICI : un OBJET, pas un geste. Elle porte ce
//  qu'il faudrait ecrire (`aenderungen`), ce qui la fonde (`basis`), sa
//  confiance (`vertrauen`) et, quand elle ne peut pas s'appliquer, le MOTIF
//  du refus. Elle n'ecrit rien. C'est l'ecran qui la fait passer par la
//  MEME porte que la saisie (`setP` / « 1-Klick einplanen »), avec
//  `darfEingeplantWerden` et le verrou du mois — et c'est le CLIC qui la
//  pose, jamais la machine.
//
//  LES QUATRE REGLES QUI COMMANDENT CE FICHIER.
//
//  ① SANS STYLE, AUCUNE PROPOSITION. Si `planungsstil` n'a pas atteint son
//     seuil, il ne sort d'ici qu'un AVERTISSEMENT qui le dit, avec son
//     compte. Fabriquer une « habitude » sur deux semaines, c'est inventer
//     une valeur — le neuvieme interdit de la charte.
//
//  ② LA PORTE EST INTERROGEE AVANT DE PROPOSER, ET SON REFUS EST RENDU. Une
//     proposition bloquee n'est pas CACHEE (ce serait le filtre silencieux
//     que le n°325 et le n°409 ont chasse deux fois) : elle s'affiche,
//     `anwendbar` est faux, et `gruende` porte le motif que la porte a
//     donne. L'ecran peut alors dire pourquoi le bouton refuse.
//
//  ③ UN REFUS SE SOUVIENT. `ctx.abgelehnt` est la liste des cles ecartees
//     pour cette semaine : l'assistant n'insiste pas. La cle est STABLE
//     (art + semaine + Kasten + jour + noms) pour qu'un refus survive a un
//     recalcul.
//
//  ④ AUCUN NOMBRE, AUCUN NOM DANS UNE CLE DE TRADUCTION. Les phrases sont
//     des cles allemandes nues ; les chantiers, les personnes et les comptes
//     voyagent A COTE, dans `daten` (regle S74 du 05.09). Une cle qui porte
//     un compte ne se retrouve jamais dans les cinq langues.
// ============================================================
import { clean, namensSchluessel } from "./format.js";
import { funktionsCode, normFunktion, funktionsKuerzel } from "./funktionen.js";
import { dayDate } from "./dates.js";
import { istStorniert } from "./istStorniert.js";
import { isSakraFn, maByName } from "./lohn.js";
import { darfEingeplantWerden } from "../modules/einsatzsteuerung/logic.js";
import { stilFuer, SCHWELLE_ANTEIL } from "./planungsstil.js";
import { logEreignis } from "./verlauf.js";

export const VORSCHLAG_ART = {
  STAMMTEAM: "stammteam",
  SAKRA: "sakra_wie_sonst",
  LUECKE: "luecke_funktion",
  PERSON: "person_wie_sonst",
  WARNUNG: "warnung",
};

/** Les motifs de non-application, hors porte de droit. Ceux de la porte
 *  gardent leurs propres codes (`SPERRE.*`) : on ne les recopie pas. */
export const HINDERNIS = {
  MONAT: "monat_abgeschlossen",
  KEIN_PLATZ: "keine_zeile",
  NUR_LESEN: "nur_lesen",
};

/** L'ordre dans lequel les familles se presentent. Une fonction nommee sans
 *  personne est le trou le plus urgent ; un Sakra manquant est le plus
 *  dangereux ; le reste est du confort. */
const ART_RANG = {
  [VORSCHLAG_ART.LUECKE]: 0,
  [VORSCHLAG_ART.SAKRA]: 1,
  [VORSCHLAG_ART.STAMMTEAM]: 2,
  [VORSCHLAG_ART.PERSON]: 3,
  [VORSCHLAG_ART.WARNUNG]: 4,
};

const norm = (s) => namensSchluessel(clean(s));

/** Le jour porte-t-il une Schicht ? Meme condition que `weekEinsaetze`. */
function tagBesetzt(b, d) {
  const D = (b.days && b.days[d]) || {};
  return !!(clean(D.uhrzeit) || clean(D.kunde) || clean(D.anr) || clean(b.titles && b.titles[d]));
}

/** La personne effective d'une cellule — `abgerechnet` prime (woche.js 966). */
function zeilenName(pd) {
  const z = pd || {};
  return clean(z.abgerechnet) || clean(z.gemeldet);
}

/** La cle stable d'une proposition. Elle ne contient AUCUNE date d'horloge :
 *  recalculee demain sur la meme semaine, elle doit valoir la meme chose,
 *  sinon un refus memorise ne retrouverait plus sa proposition. */
export function vorschlagSchluessel(v) {
  const x = v || {};
  const namen = ((x.daten && x.daten.namen) || []).map(norm).sort().join(",");
  return [x.art || "?", x.weekTag || "", x.bi == null ? "-" : x.bi, x.d == null ? "-" : x.d,
    x.daten && x.daten.funktion ? funktionsCode(x.daten.funktion) : "", namen].join("|");
}

/** Le Mitarbeiter derriere un nom de cellule, resolu comme partout ailleurs. */
const maVon = (sd, name) => maByName(sd, name) || null;

/** La porte, posee une fois par proposition. Elle n'est jamais REJUGEE ici :
 *  on lui demande, on garde sa reponse entiere. */
function tuerFragen(ctx, name, datum, funktion) {
  const sd = ctx.sd || ctx.stammdaten || {};
  if (!ctx.tuerKontext) return { erlaubt: true, gruende: [], gefragt: false };
  const r = darfEingeplantWerden(maVon(sd, name), { datum, funktion, name }, ctx.tuerKontext) || {};
  return { erlaubt: !!r.erlaubt, gruende: r.gruende || [], gefragt: true };
}

/** Une proposition, formee une fois pour toutes. */
function bauen({ art, weekTag, bi, d, titelSchluessel, erklaerungSchluessel, daten,
  aenderungen, vertrauen, basis, gruende, hindernis }) {
  const v = {
    art, weekTag, bi, d,
    titelSchluessel,
    erklaerungSchluessel,
    daten: daten || {},
    aenderungen: aenderungen || [],
    // `null` et non 0 : « je n'ai pas de base pour chiffrer » ne s'ecrit pas
    // comme « aucune confiance ».
    vertrauen: vertrauen == null ? null : Math.max(0, Math.min(1, vertrauen)),
    basis: basis || null,
    gruende: gruende || [],
    hindernis: hindernis || null,
    anwendbar: !(gruende && gruende.length) && !hindernis && !!(aenderungen && aenderungen.length),
  };
  v.schluessel = vorschlagSchluessel(v);
  return v;
}

// ------------------------------------------------------------
//  LES PROPOSITIONS D'UN JOUR
// ------------------------------------------------------------
/** Ce que l'assistant propose pour CE jour de CETTE semaine, selon le style.
 *
 *  `ctx` : { sd|stammdaten, tuerKontext, monatGesperrt(datum)->bool,
 *            abgelehnt: [cles], nurLesen: bool, nurBlock: bi|null }
 *
 *  Rend TOUJOURS un tableau (jamais `null`) : une semaine sans Schicht ce
 *  jour-la rend `[]`, et c'est un fait, pas un refus de lecture. */
export function vorschlaege(week, tag, stil, ctx = {}) {
  const out = [];
  if (!week) return out;
  const d = Number(tag);
  if (!Number.isInteger(d) || d < 0 || d > 6) return out;
  const sd = ctx.sd || ctx.stammdaten || {};
  const weekTag = clean(week.tag);
  const datum = dayDate(week.monday, d);
  const monatZu = typeof ctx.monatGesperrt === "function" ? !!ctx.monatGesperrt(d, datum) : false;
  const abgelehnt = new Set((ctx.abgelehnt || []).filter(Boolean).map(String));
  const nurLesen = !!ctx.nurLesen;

  const bloecke = (week.blocks || []).map((b, bi) => ({ b, bi }))
    .filter((x) => x.b && tagBesetzt(x.b, d))
    .filter((x) => ctx.nurBlock == null || x.bi === ctx.nurBlock);

  // FAUTE-A2-plan-11 : qui est déjà planifié CE JOUR sur un AUTRE Kasten
  // (jour non annulé) n'est pas proposé ici — comme l'assistant (tuerLage).
  const tagNamen = (week.blocks || []).map((b) => {
    const s = new Set();
    const D = (b && b.days && b.days[d]) || {};
    if (!b || !tagBesetzt(b, d) || istStorniert(D.status)) return s;
    for (const p of (b.pers || [])) {
      const pd = (p && p.perDay && p.perDay[d]) || null;
      const nm = pd ? zeilenName(pd) : "";
      if (nm) s.add(norm(nm));
    }
    return s;
  });

  for (const { b, bi } of bloecke) {
    const anderswo = new Set();
    tagNamen.forEach((s, i) => { if (i !== bi) for (const n of s) anderswo.add(n); });
    const titel = clean((b.titles && (b.titles[d] || b.titles.find(Boolean))) || "");
    const kunde = clean(((b.days && b.days[d]) || {}).kunde);
    // Le style du CHANTIER d'abord, celui du KUNDE en repli — et l'ecran le
    // dit : une habitude de client n'est pas une habitude de site.
    const ortStil = stilFuer(stil, titel) || null;
    const kundenStil = ortStil ? null : (stilFuer(stil, kunde, { kunde: true }) || null);
    const quelle = ortStil || kundenStil;
    const quelleArt = ortStil ? "baustelle" : (kundenStil ? "kunde" : null);

    // L'etat du jour : qui est deja la, quelles lignes sont ouvertes.
    const zeilen = (b.pers || []);
    const belegt = new Set();
    const offeneZeilen = [];      // funktion posee, aucun nom
    const leereZeilen = [];       // ni fonction ni nom
    let hatSakra = false;
    zeilen.forEach((p, pi) => {
      const pd = (p && p.perDay && p.perDay[d]) || null;
      if (!pd) return;
      const nm = zeilenName(pd);
      const fn = normFunktion(pd.funktion);
      if (nm) {
        belegt.add(norm(nm));
        if (isSakraFn(fn)) hatSakra = true;
        return;
      }
      if (clean(fn)) offeneZeilen.push({ pi, funktion: fn });
      else leereZeilen.push({ pi });
    });

    // ------------------------------------------------------------
    //  ① SANS STYLE, ON LE DIT, ET C'EST TOUT CE QU'ON DIT.
    // ------------------------------------------------------------
    if (!stil || !stil.erkannt || !quelle) {
      out.push(bauen({
        art: VORSCHLAG_ART.WARNUNG, weekTag, bi, d,
        titelSchluessel: "Kein Stil erkennbar",
        erklaerungSchluessel: !stil || !stil.erkannt
          ? "Zu wenige vergangene Wochen — der Assistent schlägt nichts vor, statt etwas zu erfinden."
          : "Für diese Baustelle und diesen Kunden gibt es noch keine Vergangenheit im Plan.",
        daten: { baustelle: titel, kunde,
          wochen: (stil && stil.stichprobe && stil.stichprobe.wochen) || 0,
          schwelle: (stil && stil.schwelle) || 0 },
        aenderungen: [], vertrauen: null, basis: null, gruende: [], hindernis: null,
      }));
      continue;
    }

    const basisVon = (p) => ({ wochen: p ? p.wochen : 0, vonWochen: quelle.wochen, art: quelleArt });

    /** Ou poser un nom : la premiere ligne OUVERTE de cette fonction, sinon
     *  une ligne vide (la fonction s'y pose avec le nom), sinon une ligne
     *  NEUVE — exactement ce que fait « 1-Klick einplanen ».
     *
     *  `ref` EST LE CONTRAT DE LA LIGNE, et il a coute un banc rouge. Une
     *  pose sur une ligne neuve tient DEUX ecritures (la fonction, puis le
     *  nom) : sans un nom de ligne partage, l'integrateur voit deux fois
     *  `pi: null` et cree DEUX lignes — la fonction sur l'une, le nom sur
     *  l'autre, et personne n'est planifie. `zeileRef` est stable a
     *  l'interieur d'une proposition : l'integrateur le resout UNE fois, en
     *  creant la ligne au premier passage. */
    //  DEFAUT S078-3 — LA PLACE REND AUSSI LA FONCTION QU ELLE PORTE.
    //  Sans fonction demandee, `platzFuer` prend N IMPORTE QUELLE ligne
    //  ouverte — y compris la ligne du Sakra. La porte etait alors
    //  interrogee SANS fonction, donc elle laissait passer, et la carte s
    //  affichait « applicable » ; a l application, `setP` repose la question
    //  AVEC la fonction REELLE de la ligne et refuse. Personne n atterrissait
    //  dans la ligne du Sakra, et l ecran avait promis le contraire : une
    //  carte trompeuse, exactement la panne JOSAN-P1-022 retournee. La place
    //  dit donc quelle fonction elle porte, et c est CELLE-LA qu on demande.
    const platzFuer = (funktion, benutzt) => {
      const code = funktionsCode(funktion);
      const passend = offeneZeilen.find((z) => !benutzt.has(z.pi) && (!code || funktionsCode(z.funktion) === code));
      if (passend) {
        return { pi: passend.pi, neueZeile: false, funktionSetzen: false,
          ref: `pi:${passend.pi}`, funktion: passend.funktion };
      }
      const leer = leereZeilen.find((z) => !benutzt.has(z.pi));
      if (leer) return { pi: leer.pi, neueZeile: false, funktionSetzen: true, ref: `pi:${leer.pi}`, funktion };
      // Une ligne NEUVE n'a pas encore d'index : son nom se fabrique dans
      // `aenderungenFuer`, a partir de la personne — unique dans une
      // proposition, puisqu'une personne n'y figure qu'une fois.
      return { pi: null, neueZeile: true, funktionSetzen: true, ref: "", funktion };
    };

    /** Les ecritures d'une pose : la fonction quand la ligne ne l'a pas, puis
     *  le nom et son identifiant. L'ordre compte — `setP` sur « gemeldet »
     *  interroge la porte AVEC la fonction de la ligne. */
    const aenderungenFuer = (platz, funktion, name) => {
      const ma = maVon(sd, name);
      const ref = platz.neueZeile ? `neu:${name}` : platz.ref;
      const a = [];
      if (platz.funktionSetzen && clean(funktion)) {
        a.push({ bi, pi: platz.pi, d, feld: "funktion", wert: normFunktion(funktion), maId: "",
          neueZeile: platz.neueZeile, zeileRef: ref });
      }
      a.push({ bi, pi: platz.pi, d, feld: "gemeldet", wert: name, maId: (ma && ma.id) || "",
        neueZeile: platz.neueZeile, zeileRef: ref });
      return a;
    };

    const benutzt = new Set();
    const vorgeschlagen = new Set();

    const anbieten = ({ art, name, funktion, person, titelSchluessel, erklaerungSchluessel, extraDaten }) => {
      if (!name || belegt.has(norm(name)) || anderswo.has(norm(name)) || vorgeschlagen.has(norm(name))) return null;
      const platz = platzFuer(funktion, benutzt);
      // S078-3 : la porte se demande avec la fonction de la LIGNE visee.
      const tuer = tuerFragen(ctx, name, datum, clean(platz.funktion) || funktion);
      const hindernis = nurLesen ? HINDERNIS.NUR_LESEN : (monatZu ? HINDERNIS.MONAT : null);
      const v = bauen({
        art, weekTag, bi, d,
        titelSchluessel, erklaerungSchluessel,
        daten: { baustelle: titel, kunde, namen: [name], funktion: funktion || "",
          funktionKurz: funktion ? funktionsKuerzel(funktionsCode(funktion)) : "",
          wochen: person ? person.wochen : 0, vonWochen: quelle.wochen,
          quelle: quelleArt, ...(extraDaten || {}) },
        aenderungen: aenderungenFuer(platz, funktion, name),
        vertrauen: person ? person.anteil : null,
        basis: basisVon(person),
        gruende: tuer.gruende,
        hindernis,
      });
      if (abgelehnt.has(v.schluessel)) return null;
      // La place n'est reservee que si la proposition tient debout : une
      // proposition bloquee par la porte ne doit pas manger la ligne libre
      // de la suivante.
      if (v.anwendbar && platz.pi != null) benutzt.add(platz.pi);
      vorgeschlagen.add(norm(name));
      out.push(v);
      return v;
    };

    // ------------------------------------------------------------
    //  ② LES TROUS DE FONCTION — le plus urgent.
    // ------------------------------------------------------------
    for (const z of offeneZeilen) {
      const code = funktionsCode(z.funktion);
      const kandidaten = (code && quelle.jeFunktion && quelle.jeFunktion[code]) || [];
      const ueblich = kandidaten.find((p) => p.anteil != null && p.anteil >= SCHWELLE_ANTEIL
        && !belegt.has(norm(p.name)) && !anderswo.has(norm(p.name)) && !vorgeschlagen.has(norm(p.name)));
      if (!ueblich) {
        out.push(bauen({
          art: VORSCHLAG_ART.WARNUNG, weekTag, bi, d,
          titelSchluessel: "Funktion ohne Namen",
          erklaerungSchluessel: "Für diese Funktion gibt es auf dieser Baustelle keine übliche Besetzung.",
          daten: { baustelle: titel, kunde, funktion: z.funktion,
            funktionKurz: funktionsKuerzel(code), namen: [],
            wochen: quelle.wochen, vonWochen: quelle.wochen, quelle: quelleArt },
          aenderungen: [], vertrauen: null, basis: basisVon(null), gruende: [], hindernis: null,
        }));
        continue;
      }
      anbieten({
        art: VORSCHLAG_ART.LUECKE, name: ueblich.name, funktion: z.funktion, person: ueblich,
        titelSchluessel: "Offene Funktion wie sonst besetzen",
        erklaerungSchluessel: "Diese Person hatte diese Funktion hier in den meisten Wochen.",
      });
    }

    // ------------------------------------------------------------
    //  ③ LE SAKRA — la seule proposition qui touche a la securite.
    // ------------------------------------------------------------
    if (!hatSakra && quelle.sakra && quelle.sakra.anteil != null && quelle.sakra.anteil >= SCHWELLE_ANTEIL) {
      const s = quelle.sakra;
      if (!belegt.has(norm(s.name)) && !anderswo.has(norm(s.name)) && !vorgeschlagen.has(norm(s.name))) {
        anbieten({
          art: VORSCHLAG_ART.SAKRA, name: s.name, funktion: "150 SA", person: s,
          titelSchluessel: "Sakra wie sonst",
          erklaerungSchluessel: "Dem Team fehlt ein Sakra — diese Person stellt ihn hier meistens.",
        });
      } else if (belegt.has(norm(s.name)) || anderswo.has(norm(s.name))) {
        // DEFAUT S078-4 — LE SAKRA MANQUANT NE SE DISAIT PLUS DU TOUT.
        // Quand la Sakra habituelle est connue (`anteil >= seuil`) mais DEJA
        // OCCUPEE sur ce Kasten ce jour-la — posee sur une autre fonction —,
        // la garde interne refusait la carte et la branche `else` du dessous,
        // celle qui porte l avertissement, ne s executait pas : l equipe
        // partait sans Sakra et RIEN ne le disait. C est la seule proposition
        // qui touche a la securite, donc la seule ou un silence coute une voie
        // ferree. L avertissement se pose ici, avec le MEME libelle (aucun
        // texte neuf n entre dans ce fichier).
        //
        // On ne le pose PAS quand une carte precedente propose deja cette
        // personne (`vorgeschlagen`) : la place du Sakra est alors offerte, et
        // crier qu elle manque serait un faux manque — la faute exactement
        // inverse.
        out.push(bauen({
          art: VORSCHLAG_ART.WARNUNG, weekTag, bi, d,
          titelSchluessel: "Kein Sakra im Team",
          erklaerungSchluessel: "Es ist keine übliche Sakra-Besetzung bekannt — der Assistent schlägt niemanden vor.",
          daten: { baustelle: titel, kunde, namen: [], wochen: quelle.wochen, vonWochen: quelle.wochen,
            quelle: quelleArt },
          aenderungen: [], vertrauen: null, basis: basisVon(null), gruende: [], hindernis: null,
        }));
      }
    } else if (!hatSakra && !(quelle.sakra && quelle.sakra.anteil >= SCHWELLE_ANTEIL)) {
      out.push(bauen({
        art: VORSCHLAG_ART.WARNUNG, weekTag, bi, d,
        titelSchluessel: "Kein Sakra im Team",
        erklaerungSchluessel: "Es ist keine übliche Sakra-Besetzung bekannt — der Assistent schlägt niemanden vor.",
        daten: { baustelle: titel, kunde, namen: [], wochen: quelle.wochen, vonWochen: quelle.wochen,
          quelle: quelleArt },
        aenderungen: [], vertrauen: null, basis: basisVon(null), gruende: [], hindernis: null,
      }));
    }

    // ------------------------------------------------------------
    //  ④ LES PERSONNES HABITUELLES, UNE A UNE…
    // ------------------------------------------------------------
    const kern = ((quelle.stammteam && quelle.stammteam.namen) || [])
      .map((n) => (quelle.personen || []).find((p) => norm(p.name) === norm(n)))
      .filter(Boolean);
    // CE QUI MANQUE SE MESURE SUR LE PLAN, PAS SUR LES CARTES DEJA POSEES.
    // Premiere version : `fehlend` ecartait aussi ceux qu'une carte
    // precedente proposait deja (le Sakra, un trou de fonction). Mesure au
    // banc : « Stammteam übernehmen » rendait alors DEUX noms sur trois, et
    // l'Einsatzleiter qui cliquait « reprendre l'équipe » n'obtenait pas
    // l'equipe. Un geste qui promet un tout et livre une partie est pire
    // qu'un geste absent.
    //
    // Les deux listes ne sont donc pas la meme : le GESTE GROUPE couvre tout
    // ce qui manque au plan ; les CARTES INDIVIDUELLES ne doublent jamais une
    // personne deja proposee ailleurs (elle a deja sa carte, avec son motif).
    const fehlend = kern.filter((p) => !belegt.has(norm(p.name)) && !anderswo.has(norm(p.name)));

    // …ET L'EQUIPE D'UN SEUL GESTE, quand il en manque au moins deux. A un
    // seul absent, la proposition groupee serait le doublon exact de la
    // proposition individuelle : deux cartes pour un meme geste.
    if (fehlend.length >= 2) {
      // Le geste groupe place SES lignes depuis zero : il s'applique seul,
      // et reserver les lignes qu'une autre carte vise le pousserait a
      // creer des lignes neuves pour rien.
      const benutztGruppe = new Set();
      const aend = [];
      const gruendeGruppe = [];
      for (const p of fehlend) {
        const funktion = ueblicheFunktion(quelle, p.name);
        const platz = platzFuer(funktion, benutztGruppe);
        if (platz.pi != null) benutztGruppe.add(platz.pi);
        aend.push(...aenderungenFuer(platz, funktion, p.name));
        // S078-3 : la porte se demande avec la fonction de la LIGNE visee.
        const tuer = tuerFragen(ctx, p.name, datum, clean(platz.funktion) || funktion);
        for (const g of tuer.gruende) gruendeGruppe.push({ ...g, name: p.name });
      }
      const vTeam = bauen({
        art: VORSCHLAG_ART.STAMMTEAM, weekTag, bi, d,
        titelSchluessel: "Stammteam übernehmen",
        erklaerungSchluessel: "Diese Personen arbeiten hier in den meisten Wochen zusammen.",
        daten: { baustelle: titel, kunde, namen: fehlend.map((p) => p.name),
          wochen: (quelle.stammteam && quelle.stammteam.wochen) || 0, vonWochen: quelle.wochen,
          quelle: quelleArt },
        aenderungen: aend,
        vertrauen: (quelle.stammteam && quelle.stammteam.vertrauen) != null ? quelle.stammteam.vertrauen : null,
        basis: { wochen: (quelle.stammteam && quelle.stammteam.wochen) || 0, vonWochen: quelle.wochen, art: quelleArt },
        gruende: gruendeGruppe,
        hindernis: nurLesen ? HINDERNIS.NUR_LESEN : (monatZu ? HINDERNIS.MONAT : null),
      });
      if (!abgelehnt.has(vTeam.schluessel)) out.push(vTeam);
    }

    for (const p of fehlend) {
      anbieten({
        art: VORSCHLAG_ART.PERSON, name: p.name, funktion: ueblicheFunktion(quelle, p.name), person: p,
        titelSchluessel: "Person wie sonst",
        erklaerungSchluessel: "Diese Person ist hier in den meisten Wochen eingeplant.",
      });
    }
  }

  return out.sort((a, b) => (ART_RANG[a.art] - ART_RANG[b.art])
    || ((b.vertrauen == null ? -1 : b.vertrauen) - (a.vertrauen == null ? -1 : a.vertrauen))
    || (a.bi - b.bi)
    || (a.schluessel < b.schluessel ? -1 : a.schluessel > b.schluessel ? 1 : 0));
}

/** La fonction dans laquelle CETTE personne travaille d'habitude SUR CE SITE.
 *  Inconnue, elle reste VIDE : poser « 100 SI » par defaut serait inventer
 *  une qualification, et la porte la jugerait sur une fonction fausse. */
function ueblicheFunktion(quelle, name) {
  const k = norm(name);
  let best = "", n = -1;
  for (const [code, liste] of Object.entries((quelle && quelle.jeFunktion) || {})) {
    const p = (liste || []).find((x) => norm(x.name) === k);
    if (p && p.wochen > n) { n = p.wochen; best = code; }
  }
  if (!best) return "";
  return normFunktion(`${best} ${funktionsKuerzel(best)}`);
}

// ------------------------------------------------------------
//  LA MEMOIRE DES REFUS — « aucune insistance »
// ------------------------------------------------------------
//  Un Einsatzleiter qui ecarte une proposition ne doit pas la revoir a
//  chaque ouverture du panneau. La memoire est PAR SEMAINE : une habitude
//  qu'on refuse le lundi d'une semaine peut etre la bonne la semaine
//  suivante — un refus permanent serait une decision qu'on n'a pas prise.
//
//  CES DEUX FONCTIONS SONT PURES, ET C'EST DELIBERE. Ou l'etat VIT (memoire
//  de session, stockage du navigateur, cle de magasin) est une decision
//  d'integration, pas une decision de ce module : une cle de magasin ici
//  ferait de ce fichier un ecrivain, avec la porte et la trace que cela
//  exige. L'integrateur tient l'objet et le passe en `ctx.abgelehnt`.
// ------------------------------------------------------------

/** Ce que l'appelant garde : `{ [weekTag]: [schluessel…] }`. */
export function ablehnungMerken(zustand, v, weekTag = null) {
  const x = v || {};
  const tag = clean(weekTag || x.weekTag);
  const schl = x.schluessel || vorschlagSchluessel(x);
  if (!tag || !schl) return zustand || {};
  const alt = (zustand && Array.isArray(zustand[tag])) ? zustand[tag] : [];
  if (alt.includes(schl)) return zustand || {};
  return { ...(zustand || {}), [tag]: [...alt, schl] };
}

/** Ce qu'on repasse a `vorschlaege` pour cette semaine-la. Une semaine
 *  inconnue rend `[]` — ici c'est juste : « rien n'a ete refuse » est un
 *  fait, pas une lecture manquee. */
export function abgelehnteFuer(zustand, weekTag) {
  const tag = clean(weekTag);
  const l = zustand && Array.isArray(zustand[tag]) ? zustand[tag] : [];
  return l.slice();
}

/** Le refus se reprend : rien n'est definitif, et l'ecran doit pouvoir le
 *  dire. Sans cette porte de retour, « ne plus proposer » serait la seule
 *  decision de ce panneau qu'on ne peut pas annuler. */
export function ablehnungZuruecknehmen(zustand, v, weekTag = null) {
  const x = v || {};
  const tag = clean(weekTag || x.weekTag);
  const schl = x.schluessel || vorschlagSchluessel(x);
  if (!tag || !schl || !zustand || !Array.isArray(zustand[tag])) return zustand || {};
  return { ...zustand, [tag]: zustand[tag].filter((s) => s !== schl) };
}

// ------------------------------------------------------------
//  CE QUE LE JOURNAL RETIENT
// ------------------------------------------------------------
/** La trace d'une proposition REPRISE. Elle s'ecrit au moment du clic, par
 *  l'ecran — jamais ici, jamais a la lecture : `vorschlaege` est pure et le
 *  reste, sinon ouvrir le panneau ecrirait dans le journal.
 *
 *  Ce qu'elle garde, et pourquoi : l'`art` et la `basis` (« 7 von 9 Wochen »)
 *  figent CE QUI a ete propose et SUR QUOI. Six mois plus tard, rejouer le
 *  style d'aujourd'hui repondrait a une question qu'on n'a pas posee — meme
 *  doctrine que `vorschlagFestschreiben` pour le bareme (U7.2).
 *
 *  Best-effort : une trace qui echoue n'annule pas une pose deja faite. */
export function vorschlagUebernommen(v, { wer = null, weekTag = null } = {}) {
  const x = v || {};
  return logEreignis({
    domaene: "einsatzsteuerung",
    aktion: "plan_vorschlag_uebernommen",
    ref: `${clean(weekTag || x.weekTag)}:${x.bi}:${x.d}`,
    details: {
      art: x.art || null,
      schluessel: x.schluessel || null,
      namen: (x.daten && x.daten.namen) || [],
      funktion: (x.daten && x.daten.funktion) || "",
      baustelle: (x.daten && x.daten.baustelle) || "",
      vertrauen: x.vertrauen == null ? null : x.vertrauen,
      basis: x.basis || null,
      wer: wer || null,
    },
  });
}
