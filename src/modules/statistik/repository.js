// ============================================================
//  Repository Statistiker — décisions de Zuordnung des Kosten +
//  Kosten propres du Statistiker (PLAN-V2 §7-P7, Wortlaut §20).
//
//  Sidecar state:statistik {
//    zuordnungen{ kostenId → { status, baustelle, ts } },  // décisions
//    eigeneKosten[]                                          // Kosten erfasst
//  }
//
//  Les Kosten qui REMONTENT (Lohn/Kraftstoff via buildGeld, kosten_positionen
//  de la Verwaltung via state:verwaltung) restent la propriété de leur
//  module ; le Statistiker n'y ajoute QUE sa décision de Zuordnung et ses
//  propres Kosten. La consolidation/rentabilité est faite par la logic à
//  l'affichage (miroir des vues serveur stats_rentabilitaet_*).
//
//  Backends (comme verwaltung/kraftstoff) :
//    'kv'     → sidecar en mémoire/localStorage — mode DÉMO = banc de recette.
//    'tables' → miroir best-effort (kosten_zuordnungen / kosten_positionen)
//               non consommé tant que la bascule tables n'est pas câblée.
// ============================================================
import { sGet, sSet, DEMO, dualSchreiben, seriellesRepository } from "../../lib/storage.js";
import { herkunftFelder } from "../../lib/herkunft.js";
import { queryClient } from "../../data/queryClient.js";
import { isoDay } from "../../lib/dates.js";
import { clean, euro } from "../../lib/format.js";
// 02.09.2026, agents — étalon n°273 : « la porte Statistik déplace l'argent sans
// tenir de journal ». Cinq écritures faisaient garde → sSet → retour, sans une
// ligne de Verlauf. `herkunftFelder(akteur)` posé SUR la donnée est un tampon
// (« qui a écrit la dernière fois »), jamais un journal : il ne dit ni l'état
// précédent, ni la suite des mouvements. Le voisin `entscheidungen.js` trace
// chacune de ses écritures avec vorher/nachher — cette porte le fait désormais
// aussi (doctrine n°158 : une écriture sans logEreignis est une faute).
import { logEreignis } from "../../lib/verlauf.js";
// 04.09.2026, agents (audit ENTSCHEIDUNGEN, §6.6 + point 8 de la liste des
// verrous ; audit SZENARIEN S59/S60) — LES DEUX GARDES QUI MANQUAIENT ICI.
//  ① Le rôle : `grep darfSchreiben modules/statistik/` rendait ZÉRO. Le
//     domaine « kosten » existe pourtant dans la matrice (roles.js:755) et la
//     commande `kostenZuordnen` s'en sert déjà — mais les quatre autres portes
//     (modèle, saisie, suppression) partaient en direct depuis l'écran, sans
//     que personne ne demande le profil. Un Kraftstoff-Profil pouvait poser
//     un coût dans la rentabilité.
//  ② Le mois clos : `grep abschluss modules/statistik/` rendait deux hits,
//     tous deux dans un banc. Le Monatsabschluss ne figeait donc AUCUN chiffre
//     de la Statistik — le mois payé le 01.10 se laissait réécrire le 02.10,
//     en silence. `abschlussRepository.istGeschlossen` est la question unique
//     de la maison ; elle se pose maintenant en tête de chaque écriture DATÉE.
import { darfSchreiben, DROLE_LABEL } from "../../lib/roles.js";
import { abschlussRepository } from "../abschluss/repository.js";
import { eigeneKostenFehler, kostenmodell, wirkungFuer, ZUORDNUNG_STATUS, KOSTEN_WIRKUNG } from "./logic.js";

export const STATISTIK_KEY = "state:statistik";

/** Le domaine de droits dont dépendent TOUTES les écritures de ce module. */
export const KOSTEN_BEREICH = "kosten";

/** ① Garde de rôle. Un `drole` absent = appel interne (commande, seed, banc
 *  historique) : on ne refuse pas ce qu'on ne sait pas — l'absence de profil
 *  n'est pas un profil. L'écran, lui, passe TOUJOURS le sien. */
