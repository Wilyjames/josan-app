// ============================================================
//  M3 · 08.12.2026 — LES LECTURES DU JUMEAU ÉTENDU (zwilling:ma_erweitert_1208).
//  Aucune requête neuve : chaque source passe par le repository ou le hook EN PLACE, sous LA MÊME clé TanStack que
//  l'écran qui la lit déjà (cache partagé) — Bestätigung (useBestaetigung), state:ln (["ln","state"]), Kraftstoff
//  (["kraftstoff","uebersicht",maId]), Fuhrpark (["fuhrpark","uebersicht"]), Material (["material","inventar"]),
//  Anträge (["sonstige_antraege","uebersicht"]), cloches (["notifications", notifKey]).
//  Aucune écriture : on n'appelle JAMAIS les hooks qui écrivent en lisant (useMaterial envoie la file d'attente) —
//  on lit le dépôt sous la même clé. Aucune lecture de paie : rien de lohn/, ni Abrechnung, ni Zeitbefund.
//  Chaque source rend une Lesung (kette.js) : { ok:true, daten } | { ok:false, grund } | undefined (pas lue).
// ============================================================
import { useEffect, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { sGet, kontoAktuell } from "../../lib/storage.js";
import { dayDate, isoDay, heuteIso, berlinTagPlus } from "../../lib/dates.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { clean } from "../../lib/format.js";
import { useBestaetigung } from "../bestaetigung/hooks.js";
import { lnRepository } from "../ln/repository.js";
import { lnEintraege } from "../ln/logic.js";
import { lnAnfrageRepository, LNANFRAGE_QK } from "../ln/anfrageRepository.js";
import { sonstigeAntraegeRepository } from "../antraege/repository.js";
import { kraftstoffRepository } from "../kraftstoff/repository.js";
import { belegFehlt } from "../kraftstoff/logic.js";
import { fuhrparkRepository } from "../fuhrpark/repository.js";
import { meineMeldungen } from "../fuhrpark/meineMeldungen.js";
import { materialRepository } from "../material/repository.js";
import { meinMaterialOhneUnterwegs } from "../material/logic.js";
import { offeneUebergaben } from "../ma-design/kopfLogik.js";
import { unterkunftRepository, unterkunftVertragRepository } from "../unterkunft/repository.js";
import { maUnterkunftAm } from "../unterkunft/logic.js";
import { notificationsRepository, notifKey } from "../notifications/repository.js";
import { DOKUMENTE_QK } from "../../lib/dokument/ablage.js";
import { istPerson } from "./kette.js";
import { maNurIdAn, nurMitId } from "../../lib/maNurId1219.js";   // I157 (19.12) : fix:ma_nur_id_1219, AUS = rien

const fehlerText = (e) => String((e && e.message) || e || "Lesefehler");
/** Lesung d'une requête TanStack : en cours → undefined (pas lue), échec → ok:false, sinon ok:true. */
export function ausQuery(q, map = (x) => x) {
  if (!q || q.fetchStatus === "idle" && q.status === "pending") return undefined;
  if (q.isError) return { ok: false, grund: fehlerText(q.error) };
  if (!q.isSuccess) return undefined;
  try {
    const d = q.data;
    if (d && typeof d === "object" && !Array.isArray(d) && d.fehler) return { ok: false, grund: String(d.fehler) };
    return { ok: true, daten: map(d) };
  } catch (e) { return { ok: false, grund: fehlerText(e) }; }
}
const nein = (grund) => ({ ok: false, grund });

/** Les deux clés que lit ablaufGesten.meine. Pour un compte MA, le serveur rend NULL (pas 42501 : vérifié en
 *  staging) — et sGet en ferait une liste vide, donc « Nichts offen ». Une clé absente côté MA = non lisible. */
export const NETZ_QUELLEN = Object.freeze(["state:koordination", "state:ketten"]);
export const NETZ_NICHT_LESBAR = "Ablauf-Aufgaben sind für Mitarbeiter-Konten nicht lesbar (state:koordination / state:ketten)";
const NICHT_DA = Symbol("nicht-da");
/** La lecture « Abläufe » : côté MA, on vérifie d'abord que les deux clés se lisent (une valeur nulle = refus
 *  silencieux du serveur) ; sinon { fehler } → « nicht lesbar », jamais une liste vide. Au bureau (Leitung),
 *  une clé absente est vraiment vide : on lit comme avant. */
export async function netzLesen({ kontoId, heute, buero = false, lesen = sGet, meine = null } = {}) {
  if (!buero) {
    for (const k of NETZ_QUELLEN) {
      let v;
      try { v = await lesen(k, NICHT_DA); } catch { v = NICHT_DA; }
      if (v === NICHT_DA || v == null) return { fehler: NETZ_NICHT_LESBAR };
    }
  }
  const m = meine || (async (a) => (await import("../tagesbericht/ablaufRepository.js")).ablaufGesten.meine(a));
  return m({ kontoId, heute });
}

/** Les fonctions qui ont un porteur (haupt ou remplaçant, sans konflikt) au moins un jour de la période lue. */
export function traegerAusPlan(p) {
  const tage = p && Array.isArray(p.tage) ? p.tage : [];
  const mit = new Set();
  for (const t of tage) if (t && clean(t.funktion_id) && clean(t.traeger) && t.art !== "ungedeckt" && t.konflikt !== true) mit.add(clean(t.funktion_id));
  const bekannt = new Set([...(p && Array.isArray(p.funktionen) ? p.funktionen : []).map((f) => clean(f && f.id)).filter(Boolean),
    ...tage.map((t) => clean(t && t.funktion_id)).filter(Boolean)]);
  return { mitTraeger: [...mit], bekannt: [...bekannt] };
}

/** La semaine qui contient `heute` (ou null). */
export function wocheVon(weeks, heute) {
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !w.monday) continue;
    const a = isoDay(dayDate(w.monday, 0)), b = isoDay(dayDate(w.monday, 6));
    if (a && b && a <= heute && heute <= b) return w;
  }
  return null;
}

