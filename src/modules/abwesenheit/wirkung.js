// ============================================================
//  27.10.2026 · RELEASE 3.2 — UNE ABSENCE, UNE SUITE, QUELLE QUE SOIT LA PORTE.
//
//  Ordre du propriétaire : « prüfen et corrige également les absences, les
//  Urlaub et leur impact sur le Wochenplan et le Lohn, et partout ailleurs
//  dans l'app ».
//
//  CONSTAT. Les suites d'une absence accordée (compte d'Urlaub, libération
//  par l'Einsatzleitung, avis « Krank im Urlaub », message au Mitarbeiter)
//  vivaient en closures dans App.jsx (`Antraege`). La décision normale et la
//  saisie téléphonique les appelaient ; la Zeiterfassung (« Abwesenheit über
//  einen Zeitraum ») posait la MÊME absence `genehmigt` sans aucune d'elles :
//  le plan voyait l'absence, le Lohn la payait, le compte d'Urlaub ne
//  bougeait pas, l'Einsatzleitung n'était pas saisie, l'homme n'apprenait
//  rien. Et sa reprise effaçait l'absence sans rendre les jours.
//
//  RÈGLE. Les suites vivent ICI, une fois. Chaque porte qui fait passer une
//  absence à « genehmigt » (ou l'en fait sortir) appelle `abwesenheitWirkung`
//  avec l'état d'avant et d'après. Idempotent : le compte est gardé par
//  `antragId` (urlaubVerbuchen / urlaubStornieren), les avis par leur `id`,
//  le message par une clef dérivée de l'Antrag et du statut.
// ============================================================
import { leiseMerken } from "../zwillingFolgen/ketteLeise.js";
import { verwaltungRepository } from "../verwaltung/repository.js";
import { notificationsRepository } from "../notifications/repository.js";
import { einsaetzeImZeitraum } from "../../lib/woche.js";
import { zfMineursAn } from "../zeitbefund/zfMineurs.js";   // T41 P1 P17 (ZF-m5)
import { feiertageFuerJahr, maByName } from "../../lib/lohn.js";
import { clean } from "../../lib/format.js"; import { NACHHOLEN_TEXT, RUECK_GRUND, RUECK_TEXT, urlaubMerken } from "./urlaubNachholen1224.js"; import { wartetInSchlange } from "../../lib/ehrlicheRueckmeldung.js"; import { berlinDatum } from "../../lib/dates.js";
import { tt, ttFor } from "../../i18n.js"; import { ansichtenVon } from "../../lib/roles.js"; import { urlaubKontoZiel } from "./urlaubGenehmigung.js"; import { vorausZusatz } from "../verwaltung/urlaubVoraus1223.js";
import { KRANK_IM_URLAUB_EMPFAENGER, urlaubstageImKrank, antragStatusMeldung,
  krankMitAU } from "./logic.js";
import { urlaubFeiertageEinstellungenAn, urlaubFeiertageStand, URLAUB_FEIERTAGE_UNGELESEN_TEXT, hausFeiertageLesen, hausFeiertageErsatz } from "./urlaubFeiertageQuelle.js";   // 28.11 (lohn:urlaub_feiertage_einstellungen_1128, AUS) : réglages non lus → le DIRE

const stumm = () => {};
const tag = (x) => String(x || "").slice(0, 10);
const tagDe = (x) => (tag(x) ? berlinDatum(tag(x)) : "?");   // AUD-D05-G2-001

/** Le Mitarbeiter d'un Antrag : par `maId` d'abord, par le nom sinon. */

/** N4 (13.12, app-A MOYEN) — UNE CLOCHE TOMBÉE SE DIT. Les cloches Urlaub/Krank finissaient en
 *  `.catch(() => {})` : l'Einsatzleitung, la Verwaltung ou le Lohn n'étaient pas prévenus, et qui avait
 *  décidé n'en savait rien. Même construction que durchfuehrung/krankZurueck.js : le booléen « gesendet »,
 *  et un avertissement à l'écran (`sage`) quand l'envoi est tombé. Rend les deux rappels de `.then`. */
