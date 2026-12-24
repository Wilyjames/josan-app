// ============================================================
//  26.10.2026 (perf WP1) — LE BESTAND DES CLOCHES D'ÉCHÉANCE, LU UNE FOIS.
//
//  MESURÉ (staging, 240 s de repos, Admin) : `dokumentAblaufMelden` lisait
//  `notificationsRepository.list()` UNE FOIS PAR HOMME concerné, en série —
//  168 GET de ~1 700 lignes. Dans le backend `tables`, `list()` lit les lignes
//  DU COMPTE CONNECTÉ quel que soit `who` : N fois la même liste, et la cloche
//  du porteur n'y figurait jamais (elle est chez lui), donc elle repartait à
//  chaque passe (36 `glocke_senden` dans le repos).
//
//  LA LECTURE DE L'ÉMETTEUR. `meldungenVomTyp` (n°266) est faite pour cela :
//  elle relit ce que l'émetteur a posé, quel que soit le destinataire, dans
//  le magasin que `sende` écrit TOUJOURS (KV, aussi en mode tables). Une
//  lecture pour le bureau ET pour tous les porteurs. La correction ne dépend
//  pas d'elle : `glocke_senden` absorbe une réémission identique côté serveur
//  (20261023002000), et `kv.sende` ne réécrit pas un avis inchangé.
//
//  LA DROSSEL. Une passe dont le résultat est déjà connu — même compte, même
//  jour de Berlin, même Datenstand (l'échéancier et les dates des pièces) —
//  ne se rejoue pas dans le même onglet ; `localStorage` n'est qu'un confort
//  (rechargement), jamais une condition. Hors session (banc, semis), aucune
//  drossel : la porte se comporte comme avant.
// ============================================================
import { notificationsRepository } from "../notifications/repository.js";
import { wirdGeliefert } from "../notifications/logic.js";
import { verlaufAkteur } from "../../lib/verlauf.js";
import { berlinTag } from "../../lib/dates.js";
import { darfSchreiben, istProfil } from "../../lib/roles.js";
import { laeuftAbListe } from "./logic.js";

const BUERO = { art: "dispo", drole: "verwaltung" };
const istAblauf = (id) => id.startsWith("dok-ablauf:") || id.startsWith("dok-ablauf-ma:"); const ABLAUF_TYPEN = ["dokument_ablauf"];   // K4-WELLE 30.10 (Audit 29 M) : nur dieser Typ trägt dok-ablauf-Ids — der Server (glocke_meldungen) filtert, statt alle Glocken des Hauses zu liefern

/** Les ids déjà posés : chez le bureau (`schonDa`) et chez chaque porteur
 *  (`maSchonDa`), en UNE lecture. Même règle de livraison que `list(who)`. */
// Z1 (24.12.2026, 20261224013700) — WAS SCHON GESAGT IST, KLINGELT NICHT WIEDER. Die Nacht zieht geregelte Glocken zurück ; `meldungenVomTyp` zeigt sie
// nicht mehr, die Passe hielt sie für neu und schickte sie bei jeder Öffnung (207 am 24.12.). Der Server merkt sich, was gesagt ist, einzeln oder in der
// Liste, und nennt die Personen ohne Konto (ihre Glocke fand nie einen Empfänger). Fehlt die Tür : wie bisher ; der Server siebt trotzdem.
async function gesagtLesen(liste, maIds) {
  if (!liste.length || typeof notificationsRepository.ablaufGesagt !== "function") return null;
  try {
    const data = await notificationsRepository.ablaufGesagt([...new Set(liste.map((d) => String(d.id)))], maIds.map(String));
    return data && Array.isArray(data.gesagt) ? data : null;
  } catch { return null; }
}

