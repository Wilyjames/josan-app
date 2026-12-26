// JOSAN · sources des questions MITARBEITER (S1-FRAGEN) : les lectures que SES écrans font déjà (Stunden, Urlaub, Unterkunft, Fahrgemeinschaft, Dein Stand).
// Rien d'une autre personne ne sort d'ici : chaque liste est réduite à la personne (nurIch1219.js sous la clé, sinon la règle de l'écran). Lecture seule ; une lecture tombée rend null.
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";
import { frischGelesen } from "../../../../lib/storage.js";
import { gleicherName } from "../../../../lib/format.js";
import { nurIchAn, eigeneUnterkuenfte, eigeneFahrgemeinschaften, eigenesFahrzeug } from "../../../maHeute/nurIch1219.js";
import { kv } from "./grund.js";

const txt = (v) => String(v == null ? "" : v).trim();
const gelesen = (...k) => !leseFehlerFuer(k) && k.every((y) => frischGelesen(y));
const wer = (ctx) => ({ id: txt(ctx.person && ctx.person.maId), name: txt(ctx.person && ctx.person.name) });
const istIch = (p, { id, name }) => !!p && ((!!id && txt(p.maId) === id) || (!nurIchAn() && !!name && gleicherName(p.name, name)));
const akte = (sd, { id, name }) => { const M = (sd && sd.mitarbeiter) || []; return (id && M.find((m) => m && txt(m.id) === id)) || (nurIchAn() ? null : M.find((m) => m && gleicherName(m.name, name))) || null; };

/** Ce dont « Noch offen » de Heute se sert, et son mot : tombé, il manque peut-être une ligne. */
const OFFEN_AUS = [["state:fuhrpark", "Fahrzeug"], ["state:unterkunft", "Unterkunft"], ["state:material", "Material"], ["state:fahrgemeinschaft", "Fahrt"], ["state:antraege", "Anträge"], ["state:ist", "Zeiten"], ["state:ln", "Leistungsnachweise"], ["state:fuelreq", "Tanken"], ["state:personalakte", "Dokumente"]];

/** Les heures de la feuille « Stunden », avec ses propres fonctions (S = maDesign2/stunden/Stunden.jsx), pour une période au lieu d'un mois affiché. Minutes nettes. */
export function stundenRechner({ S, W, T, Sp, B, N, D, G, L, karte, sd, ohneAbwesende = null }) {
  return ({ weeks, name, maId, jetzt, von, bis }) => {
    const alle = W.allEinsaetze({ weeks }).filter((e) => N.stundenSchichtGehoert(e, name, maId)).map((e) => ({ ...e, date: D.dayDate(e.monday, e.tag) }))
      .filter((e) => e.date && (e.wirk.zaehlt || (W.geplanteSchicht(e) && !T.istGeleistet(e, jetzt)))).map((e) => ({ ...e, sp: { ...Sp.spiegelFuer(e, karte), pruef: S.wirdGeprueft(karte, e), konstat: S.konstatWartet(karte, e), gemeldet: G.gemeldeteZeit(karte, e), lohn: L.maIstLage(karte && typeof karte.istFuer === "function" ? karte.istFuer(e) : null, { name }) } }));
    const teil = T.maStundenTeilen(ohneAbwesende ? ohneAbwesende(alle, (e) => T.istGeleistet(e, jetzt)) : alle, jetzt), heute = D.isoDay(jetzt), rows = [...teil.geleistet.map((e) => S.zeile(e, heute)), ...teil.geplant.map((e) => S.zeile({ ...e, geplant: true }, heute))];
    const boden = B.maTagesBoden(rows.filter((r) => !r.geplant && r.src !== "konstat"), { name, sd, offeneTage: rows.filter((r) => r.geplant).map((r) => r.e.date) });
    const drin = (r) => { const t = D.isoDay(r.e.date); return t >= von && t <= bis; }, done = rows.filter((r) => !r.geplant && drin(r)).map((r) => ({ ...r, boden: boden.get(r.id) || 0 }));
    const { net, wartet } = S.stundenSumme(done);
    return { netto: net, wartet, geplant: rows.filter((r) => r.geplant && drin(r)).reduce((n, r) => n + r.net, 0), schichten: done.length, ohneIst: done.filter((r) => r.istFehlt).length };
  };
}
export async function stundenModule() {
  const [S, W, T, Sp, B, N, D, G, L] = await Promise.all([import("../../../maDesign2/stunden/Stunden.jsx"), import("../../../../lib/woche.js"), import("../../../zeitbefund/maStundenZeitraum.js"), import("../../../zeitbefund/spiegel.js"), import("../../../zeitbefund/maTagesBoden.js"), import("../../../maDesign2/stunden/stundenNachFiche.js"), import("../../../../lib/dates.js"), import("../../../maDesign2/stunden/gemeldet.js"), import("../../../zeitbefund/maLohnSicht.js")]);
  return { S, W, T, Sp, B, N, D, G, L };
}