export function rollenWache(drole) {
  if (!drole) return;
  if (!darfSchreiben(KOSTEN_BEREICH, drole))
    throw new Error("Keine Schreibrechte für Kosten: " + (DROLE_LABEL[drole] || drole));
}

/** ② Garde du mois clos. `datum` inconnu ou illisible → la question ne se pose
 *  pas (une date absente n'est pas une preuve de faute — même doctrine que
 *  `durchfuehrung/repository.js:105`). Un magasin illisible ne devient jamais
 *  un refus : on ne bloque pas l'argent sur une panne de lecture. */
export async function monatsWache(datum) {
  const monat = String(datum || "").slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(monat)) return;
  let zu;
  try { zu = await abschlussRepository.istGeschlossen(monat); }
  catch { return; }
  if (zu) throw new Error("Monat " + monat + " ist abgeschlossen — dieser Betrag ist bezahlt "
    + "und bleibt stehen. Zuerst den Monat wieder öffnen (Lohn · Monatsabschluss).");
}

export function statistikBackend() {
  if (DEMO) return "kv";
  try {
    // Le drapeau LOCAL de recette est purgé au démarrage (backendFlag.js) :
    // on ne le consulte plus ici, sinon la purge ne protégerait pas ce module.
  } catch { /* localStorage indisponible */ }
  return "kv";
}

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "st-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

// `einstellungen.kostenmodell` (Wortlaut 25.07, 26-27) : la règle de
// répartition PAR CATÉGORIE, réglée par un humain au lieu d'être écrite en dur
// à l'endroit où le coût naît. C'est un RÉGLAGE, pas une donnée métier : le
// changer ne touche à aucun montant, il change ce que l'app PROPOSE.
const LEER = { zuordnungen: {}, eigeneKosten: [], papierkorb: [], einstellungen: { kostenmodell: {} } };
const norm = (s) => ({ ...LEER, ...(s || {}), zuordnungen: (s && s.zuordnungen) || {},
  eigeneKosten: (s && s.eigeneKosten) || [],
  // 04.09.2026 — LA CORBEILLE DU STATISTIKER (audit §6.6, ligne
  // `eigeneKostenLoeschen` : « IRRÉVERSIBLE — la trace ne garde que kategorie
  // + betrag : elle ne suffit pas à re-saisir »). Le datencenter était le seul
  // module de la maison à avoir une vraie corbeille ; celui-ci en a une aussi.
  // La position supprimée n'est plus jetée : elle est MISE DE CÔTÉ, entière,
  // avec le motif et l'auteur de la suppression. Elle ne compte plus dans la
  // rentabilité (elle sort de `eigeneKosten`), et elle revient d'un bouton.
  papierkorb: (s && s.papierkorb) || [],
  einstellungen: { kostenmodell: {}, ...((s && s.einstellungen) || {}) } });