const vorTagen = (heute, n) => { const d = new Date(heute + "T12:00:00"); d.setDate(d.getDate() - n); return isoDay(d); };

/** I157 (fix:ma_nur_id_1219) : « est-ce moi ? » pour la vue. MA + clé AN : le maId seul (une donnée sans maId n'est jamais à moi) ;
 *  sinon `istPerson` (kette.js) tel quel. Pur. */
export const ichVon = ({ buero = false, maId = "", name = "" } = {}) => (id, n) => (!buero && maNurIdAn() ? nurMitId(id, maId) : istPerson(id, n, { id: maId, name }));

/**
 *  Toutes les sources d'UN Mitarbeiter.
 *  @param {{ sicht: "ma"|"buero", ma: {id, name, email?}, daten: {weeks, stammdaten}, konten?: Array|null, jetzt?: Date }} p
 */
export function useZwillingQuellen({ sicht = "ma", ma, daten, konten = undefined, jetzt = null }) {
  const qc = useQueryClient();
  // 11.12.2026 · rot-i (n°39, banc interaktion.invalidation-clefs) : la racine « zwilling-ma » n'avait AUCUNE invalidation
  // ciblée — « Mein Stand » / la fiche Zwilling rouverts dans les 30 s (staleTime) montraient les Anträge, l'Ist, le Netz
  // d'avant. À la fermeture, ses lectures sont marquées périmées (sans relecture) ; la prochaine ouverture relit.
  useEffect(() => () => { qc.invalidateQueries({ queryKey: ["zwilling-ma"], refetchType: "none" }); }, [qc]);
  const maId = clean(ma && ma.id), name = clean(ma && ma.name);
  const heute = (jetzt && isoDay(jetzt)) || heuteIso();
  const buero = sicht === "buero";
  // I157 (fix:ma_nur_id_1219, AUS = istPerson tel quel) : vue MA, AN — une case / un Antrag sans maId n'est jamais à moi (plus de repli au nom).
  const ich = ichVon({ buero, maId, name });
  const nurIch = (l) => (!buero && maNurIdAn() ? l.filter((e) => e && ich(e.maId, e.name)) : l);
  const weeks = daten && Array.isArray(daten.weeks) ? daten.weeks : null;
  const woche = useMemo(() => wocheVon(weeks, heute), [weeks, heute]);

  const best = useBestaetigung(woche, name || null, { maId: maId || null });
  const lnQ = useQuery({ queryKey: ["ln", "state"], queryFn: () => lnRepository.list() });
  const altQ = useQuery({ queryKey: ["zwilling-ma", "antraege"], queryFn: () => sGet("state:antraege", []) });
  const istQ = useQuery({ queryKey: ["zwilling-ma", "ist"], queryFn: () => sGet("state:ist", {}) });
  const sonstQ = useQuery({ queryKey: ["sonstige_antraege", "uebersicht"], queryFn: () => sonstigeAntraegeRepository.uebersicht() });
  const lnaQ = useQuery({ queryKey: [...LNANFRAGE_QK, "ma", maId || name], queryFn: () => lnAnfrageRepository.fuerMitarbeiter(maId, name), enabled: !!(maId || name) });
  const kfQ = useQuery({ queryKey: ["kraftstoff", "uebersicht", maId || "?"], queryFn: () => kraftstoffRepository.uebersicht(maId), enabled: !!maId });
  const fzQ = useQuery({ queryKey: ["fuhrpark", "uebersicht"], queryFn: () => fuhrparkRepository.uebersicht() });
  const matQ = useQuery({ queryKey: ["material", "inventar"], queryFn: () => materialRepository.uebersicht() });
  const ukQ = useQuery({ queryKey: ["unterkunft", "liste"], queryFn: () => unterkunftRepository.liste() });
  const ukvQ = useQuery({ queryKey: ["unterkunft", "vertraege"], queryFn: () => unterkunftVertragRepository.liste(), enabled: buero });
  const wer = { art: "ma", id: maId };
  const glQ = useQuery({ queryKey: ["notifications", notifKey(wer)], queryFn: () => notificationsRepository.list(wer), enabled: !buero && !!maId });
  // Le compte dont on lit les étapes d'Ablauf : le sien (MA) ; au bureau, le compte relié à la fiche.
  const kontoMa = buero
    ? ((Array.isArray(konten) ? konten : []).find((k) => k && clean(k.mitarbeiter_id) === maId) || null)
    : null;
  const netzKonto = buero ? (kontoMa && kontoMa.id) || "" : (() => { try { return kontoAktuell() || ""; } catch { return ""; } })();
  const netzQ = useQuery({ queryKey: ["zwilling-ma", "netz", netzKonto, buero ? "buero" : "ma"], queryFn: () => netzLesen({ kontoId: netzKonto, heute, buero }), enabled: !!netzKonto });
  // sakra-mappe vit dans SON chunk (App.jsx le charge à la demande) : on le prend là, sans chunk neuf.
  const mappeQ = useQuery({ queryKey: ["zwilling-ma", "sakra-mappe-modul"], queryFn: () => import("../../lib/sakra-mappe.js"), enabled: !buero, staleTime: Infinity });
  const abQ = useQuery({ queryKey: ["zwilling-ma", "ablaeufe"], queryFn: async () => {
    const { ablaufRepository } = await import("../tagesbericht/ablaufRepository.js");
    return ablaufRepository.lesen();
  }, enabled: buero });
  // Le porteur des fonctions (Vertretungsplan de la Leitung, porte existante) : une étape d'Ablauf adressée à une
  // FONCTION (funktion_id) arrive à son porteur — ce n'est pas une rupture. Sept jours à partir d'aujourd'hui.
  const trQ = useQuery({ queryKey: ["zwilling-ma", "traeger", heute], queryFn: async () => {
    const { vertretungRepository } = await import("../tagesbericht/repository.js");
    return vertretungRepository.planLesen({ von: heute, bis: berlinTagPlus(heute, 6) });
  }, enabled: buero });
  const monateQ = useQuery({ queryKey: ["zwilling-ma", "monate", heute.slice(0, 7)], queryFn: async () => {
    const { abschlussRepository } = await import("../abschluss/repository.js");
    const geschlossen = [];
    const d = new Date(heute + "T12:00:00");
    for (let i = 0; i < 3; i++) {   // le mois courant et les deux d'avant : là où une demande ouverte peut encore traîner
      const m = isoDay(new Date(d.getFullYear(), d.getMonth() - i, 15)).slice(0, 7);
      if (await abschlussRepository.istGeschlossen(m)) geschlossen.push(m);
    }
    return { geschlossen };
  }, enabled: buero });

  return useMemo(() => {
    const q = {};
    const jetztD = jetzt || new Date();
    const meinAntrag = (a) => a && ich(a.maId || a.mitarbeiterId, a.name);
    // ---- Schichten
    if (!weeks) q.schichten = nein("Plan nicht geladen");
    else if (!woche) q.schichten = { ok: true, daten: { faellige: [], geaenderte: [], abgelehnte: [], bestaetigt: 0 } };
    else if (best.laedt) q.schichten = undefined;
    else {
      const zuE = (e) => ({ id: e.id, datum: isoDay(dayDate(woche.monday, e.tag)), baustelle: e.baustelle });
      const eigene = weekEinsaetze(woche).filter((e) => ich(e.maId, e.name));
      q.schichten = { ok: true, daten: {
        // I157 (retour I156) : AN, vue MA — les listes de useBestaetigung (au nom) passent aussi par `ich` ; AUS : telles quelles.
        faellige: nurIch(best.faellige || []).map(zuE), geaenderte: nurIch(best.geaenderte || []).map(zuE), abgelehnte: nurIch(best.abgelehnte || []).map(zuE),
        bestaetigt: eigene.filter((e) => (best.statusVon(e) || {}).st === "bestaetigt").length } };
    }
    // ---- Anträge (anciens : Urlaub, Krank, Gespräch, Nachmeldung… ; sonstige : Tausch, Vorschuss)
    const alt = ausQuery(altQ, (l) => (Array.isArray(l) ? l : []).filter(meinAntrag));
    const sonst = ausQuery(sonstQ, (d) => (d && Array.isArray(d.antraege) ? d.antraege : []));
    q.antraege = alt && alt.ok && sonst && sonst.ok ? { ok: true, daten: { alt: alt.daten, sonstige: sonst.daten } }
      : alt && !alt.ok ? alt : sonst && !sonst.ok ? sonst : undefined;
    // ---- Zeiten : Ist des 14 derniers jours (Schichten passées sans saisie) + Nachmeldung / Reklamation
    const ist = ausQuery(istQ);
    if (!weeks) q.zeiten = nein("Plan nicht geladen");
    else if (ist && ist.ok && alt && alt.ok) {
      const ab = vorTagen(heute, 14);
      const ohneIst = [];
      for (const w of weeks) for (const e of weekEinsaetze(w)) {
        if (!ich(e.maId, e.name) || !(e.wirk ? e.wirk.zaehlt : true)) continue;
        const datum = isoDay(dayDate(w.monday, e.tag));
        if (!datum || datum < ab || datum >= heute) continue;
        if (!ist.daten || !ist.daten[e.id]) ohneIst.push({ id: e.id, datum, baustelle: e.baustelle });
      }
      q.zeiten = { ok: true, daten: { ohneIst, meldungen: alt.daten.filter((a) => a.typ === "nachmeldung" || a.typ === "reklamation") } };
    } else q.zeiten = (ist && !ist.ok) ? ist : (alt && !alt.ok) ? alt : undefined;
    // ---- LN
    const lnS = ausQuery(lnQ);
    const lna = ausQuery(lnaQ);
    if (!weeks) q.ln = nein("Plan nicht geladen");
    else if (lnS && lnS.ok && alt && alt.ok) {
      let eintraege;
      try { eintraege = lnEintraege(daten, name, lnS.daten || {}, { heute: jetztD, antraege: alt.daten, maId }); }
      catch (e) { eintraege = null; q.ln = nein(fehlerText(e)); }
      if (eintraege) q.ln = { ok: true, daten: { eintraege: eintraege.map((e) => ({ key: e.key, status: e.status, datum: e.dd ? isoDay(e.dd) : "", baustelle: e.baustelle,
        motiv: e.motiv, rec: e.rec ? { st: e.rec.st, fileId: e.rec.fileId || null, ts: e.rec.ts || null } : null, dateien: e.dateien })),
        anfragen: lna && lna.ok ? lna.daten : [] } };
    } else q.ln = (lnS && !lnS.ok) ? lnS : undefined;
    // ---- Kraftstoff (ses demandes ; ses retenues)
    q.kraftstoff = maId ? ausQuery(kfQ, (d) => ({
      anfragen: (d && Array.isArray(d.anfragen) ? d.anfragen : []).map((a) => ({ id: a.id, status: a.status, nummer: a.nummer, createdAt: a.createdAt,
        schichtInfo: a.schichtInfo ? { datum: a.schichtInfo.datum } : null, rueckzahlungStatus: a.rueckzahlungStatus || null,
        ablehnungsgrund: a.ablehnungsgrund || null, belegFehlt: belegFehlt(a, jetztD) })),
      lohnabzuege: (d && Array.isArray(d.lohnabzuege) ? d.lohnabzuege : []).filter((l) => l && (!l.maId || l.maId === maId)),
    })) : nein("Keine Mitarbeiter-ID");
    // ---- Fuhrpark
    q.fuhrpark = ausQuery(fzQ, (u) => {
      const m = meineMeldungen(u || {}, { maId: maId || null, maName: name });
      const fz = (u && Array.isArray(u.fahrzeuge) ? u.fahrzeuge : []).find((f) => f && maId && f.mitarbeiterId === maId) || null;
      const out = { fahrzeug: fz ? { kennzeichen: fz.kennzeichen || fz.name || "" } : null, pannen: m.pannen, anfragen: m.anfragen };
      // Les Bußgelder et leurs retenues : la part « ma » de state:fuhrpark ne les rend pas (LESEBEDARF) — au bureau seulement.
      if (buero) out.bussgelder = (u && Array.isArray(u.ereignisse) ? u.ereignisse : [])
        .filter((e) => e && (e.typ === "bussgeld" || e.typ === "unfall") && maId && e.fahrerMaId === maId)
        .map((e) => ({ id: e.id, typ: e.typ, datum: e.datum, createdAt: e.createdAt, kosten: e.kosten, abzug: e.abzug ? { status: e.abzug.status, betrag: e.abzug.betrag } : null }));
      return out;
    });
    // ---- Material
    q.material = ausQuery(matQ, (d) => {
      const inv = (d && d.inventar) || [], bw = (d && d.bewegungen) || [];
      return { halte: meinMaterialOhneUnterwegs(inv, bw, name, maId), uebergaben: offeneUebergaben(bw, maId, name),
        verluste: bw.filter((b) => b && (b.typ === "verlust" || b.typ === "schaden") && (ich(b.empfaengerId, b.empfaenger) || ich(b.werId, b.wer)))
          .map((b) => ({ id: b.id, typ: b.typ, artikel: b.artikelName || b.artikel || "", datum: b.datum || b.ts, abzug: b.abzug ? { status: b.abzug.status, betrag: b.abzug.betrag } : null })) };
    });
    // ---- Unterkunft (la Belegung du jour, comme l'Einsatztabelle la pose ; la Kaution du contrat, au bureau)
    q.unterkunft = ausQuery(ukQ, (l) => {
      const t = maUnterkunftAm(Array.isArray(l) ? l : [], maId || name, heute);
      const out = { zuweisung: t ? { name: t.unterkunft.name || t.unterkunft.bezeichnung || "", von: t.belegung.von, bis: t.belegung.bis || "" } : null };
      if (buero && t) {
        const v = ukvQ.isSuccess && Array.isArray(ukvQ.data) ? ukvQ.data.find((x) => x && x.unterkunftId === t.unterkunft.id && !x.beendet) : undefined;
        if (v !== undefined || ukvQ.isSuccess) {
          const b = v && Array.isArray(v.kautionBuchungen) ? v.kautionBuchungen[v.kautionBuchungen.length - 1] : null;
          out.kaution = v ? { haus: out.zuweisung.name, status: b ? b.art : null } : undefined;
        }
      }
      return out;
    });
    // ---- Netz
    q.netz = !netzKonto ? nein(buero ? "Kein Konto mit dieser Personalakte verknüpft" : "Kein Konto")
      : ausQuery(netzQ, (r) => ({ schritte: (r && Array.isArray(r.schritte) ? r.schritte : []) }));
    // ---- Cloches : celles du compte connecté seulement — celles d'un autre ne se lisent pas (LESEBEDARF).
    q.glocken = buero ? nein("Benachrichtigungen eines anderen Kontos sind nicht lesbar") : ausQuery(glQ, (l) => (Array.isArray(l) ? l : []));
    // ---- Documents à signer : la liste que l'app MA a DÉJÀ lue (cache de « Zur Unterschrift »), jamais une lecture de plus.
    if (buero) q.dokumente = nein("Die Dokumente eines Mitarbeiters liest nur seine App");
    else {
      const treffer = qc.getQueriesData({ queryKey: [...DOKUMENTE_QK, "ma"] }).map(([, v]) => v).find((v) => v && Array.isArray(v.liste));
      const M = mappeQ.data;
      if (!treffer || !weeks) q.dokumente = nein("Dokumente noch nicht geladen — „Heute“ öffnen");
      else if (!M) q.dokumente = mappeQ.isError ? nein(fehlerText(mappeQ.error)) : undefined;
      else {
        const { dokumenteZurUnterschrift, ZU_ART } = M;
        const zu = dokumenteZurUnterschrift(daten, treffer.liste, { name, maId });
        q.dokumente = zu && zu.gemessen ? { ok: true, daten: {
          zuUnterschreiben: zu.liste.filter((d) => d.art === ZU_ART.UNTERSCHREIBEN || (Array.isArray(d.fuerMich) && d.fuerMich.length && !d.fertig)),
          wartet: zu.liste.filter((d) => d.art === ZU_ART.WARTET || (Array.isArray(d.wartet) && d.wartet.length)) } } : nein("Dokumente nicht gemessen");
      }
    }
    // ---- Bureau : comptes, fiches, modèles d'Ablauf, mois clos
    if (buero) {
      q.konten = Array.isArray(konten) ? { ok: true, daten: konten } : konten && konten.fehler ? nein(konten.fehler) : nein("Kontenliste nicht geladen");
      q.stammdaten = daten && daten.stammdaten && Array.isArray(daten.stammdaten.mitarbeiter) ? { ok: true, daten: daten.stammdaten.mitarbeiter } : nein("Stammdaten nicht geladen");
      q.ablaeufe = ausQuery(abQ, (l) => (Array.isArray(l) ? l : (l && Array.isArray(l.ablaeufe) ? l.ablaeufe : [])));
      q.monate = ausQuery(monateQ);
      q.traeger = ausQuery(trQ, traegerAusPlan);
    }
    return q;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weeks, woche, best, lnQ.status, lnQ.data, altQ.status, altQ.data, istQ.status, istQ.data, sonstQ.status, sonstQ.data, lnaQ.status, lnaQ.data,
    kfQ.status, kfQ.data, fzQ.status, fzQ.data, matQ.status, matQ.data, ukQ.status, ukQ.data, ukvQ.status, ukvQ.data, glQ.status, glQ.data,
    netzQ.status, netzQ.data, mappeQ.data, mappeQ.isError, abQ.status, abQ.data, trQ.status, trQ.data, monateQ.status, monateQ.data, konten, maId, name, heute, buero, netzKonto]);
}

/** Le nom de la fiche par l'id (jamais par le nom : homonymes). */
export function maAusStamm(stammdaten, maId) {
  const l = stammdaten && Array.isArray(stammdaten.mitarbeiter) ? stammdaten.mitarbeiter : [];
  return l.find((m) => m && clean(m.id) === clean(maId)) || null;
}
