// ============================================================
//  LA PORTE DES ABSENCES — `state:antraege` en a enfin une.
//
//  05.09.2026 · S36, TROISIEME OUVERTURE. Le bilan des cent scenarios la
//  rend telle quelle (SZENARIEN-100-BILANZ-FINAL-2026-09-05.md, section 5.4,
//  point 7) : la garde du chevauchement est une garde d'ECRAN ; deux postes
//  a trois secondes d'ecart peuvent la franchir tous les deux, et la garde
//  definitive vit dans une porte de repository.
//
//  CE QUI ETAIT MESURE. `abwesenheitUeberschneidung` est une regle PURE, et
//  les trois gestes qui creent ou accordent une absence la consultaient sur
//  la liste que REACT tenait au moment du rendu :
//   · la saisie bureau (`telErfassen`, n°103) ;
//   · le depot du Mitarbeiter (`submit`, S25) ;
//   · l'accord du decideur (`setStatus`, decision 15).
//  Trois lectures d'un etat qui n'est deja plus le vrai. Le poste A ecrit a
//  11 h 03 min 04 s, le poste B tient encore la liste d'avant a 11 h 03 min
//  07 s : sa garde ne voit rien, et deux absences naissent pour les memes
//  jours. Le banc R04 · transversal l'avait meme ECRIT en toutes lettres —
//  les Urlaub/Krank naissent dans l'ecran, cette frontiere n'a aucune porte
//  testable en machine. C'est cette phrase-la que ce fichier perime.
//
//  CE QUE LA PORTE FAIT, ET CE QU'ELLE NE FAIT PAS.
//   · Elle RELIT le magasin (`sGet`) JUSTE AVANT d'ecrire, dans la file
//     d'ecriture de la cle (`seriellesRepository`) : la relecture voit donc
//     toujours la derniere verite, et deux gestes du meme onglet ne se
//     chevauchent plus. Le modele existe ailleurs dans la maison
//     (verwaltungRepository, antraegeEntfallenLassen) ; il descend ici.
//   · Elle ECRIT la liste FRAICHE, jamais celle de l'ecran : ce qu'un autre
//     poste a pose entre-temps survit a notre ecriture.
//   · Elle ne juge que ce que la maison juge deja : la regle du chevauchement
//     reste `abwesenheitUeberschneidung` (module abwesenheit) et le verdict de
//     l'accord reste `ueberschneidungVerdikt` (module antraege, decision 15).
//     Une seconde regle ecrite ici serait une seconde verite.
//   · Le n°111 ne bouge pas d'un cran : un Krank pose dans un Urlaub approuve
//     est de TYPE different, la regle pure le laisse passer, et cette porte
//     ne rajoute rien par-dessus.
//   · Elle N'ECRIT PAS elle-meme : `setAntraege` reste l'UNIQUE ecrivain de
//     `state:antraege` (n°213, n°119 — il rend le verdict de son ecriture).
//     La porte lui passe la liste fraiche et lui demande son verdict. Sans
//     ecrivain, elle refuse de partir : une porte qui ecrirait seule ferait
//     un deuxieme ecrivain, c'est-a-dire le defaut d'a cote.
//   · Elle ne NOMME pas la periode : elle rend le conflit BRUT. La phrase se
//     compose chez le lecteur (`ueberschneidungZeitraum` + `tt(...)`), comme
//     partout ailleurs — un gabarit ne se traduit pas.
//
//  L'ECRAN GARDE SA GARDE. Elle previent TOT, avant le fichier joint, avant
//  le journal, avant la cloche : c'est ce que S25 et S36 exigent d'elle. Ce
//  qu'elle perd, c'est le dernier mot.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js"; import { zustandNeuLesen } from "../../lib/leseFehler.js"; import { offenerVorschussGleicherTag } from "./vorschussTag.js";   // AUDIT2-1113 A2-ma-03 (ligne 51 : la l.54 est prêtée au T06 du 37)
import { torWache } from "../../lib/torwache.js"; import { logEreignis } from "../../lib/verlauf.js"; import { namensSchluessel } from "../../lib/format.js"; import { zurueckziehenFicheFremd } from "./zurueckziehenMaId.js"; import { aenderungFicheFremd } from "./aenderungMaId.js";   // audit ba-16 MA-05 · M3.w12c · ROUGES 1218 (fix:abwesenheit_fremd_maid_1218)
import { abwesenheitUeberschneidung, abwesenheitDatumFehler, abwesenheitUnentschieden, auNachreichenFehler, mitAuNachgereicht } from "./logic.js"; import { luAn, LU_SCHALTER } from "./luSchalter.js";   // K3-FIX-MA-AU · 02-H1 : la règle de l'AU nachgereicht, lue par la porte ci-dessous ; P1 P58 (T42 LU) : luSchalter
import { ueberschneidungVerdikt } from "../antraege/logic.js"; import { aenderungAn, aenderungFehler, entscheidFehler } from "./aenderung.js"; import { aenderungSpur } from "./aenderungSpur.js"; import { entscheidGlockenWegNach } from "./rueckzugGlocke.js"; import { gespraechTerminNach } from "./gespraechTermin.js"; import { mitVorschlag, listeMitVorschlag, rueckfrageFelder, vorschlagOffen, vorschlagAntwort, vorschlagGlocken } from "./datumVorschlag.js";   /* M9 L5-v2 (30.11) · C20, C24 */   // T06 (12.11) : imports sur cette ligne, la porte et ses numéros de ligne ne bougent pas
/** AUDIT FONCTIONS 09.11 ② : la demande n'existe plus sur l'état frais — le geste ne passe pas, et il le DIT. */
export const ANTRAG_FEHLT_MELDUNG = "Antrag nicht mehr vorhanden — er wurde inzwischen geändert oder entfernt. Nichts wurde entschieden. Die Liste wird neu geladen."; export const ANTRAG_UEBERHOLT_MELDUNG = "Dieser Antrag wurde inzwischen auf einem anderen Gerät entschieden — nichts wurde geändert. Die Liste wird neu geladen.";   // P025-F7

