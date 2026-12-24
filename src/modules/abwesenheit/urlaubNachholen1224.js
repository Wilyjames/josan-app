// ============================================================
//  24.12.2026 · Z5 (RECETTE) — UN URLAUB ACCORDÉ PENDANT UNE PANNE : LES JOURS SE DÉCOMPTENT SEULS AU RETOUR DU SERVEUR.
//  Clé `fix:urlaub_nachholen_1224` (AUS). Fiche : docs/schalter/fix-urlaub-nachholen-1224.md.
//
//  Le compte est relu avant d'être réécrit ; quand cette LECTURE tombe, `urlaubVerbuchen` refuse et rien n'est en file :
//  l'écran disait « Urlaubstage konnten NICHT vom Konto abgezogen werden » et quelqu'un devait y penser. Ici l'appareil le
//  note (par compte, l'identifiant de l'Antrag seulement) et refait LE MÊME décompte, par la même porte, dès que le serveur
//  répond. Une ÉCRITURE tombée, elle, attend déjà dans la file de l'app : elle n'est pas notée ici, sinon on compterait deux fois.
//  UNE SEULE FOIS : la note part avant le geste ; `gebuchteAntraege` (le registre du compte, relu au serveur) refuse le doublon.
//  Seulement si l'Antrag est encore « genehmigt » au serveur, avec ses dates d'aujourd'hui. Aucun calcul, aucun droit changé.
//  LE RETOUR (24.12, même clé) : un Urlaub annulé ou raccourci pendant une panne RENDAIT rien et le disait seulement. La note porte alors
//  `zurueck` et l'identifiant de la personne ; au retour, c'est l'état du serveur qui décide : annulé ou effacé → les jours reviennent,
//  raccourci → rendus puis recomptés, de nouveau accordé avec les mêmes dates → rien.
//  Forme reprise de lohn/freigabeWartet.js (A5).  Banc : __tests__/urlaub-nachholen-1224.test.js
// ============================================================
import { useEffect, useRef } from "react";
import { schalterAn } from "../../lib/schalterKarte.js";
import { kontoAktuell, sGet } from "../../lib/storage.js";
import { wartetInSchlange } from "../../lib/ehrlicheRueckmeldung.js";
import { h3SicherGelesen } from "../verwaltung/sichereLesung.js";

export const URLAUB_NACHHOLEN = "fix:urlaub_nachholen_1224";
export const urlaubNachholenAn = () => { try { return schalterAn(URLAUB_NACHHOLEN) === true; } catch { return false; } };
export const NACHHOLEN_TEXT = "Urlaubstage noch nicht abgezogen: Der Server antwortet nicht. Das wird von allein nachgeholt.";
export const RUECK_TEXT = "Urlaubstage noch nicht zurückgebucht: Der Server antwortet nicht. Das wird von allein nachgeholt.";
export const RUECK_GRUND = "Nachgeholt: Beim Stornieren antwortete der Server nicht";
const MERKER = "ausstand:urlaub_abzug", ANTRAEGE = "state:antraege", KONTO = "state:verwaltung", TAKT_MS = 15000;

const alle = () => { try { return JSON.parse(localStorage.getItem(MERKER) || "null") || {}; } catch { return {}; } };
const konto = () => kontoAktuell() || "-";
export const urlaubWartet = () => alle()[konto()] || {};
function schreiben(zeilen) {
  const o = { ...alle() }, id = konto(); if (Object.keys(zeilen).length) o[id] = zeilen; else delete o[id];
  try { if (Object.keys(o).length) localStorage.setItem(MERKER, JSON.stringify(o)); else localStorage.removeItem(MERKER); return true; } catch { return false; }
}
/** Note l'Antrag dont le décompte n'a pas pu se faire. Seulement une lecture tombée : un vrai refus reste un refus. Rend si c'est noté. */
export function urlaubMerken(antragId, fehler, akteur = null, zurueck = null) {
  if (!urlaubNachholenAn() || !antragId || !(fehler && fehler.verwaltungUnlesbar)) return false;
  return schreiben({ ...urlaubWartet(), [antragId]: { akteur: akteur || null, ...(zurueck ? { zurueck: String(zurueck) } : {}) } });
}

