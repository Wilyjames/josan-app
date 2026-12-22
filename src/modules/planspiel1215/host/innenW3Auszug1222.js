// ============================================================
//  C2-PS-INNEN-W3 · 22.12.2026 — LES EXTRAITS (listes blanches) que lisent les intérieurs Anträge, Finanzen, Kommunikation, Verwaltung,
//  QM, Signale, Statistik, Projektleitung, Geschäftsführung et Administration du modèle 1222 (clé planspiel:innen_modell_1222).
//  PUR : reçoit la valeur brute d'une lecture existante, rend la forme que le modèle attend, ou null (« nicht gelesen »).
//  JAMAIS repris : montant ou note d'une demande, motif d'une absence, texte d'une Nachricht, adresse e-mail d'un compte, personne d'un
//  accident ou visée par une Abweichung, un coût de la paie (ni son nom).
// ============================================================
import { PAIE_ANTRAG } from "./innenAntraegeLesen1220.js";

export const txt = (v) => (v == null ? "" : String(v).trim());
export const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const liste = (v) => (Array.isArray(v) ? v.filter(istObj) : []);
const tag = (v) => (/^\d{4}-\d{2}-\d{2}/.test(txt(v)) ? txt(v) : null);
const zahl = (v) => (v == null || txt(v) === "" || !Number.isFinite(Number(v)) ? null : Number(v));
const uhr = (v) => { const m = /^(\d{1,2}):(\d{2})/.exec(txt(v)); return m ? `${m[1].padStart(2, "0")}:${m[2]}` : null; };
const PAIE_KOSTEN = /lohn|gehalt|verdienst|vorschuss|sozialvers|\bazk\b|mindest/i;

/** Les Einsätze d'une semaine (weekEinsaetzeOhnePaie) → Schichten avec début ET fin. `baustelleId(name)` = l'id de la ville. */
export function schichtenAuszug(weeks, { einsaetze, tagVon, baustelleId, idVonName = () => null }) {
  if (!Array.isArray(weeks)) return null;
  const aus = [];
  for (const w of weeks) {
    if (!istObj(w) || !Array.isArray(w.blocks)) continue;
    for (const e of einsaetze(w) || []) {
      if (!e || !(e.unbestaetigt || (e.wirk && e.wirk.zaehlt))) continue;   // storniert, Ausfall : pas une Schicht à faire
      const datum = tagVon(w.monday, e.tag), name = txt(e.baustelle);
      if (!datum || !name || name === "—") continue;
      aus.push({ baustelle: baustelleId(name) || null, baustelleName: name, datum, von: uhr(e.von), bis: uhr(e.bis), kasten: e.block, ma: txt(e.maId) || idVonName(e.name) || null, abwesend: null });
    }
  }
  return aus;
}

/** Les Einweisungen dues : la même règle que l'écran (Pflicht posée sur un jour planifié), une par jour et par Kasten. */
export function einweisungenAuszug(weeks, schichten, { normalisieren, geplant, tagVon }) {
  if (!Array.isArray(weeks)) return null;
  const aus = [];
  for (const w of weeks) (istObj(w) && Array.isArray(w.blocks) ? w.blocks : []).forEach((b, bi) => {
    (istObj(b) && Array.isArray(b.days) ? b.days : []).forEach((D, d) => {
      const e = istObj(D) && istObj(D.z) && geplant(D) ? normalisieren(D.z.einweisung) : null;
      if (!e || e.pflicht !== true) return;
      const datum = tagVon(w.monday, d), titel = txt((Array.isArray(b.titles) && (b.titles[d] || b.titles.find(Boolean))) || "");
      if (!datum) return;
      const leute = (schichten || []).filter((s) => s.datum === datum && s.kasten === bi && s.baustelleName === titel), erste = leute.find((s) => s.von) || {};
      aus.push({ id: `${txt(w.tag)}.${bi}.${d}`, baustelle: titel, datum, von: erste.von || uhr(D.uhrzeit), bis: erste.bis || null, leute: leute.length, status: e.status || "zu_tun", montag: tagVon(w.monday, 0), kasten: bi });
    });
  });
  return aus;
}

