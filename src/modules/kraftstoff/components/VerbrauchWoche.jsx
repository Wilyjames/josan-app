// ============================================================
//  CLAUSES 416 ET 419, LOTS D ET E . LA SEMAINE ESTIMEE, A L ECRAN.
//
//  « le repere general c est l estimation de la consommation pour le woche
//  qui s update en temps reels..et chaque montant envoyé se defalque sur
//  l estimation du woche pour avoir un suivie reel » (Proprietaire, CEO).
//
//  Trois pieces, une seule lecture (`useVerbrauchsWochen`) :
//   . `VerbrauchWoche`       : le volet du Leitstand, une table par semaine,
//                              tous les Mitarbeiter, et le seuil reglable ;
//   . `VerbrauchAlarm`       : la ligne d alerte en tete du Leitstand ;
//   . la ligne du Mitarbeiter sur son profil vit a cote, dans
//     `VerbrauchMeineWoche.jsx`, et reprend les trois cases d ici.
//  Rien n est bloque : un depassement se voit, il ne refuse rien.
// ============================================================
import { useWechsel } from "../kopfWoche1225.js"; import { useEffect, useMemo, useState } from "react"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { useAutomatikDarf } from "../../../lib/automatikTor.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { lesbarAn } from "../../../lib/hotfixLesbar1215.js"; import { restAn, abweichungRahmen, abweichungGrund, alarmKw, NICHT_GEMESSEN } from "../../../lib/hotfixRest1215.js";   /* REPRISE 15.12 hotfix:rest_1215 : l'Abweichung dit sa base, sa KW et son unité ; sans Schätzung complète « nicht gemessen » (AUS : hier) */
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { DAYS_S, dateLabel, revDate, heuteIso } from "../../../lib/dates.js";
// RELECTURE LOT A, point ① : darfSchreiben/queryClient/kraftstoffRepository
// ne servaient plus qu'au controle editable, desormais dans Einstellungen
// (KraftstoffEinstellungen.jsx) -- ce fichier ne les importe plus.
import { notificationsRepository } from "../../notifications/repository.js";
import { waechterTor, sollSignatur } from "../../notifications/waechterTor.js";
import { schalterAn } from "../../../data/backendFlag.js";
import { useVerbrauchsWochen } from "../hooks.js"; import { ksServerLaeuft } from "../ksServerStand.js";
import {
  FAHRT_MOTIVE, SCHAETZ_WORT, VERBRAUCH_QUELLE, wochenTage, aktuelleWoche,
  verbrauchAlarme, verbrauchAlarmGlocken, VERBRAUCH_PRUEF_TYP,
} from "../verbrauchSchaetzung.js";

/** r7xm : l'interrupteur T40 sous lequel le serveur pose la cloche de dépassement. */
export const KS_ALARM_SERVER_SCHALTER = "kraftstoff:alarm_server";
const zahl = (x, n = 1) => (x == null ? "" : String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ","));
const wocheVon = (w) => {
  const t = wochenTage(w);
  return t.length ? (String((w && w.tag) || "").includes(dateLabel(revDate(t[0])).slice(0, 5)) ? String(w.tag) : `${w.tag} · ${dateLabel(revDate(t[0]))}`) : String((w && w.tag) || "");   // AUD-D11-409 (04.11.2026) : « 02.11-08.11.26 · 02.11.26 » répétait le lundi ; le libellé de la semaine le porte déjà.
};
const sortiertNachLundi = (weeks) => [...(weeks || [])]
  .filter((w) => w && wochenTage(w).length)
  .sort((a, b) => wochenTage(a)[0].localeCompare(wochenTage(b)[0]));

/** La source de la consommation, dite en clair. */
export function Quelle({ v }) {
  if (!v || v.quelle === VERBRAUCH_QUELLE.KEINE)
    return <span className="kfv-quelle">{tt(SCHAETZ_WORT.keinVerbrauch)}</span>;
  const wort = v.quelle === VERBRAUCH_QUELLE.FAHRZEUG ? (v.fahrzeug || tt(SCHAETZ_WORT.fahrzeug)) : tt(SCHAETZ_WORT.flotte);
  return <span className={"kfv-quelle" + (v.quelle === VERBRAUCH_QUELLE.FLOTTE ? " kfv-flotte" : "")}
    data-anker="kraftstoff.verbrauch-quelle">{`${wort} · ${zahl(v.l100)} l/100 km`}</span>;
}