/** Urlaub/Krank vivent ici — la cle que `setAntraege` ecrit (App.jsx). */
export const ABWESENHEIT_KEY = "state:antraege";

/** L'etat des absences tel qu'il est MAINTENANT, jamais celui du rendu. */
async function frischeListe() {
  const l = await sGet(ABWESENHEIT_KEY, []);
  return Array.isArray(l) ? l : [];
}

/** La porte ne tient pas la plume : elle la passe a l'unique ecrivain et
 *  attend son verdict (n°119 — ce qui a des consequences attend de savoir). */
async function durchSchreiber(schreibe, liste, info) {
  if (typeof schreibe !== "function")
    throw new Error("Diese Tuer schreibt nie allein — der Schreiber fehlt");
  return (await schreibe(liste, info)) !== false;
}

/** Ce qu'on compare a l'etat frais : l'absence telle qu'elle occupe des jours. */
const alsAbwesenheit = (a) => ({ typ: a && a.typ, name: a && a.name, maId: a && a.maId,
  von: a && a.von, bis: (a && a.bis) || (a && a.von) });

// 27.10.2026 · R3.2 F9 — l'écrivain de `schreibe: "direkt"` : la Krankmeldung
// « zu klären » née d'un constat de Durchführung n'a pas d'écran, donc pas de
// `setAntraege`. La porte le prend DANS sa file et sous sa garde, et il laisse
// sa trace (n°158), comme la saisie téléphonique.
const direktSchreiber = (neu, akteur) => async (liste) => {
  await sSet(ABWESENHEIT_KEY, liste);
  await logEreignis({ domaene: "antraege", aktion: "antrag_aus_durchfuehrung", akteur: akteur || null,
    nachher: neu.status, grund: "Durchführung: Krank gemeldet — zu klären",
    ref: { antragId: neu.id, typ: neu.typ, name: neu.name, von: neu.von, bis: neu.bis } })
    .catch((e) => console.warn("[abwesenheit] Verlauf", e));
  return true;
};

