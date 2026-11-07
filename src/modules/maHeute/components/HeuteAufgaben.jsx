// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — LA LISTE À FAIRE DE HEUTE (maquette v22).
//
//  Trois groupes : Dringend / Heute & morgen / Später, et l'anneau x/n
//  (erledigt sur le tout). Les lignes viennent de deux côtés :
//   · `basis` : ce que LageMitarbeiter lisait déjà (Schicht bestätigen,
//     unterschreiben, LN, Kompass, Nachweise) ;
//   · les sources de la maquette, lues ici quand l'hôte les donne : PSA,
//     Einweisung, Präsenz de l'équipe (Sakra), Aushänge / Unterweisung,
//     Fahrgemeinschaft « Ich komme? », Verfügbarkeit, Tankbeleg.
//  Rien n'est écrit ici : chaque ligne est une PORTE vers l'écran qui agit.
//  `AufgabenListe` est pure (aucun hook) ; `HeuteAufgabenQuellen` lit.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { aufgabenGruppieren, aufgabenRing, fgOffen, verfuegbarkeitOffen, schichtPhase } from "../logic.js";
import { useKraftstoff } from "../../kraftstoff/hooks.js";
import { tankUebersicht, anfrageTitel } from "../../kraftstoff/tankHeld.js";
import { fahrgemeinschaftenRepository } from "../../fahrgemeinschaft/repository.js";
import { isoDay } from "../../../lib/dates.js";
import { useAnschlaege } from "../../anschlaege/hooks.js";

const ICON = { haken: "✅", kalender: "📅", dokument: "📄", liste: "📋", psa: "🦺", lernen: "🎓", team: "👥", auto: "🚗", inbox: "📥", beleg: "🧾", brett: "📣" };
const TON = { rot: "u", gelb: "o", info: "i" };

export function AufgabenListe({ liste = [], erledigt = 0, titel = "Noch offen", leerText = "Alles erledigt" }) {
  const gruppen = aufgabenGruppieren(liste);
  const r = aufgabenRing(liste.length, erledigt);
  return (
    <section className="sx-karte sx-erledigen mc-karte" data-anker="start.ma.heute" aria-labelledby="sx-ma-tun">
      <div className="mc-sec">
        <h3 className="sx-h" id="sx-ma-tun">{tt(titel)}</h3>
        <small>{liste.length ? `${liste.length} ${tt("offen")}` : tt("alles erledigt")}</small>
        <span className="mc-ring" style={{ "--p": r.prozent }} data-anker="heute.ring" aria-label={`${r.erledigt}/${r.gesamt}`}><b>{r.erledigt}/{r.gesamt}</b></span>
      </div>
      {liste.length ? gruppen.map((G) => (
        <div key={G.g} data-anker="heute.gruppe" data-gruppe={G.g}>
          <div className={"mc-grp " + G.ton}>{tt(G.wort)}</div>
          <ul className="sx-tun">
            {G.liste.map((z) => {
              const inhalt = (<>
                <span className={"mc-ic " + (TON[z.ton] || "")} aria-hidden="true">{ICON[z.ic] || "•"}</span>
                <span className="mc-tx"><b>{tt(z.verb)}{z.zahl ? ` (${z.zahl})` : ""}</b>{z.sub ? <small>{z.sub}</small> : null}</span>
                {z.due ? <span className={"mc-due" + (z.g === 0 ? " u" : "")}>{tt(z.due)}</span> : null}
              </>);
              return (
                <li key={z.id} className="sx-tun-li" data-anker="start.ma.tun" data-id={z.id}>
                  {z.tuer ? <button type="button" className="sx-tun-zeile mc-zeile" onClick={z.tuer}>{inhalt}</button>
                    : <div className="sx-tun-zeile mc-zeile">{inhalt}</div>}
                </li>);
            })}
          </ul>
        </div>)) : <p className="sx-leer sx-leer-gut mc-ok" data-anker="start.ma.alles">✓ {tt(leerText)}</p>}
      {erledigt > 0 && <div className="mc-lead" data-anker="heute.erledigt">✓ {erledigt} {tt("heute erledigt")}</div>}
    </section>
  );
}