export const GLOCKE_WEM = { verwaltung: "die Verwaltung", lohn: "das Lohnbüro", einsatzleiter: "die Einsatzleitung" };
export function glockeNichtGesendetText(wem) { return `⚠ ${tt("Benachrichtigung an")} ${tt(wem)} ${tt("nicht gesendet — bitte direkt Bescheid geben")}`; }
export function glockeGesendet(sage, wem, id) {
  return [() => true, (e) => {
    console.warn("[abwesenheit] Glocke nicht gesendet", id, e);
    try { (sage || stumm)(glockeNichtGesendetText(wem), "warn"); } catch { /* l'avertissement ne fait jamais tomber la décision */ }
    return false;
  }];
}

export function maVonAntrag(a, sd) {
  if (!a) return null;
  const liste = (sd && sd.mitarbeiter) || [];
  return (a.maId && liste.find((x) => x && x.id === a.maId)) || maByName(sd, a.name) || null;
}

/** Les jours fériés que la maison retient sur [von, bis] — ceux qu'elle a
 *  écrits (Stammdaten → Zuschläge), le calcul fédéral sinon. */
export function feiertageZeitraum(sd, von, bis) {
  const v = tag(von), b = tag(bis || von);
  const j0 = +v.slice(0, 4), j1 = +b.slice(0, 4);
  if (!j0 || !j1 || j1 < j0) return [];
  const eigene = (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || hausFeiertageErsatz(sd) || [];   // 28.11 (lohn:urlaub_feiertage_einstellungen_1128, AUS = null) : sans state:lohnsaetze, la liste des réglages lue par urlaub_hausfeiertage_lesen
  const out = new Set();
  for (let j = j0; j <= j1 && j - j0 < 5; j++)
    for (const f of feiertageFuerJahr(eigene, j, sd)) {
      const t = tag(f);
      if (t >= v && t <= b) out.add(t);
    }
  return [...out].sort();
}

/** Un Urlaub GENEHMIGT : décompte du solde, PUIS libération demandée à
 *  l'Einsatzleitung si des Schichten sont touchées (Wortlaut 33 — le congé
 *  ne retire personne du plan tout seul). La libération est chaînée au
 *  succès de la réservation (03.09.2026 : un effet qui nomme un fait attend
 *  ce fait). `sage(text, art)` dit le résultat — un toast, ou rien. */
export async function urlaubGenehmigtWirkung(a, { data = null, akteur = null, sage = stumm, nachgeholt = false } = {}) {
  const sd = data && data.stammdaten;
  const m = maVonAntrag(a, sd);
  if (!m) { sage(tt("Mitarbeiter nicht in Stammdaten — Urlaub nicht verbucht"), "err"); return { ok: false }; }
  const bis = a.bis || a.von;
  const ersatz = urlaubFeiertageEinstellungenAn() && urlaubFeiertageStand(sd) === "ungelesen" ? await hausFeiertageLesen() : undefined;   // 28.11 (AUS : pas d appel) : qui accorde sans state:lohnsaetze lit la liste des réglages AVANT de décompter
  let r;
  try {
    // 27.10.2026 : la nature part avec la demande (« Unbezahlt frei » ne se
    // prend pas sur le solde payé), et les fériés ne sont pas des jours de congé.
    r = await verwaltungRepository.urlaubVerbuchen({ maId: m.id, ma: m, antragId: a.id, von: a.von, bis,
      art: clean(a.art) || null, feiertage: feiertageZeitraum(sd, a.von, bis),
      akteur: akteur || "Verwaltung", ...(nachgeholt ? { nachgeholt } : {}) });
  } catch (e) {
    console.warn("[urlaub] Verbuchung", e); if (urlaubMerken(a.id, e, akteur)) { if (!nachgeholt) sage(NACHHOLEN_TEXT, "warn"); return { ok: false, fehler: e, wartet: true }; }   // 24.12 (fix:urlaub_nachholen_1224) : refait seul au retour du serveur
    sage("Urlaubstage konnten NICHT vom Konto abgezogen werden", "err");
    return { ok: false, fehler: e };
  }
  const zwischen = (text, art) => { if (!leiseMerken(a.id, text, art)) sage(text, art); };   // mitten in « Genehmigen und Ersatz übernehmen » : ein Druck, eine Meldung
  if (r.tage > 0) (r.kontoNeu ? sage : zwischen)(r.kontoNeu ? `🏖 ${r.tage} ${tt("Urlaubstag(e) gezählt — Urlaubskonto neu angelegt, Anspruch fehlt")}` : `🏖 ${r.tage} ${tt("Urlaubstag(e) vom Konto abgezogen")}${vorausZusatz(r.konto, a.id)}`, r.kontoNeu && !wartetInSchlange("state:verwaltung") ? "warn" : undefined);   // BA06-B5 (M1.ba-03b) : sans compte, le compte est CRÉÉ (verwaltung rend kontoNeu) — l'écran dit la vérité
  // n°217 : deux Anträge chevauchants — les jours déjà comptés ne se
  // recomptent pas, et l'écran le DIT au lieu de se taire.
  else if (r.schonGedeckt) zwischen(`🏖 ${tt("Tage schon durch anderen Urlaub gezählt — 0 abgezogen")}`, "warn");
  const betroffen = data ? einsaetzeImZeitraum(data, a.name, a.von, bis) : [];
  if (betroffen.length) {
    verwaltungRepository.einsatzFreigabeAnfordern({ antragId: a.id, maId: m.id, maName: a.name,
      von: a.von, bis, schichten: betroffen }).catch((e) => console.warn("[urlaub] Freigabe", e));
    // 04.11.2026 · AUD-D05-G2-001 — DEUX CLOCHES POUR UNE AFFAIRE : celle-ci
    // (`urlaub-frei:`) puis celle de la saisine (`einsatz-freigabe:`,
    // verwaltung/repository.js) sonnaient à deux secondes d'écart chez
    // l'Einsatzleitung. Même identifiant que la saisine : la seconde remplace
    // la première (« une cloche par affaire »). Dates TT.MM.JJJJ, comme l'écran.
    notificationsRepository.sende({ an: "dispo:einsatzleiter", typ: "urlaub_freigabe",
      prioritaet: "wichtig", id: "einsatz-freigabe:" + a.id,
      titel: tt("Urlaub genehmigt — Einsatz freigeben?"),
      text: `${a.name}: ${betroffen.length} ${tt("geplante Schicht(en) betroffen")} (${tagDe(a.von)} – ${tagDe(bis)}).`,
      ziel: { view: "abwesenheiten" } }).then(...glockeGesendet(sage, "die Einsatzleitung", "einsatz-freigabe:" + a.id));
    zwischen(`⚠ ${betroffen.length} ${tt("geplante Schicht(en) — Einsatzleitung muss freigeben")}`, "warn");
  }
  const ungelesen = urlaubFeiertageEinstellungenAn() && urlaubFeiertageStand(sd) === "ungelesen" && ersatz === null && !r.schonGebucht && !r.nichtAngerechnet;   // 28.11 (AUS = rien) : la lecture des réglages a ÉCHOUÉ, le décompte a pris le calendrier codé — on le dit
  if (ungelesen) sage(`⚠ ${tt(URLAUB_FEIERTAGE_UNGELESEN_TEXT)}`, "warn");
  return { ok: true, tage: r.tage, schonGedeckt: !!r.schonGedeckt, schichten: betroffen.length, ...(ungelesen ? { feiertageUngelesen: true } : {}) };
}

/** n°111 — un Krank confirmé PAR-DESSUS un congé accordé : Verwaltung et
 *  Lohn sont prévenus (l'id porte le destinataire, n°60). 27.10.2026 : le
 *  texte dit ce que le compte fait VRAIMENT — avec AU le jour revient au
 *  solde (§ 9 BUrlG, l'ordre du 27.10), sans AU il reste un jour d'Urlaub
 *  jusqu'à ce que l'AU arrive. */
export function krankImUrlaubWirkung(a, { antraege = [], sage = stumm } = {}) {
  const jours = urlaubstageImKrank(antraege || [], a);
  const tage = jours.length;
  if (!tage) return { tage: 0 };
  const von = tag(a.von), bis = tag(a.bis || a.von);
  const au = krankMitAU(a);
  const txt = `${a.name}: ${tage} ${tt("Urlaubstag(e) fallen in eine Krankmeldung")} (${tagDe(von)} – ${tagDe(bis)}). `
    + (au ? tt("AU liegt vor — die Tage gehen aufs Urlaubskonto zurück.")
      : tt("Ohne AU zählen sie weiter als Urlaub — sobald die AU vorliegt, gehen sie aufs Konto zurück."));
  for (const rolle of KRANK_IM_URLAUB_EMPFAENGER)
    notificationsRepository.sende({ an: "dispo:" + rolle, typ: "krank_im_urlaub",
      prioritaet: "wichtig", id: `krank-im-urlaub:${rolle}:${a.id}${au ? ":au" : ""}`,
      titel: tt("Krank im genehmigten Urlaub — Urlaubskonto prüfen"),
      text: txt, ...(urlaubKontoZiel(ansichtenVon(rolle)) ? { ziel: urlaubKontoZiel(ansichtenVon(rolle)) } : {}) }).then(...glockeGesendet(sage, GLOCKE_WEM[rolle] || rolle, "krank-im-urlaub:" + rolle));   // 18-H3 (W1-e) : die Glocke zeigt je Rolle auf einen Schirm, den die Rolle öffnen kann — sonst auf keinen (Zug r363.4s : seit QCM B7, `60220d982`, hat auch Lohn „Urlaub“ im Menü ; die Wahl trifft `urlaubKontoZiel`, nicht eine feste Liste)
  sage(`⚠ ${tage} ${tt("Urlaubstag(e) fallen in eine Krankmeldung — Urlaubskonto prüfen")}`, "warn");
  return { tage, au };
}

/** 06.11.2026 · ZF-05 (audit Zeiterfassung) — UN KRANK SAISI AU BUREAU NE SONNAIT PAS CHEZ L'EINSATZLEITUNG.
 *  Le MA qui se déclare lui-même sonne `dispo:einsatzleiter` en « kritisch » (App.jsx, `antrag:<id>`) ;
 *  le même Krank pris au téléphone et accordé sur-le-champ ne sonnait nulle part, alors qu'il faut
 *  remplacer l'homme (Wortlaut, grand scénario n°3). Un Krank accordé qui touche des Schichten
 *  planifiées sonne donc l'Einsatzleitung, sous le MÊME identifiant que la Krankmeldung du MA :
 *  une Krankmeldung déjà sonnée est remplacée, jamais doublée (une cloche par affaire). */
export function krankGeplantWirkung(a, { data = null, sage = stumm } = {}) {
  const bis = a.bis || a.von;
  const betroffen = data && a.name ? einsaetzeImZeitraum(data, a.name, a.von, bis) : [];
  if (!betroffen.length) return { schichten: 0 };
  notificationsRepository.sende({ an: "dispo:einsatzleiter", typ: "antrag_neu", prioritaet: "kritisch",
    id: "antrag:" + a.id, titel: "Neu: Krankmeldung",
    text: `${a.name}: ${betroffen.length} ${tt("geplante Schicht(en) betroffen")} (${tagDe(a.von)} – ${tagDe(bis)}).`,
    ziel: { view: "antr" } }).then(...glockeGesendet(sage, "die Einsatzleitung", "antrag:" + a.id));
  sage(`⚠ ${betroffen.length} ${tt("geplante Schicht(en) betroffen")}`, "warn");
  return { schichten: betroffen.length };
}

/** T41 · P1 P17 · ZF-m5 (coord/zf-mineurs, audit Zeiterfassung ; sous read_from["zeit:zf_mineurs"]) — le
 *  pendant de `krankGeplantWirkung` : un Krank accordé qui SORT de « genehmigt » (effacé, storniert, repris)
 *  rend la personne disponible pour ses Schichten planifiées. L'Einsatzleitung l'apprend sous le MÊME
 *  identifiant (`antrag:<id>`) : la cloche « kritisch » de la Krankmeldung est remplacée, jamais laissée seule
 *  à dire le contraire. AUS : rien (aujourd'hui). */
export function krankZurueckWirkung(a, { data = null, sage = stumm } = {}) {
  if (!zfMineursAn()) return { schichten: 0, aus: true };
  const bis = a.bis || a.von;
  const betroffen = data && a.name ? einsaetzeImZeitraum(data, a.name, a.von, bis) : [];
  if (!betroffen.length) return { schichten: 0 };
  notificationsRepository.sende({ an: "dispo:einsatzleiter", typ: "antrag_neu", prioritaet: "wichtig",
    id: "antrag:" + a.id, titel: tt("Krankmeldung zurückgenommen — wieder verfügbar"),
    text: `${a.name}: ${betroffen.length} ${tt("geplante Schicht(en) betroffen")} (${tagDe(a.von)} – ${tagDe(bis)}).`,
    ziel: { view: "antr" } }).then(...glockeGesendet(sage, "die Einsatzleitung", "antrag:" + a.id));
  sage(`${betroffen.length} ${tt("geplante Schicht(en) betroffen")}`, "warn");
  return { schichten: betroffen.length };
}

/** Un Urlaub qui SORT de « genehmigt » (storniert, abgelehnt, wieder offen,
 *  repris par la Zeiterfassung) : les jours reviennent au compte, la
 *  libération en attente devient « hinfällig ». Rend la phrase à dire —
 *  jamais avant de savoir (A7, 02.09.2026). */
export async function urlaubStornoWirkung(a, { data = null, akteur = null, grund = "", korrektur = null, kuerzung = null } = {}) {
  const m = maVonAntrag(a, data && data.stammdaten);
  if (!m) return { ok: false, tage: 0,
    satz: "Antrag storniert — kein Mitarbeiter zu diesem Namen: Konto NICHT geändert" };
  try {
    const r = await verwaltungRepository.urlaubStornieren({ maId: m.id, ma: m, antragId: a.id,
      akteur: akteur || "Verwaltung", grund: clean(grund) || "Antrag storniert — Urlaub zurückgebucht",
      korrektur: korrektur && clean(korrektur.grund) ? korrektur : null, ...(kuerzung ? { kuerzung } : {}) });
    return { ok: true, tage: r.tage || 0, satz: r.tage > 0
      ? `Antrag storniert — Tage zurückgebucht: ${r.tage}`
      : "Antrag storniert — 0 Tage zurückgebucht (nichts war abgezogen)" };
  } catch (e) {
    console.warn("[urlaub] Storno", e); if (urlaubMerken(a.id, e, akteur, m.id)) return { ok: false, tage: 0, fehler: e, wartet: true, satz: kuerzung ? `Urlaub verkürzt. ${RUECK_TEXT}` : "Antrag storniert — Urlaubstage kommen von allein zurück" };   // 24.12 (fix:urlaub_nachholen_1224) : rendu seul au retour du serveur
    return { ok: false, tage: 0, fehler: e, satz: "Antrag storniert — Konto NICHT geändert" };
  }
}

/** 12.11.2026 · T06 (M1.ba-02) — UNE ÄNDERUNG ACCEPTÉE SUR UN URLAUB ACCORDÉ :
 *  le solde suit tout seul (règle du propriétaire : il baisse ou remonte avec
 *  les demandes approuvées), par les MÊMES portes que le storno et l'accord.
 *  storno → `urlaubStornoWirkung` (les jours reviennent) ; kuerzen → storno de
 *  l'entrée, puis `urlaubVerbuchen` des jours qui restent (même antragId).
 *  Rend { ok, zurueck, neu, delta, satz } — `delta` = jours rendus au solde. */
export async function urlaubAenderungWirkung(alt, neu, { data = null, akteur = null } = {}) {
  const grund = neu && neu.aenderung && neu.aenderung.grund ? "Änderung angenommen — " + clean(neu.aenderung.grund) : "Änderung angenommen";
  const rest = neu && neu.status !== "storniert" ? { von: neu.von, bis: neu.bis || neu.von } : null;
  const s = await urlaubStornoWirkung(alt, { data, akteur, grund, kuerzung: rest });
  if (!s.ok) return { ok: false, zurueck: 0, neu: 0, delta: 0, satz: s.satz, ...(s.wartet ? { wartet: true } : {}) };
  if (!neu || neu.status === "storniert") return { ok: true, zurueck: s.tage, neu: 0, delta: s.tage, satz: s.satz };
  const sd = data && data.stammdaten;
  const m = maVonAntrag(alt, sd);
  try {
    const r = await verwaltungRepository.urlaubVerbuchen({ maId: m.id, ma: m, antragId: alt.id, von: neu.von, bis: neu.bis || neu.von,
      art: clean(alt.art) || null, feiertage: feiertageZeitraum(sd, neu.von, neu.bis || neu.von), akteur: akteur || "Verwaltung" });
    // A3-PERSONAL (23.12.2026) : la libération encore ouverte est tombée avec l'ancienne période. Les Schichten des jours
    // qui restent en demandent une neuve ; une libération déjà tranchée reste telle quelle (la porte la rend sans l'écrire).
    const betroffen = data ? einsaetzeImZeitraum(data, alt.name, neu.von, neu.bis || neu.von) : [];
    if (betroffen.length) await verwaltungRepository.einsatzFreigabeAnfordern({ antragId: alt.id, maId: m.id, maName: alt.name,
      von: neu.von, bis: neu.bis || neu.von, schichten: betroffen }).catch((e) => console.warn("[urlaub] Freigabe nach Kürzung", e));
    const d = (s.tage || 0) - (r.tage || 0);
    return { ok: true, zurueck: s.tage || 0, neu: r.tage || 0, delta: d,
      satz: `Urlaub verkürzt — ${d} ${tt("Urlaubstag(e) zurückgebucht")}` };
  } catch (e) {
    console.warn("[urlaub] Änderung · Verbuchung", e); const wartet = urlaubMerken(alt.id, e, akteur);
    return { ok: false, zurueck: s.tage || 0, neu: 0, delta: s.tage || 0, fehler: e,
      satz: wartet ? `Urlaub verkürzt. ${NACHHOLEN_TEXT}` : "Urlaub verkürzt — die verbleibenden Tage konnten NICHT neu verbucht werden" };
  }
}

/** Le retour du serveur (urlaubNachholen1224.js) : le congé annulé ou raccourci pendant la panne, par les mêmes portes. */
export async function urlaubZurueckNachholen({ id, maId, antrag = null, neu = null }, { data = null, akteur = null, sage = () => stumm } = {}) {
  const m = (((data && data.stammdaten) || {}).mitarbeiter || []).find((x) => x && x.id === maId), a = { ...(antrag || {}), id, maId, name: (antrag && antrag.name) || (m && m.name) || "" };
  const r = neu ? await urlaubAenderungWirkung(a, neu, { data, akteur }) : await urlaubStornoWirkung(a, { data, akteur, grund: RUECK_GRUND });
  if (!r.wartet && (!r.ok || r.tage > 0 || neu)) sage(a.name)(r.ok || !r.fehler || neu ? r.satz : "Rückbuchung fehlgeschlagen — das Konto wurde NICHT geändert", r.ok ? undefined : "err");
  return r;
}

/** Le message au Mitarbeiter — DANS sa poche (state:msgs), une fois par
 *  Antrag et par statut : la clef est dérivée, un second passage ne double
 *  rien. `herkunft` : "telefon" | "zeiterfassung" | "entscheidung". */
export function maNachricht(a, status, { sd = null, von = "Disposition", herkunft = "entscheidung",
  grund = "", label = null, jetzt = null, schluessel = null, mitGrund = false } = {}) {
  if (!a) return null;
  const m = maVonAntrag(a, sd);
  const L = (m && m.sprache) || "de";
  const lbl = label || (a.typ === "krank" ? "Krankmeldung (AU)" : a.typ === "urlaub" ? "Urlaub / Abwesenheit" : "Antrag");
  // 23.12.2026 : das ganze Büro liest den Chat — der Grund eines Stornos steht im Antrag, nicht in der Nachricht (`mitGrund` : die Glocke, die nur die Person bekommt).
  // Die Rückfrage bleibt ganz : ihre Frage IST die Nachricht.
  const grundTeil = !grund ? "" : mitGrund ? " · " + grund : " — " + ttFor(L, "Grund steht im Antrag");
  let text;
  if (herkunft === "telefon" || herkunft === "zeiterfassung")
    text = (status === "genehmigt" ? "✅ " : "⏳ ") + ttFor(L, lbl) + " — "
      + ttFor(L, status !== "genehmigt" ? "erfasst, wartet auf Entscheidung"
        : herkunft === "telefon" ? "telefonisch erfasst" : "vom Büro erfasst");
  else {
    const sm = antragStatusMeldung(status);
    text = sm.zeichen + " " + ttFor(L, lbl) + " — " + ttFor(L, sm.label)
      + ((status === "rueckfrage" || status === "storniert") && grund ? (status === "rueckfrage" ? " · " + grund : grundTeil) : "");
  }
  if (herkunft === "zeiterfassung" && status !== "genehmigt" && status !== "eingereicht")
    text = "↩ " + ttFor(L, lbl) + " — " + ttFor(L, "storniert") + grundTeil;
  // 04.11.2026 · AUD-D07-G2-008 / AUD-D06-G2-004 — l'expéditeur est une
  // fonction ou une personne, jamais l'adresse de connexion du compte (donnée
  // de compte, pas un nom) ; et le message dit QUELS jours (TT.MM.JJJJ).
  const absender = /@/.test(String(von || "")) ? "Disposition" : (von || "Disposition");
  const zeitraum = a.von ? ` · ${tagDe(a.von)}${tag(a.bis) && tag(a.bis) !== tag(a.von) ? " – " + tagDe(a.bis) : ""}` : "";
  return { id: `abw:${a.id}:${schluessel || status}`, maId: m ? m.id : a.name, name: a.name, from: "dispo",
    von: absender, topic: "allgemein", text: text + zeitraum, ts: jetzt || new Date().toISOString(), rd: false, rm: false };
}

/** Pose le message s'il n'y est pas déjà — même clef, même message. */ /* P095-F2 (revue 1111) : `setMsgs` rend le verdict de `spiegelSchreiben` ; `false` = refusé (un autre poste était plus rapide), rien n'est écrit. On rejoue tout de suite, puis deux fois avec un délai, sur la liste fraîche — détaché : l'appelant n'attend pas. */ const nachrichtSicher = (setMsgs, msg, versuch = 0) => { const weiter = (ok) => { if (ok !== false || versuch >= 2) return; setTimeout(() => nachrichtSicher(setMsgs, msg, versuch + 1), versuch === 0 ? 0 : 400); }; try { Promise.resolve(setMsgs((alt) => nachrichtEinfuegen(alt, msg))).then(weiter, () => weiter(false)); } catch { weiter(false); } };
export function nachrichtEinfuegen(liste, msg) {
  const l = Array.isArray(liste) ? liste : [];
  if (!msg || l.some((x) => x && x.id === msg.id)) return l;
  return [...l, msg];
}

/** Ce qui change dans le statut « en vigueur » entre deux états d'un même
 *  Antrag — `null` pour « n'existe pas ». */
export function abwesenheitUebergang(vorher, nachher) {
  const war = !!(vorher && vorher.status === "genehmigt");
  const ist = !!(nachher && nachher.status === "genehmigt");
  if (!war && ist) return "an";
  if (war && !ist) return "ab";
  return null;
}

/** LA SUITE UNIQUE. Toute porte qui change l'état d'une absence l'appelle,
 *  avec l'Antrag d'avant et d'après (`null` = absent / effacé).
 *    data     : { stammdaten, weeks } — le Mitarbeiter, les Schichten touchées
 *    antraege : la liste APRÈS le geste (Krank im Urlaub la lit)
 *    setMsgs  : l'écrivain de state:msgs, s'il y en a un (fonction ancien→neu)
 *    nachricht: false pour une porte qui écrit déjà son propre message
 *  Rend { uebergang, urlaub, krank, storno }. */
export async function abwesenheitWirkung({ vorher = null, nachher = null, data = null,
  antraege = [], akteur = null, sage = stumm, setMsgs = null, herkunft = "entscheidung",
  grund = "", nachricht = true, label = null, schluessel = null, korrektur = null } = {}) {
  const a = nachher || vorher;
  const ue = abwesenheitUebergang(vorher, nachher);
  const out = { uebergang: ue, urlaub: null, krank: null, storno: null };
  if (!a) return out;
  if (ue === "an" && a.typ === "urlaub")
    out.urlaub = await urlaubGenehmigtWirkung(a, { data, akteur, sage });
  if (ue === "an" && a.typ === "krank") {
    out.krank = krankImUrlaubWirkung(a, { antraege, sage });
    out.krankSchichten = krankGeplantWirkung(a, { data, sage });
  }
  if (ue === "ab" && a.typ === "krank")
    out.krankZurueck = krankZurueckWirkung(a, { data, sage });   // T41 P1 P17 ZF-m5 (AUS : { schichten: 0, aus: true }, aucune cloche)
  if (ue === "ab" && a.typ === "urlaub") {
    out.storno = await urlaubStornoWirkung(a, { data, akteur, grund, korrektur });
    if (!out.storno.ok) sage(out.storno.wartet ? RUECK_TEXT : out.storno.fehler
      ? "Rückbuchung fehlgeschlagen — das Konto wurde NICHT geändert" : out.storno.satz, out.storno.wartet ? "warn" : "err");
  }
  if (a.typ === "krank" || a.typ === "urlaub") {   // Z5 23.12 : le conducteur absent — ses passagers l'apprennent (AUS : null)
    const { fahrerAbwesendFolge, fahrerNachWiederoeffnen, fahrerWiederOffen } = await import("../fahrgemeinschaft/fahrerAbwesend1223.js");
    const weg = ue || (fahrerNachWiederoeffnen(vorher, nachher) ? "ab" : fahrerWiederOffen(vorher, nachher) ? "frage" : null);
    if (weg) out.fahrer = await fahrerAbwesendFolge(weg, nachher || { ...a, status: "storniert" }, { sage });
  }
  if (ue === "an" && (a.typ === "krank" || a.typ === "urlaub")) {   // T3 24.12 : le plan de rechange, rejoué et proposé tout de suite (zwilling:nacht_probe_1224 AUS : false, rien n'est chargé)
    const { ausfallSofort } = await import("../zwillingNacht/sofortTor.js"); out.ersatzplan = ausfallSofort(a);
  } else if (ue === "ab" && (a.typ === "krank" || a.typ === "urlaub")) (await import("../zwillingNacht/sofortTor.js")).ausfallVorbei(a);   // 26.12 : retirée, sa carte « Ersatzplan für … » se ferme (team:wily_alles_1226 AUS : false)
  if (a.typ === "nachmeldung" || a.typ === "reklamation") {   // M3 L2 vague 2 (C09) : la tâche de la suite, sous zeit:meldung_folge_1130 (AUS : null, rien n'est posé)
    const { zeitMeldungFolgeNachEntscheid } = await import("../zeitMeldung/folge.js");
    out.zeitMeldungFolge = await zeitMeldungFolgeNachEntscheid({ vorher, nachher, glocke: notificationsRepository });
  }
  if (nachricht && typeof setMsgs === "function") {
    const msg = maNachricht(a, nachher ? nachher.status : "storniert",
      { sd: data && data.stammdaten, von: akteur || "Disposition", herkunft, grund, label, schluessel });
    if (msg) nachrichtSicher(setMsgs, msg);   // P095-F2 : une écriture refusée (collision) est rejouée sur la liste fraîche — clef dérivée, rien ne double
    // AUD-D06-G2-004 — la décision arrivait SEULEMENT dans le chat : ni
    // cloche ni push chez le demandeur. La cloche part vers `ma:<id>` (l'adresse
    // de la maison), une par Antrag et par statut (id déterministe : un second
    // passage ne double rien). Best-effort : le message est déjà posé.
    if (msg && herkunft === "entscheidung" && msg.maId && msg.maId !== a.name) {
      const glocke = maNachricht(a, nachher ? nachher.status : "storniert", { sd: data && data.stammdaten, herkunft, grund, label, schluessel, mitGrund: true });
      notificationsRepository.sende({ an: "ma:" + msg.maId, typ: nachher && nachher.status === "rueckfrage" ? "antrag_rueckfrage" : "antrag_entschieden",
        prioritaet: nachher && ["abgelehnt", "rueckfrage"].includes(nachher.status) ? "wichtig" : "normal",
        id: msg.id, titel: glocke.text.split(" · ")[0], text: glocke.text,
        ziel: { tab: "antr" } }).catch(() => {});   // la cloche va au Mitarbeiter (ma:<id>) : son onglet « antr », pas une vue Dispo inexistante
    }
  }
  return out;
}

/** Les fériés des années qu'un compte d'Urlaub a réservées — ce que
 *  `belegteTageAusFakten` doit voir pour ne pas compter un férié comme un jour
 *  de congé pris (réservations d'avant le 27.10, qui en portaient encore). */
export function feiertageFuerKonto(sd, konto) {
  const jahre = Object.values((konto && konto.gebuchteAntraege) || {})
    .flatMap((e) => [tag(e && e.von).slice(0, 4), tag(e && (e.bis || e.von)).slice(0, 4)])
    .filter((j) => /^\d{4}$/.test(j)).map(Number);
  if (!jahre.length) return [];
  return feiertageZeitraum(sd, `${Math.min(...jahre)}-01-01`, `${Math.max(...jahre)}-12-31`);
}