let laeuft = false;
/** Un essai. `buchen(antrag, { akteur, nachgeholt })` = la suite d'un Urlaub accordé (wirkung.js). Rend le nombre d'Anträge refaits.
 *  `zurueckbuchen({ id, maId, antrag, neu }, { akteur })` = le retour : `neu` null = annulé, sinon l'Antrag raccourci. */
export async function urlaubNachholen(buchen, zurueckbuchen = null) {
  if (laeuft || !urlaubNachholenAn() || !Object.keys(urlaubWartet()).length) return 0;
  if (wartetInSchlange(ANTRAEGE) || wartetInSchlange(KONTO)) return 0;   // la décision elle-même n'est pas encore au serveur
  laeuft = true; let n = 0;
  try {
    const liste = await sGet(ANTRAEGE, null); if (!h3SicherGelesen(ANTRAEGE) || !Array.isArray(liste)) return 0;
    const stand = await sGet(KONTO, null); if (!h3SicherGelesen(KONTO)) return 0;
    for (const [id, note] of Object.entries(urlaubWartet())) {
      const { [id]: _weg, ...rest } = urlaubWartet(); void _weg;
      const a = liste.find((x) => x && x.id === id), gilt = !!a && a.typ === "urlaub" && a.status === "genehmigt";
      if (note.zurueck && !zurueckbuchen) continue;   // un appelant qui ne sait que décompter laisse la note
      if (!schreiben(rest)) return n;   // d'abord la note : jamais deux fois
      if (note.zurueck) {
        const e = (((stand && stand.urlaubKonto) || {})[note.zurueck] || {}).gebuchteAntraege, eintrag = e && e[id];
        if (gilt && eintrag && eintrag.von === a.von && (eintrag.bis || eintrag.von) === (a.bis || a.von)) continue;   // de nouveau accordé, mêmes dates : le compte est juste
        if (!gilt || eintrag) { const r = await zurueckbuchen({ id, maId: note.zurueck, antrag: a || null, neu: gilt ? a : null }, { akteur: note.akteur || null }); if (r && r.ok) n += 1; continue; }
      }
      if (!gilt) continue;   // repris entre-temps : rien à décompter
      const r = await buchen(a, { akteur: note.akteur || null, nachgeholt: true });   // une nouvelle panne se note de nouveau elle-même (urlaubMerken)
      if (r && r.ok) n += 1;
    }
  } catch (e) { console.warn("[urlaub] Nachholen", e); } finally { laeuft = false; }
  return n;
}

/** Dans la coque du bureau : tant qu'une note attend, l'app regarde elle-même (au démarrage, au retour du réseau, toutes les 15 s). */
export function useUrlaubNachholen(data, toast) {
  const jetzt = useRef(null);
  useEffect(() => { jetzt.current = { data, toast }; });
  const bereit = !!(data && data.stammdaten && Array.isArray(data.stammdaten.mitarbeiter) && data.stammdaten.mitarbeiter.length && data.weeks);
  useEffect(() => {
    if (!bereit) return undefined;
    const lauf = () => { if (!urlaubNachholenAn() || !Object.keys(urlaubWartet()).length) return;
      const sage = (name) => (text, art) => { try { jetzt.current.toast(`${name || ""}: ${text}`, art); } catch { /* sans écran */ } };
      import("./wirkung.js").then(({ urlaubGenehmigtWirkung, urlaubZurueckNachholen }) => urlaubNachholen(
        (a, o) => urlaubGenehmigtWirkung(a, { ...o, data: jetzt.current.data, sage: sage(a.name) }),
        (z, o) => urlaubZurueckNachholen(z, { ...o, data: jetzt.current.data, sage }))).catch((e) => console.warn("[urlaub] Nachholen", e)); };
    lauf(); const uhr = setInterval(lauf, TAKT_MS); window.addEventListener("online", lauf);
    return () => { clearInterval(uhr); window.removeEventListener("online", lauf); };
  }, [bereit]);
}