const kv = {
  /** Lecture pure — hors file d'attente. */
  async liste() {
    return listeMitVorschlag(await frischeListe());   // A1 25.12 : après le « Ja » de la personne, les nouveaux jours
  },

  /**
   * LA PORTE DE LA SAISIE ET DU DEPOT — relit, puis ecrit.
   *   `neu`      : l'absence envisagee, avec son id deja frappe ;
   *   `schreibe` : l'unique ecrivain de la cle (`setAntraege`).
   * → { ok, konflikt, datumFehler, doppelt, antraege }
   *   · `datumFehler` non nul : la periode n'est pas faite de JOURS — RIEN n'a
   *     ete ecrit, et il nomme le champ et la valeur lue (S23, KONF2) ;
   *   · `konflikt` non nul : RIEN n'a ete ecrit, et il nomme la periode ;
   *   · `doppelt` : ce depot existe deja sur l'etat frais (S37, un rejeu ne
   *     fabrique pas une seconde ligne) — rien a ecrire, et ce n'est pas une
   *     faute ;
   *   · `ok` faux sans conflit : l'ecriture elle-meme n'a pas tenu, et
   *     `spiegelSchreiben` l'a deja dit a l'utilisateur.
   *
   * 31.10.2026 · FEHLER 71 — CE QUE CETTE PORTE POSE, SA SOEUR LE REPREND.
   * @rueckweg entscheiden
   *   Une absence deposee ne s'efface jamais : la decision la CLOT, sur la
   *   meme cle, dans la meme file, par le meme ecrivain — `abgelehnt` pour
   *   une demande ouverte, `storniert` (motif obligatoire a l'ecran) pour une
   *   absence accordee. Ces statuts n'occupent plus aucun jour
   *   (`abwesenheitUeberschneidung`), la ligne reste. Le balayage ne lisait
   *   pas cette paire : le nom `entscheiden` ne dit pas « retour ».
   */
  async erfassen({ neu, schreibe, akteur = null } = {}) {
    if (!neu || !neu.id) throw new Error("Antrag ohne Kennung");
    // R3.3 · F2 : une Krankmeldung déposée AVEC son AU porte le fait `auVorhanden`
    // — la seule trace que voit qui ne lit pas la santé (Lohn).
    if (neu.typ === "krank" && String(neu.fileId || "").trim() && neu.auVorhanden !== true) neu = { ...neu, auVorhanden: true };
    // 27.10.2026 · R3.2 F9 — sans écran, la porte prend `direktSchreiber`.
    if (schreibe === "direkt") schreibe = direktSchreiber(neu, akteur);
    const frisch = await frischeListe();
    // 05.09.2026 · S23 (KONF2) — LA FORME AVANT TOUT LE RESTE. Une periode qui
    // n'est pas faite de jours ne se compare a rien (« 61005-02- » n'est en
    // conflit avec personne) : la garde du chevauchement la laisserait passer,
    // et la maison ecrirait un conge que rien ne decompte. Le refus tombe donc
    // AVANT la relecture, avant l'ecriture, avant le journal et la cloche.
    const datumFehler = abwesenheitDatumFehler(alsAbwesenheit(neu));
    if (datumFehler) return { ok: false, konflikt: null, datumFehler,
      doppelt: false, antraege: frisch };
    if (frisch.some((x) => x && x.id === neu.id))
      return { ok: true, konflikt: null, datumFehler: null, doppelt: true, antraege: frisch };
    // LA RELECTURE-AVANT-ECRITURE : la meme regle que l'ecran, sur l'etat que
    // l'ecran ne pouvait pas connaitre.
    const konflikt = abwesenheitUeberschneidung(frisch, alsAbwesenheit(neu),
      { ignoriereId: neu.id });
    if (konflikt) return { ok: false, konflikt, datumFehler: null, doppelt: false, antraege: frisch };
    const vorschussHeute = offenerVorschussGleicherTag(frisch, neu); if (vorschussHeute) return { ok: false, konflikt: null, datumFehler: null, doppelt: false, vorschussHeute, antraege: frisch };   /* AUDIT2-1113 A2-ma-03 : « Pro Tag ist ein offener Vorschuss-Antrag möglich » */ const liste = [...frisch, neu];
    return { ok: await durchSchreiber(schreibe, liste), konflikt: null,
      datumFehler: null, doppelt: false, antraege: liste };
  },

  /**
   * LA PORTE DE LA DECISION — relit, puis ecrit (decision 15).
   *   `id` / `status` / `grund` : la decision que le decideur veut poser ;
   *   `schreibe` : l'unique ecrivain de la cle.
   * → { ok, rueckfrage, verdikt, konflikt, antrag, antraege, fehlt }
   *   · `rueckfrage` : un accord tombe sur une absence DEJA EN VIGUEUR
   *     apparue depuis le rendu — RIEN n'a ete ecrit, l'appelant pose la
   *     question et suspend (le verdict vient de `ueberschneidungVerdikt`,
   *     jamais d'un `if` ecrit ici) ;
   *   · `fehlt` : la demande n'existe plus sur l'etat frais — on n'invente
   *     pas une ligne pour la decision de quelqu'un.
   */
  async entscheiden({ id, status, grund = null, jetzt = null, schreibe, erwartet = null, vorschlag = null } = {}, { vorher = erwartet } = {}) {   // P025-F7 : `vorher` = le statut que le décideur VOYAIT (absent : comportement d'avant, PWA en cache) ; PR-gf-c-15 : `erwartet` (1er argument) = même chose
    const frisch = (await frischeListe()).map((x) => (x && x.id === id ? mitVorschlag(x) : x));   // A1 25.12 : la décision vaut pour les jours acceptés, et les écrit
    const a = frisch.find((x) => x && x.id === id) || null;
    if (!a || (vorher != null && a.status !== vorher)) zustandNeuLesen([ABWESENHEIT_KEY]);   // MA-TELEFON 23.12 : l'écran de ce poste a vieilli, il se relit au lieu de le demander à la personne
    if (!a) return { ok: false, rueckfrage: false, verdikt: null, konflikt: null, antrag: null, antraege: frisch, fehlt: true, meldung: ANTRAG_FEHLT_MELDUNG };   if (vorher != null && a.status !== vorher && a.status !== status) return { ok: false, ueberholt: true, veraltet: true, rueckfrage: false, verdikt: null, konflikt: null, antrag: a, antraege: frisch, fehlt: false, meldung: ANTRAG_UEBERHOLT_MELDUNG };   // P025-F7 : décidé ailleurs depuis le rendu — rien n'est écrit   // AUDIT 09.11 ② : le refus se DIT (App.jsx le montre)
    const konflikt = abwesenheitUeberschneidung(frisch, alsAbwesenheit(a),
      { ignoriereId: a.id });
    // Re-poser le statut qu'une demande porte DEJA n'est pas une seconde
    // absence : le geste est sans effet, et il ne se suspend pas.
    const verdikt = a.status === status ? null : ueberschneidungVerdikt(status, konflikt);
    if (verdikt) return { ok: false, rueckfrage: true, verdikt, konflikt,
      antrag: a, antraege: frisch, fehlt: false };
    // 27.10.2026 · R3.2 — UN SECOND CLIC N'EST PAS UNE SECONDE DÉCISION. L'état
    // frais porte déjà ce statut (et ce motif) : rien à écrire, et l'appelant ne
    // rejoue aucune suite (compte, libération, message).
    if (a.status === status && (!grund || a.grund === grund))
      return { ok: true, unveraendert: true, rueckfrage: false, verdikt: null, konflikt: null,
        antrag: a, antraege: frisch, fehlt: false };
    const stempel = jetzt || new Date().toISOString();
    // 09.11.2026 · FIX-TEAM (défaut APRÈS-A, circuit Antrag MA → Dispo → MA) : le motif de la DÉCISION a aussi son champ à lui
    // (`entscheidGrund`, que lit Für dich › Gesendet) ; et le texte que le MA avait mis dans `grund` (Sonstige : son anliegen)
    // n'est plus perdu quand le motif l'écrase — il passe dans `antragGrund`. `grund` garde son sens d'avant pour ses lecteurs.
    const liste = frisch.map((x) => (x && x.id === id
      ? { ...(status === "rueckfrage" ? rueckfrageFelder(x, vorschlag, stempel) : x), status, ...(grund ? { grund, entscheidGrund: grund,
          ...(x.grund && x.grund !== grund && !x.antragGrund && x.grund !== x.entscheidGrund ? { antragGrund: x.grund } : {}) } : {}), entschieden: stempel }
      : x));
    return { ok: entscheidGlockenWegNach(gespraechTerminNach(await durchSchreiber(schreibe, liste), a, status), a, status), rueckfrage: false,   // M9 L5-v2 (30.11) · C20 : sous abwesenheit:entscheid_glocke_weg_1130 (AUS = rien), la décision réussie retire les cloches « Neu: … » du cycle (hier : seul le balai manuel, aufraeumen.js:284) ; `ok` rendu tel quel · M9 L5-v2 · C24 : sous antraege:gespraech_termin_1130 (AUS = rien), un Gespräch accordé reçoit son Termin (dispo_chat_termin_anlegen) ou, sans moment, une tâche C43
      verdikt: null, konflikt: null, antrag: a, antraege: liste, fehlt: false };
  },

  /**
   * K3-FIX-MA-AU · 02-H1 (Audit 30.10.2026) — LA PORTE DE L'AU NACHGEREICHT.
   * Le Mitarbeiter (et plus seulement le bureau) dépose la pièce de SA
   * Krankmeldung. La porte relit l'état frais : la règle (`auNachreichenFehler`)
   * juge l'Antrag tel qu'il est MAINTENANT, et `mitAuNachgereicht` repart de
   * la liste fraîche — une AU déjà déposée n'est jamais remplacée.
   * → { ok, fehler, antrag, antraege }
   */
  async auNachreichen({ id, fileId, fname = "", akteur = null, jetzt = null, schreibe } = {}) {
    const frisch = await frischeListe();
    const a = frisch.find((x) => x && x.id === id) || null;
    const fehler = auNachreichenFehler(a, { fileId });
    if (fehler) return { ok: false, fehler, antrag: a, antraege: frisch };
    const liste = mitAuNachgereicht(frisch, id, { fileId, fname, akteur, jetzt });
    return { ok: await durchSchreiber(schreibe, liste), fehler: null, antrag: a, antraege: liste };
  },
  /**
   * 31.10.2026 · FEHLER 71 (b) — LE MITARBEITER REPREND SA PROPRE DEMANDE.
   * Derriere le schalter `read_from["abwesenheit:selbstrueckzug"] = "an"`.
   * STANDARD AUS (absent ou toute autre valeur) : la porte refuse et n'ecrit
   * rien — l'etat de Prod ne change pas.
   *   · seulement SA ligne (`name` = `wer`), et seulement tant que personne
   *     n'a tranche (`abwesenheitUnentschieden`) : une decision prise reste
   *     a la Disposition (`entscheiden`, « → stornieren » avec motif) ;
   *   · une MARQUE, jamais une suppression : `storniert`, le statut que tous
   *     les lecteurs connaissent deja (groupe « Storniert », jours liberes,
   *     aucun jour n'etait decompte), plus `zurueckgezogenVon/Am/zurueckGrund` ;
   *   · le motif est du, et la trace part (n°158) ;
   *   · aucun droit neuf : la porte ne s'ouvre qu'a l'auteur de la ligne.
   *   · un second clic sur SA reprise deja posee rend { ok, unveraendert }
   *     sans ecrire (ni ecrivain, ni seconde trace) ;
   * → { ok, unveraendert?, aus, fehlt, fremd, entschieden, monatZu?, antrag, antraege }
   * 06.11.2026 : `monatZu` (texte) = un mois couvert est clos, rien ecrit.
   */
  async zurueckziehen({ id, wer, grund, jetzt = null, schreibe, schalter = null, maId = null } = {}) {   // M3.w12c : `maId` = la fiche de la session (abwesenheit:zurueckziehen_maid_1122 ; AUS : ignoré)
    const frisch = await frischeListe();
    const nein = (was) => ({ ok: false, aus: false, fehlt: false, fremd: false,
      entschieden: false, ...was, antrag: null, antraege: frisch });
    if (!(await selbstrueckzugAn(schalter))) return nein({ aus: true });
    if (!String(grund || "").trim()) throw new Error("Grund ist Pflicht");
    const a = frisch.find((x) => x && x.id === id) || null;
    if (!a || a.deletedAt) return nein({ fehlt: true });
    const ich = namensSchluessel(wer || "");   // MA-05 : la règle de la liste du MA (gleicherName)
    if (!ich || namensSchluessel(a.name || "") !== ich || await zurueckziehenFicheFremd({ antrag: a, maId })) return nein({ fremd: true });   // M3.w12c : sous abwesenheit:zurueckziehen_maid_1122, la fiche aussi (AUS → false)
    // Un second clic n'est pas une seconde reprise : SA reprise est deja posee
    // sur l'etat frais, rien a ecrire (meme regle que `entscheiden`, l.174).
    if (a.status === "storniert" && namensSchluessel(a.zurueckgezogenVon || "") === ich)
      return { ok: true, unveraendert: true, aus: false, fehlt: false, fremd: false, entschieden: false, antrag: a, antraege: frisch };
    if (!abwesenheitUnentschieden(a.status)) return nein({ entschieden: true });
    // 06.11.2026 · K3/fn-retours — « UN MOIS CLOS NE BOUGE PLUS ». Ce n'est pas un
    // droit retire : la reprise touche chaque mois que la demande couvre, et
    // le meme `monatZu` que la paie (lohn/repository.js) la refuse, nommee.
    const mz = await monatZuFuer(a);
    if (mz) return nein({ monatZu: mz });
    const stempel = jetzt || new Date().toISOString();
    const neu = { ...a, status: "storniert", zurueckGrund: String(grund).trim(), // Lot 12 : `grund` reste celui de l'Antrag
      zurueckgezogenVon: String(wer).trim(), zurueckgezogenAm: stempel };
    const liste = frisch.map((x) => (x && x.id === id ? neu : x));
    // M1 (relecture K3-t3) : l'écrivain reçoit CE QUE LA PORTE A LU, pour
    // refuser une ligne que Dispo a tranchée entre-temps.
    const ok = await durchSchreiber(schreibe, liste, { gelesen: a });
    if (!ok) {
      const frischNach = await frischeListe(); const jetztDa = frischNach.find((x) => x && x.id === id) || null;   // P3 P102 : la relecture d'après le refus est gardée
      if (jetztDa && !abwesenheitUnentschieden(jetztDa.status)) return nein({ entschieden: true }); if (luAn(LU_SCHALTER.ZURUECK_FRISCH)) { const da = jetztDa && !jetztDa.deletedAt ? jetztDa : null; return { ok: false, aus: false, fehlt: !da, fremd: false, entschieden: false, antrag: da, antraege: frischNach }; }   // P3 P102 (clé abwesenheit:zurueck_frisch, AUS) : refus non nommé → ce que la porte a RELU
    }
    if (ok) await logEreignis({ domaene: "antraege", aktion: "antrag_zurueckgezogen", akteur: neu.zurueckgezogenVon,
      vorher: a.status, nachher: "storniert", grund: neu.zurueckGrund,
      ref: { antragId: a.id, typ: "Abwesenheit", name: a.name, von: a.von || null, bis: a.bis || null, selbst: true } })
      .catch((e) => console.warn("[abwesenheit] Verlauf", e));
    if (!ok && luAn(LU_SCHALTER.ZURUECK_EHRLICH)) return { ok, aus: false, fehlt: false, fremd: false, entschieden: false, antrag: a, antraege: frisch }; return { ok, aus: false, fehlt: false, fremd: false, entschieden: false, antrag: neu, antraege: liste };   // P1 P58 : refus non nommé → rien d'écrit, on rend la ligne lue
  },

  /** 12.11.2026 · ba04-8 (M1.ba-03) — LA KRANKMELDUNG QUE LE SYSTÈME A OUVERTE, LE SYSTÈME LA RETIRE.
   *  « nicht durchgeführt — Krank gemeldet » ouvre `krank-df-…` (ausDurchfuehrung.js, quelle
   *  `durchfuehrung`, `eingereicht`). Corrigé ensuite (durchgeführt, autre motif, repris), le constat
   *  la laissait ouverte chez la Verwaltung pour un jour travaillé : `zurueckziehen` n'est qu'à l'auteur.
   *  Cette porte ne touche QUE la ligne `quelle: "durchfuehrung"` de ce nom et de ce jour encore
   *  `eingereicht` — jamais une ligne accordée, refusée ou saisie à la main. Une MARQUE (`storniert`,
   *  `zurueckGrund`), jamais une suppression ; mois clos → refus nommé (`monatZu`) ; trace au Verlauf.
   *  Aucune suite de paie : une Krankmeldung `eingereicht` n'en a pas.
   * → { ok, unveraendert?, fehlt?, entschieden?, monatZu?, antrag } */
  async ausDurchfuehrungErledigen({ name, maId = null, tag, grund, akteur = null, jetzt = null } = {}) {
    const wer = String(name || "").trim().toLowerCase(), t = String(tag || "").slice(0, 10);
    if (!String(grund || "").trim()) throw new Error("Grund ist Pflicht");
    if (!wer || !/^\d{4}-\d{2}-\d{2}$/.test(t)) return { ok: false, fehlt: true, antrag: null };
    const frisch = await frischeListe();
    const passt = (x) => x && !x.deletedAt && x.quelle === "durchfuehrung" && x.typ === "krank"
      && (maId && x.maId ? x.maId === maId : String(x.name || "").trim().toLowerCase() === wer)   // 24.12 : jamais la Krankmeldung d'un homonyme
      && String(x.von || "").slice(0, 10) === t && String(x.bis || x.von || "").slice(0, 10) === t;
    const kandidaten = frisch.filter(passt);
    const a = kandidaten.find((x) => x.status === "eingereicht") || null;
    if (!a) {
      if (kandidaten.some((x) => x.status === "storniert")) return { ok: true, unveraendert: true, antrag: kandidaten.find((x) => x.status === "storniert") };
      return { ok: false, fehlt: !kandidaten.length, entschieden: !!kandidaten.length, antrag: null };
    }
    const mz = await monatZuFuer(a);
    if (mz) return { ok: false, monatZu: mz, antrag: null };
    const neu = { ...a, status: "storniert", zurueckGrund: String(grund).trim(),
      zurueckgezogenVon: String(akteur || "System (Durchführung)").trim(), zurueckgezogenAm: jetzt || new Date().toISOString() };
    const ok = await zeilenSchreiber(a.id)(frisch.map((x) => (x && x.id === a.id ? neu : x)), { gelesen: a });
    if (!ok) return { ok: false, entschieden: true, antrag: null };
    // La trace du Verlauf est posée par l'appelant (ausDurchfuehrung.js#krankAusDurchfuehrungZuruecknehmen) :
    // cette porte garde ses deux traces d'origine (banc lauf4/gs0-abwesenheit-erfassen ⑦).
    return { ok: true, antrag: neu, vorher: a.status };
  },

};

