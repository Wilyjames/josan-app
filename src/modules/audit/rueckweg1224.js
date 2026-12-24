// ============================================================
//  A1 (24.12.2026, famille B des plafonds, domaine verw) — LE CHEMIN DU RETOUR : NICHTKONFORMITÄTEN ET NACHFASSEN.
//  Chaque porte défait UNE écriture d'une porte voisine (lib/audit/nichtkonformitaeten.js, nachfassenRepository.js) et rend l'état d'avant.
//  Elle ne défait que ce qui a été écrit (le moment de l'écriture est comparé), exige un motif, éteint les cloches parties et laisse
//  l'aller ET le retour au Verlauf. Un dossier fermé ne se touche pas. Mêmes files d'écriture et mêmes droits que les portes d'aller.
//  Fichier à part : les portes voisines sont citées par numéro de ligne (Gate Sweep).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { mitGrund, nein } from "../../lib/rueckweg.js";
import { logEreignis } from "../../lib/verlauf.js";
import { gleichesElement } from "../../lib/elementSid.js";
import { NK_MELDEN_AN } from "../../lib/audit/nichtkonformitaeten.js";
import { notificationsRepository } from "../notifications/repository.js";
import { nachfassId, nachfassMeldung, nachfassGlocken } from "./nachfassen.js";

const NK_KEY = "state:nichtkonformitaeten", NACHFASSEN_KEY = "state:nachfassen";   // = lib/audit/nichtkonformitaeten.js, nachfassenRepository.js
const liste = (v) => (Array.isArray(v) ? v : []);
const glockenWeg = async (ids) => { try { if (ids.length) await notificationsRepository.zurueckziehenAlle(ids); } catch (e) { console.warn("[audit-rueckweg] Glocke", e); } };
const jeProfil = (id) => NK_MELDEN_AN.map((an) => `${id}:${an}`);
/** Le dossier vivant `id`, ou le refus. Un dossier fermé ne se défait pas par ici. */
async function dossier(id) {
  const alt = liste(await sGet(NK_KEY, null)), n = alt.find((x) => x && x.id === id);
  if (!n || n.abschluss) nein();
  return { alt, n };
}
const ersetzen = (alt, n, neu) => sSet(NK_KEY, alt.map((x) => (gleichesElement(x, n) ? neu : x)));
/** Rien n'a été fait sur le dossier depuis sa saisie. */
const unberuehrt = (n) => !n.bewertung && !n.sofortmassnahme && !n.ursache && !n.wirksamkeit && !liste(n.massnahmen).length && !liste(n.erklaerungen).length && !liste(n.ergaenzungen).length;