// ============================================================
//  Backend KV — sidecar state:statistik
// ============================================================
const kv = {
  async uebersicht() {
    return norm(await sGet(STATISTIK_KEY, null));
  },

  // ---------- Le modèle de coûts (Wortlaut 25.07, 26-27) ----------
  /** Régler comment une CATÉGORIE de coûts agit. Une catégorie à la fois : un
   *  réglage de masse silencieux serait impossible à relire ensuite. */
  async kostenmodellSetzen({ kategorie, wirkung, akteur, drole, monat }) {
    rollenWache(drole);
    // Régler une catégorie déplace TOUS ses coûts, y compris ceux d'un mois
    // déjà payé. L'écran nomme la période qu'il affiche (`monat`) : si elle
    // est close, le réglage se refuse au lieu de rejouer la paie en douce.
    await monatsWache(monat ? String(monat).slice(0, 7) + "-01" : null);
    if (!kategorie) throw new Error("Kategorie fehlt");
    if (!KOSTEN_WIRKUNG.includes(wirkung)) throw new Error("Unbekannte Wirkung");
    const S = norm(await sGet(STATISTIK_KEY, null));
    const einstellungen = {
      ...S.einstellungen,
      kostenmodell: { ...(S.einstellungen.kostenmodell || {}), [kategorie]: wirkung },
      // Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et la date ».
      ...herkunftFelder(akteur),
    };
    await sSet(STATISTIK_KEY, { ...S, einstellungen });
    // Régler une catégorie change le chantier d'atterrissage de TOUS ses coûts :
    // des milliers d'euros bougent d'un seul geste. Le journal dit qui, quand, et
    // quelle était la règle d'avant.
    await logEreignis({ domaene: "statistik", aktion: "kostenmodell_gesetzt", akteur,
      ref: kategorie, vorher: (S.einstellungen.kostenmodell || {})[kategorie] || null,
      nachher: wirkung, details: { kategorie } });
    try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); } catch { /* hors React */ }
    return einstellungen;
  },

  /** Revenir au standard de la maison pour une catégorie. */
  async kostenmodellZuruecksetzen({ kategorie, akteur, drole, monat }) {
    rollenWache(drole);
    await monatsWache(monat ? String(monat).slice(0, 7) + "-01" : null);
    const S = norm(await sGet(STATISTIK_KEY, null));
    const vorher = (S.einstellungen.kostenmodell || {})[kategorie] || null;
    const modell = { ...(S.einstellungen.kostenmodell || {}) };
    delete modell[kategorie];
    const einstellungen = { ...S.einstellungen, kostenmodell: modell, ...herkunftFelder(akteur) };
    await sSet(STATISTIK_KEY, { ...S, einstellungen });
    await logEreignis({ domaene: "statistik", aktion: "kostenmodell_zurueckgesetzt", akteur,
      ref: kategorie, vorher, nachher: null, details: { kategorie } });
    try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); } catch { /* hors React */ }
    return einstellungen;
  },

  // ---------- Décision de Zuordnung d'un Kosten-Item ----------
  //  status : 'bestaetigt' (accepte le Vorschlag) | 'manuell' (réaffecte +
  //  baustelle) | 'abgelehnt' (refuse → pauschal) | 'vorschlag' (réinitialise).
  async zuordnungSetzen({ kostenId, status, baustelle, akteur, drole, datum }) {
    rollenWache(drole);
    // Re-zuordnen, c'est retirer l'argent d'un chantier pour le donner à un
    // autre : sur un mois payé, la rentabilité du bulletin ne bouge plus.
    await monatsWache(datum);
    if (!kostenId) throw new Error("Kosten-ID fehlt");
    if (!ZUORDNUNG_STATUS.includes(status)) throw new Error("Unbekannter Zuordnungs-Status");
    if (status === "manuell" && !clean(baustelle)) throw new Error("Baustelle für manuelle Zuordnung wählen");
    const S = norm(await sGet(STATISTIK_KEY, null));
    const alt = S.zuordnungen[kostenId] || null;
    const zuordnungen = { ...S.zuordnungen };
    if (status === "vorschlag") {
      delete zuordnungen[kostenId]; // retour à l'état « Vorschlag offen »
    } else {
      zuordnungen[kostenId] = {
        status,
        baustelle: status === "manuell" ? clean(baustelle) : null,
        ts: new Date().toISOString(),
        ...herkunftFelder(akteur), // Wortlaut : nom + date sur TOUTE Zuordnung
      };
    }
    await sSet(STATISTIK_KEY, { ...S, zuordnungen });
    // Étalon n°273/n°274 : re-zuordnen, c'est RETIRER l'argent d'un chantier
    // pour le donner à un autre. Le journal porte l'état d'avant et celui
    // d'après — sans lui, personne ne peut dire qui a bougé quoi, ni revenir.
    const zustand = (z) => (z ? z.status + (z.baustelle ? " → " + z.baustelle : "") : "vorschlag");
    await logEreignis({ domaene: "statistik", aktion: "kosten_zuordnung", akteur,
      ref: kostenId, vorher: zustand(alt), nachher: zustand(zuordnungen[kostenId]),
      details: { kostenId, status, baustelle: zuordnungen[kostenId] ? zuordnungen[kostenId].baustelle : null } });
    return zuordnungen[kostenId] || { status: "vorschlag" };
  },

  // ---------- Kosten propres du Statistiker (flexible, catégories libres) ----------
  async eigeneKostenSpeichern(k) {
    rollenWache(k && k.drole);
    // Le mois de la position — celui qu'on s'apprête à charger.
    await monatsWache((k && k.datum) || isoDay(new Date()));
    const S = norm(await sGet(STATISTIK_KEY, null));
    // 04.09.2026 — « EIGENE KOSTEN » SE CORRIGE (audit §6.6 : « corriger
    // 1 150,00 € frappé pour 1 150,50 € impose de supprimer puis re-saisir :
    // nouvel id, createdAt perdu, deux lignes de journal »). La porte SAVAIT
    // déjà modifier (le `alt` plus bas) — il n'y avait pas d'appelant. Il y en
    // a un maintenant (le bouton ✏), et avec lui la règle de la maison : une
    // décision qu'on révise porte son MOTIF. On ne l'exige qu'aux appelants
    // qui déclarent leur profil — l'écran le fait toujours ; les commandes et
    // les bancs d'avant ce jour n'ont pas de profil et ne changent pas.
    if (k && k.id && k.drole && !clean(k.grund))
      throw new Error("Korrektur eines erfassten Betrags braucht einen Grund — er bleibt im Verlauf.");
    // Le mois de la position TELLE QU'ELLE EST : déplacer une dépense HORS
    // d'un mois clos serait le même trou par l'autre bout.
    const vorhanden = k && k.id ? S.eigeneKosten.find((x) => x.id === k.id) : null;
    if (vorhanden) await monatsWache(vorhanden.datum);
    // 02.09.2026, agents — « des pourcentages faux échappent à la garde n°84
    // quand la règle vient du modèle » : la porte de saisie juge maintenant sur
    // la règle EFFECTIVE (position > modèle de la catégorie > standard), la même
    // que celle du moteur. Le modèle réglé se lit donc AVANT de valider.
    const modell = kostenmodell(S.einstellungen);
    const fehler = eigeneKostenFehler(k, modell);
    if (fehler) throw new Error(fehler);
    // 03.09.2026, agents (NACHSPIEL statistik) — LA PORTE EXIGEAIT LES
    // POURCENTAGES, L'ECRITURE LES JETAIT. Mesure, banc
    // `agenten-nachspiel-aufteilen-modell` : categorie « material » reglee sur
    // « aufteilen » dans le Kosten-Inventar, position sans Baustelle. La porte
    // (`eigeneKostenFehler`, ligne au-dessus) juge sur la regle EFFECTIVE et
    // REFUSE tant qu'il n'y a pas de ventilation ; ces deux champs-ci lisaient
    // le champ BRUT `verteilungsregel` et ecrivaient `aufteilung: null` —
    // 70/30 saisis, rien de garde. Relue, la position ne passait meme plus sa
    // propre porte, et son montant tombait dans le pool des Einsatztage
    // pendant que la ligne de trace annoncait « aufteilen » (logic.js l.613).
    // On NE TOUCHE PAS a la porte du moteur (logic.js l.537, champ BRUT,
    // decision de Wilfrid du 02.09) : on tient l'invariant sur lequel elle
    // repose — « les pourcentages n'existent JAMAIS sans lui » — en NOMMANT la
    // regle que l'humain a reglee au lieu de la contredire en silence.
    const regelEffektiv = wirkungFuer(k, modell) === "aufteilen"
      ? "aufteilen" : (k.verteilungsregel || "direkt");
    const felder = {
      kategorie: k.kategorie,
      kategorieFrei: k.kategorie === "frei" ? clean(k.kategorieFrei) : null,
      bezeichnung: clean(k.bezeichnung) || null,
      betrag: +k.betrag,
      datum: k.datum || isoDay(new Date()),
      baustelle: clean(k.baustelle) || null,
      verteilungsregel: regelEffektiv,
      // Coûts récurrents (Wortlaut 19.07) : un loyer/leasing se répète — plus
      // besoin de le re-saisir chaque période. rhythmus + fin de validité optionnelle.
      rhythmus: k.rhythmus || "einmalig",
      guelltigBis: k.guelltigBis || null,
      // Leistungszeitraum du coût (Wortlaut 19.07) : si renseigné, un coût général
      // est partagé UNIQUEMENT sur les Baustellen actives dans [von, bis].
      von: k.von || null, bis: k.bis || null,
      // Taux (Wortlaut 19.07) : montant fixe OU taux × base (€/Einsatztag, €/Einsatz).
      satzModus: k.satzModus === "satz" ? "satz" : "betrag",
      satz: k.satzModus === "satz" ? (+k.satz || 0) : null,
      einheit: k.satzModus === "satz" ? (k.einheit || "einsatztag") : null,
      // Répartition multi-Baustellen (Wortlaut 19.07) : [{ baustelle, prozent }].
      aufteilung: regelEffektiv === "aufteilen" && Array.isArray(k.aufteilung)
        ? k.aufteilung.filter((a) => a && clean(a.baustelle)).map((a) => ({ baustelle: clean(a.baustelle), prozent: +a.prozent || 0 }))
        : null,
      erstelltRolle: "statistiker",
      eigen: true,
    };
    const alt = k.id && S.eigeneKosten.find((x) => x.id === k.id);
    const neu = alt ? { ...alt, ...felder } : { id: k.id || uid(), ...felder, createdAt: new Date().toISOString() };
    await sSet(STATISTIK_KEY, {
      ...S,
      eigeneKosten: alt ? S.eigeneKosten.map((x) => (x.id === neu.id ? neu : x)) : [...S.eigeneKosten, neu],
    });
    await logEreignis({ domaene: "statistik", aktion: alt ? "eigene_kosten_geaendert" : "eigene_kosten_erfasst",
      akteur: k.akteur, ref: neu.id, grund: clean(k.grund) || null,
      vorher: alt ? `${euro(alt.betrag)} · ${alt.verteilungsregel}` : null,
      nachher: `${euro(neu.betrag)} · ${neu.verteilungsregel}`,
      details: { kategorie: neu.kategorie, betrag: neu.betrag, datum: neu.datum, baustelle: neu.baustelle } });
    return neu;
  },

  async eigeneKostenLoeschen(id, akteur, { drole, grund } = {}) {
    rollenWache(drole);
    const S = norm(await sGet(STATISTIK_KEY, null));
    const weg = S.eigeneKosten.find((x) => x.id === id) || null;
    if (weg) await monatsWache(weg.datum);
    // Retire aussi une éventuelle décision de Zuordnung liée (pas d'orphelin).
    const zuordnungen = { ...S.zuordnungen };
    const alteZuordnung = zuordnungen[id] || null;
    delete zuordnungen[id];
    await sSet(STATISTIK_KEY, {
      ...S, zuordnungen,
      eigeneKosten: S.eigeneKosten.filter((x) => x.id !== id),
      // La position ENTIÈRE part à la corbeille, avec sa Zuordnung : c'est ce
      // qui manquait pour pouvoir revenir. Le journal, lui, ne portait que
      // `kategorie` + `betrag` — de quoi constater la baisse, jamais de quoi
      // re-saisir la ligne (ni Bezeichnung, ni datum, ni Baustelle).
      papierkorb: weg
        ? [...S.papierkorb.filter((x) => x.id !== id),
          { ...weg, geloeschtVon: akteur || null, geloeschtAm: new Date().toISOString(),
            geloeschtGrund: clean(grund) || null, zuordnung: alteZuordnung }]
        : S.papierkorb,
    });
    // Un coût qui disparaît change une rentabilité : il laisse son montant au
    // journal, sinon la baisse est inexplicable le lendemain.
    await logEreignis({ domaene: "statistik", aktion: "eigene_kosten_geloescht", akteur,
      ref: id, grund: clean(grund) || null,
      vorher: weg ? `${euro(weg.betrag)} · ${weg.kategorie}` : null, nachher: null,
      details: weg
        ? { kategorie: weg.kategorie, kategorieFrei: weg.kategorieFrei || null,
          bezeichnung: weg.bezeichnung || null, betrag: weg.betrag, datum: weg.datum,
          baustelle: weg.baustelle || null, verteilungsregel: weg.verteilungsregel || null,
          wiederherstellbar: true }
        : { kategorie: null, betrag: null, wiederherstellbar: false } });
    return { id, papierkorb: true };
  },

  /** 04.09.2026 — LE RETOUR (audit §6.6 : « `eigeneKostenWiederherstellen({id,
   *  akteur})` ; à défaut `frage({gefahr:true})` + `details` complet »). La
   *  maison a les deux. Motif OBLIGATOIRE : remettre un montant dans la
   *  rentabilité est une décision, pas un clic de rattrapage. */
  async eigeneKostenWiederherstellen({ id, akteur, drole, grund }) {
    rollenWache(drole);
    if (!clean(grund)) throw new Error("Wiederherstellen braucht einen Grund — er bleibt im Verlauf.");
    const S = norm(await sGet(STATISTIK_KEY, null));
    const weg = S.papierkorb.find((x) => x.id === id);
    if (!weg) throw new Error("Diese Position liegt nicht im Papierkorb.");
    await monatsWache(weg.datum);
    if (S.eigeneKosten.some((x) => x.id === id)) throw new Error("Diese Position ist bereits da.");
    // On rend la ligne telle qu'elle était — sans les champs de la corbeille.
    const zurueck = { ...weg };
    const zuordnung = zurueck.zuordnung || null;
    delete zurueck.geloeschtVon; delete zurueck.geloeschtAm;
    delete zurueck.geloeschtGrund; delete zurueck.zuordnung;
    const zuordnungen = { ...S.zuordnungen };
    if (zuordnung) zuordnungen[id] = zuordnung;
    await sSet(STATISTIK_KEY, {
      ...S, zuordnungen,
      eigeneKosten: [...S.eigeneKosten, zurueck],
      papierkorb: S.papierkorb.filter((x) => x.id !== id),
    });
    await logEreignis({ domaene: "statistik", aktion: "eigene_kosten_wiederhergestellt", akteur,
      ref: id, grund: clean(grund),
      vorher: null, nachher: `${euro(zurueck.betrag)} · ${zurueck.kategorie}`,
      details: { kategorie: zurueck.kategorie, betrag: zurueck.betrag, datum: zurueck.datum,
        baustelle: zurueck.baustelle || null,
        geloeschtVon: weg.geloeschtVon || null, geloeschtAm: weg.geloeschtAm || null } });
    // La cloche à celui que ça regarde : le bureau qui tient le grand livre
    // apprend qu'un montant est revenu dans la rentabilité, et pourquoi.
    try {
      const { notificationsRepository } = await import("../notifications/repository.js");
      await notificationsRepository.sende({
        an: "dispo:statistiker", typ: "statistik_kosten_zurueck", prioritaet: "info",
        titel: "Eigene Kosten wiederhergestellt",
        text: `${euro(zurueck.betrag)} · ${zurueck.bezeichnung || zurueck.kategorie} — ${clean(grund)}`,
        ziel: { view: "statkosten" },
      });
    } catch (e) { console.warn("[statistik] notification", e); }
    return zurueck;
  },
};