/** (tour 3) L'ECRIVAIN de `zurueckziehen`, UNE LIGNE A LA FOIS. La porte lui passe
 *  la liste qu'ELLE a lue ; ecrire cette liste entiere effacait toute ligne
 *  arrivee entre sa lecture et l'ecriture (autre appareil, Disposition). On
 *  relit l'etat frais et on ne remplace QUE la ligne reprise. Ligne disparue :
 *  rien n'est ecrit (faux). Il vit ICI, dans le fichier de la porte : un ecrivain
 *  de `state:antraege` hors de ce fichier serait un chemin sans porte. */
export const zeilenSchreiber = (id) => async (liste, { gelesen = null } = {}) => {
  const zeile = (Array.isArray(liste) ? liste : []).find((x) => x && x.id === id);
  if (!zeile) return false;
  const l = await frischeListe();
  const frisch = l.find((x) => x && x.id === id);
  if (!frisch) return false;
  // M1 (relecture K3-t3) : une décision prise entre la lecture de la porte et
  // cette écriture n'est JAMAIS écrasée — ni une ligne tranchée, ni une ligne
  // dont le statut n'est plus celui que la porte a lu (Rückfrage posée).
  if (!abwesenheitUnentschieden(frisch.status)) return false;
  if (gelesen && String(frisch.status || "") !== String(gelesen.status || "")) return false;
  await sSet(ABWESENHEIT_KEY, l.map((x) => (x && x.id === id ? zeile : x)));
  return true;
};

