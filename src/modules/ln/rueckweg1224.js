// ============================================================
//  A1 (24.12.2026, famille B des plafonds, domaine ln) — LE CHEMIN DU RETOUR DES GESTES DU LEISTUNGSNACHWEIS.
//  Chaque porte ici défait UNE écriture d'une porte voisine et rend l'état d'avant. Trois règles :
//   · elle ne défait que CE QUI A ÉTÉ ÉCRIT : si quelqu'un a répondu, décidé ou réécrit entre-temps, elle le dit et n'écrit rien ;
//   · le motif est obligatoire et le Verlauf garde l'aller ET le retour ;
//   · le résultat d'un ordre ne porte pas de nom : où l'auteur d'avant n'est plus au magasin, l'auteur est la personne qui remet.
//  Mêmes files d'écriture (une par clé) et mêmes droits que les portes d'aller. La facture passe par `rechnungRepository.zuruecksetzen`, qui existait.
//  Fichier à part : les portes voisines sont citées par numéro de ligne (Gate Sweep).
// ============================================================
import { sGet, sSet, seriellesRepository, dualSchreiben } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean } from "../../lib/format.js";
import { INZWISCHEN, mitGrund, nein } from "../../lib/rueckweg.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { notificationsRepository } from "../notifications/repository.js";
import { KLAERUNG_KEY, KLAERUNG_QK, refKey } from "./klaerung.js";
import { LNANFRAGE_KEY, LNANFRAGE_QK } from "./anfrageRepository.js";
import { LN_POSTFACH_KEY } from "./postfachRepository.js";
import { LN_DOSSIER_KEY } from "./dossierRepository.js";
import { ERLOES_SCHICHT_KEY, ERLOES_SCHICHT_QK, schichtNummern } from "./erloesSchicht.js";
import { LN_KEY, spiegleLnRec } from "./repository.js";
import { abgelehnteTage } from "./abgelehnteTage.js";
import { lnGlockenNachAkzeptanz } from "./glockenNachEntscheidung.js";
import { lnAbgelehntEintragSchliessen } from "./abgelehntSchliesst.js";
import { ttFor } from "../../i18n.js";

export { INZWISCHEN };
const neuLesen = (k) => { try { queryClient.invalidateQueries({ queryKey: k }); } catch { /* hors React */ } };
const glockenWeg = async (ids) => { try { if (ids.length) await notificationsRepository.zurueckziehenAlle(ids); } catch (e) { console.warn("[ln-rueckweg] Glocke", e); } };
const liste = async (key) => { const l = await sGet(key, []); return Array.isArray(l) ? l : []; };

// ---------- Klärung ----------
export const klaerungRueckweg = seriellesRepository(KLAERUNG_KEY, {
  /** La question repart tant que personne n'y a répondu : le fil disparaît, comme avant de la poser. */
  async frageZuruecknehmen({ id, akteur = null, grund = "" }) {
    const g = mitGrund(grund), alt = await liste(KLAERUNG_KEY), k = alt.find((x) => x && x.id === id);
    if (!k || k.status !== "offen" || clean(k.antwort)) nein();
    await sSet(KLAERUNG_KEY, alt.filter((x) => x !== k));
    await logEreignis({ domaene: "ln", aktion: "klaerung_zurueckgenommen", akteur, ref: refKey(k.ref), vorher: "offen", nachher: "—", grund: g, details: { baustelle: k.baustelle, frage: k.frage } });
    await glockenWeg(["ln-klaerung-frage:" + id]); neuLesen(KLAERUNG_QK);
    return { id };
  },
  /** La décision repart : le fil retrouve l'état d'avant (beantwortet s'il a une réponse, sinon offen). `am` = l'instant de NOTRE décision. */
  async abschlussZuruecknehmen({ id, am, akteur = null, grund = "" }) {
    const g = mitGrund(grund), alt = await liste(KLAERUNG_KEY), k = alt.find((x) => x && x.id === id);
    if (!k || k.status !== "abgeschlossen" || !am || k.abschlussTs !== am) nein();
    const status = clean(k.antwort) ? "beantwortet" : "offen";
    await sSet(KLAERUNG_KEY, alt.map((x) => (x === k ? { ...k, status, entscheidung: null, entschiedenVon: null, abschlussTs: null } : x)));
    await logEreignis({ domaene: "ln", aktion: "klaerung_wieder_offen", akteur, ref: refKey(k.ref), vorher: "abgeschlossen", nachher: status, grund: g, details: { entscheidung: k.entscheidung } });
    await glockenWeg(["ln-klaerung-zu:" + id]); neuLesen(KLAERUNG_QK);
    return { id, status };
  },
}, { wache: torWache("ln") });

