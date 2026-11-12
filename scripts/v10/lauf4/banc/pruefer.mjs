// ============================================================
//  LAUF 4 · LE BANC · LES CONTRÔLES DU GATE SWEEP JOUÉS (Wortlaut 540, §5).
//
//  Le Gate Sweep d'aujourd'hui (src/diagnose/gate-sweep.json) est une preuve
//  TEXTUELLE : une ligne de source par contrôle et par porte. Ici chaque
//  contrôle devient un ESSAI, joué sur une copie du monde (sandkasten.mjs)
//  qui est rendue ensuite. Un exécuteur par contrôle ; chacun rend
//    { kontrolle, verdict: PASS | FAIL | NICHT_SPIELBAR, stand, motif, mesure }.
//  `stand` est ce que le registre affirme pour cette porte : « gruen » (la
//  garde existe, l'essai doit la voir agir) ou « ohne:<code> » (la porte
//  affirme un autre comportement, et l'essai joue CE comportement : G0
//  l'écriture sans motif passe, M2 elle passe après la clôture, N0 aucun avis
//  ne part, I0 et D2 et D4 la répétition ne double rien, V1 il n'y a pas de
//  droit à retirer, W3 un constat ne se refuse pas). Un code dont l'essai
//  n'est pas encore écrit rend NICHT_SPIELBAR avec son code : rien n'est vert
//  par défaut.
//
//  LES ESSAIS, tels que le §5 les décrit :
//    GOOD ACTOR          la porte écrit pour le bon rôle (le passage du geste)
//    WRONG ACTOR         la même écriture sous un profil sans droit du domaine :
//                        refus, et le monde n'a pas bougé
//    LIVE RIGHT REMOVED  le droit retiré dans la matrice (setSchreibRechteAktuell)
//                        entre deux appels de la même session : refus
//    CLOSED MONTH        le mois du geste clos par sa porte (Monatsabschluss et
//                        Büro), l'horloge au 3 du mois suivant : l'écriture datée
//                        du mois clos est refusée
//    MISSING REASON      le champ du motif vidé : refus
//    STALE VERSION/CAS   deux écritures préparées sur la même lecture : la
//                        seconde est refusée, collision nommée
//    DOUBLE CLICK        deux appels en vol : le monde est celui d'un seul appel
//    IDEMPOTENCE         le geste rejoué : le monde ne change pas
//    AUDIT               l'acte est au journal (state:eventlog), avec l'acteur
//                        et le motif
//    NOTIFICATION        l'avis existe pour le destinataire que le geste nomme
//                        (`kontrollParameter.NOTIFICATION.an`, un nom ou une
//                        liste), livré à sa cloche par la règle de l'app, et à
//                        lui seul : aucun autre avis ne part, et aucune autre
//                        cloche ne le reçoit
//    RÜCKWEG             le geste inverse remet l'état d'avant
//
//  Paramètres facultatifs d'un essai : `geste.kontrollParameter[<contrôle>]`
//  (bereich, akteur, monat, feld, eingabe, tor, an). Sans eux, l'essai se
//  déduit du registre et de l'eingabe.
// ============================================================
import { vi } from "vitest";
import { gleicherName } from "../../../../src/lib/format.js";
import { setSchreibRechteAktuell, schreibRollen, unentziehbar } from "../../../../src/lib/roles.js";
import { notificationsRepository } from "../../../../src/modules/notifications/repository.js";
import { abschlussRepository } from "../../../../src/modules/abschluss/repository.js";
import { bueroRepository } from "../../../../src/modules/lohn/buero.js";
import { DATENSATZ } from "../../../../src/__tests__/vt2609/welt/welt.js";
import { akteurAus, akteurVonDrole, alsSitzung, falscherProfil, ALLE_PROFILE } from "./akteure.mjs";
import { torAufloesen, torBereich, kontrollStand, rueckwegTor } from "./tore.mjs";
import { aufrufen, istKollisionsMotif } from "./ergebnis.mjs";
import { argumenteBauen } from "./aufrufer.mjs";
import { teamAn, serverAlsMem, fileLeeren } from "./teamspeicher.mjs";
import { zustandNehmen, zustandSetzen, fussabdruck, unterschiede, neueJournalEintraege, neueMeldungen, kanonisch, tiefeKopie, kopieDerArgumente, rechteVon, JOURNAL } from "./sandkasten.mjs";
import { LESER } from "./leser.mjs";
// 18.10.2026 — le juge lit les FICHES en lecture seule : une glocke déclarée
// AVEC sa condition (`bedingung` ou `wenn`, les deux noms vivent dans la
// table) ne s'exige pas d'un essai qui n'a pas joué la condition.
import { FAKTEN } from "../kontrollen.mjs";
import { lnMonatAusKey } from "../../../../src/modules/ln/logic.js";
import { glockeFuerMaGesendet } from "../../../../src/modules/einsatzsteuerung/planSenden.js";

/** Ce que les lecteurs du geste relisent dans l'état courant (pour le Rückweg). */
async function ablesen(lesen, ctx) {
  const out = [];
  for (const l of lesen) {
    try {
      const g = await LESER[l.schirm](l, ctx);
      out.push({ schirm: l.schirm, gefunden: !!g.gefunden, wert: g.gefunden ? g.wert ?? null : null, zustand: g.gefunden && g.zustand ? g.zustand.label : null });
    } catch (e) { out.push({ schirm: l.schirm, fehler: e.message }); }
  }
  return out;
}

const PASS = "PASS"; const FAIL = "FAIL"; const NS = "NICHT_SPIELBAR";
const r = (kontrolle, verdict, stand, motif, mesure = null) => ({ kontrolle, verdict, stand, motif, mesure });

/** Le stand du registre en une chaîne : « gruen », « ohne:G0 », ou « inconnu ». */
// ------------------------------------------------------------
//  LE BANC DOIT S'APPLIQUER SA RÈGLE DANS LES DEUX SENS
//  (15.10.2026 — correctif ③, mesuré sur le rejeu des 28 jours)
// ------------------------------------------------------------
//  Un vert qui affirme un REFUS vérifie TOUJOURS que rien n'a bougé
//  (`ab.keys.length` ci-dessous, deux fois). Un vert qui affirme que
//  L'ÉCRITURE PASSE ne consultait JAMAIS le relevé : il était accordé sur la
//  seule foi de « la porte n'a pas levé ». `mesure.geschrieben` était écrit
//  sur les quatre lignes de preuve, et aucune ne le lisait.
//
//  Mesuré sur les 28 jours : 359 verts du passage, 84 sans aucune écriture
//  vue, 63 sur des portes d'ÉTAT une fois retirées les portes d'avis. Le cas
//  pur est `zurueckziehenAlle`, qui rend `{ entfernt: 0 }` sans lever :
//  « retirer toutes les notifications » n'en retire aucune, et le banc
//  verdissait.
//
//  LE VERDICT JUSTE N'EST PAS UN ROUGE. Le registre affirme « l'écriture
//  passe encore » ; si rien n'a été écrit, l'affirmation n'est NI CONFIRMÉE
//  NI DÉMENTIE. Le banc tient déjà ce raisonnement dans l'autre sens pour le
//  refus d'absence de M2 (plus bas) : on n'invente pas une règle, on
//  l'applique là où elle manque.
//
//  LA BORNE, DITE DANS LE MOTIF ET NON CACHÉE : `abweichung` est appelé avec
//  `mitMeldungen: false`, donc une porte dont le SEUL effet est un avis a un
//  relevé vide par construction. 21 des 84 cas mesurés sont dans ce cas.
//  L'abstention le dit, pour qu'on ne la lise pas comme un constat.
// ------------------------------------------------------------
/** Le vert du passage tient-il ? Rend `null` s'il tient, sinon le motif de
 *  l'abstention. Une seule maison pour les quatre contrôles. */
export function passageOhneSchrift(keys) {
  if (keys && keys.length) return null;
  return "la porte rend « ok » mais RIEN n'a été écrit : l'affirmation du registre "
    + "n'est ni confirmée ni démentie (les avis sont hors du relevé, mitMeldungen: false)";
}

// ------------------------------------------------------------
//  LE NOM QUE LE JOURNAL PORTE (M4-AUDIT:78, 15.10.2026)
// ------------------------------------------------------------
//  `treffer` comparait `e.akteur === wer` sur la chaîne brute. Le banc
//  cherche sous le LIBELLÉ (« VT2609 Projektmanager · Ruben Alt ») et le
//  journal porte le NOM (« Ruben Alt ») : 92 rouges du banc sur les 28 jours
//  du rejeu. On passe à `gleicherName`, l'autorité de la maison, et on réduit
//  le libellé à sa personne DES DEUX CÔTÉS — jamais d'un seul, sinon on
//  fabrique des égalités ailleurs.
//
//  DEUX CAS RESTENT ROUGES ET LE DOIVENT : « Dennis Baum » contre
//  « Fuhrpark-Manager », « p-rolle-qm » contre « Qualitätsmanagement VT2609 ».
//  Le journal y enregistre un RÔLE là où il doit enregistrer une personne.
//  Les absorber serait éteindre le défaut au lieu de le montrer.
// ------------------------------------------------------------
/** La personne d'un libellé : ce qui suit le dernier « · ». */
export const personeDesLibells = (x) => String(x == null ? "" : x).split("·").pop();
/** Deux libellés désignent-ils la même personne ? Réduction des DEUX côtés. */
export const personeDesLibelles = (a, b) => gleicherName(personeDesLibells(a), personeDesLibells(b));

function standVon(k, kontrolle) {
  const s = kontrollStand(k.torName, kontrolle);
  if (!s) return { text: "inconnu", code: null, gruen: true };
  return s.stand === "gruen" ? { text: "gruen", code: null, gruen: true } : { text: `ohne:${s.grund}`, code: s.grund, gruen: false };
}

// 05.11.2026 — UN SECOND CLIC DÉCIDÉ SE COMPTE, IL NE SE ROUGIT PAS (GO
//  coordinateur 05.11.2026 15:10, délégation le propriétaire). Même règle que
//  `monat` (CLOSED MONTH, Inhaber-Entscheid du 28.10) : le Gate Sweep lit
//  « gruen » sur un refus du corps (medizinischOeffnen : « Dokument nicht
//  gefunden »), mais la maison a DÉCIDÉ qu'une ouverture tracée est un fait
//  par ouverture, sans dédoublonnage. La fiche le dit sous `doppel` :
//  ergebnis « ok », `zweiteSortie: true`, la décision citée dans `zaehlt`.
//  Le contrôle se juge alors en D3 (`zweiteSortie`) : deux sorties réelles,
//  CHACUNE sa ligne `audit.aktion` — une ligne manquante reste un FAIL. Sans
//  décision citée, rien ne change.
function doppelStand(k) {
  const s0 = standVon(k, "DOUBLE CLICK");
  const d = (FAKTEN[k.torName] || {}).doppel;
  return s0.gruen && d && d.ergebnis === "ok" && d.zweiteSortie === true
    && /Entscheid|GO coordinateur/.test(String(d.zaehlt || ""))
    ? { text: "entscheid:D3", code: "D3", gruen: false } : s0;
}

/** Attendre que les écritures non attendues (trace de refus, cloche) se posent. */
// ------------------------------------------------------------
//  05.11.2026 · STALE VERSION/CAS mesuré sur le magasin d'équipe simulé.
// ------------------------------------------------------------
const NEBENSCHLUESSEL = /^(state:notifv2|state:eventlog|state:verlauf|verlauf:|notif)/;
async function kasMessen(k, b2, zweiter) {
  const SEED = 0x5eed2609, SEED_B = 0x0b0b2609;
  // ① L'AUTRE ONGLET, seul, depuis l'état d'avant : ce qu'il écrit.
  await zustandSetzen(k.vor);
  const hB = await mitZufall(SEED_B, () => alsSitzung(zweiter, async () => { const h = await rufenRoh(k.tor, b2); await ruhe(); return h; }));
  if (hB.ergebnis !== "ok") return { ns: `l'écriture de l'autre onglet est refusée seule (${hB.motif}) : il n'y a pas de version concurrente à poser` };
  const SB = await zustandNehmen();
  const vorMem = k.vor.mem || {};
  const kb = Object.keys(SB.mem).filter((x) => !NEBENSCHLUESSEL.test(x) && JSON.stringify(SB.mem[x]) !== JSON.stringify(vorMem[x]));
  for (const x of Object.keys(vorMem)) if (!(x in SB.mem) && !NEBENSCHLUESSEL.test(x)) kb.push(x);
  if (!kb.length) return { ns: "l'écriture de l'autre onglet ne change aucune clé : il n'y a pas de version concurrente à poser" };
  // ② LA RÉFÉRENCE : l'autre onglet d'abord, puis le mien, en série.
  const hBA = await mitZufall(SEED, () => alsSitzung(k.akteur, async () => {
    const v = await vorlaufSpielen(k.built); if (v) return v;
    const h = await rufenRoh(k.tor, k.built, { ohneVorlauf: true }); await ruhe(); return h; }));
  const SBA = await zustandNehmen();
  // ③ LE CONFLIT, sur le serveur à versions : je lis l'état d'avant, l'autre
  //    onglet écrit, puis j'écris.
  await zustandSetzen(k.vor);
  const wert = {}; for (const x of kb) wert[x] = SB.mem[x];
  const team = teamAn(vorMem, { schluessel: kb, wert });
  let hT;
  try {
    hT = await mitZufall(SEED, () => alsSitzung(k.akteur, async () => {
      const v = await vorlaufSpielen(k.built); if (v) return v;
      const h = await rufenRoh(k.tor, k.built, { ohneVorlauf: true }); await fileLeeren(); return h; }));
    await fileLeeren();
    if (!team.stats.falleGezogen.length) team.falleNachholen();
  } finally { await team.aus(); }
  const fin = serverAlsMem(team.server);
  const mesure = { cles: kb.slice(0, 8), piege: team.stats.falleGezogen, kollisionen: team.stats.kollisionen,
    moi: hT.ergebnis, motif: hT.motif || null, reference: hBA.ergebnis };
  if (!team.stats.falleGezogen.length)
    return { verdict: PASS, motif: `aucune clé commune : mon écriture ne touche aucune des clés que l'autre onglet écrit (${kb.slice(0, 3).join(", ")}), une perte est impossible`, mesure };
  // L'écriture de l'autre onglet doit survivre, clé par clé.
  const verloren = kb.filter((x) => {
    const b = SB.mem[x]; const f = fin[x];
    if (hT.ergebnis !== "ok") return JSON.stringify(kanonisch(f)) !== JSON.stringify(kanonisch(b));
    return false;
  });
  if (hT.ergebnis !== "ok") {
    if (verloren.length) return { verdict: FAIL, motif: `mon écriture est refusée (${hT.motif}), mais l'écriture de l'autre onglet n'est plus au serveur : ${verloren.slice(0, 3).join(", ")}`, mesure };
    return istKollisionsMotif(hT)
      ? { verdict: PASS, motif: `collision nommée (${hT.motif}) ; l'écriture de l'autre onglet est intacte`, mesure }
      : { verdict: PASS, motif: `mon écriture est refusée sur l'état frais (${hT.motif}) ; l'écriture de l'autre onglet est intacte`, mesure };
  }
  // Mon écriture est passée : le serveur doit porter les DEUX, comme en série.
  if (hBA.ergebnis !== "ok") return { ns: `en série, mon écriture après l'autre onglet est refusée (${hBA.motif}) alors qu'en conflit elle passe : la référence manque`, mesure };
  const pruefKeys = new Set(kb);
  for (const x of Object.keys(SBA.mem)) if (!NEBENSCHLUESSEL.test(x) && JSON.stringify(SBA.mem[x]) !== JSON.stringify(SB.mem[x])) pruefKeys.add(x);
  const a = { mem: {}, meldungen: [] }, b = { mem: {}, meldungen: [] };
  for (const x of pruefKeys) { a.mem[x] = SBA.mem[x]; b.mem[x] = fin[x]; }
  const ab = abweichung(a, b, { mitMeldungen: false });
  if (!ab.keys.length) return { verdict: PASS, motif: `collision ${team.stats.kollisionen ? "détectée, mutation rejouée sur l'état frais" : "absorbée"} : le serveur porte les deux écritures, comme en série`, mesure };
  if (globalThis.process && process.env.BANC_KAS_DEBUG) { const { writeFileSync } = await import("node:fs"); writeFileSync(process.env.BANC_KAS_DEBUG + "-" + String(k.torName).replace(/\W/g, "_") + ".json", JSON.stringify({ reference: a.mem, conflit: b.mem, vor: Object.fromEntries([...pruefKeys].map((x) => [x, vorMem[x]])), sb: Object.fromEntries([...pruefKeys].map((x) => [x, SB.mem[x]])) }, null, 1)); }
  return { verdict: FAIL, motif: `après la collision, le serveur ne porte pas les deux écritures : ${ab.details.join(" ; ")}`, mesure: { ...mesure, ecart: ab.keys } };
}