/** Les mois (AAAA-MM) qu'une demande couvre, de `von` a `bis`.
 *  Plus de MAX_MONATE mois : { zuLang: n } — on ne tronque JAMAIS (un mois clos
 *  au-dela de la coupe passerait sans controle). */
const MAX_MONATE = 24;
function monateVon(a) {
  const v = String((a && a.von) || "").slice(0, 7);
  const b = String((a && (a.bis || a.von)) || "").slice(0, 7) || v;
  if (!/^\d{4}-\d{2}$/.test(v) || !/^\d{4}-\d{2}$/.test(b)) return [];
  const [vj, vm] = v.split("-").map(Number); const [bj, bm] = b.split("-").map(Number);
  const n = (bj - vj) * 12 + (bm - vm) + 1;
  if (n > MAX_MONATE) return { zuLang: n };
  const raus = []; let j = vj; let m = vm;
  for (let i = 0; i < n; i += 1) {
    raus.push(`${j}-${String(m).padStart(2, "0")}`);
    m += 1; if (m > 12) { m = 1; j += 1; }
  }
  return raus;
}
async function monatZuFuer(a) {
  const monate = monateVon(a);
  if (monate.zuLang) return `Der Zeitraum ${String(a.von).slice(0, 7)} umfasst ${monate.zuLang} Monate — mehr als ${MAX_MONATE} kann das Zurückziehen nicht auf geschlossene Monate prüfen. Nichts wurde geändert.`;
  const { monatZu } = await import("../lohn/repository.js");
  for (const m of monate) { const t = await monatZu(m); if (t) return t; }
  return null;
}

