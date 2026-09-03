// ============================================================
//  Repository Durchführung — le constat de l'Einsatzplaner APRÈS la Schicht
//  (Wortlaut 24.07 : « le einsatzplaner doit pouvoir dire signifier a la fin
//  si le mitarbeiter a fait le schicht ou pas »).
//
//  Magasin : sidecar KV `state:durchfuehrung`, structure jumelle de
//  state:conf2 (Bestätigung) — { `${tag}_${name}`: { ts, schichten: {…} } }.
//  Un sidecar À PART, pas une extension de conf2 : promesse et constat sont
//  deux faits différents, et écrire dans conf2 ferait basculer des couleurs
//  de Bestätigung sur un événement qui n'en est pas une.
//
//  Conséquences d'un « nicht durchgeführt », en une seule action :
//   · le Mitarbeiter est PRÉVENU (ça touche sa paie — il ne doit pas le
//     découvrir sur sa fiche) et peut réagir ;
//   · la note de fiabilité enregistre l'absence (une seule fois — clé de
//     déduplication par Schicht) ;
//   · le calcul du salaire cesse de compter la Schicht (voir wirkungVon()).
//  Aucune de ces trois retombées ne doit faire échouer le constat lui-même.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { queryClient } from "../../data/queryClient.js";
import { setDurchfuehrung } from "../../lib/woche.js";
import { clean } from "../../lib/format.js";
import { herkunftFelder } from "../../lib/herkunft.js";
import { notificationsRepository } from "../notifications/repository.js";
import { notationRepository } from "../notation/repository.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { logEreignis } from "../../lib/verlauf.js";
import { korrekturPruefen } from "./abschluss.js";
// 03.09 (17 h 30) — LA CLOCHE DU CONSTAT NEGATIF PARLE SIX LANGUES. R10/A8
// avait nomme la dette : le texte etait ASSEMBLE en allemand hors `tt()` — la
// date et la Baustelle tombaient au MILIEU de la phrase, donc aucune de ses
// formes n existait comme litteral et le catalogue ne pouvait rien poser (ce
// commentaire ne recopie pas l ancienne chaine : les bancs A8 lisent le TEXTE
// de ce fichier). Les parties FIXES sont maintenant des clefs ; la date,
// la Baustelle et le motif restent des DONNEES entre elles. La cloche est
// ECRITE une fois et relue longtemps : on traduit A L ECRITURE, comme
// `verwaltung/repository.js` le fait pour ses cloches de documents.
import { tt } from "../../i18n.js";
import { DURCH_KEY, DURCH_QK, dwKey, DURCH_STATUS, grundLabel, ausfallGrundFehler } from "./logic.js";

/** Best-effort : une cloche muette ne doit jamais annuler le constat. */
async function melde(n) {
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[durchfuehrung] notification", e); }
}

// 02.09.2026, agents · « La cloche du constat négatif survit à son retrait »
// (étalon n°184). §11.1 : l'émetteur RETIRE sa cloche quand le fait est réglé.
// L'id est déterministe, donc l'émetteur sait toujours laquelle est la sienne —
// il n'a aucune excuse pour la laisser affirmer « Sie wird nicht vergütet » sur
// une Schicht que l'Einsatzplanung a rétablie. Best-effort comme `melde` :
// retirer une cloche ne fait pas échouer le constat.
const glockenId = (tag, schichtKey) => `durchfuehrung:${tag}:${schichtKey}`;
async function ziehGlockeZurueck(tag, schichtKey) {
  try { await notificationsRepository.zurueckziehen(glockenId(tag, schichtKey)); }
  catch (e) { console.warn("[durchfuehrung] Glocke zurückziehen", e); }
}

/** SCÉNARIO 1B, en un seul geste : la pénalité de fiabilité posée par un
 *  constat négatif part avec lui. Les DEUX portes du magasin l'appellent —
 *  une règle écrite dans une seule fuit par l'autre (doctrine S-072). */
async function nimmNoteZurueck(maId, tag, schichtKey) {
  if (!maId) return;
  try {
    await notationRepository.bewertungZuruecknehmen({
      mitarbeiterId: maId, quelle: "manuell", refId: `${tag}:${schichtKey}`,
    });
  } catch (e) { console.warn("[durchfuehrung] Bewertung zurücknehmen", e); }
}

