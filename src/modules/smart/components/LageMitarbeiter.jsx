// ============================================================
//  SMART v2 · LOT B — LA LAGE DU MITARBEITER, À L'ÉCRAN.
//  (Concept V2 §2.3 dernier alinéa : « la Sakra-Mappe en est la moitié, les
//  trois horizons et les sept comptes en sont l'autre moitié ».)
//
//  CE COMPOSANT NE CALCULE RIEN : `lib/smart/lageMitarbeiter.js` rend les
//  horizons et les comptes, et la TABLE des sept dimensions (mot, signe,
//  phrase) vient de l'hôte par la prop `dimensionen` — c'est la table unique
//  de `lib/smart/dimensionen.js`. Une dimension absente de la table s'écrit
//  par son identifiant, et ne s'invente pas de mot.
//
//  UN NOMBRE N'EST PAS DANS LA PHRASE : le mot se traduit, le nombre se pose
//  à côté. SIM5 T10 : un instrument SANS SOURCE MA ne se montre PAS ici.
//
//  ANCRES : lage-ma, lage-ma-stumm, lage-ma-horizont (data-horizont),
//  lage-ma-punkt, lage-ma-nachweis, lage-ma-dimension (data-dimension),
//  lage-ma-dimension-oeffnen.
//
//  r363.8 · 01.11.2026 — DIE STARTSEITE, WARM (K1-BAU-START ; Inhaber 01.11. :
//  « L'accueil dans l'application doit être chaleureux… qui donne envie »).
//  Über « Deine Lage » steht eine Begrüßung : Datum mit Tageszeit, « Schön,
//  dass du da bist » mit dem Vornamen, die nächste Schicht (ein Tipp öffnet
//  den Plan, wenn das Hôte `onPlan` gibt) und was heute offen ist. Nur was
//  `lageMitarbeiter` schon gelesen hat ; ohne Plan sagt die Kachel nichts
//  Erfundenes. Ancres : start.ma, start.ma.naechste, start.ma.heute.
//
//  design/lage-real · 03.11.2026 — Inhaber : « des chiffres qui ne veulent rien
//  dire dans le concret … on doit facilement se repérer ». Der Empfang des MA
//  sagt jetzt : WO er als Nächstes arbeitet (Baustelle, Tag, von–bis, wie
//  lange noch, bestätigt oder nicht), WAS er jetzt tun soll (Schicht
//  bestätigen, Punkte der Mappe für heute, ablaufende Nachweise — jede Zeile
//  mit ihrer Tür) und SEINE nächsten 7 Tage als Leiste. « Deine Lage »
//  (Horizonte, Dimensionen) bleibt unverändert, zum Aufklappen. Ancres neu :
//  start.ma.countdown, start.ma.tun, start.ma.woche, start.ma.tag, start.ma.mehr.
// ============================================================
import { tt } from "../../../i18n.js"; import { anzeigeTag } from "../../../lib/dates.js"; import PushEinladung from "../../notifications/components/PushEinladung.jsx";   // 03.11. : die Einladung zu den Benachrichtigungen
import { LAGE_STAND, OHNE_QUELLE } from "../../../lib/smart/lageMitarbeiter.js"; import { isoDay, dayDate } from "../../../lib/dates.js";   // AUDIT2-1113 A2-outils-11 (posé sur une ligne existante)
import { vorname, grussFuer } from "../../../lib/assistent/lesart.js";
import { startDatum, startNaechste, startStand, startKw } from "../../../lib/smart/startseite.js";
import { maCountdown, maWoche } from "../../../lib/smart/startTag.js";
import StartIcon from "./StartIcon.jsx"; import MaAbend from "../profil/MaAbend.jsx";   /* S3-PROFILE (23.12) : josan:zwilling_eins_1223 */ import { lesbarAn, maLageGelesen } from "../../../lib/lesbarErledigt1215.js";
import { ZU_ART } from "../../../lib/sakra-mappe.js";
// 07.11.2026 · LAUF 4 · fenêtre MA (maquette v22) : héros du jour + check-in, liste groupée, semaine Mo–So,
// « Neu in Team », « Alles zur Schicht ». Sans `heuteQuellen` (bancs, Dispo), l'écran d'avant reste tel quel.
import HeuteHeld from "../../maHeute/components/HeuteHeld.jsx";
import { AufgabenListe, HeuteAufgabenQuellen } from "../../maHeute/components/HeuteAufgaben.jsx";
import { HeuteWoche, AllesZurSchicht } from "../../maHeute/components/HeuteKarten.jsx";
import HeuteFreiQuellen from "../../maHeute/components/HeuteFreiQuellen.jsx";
import { heuteSchichten, heuteHauptSchicht, schichtPhase, wocheMoSo, ohneHomonymSchichten } from "../../maHeute/logic.js";
import FuerDichPlatz from "../../maHeute/components/FuerDichPlatz.jsx";
import NeuInTeamQuellen from "../../maHeute/components/NeuInTeamQuellen.jsx"; import MeinZwillingPlatz from "../../maHeute/components/MeinZwillingPlatz.jsx";   // K2 05.12 : Mein digitaler Zwilling au repli « ma.heute=alt » (zwilling:mein_zwilling_ma_1205 ; AUS : null), posé sur une ligne existante