/** state:sonstige_antraege → les demandes, sans la paie. Le Tausch garde sa Schicht visée et la réponse du collègue. */
export function antraegeAuszug(roh) {
  if (!istObj(roh) || !Array.isArray(roh.antraege)) return null;
  return liste(roh.antraege).filter((a) => txt(a.id) && !a.geloescht && !PAIE_ANTRAG.test(txt(a.typ))).map((a) => {
    const r = istObj(a.schichtRef) ? a.schichtRef : null;
    return { id: txt(a.id), mitarbeiterId: txt(a.mitarbeiterId) || null, name: txt(a.name) || null, typ: txt(a.typ), status: txt(a.status), zielMitarbeiterId: txt(a.zielMitarbeiterId) || null, zielName: txt(a.zielName) || null,
      kollegeAntwort: a.kollegeAntwort === "ja" || a.kollegeAntwort === "nein" ? a.kollegeAntwort : null, createdAt: tag(a.createdAt), einweisungBestaetigt: !!a.einweisungBestaetigt,
      schichtRef: r ? { weekTag: r.weekTag, block: r.block, tag: r.tag, pi: r.pi, datum: tag(r.datum) } : null };
  });
}
/** Les trois vérifications d'un Tausch, une par une, par LA règle de l'écran (tauschPruefen), jamais recopiée. */
export function tauschBedingungenAus(antrag, daten, { pruefen, nachweiseOk }) {
  const ohne = pruefen({ antrag, ...daten, qualis: [] }), voll = pruefen({ antrag, ...daten });
  const da = !!(daten.schicht && daten.schicht.gefunden), funktionOk = ohne.gutes.some((t) => t !== nachweiseOk(ohne.datum));
  return { datum: ohne.datum || null, baustelle: ohne.baustelle || null, funktion: ohne.sperren.length ? "blockiert" : funktionOk ? true : null,
    nachweis: !da || !ohne.datum || !Array.isArray(daten.qualis) || !txt(antrag.zielMitarbeiterId) ? null : voll.sperren.length > ohne.sperren.length ? "blockiert" : true,
    einweisung: !da ? null : !ohne.einweisungPflicht ? "entfaellt" : antrag.einweisungBestaetigt === true };
}
/** state:antraege → les absences : personne, période, état ; jamais le type ni la raison. */
export function abwesenheitenAuszug(roh, idVonName = () => null) {
  if (!Array.isArray(roh)) return null;
  return liste(roh).filter((a) => txt(a.id) && !a.geloescht && !a.deletedAt && a.storniert !== true).map((a) => ({
    id: txt(a.id), mitarbeiterId: txt(a.maId) || txt(a.mitarbeiterId) || idVonName(a.name) || null, name: txt(a.name) || null, status: txt(a.status), von: tag(a.von), bis: tag(a.bis), createdAt: tag(a.erstellt) || tag(a.createdAt) }));
}

/** Le résultat du mois par Baustelle (la Rentabilität de l'écran) → verdict par LA règle de l'écran Wirtschaft. */
export function ergebnisseAuszug(rent, rechnungen, { stufen, luecken, vollstaendigkeit, urteil, monat }) {
  if (!istObj(rent) || !Array.isArray(rent.zeilen)) return null;
  const forderungen = liste(rechnungen).filter((r) => !/^storn|gutschr/i.test(txt(r.status)) && !(Number(r.netto) < 0) && (zahl(r.offen) == null || zahl(r.offen) > 0.005));
  return liste(rent.zeilen).filter((z) => txt(z.baustelle) && txt(z.baustelle) !== "—").map((z) => {
    const kostenFehlen = !!(z.lohnkostenFehlen || z.kosten == null), v = vollstaendigkeit({ luecken: luecken({ zeile: z, stufen: stufen({ zeile: z, forderungen }) }) });
    const u = urteil({ ergebnis: zahl(z.gewinn), vollstaendig: v }), minus = zahl(z.gewinn) != null && zahl(z.gewinn) < 0;
    return { baustelle: txt(z.baustelle), monat, kosten: zahl(z.kosten), erloes: zahl(z.erloes), gewinn: zahl(z.gewinn), erloesFehlt: !!z.erloesFehlt, kostenFehlen, sicher: v.darfDefizitHeissen === true && !kostenFehlen,
      urteil: u.urteil === "unbekannt" ? "unbekannt" : !minus ? (kostenFehlen ? "unbekannt" : "kein_defizit") : u.darfDefizitHeissen && !kostenFehlen ? "defizit" : "defizit_vermutet" };
  });
}
/**
 * M.7 — le jumeau économique, par projet : le contrat (LV ou budget), ce qui en est consommé, les coûts et recettes de l'année de SES
 * Baustellen, le Nachtrag en route. `zahlen(p)` = les chiffres de l'écran Projekte ; `jahr` = ergebnisseAuszug de l'année.
 * Une Baustelle que plusieurs projets se partagent n'est attribuée à aucun : ses coûts restent « nicht zuzuordnen », jamais partagés au jugé.
 */