/** Le jour ISO d'une ligne de travail. `arbeitsliste` pose un objet Date
 *  (logic.js:163), un appelant direct pose une chaîne « 2026-08-03 » : les
 *  deux formes arrivent ici, et §5.2 se juge sur le MOIS. Sans normalisation,
 *  `String(new Date(…))` rend « Mon Aug 03 2026 » et la garde du mois clos ne
 *  reconnaît plus rien (02.09.2026, agents — vu en réparant le geste de masse). */
const tagIso = (d) => (d instanceof Date
  ? (isNaN(d) ? "" : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`)
  : String(d || "").slice(0, 10));

/** Le constat change la PAIE : woche.js doit le connaître IMMÉDIATEMENT.
 *  Sans cela, l'effet n'arriverait qu'au prochain rafraîchissement (et pas du
 *  tout en démo, où le temps réel est coupé) — l'écran afficherait « nicht
 *  durchgeführt » pendant que le salaire continuerait de compter la Schicht. */
const anwenden = (state) => {
  try { setDurchfuehrung(state); } catch { /* hors app */ }
};

const invalidate = () => {
  try {
    queryClient.invalidateQueries({ queryKey: DURCH_QK });
    queryClient.invalidateQueries({ queryKey: ["notation"] });
  } catch { /* hors React */ }
};

/** §5.2 — le mois de cette Schicht est-il clôturé, et si oui, la correction
 *  est-elle recevable ? Rend `null` quand la question ne se pose pas : mois
 *  ouvert, ou date inconnue (on ne bloque pas sur ce qu'on ne sait pas —
 *  l'absence de donnée n'est pas une preuve de faute). */
export async function korrekturKontext({ schichtDatum, rolle, notiz, grundId } = {}) {
  const tag = String(schichtDatum || "").slice(0, 10);
  const monat = tag.slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(monat)) return null;
  let geschlossen;
  try { geschlossen = await abschlussRepository.istGeschlossen(monat); }
  catch { return null; } // magasin illisible : on ne transforme pas ça en refus
  if (!geschlossen) return null;
  // dernier jour du mois clos — la borne que lit korrekturPruefen
  const bis = new Date(Date.UTC(+monat.slice(0, 4), +monat.slice(5, 7), 0))
    .toISOString().slice(0, 10);
  return korrekturPruefen({
    rolle: clean(rolle).toLowerCase(),
    grund: clean(notiz) || grundLabel(grundId) || "",
    schichtDatum: tag, monatsabschlussBis: bis,
    betrifftGeld: true, // un constat de Durchführung commande toujours la paie
  });
}

const _durchfuehrungRepositoryRoh = {
  async list() { return sGet(DURCH_KEY, {}); },

  /** Constat pour UNE Schicht d'UN Mitarbeiter. `status` vaut 'durchgefuehrt',
   *  'nicht_durchgefuehrt' ou 'offen' (= retirer le constat).
   *
   *  §5.2 — TOUCHER UN MOIS CLÔTURÉ N'EST PLUS UNE CORRECTION ORDINAIRE.
   *  Ce constat commande la paie. Tant que le mois est ouvert, rien ne
   *  change : on constate, point. Une fois le mois fermé et payé, le
   *  retourner sans profil ni motif faisait diverger en silence le salaire
   *  versé et ce que l'app montre — c'est exactement ce que la clôture
   *  devait empêcher. Profil autorisé, motif, et la correction entre au
   *  Verlauf sous son nom : « späte Korrektur » ou « Nachtrag nötig ». */
  async setzen({ tag, name, maId, schichtKey, status, grundId, notiz, akteur, rolle,
    baustelle, datumLabel, schichtDatum }) {
    if (!tag || !name || !schichtKey) throw new Error("Schicht unvollständig");
    if (!DURCH_STATUS.includes(status)) throw new Error("Unbekannter Status");
    // S-072 : le motif se vérifie au point de passage unique, pas seulement à
    // l'écran — sinon la règle fuit par le premier autre appelant venu.
    const grundFehler = ausfallGrundFehler(status, grundId);
    if (grundFehler) throw new Error(grundFehler);
    // 02.09.2026, agents · « Le motif est validé NETTOYÉ et rangé BRUT — il perd
    // son nom en route ». Deux autorités sur la même donnée : la garde jugeait
    // `clean(grundId)` (logic.js:78) et le magasin écrivait la valeur brute, que
    // `grundLabel` compare ensuite à l'octet. « ␣krank␣ » passait donc la porte
    // et se rangeait illisible : Verlauf sans motif, cloche sans « Grund: … ».
    // UNE seule forme jugée, rangée et relue — celle que la garde a validée.
    const grund = clean(grundId);
    const korrektur = await korrekturKontext({ schichtDatum, rolle, notiz, grundId: grund });
    if (korrektur && !korrektur.erlaubt) throw new Error(korrektur.fehler.join(" · "));

    const S = await sGet(DURCH_KEY, {});
    const k = dwKey(tag, name);
    const alt = S[k] || { schichten: {} };
    const schichten = { ...(alt.schichten || {}) };
    const ts = new Date().toISOString();

    // 02.09.2026, agents · le magasin garde le MITARBEITER que le constat
    // désigne. Sans lui, la seconde porte (`alleDurchgefuehrt`, qui ne reçoit
    // que des lignes d'écran) ne saurait pas de QUI reprendre la pénalité
    // qu'un constat négatif a posée : elle laissait le −5 en place.
    const vorherEintrag = (alt.schichten && alt.schichten[schichtKey]) || null;
    const maIdEintrag = maId || (vorherEintrag && vorherEintrag.maId) || null;

    if (status === "offen") {
      delete schichten[schichtKey]; // retour à « rien constaté »
    } else if (status === "durchgefuehrt") {
      schichten[schichtKey] = {
        st: status, ts, akteur: akteur || "Einsatzplanung",
        grundId: "", notiz: clean(notiz) || "", maId: maIdEintrag,
        ...herkunftFelder(akteur, ts),
      };
    } else {
      schichten[schichtKey] = {
        st: status, ts, akteur: akteur || "Einsatzplanung",
        grundId: status === "nicht_durchgefuehrt" ? grund : "",
        notiz: clean(notiz) || "", maId: maIdEintrag,
        ...herkunftFelder(akteur, ts), // Wortlaut : nom + date, comme partout
      };
    }
    const neuState = { ...S, [k]: { ...alt, ts, schichten } };
    await sSet(DURCH_KEY, neuState);
    anwenden(neuState);

    // §5.2 : « nouvelle entrée Verlauf, correction tardive ou Nachtrag
    // IDENTIFIÉE ». Une correction sur un mois clos ne se noie pas dans les
    // constats ordinaires — elle porte son nom et ce qu'elle fait bouger.
    //
    // Test final 11.08 · DÉFAUT n°62 — CE JOURNAL ÉTAIT SOUS CONDITION.
    // L'appel vivait sous `if (korrektur)`. Or `korrekturKontext` renvoie
    // `null` dès que le mois n'est PAS clos : le cas ordinaire — celui de tous
    // les jours — n'entrait donc jamais au Verlauf. Mesuré en production :
    // constater « nicht durchgeführt » sur une Schicht a retiré 142,07 € d'une
    // paie, motif obligatoire saisi, et le Verlauf n'a pas bougé d'une ligne —
    // alors qu'il promet « jede Entscheidung der App steht hier ».
    //
    // Le constat de Durchführung COMMANDE LA PAIE (`betrifftGeld: true`, dix
    // lignes plus haut). Il se journalise TOUJOURS. La distinction reste : le
    // cas clos garde son nom `korrektur_<art>`, l'ordinaire prend le sien.
    const vorherSt = (vorherEintrag && vorherEintrag.st) || "offen";
    // 02.09.2026, agents · Q20 — « Deux fois le même constat = deux lignes au
    // Verlauf, dont une où rien ne change ». `vorherSt` était calculé et jamais
    // comparé à `status` : un double-clic sur « Speichern » (ou F5 puis même
    // saisie) écrivait une seconde ligne `nicht_durchgefuehrt →
    // nicht_durchgefuehrt`, une « décision » qui ne décide rien — et sur un
    // mois clos elle réclamait un Nachtrag pour un non-changement.
    // TRANCHÉ PAR WILFRID : bug franc — on ne journalise pas un no-op. Le
    // magasin et la cloche étaient déjà idempotents (même st, même grundId, id
    // de cloche déterministe) : la trace rejoint ses deux voisines.
    const neuEintrag = schichten[schichtKey] || null;
    const unveraendert = vorherSt === status && (status === "offen"
      || ((vorherEintrag.grundId || "") === ((neuEintrag && neuEintrag.grundId) || "")
        && (vorherEintrag.notiz || "") === ((neuEintrag && neuEintrag.notiz) || "")));
    if (!unveraendert) {
      try {
        await logEreignis({ domaene: "durchfuehrung",
          aktion: korrektur ? "korrektur_" + korrektur.art : "durchfuehrung_" + status,
          akteur: akteur || "Einsatzplanung",
          vorher: vorherSt, nachher: status,
          grund: clean(notiz) || grundLabel(grund) || null,
          ref: { tag, name, schichtKey, schichtDatum },
          details: korrektur
            ? { art: korrektur.art, wort: korrektur.wort,
              wirktAuf: korrektur.wirktAuf, hinweis: korrektur.hinweis }
            : { baustelle: baustelle || null, datum: datumLabel || null },
        });
      } catch (e) { console.warn("[durchfuehrung] Verlauf", e); }
    }

    if (status === "nicht_durchgefuehrt") {
      const wo = baustelle ? ` · ${baustelle}` : "";
      const wann = datumLabel ? ` (${datumLabel})` : "";
      const warum = [grundLabel(grund), clean(notiz)].filter(Boolean).join(" — ");
      if (maId) await melde({
        an: "ma:" + maId, typ: "schicht_nicht_durchgefuehrt", prioritaet: "wichtig",
        // id déterministe : re-constater le MÊME fait remplace la cloche au
        // lieu d'en empiler une nouvelle à chaque correction.
        id: glockenId(tag, schichtKey),
        titel: tt("Schicht als NICHT durchgeführt erfasst"),
        text: `${tt("Deine Schicht")}${wann}${wo} ${tt("wurde von der Einsatzplanung als nicht durchgeführt erfasst.")}`
          // 03.09.2026 — K-1730, la dette est PAYÉE avec une clef qui ne
          // collisionne pas. « Grund » seul est DÉJÀ pris au catalogue par un
          // autre sens (« Grund » → « Base », i18n.js) : le poser ici dirait
          // « Base : Krank gemeldet », un contresens mesuré. La clef porte
          // donc les DEUX-POINTS — « Grund: » — ce qui la distingue de
          // l'autre entrée et, tant que le catalogue ne l'a pas reçue, rend
          // par repli d'identité EXACTEMENT la chaîne d'hier : le rendu
          // allemand figé par les deux bancs hors propriété (n234, n183) ne
          // bouge pas d'un octet. Les cinq traductions partent dans
          // `i18n_manquant` (le catalogue est posé par la session).
          + (warum ? ` ${tt("Grund:")} ${warum}.` : "")
          + ` ${tt("Sie wird nicht vergütet")} — ${tt("melde dich bitte, wenn das nicht stimmt.")}`,
        // AUDIT 06.08 (JOSAN-P1-015) — c'était `{ tab: "unbest" }`. « unbest »
        // est un identifiant de vue DISPOSITION ; l'app Mitarbeiter n'a que
        // plan · stunden · chat · antr · material · profil. Le bouton
        // « Öffnen » de la cloche menait donc à un ÉCRAN BLANC, sans onglet
        // actif. Seule cible fautive sur 56 dans le dépôt.
        // La notification parle de SA Schicht : on l'envoie sur son plan.
        ziel: { tab: "plan" },
      });
      // Note de fiabilité : une seule fois par Schicht (refId = la clé).
      if (maId) {
        try {
          await notationRepository.bewertungEinmalig({
            mitarbeiterId: maId, quelle: "manuell", delta: -5,
            refTabelle: "durchfuehrung", refId: `${tag}:${schichtKey}`,
            notiz: `Schicht nicht durchgeführt${wo}${warum ? " — " + warum : ""}`,
            erstelltVon: akteur || "Einsatzplanung",
          });
        } catch (e) { console.warn("[durchfuehrung] Bewertung", e); }
      }
    }
    // SCÉNARIO 1B : le constat est RETIRÉ (erreur reconnue) ou remplacé par
    // « durchgeführt ». La pénalité de note doit partir avec lui, sinon le
    // Mitarbeiter reste puni pour une faute qui n'a pas eu lieu.
    //
    // 02.09.2026, agents · « La cloche du constat négatif survit à son retrait »
    // (n°184) : ce bloc ne défaisait qu'UNE moitié. La note revenait, la cloche
    // continuait d'affirmer « Sie wird nicht vergütet » sur une Schicht rendue
    // à la paie. Un orphelin qui survit à son parent. La cloche part aussi —
    // et sans maId, car l'id de la cloche ne dépend que de la Schicht.
    if (status !== "nicht_durchgefuehrt") {
      await nimmNoteZurueck(maIdEintrag, tag, schichtKey);
      if (vorherSt === "nicht_durchgefuehrt") await ziehGlockeZurueck(tag, schichtKey);
    }
    invalidate();
    return schichten[schichtKey] || null;
  },

  /** Constat en MASSE : « toutes les Schichten encore ouvertes ont bien eu
   *  lieu » — le cas courant, où seules les exceptions se saisissent à la main. */
  async alleDurchgefuehrt({ tag, eintraege = [], akteur }) {
    if (!tag || !eintraege.length) return { anzahl: 0, uebersprungen: [] };
    // §5.2 — un geste de masse ne peut pas porter de motif par Schicht : les
    // Schichten d'un mois CLOS en sortent, et on DIT lesquelles. Les laisser
    // passer en silence rendrait la clôture décorative ; les compter dans le
    // total ferait croire qu'elles ont été traitées.
    //
    // 03.09.2026, vague de rejeu · LA GARDE NE JUGEAIT QUE CE QU'ELLE SAVAIT
    // DATER. Le filtre portait sur `tagIso(e.datum).slice(0, 7)` : une ligne
    // SANS date exploitable (`datum` absent, vide, `new Date("x")`, ou une
    // chaîne qui n'est pas une date) rendait "" — un mois qui n'est dans aucun
    // ensemble, donc une ligne qui TRAVERSE la garde et se fait écrire
    // « durchgeführt » dans un mois fermé et payé, sans profil, sans motif,
    // sans correction nommée. Or ce geste de masse est celui qui ne PEUT pas
    // porter de motif par Schicht — c'est toute la raison de la garde.
    // Wortlaut (136), §5.2, VERBATIM : « et “Alle als durchgeführt” saute ces
    // Schichten EN LE DISANT — son compteur annonce ce qu'il fera vraiment,
    // pas ce qu'il aimerait faire. »
    // Ce qu'on ne sait pas dater ne se prouve donc pas hors d'un mois clos.
    // Mais l'absence de donnée n'est pas non plus une preuve de faute
    // (`korrekturKontext` l.86-89) : tant qu'AUCUN mois n'est fermé, il n'y a
    // rien à protéger et le geste de tous les jours ne change pas d'un pouce.
    // La ligne indatable n'est écartée que s'il existe au moins une clôture —
    // et elle est NOMMÉE dans `uebersprungen`, jamais perdue en silence :
    // `setzen`, ligne à ligne, reste la porte qui sait demander un motif.
    const monatVon = (e) => {
      const m = tagIso(e && e.datum).slice(0, 7);
      return /^\d{4}-\d{2}$/.test(m) ? m : "";
    };
    const geschlossen = new Set();
    for (const m of new Set(eintraege.map(monatVon).filter(Boolean))) {
      try { if (await abschlussRepository.istGeschlossen(m)) geschlossen.add(m); }
      catch { /* magasin illisible : on ne bloque pas */ }
    }
    let irgendeinerZu = false;
    if (eintraege.some((e) => !monatVon(e))) {
      try {
        const alle = await abschlussRepository.list();
        irgendeinerZu = Object.values(alle || {})
          .some((a) => a && a.status === "geschlossen");
      } catch { /* magasin illisible : on ne bloque pas */ }
    }
    const uebersprungen = eintraege.filter((e) => {
      const m = monatVon(e);
      return m ? geschlossen.has(m) : irgendeinerZu;
    });
    const zuSetzen = eintraege.filter((e) => !uebersprungen.includes(e));
    if (!zuSetzen.length) return { anzahl: 0, uebersprungen };
    const S = await sGet(DURCH_KEY, {});
    const neu = { ...S };
    const ts = new Date().toISOString();
    // 02.09.2026, agents · « Le geste de masse écrase un “nicht durchgeführt”
    // et laisse la pénalité de −5 » : la boucle réécrivait `durchgefuehrt` sur
    // tout ce qu'on lui donnait, sans jamais REGARDER l'état antérieur. Ce que
    // l'on écrase se retient donc ici, pour être défait plus bas — exactement
    // ce que fait le SCÉNARIO 1B de `setzen`. Le repository est le point de
    // passage unique (S-072) : la règle ne peut pas dépendre du filtre de
    // l'écran (`machbareOffene`), qui n'est qu'un appelant parmi d'autres.
    const gebucht = [];      // ce qui CHANGE — une décision, donc une trace
    const rueckgaengig = []; // les constats négatifs que ce geste dément
    for (const e of zuSetzen) {
      const k = dwKey(tag, e.name);
      const alt = neu[k] || { schichten: {} };
      const vorherEintrag = (alt.schichten || {})[e.schichtKey] || null;
      const vorherSt = (vorherEintrag && vorherEintrag.st) || "offen";
      const maIdEintrag = e.maId || (vorherEintrag && vorherEintrag.maId) || null;
      neu[k] = { ...alt, ts, schichten: { ...(alt.schichten || {}),
        [e.schichtKey]: { st: "durchgefuehrt", ts, akteur: akteur || "Einsatzplanung",
          grundId: "", notiz: "", maId: maIdEintrag, ...herkunftFelder(akteur, ts) } } };
      if (vorherSt !== "durchgefuehrt") gebucht.push({ e, vorherSt });
      if (vorherSt === "nicht_durchgefuehrt") rueckgaengig.push({ e, maId: maIdEintrag });
    }
    await sSet(DURCH_KEY, neu);
    anwenden(neu);

    // 02.09.2026, agents · « Le constat de MASSE n'entre jamais au Verlauf ».
    // La règle est écrite vingt lignes plus haut, payée par le défaut n°62 :
    // le constat de Durchführung COMMANDE LA PAIE, il se journalise TOUJOURS.
    // Elle n'avait été posée que dans `setzen` ; ce bouton-ci remettait trois
    // salaires à compter sans une ligne de journal (famille (iii), comme le
    // n°239). UNE trace par Schicht — c'est par Schicht que la paie bouge.
    // Q20 vaut ici aussi : une Schicht DÉJÀ « durchgeführt » ne décide rien.
    for (const { e, vorherSt } of gebucht) {
      try {
        await logEreignis({ domaene: "durchfuehrung", aktion: "durchfuehrung_durchgefuehrt",
          akteur: akteur || "Einsatzplanung",
          vorher: vorherSt, nachher: "durchgefuehrt", grund: null,
          ref: { tag, name: e.name, schichtKey: e.schichtKey,
            schichtDatum: tagIso(e.datum) || null },
          details: { baustelle: e.baustelle || null, datum: tagIso(e.datum) || null,
            // ce qui distingue ce geste : il a été pris en lot, pas ligne à ligne
            sammelbestaetigung: true, anzahl: zuSetzen.length },
        });
      } catch (err) { console.warn("[durchfuehrung] Verlauf (Sammel)", err); }
    }
    // … et ce que le démenti doit emporter : la note ET la cloche.
    for (const { e, maId } of rueckgaengig) {
      await nimmNoteZurueck(maId, tag, e.schichtKey);
      await ziehGlockeZurueck(tag, e.schichtKey);
    }
    invalidate();
    return { anzahl: zuSetzen.length, uebersprungen };
  },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const durchfuehrungRepository = seriellesRepository(DURCH_KEY, _durchfuehrungRepositoryRoh, { nurLesen: ["list"] });
