// INFO-STANDARD · Projekte (K11, 23.12.2026) : lage1223.js à l'écran, clé projekte:info_standard_1223. Tout en bas de la page, fermée ; la carte « Zwilling · Projekte » reste comme sans la clé.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { lnAbrufVorschlagAn } from "../../../lib/lv/lnAbrufTabelle.js";
import { ABRUF_DOK_QK, dokumenteLesen } from "../abrufDokumente.js";
import { berlinTag } from "../../../lib/dates.js";
import ReicheTafel from "../../gemeinsam/ReicheTafel.jsx"; import GanzUnten from "../../gemeinsam/GanzUnten.jsx";
import { projekteLage } from "../lage1223.js";
import PlanNichtGelesen from "../../gemeinsam/PlanNichtGelesen.jsx";
import { LUECKE_TEXT, planWochenFehlen } from "../../../lib/planUngelesen.js";
import { useNichtGelesen, usePlanUngelesen } from "../../../lib/planUngelesenHook.js";

const QUELLEN = ["state:projekte"];
/** Qui fait défiler lui-même garde la main. */
let handBewegt = false;
const wache = () => { handBewegt = false; const f = () => { handBewegt = true; }; for (const a of ["wheel", "touchmove", "keydown"]) window.addEventListener(a, f, { once: true, passive: true }); };
/** Le projet s'ouvre, puis l'endroit du geste vient à l'écran dès qu'il est là ; une fois encore après, car la fiche se charge en plusieurs temps. */
/** Les propositions d'Abruf vivent derrière un onglet du LV : il s'ouvre, comme au doigt. */
const REITER = { "lv-abruf-vorschlaege-bereich": '[role="tab"][data-testid="trk-reiter-lose"], [role="tab"][data-testid^="nm-ansicht-los:"]' };
const ort = (anker) => document.querySelector(`[data-anker="${anker}"], [data-testid="${anker}"]`);
function hin(anker, bis = Date.now() + 5000, nochmal = true) {
  const el = ort(anker);
  if (el) { const ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches; (REITER[anker] ? el : el.closest(".sec") || el).scrollIntoView({ block: REITER[anker] ? "center" : "start", behavior: ruhig || !nochmal ? "auto" : "smooth" }); if (nochmal) setTimeout(() => { const t = ort(anker); if (t && Math.abs(t.getBoundingClientRect().top) > window.innerHeight / 3 && !handBewegt) hin(anker, 0, false); }, 1200); return; }
  const reiter = REITER[anker] && document.querySelector(REITER[anker]); if (reiter && reiter.getAttribute("aria-selected") !== "true") reiter.click();
  if (Date.now() < bis) setTimeout(() => hin(anker, bis), 150);
}

export default function ProjekteLage({ projekte, nachtraege, weeks, kataloge, unbekannt, planLaedt = false, oeffnen, register, heute = berlinTag(new Date()) }) {
  // G 16 : un LN freigegeben sans Abruf. Les documents ne se lisent qu'ici, quand un projet a un LV ; la même lecture que sa fiche, gardée pour elle.
  const mitLv = lnAbrufVorschlagAn() && (projekte || []).some((p) => p && !p.archiviert && !p.geloescht && Array.isArray(p.lose) && p.lose.some(Boolean));
  const q = useQuery({ queryKey: ABRUF_DOK_QK, queryFn: dokumenteLesen, enabled: mitLv }), roh = q.data;
  const dokumente = Array.isArray(roh) ? roh : roh && Array.isArray(roh.doks) ? roh.doks : null, tot = mitLv && (q.isError || !!(roh && roh.gefallen));
  const l = useMemo(() => projekteLage({ projekte, nachtraege, weeks, kataloge, heute, unbekannt, dokumente }), [projekte, nachtraege, weeks, kataloge, heute, unbekannt, dokumente]);
  usePlanUngelesen(); const ohneProjekte = useNichtGelesen(QUELLEN) && !(projekte || []).length; const planFehlt = planWochenFehlen(weeks || []);
  const hinweis = [planLaedt ? "Der Wochenplan wird noch geladen, die Stunden können noch steigen." : "", tot ? "Leistungsnachweise nicht neu gelesen: Ob Abrufe fehlen, ist gerade nicht sicher." : ""].filter(Boolean).join(" ");
  // ohne den Plan ist « Alle Projekte bleiben bei den bestellten Stunden » nicht gemessen : kein Satz, keine Punkte, der Hinweis
  if (planFehlt) return <GanzUnten anker="projekte.lage" titel="Lage der Projekte" satz="Der Wochenplan ist nicht ganz gelesen."><PlanNichtGelesen weeks={weeks || []} /></GanzUnten>;
  const punkte = l.punkte.map((p) => ({ ...p, los: p.ziel === "register" ? register : () => { wache(); oeffnen(p.projekt); hin(p.ziel); } }));
  // seite:ein_block_1224 : un projet au-dessus de ses heures commandées dit déjà, avec le même geste (Nachtrag), son LV épuisé et ses heures sans position.
  const ueber = l.punkte.filter((p) => p.ton === "rot" && p.key === `${p.projekt}|mehr`).map((p) => p.projekt), deckt = ueber.length ? { lv_alarm: { ids: ueber.map((id) => `lv-ursache:${id}:`) }, stunden_ohne_lv: { ids: ueber.map((id) => `ohne-lv:${id}:`) } } : undefined;
  return <ReicheTafel titel="Lage der Projekte" satz={ohneProjekte ? LUECKE_TEXT : l.satz} punkte={punkte} hinweis={hinweis} leer={l.punkte.length || ohneProjekte ? "" : "Hier ist gerade nichts zu tun."} anker="projekte.lage" deckt={deckt} />;
}