export function wirtschaftAuszug(projekte, nachtraege, jahr, { zahlen, jahrText }) {
  if (!Array.isArray(projekte)) return null;
  const klein = (v) => txt(v).toLowerCase(), je = new Map(), zeilen = new Map((jahr || []).map((z) => [klein(z.baustelle), z])), rund = (n) => Math.round(n * 100) / 100;
  for (const p of projekte) for (const b of new Set(p.baustellen.map(klein))) je.set(b, (je.get(b) || 0) + 1);
  return projekte.map((p) => {
    const z = zahlen(p.id), bs = [...new Set(p.baustellen.map(klein))], geteilt = bs.some((b) => je.get(b) > 1), Z = bs.map((b) => zeilen.get(b)).filter(Boolean);
    const summe = (f) => (geteilt || !Z.length || Z.some((x) => x[f] == null) ? null : rund(Z.reduce((s, x) => s + x[f], 0)));
    const gewinn = summe("gewinn"), kostenFehlen = Z.some((x) => x.kostenFehlen), offen = nachtraege ? nachtraege.filter((n) => n.projektId === p.id && ["erfasst", "pruefung", "eingereicht"].includes(n.status)) : null;
    return { id: p.id, titel: p.titel, baustellen: p.baustellen, von: p.von, bis: p.bis, jahr: jahrText, vertrag: z, geteilt, gebucht: jahr ? Z.length > 0 : null, kosten: summe("kosten"), erloes: summe("erloes"), gewinn, erloesFehlt: Z.some((x) => x.erloesFehlt), kostenFehlen,
      nachtragOffen: offen ? { anzahl: offen.length, betrag: offen.length && offen.every((n) => n.betrag > 0) ? rund(offen.reduce((s, n) => s + n.betrag, 0)) : null } : null,
      urteil: gewinn == null ? "unbekannt" : gewinn < 0 ? (Z.every((x) => x.sicher) ? "defizit" : "defizit_vermutet") : kostenFehlen ? "unbekannt" : "kein_defizit" };
  });
}
/** La file de la Kosten-Zuordnung : ce que personne n'a encore rangé, hors paie. */
export function kostenOffenAuszug(roh) {
  if (!Array.isArray(roh)) return null;
  return liste(roh).filter((k) => txt(k.id) && k.status === "vorschlag" && !PAIE_KOSTEN.test(`${txt(k.kategorie)} ${txt(k.bezeichnung)}`))
    .map((k) => ({ id: txt(k.id), bezeichnung: txt(k.bezeichnung) || null, betrag: zahl(k.betrag), datum: tag(k.datum), vorschlag: istObj(k.vorschlag) ? txt(k.vorschlag.baustelle) || null : null }));
}
export function befundeAuszug(roh) {
  const b = istObj(roh) ? roh.befunde || [] : null;
  if (!Array.isArray(b)) return null;
  return liste(b).filter((x) => txt(x.id)).map((x) => ({ id: txt(x.id), titel: PAIE_KOSTEN.test(txt(x.titel)) ? null : txt(x.titel) || null, baustelle: txt(x.baustelle) || null, wer: txt(x.besitzerName) || null, frist: tag(x.frist), status: txt(x.status) || "offen",
    ursache: !!txt(x.ursacheArt), nachweis: !!(istObj(x.nachweis) ? Object.keys(x.nachweis).length : txt(x.nachweis)) }));
}

/** Les Abweichungen avec leur état dérivé (la règle du registre, passée en argument). Une personne visée n'est jamais nommée. */
export function abweichungenAuszug(alle, { status, fehlt, alleGemeldet }) {
  if (!Array.isArray(alle)) return null;
  return liste(alle).filter((n) => txt(n.id)).map((n) => {
    const z = istObj(n.ziel) ? n.ziel : {}, person = /person|mitarbeiter|^ma$/i.test(txt(z.art));
    return { id: txt(n.id), titel: person ? null : txt(n.titel) || null, baustelle: txt(z.art) === "baustelle" ? txt(z.id) || null : null, status: status(n), fehlt: fehlt(n), schwere: istObj(n.bewertung) ? txt(n.bewertung.schwere) || null : txt(n.schwere) || null,
      erfasstAm: tag(n.erfasstAm), geschlossenAm: istObj(n.abschluss) ? tag(n.abschluss.am) : null, alleGemeldet: alleGemeldet(n) === true,
      massnahmen: liste(n.massnahmen).filter((m) => !m.zurueckgezogenAm).map((m) => ({ id: txt(m.id), wer: txt(m.verantwortlich) || null, frist: tag(m.frist), gemeldetAm: tag(m.gemeldetAm) })) };
  });
}

