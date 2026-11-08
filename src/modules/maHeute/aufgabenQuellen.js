// ============================================================
//  08.11.2026 · LAUF 4 · MA-2 — les SOURCES de la liste à faire de Heute,
//  en un seul calcul partagé par la liste (HeuteAufgabenQuellen) et par
//  « Heute frei » (HeuteFreiQuellen : le compte des Fristen du jour), plus
//  la lecture des cartes Für dich. Hooks seuls (pas de composant).
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../i18n.js";
import { fgOffen, verfuegbarkeitOffen, schichtPhase } from "./logic.js";
import { useKraftstoff } from "../kraftstoff/hooks.js";
import { tankUebersicht, anfrageTitel } from "../kraftstoff/tankHeld.js";
import { fahrgemeinschaftenRepository } from "../fahrgemeinschaft/repository.js";
import { isoDay } from "../../lib/dates.js";
import { useAnschlaege } from "../anschlaege/hooks.js";
import { anforderungenRepository, fuerDichGruppiert } from "../anforderungen/index.js";
import { fuerDichAnsicht } from "../anforderungen/fuerDichAnsicht.js";

/** Les lignes de la liste à faire, lues des sources de la maquette ; chaque `on…` est une porte de l'hôte.
 *  Un seul calcul, partagé par la liste (HeuteAufgabenQuellen) et par « Heute frei » (le compte des Fristen du jour). */
export function useHeuteAufgaben({ basis = [], basisErledigt = 0, basisGelesen = false, me, name, verf, psaq = {}, anwesen = {}, heute = [],
  mappe = null, istSakra = false, jetzt, onTab, onSchicht, onProfil, onAushaenge }) {
  const zeit = jetzt || new Date();
  const kf = useKraftstoff(me);
  const leser = useMemo(() => ({ istDispo: false, istSakra: !!istSakra, id: (me && me.id) || null, name: (me && me.name) || name || "" }), [me, istSakra, name]);
  const aushaengeOffen = useAnschlaege(leser).ungelesen || 0;
  const zumBrett = onAushaenge || (() => { try { const el = document.querySelector('[data-anker="mitarbeiter-schwarzes-brett"]'); if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "center" }); } catch { /* rien */ } });
  const fgQ = useQuery({ queryKey: ["fahrgemeinschaft", "bestaetigt"], queryFn: () => fahrgemeinschaftenRepository.liste() });
  // « Lu » = toutes les sources datées sont là : Mappe + LN (basisGelesen, la règle de tunLeer chez l'hôte),
  // Fahrgemeinschaft et Kraftstoff réussis. L'état du Kraftstoff se lit au cache (même clé que useKraftstoff).
  const qc = useQueryClient();
  const kfStatus = qc.getQueryState(["kraftstoff", "uebersicht", (me && me.id) || "?"]);
  const gelesen = !!basisGelesen && fgQ.isSuccess && !!kfStatus && kfStatus.status === "success";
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
      sub: [fg[0].datum, fg[0].baustelle, fg[0].abfahrtZeit ? `${tt("Abfahrt")} ${fg[0].abfahrtZeit}` : null].filter(Boolean).join(" · "), due: "bis heute Abend", heute: true,
      tuer: onProfil ? () => onProfil("mitarbeiter-fahrgemeinschaft") : null });
    const tank = tankUebersicht({ anfragen: kf.anfragen, jetzt: zeit });
    if (tank.fehlt.length) { const f0 = tank.fehlt[0]; L.push({ id: "tankbeleg", g: f0.stufe.dringend ? 0 : 1, ic: "beleg", ton: "rot", verb: "Tankbeleg fehlt", zahl: tank.fehlt.length > 1 ? tank.fehlt.length : null,
      sub: [anfrageTitel(f0.anfrage), tt(f0.stufe.titel)].join(" · "), due: f0.stufe.dringend ? "überfällig" : "offen", tuer: onTab ? () => onTab("tank") : null }); }
    if (verfuegbarkeitOffen(verf, me && me.id, zeit)) L.push({ id: "verfuegbarkeit", g: 2, ic: "inbox", ton: "info", verb: "Verfügbarkeit pflegen",
      sub: tt("Nächste 3 Wochen · im Profil"), due: "kein Termin", tuer: onProfil ? () => onProfil("ma-verfuegbarkeit") : null });
    return { liste: L, erledigt: done };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [basis, basisErledigt, kf.anfragen, fgQ.data, verf, psaq, anwesen, heute, mappe, aushaengeOffen, name, me]);
  return { liste, erledigt, gelesen };
}

/** Lit les cartes Für dich, ou rien. `aktiv` faux (vue empruntée : nurLesen = viewAs) → AUCUN appel :
 *  team_fuer_dich_lesen lit auth.uid(), soit le compte connecté et non le MA regardé. Rend le nettoyage. */
export function fuerDichLaden({ repo = anforderungenRepository, aktiv = true, setzen }) {
  if (!aktiv) { setzen(null); return () => {}; }
  let tot = false;
  Promise.resolve().then(() => repo.fuerDich())
    .then((l) => {
      if (tot) return;
      // La carte de fuerDichAnsicht, plus la Frist du serveur (faelligkeit.frist) : « heute » se juge au jour, pas à l'étiquette.
      const frist = new Map(fuerDichGruppiert(l).flatMap((g) => g.punkte).map((p) => [p.id, (p.faelligkeit && p.faelligkeit.frist) || null]));
      setzen(fuerDichAnsicht(l).gruppen.flatMap((g) => g.karten).map((k) => ({ ...k, frist: frist.get(k.id) || null })));
    })
    .catch(() => { if (!tot) setzen(null); });
  return () => { tot = true; };
}

/** Les cartes Für dich (ou null si illisible, ou en vue empruntée). */
export function useFuerDichKarten(repo = anforderungenRepository, aktiv = true) {
  const [karten, setKarten] = useState(null);
  useEffect(() => fuerDichLaden({ repo, aktiv, setzen: setKarten }), [repo, aktiv]);
  return karten;
}
