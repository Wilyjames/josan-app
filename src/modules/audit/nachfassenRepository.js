// ============================================================
//  LE MAGASIN DE LA RELANCE DU QM — `state:nachfassen`.
//
//  POURQUOI UN MAGASIN À PART, ET NON UN CHAMP DANS LA DEMANDE. C'est le
//  cœur du lot, et ce n'est pas un détail de rangement. Proprietaire a donné au
//  QM la LECTURE des deux files et le droit de POINTER (§0 bis l.280,
//  21 h 05) — pas celui d'écrire les demandes. Or écrire `nachgefasstAm`
//  DANS un Antrag ou DANS une Tankanfrage, c'est écrire dans `state:antraege`
//  ou dans le magasin du Kraftstoff, dont les portes sont fermées au QM
//  (`darfSchreiben("antraege","qm")` et `("kraftstoff","qm")` rendent false,
//  et c'est voulu). Le lui ouvrir pour y poser un seul champ reviendrait à
//  lui donner la file entière.
//
//  LA RELANCE EST DONC UN FAIT À ELLE, avec son magasin et son domaine :
//  « une seule autorité de mot pour un seul fait » (n°326) joue ici DANS LES
//  DEUX SENS — l'état d'une demande reste à son domaine, et la relance a le
//  sien. `antwortLage` (lib/antwortzeit.js) prend `nachgefasstAm` en ENTRÉE :
//  c'est l'appelant qui joint les deux, et rien ne se recopie.
//
//  LA GARDE EST CELLE DE LA MAISON. `torWache(QM_BEREICH.nachfassen)` — donc
//  `darfSchreiben`, donc `roles.js`, jamais une liste ici. Les lectures
//  restent hors file et hors garde : « une LECTURE ne se refuse pas »
//  (torwache.js:92-96).
//
//  ET LE GESTE NE TOUCHE À AUCUN ÉTAT. Wortlaut 287 : « il propose, il
//  n'ordonne pas ». Ce fichier n'importe aucun repository de demande, et
//  c'est délibéré : il n'en a pas les moyens, donc il n'en a pas la
//  tentation.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis, ohneWarten, verlaufAkteur } from "../../lib/verlauf.js";
import { QM_BEREICH } from "./rechte.js";
import { nachfassId, nachfassMeldung, nachfassGlocken } from "./nachfassen.js";
import { notificationsRepository } from "../notifications/repository.js";

export const NACHFASSEN_KEY = "state:nachfassen";

// LE MAGASIN EST UNE CARTE, PAS UN JOURNAL — et c'est le Gate Sweep qui me
// l'a appris. Ma première version empilait (`[...alt, neu]`) avec un
// identifiant pourtant stable : trois contrôles rouges d'un coup (WRONG
// ACTOR, DOUBLE CLICK, IDEMPOTENCE). Le critère de la maison est juste et je
// l'avais manqué — « une identité FABRIQUÉE au moment d'écrire est l'inverse
// d'une adresse », et un identifiant stable ne sert à rien si l'écriture
// n'est pas ADRESSÉE. Un double clic créait donc deux relances.
//
// ET LE MODÈLE JUSTE ÉTAIT LÀ : seul le DERNIER regard compte (c'est tout
// l'objet de `letzterRegard`). Le magasin tient donc une case par demande,
// adressée par `nachfassId` ; l'historique, lui, vit au Verlauf, qui est fait
// pour ça. Une relance ne s'empile plus : elle remplace son propre regard.
const leer = () => ({ eintraege: {} });
const laden = async () => (await sGet(NACHFASSEN_KEY, leer())) || leer();
const clean = (x) => String(x == null ? "" : x).trim(), NACHFASS_DOPPELKLICK_MS = 60 * 1000;   // 04.11.2026 · AUD-GATE-SWEEP : fenêtre du second clic

/** Trace best-effort : un journal muet ne fait jamais échouer le geste —
 *  c'est le mot pour mot de `notation/repository.js:160`. */