/** Les fils de la personne connectée : qui, quoi demandé, jusqu'à quand. Jamais le texte. `H` = les règles de l'écran (dispoteam/logic.js). */
export function postAuszug(roh, ich, jetzt, H) {
  if (!Array.isArray(roh)) return null;
  const me = H.kennungen(ich);
  if (!me.length) return null;
  const adressen = (m) => [...(Array.isArray(m.to) ? m.to : []), ...(Array.isArray(m.toIds) ? m.toIds : []), ...(Array.isArray(m.cc) ? m.cc : [])].map(H.em).filter(Boolean);
  return liste(roh).filter((m) => txt(m.id) && m.zurueckgezogen !== true && !m.event && !m.poll && (H.istVon(m, ich) || adressen(m).some((x) => me.includes(x))) && H.sichtbarFuer(m, ich, jetzt)).map((m) => {
    const vonMir = H.istVon(m, ich), an = [...new Set((Array.isArray(m.to) ? m.to : []).map(H.em).filter(Boolean))], a = istObj(m.aufgabe) ? m.aufgabe : null;
    return { id: txt(m.id), art: txt(m.art) || "nachricht", kollege: !vonMir ? H.absenderName(m) : an.length > 1 ? `${an.length} Kollegen` : H.nameAusEmail(an[0]) || "Kollege", ts: tag(m.ts), dringend: m.dringend === true, vonMir, gelesen: vonMir ? true : !H.istUngelesen(m, ich, jetzt),
      frage: txt(m.art) === "frage" ? { offen: !istObj(m.antwort) } : null,
      aufgabe: a ? { titel: txt(m.titel) || null, faellig: tag(m.faellig) || tag(a.faellig), erledigt: a.status === "erledigt", erledigtAm: tag(a.erledigtAm) } : null };
  });
}

/** Stammdaten → les dates d'entrée et de sortie, rien d'autre. */
export const personenAuszug = (sd) => (istObj(sd) && Array.isArray(sd.mitarbeiter)
  ? liste(sd.mitarbeiter).filter((m) => txt(m.id) && (tag(m.eintritt) || tag(m.austritt))).map((m) => ({ id: txt(m.id), name: txt(m.name) || null, eintritt: tag(m.eintritt), austritt: tag(m.austritt) })) : null);
/** La vérification des comptes de l'écran → sans adresse e-mail. */
export function kontenAuszug(p) {
  if (!istObj(p)) return null;
  const n = (x) => (txt(x && x.name).includes("@") ? null : txt(x && x.name) || null);
  return { verwaist: liste(p.verwaist).filter((x) => txt(x.id)).map((x) => ({ id: txt(x.id), name: n(x) })), doppelt: liste(p.doppelt).filter((g) => istObj(g.akte)).map((g) => ({ akteId: txt(g.akte.id), name: n(g.akte), anzahl: (g.konten || []).length })),
    ohneZugang: liste(p.ohneZugang).filter((x) => txt(x.id)).map((x) => ({ id: txt(x.id), name: n(x) })) };
}

/** Les projets et leur cadre ; `stand(p)` = le Budget de l'écran ({ gesamt, verbraucht, quote, stufe, stunden }) ou null. */
export function projekteAuszug(roh, stand) {
  if (!Array.isArray(roh)) return null;
  return liste(roh).filter((p) => txt(p.id) && !p.archiviert && !p.geloescht && !/abgeschlossen|archiv/i.test(txt(p.status))).map((p) => {
    const z = istObj(p.zeitraum) ? p.zeitraum : {}, b = stand(p);
    return { id: txt(p.id), titel: txt(p.titel) || txt(p.name) || txt(p.pnr) || null, baustellen: (Array.isArray(p.baustellen) ? p.baustellen : []).map(txt).filter(Boolean), von: tag(z.von), bis: tag(z.bis),
      budget: b ? { gesamt: zahl(b.gesamt), verbraucht: zahl(b.verbraucht), quote: zahl(b.quote), stufe: txt(b.stufe) || null, stunden: zahl(b.stunden) } : null };
  });
}
export function nachtraegeAuszug(roh, projekte) {
  if (!Array.isArray(roh)) return null;
  const namen = new Map((projekte || []).map((p) => [p.id, p.titel]));
  return liste(roh).filter((n) => txt(n.id)).map((n) => ({ id: txt(n.id), projektId: txt(n.projektId) || null, projekt: namen.get(txt(n.projektId)) || null, betreff: txt(n.betreff) || null, betrag: zahl(n.betrag), status: txt(n.status), ts: tag(n.ts) || tag(n.createdAt) }));
}
