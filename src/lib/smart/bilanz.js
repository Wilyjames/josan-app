// ============================================================
//  SMART v2 · LOT H, PARTIE 2 · 07.10.2026 — LA BOUCLE FERMÉE.
//  (Concept V2 §9.3, dimension 7 ; clause 384 réponse 6.)
//
//  « Was hat Josan diese Woche verhindert ? » — la seule mesure honnête de
//  l'intelligence de l'app. Elle ne se mesure qu'avec ce qui est TRACÉ : rien
//  n'est déduit. Une tâche qui a disparu n'est « évitée » que si un geste
//  tracé la touche dans la période ; sinon elle a « verschwunden, Ursache
//  nicht gemessen », et c'est ce que l'écran dit.
//
//  CINQ LISTES, chacune avec sa SOURCE et sa DATE :
//   · angenommen  — la tâche a disparu de la file, sa source a répondu, et un
//                   geste tracé au Verlauf la touche (`ref` = son identifiant)
//                   dans la période ;
//   · verschwunden — elle a disparu sans geste tracé, ou sa source s'est tue :
//                   la cause n'est pas mesurée, et cela se dit ;
//   · vertagt     — les reports de la période (`aufschuebe`, art « vertagt »)
//                   et ce qu'ils sont devenus : revenue, résolue, encore
//                   repoussée, ou inconnue ;
//   · abgelehnt   — les refus, avec leur MOTIF, et si le fait est arrivé quand
//                   même : encore là, aggravé, plus là, ou inconnu ;
//   · geschlossen — fermées par une décision nommée (`akten` de la file), avec
//                   leur motif.
//
//  TROIS ÉTATS pour l'ensemble : `nicht_gelesen` (une source manque, et la
//  liste qui en dépend le dit), `leer` (tout lu, rien à dire), `offen`.
//  Chaque liste porte son propre `gelesen`.
// ============================================================

import { RANG_SCHWERE } from "../entscheidungen.js";
import { berlinTag } from "../dates.js";

const txt = (v) => String(v == null ? "" : v).trim();

export const BILANZ_STAND = Object.freeze({ NICHT_GELESEN: "nicht_gelesen", LEER: "leer", OFFEN: "offen" });

/** Ce qu'un report ou un refus est devenu. */
export const DANACH = Object.freeze({
  WIEDER_DA: "wieder_da",         // le report est échu et la tâche est revenue
  GELOEST: "geloest",             // la tâche n'est plus là, sa source a répondu
  NOCH_VERTAGT: "noch_vertagt",   // le report court encore
  TROTZDEM_DA: "trotzdem_da",     // refusée, et le fait est toujours produit
  VERSCHAERFT: "verschaerft",     // refusée, et le fait s'est aggravé
  UNKLAR: "unklar",               // la source s'est tue : on ne sait pas
});

/** Dans la période [von, bis] (jours ISO), bornes comprises. Sans période,
 *  tout compte ; une date illisible ne compte pas. */
function imZeitraum(zeit, zeitraum) {
  const z = (txt(zeit).length > 10 ? berlinTag(txt(zeit)) : "") || txt(zeit).slice(0, 10);   // MOD-SMART 11.11 : un instant se range au jour de Berlin (celui de `von`/`bis`), pas au jour UTC
  if (!zeitraum) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(z)) return false;
  const von = txt(zeitraum.von).slice(0, 10), bis = txt(zeitraum.bis).slice(0, 10);
  return (!von || z >= von) && (!bis || z <= bis);
}

/** Les règles muettes d'une file : leur seule entrée est « nicht gemessen ». */
const stummeRegeln = (file) => new Set((file || []).filter((e) => e && e.nichtGemessen).map((e) => txt(e.regel)));
const regelVonId = (id) => txt(id).split(":")[0];

/** L'empreinte d'un report (`stand|anzahl|schwere`, `faktAbdruck`) lue. */
function abdruckLesen(a) {
  if (typeof a !== "string") return null;
  const [stand, anzahl, schwere] = a.split("|");
  return { stand, anzahl: anzahl === "" ? null : Number(anzahl), schwere };
}

/** Le fait s'est-il AGGRAVÉ depuis l'empreinte ? Plus grave, ou plus nombreux. */
function verschaerft(e, abdruck) {
  const a = abdruckLesen(abdruck);
  if (!a || !e) return false;
  // Le rang de la maison (`RANG_SCHWERE` de la file), jamais un second.
  const rJetzt = RANG_SCHWERE[txt(e.schwere)] ?? 0;
  const rVorher = RANG_SCHWERE[a.schwere] ?? 0;
  if (rJetzt > rVorher) return true;
  const n = Number(e.anzahl);
  return a.anzahl != null && Number.isFinite(n) && n > a.anzahl;
}

/**
 *  @param aufschuebe            les reports et refus du Kompass (`null` = non lus)
 *  @param verlauf               les entrées du journal (`null` = non lu)
 *  @param akten                 les décisions nommées de la file (`null` = non lues)
 *  @param entscheidungenVorher  la file au début de la période (`null` = non lue)
 *  @param entscheidungenNachher la file maintenant (`null` = non lue)
 *  @param zeitraum              { von, bis } en jours ISO
 */