/** Le schalter de `zurueckziehen` — STANDARD AUS. Un booleen passe par
 *  l'appelant (banc) l'emporte ; sinon `read_from` (backendFlag.schalterAn),
 *  et toute erreur de lecture vaut AUS. */
export const SELBSTRUECKZUG_SCHALTER = "abwesenheit:selbstrueckzug";
async function selbstrueckzugAn(schalter) {
  if (typeof schalter === "boolean") return schalter;
  try {
    const { schalterAn } = await import("../../data/backendFlag.js");
    return schalterAn(SELBSTRUECKZUG_SCHALTER) === true;
  } catch { return false; }
}

export const _abwesenheitTorRoh = kv;
/** La porte, dans la file d'ecriture de SA cle : deux gestes ne se
 *  chevauchent plus, et le second relit ce que le premier a ecrit. */
export const abwesenheitTor = seriellesRepository(ABWESENHEIT_KEY, kv,
  { nurLesen: ["liste"],
  // 17.09.2026 — domaine `abwesenheit` : EXACTEMENT les profils qui peuvent
  // ouvrir la vue « abwesenheiten » aujourd'hui. Le Mitarbeiter, lui, n'a pas
  // de profil Dispo : la garde se tait pour lui (il depose un Antrag).
  wache: torWache("abwesenheit"),
});