export async function ruhe() { for (let i = 0; i < 3; i++) await new Promise((res) => setImmediate(res)); }

/** Les portes que l'écran appelle avant celle du bouton (adaptateur, `vorlauf`). */
export async function vorlaufSpielen(built) {
  for (const v of built.vorlauf || []) {
    const t = await torAufloesen(v.tor);
    const r = await aufrufen(t.fn, v.args);
    if (r.ergebnis !== "ok") return { ...r, motif: `avant le geste, ${v.tor} : ${r.motif}` };
  }
  return null;
}

/** Appelle la porte (et ses appels d'avant et de suite) SANS poser de session. */
export async function rufenRoh(tor, built, { ohneVorlauf = false } = {}) {
  if (!ohneVorlauf) {
    const v = await vorlaufSpielen(built);
    if (v) return { ...v, vorlauf: false };
  }
  const h = await aufrufen(tor.fn, built.args);
  if (h.ergebnis === "ok" && built.nachlauf) {
    const n = await torAufloesen(built.nachlauf.tor);
    const nr = await aufrufen(n.fn, built.nachlauf.args);
    h.nachlauf = { tor: built.nachlauf.tor, ergebnis: nr.ergebnis, motif: nr.motif };
    if (nr.ergebnis !== "ok") return { ...h, ergebnis: "refus", motif: `appel de suite ${built.nachlauf.tor} : ${nr.motif}` };
  }
  return h;
}
/** Appelle la porte sous la session d'un acteur. */
export const rufen = (tor, akteur, built) => alsSitzung(akteur, async () => { const h = await rufenRoh(tor, built); await ruhe(); return h; });

/** Les chemins où deux valeurs canoniques diffèrent (trois au plus), pour nommer un écart. */
export function wo(a, b, pfad = "", out = []) {
  if (out.length >= 3) return out;
  const x = JSON.stringify(a); const y = JSON.stringify(b);
  if (x === y) return out;
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) wo(a[k], b[k], pfad ? `${pfad}.${k}` : k, out);
    return out;
  }
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) {
    a.forEach((v, i) => wo(v, b[i], `${pfad}[${i}]`, out));
    return out;
  }
  out.push(`${pfad || "<racine>"} : ${x === undefined ? "absent" : x.slice(0, 80)} → ${y === undefined ? "absent" : y.slice(0, 80)}`);
  return out;
}
function abweichung(z1, z2, { mitMeldungen = true } = {}) {
  const f1 = fussabdruck(z1); const f2 = fussabdruck(z2);
  if (!mitMeldungen) { delete f1["<meldungen>"]; delete f2["<meldungen>"]; }
  const keys = unterschiede(f1, f2);
  const details = keys.slice(0, 3).flatMap((key) => key === "<meldungen>"
    ? [`<meldungen> : ${(z1.meldungen || []).length} → ${(z2.meldungen || []).length} avis`]
    : wo(kanonisch((z1.mem || {})[key]), kanonisch((z2.mem || {})[key]), key));
  return { keys, details };
}

// ------------------------------------------------------------
//  DEUX REGLES QUE LES ESSAIS DU JOURNAL ET DE LA CLOCHE SE DOIVENT
//  (12.10.2026, apres instruction des 87 FAIL du 26.11)
// ------------------------------------------------------------
//  ① UN GESTE SANS EFFET N'A RIEN A TRACER. « Ganze Woche bestaetigen » sur
//     une semaine deja confirmee rend « ok » et n'ecrit rien : la porte le dit
//     elle-meme (« uniquement offen/pendeln »). Exiger de ce geste une ligne
//     de journal ou un avis, c'est reprocher a la maison de ne pas tracer un
//     acte qui n'a pas eu lieu. L'essai se declare donc INJOUABLE, avec son
//     motif, quand l'appel principal n'a RIEN change a l'etat (le journal et
//     la cloche eux-memes exclus de ce jugement : ce sont les temoins, pas
//     l'acte). Un geste REFUSE garde ses essais : un refus se trace.
//
//  ② LE MOTIF AU JOURNAL NE SE DOIT QUE LA OU LA PORTE L'EXIGE. Le champ
//     `grund` d'un eingabe n'est pas toujours une justification : pour
//     `kraftstoffRepository.einreichen` c'est la DESIGNATION de la demande
//     (« Kraftstoff B01 · Anfrage 1 · exact »), le sujet et non le motif. Le
//     registre tranche sans rien recopier : MISSING REASON vert signifie que
//     la porte REFUSE sans motif, donc que le motif fait partie de l'acte et
//     doit se relire au journal ; MISSING REASON « ohne » (G0) signifie
//     qu'aucun motif n'est demande, et son absence du journal n'est pas une
//     faute.
// ------------------------------------------------------------
/** Le motif que `ohneWirkung` rend, ou null quand le geste a bien ecrit. */
// 05.11.2026 — D3/D5 SE MESURE : « UN SECOND CLIC EST UNE SECONDE SORTIE
//  RÉELLE, QUI DOIT SA LIGNE ». Le contrôle se déclarait injouable sur ces
//  codes ; or l'affirmation se compte. La ligne est celle que la fiche
//  déclare (`audit.aktion`) ; l'appel principal en écrit n. Deux appels
//  (en vol pour DOUBLE CLICK, l'un après l'autre pour IDEMPOTENCE, avec la
//  MÊME soumission `k.built`) doivent aboutir tous deux et en écrire 2n. Une
//  sortie sans sa ligne, ou une seconde sortie refusée, contredit le code.
async function zweiteSortie(k, s, name) {
  if (k.haupt.ergebnis !== "ok") return r(name, NS, s.text, "le geste est refusé : il n'y a pas de sortie à doubler");
  const aktion = ((FAKTEN[k.torName] || {}).audit || {}).aktion;
  if (!aktion) return r(name, NS, s.text, `code ${s.code} : la fiche ne déclare pas la ligne (audit.aktion) que chaque sortie doit, rien à compter`);
  const zaehlen = (vor, nach) => neueJournalEintraege(vor, nach).filter((e) => e.aktion === aktion).length;
  const einmal = zaehlen(k.vor, k.nach);
  if (!einmal) return r(name, NS, s.text, `code ${s.code} : l'appel principal n'écrit pas sa ligne « ${aktion} » (c'est AUDIT qui le juge), rien à compter`);
  await zustandSetzen(k.vor);
  const hs = await alsSitzung(k.akteur, async () => {
    const v = await vorlaufSpielen(k.built);
    if (v) return [v, v];
    const b = () => ({ ...k.built, args: kopieDerArgumente(k.built.args) });
    const both = name === "DOUBLE CLICK"
      ? await Promise.all([rufenRoh(k.tor, b(), { ohneVorlauf: true }), rufenRoh(k.tor, b(), { ohneVorlauf: true })])
      : [await rufenRoh(k.tor, b(), { ohneVorlauf: true }), await rufenRoh(k.tor, b(), { ohneVorlauf: true })];
    await ruhe();
    return both;
  });
  const nach = await zustandNehmen();
  await zustandSetzen(k.nach);
  const zwei = zaehlen(k.vor, nach);
  const mesure = { erste: hs[0].ergebnis, zweite: hs[1].ergebnis, motif: hs[1].motif || hs[0].motif, aktion, einmal, zweimal: zwei };
  if (hs.some((h) => h.ergebnis !== "ok")) return r(name, FAIL, s.text, `code ${s.code} : la seconde sortie est refusée (${mesure.motif})`, mesure);
  if (zwei !== 2 * einmal) return r(name, FAIL, s.text, `code ${s.code} : deux sorties, ${zwei} ligne(s) « ${aktion} » au lieu de ${2 * einmal}`, mesure);
  return r(name, PASS, s.text, `code ${s.code} : deux sorties réelles, chacune sa ligne « ${aktion} » (${zwei})`, mesure);
}
// ------------------------------------------------------------
//  05.11.2026 · GO coordinateur 05.11.2026 15:10 — UNE CLOCHE PAR PIÈCE
//  (`glocke[].einmalJeStueck`, lohnRepository.nachweisErzeugt).
//
//  Décision : le MÊME Stundenzettel ne sonne pas une seconde fois ; la cloche
//  est dédoublonnée sur l'identité de la pièce (id déterministe
//  `nachweis-erzeugt:<mois|homme|bereich>`, et `meldungUnveraendert` rend
//  l'avis d'origine). Le juge mesure les deux moitiés :
//    · la première pièce : l'avis déclaré part, et il arrive à sa cloche ;
//    · la même pièce regénérée sur le monde d'après : AUCUN avis neuf.
//  Quand la pièce était déjà remise avant le geste, le geste EST la
//  regénération : aucun avis neuf, et la cloche de la pièce est toujours là.
// ------------------------------------------------------------
const anVon = (an) => {
  const m = /^(ma|dispo):(.+)$/.exec(String(an || ""));
  return !m ? null : m[1] === "ma" ? { art: "ma", id: m[2] } : { art: "dispo", drole: m[2] };
};
async function glockeJeStueck(k, s, jeStueck) {
  const typen = new Set(jeStueck.map((g) => String(g.typ || "")));
  const neu = neueMeldungen(k.vor, k.nach);
  const mesure = { avis: neu.map((n) => ({ id: n.id, an: n.an, typ: n.typ, ...(n.wieder ? { wieder: true } : {}) })) };
  const fremd = neu.filter((n) => !typen.has(String(n.typ || "")));
  if (fremd.length) return r("NOTIFICATION", FAIL, s.text, `un avis non déclaré part : ${fremd.map((n) => `${n.typ} → ${n.an}`).join(", ")}`, mesure);
  const seine = neu.filter((n) => typen.has(String(n.typ || "")));
  if (!seine.length) {
    // la pièce était déjà remise : sa cloche doit être là, inchangée
    const vorIds = new Set((k.vor.meldungen || []).filter(Boolean).map((n) => n.id));
    const da = (k.nach.meldungen || []).filter((n) => n && typen.has(String(n.typ || "")) && vorIds.has(n.id));
    mesure.vorhanden = da.map((n) => n.id);
    return da.length
      ? r("NOTIFICATION", PASS, s.text, `pièce regénérée à l'identique : aucun avis neuf, la cloche de la pièce est déjà là (${da.map((n) => n.id).join(", ")}) — une cloche par pièce (GO coordinateur 05.11.2026 15:10)`, mesure)
      : r("NOTIFICATION", FAIL, s.text, "aucun avis n'est parti, et aucune cloche de la pièce n'est au monde", mesure);
  }
  if (seine.some((n) => n.wieder)) return r("NOTIFICATION", FAIL, s.text, `la cloche de la pièce sonne de nouveau : ${seine.filter((n) => n.wieder).map((n) => n.id).join(", ")}`, mesure);
  // la première pièce : l'avis arrive à la cloche de son destinataire
  const pas = [];
  for (const n of seine) {
    const who = anVon(n.an);
    const liste = who ? await notificationsRepository.list(who) : [];
    if (!liste.some((x) => x && x.id === n.id)) pas.push(n.an);
  }
  if (pas.length) return r("NOTIFICATION", FAIL, s.text, `l'avis de la pièce n'arrive pas à la cloche de ${pas.join(", ")}`, mesure);
  // la même pièce, regénérée sur le monde d'après : aucun avis neuf
  await zustandSetzen(k.nach);
  const h = await alsSitzung(k.akteur, async () => {
    const x = await rufenRoh(k.tor, { ...k.built, args: kopieDerArgumente(k.built.args) }, { ohneVorlauf: true });
    await ruhe(); return x; });
  const nach2 = await zustandNehmen();
  await zustandSetzen(k.nach);
  const neu2 = neueMeldungen(k.nach, nach2);
  mesure.regeneriert = { ergebnis: h.ergebnis, motif: h.motif || null, avis: neu2.map((n) => ({ id: n.id, an: n.an, typ: n.typ, ...(n.wieder ? { wieder: true } : {}) })) };
  if (h.ergebnis !== "ok") return r("NOTIFICATION", FAIL, s.text, `la pièce regénérée est refusée (${h.motif})`, mesure);
  if (neu2.length) return r("NOTIFICATION", FAIL, s.text, `la pièce regénérée à l'identique sonne de nouveau : ${neu2.map((n) => `${n.typ} → ${n.an}`).join(", ")}`, mesure);
  return r("NOTIFICATION", PASS, s.text, `avis « ${seine[0].typ} » à ${[...new Set(seine.map((n) => n.an))].join(", ")} ; la même pièce regénérée ne sonne pas une seconde fois (GO coordinateur 05.11.2026 15:10)`, mesure);
}
function ohneWirkung(k) {
  if (k.haupt.ergebnis !== "ok") return null;
  const ab = abweichung(k.vor, k.nach, { mitMeldungen: false });
  return ab.keys.length ? null
    : "le geste n'ecrit rien dans l'etat (il rend « ok » sans effet) : il n'y a pas d'acte a tracer";
}
/** Vrai quand la porte exige un motif (MISSING REASON vert au registre). */
// ------------------------------------------------------------
//  UN ACTE REFUSÉ N'ÉCRIT RIEN : RIEN À EXIGER DE LUI (13.10.2026)
// ------------------------------------------------------------
//  La mesure qui a imposé cette règle, sur les jours rejoués du socle
//  72fb3858a : 498 échecs GOOD ACTOR sur 498, 487 échecs AUDIT sur 572 et 268
//  échecs NOTIFICATION sur 315 portaient sur un geste que la porte avait
//  REFUSÉ. Un acte refusé ne laisse ni ligne au journal ni avis à la cloche :
//  exiger l'un ou l'autre comptait UN refus TROIS fois, et transformait un
//  défaut d'entrée (le mien, le plus souvent, ou celui du geste) en trois
//  défauts d'app. Les candidats réels sont les gestes où la porte a rendu
//  « ok » : AUDIT 85, NOTIFICATION 47.
//
//  `ohneWirkung` ne couvrait pas ce cas : elle rend null dès que l'issue n'est
//  pas « ok », donc un refus la traversait et le contrôle jugeait quand même.
//  Le refus lui-même n'est pas perdu pour autant : il est jugé par l'ISSUE du
//  geste (l'oracle attendait « ok », la porte rend « refus »), une fois, à sa
//  place. Ici le contrôle se déclare SANS OBJET et nomme le refus, pour que
//  celui qui instruit remonte à la bonne cause du premier coup.
function refusAbgelehnt(k) {
  if (k.erwartet === "refus") return null;          // le refus EST l'attente : jugé ailleurs
  if (k.haupt.ergebnis !== "refus") return null;
  const pourquoi = k.haupt.motif ? ` (${k.haupt.motif})` : "";
  return `la porte a refusé le geste${pourquoi} : un acte refusé n'écrit rien, il n'y a ni trace ni avis à exiger de lui. Le refus est jugé par l'issue du geste.`;
}

