// ============================================================
//  A1 (24.12.2026, famille B des plafonds, domaine verw) — LE CHEMIN DU RETOUR DE LA VERWALTUNG (state:verwaltung).
//  Chaque porte défait UNE écriture d'une porte voisine et rend l'état d'avant : seulement ce qui a été écrit (l'instant est comparé), motif
//  obligatoire, cloches éteintes, l'aller ET le retour au Verlauf. Un registre lu en échec n'est jamais réécrit (sichereLesung.js).
//  Fichier à part : repository.js est cité par numéro de ligne (Gate Sweep).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { mitGrund, nein } from "../../lib/rueckweg.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository } from "../notifications/repository.js";
import { h3AkteFuerGeste, h3RegisterGeprueft } from "./sichereLesung.js";

const VERWALTUNG_KEY = "state:verwaltung", PERSONALAKTE_KEY = "state:personalakte";   // = repository.js
const liste = (v) => (Array.isArray(v) ? v : []);
const neuLesen = () => { try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ } };
const glockenWeg = async (ids) => { try { await notificationsRepository.zurueckziehenAlle(ids); } catch (e) { console.warn("[verwaltung-rueckweg] Glocke", e); } };
const lesen = async () => { const S = await sGet(VERWALTUNG_KEY, null); h3RegisterGeprueft(); return S && typeof S === "object" ? S : {}; };
const rund = (n) => Math.round(n * 100) / 100;

export const verwaltungRueckweg = seriellesRepository(VERWALTUNG_KEY, {
  /** Le verdict du contrôle repart : la pièce attend de nouveau. `vorher` : le verdict d'avant ({ status, am }) ou null. `am` = l'instant du nôtre. */
  async dokumentPruefungZuruecknehmen({ id, am, vorher = null, akteur = null, grund = "" }) {
    const g = mitGrund(grund), S = await lesen(), d = liste(S.maDokumente).find((x) => x && x.id === id && !x.deletedAt);
    if (!d || !am || !d.pruefung || d.pruefung.am !== am) nein();
    const A = await h3AkteFuerGeste(), akte = { ...((A.dokumente || {})[id] || {}) }; delete akte.pruefungNotiz;   // la note du contrôle repart avec lui
    await sSet(PERSONALAKTE_KEY, { ...A, dokumente: { ...A.dokumente, [id]: akte } });
    await sSet(VERWALTUNG_KEY, { ...S, maDokumente: S.maDokumente.map((x) => (x === d ? { ...d, pruefung: vorher ? { ...vorher, wer: akteur } : null } : x)) });
    await logEreignis({ domaene: "verwaltung", aktion: "dokument_pruefung_zurueckgenommen", akteur, vorher: d.pruefung.status, nachher: vorher ? vorher.status : "ungeprueft", grund: g, ref: { dokumentId: id, typId: d.typId, mitarbeiterId: d.mitarbeiterId } });
    await glockenWeg(["dispo:einsatzleiter", "dispo:lohn"].map((an) => `dok-freigabe:${id}:${an}`));
    neuLesen();
    return { id };
  },
  /** La demande d'une pièce repart : sa cloche s'éteint chez la personne. */
  async anforderungZuruecknehmen({ mitarbeiterId, typId, akteur = null, grund = "" }) {
    const g = mitGrund(grund), id = `dokument-angefordert:${mitarbeiterId}:${typId}`;
    const da = liste(await notificationsRepository.meldungenVomTyp(["dokument_angefordert"])).some((m) => m && m.id === id);
    if (!da) nein();
    await notificationsRepository.zurueckziehenAlle([id]);
    await logEreignis({ domaene: "verwaltung", aktion: "dokument_anforderung_zurueckgenommen", akteur, vorher: "angefordert", nachher: "—", grund: g, ref: { mitarbeiterId, typId } });
    neuLesen();
    return { mitarbeiterId, typId };
  },
  /** Le retour au stock repart : l'article reperd ce que la remise stornée lui avait rendu, une fois. `am` = l'instant du nôtre. */
  async psaRueckbuchungZuruecknehmen({ ausgabeId, artikelId, am, akteur = null, grund = "" }) {
    const g = mitGrund(grund), S = await lesen(), a = liste(S.psaArtikel).find((x) => x && x.id === artikelId), b = a && a.ausgabeBuchungen && a.ausgabeBuchungen[ausgabeId];
    const vor = a ? Number(a.bestand) || 0 : 0, bestand = b ? rund(vor - (Number(b.zurueck) || 0)) : 0;
    if (!b || !am || b.zurueckAm !== am || bestand < 0) nein();   // le stock rendu est déjà ressorti : on n'invente pas un stock négatif
    const neu = { ...a, bestand, rev: (Number(a.rev) || 0) + 1, ausgabeBuchungen: { ...a.ausgabeBuchungen, [ausgabeId]: { ...b, zurueck: null, zurueckAm: null } } };
    await sSet(VERWALTUNG_KEY, { ...S, psaArtikel: S.psaArtikel.map((x) => (x === a ? neu : x)) });
    await logEreignis({ domaene: "verwaltung", aktion: "psa_rueckbuchung_zurueckgenommen", akteur, ref: artikelId, vorher: String(vor), nachher: String(bestand), grund: g, details: { ausgabeId } });
    neuLesen();
    return { bestand };
  },
}, { wache: torWache("verwaltung") });