// ============================================================
//  12.11.2026 · T06 (M1.ba-02) — URLAUB ACCORDÉ : RACCOURCIR OU ANNULER.
//  Deux portes de plus sur la MÊME clé et la MÊME file d'écriture
//  (`sSeriell(ABWESENHEIT_KEY)`, comme `abwesenheitTor`), posées ICI, en fin
//  de fichier : les portes d'avant, leurs lignes et leurs traces ne bougent pas.
//  Derrière read_from["abwesenheit:aenderung_nach_genehmigung"] (STANDARD AUS).
//  @rueckweg aenderungEntscheiden — une demande d'Änderung se clôt par la
//  décision du bureau (angenommen / abgelehnt avec motif), sur la même ligne ;
//  rien ne s'efface.
// ============================================================
// T06 (12.11, train 36) : les deux aides ci-dessous sont posées AVANT la façade, pas après :
// le balayage n158 ⑦ coupe le corps de la DERNIÈRE méthode à la fin du fichier, et y
// voyait le sSet( de aenderungSchreiben (« écriture muette aenderungEntscheiden ») alors
// que la porte trace (aenderungSpur → logEreignis). Fonctions hissées : rien ne change à l'exécution.
/** T06 — le jour de Berlin (AAAA-MM-JJ), celui que juge aussi le serveur. */
function berlinHeute() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date());
}

/** T06 — L'ÉCRIVAIN DE L'ÄNDERUNG, UNE LIGNE À LA FOIS (modèle `zeilenSchreiber`) :
 *  relit l'état frais et ne remplace QUE cette ligne, et seulement si elle est
 *  encore celle que la porte a lue (statut, dates, demande) — une décision
 *  posée entre-temps n'est jamais écrasée. Il vit ICI, dans le fichier de la porte. */
async function aenderungSchreiben(zeile, gelesen) {
  const l = await frischeListe();
  const frisch = l.find((x) => x && x.id === zeile.id);
  if (!frisch) return false;
  const gleich = (x, y) => String(x.status || "") === String(y.status || "") && String(x.von || "") === String(y.von || "")
    && String(x.bis || "") === String(y.bis || "") && JSON.stringify(x.aenderung || null) === JSON.stringify(y.aenderung || null);
  if (!gleich(frisch, gelesen)) return false;
  await sSet(ABWESENHEIT_KEY, l.map((x) => (x && x.id === zeile.id ? zeile : x)));
  return true;
}