async function spure(e) {
  try { const lauf = logEreignis({ domaene: QM_BEREICH.nachfassen, ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[nachfassen] Verlauf", err); }
}

const _roh = {
  /** Toutes les relances posées, les plus récentes d'abord. */
  async liste() {
    const s = await laden();
    return Object.values((s && s.eintraege) || {})
      .sort((a, b) => clean(b.ts).localeCompare(clean(a.ts)));
  },

  /** LE DERNIER REGARD porté sur une demande, ou "" — c'est ce que
   *  `antwortLage` attend sous le nom `nachgefasstAm`. La leçon
   *  d'Unterkunft (logic.js:316-319) : sans ce dernier regard, « une relance
   *  confirmée le lundi resonnerait le lundi suivant à l'identique ». */
  async letzterRegard(art, refId) {
    const schluessel = nachfassId(art, refId);
    if (!schluessel) return "";
    const s = await laden();
    const e = ((s && s.eintraege) || {})[schluessel];
    return (e && clean(e.ts)) || "";
  },

  /** Les derniers regards d'une file entière, `{ refId: ts }` — une lecture
   *  pour tout l'écran, et non une par ligne. */
  async regardJe(art) {
    const a = clean(art);
    const s = await laden();
    const raus = {};
    for (const e of Object.values((s && s.eintraege) || {})) {
      if (!e || clean(e.art) !== a) continue;
      const r = clean(e.refId), t = clean(e.ts);
      if (r && (!raus[r] || t > raus[r])) raus[r] = t;
    }
    return raus;
  },

  /** POINTER une demande ouverte. Rend la cloche à envoyer et le nouveau
   *  dernier regard. N'écrit RIEN dans la demande — voir l'en-tête. */
  async nachfassen({ art, refId, werkstunden = null, jetzt = null, wer = null, titel = "", ort = "", view = "" } = {}) {
    const a = clean(art), r = clean(refId);
    if (!a || !r) throw new Error("Nachfassen ohne Anfrage");
    const schluessel = nachfassId(a, r);
    const s = await laden();
    const eintraege = { ...((s && s.eintraege) || {}) };
    // R3.3 (Inhaber, Etappe 2 point 4) : le rang de la relance, lu au magasin.
    const vor = eintraege[schluessel];
    const vorNummer = vor ? (Number.isInteger(vor.nummer) && vor.nummer > 0 ? vor.nummer : 1) : 0;
    const meldung = nachfassMeldung({ art: a, refId: r, wer, titel, ort, view, werkstunden, nummer: vorNummer + 1,
      autor: (verlaufAkteur() || {}).name || "", ts: jetzt || new Date().toISOString() });
    if (!meldung) throw new Error("Nachfassen: unbekannte Warteschlange „" + a + "“");
    // LE SECOND CLIC EST RECONNU ET RENDU, SANS RIEN ÉCRIRE. La garde teste un CHAMP du regard relu (son ts), et non son absence.
    // 04.11.2026 · AUD-GATE-SWEEP — le ts égal ne tenait qu'avec une heure INJECTÉE ; à l'écran `jetzt` manque : un clic dans la minute est la même relance.
    const schon = eintraege[schluessel], abstand = schon ? Date.parse(meldung.ts) - Date.parse(clean(schon.ts)) : NaN;
    const zweiterKlick = schon && (clean(schon.ts) === clean(meldung.ts) || (abstand >= 0 && abstand < NACHFASS_DOPPELKLICK_MS));
    if (zweiterKlick)
      return { meldung: { ...meldung, nummer: vorNummer || 1 }, nachgefasstAm: clean(schon.ts), wiederholung: true };
    const eintrag = { id: schluessel, art: a, refId: r, ts: meldung.ts, nummer: meldung.nummer,
      autor: meldung.autor, akteurRolle: (verlaufAkteur() || {}).drole || "", rollen: meldung.rollen };
    eintraege[schluessel] = eintrag;
    await sSet(NACHFASSEN_KEY, { ...s, eintraege });
    // L'auteur et l'heure au Verlauf — l'ordre le demande nommément.
    await spure({ aktion: "qm_nachgefasst", ziel: eintrag.id,
      nachher: { art: a, refId: r, rollen: meldung.rollen, ts: eintrag.ts } });
    return { meldung, nachgefasstAm: eintrag.ts, vorherNummer: vorNummer || null };
  },
};

export const nachfassenRepository = seriellesRepository(NACHFASSEN_KEY, _roh, {
  nurLesen: ["liste", "letzterRegard", "regardJe"],
  // LE DOMAINE EST ÉCRIT EN LITTÉRAL ICI, ET C'EST OBLIGATOIRE — mesuré.
  // Le lecteur du Gate Sweep cherche `wache: torWache("…"` avec une chaîne
  // entre guillemets (`gate-sweep.mjs:654`). Passer `QM_BEREICH.nachfassen`,
  // pourtant plus propre à l'œil, rend la porte INVISIBLE au balayage : elle
  // ressortait « WRONG ACTOR — aucune vérification de droit avant l'écriture »
  // alors que la garde était bien là. C'est la pratique de la maison
  // (`notation/repository.js:1127` écrit `torWache("notation", …)`), et le
  // banc vérifie que ce littéral et `QM_BEREICH.nachfassen` ne divergent pas.
  wache: torWache("nachfassen"),
});

// ============================================================
//  TRAIN 5 (23.10.2026) — LA CLOCHE EST REMISE, PAR LA PORTE DE LA CLOCHE.
//
//  `nachfassen()` rend la cloche « à envoyer » et n'envoie rien : c'est
//  voulu (ce magasin n'écrit que le regard). Mais aucun appelant ne
//  l'envoyait, et le décideur ne l'apprenait jamais. Les écrans appellent
//  donc ceci APRÈS la porte : la cloche part par `notificationsRepository`
//  (domaine `meldungen`, ouvert à tous les profils), une par destinataire
//  (`nachfassGlocken`).
//
//  BEST-EFFORT, ET DIT. Une cloche ratée ne défait pas la relance déjà
//  écrite (doctrine B, notifications/repository.js) : on rend `false`, et
//  l'écran le DIT au lieu d'annoncer « Nachgefasst ✓ » sur un silence.
//  Le second clic (`wiederholung`) n'a rien écrit : il ne sonne pas.
// ============================================================
export async function nachfassGlockeLaeuten(ergebnis) {
  if (!ergebnis || ergebnis.wiederholung) return false;
  const lot = nachfassGlocken(ergebnis.meldung);
  if (!lot.length) return false;
  try { await notificationsRepository.sendeAlle(lot); }
  catch (err) { console.warn("[nachfassen] Glocke", err); return false; }
  // R3.3 (Inhaber, Etappe 2 point 4) : la cloche de la relance PRECEDENTE part
  // — la nouvelle la remplace, sans empiler. Un retrait rate ne defait pas
  // l'envoi qui vient de reussir.
  if (ergebnis.vorherNummer) {
    const alt = nachfassGlocken({ ...ergebnis.meldung, nummer: ergebnis.vorherNummer }).map((n) => n.id);
    try { await notificationsRepository.zurueckziehenAlle(alt); }
    catch (err) { console.warn("[nachfassen] alte Glocke", err); }
  }
  return true;
}