/** L estimation d une ligne : jamais 0 muet. */
export function Schaetzung({ s }) {
  if (!s.fahrten) return <span className="kfv-leer">{tt(leerSatz("keine Fahrt im Plan", QUELLE.kraftstoff))}</span>;
  // WORTLAUT 473, LOT H2 (08.10.2026), mesuré au navigateur (recette kfv-r1) : quand AUCUN trajet de
  // la semaine n'a de distance, la case écrivait « 0,00 € · 0 km · 0 l » à côté de « n × nicht
  // berechnet ». Un inconnu ne s'écrit pas zéro : sans un seul trajet calculé, la case dit le manque.
  if (!s.vollstaendig && s.offen >= s.fahrten)
    return <span className="kfv-schaetz"><span className="kfv-offen">{`${s.offen} × ${tt(s.grund || SCHAETZ_WORT.nichtBerechnet)}`}</span></span>;
  return (
    <span className="kfv-schaetz">
      <b className="tnum">{euro(s.eur)}</b>
      <span className="kfv-klein tnum">{`${zahl(s.km)} km · ${zahl(s.liter)} l`}</span>
      {!s.vollstaendig && <span className="kfv-offen">{`${lesbarAn() ? `${tt("teilweise erfasst")} · ` : ""}${s.offen} × ${tt(s.grund || SCHAETZ_WORT.nichtBerechnet)}`}</span>}
    </span>
  );
}

// La defalque 416 ③ / 419 ④ (Schaetzung - Ausgezahlt), sous son propre libelle
// (verdict C.rel-cet 20261107T122132Z-C_rel-cet-B_krest-8qwd). Le negatif se voit.
export function RestSchaetzung({ z }) {
  if (z.restSchaetzung == null) return <span className="kfv-leer">{restAn() ? <>{tt(NICHT_GEMESSEN)}<span className="kfv-quelle">{tt(abweichungGrund(z))}</span></> : "—"}</span>;   // hotfix:rest_1215 : pas de Schätzung complète → « nicht gemessen » et pourquoi (AUS : « — »)
  return <b className={"tnum" + (z.restSchaetzung < 0 ? " kfv-neg" : "")}>{euro(z.restSchaetzung)}</b>;
}

// Decision Inhaber (lot kraftstoff-rest) : Rest = somme (ausgezahlt - Tankbeleg)
// des Anfragen payees ; une payee sans Beleg se dit « Tankbeleg fehlt », hors somme.
export function Rest({ z }) {
  const ohne = (z.restOhneBeleg || []).length;
  const fehlt = ohne ? <span className="kfv-offen" data-anker="kfv-rest-beleg-fehlt">{`${ohne} × ${tt("Tankbeleg fehlt")}`}</span> : null;
  if (z.rest == null) return <span><span className="kfv-leer">—</span>{fehlt}</span>;
  return <span><b className={"tnum" + (z.rest < 0 ? " kfv-neg" : "")}>{euro(z.rest)}</b>{fehlt}</span>;
}

/** Lecture seule : le reglage vit desormais dans Einstellungen (NOUVEL
 *  ORDRE DE PROPRIETAIRE 23.10, §0 bis -- « un endroit ou on met einstellen
 *  la tolerance »). Meme regle, meme cle de cache (VERBRAUCH_REGELN_QK) ;
 *  ce bloc ne fait que LIRE et proposer le lien, jamais une seconde
 *  ecriture sur la meme valeur.
 *
 *  RELECTURE LOT A (fix/RELECTURE-TOLERANCE-KRAFTSTOFF.md) sur bcdf94f76 :
 *  ② « Freigabe automatique » (texte au present) est devenue vraie depuis
 *  1118f8284 (korrekturBrauchtHand) -- gardee, parce qu'elle l'est.
 *  ③ la phrase vraie sur le Prüfassistenten du Lohn (verbrauchPruefPunkte,
 *  LohnBereich.jsx/PruefassistentPanel), perdue en chemin, revient
 *  ci-dessous, intacte, mot pour mot ; le className kfv-schwelle (base) aussi.
 *
 *  ④ le scenario kfv-r3 cible encore l'ancien bouton -speichern : nomme,
 *  hors de mon perimetre (scripts/v10/abdeckung-455/lot-h2-kraftstoff.mjs). */