export const QUELLEN = {
  /** « Noch offen » de son écran Heute, déjà calculé là (offenMerken1224.js) ; pas encore lu : null. */
  async maOffen(ctx) {
    const [{ offenLesen }, { gefallenesNeuLesen }] = await Promise.all([import("../../../maHeute/offenMerken1224.js"), import("../../../../lib/assistent/selbstLesen1224.js")]), fehlt = () => OFFEN_AUS.filter(([k]) => leseFehlerFuer(k)).map(([, w]) => w);
    if (fehlt().length) { await gefallenesNeuLesen(); await new Promise((r) => setTimeout(r, 400)); }   // MA-1 24.12 : une lecture de Heute est tombée, la liste serait trop courte ; on la relit d'abord
    for (let i = 0; i < 20; i++) { const l = offenLesen(wer(ctx).id), f = fehlt(); if (l) return f.length ? { liste: l, fehlt: f } : l; await new Promise((r) => setTimeout(r, 150)); }
    return null;
  },
  /** L'état des LN, case par case (semaine|bloc|jour) : seulement l'état. Le lecteur ne regarde que les Schichten de la personne. */
  async maLn() { const l = await kv("state:ln", {}); if (!l || typeof l !== "object" || Array.isArray(l)) return null; const { lnRecMitInhalt } = await import("../../../ln/logic.js"); return Object.fromEntries(Object.entries(l).map(([k, r]) => [k, lnRecMitInhalt(r)]).filter(([, r]) => r).map(([k, r]) => [k, { st: txt(r.st) }])); },
  async maZeiten() {
    const [{ befundKarte }, { ZEITBEFUND_KEY }] = await Promise.all([import("../../../zeitbefund/leser.js"), import("../../../zeitbefund/logic.js")]);
    const [M, sd, ...z] = await Promise.all([stundenModule(), kv("app:stammdaten", {}), ...["state:anwesen", "state:ist", "state:durchfuehrung", "state:antraege", "state:conf2", ZEITBEFUND_KEY].map((k) => kv(k, k === "state:antraege" ? [] : {}))]);
    const [anwesen, ist, durchfuehrung, antraege, conf, zusatz] = z; if (!sd || [anwesen, ist, durchfuehrung, antraege, conf].some((y) => y === null)) return null;
    const karte = befundKarte({ anwesen, ist, durchfuehrung, antraege, conf, zusatz });
    const A = await import("../../../lohn/abwesendSofort1224.js"); let ohneAbwesende = null;   // lohn:abwesend_sofort_1224 : wie die Seite « Stunden »
    if (A.abwesendSofortAn()) {
      const [{ abschlussRepository }, { verwaltungRepository }, { berlinTag }] = await Promise.all([import("../../../abschluss/repository.js"), import("../../../verwaltung/repository.js"), import("../../../../lib/dates.js")]), monate = A.monateDerAbwesenheiten(antraege, berlinTag(new Date()));
      const zu = Object.fromEntries(await Promise.all(monate.map(async (m) => { try { return [m, !!(await abschlussRepository.istGeschlossen(m))]; } catch { return [m, true]; } }))), freigaben = await verwaltungRepository.einsatzFreigaben().catch(() => null);
      if (!leseFehlerFuer("state:monatsabschluss")) ohneAbwesende = (alle, geleistet) => A.stundenOhneAbwesende(alle, { antraege, freigaben, zu, istFuer: (e) => karte.istFuer(e), durchfuehrung, geleistet });
    }
    return { karte, rechner: stundenRechner({ ...M, karte, sd, ohneAbwesende }) };
  },
  async maUrlaub(ctx) {
    const [{ verwaltungRepository }, { feiertageFuerKonto }, { antragGehoertZu }, sd, antraege, buero] = await Promise.all([import("../../../verwaltung/repository.js"), import("../../../abwesenheit/wirkung.js"), import("../../../verwaltung/antragZuordnung.js"), kv("app:stammdaten", null), kv("state:antraege", []), kv("state:buero", [])]);
    const v = await verwaltungRepository.uebersicht(); if (!sd || !v || !v.urlaubKonto || !Array.isArray(antraege) || !Array.isArray(buero) || leseFehlerFuer("state:verwaltung")) return null;
    const ma = akte(sd, wer(ctx)); if (!ma) return { ma: null, konto: {}, antraege: [], buero: [], schulungen: [], feiertage: [] };
    const konto = v.urlaubKonto[ma.id] || {};
    return { ma, konto, feiertage: feiertageFuerKonto(sd, konto), buero: buero.filter((b) => b && b.maId === ma.id), schulungen: (v.schulungen || []).filter((s) => s && (!txt(s.mitarbeiterId) || txt(s.mitarbeiterId) === txt(ma.id))),
      antraege: antraege.filter((a) => a && antragGehoertZu(a, ma)).map((a) => { const b = { ...a }; delete b.grund; return b; }) };
  },
  async maUnterkunft(ctx) {
    const { unterkunftRepository, UNTERKUNFT_KEY } = await import("../../../unterkunft/repository.js"), l = await unterkunftRepository.liste(), ich = wer(ctx);
    if (!Array.isArray(l) || !gelesen(UNTERKUNFT_KEY)) return null;
    return eigeneUnterkuenfte(l, ich.id).map((u) => ({ id: u.id, name: u.name, adresse: u.adresse, baustelle: u.baustelle, kontakt: u.kontakt, belegungen: (u.belegungen || []).filter((b) => istIch(b, ich)).map((b) => ({ id: b.id, maId: b.maId, name: b.name, von: b.von, bis: b.bis, geloescht: b.geloescht })) })).filter((u) => u.belegungen.length);
  },
  async maFahrten(ctx) {
    const [R, { meineHandFahrten }, { schalterAn }, { berlinTag }] = await Promise.all([import("../../../fahrgemeinschaft/repository.js"), import("../../../fahrgemeinschaft/meineFahrten.js"), import("../../../../lib/schalterKarte.js"), import("../../../../lib/dates.js")]);
    const ich = wer(ctx), heute = berlinTag(new Date()), handAn = schalterAn("fahrgemeinschaft:handfahrten_ma") === true;
    const [l, h] = await Promise.all([R.fahrgemeinschaftenRepository.liste(), handAn ? R.fahrgemeinschaftRepository.liste() : []]); if (!Array.isArray(l) || !gelesen(R.FAHRGN_KEY)) return null;
    // A4 23.12 : la voiture de chaque trajet peut-elle rouler ce jour-là (TÜV, atelier) ? La règle du bureau ; seul le verdict sort.
    const [{ fuhrparkRepository, FUHRPARK_KEY }, { wagenDerFahrt }] = await Promise.all([import("../../../fuhrpark/repository.js"), import("../../../fahrgemeinschaft/wagenDerFahrt1223.js")]);
    let bestand = null; try { bestand = await fuhrparkRepository.uebersicht(); if (!gelesen(FUHRPARK_KEY)) bestand = null; } catch { bestand = null; }
    const wagen = (f) => wagenDerFahrt({ bestand, fg: f, datum: f.datum, fahrer: f.fahrer ? { id: f.fahrer.maId, name: f.fahrer.name } : null });
    const ohneGrund = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, a]) => [k, { maId: (a && a.maId) || k, name: a && a.name }]));   // le motif d'une absage ne sort pas
    const fahrten = eigeneFahrgemeinschaften(l, ich.id, ich.name).filter((f) => f && ["Bestätigt", "Problem"].includes(f.status) && f.datum >= heute && (istIch(f.fahrer, ich) || (f.mitfahrer || []).some((m) => istIch(m, ich)))).map((f) => ({ ...f, wagen: wagen(f), absagen: ohneGrund(f.absagen), empfangZurueckgezogen: ohneGrund(f.empfangZurueckgezogen) }));
    return { fahrten, hand: meineHandFahrten(h, { maId: ich.id, name: ich.name }, heute) };
  },
  async maFahrzeug(ctx) {
    const [{ fuhrparkRepository, FUHRPARK_KEY }, { meinFahrzeug, letztesProtokoll }] = await Promise.all([import("../../../fuhrpark/repository.js"), import("../../../fuhrpark/logic.js")]);
    const fp = await fuhrparkRepository.uebersicht(), { id, name } = wer(ctx); if (!fp || !gelesen(FUHRPARK_KEY)) return null;
    const f = (eigenesFahrzeug(meinFahrzeug(fp, id ? { id, name } : name), id) || {}).fahrzeug || null;
    const p = f && letztesProtokoll(fp.protokolle, f.id), km = p && id && txt(p.maId) === id && p.km != null && p.km !== "" ? Number(p.km) : null;   // seulement le protocole qu'IL a signé
    return { fahrzeug: f ? { km, id: f.id, kennzeichen: f.kennzeichen || "", tuevBis: f.tuevBis || "", status: f.status || "", mitarbeiterId: id } : null, fuehrerschein: (fp.fuehrerscheine && fp.fuehrerscheine[id]) || null };
  },
  /** Ses Tankanfragen, jugées par la règle de l'écran « Tanken » (belegFehlt) : le jour, le lieu, ce qui manque. Aucun montant ne sort. */
  async maBelege(ctx) {
    const { id } = wer(ctx); if (!id) return null;
    const [{ kraftstoffRepository, FUELREQ_KEY }, { belegFehlt, belegEinreichbar }] = await Promise.all([import("../../../kraftstoff/repository.js"), import("../../../kraftstoff/logic.js")]);
    const d = await kraftstoffRepository.uebersicht(id), jetzt = new Date(); if (!d || !Array.isArray(d.anfragen) || !gelesen(FUELREQ_KEY)) return null;
    return d.anfragen.filter((a) => a && !a.geloescht && txt(a.maId) === id).map((a) => ({ id: a.id, datum: txt(a.schichtInfo && a.schichtInfo.datum), ort: txt(a.schichtInfo && a.schichtInfo.baustelle), besonderheit: !!a.besonderheit, status: txt(a.status), gestellt: txt(a.eingegangenAm || a.createdAt).slice(0, 10), beleg: a.belegWartet ? "unterwegs" : txt(a.beleg && a.beleg.status), fehlt: belegFehlt(a, jetzt), moeglich: belegEinreichbar(a, jetzt) }));
  },
  /** Les listes de PSA par fonction que la firme a réglées (sinon celles de lib/psa.js), comme sur la carte de la Schicht. Rien d'une personne. */
  async maPsaSoll() { const sd = await kv("app:stammdaten", null); return sd ? { psa: sd.psa || null } : null; },
  /** Ses propres Anträge (Urlaub, Krankmeldung, Gespräch …) : genre, dates, état. Jamais le motif (MA-1, 24.12). */
  async maAntraege(ctx) {
    const [{ antragGehoertZu }, sd, l] = await Promise.all([import("../../../verwaltung/antragZuordnung.js"), kv("app:stammdaten", null), kv("state:antraege", [])]); if (!sd || !Array.isArray(l)) return null;
    const ma = akte(sd, wer(ctx)); return !ma ? [] : l.filter((a) => a && !a.deletedAt && antragGehoertZu(a, ma)).map((a) => ({ id: a.id, typ: txt(a.typ), status: txt(a.status), von: txt(a.von).slice(0, 10), bis: txt(a.bis).slice(0, 10), erstellt: txt(a.erstellt || a.createdAt) }));
  },
  /** « Vor Ort » : ses Check-ins (Heute, Team) et ses lignes de présence (Plan). Rien d'un autre (MA-3, 26.12). */
  async maVorOrt(ctx) {
    const { id } = wer(ctx); if (!id) return null; const [{ sonstigeAntraegeRepository }, anwesen] = await Promise.all([import("../../../antraege/repository.js"), kv("state:anwesen", {})]), s = await sonstigeAntraegeRepository.uebersicht();
    if (!s || !Array.isArray(s.checkins) || !anwesen || typeof anwesen !== "object" || leseFehlerFuer("state:sonstige_antraege")) return null;
    return { checkins: s.checkins.filter((c) => c && txt(c.zuweisungRef).endsWith(`:${id}`)).map((c) => ({ zuweisungRef: c.zuweisungRef, am: c.am || "" })), anwesen };
  },
  /** Ses propres « Anliegen » au bureau : son texte, l'état, la réponse du bureau à lui (MA-3, 26.12). */
  async maMeldungen(ctx) {
    const [{ antragGehoertZu }, sd, l] = await Promise.all([import("../../../verwaltung/antragZuordnung.js"), kv("app:stammdaten", null), kv("state:antraege", [])]); if (!sd || !Array.isArray(l)) return null;
    const ma = akte(sd, wer(ctx)); return !ma ? [] : l.filter((a) => a && !a.deletedAt && txt(a.typ) === "sonstige" && antragGehoertZu(a, ma)).map((a) => ({ id: a.id, status: txt(a.status), am: txt(a.erstellt || a.createdAt), text: txt(a.grund || a.detail), antwort: txt(a.entscheidGrund) }));
  },
  /** Ses propres Unfallmeldungen par la porte du serveur, et ce qui attend encore sur le téléphone. Rien de médical (MA-3, 26.12). */
  async maUnfaelle(ctx) {
    if (!wer(ctx).id) return null; const { arbeitsunfallRepository: R } = await import("../../../arbeitsunfall/repository.js"), [l, w] = await Promise.all([R.eigene(), R.wartende().catch(() => [])]);
    return Array.isArray(l) ? { liste: l.filter((r) => r && !r.deleted_at).map((r) => ({ am: txt(r.unfall_am), baustelle: txt(r.baustelle), bg: txt(r.bg_anzeige), bgAm: txt(r.bg_anzeige_am) })), wartet: (w || []).length } : null;
  },
  /** Teamleiter : pour une Schicht, les minutes nettes, si l'Ist est là, si la personne était absente (MA-3, 26.12). */
  async teamZeiten() {
    const [{ befundKarte }, { ZEITBEFUND_KEY }, { spiegelFuer }] = await Promise.all([import("../../../zeitbefund/leser.js"), import("../../../zeitbefund/logic.js"), import("../../../zeitbefund/spiegel.js")]);
    const z = await Promise.all(["state:anwesen", "state:ist", "state:durchfuehrung", "state:antraege", "state:conf2", ZEITBEFUND_KEY].map((k) => kv(k, k === "state:antraege" ? [] : {}))), [anwesen, ist, durchfuehrung, antraege, conf, zusatz] = z; if ([anwesen, ist, durchfuehrung, antraege, conf].some((y) => y === null)) return null;
    const karte = befundKarte({ anwesen, ist, durchfuehrung, antraege, conf, zusatz });
    return { zeit: (e) => { const s = spiegelFuer(e, karte), p = karte.praesenzFuer(e); return { netto: s.echt, ist: !!s.istZeit, weg: !!(p && p.status === "abwesend") || !!karte.abwesenheitFuer(e) }; } };
  },
  /** Ses propres Schulungen, comme la Verwaltung les tient ; sans coût ni note (MA-1, 24.12). */
  async maSchulungen(ctx) {
    const { id } = wer(ctx); if (!id) return null; const { verwaltungRepository } = await import("../../../verwaltung/repository.js"), v = await verwaltungRepository.uebersicht(); if (!v || !Array.isArray(v.schulungen) || leseFehlerFuer("state:verwaltung")) return null;
    return v.schulungen.filter((s) => s && !s.deletedAt && txt(s.mitarbeiterId) === id).map((s) => ({ id: s.id, thema: txt(s.thema), ort: txt(s.ort), von: txt(s.von || s.datum).slice(0, 10), bis: txt(s.bis || s.bisDatum).slice(0, 10) }));
  },
  /** Ses Lohnabrechnungen par la porte étroite du serveur (celle de son Profil) : quel mois, fichier là ou non. Jamais le contenu, jamais un montant.
   *  La porte rend celles du compte CONNECTÉ : dans la vue empruntée d'un Mitarbeiter (le bureau regarde, sans compte dans le contexte), rien n'est lu. */
  async maAbrechnungen(ctx) {
    if (!ctx.kontoId || !wer(ctx).id) return null;
    const { meineLohnabrechnungen } = await import("../../../lohn/meineAbrechnungen.js"), l = await meineLohnabrechnungen();
    return Array.isArray(l) ? l.map((a) => ({ id: a.id, monat: a.monat, ts: a.ts, datei: !!a.fileId })) : null;
  },
  /** Sein Feiertagszuschlag, gerechnet wie die Lohnabrechnung (lohn/meinFeiertagszuschlag.js). Nur für das verbundene Konto ; der Stundensatz bleibt hier drin, heraus kommen Tage, Stunden und der Zuschlag (MA-3, 25.12.). */
  async maFeiertag(ctx) {
    const ich = wer(ctx); if (!ctx.kontoId || !ich.id) return null;
    const F = await import("../../../lohn/meinFeiertagszuschlag.js"), [tuer, sd] = await Promise.all([F.meinFeiertagslohn(), kv("app:stammdaten", null)]); if (!tuer || !sd) return null;
    const [W, N, D, T] = await Promise.all([import("../../../../lib/woche.js"), import("../../../maDesign2/stunden/stundenNachFiche.js"), import("../../../../lib/dates.js"), import("../../../zeitbefund/maStundenZeitraum.js")]);
    return { rechner: ({ weeks, karte, jetzt }) => F.feiertagszuschlagRechnen({ tuer, sd, maId: ich.id, heute: D.isoDay(jetzt), istFuer: (e) => (karte ? karte.istFuer(e) : null), geleistet: (e) => T.istGeleistet(e, jetzt),
      einsaetze: W.allEinsaetze({ weeks }).filter((e) => N.stundenSchichtGehoert(e, ich.name, ich.id)).map((e) => ({ ...e, date: D.dayDate(e.monday, e.tag) })).filter((e) => e.date) }) };
  },
  /** Ses propres demandes de Vorschuss : le montant, l'état, les retenues. Rien d'un autre, pas le motif. */
  async maVorschuss(ctx) {
    const { id } = wer(ctx); if (!id) return null;
    const { sonstigeAntraegeRepository } = await import("../../../antraege/repository.js"), s = await sonstigeAntraegeRepository.uebersicht();
    if (!s || !Array.isArray(s.antraege) || leseFehlerFuer("state:sonstige_antraege")) return null;
    return s.antraege.filter((a) => a && a.typ === "vorschuss" && !a.deletedAt && txt(a.mitarbeiterId) === id).map((a) => ({ typ: "vorschuss", status: a.status || "", betrag: a.betrag, createdAt: a.createdAt || "", erstellt: a.erstellt || "", entschiedenAm: a.entschiedenAm || "", updatedAt: a.updatedAt || "",
      abzugFaellig: a.abzugFaellig || "", abzugBetrag: a.abzugBetrag ?? null, abzuege: (a.abzuege || []).filter(Boolean).map((z) => ({ monat: z.monat || "", betrag: z.betrag })) }));
  },
  /** « Meine Nachweise » de son Profil : ses titres, le contrôle de la Verwaltung (sans le motif), son Führerschein. */
  async maNachweise(ctx) {
    const { id } = wer(ctx); if (!id) return null;
    const [{ qualisVon }, { nachweisPruefung }, { fuhrparkRepository, FUHRPARK_KEY }, { verwaltungRepository }, qualis] = await Promise.all([import("../../../../lib/qualisStand.js"), import("../../../ma-profil/nachweisStand.js"), import("../../../fuhrpark/repository.js"), import("../../../verwaltung/repository.js"), kv("state:qualis", [])]);
    const l = qualisVon(qualis, id); if (!l) return null;
    const { selbstLesen } = await import("../../../../lib/assistent/selbstLesen1224.js"), still = (f, k) => selbstLesen(async () => { const d = await f(); return d && gelesen(k) ? d : null; }, { versuche: 2 }).then((r) => r.wert), [fp, vw] = await Promise.all([still(() => fuhrparkRepository.uebersicht(), FUHRPARK_KEY), still(() => verwaltungRepository.uebersicht(), "state:verwaltung")]);
    const verw = vw && gelesen("state:verwaltung") ? vw : null, fs = fp && gelesen(FUHRPARK_KEY) ? (fp.fuehrerscheine && fp.fuehrerscheine[id]) || null : undefined;
    return { liste: l.map((q) => ({ id: q.id, name: txt(q.name), ablauf: txt(q.ablauf).slice(0, 10), pruefung: (nachweisPruefung(q, verw) || {}).status || null })), fuehrerschein: fs ? { nummer: fs.nummer ? "x" : "", gueltigBis: txt(fs.gueltigBis).slice(0, 10) } : fs };
  },
};
