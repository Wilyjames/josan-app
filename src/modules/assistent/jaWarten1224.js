// ============================================================
//  MA-3 · 24.12.2026 (N7, F2) — LE « JA » DONNÉ À WILY SANS RÉSEAU ATTEND SUR LE TÉLÉPHONE ET PART SEUL.
//  Mesuré au banc (360, app du Mitarbeiter) : réseau coupé au moment du « Ja », Wily disait « Es wurde nichts ausgeführt », la barre au-dessus
//  « Deine Eingaben werden gespeichert und später gesendet », et rien ne partait au retour : la personne devait revenir et redire oui.
//  Ici : l'ordre préparé est gardé (lib/warteliste.js, sous le compte), avec son jeton (`ruf`) : le serveur ne le donne qu'une fois, même après une
//  réponse perdue ou l'app fermée. Au retour du réseau il passe par les MÊMES portes, qui relisent et jugent. Un refus se dit, avec son motif.
//  Seulement les gestes de la personne dans son app (voll1224/maTueren.js). Un ordre avec photo (FOTO) la fait choisir au « Ja » ; elle attend avec les fichiers.
//  Clé ma:zwei_geraete_1224 (docs/schalter/ma-zwei-geraete-1224.md), AUS : rien n'est gardé, le refus d'hier.
// ============================================================
import { warteliste } from "../../lib/warteliste.js";
import { zweiGeraeteAn } from "../../lib/zweiGeraete1224.js";
import { gefallenerSchritt, laufOffen, auftragAusfuehren, SCHRITT_STAND } from "../../lib/assistent/auftragLauf.js";
import { WARTET_AUF_NETZ } from "../../lib/assistent/antwortFehlt.js";
import { ausstehendeSchreibungen } from "../../lib/storage.js";
import { laufMelden, laufNehmen, laufRuf, NEHMEN_REFUS } from "./handelnKonto.js";

import { JA_WARTET, jaDa, jaTorSteht } from "./jaWartenTor.js"; export { JA_WARTET };
/** Une réponse est là : { id, titel, lauf }. La carte du fil et l'écran l'écoutent. */
export const JA_DA = "josan:wily-ja";
const TUEREN = new Set(["maSchichtBestaetigen", "maIstZeit", "maAntragSenden", "maMaterialFehlt", "maAbweichung", "maVorschuss", "maTausch", "maNachricht", "maAbteilungSchreiben", "maAnliegen", "maPraesenz", "maTeamDa", "maBautagebuch", "maSchichtAblehnen", "maSchichtNochUnsicher", "maAbsage", "maDochKommen", "maTauschAntwort", "maMitfahrtJa", "maMitfahrtNein", "maMitfahrtProblem", "maTankAnfrage", "maTankAnfrageZurueckziehen", "maBelegVerloren", "maUebergabeAntwort", "maMaterialVerlust", "maZeitMeldung", "maAntragWeg", "maVerfuegbar", "maPanne", "maAutoAnfrage", "maUnterkunftProblem", "maUnfall", "maMeineDaten", "maKollegeFehlt", "maKollegeSchreiben", "maTeamSchreiben", "maNichtStoeren", "maProblem", "maAllesGelesen", "maAushangGelesen", "maPsaDa", "maAnfrageErledigt", "logEreignis"]);
/** Vor Ort, Feierabend, Team : l'heure du « Ja », pas celle de l'envoi (voll1224/ma3Tueren.js). */
const MIT_UHR = new Set(["maPraesenz", "maTeamDa", "maKollegeFehlt", "maPanne", "maUnfall"]);

/** La photo se choisit au « Ja » ; elle attend dans la file des fichiers et part avec l'ordre. */
const FOTO = new Set(["maScheinSenden", "maTankbeleg", "maNotfallTankung", "maMaterialZurueck"]);

/** Peut-il attendre ? Tous ses pas sont des gestes de la personne. */
export const kannWarten = (auftrag) => !!auftrag && Array.isArray(auftrag.schritte) && auftrag.schritte.length > 0 && auftrag.schritte.every((s) => !!s && (TUEREN.has(s.porte) || FOTO.has(s.porte)));
/** Le compte rendu tant que l'ordre attend : les mots que l'app a déjà. */
export const wartetLauf = (auftrag) => ({ ok: false, refus: null, auftragId: null, bericht: [{ porte: auftrag.schritte[0].porte, text: auftrag.schritte[0].text, stand: SCHRITT_STAND.WARTET, refus: WARTET_AUF_NETZ }], rueckgaengig: [] });
export const grundVon = (lauf) => { const g = gefallenerSchritt(lauf && lauf.bericht); return lauf && lauf.ok ? null : (g && g.refus && g.refus.text) || (lauf && lauf.refus && lauf.refus.text) || null; };