/** Un refus de la GARDE de matrice (un droit), par opposition à un refus de
 *  règle ou de champ manquant. `torWache` (src/lib/torwache.js:80) construit
 *  toujours la même phrase ; deux modules l'enveloppent et la passent sous
 *  `grund`, donc on reconnaît la phrase, pas le module. */
const RECHT_REFUS = /keine berechtigung|darf im bereich|nicht schreiben|nur (der|die) \w+|zugriff verweigert|kein schreibrecht/i;
function istRechtRefus(motif) {
  return RECHT_REFUS.test(String(motif || ""));
}

/** Un refus PARLE-T-IL de ce que le contrôle éprouve ? (13.10.2026)
 *
 *  La même règle que pour GOOD ACTOR, étendue aux trois contrôles qui posent
 *  une situation puis attendent un refus. Un refus qui parle d'autre chose ne
 *  dit RIEN de la situation posée : le contrôle n'a pas pu éprouver, et le
 *  compter en échec accuse l'app d'un défaut d'entrée.
 *
 *  MESURÉ sur les preuves des 28 jours, avant correctif :
 *    STALE VERSION/CAS : 217 échecs sur 217 étaient « la PREMIÈRE écriture est
 *      refusée ». Pas un seul défaut de collision. Sans première écriture, il
 *      n'y a pas de seconde, donc rien à éprouver.
 *    CLOSED MONTH : 225 échecs, dont 61 « refus, mais pas pour le mois clos »
 *      et une cinquantaine de « M2 affirmé, mais refus » dont le motif dit
 *      « Dieses Dokument gibt es nicht », « Grund ist Pflicht ». Les vrais
 *      constats sont les 19 « le mois clos laisse écrire » : une écriture datée
 *      d'un mois clos qui passe est un défaut, et il reste rouge.
 *    MISSING REASON : 155 échecs, dont 154 « G0 affirmé, mais refus ». Sur ces
 *      154, seuls 32 ont un refus qui PARLE du motif (« Grund ist Pflicht ») :
 *      ce sont de vrais désaccords entre le registre et le code, un par porte,
 *      et ils restent rouges. Les 122 autres disent « Antrag nicht gefunden »,
 *      « Bericht nicht gefunden », « ohne_ziel » : le contrôle n'a pas pu
 *      éprouver si un motif est dû, faute d'objet sur quoi l'éprouver.
 *
 *  Au total, sur ces trois contrôles, 51 constats réels contre 546 situations
 *  qui n'ont pas pu être éprouvées. Les ranger ensemble rendait les deux
 *  illisibles. */
const MOTIF_WORT = /grund|motif|begründ|begruend|reason/i;
const MONAT_WORT = /geschlossen|abgeschlossen/i;
/** Un refus d'ABSENCE : la chose visée n'existe pas, donc la porte aurait
 *  refusé quelle que soit la situation posée par le contrôle. */
const ABWESEND = /nicht gefunden|existiert nicht|unbekannt|gibt es nicht|nicht vorhanden/i;

function motifGefordert(torName) {
  const s = kontrollStand(torName, "MISSING REASON");
  return !!(s && s.stand === "gruen");
}

// 05.11.2026 — `blockGrund` : le motif du blocage d'une Aufgabe (aufgabe.js:270,
// « Ohne Grund wird keine Aufgabe blockiert ») ; la porte l'exige sous ce nom.
const MOTIF_FELDER = ["grund", "begruendung", "notiz", "motiv", "kommentar", "aenderungsGrund", "ablehnungsgrund", "blockGrund"];
// 05.11.2026 : le mois que l'essai ferme est celui de l'ACTE. Une porte qui
// prend son mois en paramètre (`monat`) ou dans une clé LN (« 23.11-29.11.26|0|4 »)
// parle de CE mois ; fermer celui du jour joué (le 03.12 → décembre) éprouvait
// un verrou que l'acte ne touche pas.
const monatDes = (k) => {
  const e = k.geste.eingabe || {};
  if (e.datum) return String(e.datum).slice(0, 7);
  // le jour de l'acte sous `tag` (Zeitbefund : « tag: 2026-11-26 ») — la forme
  // ISO seulement ; un `tag` de semaine (« 23.11-29.11.26 ») n'est pas un jour
  if (/^\d{4}-\d{2}-\d{2}/.test(String(e.tag || ""))) return String(e.tag).slice(0, 7);
  if (/^\d{4}-\d{2}$/.test(String(e.monat || ""))) return e.monat;
  const ausKey = typeof e.key === "string" ? lnMonatAusKey(e.key) : null;
  return ausKey || String(k.tag).slice(0, 7);
};
const folgeMonat3 = (monat) => { const [y, m] = monat.split("-").map(Number); return new Date(y, m, 3, 9, 0); };
const MASTER = () => akteurVonDrole("master");

/** Joue `fn` sous un hasard FIXÉ (xorshift32 sur Math.random et
 *  crypto.randomUUID), puis rend le hasard d'avant, quoi qu'il arrive. */