export const nkRueckweg = seriellesRepository(NK_KEY, {
  /** L'évaluation repart : le dossier attend de nouveau la sienne, ou retrouve celle d'avant (`vorher` : { schwere, wesentlich, begruendung, am }). `am` = l'instant de la nôtre. */
  async bewertungZuruecknehmen({ id, am, vorher = null, akteur = null, grund = "" }) {
    const g = mitGrund(grund), { alt, n } = await dossier(id);
    if (!n.bewertung || !am || n.bewertung.am !== am) nein();
    await ersetzen(alt, n, { ...n, bewertung: vorher ? { schwere: vorher.schwere, wesentlich: vorher.wesentlich, begruendung: vorher.begruendung ?? null, am: vorher.am, von: akteur } : null });
    const wort = (b) => (b ? `${b.schwere} · ${b.wesentlich ? "wesentlich" : "nicht wesentlich"}` : "nicht bewertet");
    await logEreignis({ domaene: "audit", aktion: "nichtkonformitaet_bewertung_zurueckgenommen", akteur, ref: id, vorher: wort(n.bewertung), nachher: wort(vorher), grund: g, details: { titel: n.titel } });
    return { id };
  },
  /** « Korrektur erledigt » repart : la mesure est de nouveau ouverte, tant que personne n'a jugé son efficacité. */
  async korrekturMeldungZuruecknehmen({ id, massnahmeId, am, akteur = null, grund = "" }) {
    const g = mitGrund(grund), { alt, n } = await dossier(id), m = liste(n.massnahmen).find((x) => x && x.id === massnahmeId);
    if (!m || m.zurueckgezogenAm || !am || m.gemeldetAm !== am || (n.wirksamkeit && String(n.wirksamkeit.am || "") >= am)) nein();
    const offen = { ...m, gemeldetAm: null, gemeldetVon: null, gemeldetText: null }; delete offen.gemeldetStellvertretend;
    await ersetzen(alt, n, { ...n, massnahmen: n.massnahmen.map((x) => (x === m ? offen : x)) });
    await logEreignis({ domaene: "audit", aktion: "nichtkonformitaet_korrektur_wieder_offen", akteur, ref: id, vorher: "Korrektur gemeldet", nachher: "offen", grund: g, details: { titel: n.titel, massnahme: massnahmeId } });
    await glockenWeg(jeProfil(`nk-korrektur:${id}:${massnahmeId}`));
    return { id };
  },
  /** Un dossier ouvert par erreur repart, tant que personne n'y a touché et qu'aucun autre n'a été ouvert après lui (son numéro vient de son rang : le retirer du milieu donnerait deux fois le même). */
  async erfassungZuruecknehmen({ id, am, akteur = null, grund = "" }) {
    const g = mitGrund(grund), { alt, n } = await dossier(id);
    if (!am || n.erfasstAm !== am || !unberuehrt(n) || alt[alt.length - 1] !== n) nein();
    await sSet(NK_KEY, alt.filter((x) => x !== n));
    await logEreignis({ domaene: "audit", aktion: "nichtkonformitaet_erfassung_zurueckgenommen", akteur, ref: id, vorher: "erfasst", nachher: "—", grund: g, details: { titel: n.titel, herkunft: n.herkunft, ziel: n.ziel } });
    await glockenWeg([...jeProfil(`nk:${id}`), `nk-qm-neu:${id}`]);
    return { id };
  },
}, { wache: torWache("nichtkonformitaet", { je: { korrekturMeldungZuruecknehmen: "nichtkonformitaet_massnahme" } }) });

export const nachfassenRueckweg = seriellesRepository(NACHFASSEN_KEY, {
  /** La relance repart avec sa cloche ; s'il y en avait une avant, elle vaut de nouveau (`vorher` : { ts, nummer }), et sa cloche aussi. `am` = l'instant de la nôtre. */
  async nachfassenZuruecknehmen({ art, refId, am, vorher = null, akteur = null, grund = "" }) {
    const g = mitGrund(grund), id = nachfassId(art, refId), s = (await sGet(NACHFASSEN_KEY, {})) || {}, e = (s.eintraege || {})[id];
    if (!e || !am || e.ts !== am) nein();
    const eintraege = { ...s.eintraege }; if (vorher) eintraege[id] = { ...e, ts: vorher.ts, nummer: vorher.nummer, autor: akteur }; else delete eintraege[id];
    await sSet(NACHFASSEN_KEY, { ...s, eintraege });
    await logEreignis({ domaene: "nachfassen", aktion: "qm_nachfassen_zurueckgenommen", akteur, ref: id, vorher: `${e.nummer || 1}. Nachfassen`, nachher: vorher ? `${vorher.nummer || 1}. Nachfassen` : "—", grund: g });
    const glocken = (nummer, ts) => nachfassGlocken(nachfassMeldung({ art, refId, nummer, ts, autor: akteur || "" }));
    await glockenWeg(glocken(e.nummer || 1, e.ts).map((x) => x.id));
    if (vorher) try { await notificationsRepository.sendeAlle(glocken(vorher.nummer || 1, vorher.ts)); } catch (x) { console.warn("[audit-rueckweg] Glocke", x); }
    return { id };
  },
}, { wache: torWache("nachfassen") });