// ---------- Postfach der Woche ----------
const postfach = async () => { const p = await sGet(LN_POSTFACH_KEY, { kwAbschluesse: [] }); return p && typeof p === "object" && !Array.isArray(p) ? p : { kwAbschluesse: Array.isArray(p) ? p : [] }; };
export const postfachRueckweg = seriellesRepository(LN_POSTFACH_KEY, {
  /** La priorité d'avant (`vorher` : { stufe, grund, am } ou null = « aus den Fakten »). `am` = l'instant de la nôtre. */
  async prioritaetZuruecksetzen({ aufgabeId, am, vorher = null, von = null, grund = "" }) {
    const g = mitGrund(grund), p = await postfach(), karte = p.prioritaeten || {}, jetzt = karte[aufgabeId];
    if (!jetzt || !am || jetzt.am !== am) nein();
    const neu = { ...karte }; if (vorher) neu[aufgabeId] = { aufgabeId, stufe: vorher.stufe, grund: vorher.grund, von, am: vorher.am }; else delete neu[aufgabeId];
    await sSet(LN_POSTFACH_KEY, { ...p, prioritaeten: neu });
    await logEreignis({ domaene: "ln", aktion: "ln_prioritaet_zurueckgesetzt", akteur: von, ref: aufgabeId, vorher: jetzt.stufe, nachher: vorher ? vorher.stufe : "aus den Fakten", grund: g });
    neuLesen(["ln"]);
    return { aufgabeId };
  },
  /** La réouverture d'une semaine repart : sa clôture d'hier vaut de nouveau, avec sa date et ses exceptions. */
  async kwOeffnungZuruecknehmen({ kw, am, von = null, grund = "" }) {
    const g = mitGrund(grund), p = await postfach(), l = Array.isArray(p.kwAbschluesse) ? p.kwAbschluesse : [];
    const a = l.find((x) => x && x.kw === kw && am && x.wiedereroeffnetAm === am);
    if (!a || l.some((x) => x && x.kw === kw && !x.wiedereroeffnetAm)) nein();
    await sSet(LN_POSTFACH_KEY, { ...p, kwAbschluesse: l.map((x) => (x === a ? { ...a, wiedereroeffnetAm: null, wiedereroeffnetVon: null, wiedereroeffnetGrund: null } : x)) });
    await logEreignis({ domaene: "ln", aktion: "ln_kw_oeffnung_zurueckgenommen", akteur: von, ref: a.id, vorher: "offen", nachher: "geschlossen", grund: g, details: { kw } });
    neuLesen(["ln"]);
    return { kw };
  },
}, { wache: torWache("dateien") });