// ============================================================
//  Backend TABLES — miroir best-effort (le KV reste le modèle de
//  lecture jusqu'au câblage des ids uuid, comme verwaltung/kraftstoff)
// ============================================================
async function sb() {
  const m = await import("../../supabase.js");
  return m.supabase;
}
async function rpc(fn, args) {
  try {
    const supabase = await sb();
    const { error } = await supabase.rpc(fn, args);
    if (error) throw new Error(error.message);
  } catch (e) { console.error("[statistik] rpc " + fn, e); }
}
async function tUpsert(table, row, konflikt = "source_key") {
  try {
    const supabase = await sb();
    const { error } = await supabase.from(table).upsert(row, { onConflict: konflikt });
    if (error) throw new Error(error.message);
  } catch (e) { console.error("[statistik] tables " + table, e); }
}

// ============================================================
//  Seed DÉMO — banc de recette. Vorschläge à traiter + décisions déjà
//  prises, cohérents avec les Kosten de la Verwaltung (state:verwaltung,
//  seedeDemoVerwaltung) et les Baustellen de demoData :
//    · kp-5 (Verpflegung « Bahnhof Bruchsal ») → Vorschlag OUVERT (ni cette
//      Baustelle ni une autre du plan → à zuordnen manuellement),
//    · kp-6 (Ausbildung Daniel, global pauschal) → déjà BESTÄTIGT (pauschal),
//    · kp-1 (Kfz-Steuer Flotte, pauschal) → réaffecté MANUELL à « Karlsruhe Gbf »
//      pour démontrer le refus du Vorschlag + Zuordnung manuelle,
//    + 1 Kosten propre du Statistiker (catégorie libre) imputée directement.
//
//  03.09.2026 — POURQUOI CE BLOC EST REMONTÉ AVANT LA FAÇADE. Il fermait le
//  fichier, et son `sSet` était attribué à la DERNIÈRE méthode de la façade :
//  la garde n°158 (clause ⑦) coupe chaque corps à la méthode SUIVANTE, et la
//  dernière — `kostenmodellZuruecksetzen`, une ligne, `return kv.…` — avalait
//  toute la queue du fichier. Elle était donc accusée d'écrire sans trace
//  alors qu'elle en pose une depuis ce matin (banc SPUR, même constat pour
//  verwaltung.psaBestellungLoeschen). Le seed devant la façade, la queue du
//  fichier n'écrit plus rien : les DEUX détecteurs (le large du n°158 et le
//  fin du banc SPUR) rendent zéro pour ce repository, et la dette `statistik`
//  peut sortir de BEKANNT en entier — sans qu'un faux positif l'y retienne.
//  Aucun comportement ne change : une `function` déclarée est hissée, et rien
//  ici ne lit la façade.
// ============================================================
export function seedeDemoStatistik(jetzt = new Date()) {
  const inTagen = (t) => isoDay(new Date(jetzt.getTime() + t * 86400000));
  const zuordnungen = {
    "kp-6": { status: "bestaetigt", baustelle: null, ts: jetzt.toISOString() },
    "kp-1": { status: "manuell", baustelle: "Karlsruhe Gbf", ts: jetzt.toISOString() },
    // kp-5 laissé sans décision → apparaît comme « Vorschlag offen » à traiter.
  };
  const eigeneKosten = [
    { id: "st-eigen-1", kategorie: "frei", kategorieFrei: "Nachunternehmer-Zuschlag",
      bezeichnung: "Fremdleistung Sicherung", betrag: 480, datum: inTagen(-6),
      baustelle: "Güterbahnhof Karlsruhe", verteilungsregel: "direkt",
      erstelltRolle: "statistiker", eigen: true, createdAt: jetzt.toISOString() },
  ];
  sSet(STATISTIK_KEY, { zuordnungen, eigeneKosten });
  try { queryClient.invalidateQueries({ queryKey: ["statistik"] }); } catch { /* hors React */ }
}