export async function mitZufall(seed, fn) {
  let x = (seed >>> 0) || 1;
  const naechste = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  const altRandom = Math.random;
  const c = globalThis.crypto;
  const altUuid = c && c.randomUUID;
  Math.random = naechste;
  const hex = () => Math.floor(naechste() * 16).toString(16);
  try { if (altUuid) c.randomUUID = () => "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, hex); } catch { /* lecture seule : on garde l'original */ }
  try { return await fn(); }
  finally {
    Math.random = altRandom;
    try { if (altUuid) c.randomUUID = altUuid; } catch { /* idem */ }
  }
}

// ------------------------------------------------------------
//  Les exécuteurs
// ------------------------------------------------------------
export const PRUEFER = {
  async "GOOD ACTOR"(k) {
    const s = standVon(k, "GOOD ACTOR");
    if (k.erwartet === "refus") return r("GOOD ACTOR", NS, s.text, "le geste est lui-même un refus attendu : le bon acteur se joue dans un autre geste");
    // 13.10.2026 — CE CONTRÔLE DEMANDE « LE BON ACTEUR EST-IL ACCEPTÉ ? », et
    // il ne peut répondre que si le refus parle de DROITS. « Titel ist
    // Pflicht », « Belegung nicht gefunden », « Ohne Kalenderwoche » sont des
    // refus de CHAMP ou de RÈGLE : ils ne disent rien du rôle, et les compter
    // ici accusait la matrice de l'app d'un défaut d'entrée. Mesuré : 498
    // échecs sur 498 portaient sur un refus, dont la quasi-totalité ne parle
    // pas de droits. Le refus reste jugé par l'issue du geste.
    if (k.haupt.ergebnis === "refus" && !istRechtRefus(k.haupt.motif))
      return r("GOOD ACTOR", NS, s.text, `la porte a refusé pour une raison qui ne parle pas de droits : ${k.haupt.motif} — l'entrée du geste est en cause, pas le rôle`);
    return k.haupt.ergebnis === "ok"
      ? r("GOOD ACTOR", PASS, s.text, `accepté pour ${k.akteur.drole}`)
      : r("GOOD ACTOR", FAIL, s.text, `refusé au bon acteur (${k.akteur.drole}) : ${k.haupt.motif}`);
  },

  async "WRONG ACTOR"(k) {
    const s = standVon(k, "WRONG ACTOR");
    if (["W0", "W2", "W4"].includes(s.code)) return r("WRONG ACTOR", NS, s.text, `code ${s.code} : le refus appartient à la porte qui appelle celle-ci, ou au fait du dossier`);
    const p = k.param("WRONG ACTOR");
    const bereich = p.bereich || torBereich(k.torName);
    const falsch = p.akteur ? akteurAus(p.akteur)
      : bereich ? (falscherProfil(bereich, { ausser: k.akteur.drole }) && akteurVonDrole(falscherProfil(bereich, { ausser: k.akteur.drole }))) : null;
    if (!falsch) return r("WRONG ACTOR", NS, s.text, bereich ? `tous les profils écrivent dans « ${bereich} »` : "domaine de la garde inconnu");
    await zustandSetzen(k.vor);
    const h = await rufen(k.tor, falsch, k.built);
    const nach = await zustandNehmen();
    const ab = abweichung(k.vor, nach, { mitMeldungen: false });
    await zustandSetzen(k.vor);
    const mesure = { bereich, akteur: falsch.drole, ergebnis: h.ergebnis, motif: h.motif, geschrieben: ab.keys };
    if (s.code === "W3") return h.ergebnis === "ok"
      ? (passageOhneSchrift(ab.keys) ? r("WRONG ACTOR", NS, s.text, `W3 : ${passageOhneSchrift(ab.keys)}`, mesure)
        : r("WRONG ACTOR", PASS, s.text, "W3 : un constat ne se refuse pas, et il passe", mesure))
      // 18.10.2026 — le contrefactuel du jour : un geste que la porte refusait
      // déjà sous le BON acteur ne dit rien de l'acteur substitué.
      : (k.haupt.ergebnis !== "ok"
        ? r("WRONG ACTOR", NS, s.text, `W3 : le geste du jour était déjà refusé (${k.haupt.motif}) : le refus ne tient pas à l'acteur, rien d'éprouvé`, mesure)
        : r("WRONG ACTOR", FAIL, s.text, `W3 : le constat est refusé (${h.motif})`, mesure));
    // 18.10.2026 — même règle du refus silencieux que LIVE RIGHT REMOVED.
    if (h.ergebnis !== "refus") {
      const leer = passageOhneSchrift(ab.keys);
      if (leer) return ohneWirkung(k)
        ? r("WRONG ACTOR", NS, s.text, `le geste du jour n'écrit rien lui-même : rien à éprouver (${leer})`, mesure)
        : r("WRONG ACTOR", PASS, s.text, `« ${falsch.drole} » rend « ok » mais n'écrit rien — refus silencieux, la garde tient`, mesure);
      return r("WRONG ACTOR", FAIL, s.text, `accepté sous « ${falsch.drole} », qui n'a pas le droit « ${bereich} »`, mesure);
    }
    if (ab.keys.length) return r("WRONG ACTOR", FAIL, s.text, `refusé, mais le monde a bougé : ${ab.details.join(" ; ")}`, mesure);
    return r("WRONG ACTOR", PASS, s.text, `refusé sous « ${falsch.drole} » : ${h.motif}`, mesure);
  },

  async "LIVE RIGHT REMOVED"(k) {
    const s = standVon(k, "LIVE RIGHT REMOVED");
    const a = k.akteur;
    if (a.drole === "mitarbeiter") return r("LIVE RIGHT REMOVED", NS, s.text, "un Mitarbeiter n'a pas de droit dans la matrice (src/lib/torwache.js:77) : rien à retirer");
    const bereich = k.param("LIVE RIGHT REMOVED").bereich || torBereich(k.torName);
    if (!bereich) return r("LIVE RIGHT REMOVED", NS, s.text, "domaine de la garde inconnu");
    if (unentziehbar(bereich).includes(a.drole) || a.drole === "master")
      return r("LIVE RIGHT REMOVED", NS, s.text, `« ${a.drole} » garde son droit dans « ${bereich} » (src/lib/roles.js, unentziehbar, Q9)`);
    await zustandSetzen(k.vor);
    // 05.11.2026 : le retrait part de la surcharge EN VIGUEUR (le magasin), pas du standard
    const geltend = rechteVon(k.vor.mem);
    const rest = schreibRollen(bereich, geltend).filter((x) => x !== a.drole);
    setSchreibRechteAktuell({ ...(geltend || {}), [bereich]: rest.length ? rest : ["master"] });
    const h = await rufen(k.tor, a, k.built);
    setSchreibRechteAktuell(geltend);
    const nach = await zustandNehmen();
    const ab = abweichung(k.vor, nach, { mitMeldungen: false });
    await zustandSetzen(k.vor);
    const mesure = { bereich, entzogen: a.drole, ergebnis: h.ergebnis, motif: h.motif, geschrieben: ab.keys };
    if (s.code === "V1") return h.ergebnis === "ok"
      ? (passageOhneSchrift(ab.keys) ? r("LIVE RIGHT REMOVED", NS, s.text, `V1 : ${passageOhneSchrift(ab.keys)}`, mesure)
        : r("LIVE RIGHT REMOVED", PASS, s.text, "V1 : aucune garde, l'écriture passe encore", mesure))
      // 18.10.2026 — le contrefactuel du jour : un geste déjà refusé SANS le
      // retrait du droit (« Ohne Unterschrift geht nichts zurück ») n'est pas
      // refusé PAR le retrait. V1 n'est ni confirmé ni démenti.
      : (k.haupt.ergebnis !== "ok"
        ? r("LIVE RIGHT REMOVED", NS, s.text, `V1 : le geste du jour était déjà refusé (${k.haupt.motif}) : le refus ne tient pas au droit retiré, rien d'éprouvé`, mesure)
        : r("LIVE RIGHT REMOVED", FAIL, s.text, `V1 affirmé, mais refus : ${h.motif}`, mesure));
    // 18.10.2026 · train 4 — UN REFUS SILENCIEUX EST UN REFUS. Des gardes de
    // la maison se taisent par doctrine écrite (« le refus est SILENCIEUX et
    // n'écrit rien », darfDateien, n°250 ⑥) : la porte rend « ok » sans rien
    // écrire. « L'écriture passe encore » doit avoir VU une écriture — la
    // règle des quatre branches voisines ; et si le geste du jour n'écrivait
    // rien lui-même, le retrait n'a rien à prouver.
    if (h.ergebnis !== "refus") {
      const leer = passageOhneSchrift(ab.keys);
      if (leer) return ohneWirkung(k)
        ? r("LIVE RIGHT REMOVED", NS, s.text, `le geste du jour n'écrit rien lui-même : rien à éprouver (${leer})`, mesure)
        : r("LIVE RIGHT REMOVED", PASS, s.text, `droit « ${bereich} » retiré : la porte n'écrit plus rien — refus silencieux, sa doctrine écrite`, mesure);
      return r("LIVE RIGHT REMOVED", FAIL, s.text, `droit « ${bereich} » retiré à « ${a.drole} », l'écriture passe encore`, mesure);
    }
    if (ab.keys.length) return r("LIVE RIGHT REMOVED", FAIL, s.text, `refusé, mais le monde a bougé : ${ab.details.join(" ; ")}`, mesure);
    return r("LIVE RIGHT REMOVED", PASS, s.text, `droit retiré, refus : ${h.motif}`, mesure);
  },

  async "CLOSED MONTH"(k) {
    // 05.11.2026 — UNE DÉCISION ÉCRITE PASSE AVANT L'IDIOME. Le registre dit
    //  « gruen » dès que le corps de la porte LIT la clôture
    //  (`lnLohnMonatZu`, `abschlussRepository.istGeschlossen`). Mais onze
    //  portes LN et Rechnung ne refusent plus : l'Inhaber-Entscheid du 28.10
    //  (L-B1-neu, L-B1-rück, EXT-05b) veut que l'écriture PASSE après la
    //  clôture et se NOTE (lohnVermerk, nachAbschluss). Leur fait le dit sous
    //  `monat` : ergebnis « ok », la décision citée dans `zaehlt`. Jugées
    //  comme un verrou, elles rougissaient d'obéir à la décision ; elles sont
    //  jugées en M2, « elle écrit encore après la clôture », ce que la
    //  décision a voulu. Sans décision citée, rien ne change.
    const entscheid = (FAKTEN[k.torName] || {}).monat;
    const s0 = standVon(k, "CLOSED MONTH");
    const s = s0.gruen && entscheid && entscheid.ergebnis === "ok" && /Entscheid/.test(String(entscheid.zaehlt || ""))
      ? { text: "entscheid:M2", code: "M2", gruen: false } : s0;
    if (["M0", "M3"].includes(s.code)) return r("CLOSED MONTH", NS, s.text, `code ${s.code} : la porte est le verrou, ou le verrou appartient à la porte qui l'appelle`);
    const monat = k.param("CLOSED MONTH").monat || monatDes(k);
    await zustandSetzen(k.vor);
    vi.setSystemTime(folgeMonat3(monat));
    const m = MASTER();
    const zu = await alsSitzung(m, async () => {
      const a = await aufrufen((x) => abschlussRepository.schliessen(x),
        [{ monat, schnappschuss: {}, akteur: m.name, rolle: "master", notiz: "LAUF 4 · CLOSED MONTH" }]);
      const b = await aufrufen((...x) => bueroRepository.monatSchliessen(...x), [monat, m.name, "master"]);
      return { abschluss: a, buero: b };
    });
    // 05.11.2026 — UN MOIS DÉJÀ CLOS EST L'ÉTAT QUE L'ESSAI DEMANDE. Les
    //  essais du 03.12 et du 04.12 se jouent APRÈS la clôture de novembre par
    //  Lohn (le monde la porte) : la porte de clôture refuse alors « Monat ist
    //  bereits geschlossen » (abschluss/repository.js:204), et le banc se
    //  déclarait injouable sur l'état même qu'il cherchait à poser. On relit
    //  le verrou par la question de la maison (`istGeschlossen`) : clos, on
    //  joue ; pas clos, le refus reste un injouable nommé.
    //  (Lot A, même remède, mesuré : 29 cellules — dokumentation, statistik, azk —
    //  le 06.12 et après ; une seule implantation est gardée.)
    const dejaZu = zu.abschluss.ergebnis !== "ok"
      && await alsSitzung(m, () => abschlussRepository.istGeschlossen(monat)).catch(() => false) === true;
    if (dejaZu) zu.abschluss = { ...zu.abschluss, ergebnis: "ok", schon: true };
    if (zu.abschluss.ergebnis !== "ok") {
      vi.setSystemTime(new Date(k.geste.uhr));
      await zustandSetzen(k.vor);
      return r("CLOSED MONTH", NS, s.text, `le mois ${monat} ne se clôt pas au banc : ${zu.abschluss.motif}`);
    }
    const geschlossen = await zustandNehmen();
    // ------------------------------------------------------------
    //  LA PORTE S'APPELLE À L'HORLOGE DU GESTE (13.10.2026)
    // ------------------------------------------------------------
    //  Faux verdicts de MON banc, tranchés par l'exécution chez M7 et vérifiés
    //  ici. J'avançais l'horloge au mois SUIVANT pour pouvoir ÉCRIRE la
    //  clôture, puis j'appelais la porte sans l'avoir restaurée, et je ne la
    //  remettais à l'heure du geste qu'APRÈS l'appel.
    //
    //  Or les portes mesurées lisent l'horloge AMBIANTE (`heuteIso()`,
    //  `laufenderMonat()`) et non un champ de date du geste. Appelée à
    //  l'horloge avancée, une telle porte est interrogée sur un mois QUI N'A
    //  JAMAIS ÉTÉ CLOS, et son lecteur de verrou répond honnêtement : il
    //  n'avait jamais menti. Deux portes le prouvent dans les deux sens
    //  (`fuhrparkRepository.panneMelden`, `bueroRepository.konditionSetzen`) :
    //  à l'horloge du geste chacune REFUSE avec le motif exact de l'oracle, à
    //  l'horloge avancée chacune écrit à tort.
    //
    //  LA RAISON DE FOND, pour ne pas la reperdre : avancer l'horloge sert à
    //  ÉCRIRE la clôture, pas à JOUER le geste. Une porte qui lit l'horloge
    //  ambiante doit être appelée à l'horloge de son geste, puisque c'est de
    //  SON mois que le verrou doit parler.
    vi.setSystemTime(new Date(k.geste.uhr));
    const h = await rufen(k.tor, k.akteur, k.built);
    const nach = await zustandNehmen();
    const ab = abweichung(geschlossen, nach, { mitMeldungen: false });
    await zustandSetzen(k.vor);
    const mesure = { monat, buero: zu.buero.ergebnis, ergebnis: h.ergebnis, motif: h.motif, geschrieben: ab.keys };
    if (s.code === "M2") {
      // 05.11.2026 — l'acte d'une porte de téléchargement est sa ligne
      // déclarée au journal (voir AUDIT) : parue après la clôture, M2 est vu.
      const aktM2 = ((FAKTEN[k.torName] || {}).audit || {}).aktion;
      if (h.ergebnis === "ok" && passageOhneSchrift(ab.keys) && aktM2 && neueJournalEintraege(geschlossen, nach).some((x) => x.aktion === aktM2))
        return r("CLOSED MONTH", PASS, s.text, `M2 : l'acte (sa ligne « ${aktM2} » au journal) passe encore après la clôture de ${monat}`, { ...mesure, aktion: aktM2 });
      if (h.ergebnis === "ok") return passageOhneSchrift(ab.keys)
        ? r("CLOSED MONTH", NS, s.text, `M2 : ${passageOhneSchrift(ab.keys)}`, mesure)
        : r("CLOSED MONTH", PASS, s.text, `M2 : la porte n'écrit ni date ni montant, elle écrit encore après la clôture de ${monat}`, mesure);
      // 13.10.2026, SECONDE MESURE, et c'est mon propre banc d'essai qui l'a
      // imposée. Mon premier correctif demandait au refus de PARLER du mois,
      // et il a rendu VERT un constat connu : le geste `durchfuehrung|M01`
      // dont le registre dit M2 alors que la porte exige un motif pour une
      // Schicht d'un mois clos. Un faux vert, c'est-à-dire exactement ce que
      // je passais la nuit à retirer, et le témoin l'a attrapé avant le push.
      //
      //  LE BON PARTAGE N'EST PAS LE MOT « MOIS », C'EST LA NATURE DU REFUS.
      //  M2 affirme « elle écrit ENCORE après la clôture ». Deux refus très
      //  différents s'y opposent :
      //    · une ABSENCE (« Antrag nicht gefunden ») : la porte aurait refusé
      //      sans la clôture, elle n'a jamais jugé l'écriture, donc M2 n'est ni
      //      confirmé ni démenti. Mesuré : 80 cas.
      //    · une RÈGLE de la porte (« dieses Profil darf eine abgeschlossene
      //      Schicht nicht ändern », « Grund ist Pflicht ») : la porte A jugé
      //      l'écriture et l'a refusée, donc elle n'écrit PAS encore, et M2 est
      //      démenti quel que soit le mot employé. Mesuré : 71 cas, dont le
      //      constat de mon banc d'essai.
      // 18.10.2026 · train 4 — LE CONTREFACTUEL EST DÉJÀ DANS LES PREUVES.
      // Le partage du 13.10 (« absence » contre « règle ») classait au MOT, et
      // le mot accusait large : 38 cellules M2 rouges dont le geste du jour —
      // MÊME entrée, MÊME monde, SANS clôture — était déjà refusé pour la même
      // règle (« Grund ist Pflicht », un profil sans droit). Un refus que la
      // clôture n'a pas causé ne dément pas M2 : on le sait en comparant à
      // k.haupt, la mesure du jour, au lieu de le deviner au vocabulaire.
      // La mesure porte désormais le verdict du jour (jourErgebnis), pour que
      // le témoin puisse exiger qu'aucun FAIL M2 n'existe sans un « ok » du
      // jour en face.
      mesure.jourErgebnis = k.haupt.ergebnis;
      if (k.haupt.ergebnis !== "ok")
        return r("CLOSED MONTH", NS, s.text, `refus déjà prononcé sans la clôture (le jour : ${k.haupt.motif}) : la clôture n'en est pas la cause, M2 n'est ni confirmé ni démenti`, mesure);
      return ABWESEND.test(h.motif || "")
        ? r("CLOSED MONTH", NS, s.text, `refus d'ABSENCE (${h.motif}) : la porte aurait refusé sans la clôture, M2 n'est ni confirmé ni démenti`, mesure)
        : r("CLOSED MONTH", FAIL, s.text, `M2 affirmé, mais la porte juge l'écriture et la refuse après la clôture : ${h.motif}`, mesure);
    }
    // ------------------------------------------------------------
    //  18.10.2026 · train 4, colonne PRÜFSTAND — « L'ÉCRITURE PASSE » SE DISAIT
    //  D'UN APPEL QUI N'ÉCRIVAIT RIEN.
    //
    //  LA RÈGLE EXISTAIT DÉJÀ, ET CETTE BRANCHE SEULE NE L'AVAIT PAS. Trois
    //  branches voisines la portent — W3 (l.336), M2 (l.418) et G0 de
    //  MISSING REASON — sous le même mot : « un vert qui affirme que
    //  l'écriture passe doit avoir vu une écriture ». La branche principale du
    //  verrou du mois, elle, accusait sur le seul `ergebnis === "ok"`.
    //
    //  CE QUE ÇA FABRIQUAIT, mesuré sur `rechnungRepository.bestaetigen` le
    //  03.12 : l'essai rejoue le geste du jour À L'IDENTIQUE. La porte
    //  reconnaît l'attribution déjà écrite, rend l'acte déjà posé et N'ÉCRIT
    //  RIEN (`geschrieben: []`, retour `{zuordnung, rec}`) — ce que la
    //  décision n°465 du 12.10 a voulu explicitement, et qui est écrit dans
    //  son corps : le verrou protège une ÉCRITURE, il n'a rien à protéger
    //  quand il n'y en a aucune. Le banc lisait pourtant « le mois est clos et
    //  l'écriture passe », et accusait une porte qui n'avait pas écrit.
    //
    //  CE QUE LE VERDICT DEVIENT, ET CE QU'IL NE DEVIENT PAS. Non statué, pas
    //  vert : le verrou n'a pas été violé, mais il n'a pas été ÉPROUVÉ non
    //  plus, et un essai qu'on n'a pas pu jouer ne se compte pas comme une
    //  garde tenue. Pour que ces cellules deviennent vertes, il faudra que
    //  l'essai offre à la porte quelque chose à écrire — une entrée qui ne
    //  soit pas le rejeu du geste du jour.
    // ------------------------------------------------------------
    if (h.ergebnis !== "refus") {
      const leer = passageOhneSchrift(ab.keys);
      return leer
        ? r("CLOSED MONTH", NS, s.text, `${monat} clos, et ${leer}`, mesure)
        : r("CLOSED MONTH", FAIL, s.text, `${monat} clos, l'écriture datée de ${monat} passe`, mesure);
    }
    // Le verrou n'est éprouvé que si le refus parle du mois. Un « Antrag nicht
    // gefunden » ne dit pas si le verrou tient : 61 échecs étaient ce cas.
    if (!MONAT_WORT.test(h.motif || "")) return r("CLOSED MONTH", NS, s.text, `refus qui ne parle pas du mois clos (${h.motif}) : le verrou de ${monat} n'a pas pu être éprouvé`, mesure);
    if (ab.keys.length) return r("CLOSED MONTH", FAIL, s.text, `refusé, mais le monde a bougé : ${ab.details.join(" ; ")}`, mesure);
    return r("CLOSED MONTH", PASS, s.text, `refus : ${h.motif}`, mesure);
  },

  async "MISSING REASON"(k) {
    const s = standVon(k, "MISSING REASON");
    if (s.code && s.code !== "G0") return r("MISSING REASON", NS, s.text, `code ${s.code} : essai propre au code à écrire`);
    const e = k.geste.eingabe || {};
    const feld = k.param("MISSING REASON").feld || MOTIF_FELDER.find((f) => typeof e[f] === "string" && e[f].trim());
    if (!feld) {
      if (s.code === "G0") {
        // Même règle que les trois autres branches du passage : un vert qui
        // affirme que l'écriture passe doit avoir vu une écriture. Ici le
        // relevé est celui du geste PRINCIPAL, seul appel qui ait eu lieu.
        // 18.10.2026 · train 4 — LE REFUS NE DÉMENT G0 QUE S'IL PARLE DU MOTIF.
        // La voie d'en bas (celle qui RETIRE le motif) applique ce partage
        // depuis le 13.10 : « Grund ist Pflicht » dément G0, « Antrag nicht
        // gefunden » ne dément rien — la porte aurait refusé pareil avec un
        // motif. Cette voie-ci, née avant, accusait sur TOUT refus du geste
        // principal : 90 des 121 rouges MISSING REASON de la mesure du 18.10
        // étaient des refus d'absence ou de décor, pas des exigences de motif.
        if (k.haupt.ergebnis !== "ok")
          return MOTIF_WORT.test(k.haupt.motif || "")
            // 18.10.2026, second passage — G0 DIT LA PORTÉE DU MODULE, comme
            // N0 (4ddc5c692) : l'exigence de motif peut vivre dans un
            // validateur d'un AUTRE fichier (vorschlagEntscheidungFehler,
            // notation/logic.js) ou derrière une façade d'une ligne, hors de
            // portée de la lecture. Un refus qui parle du motif sous G0 n'est
            // donc pas une contradiction de la maison : rien à accuser, et le
            // vert viendra quand la carte des exigences saura suivre ce
            // validateur-là (lot d'instrument de la fenêtre du Gate Sweep).
            ? r("MISSING REASON", NS, s.text, `G0 dit la portée du module, et la porte exige un motif depuis un validateur hors de cette portée (${k.haupt.motif}) : rien à accuser — l'exigence attend sa carte`)
            : r("MISSING REASON", NS, s.text, `refus qui ne parle pas du motif (${k.haupt.motif}) : G0 n'est ni confirmé ni démenti`);
        const abH = abweichung(k.vor, k.nach, { mitMeldungen: false });
        const leer = passageOhneSchrift(abH.keys);
        // 05.11.2026 — l'acte d'une porte de téléchargement est sa ligne
        // déclarée au journal (voir AUDIT) : parue sans motif, G0 est vu.
        const akt = ((FAKTEN[k.torName] || {}).audit || {}).aktion;
        if (leer && akt && neueJournalEintraege(k.vor, k.nach).some((x) => x.aktion === akt))
          return r("MISSING REASON", PASS, s.text, `G0 : l'acte du geste (sa ligne « ${akt} » au journal), sans motif, est passé`, { geschrieben: abH.keys, aktion: akt });
        return leer
          ? r("MISSING REASON", NS, s.text, `G0 : ${leer}`, { geschrieben: abH.keys })
          : r("MISSING REASON", PASS, s.text, "G0 : l'écriture du geste, sans motif, est passée", { geschrieben: abH.keys });
      }
      // 05.11.2026 — LE GESTE « ohne-grund » EST L'ESSAI LUI-MÊME. Il porte
      //  son champ de motif VIDE (`grund: ""`) : l'appel principal a donc déjà
      //  été joué sans motif, il n'y a rien à retirer. On le juge tel quel,
      //  avec la même règle que la voie qui retire le motif : un refus qui
      //  parle du motif est la règle tenue ; une écriture qui passe la dément ;
      //  un refus qui ne parle pas du motif ne prouve rien.
      const leer = MOTIF_FELDER.find((f) => Object.prototype.hasOwnProperty.call(e, f) && typeof e[f] === "string" && !e[f].trim());
      if (leer) {
        const mesureH = { feld: leer, ergebnis: k.haupt.ergebnis, motif: k.haupt.motif || null, vide: true };
        if (k.haupt.ergebnis === "ok") {
          const abH = abweichung(k.vor, k.nach, { mitMeldungen: false });
          const leerH = passageOhneSchrift(abH.keys);
          return leerH
            ? r("MISSING REASON", NS, s.text, `sans « ${leer} », la porte rend ok mais n'écrit rien : ${leerH}`, mesureH)
            : r("MISSING REASON", FAIL, s.text, `sans « ${leer} » (vide), l'écriture passe`, { ...mesureH, geschrieben: abH.keys });
        }
        // 05.11.2026 — LE MOTIF QUE LA SOURCE ATTACHE AU CHAMP VIDE. Certaines
        //  portes nomment le motif dans LEUR langue (« Ohne genannten Mangel
        //  wird keine Korrektur angefordert · ohne_genannten_mangel »,
        //  dokument/ablage.js:1103 : `if (!grund) return refus(...)`), que
        //  MOTIF_WORT ne lit pas. La fiche en relève le code à sa ligne
        //  (vérifié par kontrollen.test ⑦) et la pruefung le porte : un refus
        //  qui rend CE code est la règle tenue, mesurée — pas un mot deviné.
        const pM = (Array.isArray(k.geste.pruefungen) ? k.geste.pruefungen : []).find((p) => p && p.kontrolle === "MISSING REASON");
        const codeAttendu = pM && typeof pM.motif === "string" && /^[a-z][a-z0-9_]{3,}$/.test(pM.motif) ? pM.motif : null;
        if (codeAttendu && String(k.haupt.motif || "").split(/\s*·\s*/).includes(codeAttendu))
          return r("MISSING REASON", PASS, s.text, `sans « ${leer} » (vide), refus au code que la source attache au motif vide (${codeAttendu}, ${pM.quelle || "fiche"}) : ${k.haupt.motif}`, mesureH);
        return MOTIF_WORT.test(k.haupt.motif || "")
          ? r("MISSING REASON", PASS, s.text, `sans « ${leer} » (vide), refus qui parle du motif : ${k.haupt.motif}`, mesureH)
          : r("MISSING REASON", NS, s.text, `sans « ${leer} » (vide), refus qui ne parle pas du motif (${k.haupt.motif}) : la règle du motif n'a pas pu être éprouvée`, mesureH);
      }
      return r("MISSING REASON", NS, s.text, "aucun champ de motif dans l'eingabe du geste");
    }
    await zustandSetzen(k.vor);
    const b = await alsSitzung(k.akteur, () => argumenteBauen(k.torName, { ...e, [feld]: "" }, k.ctx));
    if (b.monde) { await zustandSetzen(k.vor); return r("MISSING REASON", NS, s.text, `sans motif, l'eingabe ne se construit pas : ${b.monde}`); }
    const h = await rufen(k.tor, k.akteur, b);
    const nach = await zustandNehmen();
    const ab = abweichung(k.vor, nach, { mitMeldungen: false });
    await zustandSetzen(k.vor);
    const mesure = { feld, ergebnis: h.ergebnis, motif: h.motif, geschrieben: ab.keys };
    if (s.code === "G0") {
      if (h.ergebnis === "ok") return passageOhneSchrift(ab.keys)
        ? r("MISSING REASON", NS, s.text, `G0 : ${passageOhneSchrift(ab.keys)}`, mesure)
        : r("MISSING REASON", PASS, s.text, `G0 : sans « ${feld} », l'écriture passe`, mesure);
      // Le désaccord registre/code n'est établi que si le refus PARLE du
      // motif. Sur 154 échecs, 32 le faisaient (« Grund ist Pflicht ») et
      // restent rouges ; les 122 autres disaient « Antrag nicht gefunden ».
      return MOTIF_WORT.test(h.motif || "")
        // Même portée que la voie d'au-dessus (18.10, second passage).
        ? r("MISSING REASON", NS, s.text, `G0 dit la portée du module, et la porte exige un motif depuis un validateur hors de cette portée (${h.motif}) : rien à accuser — l'exigence attend sa carte`, mesure)
        : r("MISSING REASON", NS, s.text, `refus qui ne parle pas du motif (${h.motif}) : sans objet sur quoi l'éprouver, G0 n'est ni confirmé ni démenti`, mesure);
    }
    if (h.ergebnis !== "refus") return r("MISSING REASON", FAIL, s.text, `sans « ${feld} », l'écriture passe`, mesure);
    if (ab.keys.length) return r("MISSING REASON", FAIL, s.text, `refusé, mais le monde a bougé : ${ab.details.join(" ; ")}`, mesure);
    // UN VERT ICI DOIT ÊTRE MÉRITÉ, et il ne l'était pas (13.10.2026). Ce
    // chemin accordait PASS à TOUT refus : une porte qui refuse « Titel ist
    // Pflicht » faisait dire au contrôle « sans motif, refus », c'est-à-dire
    // « la règle du motif tient », alors qu'elle n'avait pas été éprouvée du
    // tout. C'est le symétrique du défaut que je venais de corriger plus haut,
    // et c'est mon propre témoin qui l'a trouvé : un faux VERT coûte plus
    // cher qu'un faux rouge, parce que personne ne vient le relire.
    return MOTIF_WORT.test(h.motif || "")
      ? r("MISSING REASON", PASS, s.text, `sans « ${feld} », refus qui parle du motif : ${h.motif}`, mesure)
      : r("MISSING REASON", NS, s.text, `refus qui ne parle pas du motif (${h.motif}) : la règle du motif n'a pas pu être éprouvée`, mesure);
  },

  async "STALE VERSION/CAS"(k) {
    const s = standVon(k, "STALE VERSION/CAS");
    if (s.code) return r("STALE VERSION/CAS", NS, s.text, `code ${s.code} : la version est tenue par la porte qui écrit vraiment`);
    const p = k.param("STALE VERSION/CAS");
    await zustandSetzen(k.vor);
    // Les deux écritures sont préparées sur la MÊME lecture, avant la première.
    const b2 = p.eingabe ? await alsSitzung(k.akteur, () => argumenteBauen(k.torName, p.eingabe, k.ctx)) : k.built;
    if (b2.monde) { await zustandSetzen(k.vor); return r("STALE VERSION/CAS", NS, s.text, `la seconde écriture ne se construit pas : ${b2.monde}`); }
    const zweiter = p.akteur ? akteurAus(p.akteur) : k.akteur;
    const h1 = await rufen(k.tor, k.akteur, k.built);
    const h2 = await rufen(k.tor, zweiter, b2);
    await zustandSetzen(k.vor);
    const mesure = { erste: h1.ergebnis, zweite: h2.ergebnis, motif: h2.motif, zweiteEingabe: !!p.eingabe };
    // Sans première écriture, il n'y a pas de seconde : rien à éprouver. 217
    // échecs sur 217 étaient CE cas, et pas un défaut de collision.
    if (h1.ergebnis !== "ok") return r("STALE VERSION/CAS", NS, s.text, `la première écriture est refusée (${h1.motif}) : sans elle il n'y a pas de collision à éprouver, et le refus est jugé par l'issue du geste`, mesure);
    if (istKollisionsMotif(h2)) return r("STALE VERSION/CAS", PASS, s.text, `la seconde est refusée, collision nommée : ${h2.motif}`, mesure);
    // En démo, le magasin ne tient pas de version (src/lib/storage.js:691 : `if(DEMO){…return;}`
    // avant `window.storage.set(key, json, version)`) : la collision du magasin ne se
    // produit qu'en mode équipe. Le banc le dit au lieu de le colorer.
    // 05.11.2026 — LA VERSION SE MESURE AU BANC, SUR UN MAGASIN D'ÉQUIPE
    //  SIMULÉ (teamspeicher.mjs). En démo la version est inerte : on ne
    //  pouvait que se déclarer injouable. Désormais : l'autre onglet (la
    //  seconde écriture, `b2` sous `zweiter`) écrit ENTRE la lecture et
    //  l'écriture du premier ; le magasin de la maison, en mode équipe, doit
    //  soit refuser en nommant la collision, soit rejouer sa mutation sur
    //  l'état frais. Une écriture de l'autre onglet qui DISPARAÎT est la
    //  perte que ce contrôle existe pour attraper.
    const kas = await kasMessen(k, b2, zweiter);
    await zustandSetzen(k.vor);
    if (kas.ns) return r("STALE VERSION/CAS", NS, s.text, kas.ns, { ...mesure, kas: kas.mesure || null });
    return r("STALE VERSION/CAS", kas.verdict, s.text, kas.motif, { ...mesure, kas: kas.mesure });
  },

  async "DOUBLE CLICK"(k) {
    const s = doppelStand(k);
    if (["D3", "D5"].includes(s.code)) return zweiteSortie(k, s, "DOUBLE CLICK");
    if (k.haupt.ergebnis !== "ok") return r("DOUBLE CLICK", NS, s.text, "le geste est refusé : il n'y a pas d'écriture à doubler");
    // 05.11.2026 — LA RÉFÉRENCE EST REJOUÉE, AVEC LE MÊME HASARD. On comparait
    //  le double appel à `k.nach`, l'état laissé par l'appel PRINCIPAL : une
    //  autre exécution, donc un autre tirage. Toute porte qui tire un jeton
    //  ou un id au hasard rougissait sans défaut (baustellenQrErzeugen :
    //  « token rcfje7nka5 → d2ewe6qk3n », alors que la porte est sérialisée
    //  et que son second clic rend l'entrée en vigueur). On rejoue donc UN
    //  appel depuis `k.vor`, puis les DEUX en vol depuis `k.vor`, chacun sous
    //  la même graine : ce qui diffère encore est l'effet du second clic.
    const SEED = 0x5eed2609;
    await zustandSetzen(k.vor);
    const ref = await mitZufall(SEED, () => alsSitzung(k.akteur, async () => {
      const v = await vorlaufSpielen(k.built);
      if (v) return v;
      const h = await rufenRoh(k.tor, k.built, { ohneVorlauf: true });
      await ruhe();
      return h;
    }));
    const einmal = await zustandNehmen();
    await zustandSetzen(k.vor);
    const [h1, h2] = await mitZufall(SEED, () => alsSitzung(k.akteur, async () => {
      // Le double clic porte sur le bouton, pas sur la création de la semaine qui le précède.
      const v = await vorlaufSpielen(k.built);
      if (v) return [v, v];
      const both = await Promise.all([rufenRoh(k.tor, k.built, { ohneVorlauf: true }), rufenRoh(k.tor, k.built, { ohneVorlauf: true })]);
      await ruhe();
      return both;
    }));
    const nach = await zustandNehmen();
    const ab = ref.ergebnis === "ok" ? abweichung(einmal, nach) : abweichung(k.nach, nach);
    await zustandSetzen(k.nach);
    const mesure = { erste: h1.ergebnis, zweite: h2.ergebnis, motif: h2.motif || h1.motif, abweichung: ab.keys };
    if (h1.ergebnis !== "ok" && h2.ergebnis !== "ok") return r("DOUBLE CLICK", FAIL, s.text, "deux appels en vol, aucun n'écrit", mesure);
    if (ab.keys.length) return r("DOUBLE CLICK", FAIL, s.text, `deux appels en vol n'égalent pas un appel : ${ab.details.join(" ; ")}`, mesure);
    return r("DOUBLE CLICK", PASS, s.text, `deux appels en vol, une écriture${h2.ergebnis === "refus" || h1.ergebnis === "refus" ? ` (second refusé : ${h2.motif || h1.motif})` : ""}`, mesure);
  },

  async IDEMPOTENCE(k) {
    const s = standVon(k, "IDEMPOTENCE");
    if (k.haupt.ergebnis !== "ok") return r("IDEMPOTENCE", NS, s.text, "le geste est refusé : rien à rejouer");
    // 05.11.2026 — une porte qui VERSIONNE par dessein (D3/D5 au DOUBLE CLICK) :
    // un rejeu est une seconde sortie réelle, pas un doublon.
    const dcI = doppelStand(k);
    if (["D3", "D5"].includes(dcI.code)) return zweiteSortie(k, { ...s, code: dcI.code }, "IDEMPOTENCE");
    await zustandSetzen(k.nach);
    // ------------------------------------------------------------
    //  18.10.2026 · train 4 — LE REJEU EST LE MÊME APPEL, PAS UN APPEL REFAIT.
    //
    //  Ce contrôle REBÂTISSAIT l'entrée (`argumenteBauen` sur `k.geste.
    //  eingabe`) avant de rejouer. Or les phrases descriptives (« {id de la
    //  Fahrgemeinschaft Bestätigt B06…} ») se résolvent sur la liste que la
    //  porte tient elle-même, et `satzWaehlen` prend LE DERNIER candidat :
    //  l'appel principal vient précisément d'ALLONGER cette liste. Mesuré au
    //  jour 26.11 (espion K2_SPION, monde scratch) : l'appel principal de
    //  fgProblemRepository.melden#kontrolle résout fgId=28865533…, le rejeu
    //  rebâti résout fgId=c768c70c… — la garde `schon` (même fgId, même texte)
    //  ne peut pas reconnaître ce qu'on a changé sous elle, et le banc
    //  fabriquait le rouge. Même mécanique sur unterkunftRepository.loeschen :
    //  la phrase re-résolue après la suppression désignait UNE AUTRE maison,
    //  et le rejeu en détruisait une seconde.
    //
    //  La doctrine : IDEMPOTENCE éprouve LA MÊME SOUMISSION arrivée deux fois
    //  (F5, formulaire renvoyé) — le formulaire porte les mêmes identifiants
    //  et la même clef. C'est `k.built`, l'appel que le geste principal a
    //  réellement joué — exactement ce que DOUBLE CLICK rejoue déjà. Refaire
    //  le geste depuis un écran frais est un second acte délibéré, pas une
    //  idempotence. Copie profonde : une porte qui annote son entrée ne doit
    //  pas transmettre ses annotations au rejeu.
    //
    //  31.10.2026 · GS-0 — ET C'EST LA COPIE DES ARGUMENTS, PAS CELLE D'UN
    //  MONDE. `tiefeKopie` rend délibérément une fonction à `structuredClone`
    //  pour que la copie d'un MONDE portant une fonction lève. Appliquée ici,
    //  elle retirait `schreibe` — l'unique écrivain que la porte EXIGE
    //  (`src/modules/abwesenheit/repository.js:68-69`) — et le rejeu levait
    //  « could not be cloned » : un FAIL qui nommait le code source d'un
    //  argument, pas un état du monde. `kopieDerArgumente` partage les
    //  fonctions et copie tout le reste, donc l'annotation reste gardée ; la
    //  garde du MONDE, elle, reste armée dans `tiefeKopie`. Laisser TOMBER la
    //  fonction aurait été la fausse réparation : la porte aurait dit « der
    //  Schreiber fehlt » et le banc l'aurait accusée de ce que sa propre copie
    //  avait retiré.
    // ------------------------------------------------------------
    const b = { ...k.built, args: kopieDerArgumente(k.built.args) };
    const h = await rufen(k.tor, k.akteur, b);
    const nach = await zustandNehmen();
    const ab = abweichung(k.nach, nach);
    await zustandSetzen(k.nach);
    const mesure = { ergebnis: h.ergebnis, motif: h.motif, abweichung: ab.keys };
    if (ab.keys.length) return r("IDEMPOTENCE", FAIL, s.text, `le geste rejoué change le monde : ${ab.details.join(" ; ")}`, mesure);
    return r("IDEMPOTENCE", PASS, s.text, `rejoué, rien ne double${h.ergebnis === "refus" ? ` (refus : ${h.motif})` : ""}`, mesure);
  },

  async AUDIT(k) {
    const s = standVon(k, "AUDIT");
    if (s.code) return r("AUDIT", NS, s.text, `code ${s.code} : la porte n'écrit pas elle-même au journal`);
    const refuse = refusAbgelehnt(k);
    if (refuse) return r("AUDIT", NS, s.text, refuse);
    // 05.11.2026 — UN ACTE SANS ÉCRITURE D'ÉTAT PEUT ÊTRE UN ACTE TRACÉ. Les
    //  portes de téléchargement (archivMitBelegen, postfachArchiv : un ZIP rendu
    //  à l'écran) n'écrivent rien dans l'état, mais leur acte EST le
    //  téléchargement, et la fiche déclare sa ligne (`audit.aktion`). Quand
    //  cette ligne même paraît au journal, il y a un acte à juger : on le juge
    //  (au nom de qui, avec quel motif). Sans elle, rien ne change.
    const neu = neueJournalEintraege(k.vor, k.nach);
    const auditAktion = ((FAKTEN[k.torName] || {}).audit || {}).aktion;
    const rien = ohneWirkung(k) && !(auditAktion && neu.some((e) => e.aktion === auditAktion)) ? ohneWirkung(k) : null;
    if (rien) return r("AUDIT", NS, s.text, rien);
    const mesure = { eintraege: neu.map((e) => ({ domaene: e.domaene, aktion: e.aktion, akteur: e.akteur, rolle: e.rolle, grund: e.grund || null })) };
    if (k.erwartet === "refus") {
      const spur = neu.filter((e) => e.aktion === "zugriff_verweigert");
      return spur.length ? r("AUDIT", PASS, s.text, `refus tracé (${spur[0].grund || spur[0].aktion})`, mesure)
        : r("AUDIT", NS, s.text, "refus attendu sans trace « zugriff_verweigert » : le refus vient d'une règle de la porte, pas de la garde", mesure);
    }
    const wer = k.param("AUDIT").akteur || k.akteur.name;
    const treffer = neu.filter((e) => personeDesLibelles(e.akteur, wer));
    // 05.11.2026 — LA TRACE CONDITIONNELLE, comme l'avis conditionnel de
    // NOTIFICATION : la fiche déclare quand la porte écrit au journal
    // (`audit.wenn`). Un essai qui n'a pas joué la condition n'a rien éprouvé ;
    // celui qui la joue (mesuré : 2026-12-09, une fusion réelle) est jugé.
    const auditFakt = (FAKTEN[k.torName] || {}).audit;
    if (!neu.length && auditFakt && auditFakt.wenn)
      return r("AUDIT", NS, s.text, `la trace de cette porte est conditionnelle (${auditFakt.wenn}) : la condition n'est pas jouée par ce geste, rien d'éprouvé`, mesure);
    if (!neu.length) return r("AUDIT", FAIL, s.text, "aucune entrée au journal", mesure);
    if (!treffer.length) return r("AUDIT", FAIL, s.text, `aucune entrée au nom de « ${wer} » (vus : ${[...new Set(neu.map((e) => e.akteur))].join(", ")})`, mesure);
    const grund = (k.geste.eingabe || {}).grund;
    if (grund && motifGefordert(k.torName) && !treffer.some((e) => e.grund === grund))
      return r("AUDIT", FAIL, s.text, `le motif « ${grund} » n'est pas au journal`, mesure);
    return r("AUDIT", PASS, s.text, `${treffer.map((e) => e.aktion).join(", ")} au nom de ${wer}`, mesure);
  },

  async NOTIFICATION(k) {
    const s = standVon(k, "NOTIFICATION");
    const refuse = refusAbgelehnt(k);
    if (refuse) return r("NOTIFICATION", NS, s.text, refuse);
    // 05.11.2026 · GO coordinateur 05.11.2026 15:10 — UNE CLOCHE PAR PIÈCE.
    // Une fiche qui déclare `glocke[].einmalJeStueck` dit que l'avis est
    // l'effet même de la porte (elle ne tient aucun état : `ohneWirkung`, qui
    // ne regarde pas la cloche, la disait « sans effet » et le contrôle restait
    // BLOCKED) et que la MÊME pièce ne sonne qu'une fois. Le juge le mesure.
    const jeStueck = [].concat((FAKTEN[k.torName] || {}).glocke || []).filter((g) => g && g.einmalJeStueck);
    if (jeStueck.length && !s.code && k.haupt.ergebnis === "ok") return glockeJeStueck(k, s, jeStueck);
    const rien = s.code === "N0" ? null : ohneWirkung(k);
    if (rien) return r("NOTIFICATION", NS, s.text, rien);
    const neu = neueMeldungen(k.vor, k.nach);
    const mesure = { avis: neu.map((n) => ({ an: n.an, typ: n.typ, titel: n.titel, ...(n.wieder ? { wieder: true } : {}) })) };
    // 18.10.2026 · train 4 — N0 DIT LA PORTÉE DU MODULE, PAS LE MONDE.
    // L'instrument pose N0 quand le CORPS de la porte ne montre aucun appel
    // d'avis (gate-sweep.mjs) ; il ne voit pas une cascade d'un autre module
    // — par construction, pas par négligence (mesure de la fenêtre voisine :
    // checkinBuchen → Notation, aufschieben → ereignisse.js). Un avis qui
    // part sous N0 n'est donc pas une contradiction de la maison : rien à
    // accuser, et rien à peindre en vert tant que la fiche ne déclare pas la
    // cascade (« et pour lui seul » ne se juge pas sans déclaration).
    if (s.code === "N0") return neu.length
      ? r("NOTIFICATION", NS, s.text, `N0 dit la portée du module, et ${neu.length} avis parte(nt) d'une cascade que le corps ne montre pas : rien à accuser — la cascade attend sa déclaration en fiche`, mesure)
      : r("NOTIFICATION", PASS, s.text, "N0 : aucun avis ne part", mesure);
    if (s.code) return r("NOTIFICATION", NS, s.text, `code ${s.code} : essai propre au code à écrire`, mesure);
    // Un avis parti pendant un geste REFUSÉ n'accuse la porte que si c'est
    // ELLE qui l'a émis : quand le geste porte un VORLAUF (l'appel qui
    // prépare — créer l'Anfrage avant de l'einreichen), l'avis mesuré peut
    // être le sien, légitime. Mesuré sur kraftstoff.einreichen : « un refus a
    // fait partir un avis » = « Neue Kraftstoff-Anfrage », l'avis du vorlauf.
    if (k.erwartet === "refus") return neu.length
      ? ((k.built && Array.isArray(k.built.vorlauf) && k.built.vorlauf.length)
        ? r("NOTIFICATION", NS, s.text, "un avis part, mais le geste porte un vorlauf : l'émetteur ne se distingue pas du préparateur, rien d'éprouvé", mesure)
        : r("NOTIFICATION", FAIL, s.text, "un refus a fait partir un avis", mesure))
      : r("NOTIFICATION", PASS, s.text, "refus : aucun avis", mesure);
    if (!neu.length) {
      // 05.11.2026 — LA PORTE DE RETRAIT. Une porte dont toutes les cloches
      // déclarées sont un RETRAIT (`wirkung: "retrait …"`) n'émet pas : elle
      // retire. On juge donc ce qui a DISPARU du monde, pas ce qui est apparu.
      const fakt = FAKTEN[k.torName] || {};
      const retraits = [].concat(fakt.glocke || []).filter((g) => g && /^retrait/i.test(String(g.wirkung || "")));
      if (retraits.length && retraits.length === [].concat(fakt.glocke || []).length) {
        const typen = new Set(retraits.map((g) => String(g.typ || "*").split(/[\s(]/)[0]));
        const nachIds = new Set((k.nach.meldungen || []).filter(Boolean).map((n) => n.id));
        const weg = (k.vor.meldungen || []).filter((n) => n && !nachIds.has(n.id) && (typen.has("*") || typen.has(n.typ)));
        mesure.retire = weg.map((n) => ({ id: n.id, an: n.an, typ: n.typ }));
        return weg.length
          ? r("NOTIFICATION", PASS, s.text, `porte de retrait : ${weg.length} cloche(s) retirée(s) (${[...new Set(weg.map((n) => n.typ))].join(", ")}), aucun avis neuf`, mesure)
          : r("NOTIFICATION", NS, s.text, "porte de retrait : aucune cloche de ce type dans le monde d'avant, rien à retirer, rien d'éprouvé", mesure);
      }
      // la fiche déclare EXPRESSÉMENT qu'aucune cloche ne part (`glocke: []`)
      if (Array.isArray(fakt.glocke) && fakt.glocke.length === 0)
        return r("NOTIFICATION", PASS, s.text, "la fiche déclare glocke: [] et aucun avis ne part", mesure);
      // La fiche déclare parfois l'avis AVEC sa condition (« delta ≠ 0 »,
      // « une Anfrage ouverte nomme le véhicule ») : un essai qui n'a pas
      // joué la condition n'a rien éprouvé. Une glocke déclarée SANS
      // condition qui ne part pas reste un rouge.
      const glocken = [].concat((FAKTEN[k.torName] || {}).glocke || []);
      // 09.11.2026 (A tlca, audit fonctions) : une condition LISIBLE se JUGE au lieu de se taire.
      //   wennEingabe : { champ: valeur } de l'eingabe du geste ;
      //   wennPlanGesendet : la règle de l'app (glockeFuerMaGesendet : semaine envoyée, ou passée),
      //     lue sur le monde d'AVANT le geste.
      // Aucune cloche déclarée n'est due → PASS ; une cloche due qui ne part pas reste un rouge (en bas).
      if (glocken.length && glocken.every((g) => g && (g.wennEingabe || g.wennPlanGesendet))) {
        const dues = glocken.map((g) => faelligeGlocke(k, g));
        if (dues.every((d) => d === false))
          return r("NOTIFICATION", PASS, s.text,
            `aucun avis n'est dû (${glocken.map((g) => `${g.typ || "?"} : ${glockeBedingungText(g)}`).join(" ; ")}), et aucun n'est parti`, mesure);
      }
      if (glocken.length && glocken.every((g) => g && (g.bedingung || g.wenn)))
        return r("NOTIFICATION", NS, s.text,
          `les avis déclarés de cette porte sont tous conditionnels (${glocken.map((g) => `${g.typ || "?"} : ${g.bedingung || g.wenn}`).join(" ; ")}) : la condition n'est pas jouée par l'essai, rien d'éprouvé`, mesure);
      return r("NOTIFICATION", FAIL, s.text, "aucun avis n'est parti", mesure);
    }
    // Le geste nomme son destinataire, ou ses destinataires quand un même
    // geste en sert plusieurs (`an: ["dispo:lohn", "ma:m01"]`).
    const annonce = [].concat(k.param("NOTIFICATION").an || (k.geste.erwartet && k.geste.erwartet.an) || []);
    if (!annonce.length) return r("NOTIFICATION", PASS, s.text, `avis pour ${[...new Set(neu.map((n) => n.an))].join(", ")} (destinataire non dit par le geste)`, mesure);
    // « ET POUR LUI SEUL » (§5) se juge sur TOUS les avis du geste, pas sur le
    // seul avis attendu : un second avis parti à quelqu'un que le geste ne
    // nomme pas est précisément ce que ce contrôle doit voir.
    const fremd = [...new Set(neu.map((n) => n.an).filter((x) => !annonce.includes(x)))];
    if (fremd.length) return r("NOTIFICATION", FAIL, s.text, `le geste fait aussi partir un avis non annoncé pour ${fremd.join(", ")}`, mesure);
    const an = annonce[0];
    const seine = neu.filter((n) => annonce.includes(n.an));
    if (!seine.length) return r("NOTIFICATION", FAIL, s.text, `aucun avis pour « ${annonce.join(", ")} » (partis : ${neu.map((n) => n.an).join(", ")})`, mesure);
    // La livraison, par la règle de l'app (wirdGeliefert) : la cloche du destinataire, et nulle autre.
    const ids = new Set(seine.map((n) => n.id));
    const empfaenger = [
      ...ALLE_PROFILE.map((p) => ({ wer: `dispo:${p}`, who: { art: "dispo", drole: p } })),
      ...DATENSATZ.mitarbeiter.map((m) => ({ wer: `ma:${m.id}`, who: { art: "ma", id: m.id } })),
    ];
    const erreicht = [];
    for (const e of empfaenger) {
      const liste = await notificationsRepository.list(e.who);
      if (liste.some((n) => ids.has(n.id))) erreicht.push(e.wer);
    }
    mesure.erreicht = erreicht;
    // Le master voit toute adresse « dispo » (SIEHT_ALLE_DISPO, notifications/logic.js:70) : il n'est pas « un autre ».
    const andere = erreicht.filter((w) => !annonce.includes(w) && w !== "dispo:master");
    const fehlt = annonce.filter((w) => !erreicht.includes(w));
    if (fehlt.length) return r("NOTIFICATION", FAIL, s.text, `l'avis pour « ${fehlt.join(", ")} » n'arrive pas à sa cloche`, mesure);
    if (andere.length) return r("NOTIFICATION", FAIL, s.text, `l'avis pour « ${an} » arrive aussi chez ${andere.join(", ")}`, mesure);
    return r("NOTIFICATION", PASS, s.text, `avis « ${seine[0].typ || seine[0].titel} » à ${annonce.join(", ")}, et à ${annonce.length > 1 ? "eux seuls" : "lui seul"}`, mesure);
  },

  async "RÜCKWEG"(k) {
    const s = standVon(k, "RÜCKWEG");
    const p = k.param("RÜCKWEG");
    // 05.11.2026 — une fiche qui DÉCLARE qu'aucun inverse n'existe
    //  (`ohne.RÜCKWEG.keinInverse`, p. ex. les purges : GO coordinateur
    //  05.11.2026 15:10, délégation le propriétaire) le dit à la place d'une consigne.
    const kein = ((((FAKTEN[k.torName] || {}).ohne || {})["RÜCKWEG"]) || {}).keinInverse === true;
    if (!p.tor && s.code && kein) return r("RÜCKWEG", NS, s.text, `code ${s.code} : aucun inverse, déclaré par la fiche (ohne.RÜCKWEG.keinInverse) — irréversible par dessein`);
    if (!p.tor && s.code) return r("RÜCKWEG", NS, s.text, `code ${s.code} : le geste inverse se nomme dans kontrollParameter`);
    if (k.haupt.ergebnis !== "ok") return r("RÜCKWEG", NS, s.text, "le geste est refusé : rien à défaire");
    // 05.11.2026 — un aller qui n'a rien écrit n'a rien à défaire.
    const rienR = ohneWirkung(k);
    if (rienR) return r("RÜCKWEG", NS, s.text, `${rienR} : rien à défaire`);
    const inverse = p.tor || rueckwegTor(k.torName);
    if (!inverse) return r("RÜCKWEG", NS, s.text, "aucune porte de Rückweg nommée");
    const eingabe = { ...(p.eingabe || k.geste.eingabe || {}) };
    if (eingabe.grund === undefined) eingabe.grund = `LAUF 4 · Rückweg de ${k.geste.id}`;
    const wer = p.akteur ? akteurAus(p.akteur) : k.akteur;
    await zustandSetzen(k.nach);
    let tor;
    try { tor = await torAufloesen(inverse, { torDatei: p.torDatei || k.geste.torDatei || null }); }
    catch (e) { await zustandSetzen(k.nach); return r("RÜCKWEG", NS, s.text, `porte du Rückweg introuvable : ${e.message}`); }
    // 24.10.2026 · LOT GS③ — ET VOICI LA CAUSE LA PLUS LARGE DES « nicht
    // gefunden » DU RÜCKWEG : L'INVERSE ÉTAIT CONSTRUIT SUR LA PORTE DU GESTE.
    // `k.ctx.tor` est la porte du GESTE, posée par le joueur
    // (`spieler.mjs:283`, « la porte, dans le ctx : l'adaptateur par défaut y
    // lit sa signature »). Cette ligne passait ce même ctx pour bâtir l'appel
    // de l'INVERSE, et `argumenteBauen` y lit deux choses :
    //   · la SIGNATURE, pour ranger l'entrée aux bonnes positions
    //     (`ctx.tor.objekt[ctx.tor.methode]`, aufrufer.mjs) — donc celle du
    //     geste, appliquée à une autre porte ;
    //   · la LISTE où résoudre une phrase qui décrit un identifiant
    //     (`listeDerTor(ctx.tor)`) — donc le magasin du geste.
    // Mesuré le 24.10 : `unterkunftVertragRepository.anlegen` a pour retour
    // `beenden(id, bis, akteur, grund)`, quatre positions ; le banc rangeait
    // l'entrée selon `anlegen(daten, akteur)`, `id` recevait l'objet `daten`
    // et la porte répondait « Vertrag nicht gefunden » — un refus fabriqué par
    // le banc, compté comme un défaut de la porte. La porte de l'inverse est
    // déjà résolue trois lignes plus haut (`tor`) : c'est elle qu'il faut
    // donner. Le reste du ctx (le jour, l'acteur, le geste) ne change pas.
    const b = await alsSitzung(wer, () => argumenteBauen(inverse, eingabe, { ...k.ctx, tor }));
    // 24.10.2026 · LOT GS③ — LA MÊME RÈGLE, UNE LIGNE PLUS HAUT. « L'objet à
    // défaire est introuvable » se mesure sur ce qui a été JOUÉ : sans recette
    // nommée, c'est l'entrée du geste ALLER qu'on a donnée à l'inverse, et un
    // objet que cette entrée ne désigne pas est un trou de l'ESSAI. Mesuré le
    // 24.10 sur les 16 jours : `fuhrparkRepository.mitarbeiterEntfernt` passait
    // `{mitarbeiterId}` à un constructeur qui lit `eingabe.mitarbeiter`, d'où
    // « aucun Mitarbeiter « undefined » dans le monde » — le banc accusait la
    // porte de son propre trou de recette. Avec une recette NOMMÉE, un objet
    // introuvable reste un rouge : c'est alors la recette, ou le monde, qui est
    // à reprendre, et le relevé le dit.
    if (b.monde) {
      await zustandSetzen(k.nach);
      return p.eingabe
        ? r("RÜCKWEG", FAIL, s.text, `l'objet à défaire est introuvable : ${b.monde}`)
        : r("RÜCKWEG", NS, s.text, `l'eingabe du geste aller ne désigne aucun objet devant l'inverse (${b.monde}) : sans recette d'inverse nommée, le trou est celui de l'essai, pas de la porte`);
    }
    // 18.10.2026 · train 4 — UNE ENTRÉE QUI NE SE CONSTRUIT PAS NE JUGE
    // PERSONNE. `argumenteBauen` rend aussi `{ unspielbar }` SANS `args` ; ce
    // chemin ne testait que `monde` et appelait alors la porte avec `args`
    // indéfini — le TypeError de l'outil (« args is not iterable ») se lisait
    // comme un refus de la maison, et 22 cellules portaient mon propre crash
    // en guise de défaut. Un essai qui ne se construit pas se nomme, il
    // n'accuse pas.
    if (b.unspielbar || !Array.isArray(b.args)) {
      await zustandSetzen(k.nach);
      return r("RÜCKWEG", NS, s.text, `l'entrée de l'inverse ne se construit pas : ${b.unspielbar || "aucun argument construit"} — le Rückweg attend sa recette (kontrollParameter.eingabe)`);
    }
    const h = await rufen(tor, wer, b);
    const zurueck = await zustandNehmen();
    // L'état d'avant se juge comme l'écran le relit (§5 : « joué à l'écran,
    // l'état relu ») : les lecteurs du geste, sur l'état d'avant et sur l'état
    // remis. La trace que le Rückweg garde exprès (corbeille, n°430 ; la
    // décision reprise, `gepruefetZurueck`) n'est pas un écart. Sans lecteur,
    // on retombe sur le footprint du magasin, plus strict.
    // CORRECTIF ⑦ (15.10.2026) — UN FILTRE SILENCIEUX EST PIRE QU'UN ROUGE.
    // `LESER` est indexé par la CLEF de l'écran (sept lecteurs : plan,
    // bestaetigung, wochenplan, durchfuehrung, buero, lohn-monat, vorschuss),
    // et le geste nomme souvent autre chose : le TITRE affiché
    // (« Leistungsnachweise »), un écran sans lecteur, ou le même mot dans une
    // autre écriture. La ligne d'avant les écartait SANS LE DIRE, puis la
    // règle stricte du magasin s'appliquait à une trace que le Rückweg garde
    // EXPRÈS — et le contrôle rougissait pour une mesure qu'il venait de
    // perdre. Mesuré sur tout le Drehbuch : 1 126 lectures ont un lecteur,
    // 12 218 étaient écartées en silence.
    const lesbar = (k.geste.lesen || []).filter((l) => l.zustand !== "absent");
    // 18.10.2026 · train 4 — LA CHRONIQUE N'EST PAS UN ÉTAT À REMETTRE. Le
    // geste aller laisse sa ligne au Verlauf et le Rückweg laisse la sienne :
    // c'est la règle n°158 (aucune écriture muette), pas un écart. Le
    // footprint du magasin exclut les journaux depuis toujours
    // (sandkasten.mjs, JOURNAL) ; le chemin des lecteurs, lui, comparait la
    // lecture « verlauf » d'avant le geste à celle d'après le Rückweg et
    // accusait la porte d'avoir journalisé — 23 cellules le 18.10. Le lecteur
    // du journal sort donc de la remise ; il reste juge partout ailleurs
    // (AUDIT exige la ligne, et c'est son métier).
    const lesen = lesbar.filter((l) => LESER[l.schirm] && l.schirm !== "verlauf");
    const ohneLeser = [...new Set(lesbar.filter((l) => !LESER[l.schirm]).map((l) => l.schirm))];
    const ab = abweichung(k.vor, zurueck, { mitMeldungen: false });
    const mesure = { tor: inverse, ergebnis: h.ergebnis, motif: h.motif, magasin: ab.keys, details: ab.details };
    // 18.10.2026 · train 4 — UN REFUS DE L'INVERSE N'ACCUSE QUE SI L'ESSAI
    // AVAIT UNE VRAIE RECETTE. Sans `kontrollParameter.eingabe`, le banc
    // rejoue l'eingabe du geste ALLER devant la porte inverse — et elle en
    // refuse les trois quarts pour ce qu'elle est : une entrée d'un autre
    // geste (« Fahrzeug wählen », « Kennzeichen ist Pflicht », 79 cellules le
    // 18.10). Ce refus juge l'essai, pas la porte : il se classe non statué,
    // et la cellule rejoint les décors à écrire. Une recette NOMMÉE qui se
    // fait refuser, elle, reste un rouge : c'est le signal qu'un Rückweg ne
    // se laisse pas marcher.
    if (h.ergebnis !== "ok") {
      await zustandSetzen(k.nach);
      return p.eingabe
        ? r("RÜCKWEG", FAIL, s.text, `${inverse} refuse : ${h.motif}`, mesure)
        : r("RÜCKWEG", NS, s.text, `${inverse} refuse l'eingabe du geste aller (${h.motif}) : sans recette d'inverse nommée, le refus juge l'essai, pas la porte`, mesure);
    }
    if (lesen.length) {
      const nachher = await ablesen(lesen, k.ctx);
      await zustandSetzen(k.vor);
      const vorher = await ablesen(lesen, k.ctx);
      await zustandSetzen(k.nach);
      mesure.relu = { vorher, nachher };
      const anders = vorher.map((v, i) => [v, nachher[i]]).filter(([v, n]) => JSON.stringify(v) !== JSON.stringify(n));
    // 24.10.2026 · LOT GS③ (fichier de M4/K12 — écrit avec l'ordre « corrige
    // tous les rouges », et signalé à la coordination) : LES QUATRE ISSUES DU
    // JUGE SUR UNE ENTRÉE NON NOMMÉE N'EN FAISAIENT QUE TROIS.
    //
    // Ce fichier a déjà tranché deux fois que, sans `kontrollParameter.eingabe`,
    // ce qui est joué devant l'inverse est l'entrée du geste ALLER (:785) et que
    // l'essai, pas la porte, en répond : une entrée qui ne se construit pas est
    // NON STATUÉE (:803, « une entrée qui ne se construit pas ne juge
    // personne ») et un refus de l'inverse est NON STATUÉ (:849, « le refus
    // juge l'essai, pas la porte »). La quatrième issue — l'inverse PASSE et ne
    // remet pas l'état — restait FAIL, aux lecteurs comme au magasin. Or c'est
    // le MÊME cas : rejouer l'écriture de l'aller ne ramène évidemment pas
    // l'état d'avant, et la cellule accusait la porte d'un retour que l'essai
    // n'avait pas tenté. Une recette NOMMÉE qui ne remet pas l'état reste un
    // rouge, et c'est le seul rouge que ce contrôle sait prouver.
      if (anders.length) {
        // 24.10.2026 · LOT GS③ — UN RELEVÉ QUI N'AFFICHE PAS L'ÉCART NE SE
        // RELIT PAS. La phrase ne montrait que `zustand ?? wert`, et la
        // comparaison porte sur l'objet ENTIER : d'où des relevés
        // « entscheidungen "entscheidung" avant, "entscheidung" après »
        // (koordinationRepository.entscheidungZuruecknehmen, 28.11), où rien
        // de ce qui est affiché ne diffère. On nomme donc les CHAMPS qui
        // diffèrent quand les deux faces affichées sont égales.
        const champsAnders = (v, n) => {
          const cles = [...new Set([...Object.keys(v || {}), ...Object.keys(n || {})])];
          return cles.filter((c) => JSON.stringify(v && v[c]) !== JSON.stringify(n && n[c]))
            .map((c) => `${c} ${JSON.stringify(v && v[c])} → ${JSON.stringify(n && n[c])}`);
        };
        const ecart = anders.map(([v, n]) => {
          const face = [v.zustand ?? v.wert, n.zustand ?? n.wert];
          return JSON.stringify(face[0]) !== JSON.stringify(face[1])
            ? `${v.schirm} ${JSON.stringify(face[0])} avant, ${JSON.stringify(face[1])} après`
            : `${v.schirm} (${champsAnders(v, n).join(", ") || "écart hors des champs lus"})`;
        }).join(" ; ");
        return p.eingabe
          ? r("RÜCKWEG", FAIL, s.text, `${inverse} ne remet pas ce que l'écran relit : ${ecart}`, mesure)
          : r("RÜCKWEG", NS, s.text, `${inverse} a rejoué l'eingabe du geste aller et l'écran relit autre chose (${ecart}) : sans recette d'inverse nommée, c'est l'essai qui ne remet pas l'état, pas la porte`, mesure);
      }
      return r("RÜCKWEG", PASS, s.text, `${inverse} remet ce que les ${lesen.length} lecteur(s) relisaient avant${ab.keys.length ? ` (le magasin garde une trace dans ${ab.keys.join(", ")})` : ""}`, mesure);
    }
    await zustandSetzen(k.nach);
    mesure.ohneLeser = ohneLeser;
    // SANS AUCUN LECTEUR, le repli sur le magasin est plus strict que l'écran,
    // et il ne sait pas distinguer la trace que le Rückweg garde exprès. Le
    // dire est la différence entre une mesure et une accusation.
    const perdu = ohneLeser.length
      ? ` — et le banc n'a AUCUN lecteur pour ${ohneLeser.map((x) => `« ${x} »`).join(", ")},`
        + " donc l'état se juge au magasin, plus strict que l'écran :"
        + " une trace que le Rückweg garde exprès y compte comme un écart"
      : "";
    // La phrase d'origine ne bouge PAS quand rien n'a été perdu : un relevé
    // se relit, et changer un mot sans changer un fait coûte à qui le relit.
    // Même règle qu'au chemin des lecteurs, vingt lignes plus haut : sans
    // recette nommée, l'écart du magasin mesure l'essai, pas la porte.
    if (ab.keys.length) return ohneLeser.length
      ? r("RÜCKWEG", NS, s.text, `${inverse} ne remet pas l'état du magasin : ${ab.details.join(" ; ")}${perdu}`, mesure)
      : p.eingabe
        ? r("RÜCKWEG", FAIL, s.text, `${inverse} ne remet pas l'état d'avant : ${ab.details.join(" ; ")}`, mesure)
        : r("RÜCKWEG", NS, s.text, `${inverse} a rejoué l'eingabe du geste aller et le magasin garde l'écart (${ab.details.join(" ; ")}) : sans recette d'inverse nommée, c'est l'essai qui ne remet pas l'état, pas la porte`, mesure);
    return r("RÜCKWEG", PASS, s.text, `${inverse} remet l'état d'avant${ohneLeser.length ? ` (jugé au magasin : aucun lecteur pour ${ohneLeser.join(", ")})` : ""}`, mesure);
  },
};

/** L'ordre de jeu : d'abord les essais sur l'état d'avant, puis le geste, puis ceux d'après. */
export const VOR = ["WRONG ACTOR", "LIVE RIGHT REMOVED", "CLOSED MONTH", "MISSING REASON", "STALE VERSION/CAS"];
export const NACH = ["GOOD ACTOR", "AUDIT", "NOTIFICATION", "DOUBLE CLICK", "IDEMPOTENCE", "RÜCKWEG"];

// ------------------------------------------------------------
//  LE JUGE D'UNE PORTE DE LECTURE (05.11.2026, LAUF 4 S1)
// ------------------------------------------------------------
//  Le registre dit « L : Nur Lesen, dieses Tor schreibt nichts in den
//  Speicher » pour ses onze contrôles. Ce juge MESURE cette phrase, sur l'appel
//  réel de la porte au monde du jour, et rend l'un des trois verdicts :
//
//  ① ELLE N'ÉCRIT RIEN ET REND UNE VALEUR : la ligne est PASS et ne NOMME
//    aucun contrôle. Le registre (register-spalten.mjs, règle 4) range alors
//    les onze cases en « ohne Objekt » en citant CETTE ligne : une lecture n'a
//    ni mauvais acteur à refuser, ni mois à clore, ni motif à exiger, ni
//    cloche, ni Rückweg. Nommer un contrôle PASS ici serait peindre en vert
//    onze essais qu'on n'a pas joués : « nommer n'est pas repeindre ».
//  ② ELLE ÉCRIT (le magasin, la cloche ou le journal ont bougé) : c'est un
//    défaut, la phrase « L » est fausse. La ligne est FAIL et NOMME les onze
//    contrôles FAIL, avec les clefs écrites : nommé vaut mesuré, et le rouge
//    se pose sur les cases mêmes que « L » prétendait sans objet.
//  ③ ELLE NE REND RIEN (exception, refus, `undefined`) sans rien écrire : la
//    question « rend-elle une valeur ? » n'a pas de réponse. La ligne nomme
//    les onze contrôles NICHT_SPIELBAR avec le motif : un BLOCKED nommé,
//    jamais un « ohne Objekt » emprunté.
//
//  Le relevé compte TOUT : le magasin (journaux exclus de l'empreinte, donc
//  comptés à part), les avis (mitMeldungen: true — une lecture ne sonne pas),
//  et le journal `state:eventlog`.
// ------------------------------------------------------------
const INTROUVABLE = /unbekannt|introuvable|nicht gefunden|not found|unknown/i;
const LESUNG_KONTROLLEN = Object.freeze([...VOR, ...NACH].sort((a, b) => a.localeCompare(b)));
const wertForm = (w) => (w === null ? "null" : Array.isArray(w) ? `liste de ${w.length}` : typeof w === "object" ? `objet de ${Object.keys(w).length} clef(s)` : typeof w);

/** Les onze contrôles NOMMÉS d'une lecture qui n'a pas pu être mesurée (monde,
 *  banc, porte introuvable) : un BLOCKED avec son motif, jamais un « ohne
 *  Objekt » emprunté à une ligne qui n'a rien mesuré. */
export const lesungNichtGemessen = (verdict, motif) => LESUNG_KONTROLLEN.map((k) => r(k, verdict, "L", motif));

/** { verdict, motif, kontrollen, messung } pour un appel de lecture mesuré entre `vor` et `nach`. */
export function lesungPruefen({ vor, nach, haupt, wirkung = null, zeugen = [] }) {
  const ab = abweichung(vor, nach, { mitMeldungen: true });
  const journal = neueJournalEintraege(vor, nach);
  // Les clefs que l'empreinte tient pour des TÉMOINS (journal, marques de
  //  lecture des avis : state:notifstatus, notifv2, kaskade_journal) sont
  //  hors de `abweichung` par construction. Pour une lecture, elles comptent :
  //  marquer un avis lu, c'est écrire. On les compare donc ici, une à une.
  const jk = new Set([...Object.keys(vor.mem || {}), ...Object.keys(nach.mem || {})].filter((k) => JOURNAL.test(k)));
  const zeugen_ = [...jk].filter((k) => k !== "state:eventlog" || !journal.length)
    .filter((k) => JSON.stringify((vor.mem || {})[k]) !== JSON.stringify((nach.mem || {})[k])).sort();
  // Les avis se comparent ICI tels quels : l'empreinte canonique écarte ce
  //  qu'elle tient pour du bruit (horodatages, marques du lecteur), et une
  //  marque « lu » posée par une lecture est justement ce qu'on cherche.
  const avisRoh = (z) => JSON.stringify([...(z.meldungen || [])].filter(Boolean).sort((a, b) => String(a.id).localeCompare(String(b.id))));
  if (!ab.keys.includes("<meldungen>") && avisRoh(vor) !== avisRoh(nach)) zeugen_.push("<meldungen> (champs bruts : marques de lecture, horodatages)");
  for (const z of zeugen) if (z.vor !== z.nach) zeugen_.push(`témoin ${z.tor} : ${String(z.vor).slice(0, 60)} → ${String(z.nach).slice(0, 60)}`);
  const geschrieben = [...ab.keys, ...(journal.length ? [`state:eventlog (+${journal.length})`] : []), ...zeugen_];
  const messung = {
    abweichung: geschrieben,
    details: [...ab.details, ...journal.slice(0, 3).map((e) => `journal : ${e.aktion || e.typ || "?"}${e.ref ? ` (${e.ref})` : ""}`)],
    ergebnis: haupt.ergebnis, art: haupt.art || null,
    wert: haupt.wert === undefined ? "undefined" : wertForm(haupt.wert),
    ...(zeugen.length ? { zeugen } : {}),
  };
  const alle = (verdict, motif) => LESUNG_KONTROLLEN.map((k) => r(k, verdict, "L", motif, messung));
  if (geschrieben.length) {
    const motif = `la porte rangée « L » (lecture) ÉCRIT : ${geschrieben.join(", ")}${ab.details.length ? ` — ${ab.details.join(" ; ")}` : ""}`;
    return { verdict: FAIL, motif, kontrollen: alle(FAIL, motif), messung };
  }
  // ④ UN NOM D'ÉCRITURE QUI N'A RIEN ÉCRIT NE PROUVE PAS « L ». La recette
  //  d'une porte dont le nom dit un acte (`wirkung`, posé par lesungen.mjs)
  //  vise cet acte ; s'il n'a pas eu lieu, l'affirmation « L » n'est ni
  //  confirmée ni démentie — même règle que `passageOhneSchrift` plus haut.
  if (wirkung) {
    const motif = `la porte porte un nom d'écriture (${wirkung}) et l'appel n'a RIEN écrit sur ce monde (${haupt.ergebnis}${haupt.motif ? ` : ${haupt.motif}` : ""}) : « L » n'est ni confirmé ni démenti`;
    return { verdict: NS, motif, kontrollen: alle(NS, motif), messung };
  }
  // Une EXCEPTION n'est pas une valeur ; un refus RENDU (`{ refus }`,
  // `{ ok: false }`) en est une : la lecture a répondu, sans écrire.
  if (haupt.ergebnis !== "ok" && (haupt.art === "exception" || haupt.art === "kollision" || haupt.wert == null)) {
    const motif = `la lecture ne rend pas de valeur (${haupt.ergebnis}${haupt.art ? `, ${haupt.art}` : ""}) : ${haupt.motif || "sans motif"}`;
    return { verdict: NS, motif, kontrollen: alle(NS, motif), messung };
  }
  // ⑤ (relecture adverse du 05.11) UN « INTROUVABLE » N'EST PAS UNE LECTURE.
  //  Sur un id que le monde ne porte pas, la porte sort par sa première ligne
  //  (`kette_unbekannt`, `holen` → null) sans que son corps tourne : rien n'est
  //  mesuré de ce qu'elle fait d'un VRAI objet. Un refus « unbekannt /
  //  introuvable / nicht gefunden », ou une valeur nulle même rendue « ok »,
  //  est donc un BLOCKED nommé, jamais un PASS « ohne Objekt ».
  if (haupt.ergebnis !== "ok" && INTROUVABLE.test(`${haupt.motif || ""} ${haupt.art === "refus" || haupt.art === "ok-false" || haupt.art === "fehler" ? JSON.stringify(haupt.wert) : ""}`)) {
    const motif = `la porte sort par « introuvable » (${haupt.motif || haupt.ergebnis}) : son corps n'a pas tourné sur un objet du monde, rien n'est mesuré`;
    return { verdict: NS, motif, kontrollen: alle(NS, motif), messung };
  }
  if (haupt.wert == null) {
    const motif = `la lecture rend « ${haupt.wert === undefined ? "undefined" : "null"} » : aucun objet lu, rien n'est mesuré`;
    return { verdict: NS, motif, kontrollen: alle(NS, motif), messung };
  }
  return { verdict: PASS, motif: `lecture mesurée : rien d'écrit (magasin, avis, journal), valeur rendue (${messung.wert})`, kontrollen: [], messung };
}

// 09.11.2026 (A tlca) : la condition d'une cloche déclarée, jugée sur le geste et le monde d'avant.
// true = due, false = pas due, null = illisible (le juge garde alors son verdict d'avant).
export function faelligeGlocke(k, g) {
  const e = (k.geste && k.geste.eingabe) || {};
  if (g.wennEingabe && !Object.entries(g.wennEingabe).every(([f, v]) => e[f] === v)) return false;
  if (g.wennPlanGesendet) {
    const a0 = (k.built && Array.isArray(k.built.args) && k.built.args[0]) || {};
    if (!a0.tag || !a0.name) return null;
    let wa = ((k.vor && k.vor.mem) || {})["state:wa"];
    if (typeof wa === "string") { try { wa = JSON.parse(wa); } catch { return null; } }
    const heute = (k.geste && k.geste.tag) || undefined;
    return glockeFuerMaGesendet({ tag: a0.tag, name: a0.name, waState: wa || {}, heute });
  }
  return true;
}
export const glockeBedingungText = (g) => [
  ...(g.wennEingabe ? Object.entries(g.wennEingabe).map(([f, v]) => `${f} = ${v}`) : []),
  ...(g.wennPlanGesendet ? ["semaine envoyée au MA (ou passée)"] : []),
].join(" et ");