// ---------- LN anfordern ----------
export const anfrageRueckweg = seriellesRepository(LNANFRAGE_KEY, {
  /** Une demande neuve repart, avec ses cloches ; une relance redevient la demande d'avant. `vorher` : les champs que la relance a touchés ({ mahnungen, letzteMahnung, ganzesTeam, letzterRuf, empfaenger: ids }) ou null (elle était neuve). */
  async anforderungZuruecknehmen({ id, mahnungen = 0, vorher = null, akteur = null, grund = "" }) {
    const g = mitGrund(grund), alt = await liste(LNANFRAGE_KEY), a = alt.find((x) => x && x.id === id);
    if (!a || a.status !== "offen" || Number(a.mahnungen || 0) !== Number(mahnungen)) nein();
    let zurueck = null;
    if (vorher) {   // champ par champ : absent hier = absent de nouveau
      zurueck = { ...a, empfaenger: (vorher.empfaenger || []).map((x) => (a.empfaenger || []).find((e) => e && e.id === x) || { id: x }) };
      for (const f of ["mahnungen", "letzteMahnung", "ganzesTeam", "letzterRuf"]) if (vorher[f] === undefined) delete zurueck[f]; else zurueck[f] = vorher[f];
    }
    await sSet(LNANFRAGE_KEY, zurueck ? alt.map((x) => (x === a ? zurueck : x)) : alt.filter((x) => x !== a));
    await logEreignis({ domaene: "ln", aktion: "ln_anfrage_zurueckgenommen", akteur, ref: id, vorher: vorher ? `Mahnung ${a.mahnungen}` : "offen", nachher: vorher ? `Mahnung ${vorher.mahnungen || 0}` : "—", grund: g, details: { key: a.key, baustelle: a.titel } });
    if (!vorher) await glockenWeg((a.empfaenger || []).filter((e) => e && e.id).map((e) => `ln-anfrage:${id}:${e.id}`));
    neuLesen(LNANFRAGE_QK);
    return { id };
  },
  /** « Erledigt » repart : la demande est de nouveau offen chez ses destinataires, avec sa cloche. */
  async erledigungZuruecknehmen({ id, am, akteur = null, grund = "" }) {
    const g = mitGrund(grund), alt = await liste(LNANFRAGE_KEY), a = alt.find((x) => x && x.id === id);
    if (!a || a.status !== "erledigt" || !am || a.erledigtAm !== am || alt.some((x) => x && x !== a && x.key === a.key && x.status === "offen")) nein();
    const offen = { ...a, status: "offen" }; delete offen.erledigtAm; delete offen.erledigtGrund;
    await sSet(LNANFRAGE_KEY, alt.map((x) => (x === a ? offen : x)));
    await logEreignis({ domaene: "ln", aktion: "ln_anfrage_wieder_offen", akteur, ref: id, vorher: "erledigt", nachher: "offen", grund: g, details: { key: a.key, baustelle: a.titel } });
    for (const e of a.empfaenger || []) if (e && e.id) await notificationsRepository.sende({ an: "ma:" + e.id, typ: "ln_angefordert", prioritaet: "wichtig", id: `ln-anfrage:${id}:${e.id}`,
      titel: "Leistungsnachweis angefordert", text: `${a.titel || ""} — bitte den Leistungsnachweis hochladen.`, ziel: { tab: "antr", bereich: "ln" } }).catch((x) => console.warn("[ln-rueckweg] Glocke", x));
    neuLesen(LNANFRAGE_QK);
    return { id };
  },
}, { wache: torWache("ln_anforderung") });