export function bilanzFuer({
  aufschuebe = null, verlauf = null, akten = null,
  entscheidungenVorher = null, entscheidungenNachher = null, zeitraum = null,
} = {}) {
  const fileGelesen = Array.isArray(entscheidungenVorher) && Array.isArray(entscheidungenNachher);
  const nachher = fileGelesen ? entscheidungenNachher : [];
  const nachherIds = new Map(nachher.filter((e) => e && !e.nichtGemessen).map((e) => [txt(e.id), e]));
  const stumm = stummeRegeln(nachher);
  const aktenListe = Array.isArray(akten) ? akten.filter((a) => a && txt(a.id) && txt(a.grund)) : null;
  const aktenIds = new Set((aktenListe || []).map((a) => txt(a.id)));
  const spuren = Array.isArray(verlauf) ? verlauf : null;

  // ① CE QUI A DISPARU : angenommen (geste tracé) ou verschwunden (cause non mesurée).
  const angenommen = [];
  const verschwunden = [];
  if (fileGelesen) {
    for (const e of entscheidungenVorher) {
      if (!e || e.nichtGemessen) continue;
      const id = txt(e.id);
      if (!id || nachherIds.has(id) || aktenIds.has(id)) continue;
      const basis = { id, regel: txt(e.regel), text: txt(e.text) };
      if (stumm.has(regelVonId(id))) {
        verschwunden.push({ ...basis, grund: "quelle_stumm", quelle: "entscheidungen" });
        continue;
      }
      const geste = spuren
        ? spuren.filter((v) => v && (txt(v.ref) === id || txt(v.ref && v.ref.entscheidung) === id)
          && imZeitraum(v.ts, zeitraum)).sort((a, b) => txt(b.ts).localeCompare(txt(a.ts)))[0]
        : null;
      if (geste) {
        angenommen.push({ ...basis, quelle: "verlauf", aktion: txt(geste.aktion),
          wer: txt(geste.akteur) || null, zeit: txt(geste.ts) });
      } else {
        verschwunden.push({ ...basis, grund: spuren ? "ohne_geste" : "verlauf_nicht_gelesen", quelle: "entscheidungen" });
      }
    }
  }

  // ② LES REPORTS ET LES REFUS DE LA PÉRIODE, et ce qu'ils sont devenus.
  const reports = Array.isArray(aufschuebe) ? aufschuebe.filter((a) => a && txt(a.id) && txt(a.grund)
    && a.zurueckgezogen !== true && imZeitraum(a.zeit, zeitraum)) : null;
  const danach = (a) => {
    if (!fileGelesen) return DANACH.UNKLAR;
    const id = txt(a.id);
    const jetzt = nachherIds.get(id);
    if (!jetzt) return stumm.has(regelVonId(id)) ? DANACH.UNKLAR : DANACH.GELOEST;
    if (a.art === "abgelehnt") return verschaerft(jetzt, a.abdruck) ? DANACH.VERSCHAERFT : DANACH.TROTZDEM_DA;
    //  BUGS-947/S082-1 — « AUJOURD'HUI » EST UN JOUR DE BERLIN (n°252).
    //  `toISOString().slice(0,10)` est la date UTC : entre minuit et deux
    //  heures du matin à Berlin, elle désigne encore la VEILLE. Un report échu
    //  ce jour-là se lisait `noch_vertagt` au lieu de `wieder_da`, et la
    //  personne ne revoyait pas la tâche qu'elle avait repoussée à ce matin.
    const heute = txt(zeitraum && zeitraum.bis) || berlinTag(new Date());
    return txt(a.bis) && txt(a.bis).slice(0, 10) <= heute ? DANACH.WIEDER_DA : DANACH.NOCH_VERTAGT;
  };
  const zeile = (a) => ({ id: txt(a.id), grund: txt(a.grund), wer: txt(a.wer) || null,
    zeit: txt(a.zeit) || null, bis: txt(a.bis) || null, quelle: "aufschuebe", danach: danach(a) });
  const vertagt = reports ? reports.filter((a) => a.art === "vertagt").map(zeile) : [];
  const abgelehnt = reports ? reports.filter((a) => a.art === "abgelehnt").map(zeile) : [];

  // ③ LES DÉCISIONS NOMMÉES de la période.
  const geschlossen = aktenListe
    ? aktenListe.filter((a) => imZeitraum(a.zeit, zeitraum)).map((a) => ({
      id: txt(a.id), grund: txt(a.grund), wer: txt(a.wer) || null, zeit: txt(a.zeit) || null,
      text: txt(a.text) || null, quelle: "akten" }))
    : [];

  const listen = {
    angenommen: { gelesen: fileGelesen && !!spuren, liste: angenommen },
    verschwunden: { gelesen: fileGelesen, liste: verschwunden },
    vertagt: { gelesen: !!reports, liste: vertagt },
    abgelehnt: { gelesen: !!reports, liste: abgelehnt },
    geschlossen: { gelesen: !!aktenListe, liste: geschlossen },
  };
  const alleGelesen = Object.values(listen).every((l) => l.gelesen);
  const etwas = Object.values(listen).some((l) => l.liste.length);
  return {
    stand: !alleGelesen && !etwas ? BILANZ_STAND.NICHT_GELESEN : (etwas ? BILANZ_STAND.OFFEN : BILANZ_STAND.LEER),
    vollstaendig: alleGelesen,
    zeitraum: zeitraum ? { von: txt(zeitraum.von) || null, bis: txt(zeitraum.bis) || null } : null,
    ...listen,
  };
}
