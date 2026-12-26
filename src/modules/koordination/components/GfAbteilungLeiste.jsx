// ============================================================
//  GfAbteilungLeiste — T45.5 (19.11.2026, M6.a2-droits).
//  Les outils de pilotage d'UNE Abteilung, posés en tête de chaque écran de
//  son groupe de menu quand la Geschäftsführung l'ouvre. Le menu ne change pas.
//  Logique : ../gfAbteilungSteuerung.js. Clé `gf:abteilung_steuerung_1119`
//  (AUS par défaut) : sans "an", ce composant rend null AVANT tout hook de
//  lecture — aucune requête de plus, l'écran d'aujourd'hui au bit près.
// ============================================================
import { zahlOderStrich, nichtAllesGeladen } from "../../../lib/planUngelesen.js"; import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { secIkone, zeichen } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { useKoordination } from "../hooks.js";
import { useGfZahlen } from "./GfCockpit.jsx";
import { gfAbteilungsKontrolle, NICHT_GEMESSEN } from "../gfKontrolle.js";
import { istUeberfaellig } from "../logic.js";
import { NK_QK, nkOffeneSchritte } from "../../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../../lib/audit/nkGelesen1226.js";
import { gfSteuerungUntenAn } from "../gfSteuerungUnten.js";
import { navSofortAn } from "../../../lib/navSofort1223.js"; import { hauptWort1225 } from "../kachelFuhrparkGanz1225.js";
import { gfSteuerungZiel, gfAbteilungWerkzeuge, gfAbteilungSteuerungAn, GF_STEUERUNG_NK_GRUPPE, GF_STEUERUNG_OHNE_JAHR } from "../gfAbteilungSteuerung.js";

const AMPEL_PUNKT = { rot: "rot", gelb: "orange", gruen: "gruen" };
const AMPEL_KLASSE = { rot: "rot", gelb: "orange", gruen: "gruen", "": "" };
const zahl = (x) => (x == null ? tt(NICHT_GEMESSEN) : x);

/** La porte : null pour AUS, un autre profil, Disposition, Kommunikation, une vue hors Abteilung. */
export default function GfAbteilungLeiste(p) {
  const ziel = gfSteuerungZiel(p.drole, p.view, p.nav, p.an || gfAbteilungSteuerungAn);
  if (!ziel) return null;
  if (navSofortAn() && gfSteuerungUntenAn() && typeof IntersectionObserver === "function") return <GfAbteilungLeisteBeiSicht key={p.view} {...p} ziel={ziel} />;
  return <GfAbteilungLeisteInnen {...p} ziel={ziel} />;
}

/**
 * Z4 23.12 · perf:nav_sofort_1223 — LA LEISTE EST TOUT EN BAS : ELLE SE CALCULE QUAND ON Y ARRIVE, PAS PENDANT LE CLIC DU MENU.
 * Mesuré (processeur ×4) : ses nombres (l'année entière de l'entreprise) coûtaient 3,8 s à l'ouverture de « Koordination », avant le premier signe.
 * D'ici là : son titre et « wird geladen », jamais un nombre. L'impression la calcule d'abord. Si la leiste est en tête (gf:abteilung_steuerung_unten_1122 AUS), rien ne change.
 */
function GfAbteilungLeisteBeiSicht(p) {
  const [da, setDa] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (da || !ref.current) return undefined;
    const io = new IntersectionObserver((l) => { if (l.some((e) => e.isIntersecting)) setDa(true); }, { rootMargin: "0% 0% 25% 0%" });
    const uhr = setTimeout(() => ref.current && io.observe(ref.current), 60);   // après la première image de l'écran
    const druck = () => flushSync(() => setDa(true));
    window.addEventListener("beforeprint", druck);
    return () => { clearTimeout(uhr); io.disconnect(); window.removeEventListener("beforeprint", druck); };
  }, [da]);
  if (da) return <GfAbteilungLeisteInnen {...p} />;
  return (
    <section ref={ref} className="sec kf-item" data-anker="t45-5.gf-abteilung-steuerung" data-gruppe={p.ziel.gruppe} aria-busy="true">
      <div className="sec-h"><span className="sec-n">{secIkone("🧭")}</span><span className="sec-t">{tt("STEUERUNG")}</span></div>
      <div className="sec-b"><div className="kf-item-z">{tt("Wird geladen …")}</div></div>
    </section>
  );
}