// ---------- Dossier-Phase und Box : le même magasin (state:ln), une seule file ----------
export const dossierRueckweg = seriellesRepository(LN_DOSSIER_KEY, {
  /** La phase retirée revient, avec sa date, son motif et sa Frist. */
  async phaseWiederherstellen({ key, vorher, akteur = null, rolle = null, grund = "" }) {
    const g = mitGrund(grund), alles = (await sGet(LN_DOSSIER_KEY, {})) || {}, rec = alles[key];
    if (!rec || clean(rec.phase) || !vorher || !clean(vorher.phase)) nein();
    const neu = { ...rec, phase: vorher.phase, phaseVon: akteur, phaseTs: vorher.phaseTs || null, phaseGrund: vorher.phaseGrund || null, ...(vorher.korrekturFrist ? { korrekturFrist: vorher.korrekturFrist } : {}) };
    await sSet(LN_DOSSIER_KEY, { ...alles, [key]: neu });
    if (dualSchreiben()) await spiegleLnRec(key, neu);
    await logEreignis({ domaene: "ln", aktion: "ln_phase_wiederhergestellt", akteur, rolle, vorher: "—", nachher: vorher.phase, grund: g, ref: { key } });
    neuLesen(["ln"]);
    return { key };
  },
  /** Le refus repart : le Nachweis attend de nouveau la Prüfung, avec ce qu'il portait avant. `am` = l'instant de NOTRE refus ; un nouveau dépôt ou un autre jugement entre-temps l'arrête. Les cloches du refus tombent, et celui qui l'avait reçu l'apprend (JUMEAU-3, 25.12.2026). */
  async ablehnungZuruecknehmen({ key, am, vorher = null, akteur = null, grund = "", baustelle = "", maId = null, sprache = "de" }) {
    const g = mitGrund(grund), alles = (await sGet(LN_KEY, {})) || {}, rec = alles[key];
    if (!rec || rec.st !== "abgelehnt" || !am || rec.pruefTs !== am || !vorher || !clean(vorher.st) || vorher.st === "abgelehnt") nein();
    const neu = { ...rec }; for (const f of ["st", "motiv", "grundId", "note", "anzahlAblehnungen", "pruefTs", "verdachtFalschZugeordnet"]) if (vorher[f] === undefined) delete neu[f]; else neu[f] = vorher[f];
    if (vorher.pruefTs) neu.pruefer = akteur; else delete neu.pruefer;
    await sSet(LN_KEY, { ...alles, [key]: neu });
    if (dualSchreiben()) await spiegleLnRec(key, neu);
    await logEreignis({ domaene: "ln", aktion: "ln_ablehnung_zurueckgenommen", akteur, ref: key, vorher: "abgelehnt", nachher: vorher.st === "geprueft" ? "akzeptiert" : "eingereicht", grund: g, details: { baustelle } });
    await glockenWeg(lnGlockenNachAkzeptanz(key).filter((id) => !id.startsWith("ln-eingereicht:"))); lnAbgelehntEintragSchliessen(key, akteur);
    if (maId) await notificationsRepository.sende({ an: "ma:" + maId, typ: "ln_akzeptanz_zurueck", prioritaet: "wichtig", id: `ln-ablehnung-zurueck:${key}:${am}`, titel: ttFor(sprache || "de", "Entscheidung zurückgenommen"), text: baustelle || "", ziel: { tab: "antr", bereich: "ln" } }).catch((x) => console.warn("[ln-rueckweg] Glocke", x));
    neuLesen(["ln"]);
    return { key };
  },
  /** La période défaite revient : les mêmes jours, sauf si l'un d'eux a été refusé depuis. L'état d'avant est dans le rec (`zuordnungZurueck`). */
  async boxZuordnungWiederherstellen({ key, am, akteur = null, grund = "" }) {
    const g = mitGrund(grund), alles = (await sGet(LN_KEY, {})) || {}, rec = alles[key], z = rec && rec.zuordnungZurueck;
    if (!z || rec.bestaetigt || !am || z.ts !== am) nein();
    const [tag, bi] = String(key).split("|");
    if (abgelehnteTage(alles, { tag, bi: Number(bi), tage: z.warTage }).some((d) => !(rec.abgelehnteTage || []).includes(d))) nein();
    const neu = { ...rec, bestaetigt: true, tage: z.warTage }; delete neu.zuordnungZurueck;
    await sSet(LN_KEY, { ...alles, [key]: neu });
    if (dualSchreiben()) await spiegleLnRec(key, neu);
    await logEreignis({ domaene: "ln", aktion: "ln_zeitraum_wiederhergestellt", akteur, ref: key, vorher: "offen", nachher: "bestaetigt", grund: g, details: { von: z.warVon || null, bis: z.warBis || null, anzahl: z.warTage.length } });
    neuLesen(["ln"]);
    return { key };
  },
}, { wache: torWache("ln") });

// ---------- Erlös ----------
export const erloesRueckweg = seriellesRepository(ERLOES_SCHICHT_KEY, {
  /** Les numéros retirés reviennent sur leurs Schichten. `vorher` : { Schicht: { nr, nrs?, ts } } ; `danach` : ce que NOUS avions laissé ({ Schicht: "nr,nr" }). */
  async erloesWiederherstellen({ vorher = {}, danach = {}, akteur = null, grund = "" }) {
    const g = mitGrund(grund), alt = (await sGet(ERLOES_SCHICHT_KEY, {})) || {}, ks = Object.keys(vorher);
    if (!ks.length || ks.some((k) => nummern(alt[k]) !== clean(danach[k]))) nein();
    const neu = { ...alt }; for (const k of ks) neu[k] = { ...vorher[k], von: (alt[k] && alt[k].von) || akteur || "" };
    await sSet(ERLOES_SCHICHT_KEY, neu);
    await logEreignis({ domaene: "ln", aktion: "erloes_schicht_wiederhergestellt", akteur, ref: ks.join(","), grund: g, details: { schichten: ks.map((k) => ({ schicht: k, nr: nummern(vorher[k]) })) } });
    neuLesen(ERLOES_SCHICHT_QK);
    return { n: ks.length };
  },
}, { wache: torWache("erloes_zuordnung") });
/** Les numéros d'une Schicht, en un texte (« R-1,R-2 »). */
export const nummern = (r) => schichtNummern(r).join(",");