const MAX_PUNKTE = 3;

function Horizont({ h }) {
  const offen = h.stand === LAGE_STAND.OFFEN;
  return (
    <li className={"lma-h" + (offen ? " lma-h-offen" : "")} data-anker="lage-ma-horizont" data-horizont={h.id}>
      <span className="lma-h-t">{tt(h.wort)}</span>
      {h.stand === LAGE_STAND.NICHT_GELESEN
        ? <em className="lma-leer">{tt("nicht gemessen")}</em>
        : h.stand === LAGE_STAND.LEER
          ? <span className="lma-leer">{tt("Nichts offen")}</span>
          : <>
            <span className="lma-zahlen">
              <span><b>{h.schichten}</b> {tt(h.schichten === 1 ? "Schicht" : "Schichten")}</span>
              {h.kompass.gelesen || h.unbestaetigt
                ? <span data-anker="lage-ma-offen"><b>{h.offen ?? h.kompass.punkte.length}</b> {tt("offen")}</span>
                : null}
              {h.kompass.gelesen ? null : <em>{tt("Kompass")} · {tt("nicht gemessen")}</em>}
              {h.nachweise.gelesen
                ? (h.nachweise.liste.length
                  ? <span><b>{h.nachweise.liste.length}</b> {tt(h.nachweise.liste.length === 1 ? "Nachweis läuft ab" : "Nachweise laufen ab")}</span>
                  : null)
                : <em>{tt("Vorschau")} · {tt("nicht gemessen")}</em>}
            </span>
            {h.kompass.punkte.length
              ? <ul className="lma-punkte">
                {h.kompass.punkte.slice(0, MAX_PUNKTE).map((p) => (
                  <li key={p.id} data-anker="lage-ma-punkt" data-regel={p.regel}>
                    <span aria-hidden="true">{p.ic || "•"}</span> {tt(p.text || "")}
                    {p.baustelle ? <span className="lma-ort">{" · "}{p.baustelle}</span> : null}
                  </li>))}
                {h.kompass.punkte.length > MAX_PUNKTE
                  ? <li className="lma-mehr">+{h.kompass.punkte.length - MAX_PUNKTE}</li> : null}
              </ul>
              : null}
            {h.nachweise.liste.length
              ? <ul className="lma-punkte">
                {h.nachweise.liste.slice(0, MAX_PUNKTE).map((d, i) => (
                  <li key={(d && d.id) || i} data-anker="lage-ma-nachweis">
                    <span aria-hidden="true">🔭</span> {tt((d && d.stueck && d.stueck.name) || "Nachweis")}
                    {d && d.stueck && d.stueck.gueltigBis
                      ? <span className="lma-ort">{" · "}{tt("gültig bis")} {anzeigeTag(d.stueck.gueltigBis)}</span>
                      : <span className="lma-ort">{" · "}{tt("Datum unbekannt")}</span>}
                  </li>))}
              </ul>
              : null}
          </>}
    </li>
  );
}