const aenderungKv = {
  /**
   * 12.11.2026 · T06 (M1.ba-02) — « ÄNDERUNG BEANTRAGEN » SUR UN URLAUB ACCORDÉ.
   * Derrière `read_from["abwesenheit:aenderung_nach_genehmigung"] = "an"`
   * (STANDARD AUS : la porte refuse et n'écrit rien). Le Mitarbeiter, sur SA
   * ligne GENEHMIGT, pose seulement `aenderung` = { art: storno|kuerzen,
   * von?, bis?, grund, am, status: "offen" } (le serveur l'admet par le geste
   * (d) de la garde trg_15v, même interrupteur). Rien d'autre ne change : le
   * congé reste accordé tant que le bureau n'a pas tranché.
   * → { ok, aus, fehlt, fremd, fehler?, antrag, antraege }
   */
  async aenderungBeantragen({ id, wer, art, von = null, bis = null, grund, heute = null, jetzt = null, schalter = null, maId = null } = {}) {   // ROUGES 1218 : `maId` = la fiche de la session (fix:abwesenheit_fremd_maid_1218 ; AUS : ignoré)
    const frisch = await frischeListe();
    const nein = (was) => ({ ok: false, aus: false, fehlt: false, fremd: false, ...was, antrag: null, antraege: frisch });
    if (!aenderungAn(schalter)) return nein({ aus: true });
    const a = frisch.find((x) => x && x.id === id) || null;
    if (!a || a.deletedAt) return nein({ fehlt: true });
    const ich = String(wer || "").trim().toLowerCase();
    if (!ich || String(a.name || "").trim().toLowerCase() !== ich || await aenderungFicheFremd({ antrag: a, maId })) return nein({ fremd: true });   // ROUGES 1218 : sous fix:abwesenheit_fremd_maid_1218, la fiche aussi quand la ligne en porte une (AUS → false)
    const tag = heute || berlinHeute();
    const fehler = aenderungFehler(a, { art, von, bis, grund }, tag);
    if (fehler) return nein({ fehler });
    const ae = { art, ...(art === "kuerzen" ? { von: String(von).slice(0, 10), bis: String(bis).slice(0, 10) } : {}),
      grund: String(grund).trim(), am: jetzt || new Date().toISOString(), status: "offen" };
    const zeile = { ...a, aenderung: ae };
    const ok = await aenderungSchreiben(zeile, a);
    if (ok) await aenderungSpur.beantragt({ akteur: String(wer).trim(),
      vorher: a.status, nachher: a.status, grund: ae.grund,
      ref: { antragId: a.id, typ: "Abwesenheit", name: a.name, von: a.von || null, bis: a.bis || null, art, neuVon: ae.von || null, neuBis: ae.bis || null } })
      .catch((e) => console.warn("[abwesenheit] Verlauf", e));
    return { ok, aus: false, fehlt: false, fremd: false, antrag: ok ? zeile : a, antraege: frisch.map((x) => (ok && x && x.id === id ? zeile : x)) };
  },

  /**
   * T06 — LE BUREAU TRANCHE L'ÄNDERUNG. Même interrupteur.
   *   `annehmen` faux : `grund` obligatoire ; la demande passe « abgelehnt »,
   *     le congé reste tel quel.
   *   `annehmen` vrai : les jours passés sont REJUGÉS au jour de la décision ;
   *     storno → status « storniert » ; kuerzen → von/bis neufs (l'ancienne
   *     période reste dans `aenderung.alt`). Le SOLDE suit par `wirkung`
   *     (urlaubAenderungWirkung : urlaubStornieren puis urlaubVerbuchen),
   *     que l'appelant passe — la porte n'écrit pas le compte elle-même.
   * → { ok, aus, fehlt, keine, fehler?, antrag, antraege, wirkung? }
   */
  async aenderungEntscheiden({ id, annehmen, grund = "", akteur = null, heute = null, jetzt = null, schalter = null, wirkung = null } = {}) {
    const frisch = await frischeListe();
    const nein = (was) => ({ ok: false, aus: false, fehlt: false, keine: false, ...was, antrag: null, antraege: frisch });
    if (!aenderungAn(schalter)) return nein({ aus: true });
    const a = frisch.find((x) => x && x.id === id) || null;
    if (!a || a.deletedAt) return nein({ fehlt: true });
    const ae = a.aenderung;
    if (!ae || ae.status !== "offen" || a.status !== "genehmigt") return nein({ keine: true });
    const f0 = entscheidFehler({ annehmen, grund });
    if (f0) return nein({ fehler: f0 });
    const stempel = jetzt || new Date().toISOString();
    const wer = String(akteur || "").trim() || null;
    let zeile;
    if (!annehmen) {
      zeile = { ...a, aenderung: { ...ae, status: "abgelehnt", entscheidGrund: String(grund).trim(), entschiedenVon: wer, entschiedenAm: stempel } };
    } else {
      const f1 = aenderungFehler(a, ae, heute || berlinHeute());
      if (f1) return nein({ fehler: f1 });
      const fertig = { ...ae, status: "angenommen", alt: { von: a.von, bis: a.bis || a.von }, entschiedenVon: wer, entschiedenAm: stempel,
        ...(String(grund || "").trim() ? { entscheidGrund: String(grund).trim() } : {}) };
      zeile = ae.art === "storno"
        ? { ...a, status: "storniert", grund: ae.grund, entschieden: stempel, aenderung: fertig }
        : { ...a, von: ae.von, bis: ae.bis, aenderung: fertig };
    }
    const ok = await aenderungSchreiben(zeile, a);
    let w = null;
    if (ok && annehmen && typeof wirkung === "function") {
      try { w = await wirkung(a, zeile); } catch (e) { console.warn("[abwesenheit] Änderung · Konto", e); w = { ok: false, fehler: e }; }
    }
    if (ok) await (annehmen ? aenderungSpur.angenommen : aenderungSpur.abgelehnt)({ akteur: wer,
      vorher: a.status, nachher: zeile.status, grund: annehmen ? ae.grund : String(grund).trim(),
      ref: { antragId: a.id, typ: "Abwesenheit", name: a.name, von: a.von || null, bis: a.bis || null, art: ae.art, neuVon: zeile.von || null, neuBis: zeile.bis || null } })
      .catch((e) => console.warn("[abwesenheit] Verlauf", e));
    return { ok, aus: false, fehlt: false, keine: false, antrag: ok ? zeile : a, antraege: frisch.map((x) => (ok && x && x.id === id ? zeile : x)), wirkung: w };
  },
  /**
   * A1 · 25.12.2026 — LA PERSONNE RÉPOND AUX JOURS PROPOSÉS (datumVorschlag.js). Seulement SA ligne, seulement une proposition ouverte ;
   * la ligne revient en « eingereicht » avec la réponse, ce que la garde du serveur admet déjà. Le bureau décide toujours.
   * → { ok, text?, antrag }
   */
  async datumAntworten({ id, wer, ja, maId = null, jetzt = null, schreibe } = {}) {
    const frisch = await frischeListe(), nein = (text) => ({ ok: false, text, antrag: null }), a = frisch.find((x) => x && x.id === id && !x.deletedAt) || null;
    if (!a) return nein("Dieser Antrag existiert nicht mehr"); const ich = namensSchluessel(wer || "");
    if (!ich || namensSchluessel(a.name || "") !== ich || (maId && a.maId && String(a.maId) !== String(maId))) return nein("Dieser Antrag gehört nicht dir");
    const v = vorschlagOffen(a); if (!v) return nein("Diese Frage ist nicht mehr offen.");
    const neu = { ...a, status: "eingereicht", rueckfrageAntwort: vorschlagAntwort(v, !!ja), rueckfrageAntwortAm: jetzt || new Date().toISOString() };
    if (!(await durchSchreiber(schreibe, frisch.map((x) => (x && x.id === id ? neu : x)), { gelesen: a }))) return nein("Nicht gespeichert. Bitte noch einmal.");
    zustandNeuLesen([ABWESENHEIT_KEY]);
    await aenderungSpur.datumBeantwortet({ akteur: String(wer).trim(), vorher: a.status, nachher: neu.status, grund: neu.rueckfrageAntwort,
      ref: { antragId: a.id, typ: "Abwesenheit", name: a.name, von: a.von || null, bis: a.bis || null, selbst: true } }).catch((e) => console.warn("[abwesenheit] Verlauf", e));
    try { const [{ notificationsRepository }, { antragEntscheider }] = await Promise.all([import("../notifications/repository.js"), import("../antraege/logic.js")]); await notificationsRepository.sendeAlle(vorschlagGlocken(neu, !!ja, antragEntscheider("urlaub"))); } catch (e) { console.warn("[abwesenheit] Glocke", e); }
    return { ok: true, antrag: neu };
  },

};

export const abwesenheitAenderungTor = seriellesRepository(ABWESENHEIT_KEY, aenderungKv, { wache: torWache("abwesenheit") });