/** Ce que la leiste dit, sans lecture (bancs, et l'écran une fois les données en main). */
export function GfAbteilungLeisteSicht({ w: wRoh, gruppe = "", oeffne = () => {}, istErreichbar = () => true }) { const w = wRoh.ampel === "gruen" && nichtAllesGeladen() ? { ...wRoh, ampel: "", ampelText: "nicht gelesen" } : wRoh;   // MA-3 23.12 : grün nur, wenn gelesen
  return (
    <section className={"sec kf-item " + AMPEL_KLASSE[w.ampel]} data-anker="t45-5.gf-abteilung-steuerung"
      data-rolle={w.rolle} data-gruppe={gruppe} data-ampel={w.ampel || "ungemessen"}>
      <div className="sec-h"><span className="sec-n">{secIkone("🧭")}</span>
        <span className="sec-t">{tt("STEUERUNG")} — {zeichen(w.ic)} {tt(w.titel)} · <span className="zeichen-punkt" data-farbe={AMPEL_PUNKT[w.ampel] || "grau"} aria-hidden="true" />{tt(w.ampelText)}</span></div>
      <div className="sec-b">
        <div className="gf-kachel-haupt">{zahlOderStrich(w.haupt)}</div>{w.hauptWort ? <div className="kf-item-z">{tt(w.hauptWort)}</div> : null}
        <div className="kf-item-z gf-kachel-metriken">
          {w.metriken.map((m, i) => (
            <span key={i} className={"gf-metrik" + (m.alarm ? " alarm" : "")}>{m.alarm ? "⚠ " : "• "}{tt(m.label)}: <b>{zahlOderStrich(m.wert)}</b></span>))}
          <span className={"gf-metrik" + (w.aufgaben.ueberfaellig > 0 ? " alarm" : "")}><span>{w.aufgaben.ueberfaellig > 0 ? "⚠ " : "• "}{tt("Aufgaben dieser Abteilung")}: {tt("offen")} <b>{zahl(w.aufgaben.offen)}</b> · {tt("überfällig")} <b>{zahl(w.aufgaben.ueberfaellig)}</b> · {tt("blockiert")} <b>{zahl(w.aufgaben.blockiert)}</b></span></span>
          <span className="gf-metrik"><span>• {tt("Ziele dieser Abteilung")}: {tt("offen")} <b>{zahl(w.ziele.offen)}</b> · {tt("zu prüfen")} <b>{zahl(w.ziele.zuPruefen)}</b></span></span>
          <span className="gf-metrik">• {tt("Berichte neu")}: <b>{zahl(w.berichte.neu)}</b></span>
        </div>
        <div className="kf-item-z gf-leiste-gesten">
          {w.gesten.filter(([v]) => istErreichbar(v)).map(([v, label]) => (
            <button key={v} type="button" className="btn ghost" data-ziel={v} onClick={() => oeffne(v)}>{tt(label)}</button>))}
        </div>
      </div>
    </section>
  );
}

function GfAbteilungLeisteInnen({ ziel, drole, data, fin, fuelwk, week, lnState, waState, mitarbeiter, qualis = null, rechnreg, ist, befund = null,
  goto = () => {}, istErreichbar = () => true }) {
  const ko = useKoordination({ drole, akteur: drole });
  const zahlen = useGfZahlen({ data, fin, fuelwk, week, lnState, waState, mitarbeiter: mitarbeiter || [], qualis, rechnreg, ist, befund, ohneJahr: GF_STEUERUNG_OHNE_JAHR.includes(ziel.rolle) });   // 23.12 (C2) : trois tuiles ne montrent aucun chiffre de l'année — elle n'est plus calculée pour elles
  const nkQ = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen(), enabled: ziel.gruppe === GF_STEUERUNG_NK_GRUPPE });
  const w = useMemo(() => {
    const nk = nkQ.data === undefined ? null : nkOffeneSchritte(nkQ.data || [], { jetzt: new Date().toISOString() });
    const zusatz = {
      qm: nk ? { wirksamkeitOffen: nk.wirksamkeitOffen.length, massnahmenUeberfaellig: nk.fristUeberschritten.length } : undefined,
      koordination: ko.gelesen ? { aufgabenUeberfaellig: (ko.todos || []).filter((t) => istUeberfaellig(t)).length,
        aufgabenBlockiert: (ko.todos || []).filter((t) => t && t.status === "blockiert").length } : undefined,
    };
    const { kacheln } = gfAbteilungsKontrolle({ ...((zahlen && zahlen.kachelDaten) || {}), ...zusatz }, null, null);
    const kachel = kacheln.find((k) => k.rolle === ziel.rolle) || null;
    return { hauptWort: hauptWort1225(ziel.rolle, zahlen && zahlen.quelle && zahlen.quelle.res), ...gfAbteilungWerkzeuge({ rolle: ziel.rolle, kachel,
      todos: ko.gelesen ? ko.todos : null, ziele: ko.gelesen ? ko.ziele : null, berichte: ko.gelesen ? ko.berichte : null }) };
  }, [zahlen, ko.gelesen, ko.todos, ko.ziele, ko.berichte, nkQ.data, ziel.rolle]);
  return <GfAbteilungLeisteSicht w={w} gruppe={ziel.gruppe} oeffne={goto} istErreichbar={istErreichbar} />;
}
