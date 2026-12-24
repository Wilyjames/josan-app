// DIE BAUSTELLE GANZ (A1, 23.12.2026) — la carte tout en bas du Kasten ouvert, fermée sur une ligne (Chef, 23.12, 23:05). Affichage seul : la règle vit dans ../baustelleKarte1223.js,
// la ligne dans modules/gemeinsam/info. Clé baustelle:karte_1223 (AUS : rien, avant toute lecture). N'écrit rien, n'envoie rien.
// Projets, prix et plans de sécurité ne se lisent que pour qui y a droit aujourd'hui (mêmes portes que la pastille Projekt et KastenSipla).
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { rechteDienst } from "../../../lib/dienste.js";
import { berlinTag, berlinZeit } from "../../../lib/dates.js";
import { weekEinsaetzeGemerkt } from "../../../lib/weekEinsaetzeCache.js";
import { InfoListe } from "../../gemeinsam/info/InfoZeile.jsx";
import { ordnen } from "../../gemeinsam/info/info.js";
import GanzUnten from "../../gemeinsam/GanzUnten.jsx";
import { lnBaustellenboxen } from "../../ln/management.js";
import { wochenplanProjekteLesen, WOCHENPLAN_PROJEKTE_QK } from "../../projekte/wochenplanProjekte.js";
import { projektierungDarf, projektierungModulAn } from "../../projektierung/schalter.js";
import { kastenStand, useAbgleichStand } from "../../projektierung/abgleichStand.js";
import { sprungAnfordern } from "../../projektierung/sprung.js";
import { zuSchirm } from "../../suche/ziel.js";
import { letzterVersand } from "../planSenden.js";
import { baustelleKarte } from "../baustelleKarte1223.js";
import { baustelleKarteAn } from "../baustelleSchalter1223.js";

const ZUERST = 3, EINE_MINUTE = 60000;
const katalogeLesen = async () => (await import("../../projekte/repository.js")).projekteRepository.kataloge();
const siplaLesen = async () => (await import("../../projektierung/repository.js")).projektierungRepository.auflisten();
const tafelLaden = () => import("../../projektierung/wochenplanBindung.js");

/** Le champ du Kasten ouvert : la case du jour (`data-tag-i`), puis son champ. Rend false quand il n'est pas là. */
function zumFeld({ d = null, feld }) {
  const kasten = document.getElementById("k2-detail"), tag = kasten && d != null ? kasten.querySelector(`.k2-day[data-tag-i="${d}"]`) : null, wo = d != null ? tag : kasten;
  if (!wo) return false;   // le jour demandé n'est pas affiché : jamais le champ d'un autre jour
  const e = feld === "team" ? wo.querySelector('[data-anker="k2-funktion"]') || wo.querySelector(".k2-pers") : feld === "luecken" ? wo.querySelector('[data-anker="kasten.luecken"]') : wo.querySelector(`[data-anker="${feld === "kunde" ? "k2-kunde" : feld}"]`);
  const ziel = e || tag; if (!ziel) return false;
  ziel.scrollIntoView({ block: "center" });
  const f = ziel.matches("input,select,textarea,button") ? ziel : ziel.querySelector("input,select,textarea"); if (f) f.focus({ preventScroll: true });
  return true;
}
function zumSenden() {
  const falte = document.querySelector('details[data-falte="plan-senden"]'); if (falte) falte.open = true;
  const e = document.querySelector('[data-anker="plan.senden-zeile"]') || falte; if (!e) return false;
  e.scrollIntoView({ block: "center" }); return true;
}

export default function BaustelleKarte(props) { return baustelleKarteAn() && props.week && props.bi != null ? <Karte {...props} /> : null; }