let host = null;   // { tueren, akteur, speicher } : l'app du Mitarbeiter, tant qu'elle est ouverte (JaWarten1224.jsx)
const wartende = new Set();
export const jaHostSetzen = (h) => { host = h; if (h) { wartende.forEach((f) => f()); wartende.clear(); } };
/** Les portes se chargent avec l'assistant (jaWartenTor.js) : un « Ja » dit au même instant les attend un peu, il n'est pas perdu. */
const hostKommt = (ms = 3000) => (host || !jaTorSteht() ? null : new Promise((ok) => { const f = () => { clearTimeout(uhr); ok(); }, uhr = setTimeout(() => { wartende.delete(f); ok(); }, ms); wartende.add(f); }));
const keinNetz = () => Object.assign(new Error("Failed to fetch"), { frist: true });
/** Ni refusé, ni fait pour sûr. */
const OFFEN = new Set([SCHRITT_STAND.WARTET, SCHRITT_STAND.UNKLAR]);
/** Envoyé sans réponse : ne repart que ce que le serveur reconnaît (jeton), ou une réponse qui, redite, ne change rien. */
const nochmalGleich = (s) => !!s && (s.porte === "maSchichtBestaetigen" || !!(s.args && s.args.ruf));
async function senden({ id, ruf, auftrag, frage }) {
  const h = host; if (!h) throw keinNetz();
  if (typeof navigator !== "undefined" && navigator.onLine === false) throw keinNetz();   // MA-TELEFON 25.12 : l'appareil se sait sans réseau → l'ordre entier est gardé tout de suite ; pas à pas, onze Schichten prenaient plus de 20 s, et l'app fermée avant la fin perdait le reste
  laufRuf(id, ruf); const nein = await laufNehmen(id, auftrag.titel);
  if (nein && nein.code === NEHMEN_REFUS.stumm.code) throw keinNetz();
  let lauf;
  if (nein) lauf = { ok: false, refus: nein, bericht: [], rueckgaengig: [] };
  else {
    const laeuft = (schritte) => auftragAusfuehren({ ...auftrag, schritte }, { akteur: h.akteur, tueren: h.tueren, speicher: h.speicher || null, frage, wahl: true, ausstand: () => ausstehendeSchreibungen() });
    // MA-TELEFON 25.12, vu au banc : au retour du réseau, un pas dont l'écriture attendait encore dans la file de l'appareil arrêtait l'ordre, et l'ordre quittait la liste :
    // de onze Schichten « Ja », trois arrivaient. L'écriture en file part seule → les pas suivants continuent. Le réseau retombe → le reste redevient un ordre gardé.
    for (let rest = auftrag.schritte, bericht = [], zurueck = []; ;) {
      const l = await laeuft(rest), b = l.bericht || [], i = b.findIndex((x) => OFFEN.has(x.stand)); bericht = [...bericht, ...b.slice(0, i < 0 ? b.length : i + 1)]; zurueck = [...zurueck, ...(l.rueckgaengig || [])]; lauf = { ...l, bericht, rueckgaengig: zurueck, ok: l.ok && !gefallenerSchritt(bericht) };
      if (i < 0) break; const inSchlange = "ergebnis" in b[i]; rest = rest.slice(inSchlange || (b[i].stand === SCHRITT_STAND.UNKLAR && !nochmalGleich(rest[i])) ? i + 1 : i); if (!rest.length) break; if (inSchlange) continue;
      if (String(id).split("~").length < 5) await jaWarten.sendenOderWarten({ id: `${id}~`, auftrag: { ...auftrag, schritte: rest }, frage }); else lauf = { ...lauf, bericht: [...bericht, ...b.slice(i + 1)] }; break;
    }
    if (!laufOffen(lauf)) laufMelden(id, lauf.ok, grundVon(lauf));
  }
  try { window.dispatchEvent(new CustomEvent(JA_DA, { detail: { id, titel: auftrag.titel, lauf } })); } catch { /* sans fenêtre */ }
  return { lauf };
}
export const jaWarten = warteliste({ vor: JA_WARTET, verzug: 3000, karte: true, senden });

/** Après un « Ja » que le serveur n'a pas entendu : gardé → le compte rendu « wartet auf Netz » ; sinon null (le refus d'hier). */
export async function jaBehalten({ id, auftrag, frage = null, foto = null }) {
  if (!zweiGeraeteAn() || !id || !kannWarten(auftrag)) return null;
  await hostKommt(); if (!host) return null;
  const am = new Date().toISOString(), schritte = auftrag.schritte.map((s) => (MIT_UHR.has(s.porte) ? { ...s, args: { ...s.args, am: (s.args && s.args.am) || am } } : { ...s }));
  for (const s of schritte) if (FOTO.has(s.porte)) {
    const vorab = foto || host.tueren.maFotoVorab;   // `foto` : le bouton de « Heute » l'a déjà fait choisir (knopfTun1224.js), on ne la redemande pas
    if (typeof vorab !== "function") return null; const f = await vorab({ porte: s.porte, ruf: (s.args && s.args.ruf) || laufRuf(id) }).catch(() => null);
    if (!f || !f.ok) return { ok: false, refus: (f && f.refus) || WARTET_AUF_NETZ, auftragId: null, bericht: [], rueckgaengig: [] }; s.args = { ...s.args, fotos: { ids: f.ids, namen: f.namen } };
  }
  try { const r = await jaWarten.sendenOderWarten({ id, ruf: laufRuf(id), auftrag: { id: auftrag.id || null, titel: auftrag.titel, stufe: auftrag.stufe || null, schritte }, frage }); return r && r.wartet ? wartetLauf(auftrag) : r && r.lauf ? r.lauf : null; } catch { return null; }
}
jaDa();   // l'assistant est chargé : l'écran du Mitarbeiter pose ses portes (jaWartenTor.js)