export async function ablaufBestandLesen(maIds, liste = []) {
  let alle = [];
  let fehler = false;
  try { alle = ((await notificationsRepository.meldungenVomTyp(ABLAUF_TYPEN)) || []).filter((m) => m && istAblauf(String(m.id || ""))); }
  catch (e) { fehler = true; console.warn("[verwaltung] Ablauf-Meldungen lesen", e); }
  const schonDa = new Set(alle.filter((m) => wirdGeliefert(m, BUERO)).map((m) => String(m.id)));
  const maSchonDa = new Map();
  for (const maId of maIds) {
    const who = { art: "ma", id: maId };
    maSchonDa.set(maId, new Set(alle.filter((m) => wirdGeliefert(m, who)).map((m) => String(m.id))));
  }
  const gesagt = await gesagtLesen(liste, maIds);
  if (gesagt) {
    const da = new Set(gesagt.gesagt.map(String));
    for (const d of liste) for (const id of da) {   // nur mit dem heutigen Datum : eine alte Glocke gilt nicht als veraltet und wird nicht noch einmal zurückgezogen
      if (id.startsWith(`dok-ablauf:${d.id}:${d.ablaufAm || ""}:`)) schonDa.add(id);
      else if (d.mitarbeiterId && id.startsWith(`dok-ablauf-ma:${d.id}:`)) maSchonDa.get(d.mitarbeiterId)?.add(id);
    }
    for (const ma of gesagt.ohneKonto || []) maSchonDa.delete(ma);   // ohne Konto : niemand, der sie lesen könnte
  }
  return { schonDa, maSchonDa, fehler };
}

// FNV-1a 32 bits : une clef courte pour le confort `localStorage`.
function fnv(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}

/** La signature de ce que la passe regarde : l'échéancier calculé ET la date
 *  de chaque pièce (une date changée ou une pièce retirée retire une cloche). */
export function ablaufSignatur(liste, maDokumente) {
  const a = (liste || []).map((d) => [d.id, d.ablaufAm || "", d.stufe == null ? "" : d.stufe, d.status || "",
    d.mitarbeiterId || "", d.maFehlt ? 1 : 0, d.maName || "", d.typName || ""].join("\u0001")).sort().join("\u0002");
  const b = (maDokumente || []).map((d) => d ? `${d.id}:${d.ablaufAm || ""}:${d.deletedAt ? 1 : 0}` : "").sort().join(",");
  return fnv(a) + "." + fnv(b) + "." + (liste || []).length;
}

const LS_KEY = "josan_ablauf_drossel";
const gemerkt = new Set();

/** La clef de drossel, ou `null` hors session (aucune drossel). */
export function ablaufDrosselSchluessel(liste, maDokumente, now) {
  const a = verlaufAkteur();
  const drole = a && a.drole ? String(a.drole) : "";
  if (!drole) return null;
  return [drole, (a && a.name) || "", berlinTag(now), ablaufSignatur(liste, maDokumente)].join("|");
}

export function ablaufGedrosselt(k) {
  if (!k) return false;
  if (gemerkt.has(k)) return true;
  try { const l = JSON.parse(localStorage.getItem(LS_KEY) || "[]"); return Array.isArray(l) && l.includes(k); }
  catch { return false; }
}

export function ablaufDrosselMerken(k) {
  if (!k) return;
  gemerkt.add(k);
  try {
    const l = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
    const neu = [k, ...(Array.isArray(l) ? l.filter((x) => x !== k) : [])].slice(0, 8);
    localStorage.setItem(LS_KEY, JSON.stringify(neu));
  } catch { /* confort seulement */ }
}

/** Pour les bancs. */
export function _ablaufDrosselZuruecksetzen() {
  gemerkt.clear();
  letzteEingabe = null; gestolpertAm = 0;
  try { localStorage.removeItem(LS_KEY); } catch { /* rien */ }
}

