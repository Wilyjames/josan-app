// ============================================================
//  23.12.2026 — UNE SUPPRESSION INTERROMPUE NE RESTE PLUS EN BANDEAU.
//  Ordre du Chef : « Tt ces erreurs ne doivent plus etre ». Le bandeau
//  « Löschung unterbrochen – prüfen » demandait à une personne de relire ce
//  que l'app sait relire seule, et il ne se fermait jamais.
//
//  Trois issues, d'après les FAITS (`kaskadeRestLage`, lecture seule) :
//   · erledigt — la Baustelle n'est plus au plan ni dans les tables, aucune
//     de ses pièces ne reste : l'entrée se ferme ;
//   · bleibt   — elle est au plan et RIEN n'a été touché : l'entrée se ferme ;
//   · halb     — vraiment à moitié : une ligne pour l'Administrator
//     (components/LoeschResteKarte.jsx), « Fertig löschen » ou « Behalten ».
//  Une source qui n'a pas répondu : rien n'est conclu, on relit plus tard.
//  JAMAIS un effacement d'ici (incident du 06.11. : les Kästen suivants
//  avaient glissé). « bleibt » exige donc que rien n'ait bougé : si des Chats
//  ou des Positionen sont décalés, fermer seul lèverait la garde qui empêche
//  de décaler une seconde fois.
// ============================================================
import { KASKADE_CHAT_UNSICHER, kaskadeRestLage, offeneKaskadenHinweise } from "./baustelleCascade.js";
import { absichtBeilegen, kaskadeEintragStand, kaskadeLaeuftGerade, kaskadeLesen } from "./kaskade-journal.js";
import { logEreignis, verlaufAkteur } from "./verlauf.js";
import { clean } from "./format.js";

/** Un autre appareil efface peut-être encore : on ne juge pas une suppression de moins d'un quart d'heure. */
export const LOESCHREST_RUHE_MS = 15 * 60 * 1000;
export const WEIL_ERLEDIGT = "Die Baustelle ist aus Planung und Tabellen entfernt, es ist nichts mehr von ihr übrig.";
export const WEIL_BLEIBT = "Nicht gelöscht, die Baustelle bleibt. Sie steht vollständig in der Planung, es wurde nichts verändert.";

/** Rien n'est parti par cette branche : sa marque le dit (0), sinon il n'y avait rien à y prendre. */
const unberuehrt = (marke, jetztNoch) => (marke && typeof marke.ergebnis === "number" ? marke.ergebnis === 0 : !jetztNoch);

/** Le jugement, PUR : `erledigt`, `bleibt`, `halb` ou `null` (on ne sait pas). `warum` nomme ce qui est à moitié. */
export function loeschRestUrteil(eintrag, lage) {
  if (!eintrag || !eintrag.offen || !lage || !lage.gelesen) return { urteil: null, warum: null };
  if (lage.ohneNamen) return { urteil: "halb", warum: "name" };
  const da = eintrag.erledigt || {}, fiel = eintrag.fehler || {};
  if (!lage.kaesten) {
    // Kästen partis sans que le lot ait renuméroté : les heures de la ligne suivante peuvent être restées à l'ancienne place.
    if (!da.speicher && !lage.planGleich) return { urteil: "halb", warum: "positionen" };
    if (lage.chatVerschoben) return { urteil: "halb", warum: "positionen" };
    const rest = lage.tabellen === "steht" || lage.speicher.length || lage.dateien || lage.dateiindex;
    return rest ? { urteil: "halb", warum: "reste" } : { urteil: "erledigt", warum: null };
  }
  if (lage.chatVerschoben || da.speicher || fiel.speicher) return { urteil: "halb", warum: "positionen" };
  const tl = (fiel.tabellen || {}).angaben;
  const tabellenZu = !da.tabellen && !(tl && ((tl.geloescht || []).length || (tl.unklar || []).length));
  // Une branche sans marque a pu être coupée au milieu : elle n'est intacte que s'il n'y avait rien à y retirer.
  const chatZu = !!da.chat || !lage.chat || clean((fiel.chat || {}).grund).startsWith(KASKADE_CHAT_UNSICHER);
  const ordnerZu = ["dateien", "dateiindex"].every((z) => unberuehrt(da[z], lage[z]));
  const einName = (eintrag.ziele || []).length === 1 || !!fiel.tabellen;
  return lage.alleImPlan && tabellenZu && chatZu && ordnerZu && einName ? { urteil: "bleibt", warum: null } : { urteil: "halb", warum: "stuecke" };
}