/** design/lage-real · 03.11. — der Empfang des Mitarbeiters : wo er heute
 *  hinmuss, wann, was er jetzt tun soll, und seine Woche auf einen Blick. */
/** « 22.10. » aus « 2026-10-22 » (Ortszeit, mittags : kein Sprung über Mitternacht). */
const kurzDatum = (iso) => { const d = new Date(`${iso}T12:00:00`); return Number.isNaN(d.getTime()) ? (iso || "") : d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" }); };

/** Zur Stelle derselben Seite rollen (die Mappe und die LN-Warnung stehen darunter). */
const zeige = (sel) => () => {
  try { const el = typeof document !== "undefined" ? document.querySelector(sel) : null; if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch { /* nichts */ }
};

function Begruessung({ lage, name, jetzt, onPlan, onDimension, zurUnterschrift = null, lnFehlt = null, q = null }) {
  const zeit = jetzt instanceof Date && !Number.isNaN(jetzt.getTime()) ? jetzt : new Date();
  const vn = vorname(name);
  const n = lage ? startNaechste(lage, zeit) : null;
  const roh = lage && lage.naechste ? lage.naechste : null;
  const planGelesen = !!(lage && lage.stand !== LAGE_STAND.NICHT_GELESEN);
  const cd = roh && roh.start ? maCountdown(roh.start, roh.ende, zeit) : null;
  const woche = planGelesen ? maWoche(lage.schichten, zeit) : null;
  const hz = lage && Array.isArray(lage.horizonte) ? lage.horizonte : [];
  const hHeute = hz.find((h) => h && h.id === "heute") || null;
  const hWoche = hz.find((h) => h && h.id === "woche") || null;
  const hMonat = hz.find((h) => h && h.id === "monat") || null;
  const nachts = zeit.getHours() < 5 || zeit.getHours() >= 18;
  // WAS JETZT ZU TUN IST — nur aus Gelesenem, jede Zeile mit ihrer Tür.
  const tun = [];
  if (roh && roh.unbestaetigt) tun.push({ id: "bestaetigen", ic: "haken", ton: "gelb", verb: "Schicht bestätigen",
    sub: [roh.baustelle, n ? n.wochentag : null].filter(Boolean).join(" · "), tuer: onPlan });
  const rohInWoche = !!(roh && hWoche && (!roh.monday || roh.tag == null || !hWoche.von || isoDay(dayDate(roh.monday, roh.tag)) >= hWoche.von)); const weitere = hWoche && hWoche.stand !== LAGE_STAND.NICHT_GELESEN ? (hWoche.unbestaetigt || 0) - (roh && roh.unbestaetigt && rohInWoche ? 1 : 0) : 0;
  if (weitere > 0) tun.push({ id: "weitere", ic: "kalender", ton: "gelb", verb: weitere === 1 ? "Weitere Schicht bestätigen" : "Weitere Schichten bestätigen",
    zahl: weitere, sub: tt("Nächste 7 Tage"), tuer: onPlan });
  // Was die Mappe schon gelesen hat : Dokumente, die ER jetzt unterschreiben
  // kann, und vergangene Schichten ohne Leistungsnachweis (lnFehltFuerMa).
  const zuListe = zurUnterschrift && zurUnterschrift.gemessen && Array.isArray(zurUnterschrift.liste)
    ? zurUnterschrift.liste.filter((d) => d && d.art === ZU_ART.UNTERSCHREIBEN) : [];
  if (zuListe.length) tun.push({ id: "unterschreiben", ic: "dokument", ton: "gelb",
    verb: zuListe.length === 1 ? "Dokument unterschreiben" : "Dokumente unterschreiben", zahl: zuListe.length > 1 ? zuListe.length : null,
    sub: [tt(zuListe[0].wort || "Dokument"), zuListe[0].baustelle].filter(Boolean).join(" · "), tuer: zeige('[data-anker="sakra-mappe-zur-unterschrift"]') });
  if (Array.isArray(lnFehlt) && lnFehlt.length) tun.push({ id: "ln", ic: "dokument", ton: "rot",
    verb: lnFehlt.length === 1 ? "Leistungsnachweis hochladen" : "Leistungsnachweise hochladen", zahl: lnFehlt.length > 1 ? lnFehlt.length : null,
    sub: [lnFehlt[0].baustelle, kurzDatum(lnFehlt[0].datum)].filter(Boolean).join(" · "), tuer: zeige(".warn-gross") });
  if (hHeute && hHeute.kompass && hHeute.kompass.gelesen) {
    for (const p of hHeute.kompass.punkte.slice(0, 3)) tun.push({ id: "k-" + p.id, ic: "liste", ton: "info", verb: p.text || "", sub: p.baustelle || "", tuer: onPlan });
  }
  if (hMonat && hMonat.nachweise && hMonat.nachweise.gelesen && hMonat.nachweise.liste.length) {
    const l = hMonat.nachweise.liste;
    const d0 = l[0] && l[0].stueck ? l[0].stueck : {};
    tun.push({ id: "nachweise", ic: "dokument", ton: "rot", verb: l.length === 1 ? "Nachweis erneuern" : "Nachweise erneuern", zahl: l.length > 1 ? l.length : null,
      sub: [d0.name, d0.gueltigBis ? `${tt("gültig bis")} ${anzeigeTag(d0.gueltigBis)}` : null].filter(Boolean).join(" · "),
      tuer: typeof onDimension === "function" ? () => onDimension("vorschau") : null });
  }
  // 07.11 · LAUF 4 MA : les groupes de la maquette (0 Dringend, 1 Heute & morgen, 2 Später).
  const GRUPPE = { unterschreiben: [0, "in der App"], ln: [0, "überfällig"], bestaetigen: [1, "diese Woche"], weitere: [1, "diese Woche"], nachweise: [2, "Frist"] };
  for (const z of tun) { const gr = GRUPPE[z.id] || [1, null]; z.g = gr[0]; if (!z.due && gr[1]) z.due = gr[1]; z.ic = z.ic === "liste" ? "liste" : z.ic; }
  const heute = q ? heuteSchichten(q.data, name, (q.me && q.me.id) || "", zeit) : [];
  const s0 = heuteHauptSchicht(heute, zeit);
  const vor = !!s0 && /^\d{1,2}[:.]\d{2}/.test(s0.von || "") && schichtPhase(s0, zeit).phase === "vor";   // X1 (audit maHeute) : la même phase que le héros (Schicht de nuit d'hier : « läuft », pas « vor »)
  // Les sources de la liste à faire, données telles quelles à la liste ET à « Heute frei » (un seul calcul : useHeuteAufgaben).
  const quellen = q ? { basis: tun, me: q.me, name, verf: q.verf, psaq: q.psaq, anwesen: q.anwesen, heute, mappe: q.mappe, istSakra: q.istSakra,
    jetzt: zeit, onTab: q.onTab, onSchicht: q.onSchicht, onProfil: q.onProfil, onAushaenge: q.onAushaenge,
    nurLesen: !!q.nurLesen, basisGelesen: !!(zurUnterschrift && zurUnterschrift.gemessen && Array.isArray(lnFehlt)) && (!lesbarAn() || maLageGelesen(lage)) } : null;
  // 14.11.2026 · P104 (ORDRES-LOT-16 l.184, preuves-k4 ma-cablage-T2:48) : sans Schicht, Heute montrait DEUX
  // titres « Für dich » — celui de cette carte et celui de MaFuerDich (FuerDichPlatz, plus bas). « Für dich »
  // reste le seul titre de MaFuerDich ; la liste à faire garde le mot qu'elle porte déjà avec une Schicht.
  const tunTitel = q ? (s0 && vor ? "Vor deiner Schicht" : "Noch offen") : "Jetzt zu tun";
  const tunLeer = (!lesbarAn() || maLageGelesen(lage)) && zurUnterschrift && zurUnterschrift.gemessen && Array.isArray(lnFehlt) && hMonat && hMonat.nachweise && hMonat.nachweise.gelesen
    ? "Nichts offen : Schichten bestätigt, nichts zu unterschreiben, alle Nachweise da." : "Deine Schichten sind bestätigt.";
  const naechsteInhalt = n ? (<>
    <span className="sx-eyebrow">
      <span className={"sx-live" + (n.heute ? "" : " sx-live-ruhig")} aria-hidden="true" />
      {tt(n.heute || (cd && cd.art === "laeuft") ? "Heute im Einsatz" : "Nächste Schicht")}
      {cd ? <span className={"sx-countdown sx-countdown-" + cd.art} data-anker="start.ma.countdown">{tt(cd.wort)}{cd.wert ? ` ${cd.wert}` : ""}</span> : null}
    </span>
    <b className="sx-held-ort">{n.baustelle || tt("Baustelle offen")}</b>
    <span className="sx-held-fakten">
      <span className="sx-fakt"><StartIcon name="kalender" groesse={18} />{n.heute ? tt("Heute") : n.wochentag}</span>
      {roh && roh.von ? <span className="sx-fakt sx-fakt-zeit"><StartIcon name="uhr" groesse={18} />{roh.von}{roh.bis ? `–${roh.bis}` : ""}</span>
        : n.uhrzeit ? <span className="sx-fakt sx-fakt-zeit"><StartIcon name="uhr" groesse={18} />{n.uhrzeit}</span> : null}
    </span>
    <span className="sx-held-fuss">
      {roh && roh.unbestaetigt
        ? <span className="sx-pille sx-pille-gelb"><i aria-hidden="true" />{tt("Noch nicht bestätigt")}</span>
        : <span className="sx-pille sx-pille-ok"><StartIcon name="haken" groesse={14} />{tt("Bestätigt")}</span>}
      {typeof onPlan === "function" ? <span className="sx-link sx-link-still">{tt("Im Plan ansehen")}<StartIcon name="pfeil" groesse={16} /></span> : null}
    </span>
  </>) : (<>
    <span className="sx-eyebrow">{tt("Nächste Schicht")}</span>
    <b className="sx-held-ort">{tt("Keine Schicht geplant")}</b>
    <span className="sx-held-fakten"><span className="sx-fakt">{tt("Sobald du eingeplant bist, steht sie hier.")}</span></span>
  </>);
  return (
    <section className="start-held-ma sx sx-ma" data-anker="start.ma">
      <header className="sx-kopf sx-kopf-ma">
        <div className="sx-kopf-text">
          <p className="sx-wo"><StartIcon name={nachts ? "mond" : "sonne"} groesse={16} /><span>{startDatum(zeit)}</span>{startKw(zeit) ? <><span className="sx-punkt" aria-hidden="true" /><b className="sx-kw" data-anker="start.ma.kw">{startKw(zeit)}</b></> : null}</p>
          <h2 className="lage-gruss sx-gruss">{tt(grussFuer(zeit))}{vn ? `, ${vn}` : ""}</h2>
        </div>
        <p className="sx-stand" data-anker="start.ma.stand"><span className="sx-live" aria-hidden="true" />{tt("Aktualisiert")} {startStand(zeit)}</p>
      </header>
      {planGelesen ? (
        <div className="sx-raster sx-raster-ma">
          {s0 ? <HeuteHeld schicht={s0} me={q.me} jetzt={zeit} nurLesen={q.nurLesen} toast={q.toast}
              onFahrgemeinschaft={q.onSchicht} onChat={q.onChat ? () => q.onChat(s0) : null}
              zuUnterschrift={zurUnterschrift && zurUnterschrift.gemessen ? zuListe.length : null} onUnterschrift={zeige('[data-anker="sakra-mappe-zur-unterschrift"]')}
              laeuftSeit={cd && cd.art === "laeuft" ? cd.wert : null} />
          : q && !heute.length && !(n && n.heute) && !(cd && cd.art === "laeuft")   // P001-2 : une Schicht qui court n'est pas « Heute frei »
            ? <HeuteFreiQuellen naechste={n ? { wochentag: n.wochentag, von: roh && roh.von, baustelle: n.baustelle } : null} onPlan={onPlan} quellen={quellen} />
          : typeof onPlan === "function"
            ? <button type="button" className={"sx-karte sx-held" + (n && n.heute ? " sx-held-heute" : "")} data-anker="start.ma.naechste" onClick={onPlan}>{naechsteInhalt}</button>
            : <div className={"sx-karte sx-held" + (n && n.heute ? " sx-held-heute" : "")} data-anker="start.ma.naechste">{naechsteInhalt}</div>}
          {q ? <HeuteAufgabenQuellen titel={tunTitel} leerText={tunLeer} {...quellen} />
            : <AufgabenListe liste={tun} titel={tunTitel} leerText={tunLeer} {...(lesbarAn() ? { gelesen: !!(zurUnterschrift && zurUnterschrift.gemessen && Array.isArray(lnFehlt)) && maLageGelesen(lage) } : {})} />}
        </div>
      ) : <p className="sx-leer" data-anker="start.ma.ohne-plan">{tt("Dein Plan wurde noch nicht geladen.")}</p>}
      {q ? <FuerDichPlatz onZiel={q.onTab} toast={q.toast} nurLesen={q.nurLesen} /> : null}{q ? <MeinZwillingPlatz nurLesen={q.nurLesen} /> : null}
      {q && planGelesen ? <HeuteWoche tage={wocheMoSo(q.data, name, zeit, (q.me && q.me.id) || "")} onPlan={onPlan}
          onTag={(t, sch) => { if (sch && q.onSchicht) q.onSchicht({ weekTag: t.weekTag, block: sch.block, tag: sch.tag }); else if (onPlan) onPlan(); }} /> : null}
      {q && planGelesen && q.mappe && Array.isArray(q.mappe.schichten) && ohneHomonymSchichten(q.mappe.schichten, q.data, name, (q.me && q.me.id) || "")[0]
        ? <AllesZurSchicht ms={ohneHomonymSchichten(q.mappe.schichten, q.data, name, (q.me && q.me.id) || "")[0]} onChat={q.onChat ? () => q.onChat(s0) : null} onDokument={q.onDokument || null} /> : null}
      {q ? <NeuInTeamQuellen data={q.data} name={name} me={q.me} msgs={q.msgs} dispoUngelesen={q.teamUngelesen || 0} onTeam={q.onTab ? () => q.onTab("chat") : null} /> : null}
      {!q && woche ? (
        <section className="sx-karte sx-woche" data-anker="start.ma.woche" aria-labelledby="sx-ma-woche">
          <div className="sx-karte-kopf">
            <h3 className="sx-h" id="sx-ma-woche"><StartIcon name="kalender" />{tt("Deine nächsten 7 Tage")}</h3>
            <span className="sx-zaehler" data-anker="start.ma.woche.zahl">{woche.reduce((s, t) => s + t.schichten.length, 0)}</span>
          </div>
          <ol className="sx-tage">
            {woche.map((t) => {
              const s = t.schichten[0] || null;
              return (
                <li key={t.tag} className={"sx-tag" + (t.heute ? " sx-tag-heute" : "") + (s ? " sx-tag-voll" : "")} data-anker="start.ma.tag" data-tag={t.tag}>
                  <span className="sx-tag-kopf"><span className="sx-tag-wt">{t.kurz}</span><b className="sx-tag-nr">{t.nr}</b></span>
                  {s ? (<span className="sx-tag-schicht">
                    <span className="sx-tag-zeit">{s.von || "—"}</span>
                    <span className="sx-tag-ort">{s.baustelle || tt("Baustelle offen")}</span>
                    {s.unbestaetigt ? <i className="sx-tag-offen" title={tt("Noch nicht bestätigt")} aria-label={tt("Noch nicht bestätigt")} /> : null}
                    {t.schichten.length > 1 ? <span className="sx-tag-mehr">+{t.schichten.length - 1}</span> : null}
                  </span>) : <span className="sx-tag-frei">{tt("frei")}</span>}
                </li>);
            })}
          </ol>
        </section>
      ) : null}
    </section>
  );
}

export default function LageMitarbeiter({ lage = null, dimensionen = [], onDimension = null, name = "", jetzt = null, onPlan = null,
  zurUnterschrift = null, lnFehlt = null, heuteQuellen = null }) {
  const gruss = <Begruessung lage={lage} name={name} jetzt={jetzt} onPlan={onPlan} onDimension={onDimension}
    zurUnterschrift={zurUnterschrift} lnFehlt={lnFehlt} q={heuteQuellen} />;
  const abend = heuteQuellen ? <MaAbend lage={lage} data={heuteQuellen.data} person={{ name, maId: heuteQuellen.me && heuteQuellen.me.id }} jetzt={jetzt} onPlan={onPlan} /> : null;
  if (!lage) {
    return (<>{gruss}{abend}<PushEinladung />
      <section className="lma card" data-anker="lage-ma">
        <h3 className="lma-t">{tt("Deine Lage")}</h3>
        <p className="lma-leer" data-anker="lage-ma-stumm">{tt("nicht gemessen")}</p>
      </section></>
    );
  }
  const tabelle = new Map((Array.isArray(dimensionen) ? dimensionen : []).map((d) => [d && d.id, d]));
  return (<>{gruss}{abend}<PushEinladung />
    <details className="sx-mehr sx-mehr-ma" data-anker="start.ma.mehr">
      <summary className="sx-mehr-knopf"><span className="sx-mehr-t">{tt("Deine Lage")}</span><span className="sx-mehr-wer">{tt("Heute, 7 und 30 Tage")}</span><StartIcon name="rechts" className="sx-chevron" groesse={18} /></summary>
    <section className="lma card" data-anker="lage-ma">
      <h3 className="lma-t">{tt("Deine Lage")}</h3>
      <ul className="lma-horizonte">
        {lage.horizonte.map((h) => <Horizont key={h.id} h={h} />)}
      </ul>
      <ul className="lma-dimensionen" aria-label={tt("Deine Lage")}>
        {lage.dimensionen.filter((d) => d.gemessen || d.grund !== OHNE_QUELLE).map((d) => {
          const t = tabelle.get(d.id) || null;
          const wort = t && t.wort ? tt(t.wort) : d.id;
          const inhalt = (
            <>
              <span aria-hidden="true">{(t && t.ic) || "•"}</span>
              <span className="lma-d-w">{wort}</span>
              {d.gemessen ? <b className="lma-d-z">{d.anzahl}</b> : <em className="lma-d-n">{tt("nicht gemessen")}</em>}
            </>
          );
          return (
            <li key={d.id} className={"lma-d" + (d.gemessen ? "" : " lma-d-stumm")}
              data-anker="lage-ma-dimension" data-dimension={d.id}
              title={d.gemessen ? (t && t.satz ? tt(t.satz) : "") : tt(d.grund || "")}>
              {typeof onDimension === "function" && d.gemessen
                ? <button type="button" className="lma-d-knopf" data-anker="lage-ma-dimension-oeffnen"
                  onClick={() => onDimension(d.id)}>{inhalt}</button>
                : inhalt}
            </li>
          );
        })}
      </ul>
      {/* POURQUOI UN COMPTE MANQUE, À VOIR ET NON SEULEMENT AU SURVOL : un
          `title` n'existe pas pour un doigt (décision 50). Une ligne par
          raison — SIM5 T10 : aucune pour ce qui n'a pas de source MA. */}
      {(() => {
        const je = new Map();
        for (const d of lage.dimensionen) {
          if (d.gemessen || d.grund === OHNE_QUELLE) continue;
          const t = tabelle.get(d.id);
          const liste = je.get(d.grund) || [];
          liste.push(t && t.wort ? tt(t.wort) : d.id);
          je.set(d.grund, liste);
        }
        return [...je.entries()].map(([grund, namen]) => (
          <p key={grund} className="lma-grund" data-anker="lage-ma-grund">
            {namen.join(", ")}{" · "}{tt(grund || "nicht gemessen")}
          </p>));
      })()}
    </section></details></>
  );
}

// AUDIT2-1113 — posé en FIN de fichier (les lignes du haut sont citées par numéro).
// A2-outils-07 : « alle Nachweise da » seulement si les pièces sont LUES (la ligne « Nachweise erneuern »
//  n'existe que sous `hMonat.nachweise.gelesen`).
// A2-outils-11 : « Weitere Schichten » ne retire la prochaine Schicht que si la semaine la COMPTE — la
//  Nachtschicht d'hier encore en cours n'y est pas (t >= heute) ; en retirer une autre faisait taire la ligne.