/** QUI SONNE AU DÉMARRAGE (App.jsx, effet `ablaufAmBootMelden`). Une session
 *  Dispo dont le profil ÉCRIT le domaine `meldungen` — la même matrice que la
 *  garde de la porte (`torWache`, `darfSchreiben` + surcharge des Stammdaten).
 *  Le Mitarbeiter n'en est pas : `torWache` se tait devant lui (il n'est pas
 *  un profil), mais il ne VOIT pas ces cloches (RLS) — il les tenait donc
 *  toutes pour neuves et les renvoyait à chaque démarrage. */
export function ablaufBootErlaubt(session, stammdaten) {
  if (!session || session.role !== "dispo") return false;
  const drole = String(session.drole || "");
  if (!istProfil(drole)) return false;
  return darfSchreiben("meldungen", drole, (stammdaten && stammdaten.schreibrechte) || null);
}

// L'ÉCRAN (VerwaltungBereich) relançait la passe à chaque NOUVELLE IDENTITÉ
// de `vw.maDokumente` / `vw.dokumentTypen` — chaque refetch, même identique.
// Il ne la relance plus que si ce qu'elle regarde a CHANGÉ (même signature
// que la drossel de la porte, plus le compte et le jour).
let letzteEingabe = null; let gestolpertAm = 0;   // R29A-1 : l'instant de la dernière passe trébuchée (0 = aucune)
export const ABLAUF_NEUVERSUCH_MS = 60000;
export function ablaufEingabeNeu(maDokumente, dokumentTypen, mitarbeiter, now = new Date()) {
  const a = verlaufAkteur();
  const sig = [(a && a.drole) || "", (a && a.name) || "", berlinTag(now),
    ablaufSignatur(laeuftAbListe(maDokumente, dokumentTypen, mitarbeiter, now), maDokumente)].join("|");
  if (sig === letzteEingabe && !(gestolpertAm && now.getTime() - gestolpertAm >= ABLAUF_NEUVERSUCH_MS)) return false;
  letzteEingabe = sig; gestolpertAm = 0;
  return true;
}

// R29A-1 (11.11.2026) — UNE PASSE QUI A TRÉBUCHÉ N'EST PAS « JOUÉE ». La porte
// le dit (« elle se rejoue au prochain appel ») et ne retient sa drossel que
// pour une passe entière ; l'écran, lui, retenait la signature AVANT la passe
// et avalait l'échec : plus aucun appel dans l'onglet tant que les pièces ne
// changeaient pas. L'écran lit donc ce que la porte a retenu. PAS DE BOUCLE :
// la passe rafraîchit elle-même l'écran (`aktion` → `refresh`) ; le nouvel
// essai attend ABLAUF_NEUVERSUCH_MS, puis part au prochain rafraîchissement.
// Hors session (aucune drossel), une passe sans exception vaut jouée.
export async function ablaufPasseSpielen(melden, maDokumente, dokumentTypen, mitarbeiter, now = new Date()) {
  let gespielt;
  try {
    await melden({ mitarbeiter, now });
    const k = ablaufDrosselSchluessel(laeuftAbListe(maDokumente, dokumentTypen, mitarbeiter, now), maDokumente, now);
    gespielt = !k || ablaufGedrosselt(k);
  } catch { gespielt = false; }
  if (!gespielt) gestolpertAm = now.getTime();
  return gespielt;
}

// 26.10.2026 (perf WP1c) — LES CLOCHES D'UNE PASSE PARTENT EN LOT.
// Mesuré (staging, démarrage Admin) : 61 `sende` en SÉRIE, un toutes les
// ~2,5 s pendant 3 min, chacun RPC + GET/PATCH notifv2 + Verlauf (~10
// requêtes). `sendeAlle` fait la même chose une fois par paquet : un RPC, une
// lecture-écriture de la copie, une ligne de Verlauf. Paquets de 200 (le
// RPC n'a pas de borne ; 200 avis ≈ 80 kB) : une passe ordinaire = UN appel.
// L'envoi lui-même passe par `melde` de repository.js (la cloche que le Gate Sweep lit dans la porte).
export const ABLAUF_LOT_MAX = 200;