/** Le Kasten est resté alors que des Chats ou des Positionen ont bougé : la garde doit survivre à « Behalten ». */
const haeltFest = (eintrag, lage) => !!(lage && lage.kaesten && ((eintrag.erledigt || {}).speicher || (eintrag.fehler || {}).speicher || lage.chatVerschoben));

async function beilegen(eintrag, { ausgang, weil, akteur, vonSelbst, sperrt = false }) {
  const wer = vonSelbst ? "JOSAN" : clean(akteur && akteur.name) || "System";
  const zu = await absichtBeilegen(eintrag.id, { ausgang, weil, wer, stand: kaskadeEintragStand(eintrag), sperrt });
  if (!zu) return null;
  try {
    await logEreignis({ domaene: "planung", aktion: "kaskade_geklaert", akteur: wer, rolle: clean(akteur && akteur.drole) || null, ref: eintrag.id,
      vorher: "unterbrochen", nachher: ausgang === "erledigt" ? "erledigt" : "Baustelle bleibt", grund: weil,
      details: { kaskade: eintrag.id, ziele: [...(eintrag.ziele || [])], vonSelbst: !!vonSelbst, begonnenAm: eintrag.begonnenAm || null } });
  } catch { /* la trace ne défait pas le constat */ }
  return zu;
}

// --- ce que la carte montre (une mémoire de page, pas un magasin) ---
let stand = [];
const horcher = new Set();
export const loeschResteStand = () => stand;
export const aufLoeschReste = (fn) => { horcher.add(fn); return () => horcher.delete(fn); };
const melde = (neu) => { if (!neu.length && !stand.length) return; stand = neu; horcher.forEach((f) => f()); };

let imFlug = null;
/** Relit les suppressions ouvertes et règle ce que les faits règlent. Sans entrée ouverte : aucune semaine n'est lue. */
export function loeschResteKlaeren(optionen = {}) {
  if (!imFlug) imFlug = klaeren(optionen).finally(() => { imFlug = null; });
  return imFlug;
}
async function klaeren({ akteur = verlaufAkteur(), weeks = null, jetzt = Date.now(), nurLesen = false } = {}) {
  const raus = { erledigt: [], bleibt: [], halb: [], ungeprueft: [] };
  for (const h of await offeneKaskadenHinweise(akteur)) {   // le droit d'abord : plan ET « Baustelle überall löschen »
    const eintrag = await kaskadeLesen(h.id);
    if (!eintrag || !eintrag.offen) continue;
    const letzter = Date.parse(eintrag.letzterVersuchAm || eintrag.begonnenAm || "");
    if (kaskadeLaeuftGerade(h.id, jetzt) || (Number.isFinite(letzter) && jetzt - letzter < LOESCHREST_RUHE_MS && letzter <= jetzt)) { raus.ungeprueft.push({ id: h.id, grund: "läuft vielleicht noch" }); continue; }
    const lage = await kaskadeRestLage(eintrag, { weeks, akteur });
    const { urteil, warum } = loeschRestUrteil(eintrag, lage);
    if (!urteil) { raus.ungeprueft.push({ id: h.id, grund: lage.grund || null }); continue; }
    if (urteil === "halb") { raus.halb.push({ id: h.id, eintrag, lage, warum, geprueftAm: new Date(jetzt).toISOString() }); continue; }
    if (nurLesen) continue;
    if (await beilegen(eintrag, { ausgang: urteil, weil: urteil === "erledigt" ? WEIL_ERLEDIGT : WEIL_BLEIBT, akteur, vonSelbst: true })) raus[urteil].push(h.id);
  }
  melde(raus.halb);
  return raus;
}

/** « Behalten » : rien ne s'efface, l'entrée se ferme au nom de la personne. */
export async function loeschRestBehalten(rest, akteur = verlaufAkteur()) {
  const erlaubt = (await offeneKaskadenHinweise(akteur)).some((h) => h.id === rest.id);
  const zu = erlaubt ? await beilegen(rest.eintrag, { ausgang: "behalten", weil: "Behalten: es wird nichts weiter gelöscht.", akteur, vonSelbst: false, sperrt: haeltFest(rest.eintrag, rest.lage) }) : null;
  if (zu) melde(stand.filter((x) => x.id !== rest.id));
  return !!zu;
}
export const _loeschResteVergessen = () => { stand = []; imFlug = null; };