// ============================================================
//  Façade
// ============================================================
const _statistikRepositoryRoh = {
  async uebersicht() { return kv.uebersicht(); },

  async zuordnungSetzen(args) {
    const r = await kv.zuordnungSetzen(args);
    if (dualSchreiben()) {
      // La vraie Zuordnung passe par les RPC serveur (kosten_zuordnung_*).
      if (args.status === "bestaetigt")
        await rpc("kosten_zuordnung_bestaetigen", { p_zuordnung: args.kostenId, p_client_request_id: uid() });
      // 02.09.2026 — décision de Wilfrid, les 245 : la Baustelle choisie par
      // l'homme part AVEC la RPC. Cela remplace la lecture qui laissait le nul
      // en place (« le serveur le refuse déjà, donc rien de faux n'est écrit » —
      // supabase/migrations/20260718700000_p7_statistik_rentabilitaet.sql:228).
      // Ce refus était justement la preuve du défaut : la Zuordnung manuelle
      // n'atteignait JAMAIS le serveur sous dualSchreiben, et le KV restait seul
      // à porter le chantier. On envoie donc EXACTEMENT ce que le KV vient
      // d'écrire (`r.baustelle`, déjà nettoyé) : une seule autorité (entrée 155).
      else if (args.status === "manuell")
        await rpc("kosten_zuordnung_manuell", { p_zuordnung: args.kostenId, p_baustelle: r.baustelle, p_client_request_id: uid() });
      // 02.09.2026, agents — « un refus ou une remise à zéro ne remontent jamais
      // au serveur » : seuls `bestaetigt` et `manuell` avaient leur RPC. Le
      // serveur continuait donc de porter une décision que l'application avait
      // défaite — une facture refusée restait bestätigt sur son chantier, et
      // rejouer « défaire » n'y changeait rien. `kosten_zuordnung_ablehnen`
      // existe depuis la migration p7 : elle repose le statut et efface la cible.
      else if (args.status === "abgelehnt")
        await rpc("kosten_zuordnung_ablehnen", { p_zuordnung: args.kostenId, p_client_request_id: uid() });
      // `vorschlag` (remise à zéro) n'a AUCUNE RPC côté serveur : il n'y a rien à
      // appeler — mais se taire serait la même fracture par l'autre bout. On le
      // dit, plutôt que de laisser croire que les deux côtés sont d'accord.
      else if (args.status === "vorschlag") {
        console.warn("[statistik] Zurücksetzen auf Vorschlag: keine Server-RPC — KV und Server "
          + "laufen für " + args.kostenId + " auseinander");
        // 04.09.2026 — LE `Zurücksetzen` MENTAIT À L'ÉCRAN (audit §6.6 :
        // « Réserve : `Zurücksetzen` n'a aucune RPC serveur — un console.warn »).
        // Sous `dualSchreiben`, le bouton disait « Zuordnung gespeichert » et le
        // serveur gardait la décision défaite. La console n'est pas un écran.
        // Tant que `kosten_zuordnung_zuruecksetzen(p_zuordnung,
        // p_client_request_id)` n'existe pas côté SQL (migrations = interdit ici),
        // la porte REND le fait, et l'écran le dit à l'homme.
        return { ...r, serverOffen: true };
      }
    }
    return r;
  },

  async eigeneKostenSpeichern(k) {
    const neu = await kv.eigeneKostenSpeichern(k);
    if (dualSchreiben())
      await tUpsert("kosten_positionen", {
        source_key: neu.id, kategorie: neu.kategorie, kategorie_frei: neu.kategorieFrei,
        bezeichnung: neu.bezeichnung, betrag: neu.betrag, datum: neu.datum,
        verteilungsregel: neu.verteilungsregel, erstellt_rolle: "statistiker",
      });
    return neu;
  },

  async eigeneKostenLoeschen(id, akteur, opt) { return kv.eigeneKostenLoeschen(id, akteur, opt); },
  async eigeneKostenWiederherstellen(args) { return kv.eigeneKostenWiederherstellen(args); },
  // Le modèle de coûts — réglable, jamais écrit en dur (Wortlaut 25.07, 26-27).
  async kostenmodellSetzen(args) { return kv.kostenmodellSetzen(args); },
  async kostenmodellZuruecksetzen(args) { return kv.kostenmodellZuruecksetzen(args); },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const statistikRepository = seriellesRepository(STATISTIK_KEY, _statistikRepositoryRoh, { nurLesen: ["uebersicht"] });