function Karte({ week, bi, data, drole, statusMap = null, statusLaedt = false, nichtGesendet = null, ausser = null, waState = null, lnState = null, rechnreg = null, oeffneZiel = null, tagZeigen = null, zusatzOeffnen = null, toast = null }) {
  const [alle, setAlle] = useState(false), sd = (data && data.stammdaten) || null;
  const mitProjekt = rechteDienst.darf("projekte", drole), mitSipla = projektierungModulAn() && projektierungDarf(drole);
  const pq = useQuery({ queryKey: WOCHENPLAN_PROJEKTE_QK, queryFn: wochenplanProjekteLesen, enabled: mitProjekt, staleTime: EINE_MINUTE });
  const kq = useQuery({ queryKey: ["projekte", "kataloge"], queryFn: katalogeLesen, enabled: mitProjekt, staleTime: EINE_MINUTE });
  const sq = useQuery({ queryKey: ["projektierung", "index"], queryFn: siplaLesen, enabled: mitSipla, staleTime: EINE_MINUTE });
  const tq = useQuery({ queryKey: ["projektierung", "tafel-regel"], queryFn: tafelLaden, enabled: mitSipla, staleTime: Infinity, structuralSharing: false });
  const abgleich = useAbgleichStand(), jetzt = new Date(), heute = berlinTag(jetzt), uhr = berlinZeit(jetzt).slice(-5);
  const sipla = useMemo(() => {
    if (!mitSipla) return undefined;
    if (!sq.isSuccess || !tq.isSuccess || !Array.isArray(sq.data && sq.data.eintraege)) return null;
    const nurDiese = { ...week, blocks: (week.blocks || []).map((x, i) => (i === bi ? x : null)) };
    return tq.data.tafel({ weeks: [nurDiese], eintraege: sq.data.eintraege, heute });
  }, [mitSipla, sq.isSuccess, sq.data, tq.isSuccess, tq.data, week, bi, heute]);
  const box = useMemo(() => lnBaustellenboxen(week, lnState || {}, sd).find((x) => x.bi === bi) || null, [week, lnState, sd, bi]);
  const wocheGesendet = !!letzterVersand(week, waState);
  const projekte = !mitProjekt ? undefined : pq.isSuccess && Array.isArray(pq.data) ? pq.data : null, kataloge = useMemo(() => (!mitProjekt ? undefined : kq.isSuccess ? kq.data || {} : null), [mitProjekt, kq.isSuccess, kq.data]);
  const k = useMemo(() => baustelleKarte({ week, bi, heute, uhr, einsaetze: weekEinsaetzeGemerkt(week), statusMap: statusLaedt ? null : statusMap, nichtGesendet, wocheGesendet, ausser, box, rechnungen: (rechnreg && rechnreg.rows) || [], adressen: sd && sd.baustellenAdr, projekte, kataloge, sipla,
    abgleich: mitSipla ? (d) => kastenStand(abgleich, `${week.tag}|${bi}|${d}`) : null }), [week, bi, heute, uhr, statusLaedt, statusMap, nichtGesendet, wocheGesendet, ausser, box, rechnreg, sd, projekte, kataloge, sipla, mitSipla, abgleich]);
  const laedt = (mitProjekt && (pq.isLoading || kq.isLoading)) || (mitSipla && (sq.isLoading || tq.isLoading)) || statusLaedt;
  const reihe = ordnen(k.punkte), mehr = reihe.length - ZUERST;
  const oeffnen = (z) => {
    if (z.art === "projekt") return zuSchirm("projekte", `projekt:${z.id}`);
    if (z.art === "sipla") return sprungAnfordern({ id: z.id || null, nummer: z.nummer });
    if (z.art === "sipla-schicht") return zusatzOeffnen && zusatzOeffnen(z.d);
    const ok = z.art === "ln" ? !!oeffneZiel && oeffneZiel({ view: "ln" }) !== false : z.art === "senden" ? zumSenden() : zumFeld(z);
    if (ok) return null;
    // Un seul jour est affiché : toute la semaine revient, puis le champ.
    if (z.art === "feld" && tagZeigen) { tagZeigen(); setTimeout(() => zumFeld(z), 200); return null; }
    return toast && toast(tt(z.art === "ln" ? "Die Leistungsnachweise sind für dein Profil nicht freigeschaltet." : "Plan senden ist für dein Profil nicht freigeschaltet."), "warn");
  };
  return (
    <div className="no-print" style={{ marginTop: 12 }}><GanzUnten hier anker="wochenplan.baustelle-unten" titel="Stand dieser Baustelle" satz={k.satz}>
    <section data-anker="wochenplan.baustelle-karte" data-punkte={k.punkte.length} aria-label={tt("Stand dieser Baustelle")}>
      <p style={{ margin: "0 0 8px", fontWeight: 620 }} data-anker="baustelle-karte.satz">{tt(k.satz)}</p>
      <InfoListe punkte={alle ? reihe : reihe.slice(0, ZUERST)} oeffnen={oeffnen} gut={k.gut} leer="" />
      {mehr > 0 ? <button type="button" className="btn ghost sm" data-anker="baustelle-karte.alle" aria-expanded={alle} onClick={() => setAlle((x) => !x)}>{alle ? tt("Weniger zeigen") : `${tt("Alle zeigen")} (${reihe.length})`}</button> : null}
      {k.ungelesen.length ? <p className="hint" role="status" data-anker="baustelle-karte.ungelesen">{laedt ? tt("Wird noch gelesen") : tt("Nicht gelesen")}: {k.ungelesen.map((x) => tt(x)).join(", ")}</p> : null}
    </section></GanzUnten></div>
  );
}