function ToleranzInfo({ regeln, onEinstellungenOeffnen }) {
  if (!regeln) return null;
  return (
    <div className="kfv-schwelle" data-anker="kraftstoff.verbrauch-schwelle">
      {tt("Alarmschwelle über der Wochenschätzung")}: {zahl(regeln.schwelleProzent)} %
      {regeln.gesetztVon ? ` (${tt("Zuletzt gesetzt von")} ${regeln.gesetztVon})` : ""}
      {/* Le lien n'ouvre l'onglet Einstellungen que sur un CLIC : jamais un
          saut automatique au montage, meme regle que le Treffpunkt
          (« jamais impose en silence ») -- `onEinstellungenOeffnen` est
          optionnel (null si l'appelant ne cable pas le changement d'onglet,
          par exemple un rendu isole en test, ou KraftstoffEinstellungen.jsx
          lui-meme, qui n'a pas besoin d'un lien vers sa propre page) et
          le bouton disparait alors, plutot que d'appeler une fonction
          absente. */}
      {onEinstellungenOeffnen && (
        <button type="button" className="linkbtn" style={{ marginLeft: 8 }}
          onClick={onEinstellungenOeffnen}>→ {tt("Einstellungen")}</button>
      )}
      <div>{tt("Nichts wird gesperrt: über der Schwelle erscheint eine Warnung hier und eine Zeile im Prüfassistenten des Lohns.")}</div>
    </div>
  );
}

