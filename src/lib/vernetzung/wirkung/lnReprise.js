// ============================================================
//  VERNETZUNG V6.reprise · ln (17.12.2026, B5) — LE PLAFOND D'UN PAS = CE QUE LE CODE PERMET (recadrage de la Chefin).
//  Leistungsnachweis, Rechnung, Postfach, Kanal. ≤ 4 (porte inverse) : Erwartung bestätigen ↔ zurücknehmen, Ausnahme
//  setzen ↔ zurücknehmen, KW schließen ↔ öffnen, Box akzeptieren ↔ Zuordnung aufheben, Rechnung bestätigen ↔ aufheben,
//  Kanal anheften (an ↔ aus), Dossier-Phase setzen ↔ zurücknehmen. ≤ 3 : Klärung fragen / abschließen, LN anfordern
//  (Anfrage an Sakra/Kunden), Anfrage erledigen, Priorität, Erlös entfernen, Zeitraum zuordnen, Rechnung aufheben,
//  Nachtrag abrechnen.
//  2 : la porte exige l'enregistrement de la vue (`rec`, l'entrée, le registre) ou l'identité de qui écrit (Kanal) ;
//  le scan à tourner (ce qu'on voit).
//  1, raison nommée : Zahlungseingang (fait du compte), Datei hochladen, Vorlage de la vue (zur Unterschrift), ce que le
//  planFolger tire déjà seul ; les Tankbelege suivent déjà l'autopilote Geld (inchangé).
//  Chargé seulement par ln.js (clé vernetzung:wirkung_ln_1217) : clé AUS → rien de neuf. La paie n'est pas touchée.
// ============================================================
import { lnPostfachRepository } from "../../../modules/ln/postfachRepository.js";
import { lnAnfrageRepository } from "../../../modules/ln/anfrageRepository.js";
import { lnDossierRepository } from "../../../modules/ln/dossierRepository.js";
import { erloesSchichtRepository } from "../../../modules/ln/erloesSchichtRepository.js";
import { kanalRepository } from "../../../modules/ln/kanalRepository.js";
import { klaerungRepository } from "../../../modules/ln/klaerung.js";
import { lnManagementRepository } from "../../../modules/ln/managementRepository.js";
import { rechnungRepository } from "../../../modules/ln/rechnungRepository.js";
import { klaerungRueckweg, postfachRueckweg, anfrageRueckweg, dossierRueckweg, erloesRueckweg, nummern, INZWISCHEN } from "../../../modules/ln/rueckweg1224.js";
import { boxKey } from "../../../modules/ln/management.js";
import { projekteRepository } from "../../../modules/projekte/repository.js";
import { grundVon, wer } from "../wer.js"; import { ich } from "../ich.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => txt(v).split(",").map((x) => x.trim()).filter(Boolean);
const zahl = (v) => { const n = Number(String(v == null ? "" : v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const RUECK = "Rückgängig (Zwilling)";
const UNWIDERRUF = "Ohne Rückweg in der Porte: nur nach Ja";

export const LN_GRUENDE = Object.freeze({
  OBJEKT: "Die Porte nimmt den Datensatz der Ansicht (Eintrag, Register, Box): ein Entwurf trägt nur einfache Werte — der Zwilling schlägt vor",
  IDENTITAET: "Die Porte braucht die Identität des schreibenden Kontos (vonId): der Zwilling legt einen Entwurf vor",
  SEHEN: "Ob ein Scan richtig steht, sieht nur, wer ihn ansieht: der Zwilling legt einen Entwurf vor",
  KONTO: "Ob Geld eingegangen ist, ist ein Fakt des Kontos: nur wer es sieht, trägt es ein",
  DATEI: "Die Datei wählt ein Mensch auf seinem Gerät",
  VORLAGE: "Das Dokument geht mit seiner Vorlage (Gabarit) aus der Ansicht hinaus: kein Versand ohne sie",
  SELBST: "Läuft schon selbst (planFolger, Rücksprung der Rechnung); der Zwilling stellt hier nichts zusätzlich an",
});
const G = LN_GRUENDE;
/** Das Postfach wirft nicht, es antwortet `{ refus }` : ein Nein ist nie „erledigt" (A2, 23.12 ; so machen es verwAudit, verwDatencenter, verwVerwaltungDok). */
function pruefen(r) { if (r && r.refus) throw new Error(r.refus.text || r.refus.code || "refus"); return r; }
const nur = (grund, deckel = 1) => ({ deckel, deckelGrund: grund });
const drei = (entwurf, ausfuehren) => ({ entwurf, deckel: 3, deckelGrund: UNWIDERRUF, ausfuehren });
const paar = (entwurf, ausfuehren, rueckgaengig) => ({ entwurf, ausfuehren, rueckgaengig });
/** A1 (24.12) : ce qu'il faut pour revenir voyage dans le résultat de l'ordre, en texte, SANS nom de personne ; rien d'écrit → rien à défaire. */
const packen = (o) => JSON.stringify(o);
const auspacken = (s) => { try { return JSON.parse(s); } catch { return null; } };
const geschrieben = (erg, feld) => { const v = erg && erg[feld]; if (v == null || v === "") throw new Error(INZWISCHEN); return v; };
const ohneAutor = (o) => { if (!o) return null; const { von, phaseVon, ...rest } = o; return rest; };   // eslint-disable-line no-unused-vars
/** « Woche|Kasten|Tag » (refKey) ou l'objet de la vue → { weekTag, bi, tag }. */
const bezug = (v) => { if (v && typeof v === "object") return v; const m = /^(.+)\|(\d+)\|(\d+)$/.exec(txt(v)); return m ? { weekTag: m[1], bi: Number(m[2]), tag: Number(m[3]) } : null; };
const tageListe = (e) => { const a = zahl(e.vonD), b = zahl(e.bisD); return txt(e.vonD) && txt(e.bisD) && a != null && b != null ? [0, 1, 2, 3, 4, 5, 6].filter((d) => d >= a && d <= b) : liste(e.tage).map(Number).filter((d) => d >= 0 && d <= 6); };
const alsBezug = (v) => { const b = bezug(v); return b ? `${b.weekTag}|${b.bi}|${b.tag}` : txt(v); };
const rolle = (c) => txt(c.rolle || c.drole) || null;
/** Le profil sous lequel la porte juge : celui du brouillon, sinon celui de la session ouverte (sans lui, « Rolle fehlt » : le retour n'aboutissait jamais). */
const rolleJetzt = (e) => e.rolle || (ich() || {}).drole || null;

/** Les lignes d'avant de ces Kästen ({ key: rec | null }), et l'heure de ce que nous avons écrit ; le retour n'écrase jamais une main plus récente. */
const rechnungVorher = async (keys) => { const z = (await rechnungRepository.list()) || {}; return Object.fromEntries(keys.map((k) => [k, z[k] ? ohneAutor(z[k]) : null])); };
const rechnungZurueck = async (erg, ctx, baustelle) => {
  const vorher = auspacken(geschrieben(erg, "vorher")), danach = auspacken(geschrieben(erg, "danach")), jetzt = (await rechnungRepository.list()) || {};
  if (!vorher || Object.keys(vorher).some((k) => txt(jetzt[k] && jetzt[k].ts) !== txt((danach || {})[k]))) throw new Error(INZWISCHEN);
  for (const [key, v] of Object.entries(vorher)) await rechnungRepository.zuruecksetzen({ key, vorher: v ? { ...v, von: wer(ctx) } : null, akteur: wer(ctx), baustelle, grund: RUECK });
};
const RECHNUNG_AUFHEBEN = paar((c) => ({ key: txt(c.key), baustelle: txt(c.baustelle), nr: txt(c.nr) }),
  async (e, ctx) => { const vorher = await rechnungVorher([e.key]); await rechnungRepository.aufheben({ key: e.key, akteur: wer(ctx), baustelle: e.baustelle, grund: grundVon(ctx), nr: e.nr });
    return { key: e.key, ...(vorher[e.key] ? { vorher: packen(vorher), danach: packen({ [e.key]: "" }) } : {}) }; },
  async (e, ctx, erg) => { await rechnungZurueck(erg, ctx, e.baustelle); });

export const LN_REPRISE = Object.freeze({
  // ---------- Klärung ----------
  "ln.ln.klaerung.klaerungFragen": paar((c) => ({ ref: alsBezug(c.ref), baustelle: txt(c.baustelle), frage: txt(c.frage) }),
    async (e, ctx) => { if (!e.frage) throw new Error("Frage fehlt"); const da = new Set(((await klaerungRepository.liste()) || []).map((x) => x && x.id)), r = await klaerungRepository.fragen({ ref: bezug(e.ref), baustelle: e.baustelle, frage: e.frage }, wer(ctx)); return { id: txt(r && r.id), neu: !!(r && r.id) && !da.has(r.id) }; },
    async (e, ctx, erg) => { if (!erg || erg.neu !== true) throw new Error(INZWISCHEN); await klaerungRueckweg.frageZuruecknehmen({ id: erg.id, akteur: wer(ctx), grund: RUECK }); }),
  "ln.ln.klaerung.klaerungAbschliessen": paar((c) => ({ id: txt(c.id), entscheidung: txt(c.entscheidung) }),
    async (e, ctx) => { const r = await klaerungRepository.abschliessen(e.id, e.entscheidung, wer(ctx)); return { id: e.id, ...(r && !r.unveraendert ? { am: r.abschlussTs } : {}) }; },
    async (e, ctx, erg) => { await klaerungRueckweg.abschlussZuruecknehmen({ id: e.id, am: geschrieben(erg, "am"), akteur: wer(ctx), grund: RUECK }); }),
  // ---------- Postfach der Woche ----------
  "ln.ln.postfachWoche.postfachErwartungBestaetigen": paar((c) => ({ sid: txt(c.sid), datum: txt(c.datum) || null, baustelleKey: txt(c.baustelleKey) || null }),
    async (e, ctx) => { pruefen(await lnPostfachRepository.erwartungBestaetigen({ sid: e.sid, datum: e.datum, baustelleKey: e.baustelleKey, von: wer(ctx), grund: grundVon(ctx) })); return { sid: e.sid }; },
    async (e, ctx) => { pruefen(await lnPostfachRepository.erwartungZuruecknehmen({ sid: e.sid, von: wer(ctx), grund: RUECK })); }),
  "ln.ln.postfachWoche.postfachErwartungZuruecknehmen": paar((c) => ({ sid: txt(c.sid) }),
    async (e, ctx) => { const r = pruefen(await lnPostfachRepository.erwartungZuruecknehmen({ sid: e.sid, von: wer(ctx), grund: grundVon(ctx) })), x = (r && r.erwartung) || {}; return { sid: e.sid, datum: x.datum || null, baustelleKey: x.baustelleKey || null }; },
    async (e, ctx, erg) => { pruefen(await lnPostfachRepository.erwartungBestaetigen({ sid: e.sid, datum: (erg && erg.datum) || null, baustelleKey: (erg && erg.baustelleKey) || null, von: wer(ctx), grund: RUECK })); }),
  "ln.ln.postfachWoche.postfachAusnahmeSetzen": paar((c) => ({ sid: txt(c.sid) }),
    async (e, ctx) => { pruefen(await lnPostfachRepository.ausnahmeSetzen({ sid: e.sid, von: wer(ctx), grund: grundVon(ctx) })); return { sid: e.sid }; },
    async (e, ctx) => { pruefen(await lnPostfachRepository.ausnahmeZuruecknehmen({ sid: e.sid, von: wer(ctx), grund: RUECK })); }),
  "ln.ln.postfachWoche.postfachAusnahmeZuruecknehmen": paar((c) => ({ sid: txt(c.sid) }),
    async (e, ctx) => { pruefen(await lnPostfachRepository.ausnahmeZuruecknehmen({ sid: e.sid, von: wer(ctx), grund: grundVon(ctx) })); return { sid: e.sid }; },
    async (e, ctx) => { pruefen(await lnPostfachRepository.ausnahmeSetzen({ sid: e.sid, von: wer(ctx), grund: RUECK })); }),
  "ln.ln.postfachWoche.postfachPrioritaetSetzen": paar((c) => ({ aufgabeId: txt(c.aufgabeId), stufe: txt(c.stufe) }),
    async (e, ctx) => { const alt = ((await lnPostfachRepository.stand()).prioritaeten || {})[e.aufgabeId] || null, r = pruefen(await lnPostfachRepository.prioritaetSetzen({ aufgabeId: e.aufgabeId, stufe: e.stufe, von: wer(ctx), grund: grundVon(ctx) }));
      return { aufgabeId: e.aufgabeId, am: r.prioritaet.am, vorher: packen(ohneAutor(alt)) }; },
    async (e, ctx, erg) => { await postfachRueckweg.prioritaetZuruecksetzen({ aufgabeId: e.aufgabeId, am: geschrieben(erg, "am"), vorher: auspacken(erg.vorher), von: wer(ctx), grund: RUECK }); }),
  "ln.ln.postfachWoche.postfachKwSchliessen": paar((c) => ({ kw: txt(c.kw) }),
    async (e, ctx) => { pruefen(await lnPostfachRepository.kwSchliessen({ kw: e.kw, von: wer(ctx), grund: grundVon(ctx) })); return { kw: e.kw }; },
    async (e, ctx) => { pruefen(await lnPostfachRepository.kwOeffnen({ kw: e.kw, von: wer(ctx), grund: RUECK })); }),
  "ln.ln.postfachWoche.postfachKwOeffnen": paar((c) => ({ kw: txt(c.kw) }),
    async (e, ctx) => { const r = pruefen(await lnPostfachRepository.kwOeffnen({ kw: e.kw, von: wer(ctx), grund: grundVon(ctx) })); return { kw: e.kw, am: r.abschluss.wiedereroeffnetAm }; },
    async (e, ctx, erg) => { await postfachRueckweg.kwOeffnungZuruecknehmen({ kw: e.kw, am: geschrieben(erg, "am"), von: wer(ctx), grund: RUECK }); }),
  // ---------- Anfordern, Mahnen, Unterschrift ----------
  "ln.ln.anfordern.lnAnfordern": paar((c) => ({ key: txt(c.key), tag: txt(c.tag), bi: txt(c.bi), titel: txt(c.titel), anr: txt(c.anr), von: txt(c.von), bis: txt(c.bis), empfaenger: txt(c.empfaenger) }),
    async (e, ctx) => { const alt = ((await lnAnfrageRepository.list()) || []).find((a) => a && a.key === e.key && a.status === "offen") || null;   // les ids en objets : la porte ne sonne que chez un destinataire { id }
      const r = await lnAnfrageRepository.anfordern({ key: e.key, tag: e.tag, bi: Number(e.bi), titel: e.titel, anr: e.anr, von: e.von, bis: e.bis, empfaenger: liste(e.empfaenger).map((id) => ({ id })), wer: wer(ctx) });
      const neu = !alt || (r && Number(r.mahnungen || 0) !== Number(alt.mahnungen || 0));   // la relance dans la minute n'écrit rien
      return { key: e.key, ...(neu ? { id: r.id, mahnungen: r.mahnungen || 0, vorher: packen(alt ? { mahnungen: alt.mahnungen, letzteMahnung: alt.letzteMahnung, ganzesTeam: alt.ganzesTeam, letzterRuf: alt.letzterRuf, empfaenger: (alt.empfaenger || []).map((x) => x && x.id).filter(Boolean) } : null) } : {}) }; },
    async (e, ctx, erg) => { await anfrageRueckweg.anforderungZuruecknehmen({ id: geschrieben(erg, "id"), mahnungen: erg.mahnungen, vorher: auspacken(erg.vorher), akteur: wer(ctx), grund: RUECK }); }),
  "ln.ln.anfordern.anfrageErledigen": paar((c) => ({ key: txt(c.key) }),
    async (e) => { const r = await lnAnfrageRepository.erledigen({ key: e.key, grund: "erledigt" }); if (!r || !r.geaendert) return { key: e.key };
      const a = ((await lnAnfrageRepository.list()) || []).filter((x) => x && x.key === e.key && x.status === "erledigt").sort((x, y) => String(y.erledigtAm).localeCompare(String(x.erledigtAm)))[0]; return { key: e.key, ...(a ? { id: a.id, am: a.erledigtAm } : {}) }; },
    async (e, ctx, erg) => { await anfrageRueckweg.erledigungZuruecknehmen({ id: geschrieben(erg, "id"), am: erg.am, akteur: wer(ctx), grund: RUECK }); }),
  "ln.ln.mahnen.sakraAnschreiben": nur(G.OBJEKT, 2),
  "ln.ln.unterschrift.zurUnterschriftMelden": nur(G.VORLAGE),
  "ln.ln.unterschrift.unterschriftAnfordern": nur(G.OBJEKT, 2),
  // ---------- Dossier-Phase ----------
  "ln.ln.dossierPhase.phaseSetzen": paar((c) => ({ key: txt(c.key), phase: txt(c.phase), rolle: rolle(c) }),
    async (e, ctx) => { await lnDossierRepository.phaseSetzen({ key: e.key, phase: e.phase, akteur: wer(ctx), rolle: e.rolle }); return { key: e.key }; },
    async (e, ctx) => { await lnDossierRepository.phaseZuruecknehmen({ key: e.key, akteur: wer(ctx), rolle: e.rolle, grund: RUECK }); }),
  "ln.ln.dossierPhase.phaseZuruecknehmen": paar((c) => ({ key: txt(c.key), rolle: rolle(c) }),
    async (e, ctx) => { const { phase, phaseTs, phaseGrund, korrekturFrist } = ((await lnDossierRepository.list()) || {})[e.key] || {}; await lnDossierRepository.phaseZuruecknehmen({ key: e.key, akteur: wer(ctx), rolle: e.rolle, grund: grundVon(ctx) });
      return { key: e.key, vorher: packen({ phase, phaseTs, phaseGrund, korrekturFrist }) }; },
    async (e, ctx, erg) => { await dossierRueckweg.phaseWiederherstellen({ key: e.key, vorher: auspacken(geschrieben(erg, "vorher")), akteur: wer(ctx), rolle: e.rolle, grund: RUECK }); }),
  // ---------- Erlös, Zahlung, Nachtrag ----------
  "ln.ln.erloes.erloesZuordnen": nur(G.OBJEKT, 2),
  "ln.ln.erloes.erloesEntfernen": paar((c) => ({ keys: txt(c.keys), baustelle: txt(c.baustelle), nr: txt(c.nr) }),
    async (e, ctx) => { const keys = liste(e.keys); if (!keys.length) throw new Error("Keine Schichten"); const alt = (await erloesSchichtRepository.list()) || {}; await erloesSchichtRepository.entfernen({ keys, akteur: wer(ctx), baustelle: e.baustelle, grund: grundVon(ctx), nr: e.nr });
      const neu = (await erloesSchichtRepository.list()) || {}, weg = keys.filter((k) => alt[k] && nummern(alt[k]) !== nummern(neu[k]));
      return { n: keys.length, ...(weg.length ? { vorher: packen(Object.fromEntries(weg.map((k) => [k, ohneAutor(alt[k])]))), danach: packen(Object.fromEntries(weg.map((k) => [k, nummern(neu[k])]))) } : {}) }; },
    async (e, ctx, erg) => { await erloesRueckweg.erloesWiederherstellen({ vorher: auspacken(geschrieben(erg, "vorher")) || {}, danach: auspacken(erg.danach) || {}, akteur: wer(ctx), grund: RUECK }); }),
  "ln.ln.zahlungseingang.zahlungseingangSetzen": nur(G.KONTO),
  "ln.ln.nachtragAbrechnen.nachtragAbrechnen": drei((c) => ({ id: txt(c.id), rechnungNr: txt(c.rechnungNr) }),
    async (e, ctx) => { if (!e.rechnungNr) throw new Error("Rechnungsnummer fehlt"); await projekteRepository.nachtragAbrechnen(e.id, e.rechnungNr, wer(ctx)); return { id: e.id }; }),
  // ---------- Prüfung (le rec de la vue) ----------
  "ln.ln.pruefung.lnDrehen": nur(G.SEHEN, 2),
  ...Object.fromEntries(["lnAkzeptieren", "dateiLoeschen", "dateiWiederherstellen", "lnAkzeptanzZuruecknehmen", "lnEntkoppeln"].map((k) => [`ln.ln.pruefung.${k}`, nur(G.OBJEKT, 2)])),
  // ---------- Zeitraum (Box) ----------
  "ln.ln.zeitraum.boxAkzeptieren": paar((c) => ({ tag: txt(c.tag), bi: txt(c.bi), von: txt(c.von), bis: txt(c.bis), vonD: txt(c.vonD), bisD: txt(c.bisD), tage: txt(c.tage), baustelle: txt(c.baustelle), lnId: txt(c.lnId) }),
    async (e, ctx) => { await lnManagementRepository.boxAkzeptieren({ tag: e.tag, bi: Number(e.bi), von: e.von, bis: e.bis, vonD: zahl(e.vonD), bisD: zahl(e.bisD), tage: tageListe(e), baustelle: e.baustelle, akteur: wer(ctx), lnId: e.lnId }); return { tag: e.tag, bi: e.bi }; },
    async (e, ctx) => { await lnManagementRepository.boxZuordnungAufheben({ tag: e.tag, bi: Number(e.bi), grund: RUECK, akteur: wer(ctx), rolle: rolleJetzt(e) }); }),
  "ln.ln.zeitraum.boxNeuZuordnen": nur(G.OBJEKT, 2),
  "ln.ln.zeitraum.boxZuordnungAufheben": paar((c) => ({ tag: txt(c.tag), bi: txt(c.bi), rolle: rolle(c) }),
    async (e, ctx) => { const r = await lnManagementRepository.boxZuordnungAufheben({ tag: e.tag, bi: Number(e.bi), grund: grundVon(ctx), akteur: wer(ctx), rolle: rolleJetzt(e) }); return { tag: e.tag, bi: e.bi, am: (r && r.rec && r.rec.zuordnungZurueck && r.rec.zuordnungZurueck.ts) || null }; },
    async (e, ctx, erg) => { await dossierRueckweg.boxZuordnungWiederherstellen({ key: boxKey(e.tag, Number(e.bi)), am: geschrieben(erg, "am"), akteur: wer(ctx), grund: RUECK }); }),
  // ---------- Selbst hochladen ----------
  "ln.ln.selbstHochladen.lnArtWaehlen": nur(G.OBJEKT, 2),
  "ln.ln.selbstHochladen.lnSelbstHochladen": nur(G.DATEI),
  "ln.ln.selbstHochladen.lnNummerZiehen": nur(G.SELBST),
  // ---------- Rechnung ----------
  "ln.ln.rechnung.reSetzen": nur(G.OBJEKT, 2),
  "ln.ln.rechnung.rechnungZeitraumZuordnen": paar((c) => ({ keys: txt(c.keys), nr: txt(c.nr), betrag: txt(c.betrag), von: txt(c.von), bis: txt(c.bis), baustellen: txt(c.baustellen), anr: txt(c.anr) || null }),
    async (e, ctx) => { const keys = liste(e.keys); if (!keys.length || !e.nr) throw new Error("Schichten und Rechnungsnummer"); const vorher = await rechnungVorher(keys); await rechnungRepository.zeitraumZuordnen({ keys, nr: e.nr, betrag: zahl(e.betrag), von: e.von, bis: e.bis, akteur: wer(ctx), baustellen: liste(e.baustellen), anr: e.anr });
      const neu = (await rechnungRepository.list()) || {}, da = keys.filter((k) => neu[k] && txt(neu[k].ts) !== txt(vorher[k] && vorher[k].ts));   // un Kasten sans LN, ou déjà posé à l'identique, n'a rien reçu
      return { nr: e.nr, ...(da.length ? { vorher: packen(Object.fromEntries(da.map((k) => [k, vorher[k]]))), danach: packen(Object.fromEntries(da.map((k) => [k, neu[k].ts]))) } : {}) }; },
    async (e, ctx, erg) => { await rechnungZurueck(erg, ctx, liste(e.baustellen).join(" · ")); }),
  "ln.ln.rechnung.rechnungAufheben": RECHNUNG_AUFHEBEN,
  "ln.ln.rechnungBestaetigen.rechnungBestaetigenMitPlan": paar((c) => ({ key: txt(c.key), nr: txt(c.nr), betrag: txt(c.betrag), baustelle: txt(c.baustelle), zrVon: txt(c.zrVon) || null, zrBis: txt(c.zrBis) || null }),
    async (e, ctx) => { if (!e.nr) throw new Error("Rechnungsnummer fehlt"); await rechnungRepository.bestaetigen({ key: e.key, nr: e.nr, betrag: zahl(e.betrag), akteur: wer(ctx), baustelle: e.baustelle, zrVon: e.zrVon, zrBis: e.zrBis }); return { key: e.key }; },
    async (e, ctx) => { await rechnungRepository.aufheben({ key: e.key, akteur: wer(ctx), baustelle: e.baustelle, grund: RUECK, nr: e.nr }); }),
  "ln.ln.rechnungBestaetigen.rechnungZuordnungZuruecksetzen": nur(G.SELBST),
  "ln.ln.rechnungBestaetigen.rechnungAufheben": RECHNUNG_AUFHEBEN,
  // ---------- Kanal ----------
  "ln.ln.kanal.kanalSenden": nur(G.IDENTITAET, 2),
  "ln.ln.kanal.kanalZuruecknehmen": nur(G.IDENTITAET, 2),
  "ln.ln.kanal.kanalPinnen": paar((c) => ({ id: txt(c.id), on: c.on !== false }),
    async (e) => { await kanalRepository.pinnen({ id: e.id, on: e.on }); return { id: e.id }; },
    async (e) => { await kanalRepository.pinnen({ id: e.id, on: !e.on }); }),
});