/** Les sources de la maquette ; chaque `on…` est une porte de l'hôte. */
export function HeuteAufgabenQuellen({ basis = [], basisErledigt = 0, leerText, me, name, verf, psaq = {}, anwesen = {}, heute = [],
  mappe = null, istSakra = false, jetzt, onTab, onSchicht, onProfil, onAushaenge, titel }) {
  const zeit = jetzt || new Date();
  const kf = useKraftstoff(me);
  const leser = useMemo(() => ({ istDispo: false, istSakra: !!istSakra, id: (me && me.id) || null, name: (me && me.name) || name || "" }), [me, istSakra, name]);
  const aushaengeOffen = useAnschlaege(leser).ungelesen || 0;
  const zumBrett = onAushaenge || (() => { try { const el = document.querySelector('[data-anker="mitarbeiter-schwarzes-brett"]'); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" }); } catch { /* rien */ } });
  const fgQ = useQuery({ queryKey: ["fahrgemeinschaft", "bestaetigt"], queryFn: () => fahrgemeinschaftenRepository.liste() });
  const { liste, erledigt } = useMemo(() => {
    const L = [...basis]; let done = basisErledigt;
    const vorBeginn = (s) => { const m = /^(\d{1,2}):(\d{2})/.exec(s.von || ""); return m ? zeit.getHours() * 60 + zeit.getMinutes() < +m[1] * 60 + +m[2] : true; };
    for (const s of heute) {
      if (schichtPhase(s, zeit).phase === "nach") continue;   // une Schicht finie ne demande plus de PSA ni de Präsenz
      if (psaq && psaq[s.id]) done++;
      else L.push({ id: "psa-" + s.id, g: vorBeginn(s) ? 0 : 1, ic: "psa", ton: "gelb", verb: "PSA & Kleidung bestätigen",
        sub: [s.baustelle, s.funktion].filter(Boolean).join(" · "), due: vorBeginn(s) ? "vor Beginn" : "offen", tuer: onSchicht ? () => onSchicht(s) : null });
      if (s.binSakra && s.team.length) {
        const gemeldet = s.team.filter((t) => anwesen && anwesen[t.id]).length;
        if (gemeldet < s.team.length) L.push({ id: "praesenz-" + s.id, g: 0, ic: "team", ton: "gelb", verb: "Präsenz deines Teams melden",
          sub: `${tt("Zeiterfassung — mein Team")} · ${gemeldet} ${tt("von")} ${s.team.length}`, due: "Schichtbeginn", tuer: onSchicht ? () => onSchicht(s) : null });
        else done++;
      }
    }
    for (const ms of (mappe && Array.isArray(mappe.schichten) ? mappe.schichten : [])) {
      const e = ms && ms.einweisung && ms.einweisung.einweisung;
      if (e && e.offen && e.pflicht) L.push({ id: "einweisung-" + ((ms.einsatz && ms.einsatz.id) || ""), g: 0, ic: "lernen", ton: "info",
        verb: "Einweisung", sub: [ms.einsatz && ms.einsatz.baustelle, e.label].filter(Boolean).join(" · "), due: "Pflicht",
        tuer: () => { try { const el = document.querySelector('[data-anker="sakra-mappe-einweisung-stand"],[data-anker="sakra-mappe"]'); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch { /* rien */ } } });
    }
    if (aushaengeOffen > 0) L.push({ id: "unterweisung", g: 1, ic: "brett", ton: "info", verb: "Unterweisung lesen und bestätigen", zahl: aushaengeOffen > 1 ? aushaengeOffen : null,
      sub: tt("Schwarzes Brett"), due: "offen", tuer: zumBrett });
    const fg = fgOffen(fgQ.data, { maId: (me && me.id) || "", name, heuteIso: isoDay(zeit) });
    if (fg.length) L.push({ id: "fg", g: 1, ic: "auto", ton: "gelb", verb: "Fahrgemeinschaft: Ich komme?", zahl: fg.length > 1 ? fg.length : null,
      sub: [fg[0].datum, fg[0].baustelle, fg[0].abfahrtZeit ? `${tt("Abfahrt")} ${fg[0].abfahrtZeit}` : null].filter(Boolean).join(" · "), due: "bis heute Abend",
      tuer: onProfil ? () => onProfil("mitarbeiter-fahrgemeinschaft") : null });
    const tank = tankUebersicht({ anfragen: kf.anfragen, jetzt: zeit });
    if (tank.fehlt.length) { const f0 = tank.fehlt[0]; L.push({ id: "tankbeleg", g: f0.stufe.dringend ? 0 : 1, ic: "beleg", ton: "rot", verb: "Tankbeleg fehlt", zahl: tank.fehlt.length > 1 ? tank.fehlt.length : null,
      sub: [anfrageTitel(f0.anfrage), tt(f0.stufe.titel)].join(" · "), due: f0.stufe.dringend ? "überfällig" : "offen", tuer: onTab ? () => onTab("tank") : null }); }
    if (verfuegbarkeitOffen(verf, me && me.id, zeit)) L.push({ id: "verfuegbarkeit", g: 2, ic: "inbox", ton: "info", verb: "Verfügbarkeit pflegen",
      sub: tt("Nächste 3 Wochen · im Profil"), due: "kein Termin", tuer: onProfil ? () => onProfil("ma-verfuegbarkeit") : null });
    return { liste: L, erledigt: done };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [basis, basisErledigt, kf.anfragen, fgQ.data, verf, psaq, anwesen, heute, mappe, aushaengeOffen, name, me]);
  return <AufgabenListe liste={liste} erledigt={erledigt} titel={titel} leerText={leerText} />;
}