// ------------------------------------------------------------
//  LE VOLET DU LEITSTAND : une table par semaine.
// ------------------------------------------------------------
export default function VerbrauchWoche({ kopf = null, lt, weeks = [], mitarbeiter = [], preisEurL = null,
  onEinstellungenOeffnen = null }) {
  const sortiert = useMemo(() => sortiertNachLundi(weeks), [weeks]);
  const [wahl, setWahl] = useState(() => {
    if (kopf && kopf.andere && sortiert.some((w) => w.tag === kopf.tag)) return kopf.tag;
    const j = aktuelleWoche(sortiert, heuteIso()) || sortiert[sortiert.length - 1];
    return j ? j.tag : null;
  });
  // BUGS-947 S150-1 / S150-3 — L INITIALISATEUR NE PASSE QU UNE FOIS. Si le
  // plan n est pas encore arrive au premier rendu, `sortiert` est vide, `wahl`
  // reste null — et il le reste POUR TOUJOURS : le volet montre un selecteur
  // sans semaine choisie, et aucun chiffre. La selection se pose donc des que
  // la liste arrive, selon la MEME regle que l initialisateur (la semaine
  // d aujourd hui, sinon la derniere). C est l ajustement d etat au rendu que
  // React prevoit pour un etat derive — pas un effet, qui rendrait une fois
  // pour rien et que la maison interdit par `react-hooks/set-state-in-effect`.
  if (wahl == null && sortiert.length) {
    const j = aktuelleWoche(sortiert, heuteIso()) || sortiert[sortiert.length - 1];
    if (j) setWahl(j.tag);
  }
  useWechsel(kopf ? kopf.tag : null, (t) => { if (sortiert.some((w) => w.tag === t)) setWahl(t); });
  const week = sortiert.find((w) => w.tag === wahl) || null;
  const liste = useMemo(() => (week ? [week] : []), [week]);
  const { wochen, laedt, fehler, regeln } = useVerbrauchsWochen({ weeks: liste, mitarbeiter, preisEurL,
    anfragen: lt ? lt.anfragen : null });
  const w = wochen && wochen[0];
  const pos = sortiert.findIndex((x) => x.tag === wahl);

  return (
    <section className="sec kfv" data-anker="kraftstoff.verbrauch">
      <div className="sec-h"><span className="sec-n">{secIkone("⛽")}</span>
        <span className="sec-t">{tt("Verbrauch der Woche — Schätzung und Auszahlung")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Die Schätzung kommt aus dem Wochenplan: jede Schicht mit Auto, hin und zurück, mal den Verbrauch des zugeordneten Fahrzeugs. Jede Auszahlung für eine Schicht der Woche wird abgezogen; Fahrten außerhalb des Plans zählen getrennt.")}</div>
        <div className="kfv-wahl no-print" data-anker="kraftstoff.verbrauch-woche-wahl">
          <button type="button" className="btn-ghost sm" aria-label={tt("Vorherige Woche")}
            disabled={pos <= 0} onClick={() => setWahl(sortiert[pos - 1].tag)}>‹</button>
          <JosanWahl className="inp kfv-woche" value={wahl || ""} aria-label={tt("Woche")}
            onChange={(e) => setWahl(e.target.value)}>
            {sortiert.map((x) => <option key={x.tag} value={x.tag}>{wocheVon(x)}</option>)}
          </JosanWahl>
          <button type="button" className="btn-ghost sm" aria-label={tt("Nächste Woche")}
            disabled={pos < 0 || pos >= sortiert.length - 1} onClick={() => setWahl(sortiert[pos + 1].tag)}>›</button>
        </div>
        {!week && <div className="kfv-leer">{tt(leerSatz("Keine Woche im Plan.", QUELLE.kraftstoff))}</div>}
        {week && laedt && !fehler && <div className="kfv-leer">{tt("Wird geladen …")}</div>}
        {week && fehler && <div className="kfv-leer">{tt("Die Schätzung konnte nicht gelesen werden.")}</div>}
        {w && !w.zeilen.length && <div className="kfv-leer">{tt(leerSatz("Diese Woche fährt niemand mit Auto, und nichts wurde ausgezahlt.", QUELLE.kraftstoff))}</div>}
        {w && w.zeilen.length > 0 && (
          <div className="kfv-rahmen" data-anker="kraftstoff.verbrauch-tabelle">
            <table className="kfv-tab">
              <thead>
                <tr>
                  <th scope="col">{tt("Mitarbeiter")}</th>
                  <th scope="col">{tt("Schätzung")}</th>
                  {w.tage.map((iso, i) => <th key={iso} scope="col" className="kfv-tag">{tt(DAYS_S[i])}</th>)}
                  <th scope="col">{tt("Ausgezahlt (Schicht)")}</th>
                  <th scope="col" className="kfv-aus" title={tt("Tankgeld für Schichten, bei denen der Einsatzplaner kein Auto angehakt hat")}>{tt("Ausgezahlt (ohne Auto)")}</th>
                  <th scope="col">{tt("Schätzung − Ausgezahlt")}</th>
                  <th scope="col">{tt("Rest")}</th>
                  <th scope="col">{tt("Abweichung")}</th>
                  {FAHRT_MOTIVE.map((m) => <th key={m.id} scope="col" className="kfv-aus">{tt(m.wort)}</th>)}
                </tr>
              </thead>
              <tbody>
                {w.zeilen.map((z) => (
                  <tr key={z.maId || z.name} data-anker="kraftstoff.verbrauch-zeile"
                    className={z.ueberSchwelle ? "kfv-ueber" : undefined}>
                    <th scope="row"><span className="kfv-name">{z.name}</span><Quelle v={z.verbrauch} /></th>
                    <td><Schaetzung s={z.schaetzung} /></td>
                    {z.tage.map((t) => (
                      <td key={t.datumIso} className="kfv-tag tnum"
                        title={t.offen ? tt(SCHAETZ_WORT.nichtBerechnet) : undefined}>
                        {!t.fahrten ? "" : (t.eur == null ? "?" : euro(t.eur))}</td>))}
                    <td className="tnum">{euro(z.ausgezahlt)}{z.ohnePlan && <span className="kfv-offen">{tt("ohne Fahrt im Plan")}</span>}</td>
                    <td className="kfv-aus tnum">{z.ohneAuto ? euro(z.ohneAuto) : ""}</td>
                    <td><RestSchaetzung z={z} /></td>
                    <td><Rest z={z} /></td>
                    <td className="tnum">
                      {z.abweichungPz == null ? (restAn() ? <span className="kfv-leer">{tt(NICHT_GEMESSEN)}<span className="kfv-quelle">{tt(abweichungGrund(z))}</span></span> : "—") : `${z.abweichungPz > 0 ? "+" : ""}${zahl(z.abweichungPz)} %`}{z.abweichungPz != null && restAn() && abweichungRahmen(z, w.tage[0]) ? <span className="kfv-quelle tnum" data-rest="abweichung-basis">{abweichungRahmen(z, w.tage[0])}</span> : null}
                      {z.ueberSchwelle && <span className="kfv-warn" data-anker="kraftstoff.verbrauch-ueber">⚠ {tt("über der Schwelle")}</span>}
                    </td>
                    {FAHRT_MOTIVE.map((m) => <td key={m.id} className="kfv-aus tnum">{z.ausserhalb[m.id] ? euro(z.ausserhalb[m.id]) : ""}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* « Alarmschwelle: X % » (w.schwelle) et Schwelle fusionnent ici. */}
        <ToleranzInfo regeln={regeln} onEinstellungenOeffnen={onEinstellungenOeffnen} />
      </div>
    </section>
  );
}

// ------------------------------------------------------------
//  L ALERTE EN TETE DU LEITSTAND : la semaine en cours et la precedente.
// ------------------------------------------------------------
export function VerbrauchAlarm({ lt, weeks = [], mitarbeiter = [], preisEurL = null, onOeffnen = null }) {
  const sortiert = useMemo(() => sortiertNachLundi(weeks), [weeks]);
  const liste = useMemo(() => {
    const j = aktuelleWoche(sortiert, heuteIso());
    if (!j) return [];
    const i = sortiert.indexOf(j);
    return sortiert.slice(Math.max(0, i - 1), i + 1);
  }, [sortiert]);
  const { wochen } = useVerbrauchsWochen({ weeks: liste, mitarbeiter, preisEurL, anfragen: lt ? lt.anfragen : null });
  const alarme = useMemo(() => verbrauchAlarme(wochen || []), [wochen]);
  // ============================================================
  //  LOT G DU 455 . L ALERTE SONNE DANS LA FILE DES CLOCHES.
  //
  //  `wochen` n est `null` que tant qu une des sources (distances, regles,
  //  vehicules, demandes) n a pas ete lue : un soll vide sur une source absente
  //  ne se distingue pas d un ecart resorbe, et retirerait la cloche d un
  //  depassement vrai. On n emet ni ne retire donc RIEN avant la lecture.
  //  Chaque semaine se balaie sous SON prefixe : une semaine plus ancienne,
  //  que ce volet ne regarde plus, garde sa cloche tant que son fait dure.
  // ============================================================
  // 26.10.2026 · PERF WP3 : la cloche ne repart que sur un soll NEUF, un tour à la fois.
  const [tor] = useState(() => waechterTor()); const automatik = useAutomatikDarf();   // 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne s'écrit seul (lib/automatikTor.js)
  useEffect(() => {
    if (!wochen) return; if (!automatik) return;
    // r7xm (12.11.2026, M2) : quand le SERVEUR mène cette famille (T40, 20261112402140,
    // read_from["kraftstoff:alarm_server"] = "an", la même valeur que lit la RPC), le navigateur
    // se tait : sinon chaque montant changé renvoyait la cloche (glocke_senden réécrit un texte
    // changé) et deux porteurs balayaient le même préfixe. Absent ou autre valeur : comme avant.
    // K7 · 24.12 : il ne se tait que si le serveur TOURNE (ksServerStand.js) ; « an » sans exécutant = l'écran pose.
    const g = verbrauchAlarmGlocken(wochen, { tt });
    tor.lauf(sollSignatur(g.lot, g.jeWoche), async () => {
      if (schalterAn(KS_ALARM_SERVER_SCHALTER) && await ksServerLaeuft()) return;
      if (g.lot.length) await notificationsRepository.sendeAlle(g.lot);
      for (const w of g.jeWoche)
        await notificationsRepository.raeumeAuf({ praefix: w.praefix,
          typen: [VERBRAUCH_PRUEF_TYP], sollIds: w.sollIds });
    }).catch((e) => console.warn("[kraftstoff] Wochenschätzung Cloche", e));
  }, [wochen, tor, automatik]);
  if (!alarme.length) return null;
  return (
    <div className="kfv-alarm" role="status" data-anker="kraftstoff.verbrauch-alarm">
      ⚠ {alarme.length} {tt("Mitarbeiter über der Wochenschätzung:")}{" "}
      {alarme.slice(0, 4).map((a) => `${a.name} (+${zahl(a.abweichungPz)} %${restAn() && alarmKw(sortiert, a.weekTag, wochenTage) ? ` · ${alarmKw(sortiert, a.weekTag, wochenTage)}` : ""})`).join(", ")}
      {alarme.length > 4 ? " …" : ""}
      {onOeffnen && <button type="button" className="linkbtn" onClick={onOeffnen}>→ {tt("Verbrauch")}</button>}
    </div>
  );
}
