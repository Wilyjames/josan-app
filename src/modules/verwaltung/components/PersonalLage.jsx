// A3-PERSONAL · 23.12.2026 — die Lage zuerst (INFO-STANDARD) in Personal, Abwesenheiten und Stammdaten.
// Clé personal:lage_zuerst_1223, AUS = rien rendu, rien calculé. Aucune lecture de plus dans Dokumente et Stammdaten ;
// Urlaub relit la liste des Anträge par la même porte et la même clé de cache que le panneau du Zwilling.
import { useEffect, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { heuteIso, isoDay, revDate } from "../../../lib/dates.js";
import { useAbgelehnt } from "../../../lib/leseAbgelehnt.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js";
import { useAntraegeLage } from "../personalLageLesen.js"; import { useUrteilMoeglich } from "../../../lib/quellenGelesen1223.js"; import { LUECKE_TEXT } from "../../../lib/planUngelesen.js";
import { adresseBauen } from "../../../lib/navigation/adresse.js";
import LageZuerst from "../../gemeinsam/LageZuerst.jsx";
import { hinZu } from "../../gemeinsam/hinZu.js";
import { zuSchirm } from "../../suche/ziel.js";
import { antragSchluessel } from "../../antraege/sucheQuellen.js";
import { kannBearbeiten } from "../../antraege/logic.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { schreibWacheFehler } from "./schreibWache.js";
import { planEinsaetze } from "../../zwillingRegler/verhalten/PersonalZwilling.jsx";
import { nachweisZeilen, stammBefund, unterweisungBefund } from "../../zwillingRegler/verhalten/personalZwilling.js";
import { urlaubAnspruchStandardFest } from "../urlaubSaisieFest.js";
import { urlaubAnspruchAnzeige, laeuftAbListe, nichtPlanbar } from "../logic.js"; import { nachweisSperrt } from "../nachweisSperrt1223.js";
import { personalLageAn, nachweisLage, urlaubLage, abwesenheitLage, stammLage, schulungLage, psaLage } from "../personalLage.js";
import { verwaltungRepository } from "../repository.js";
import { krankOhneAU } from "../../abwesenheit/logic.js";
import { adressStatus, darfBaustellenAdresseBearbeiten } from "../../stammdaten/baustellenAdressen.js";
import { baustellenAdresseFelder } from "../../../lib/baustellen-adresse.js";
import { clean } from "../../../lib/format.js";

const uhrBerlin = () => new Date().toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });

/** Le Wochenplan, à la semaine de ce jour (`/plan/kw52-2026`) ; la coque juge le droit. */
function zumPlan(datum) {
  const d = new Date(`${datum}T12:00:00`);
  if (!Number.isNaN(d.getTime())) d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  try { window.history.pushState(window.history.state, "", adresseBauen({ view: "plan", montag: revDate(isoDay(d)) ? isoDay(d) : null })); } catch { return; }
  window.dispatchEvent(new window.PopStateEvent("popstate", { state: null }));
}

/** Ce que CE profil peut faire de la ligne : le mot du bouton, ou null = aucun bouton (il lirait une porte fermée). */
function wortFuer(t, { drole, freigabeDarf = false, auDarf = false, stammDarf = false }) {
  const offen = (v) => ansichtenVon(drole).includes(v);
  switch (t.art) {
    case "antrag": return !offen("antr") ? null : kannBearbeiten(drole, t.typ) ? "Antrag entscheiden" : "Antrag ansehen";
    case "plan": return !offen("plan") ? null : schreibWacheFehler("plan", "lage") ? "Im Wochenplan ansehen" : t.text;
    case "freigabe": return freigabeDarf ? t.text : "Freigabe ansehen";
    case "au": return auDarf ? t.text : "Liste öffnen";
    case "konten": return schreibWacheFehler("urlaubkonto", "urlaubSpeichern") ? "Liste öffnen" : t.text;
    case "adressen": return darfBaustellenAdresseBearbeiten(drole) ? t.text : "Adressen ansehen";
    case "mitarbeiter": case "person": return stammDarf ? t.text : "Mitarbeiter ansehen";
    case "schulung": return schreibWacheFehler("verwaltung", "schulungSpeichern") ? null : t.text;
    case "bestellen": return schreibWacheFehler("verwaltung", "psaBestellungSpeichern") ? "Bestellungen ansehen" : t.text;
    case "akte": case "bald": return schreibWacheFehler("verwaltung", "dokumentSpeichern") ? (t.art === "akte" ? "Akte öffnen" : "Liste öffnen") : t.text;
    default: return t.text;
  }
}

/** Le geste d'une ligne. `Anfordern` : le bouton de la maison (sa question, son droit, son Verlauf). */
function geste({ Anfordern, vw, toast, akteur, person, ...recht }) {
  const akte = (maId) => { if (!person) return; person({ id: maId, t: Date.now() }); setTimeout(() => hinZu("[data-anker=\"verwaltung.unterlagenkasten\"]"), 60); };
  return (f, erster) => {
    const t = f.tun;
    if (t.art === "anfordern" && Anfordern) return <>{!schreibWacheFehler("verwaltung", "dokumentAnfordern") && <Anfordern vw={vw} toast={toast} maId={t.maId} typId={t.typId} typName={t.typName} akteur={akteur} mitName />}
      <button type="button" className="btn-ghost sm" data-anker="lage-akte" onClick={() => akte(t.maId)}>{tt("Akte öffnen")}</button></>;
    const wort = wortFuer(t, recht); if (!wort) return <span className="fns">{tt("Dran")}: {t.dran}</span>;
    const los = { akte: () => akte(t.maId), bald: () => hinZu("[data-anker=\"dokumente.bald\"]"),
      antrag: () => zuSchirm("antr", antragSchluessel({ id: t.id })), plan: () => zumPlan(t.datum), au: () => hinZu("[data-anker=\"einsatzleiter-antr-au-fehlt\"]"),
      freigabe: () => hinZu(`[data-anker="einsatzleiter-freigabe-decider"][data-id="${String(t.id).replace(/["\\]/g, "")}"]`) || hinZu("[data-anker=\"einsatzfreigaben\"]"), konten: () => hinZu("[data-anker=\"urlaub.konten\"]"),
      schulung: () => hinZu("[data-anker=\"schulung.neu\"]") || hinZu("[data-anker=\"schulungen\"]"), bestellen: () => hinZu("[data-anker=\"psa.bestellungen\"]"),
      adressen: () => hinZu("#stamm-adressen"), mitarbeiter: () => hinZu("[data-anker=\"stammdaten.mitarbeiter-suche\"]"), person: () => hinZu("[data-anker=\"stammdaten.onboarding-checkliste\"]") || hinZu("[data-anker=\"stammdaten.mitarbeiter-suche\"]") }[t.art];
    return <button type="button" className={erster ? "bst-ok" : "btn-ghost sm"} data-anker="lage-tun" data-art={t.art} onClick={los}>{tt(wort)}</button>;
  };
}

function Nachweise({ vw, mitarbeiter, weeks, einstellungen, vorsorge, ...rest }) {
  const lage = useMemo(() => {
    const heute = heuteIso(), schichten = planEinsaetze(weeks || []);
    const zeilen = nachweisZeilen({ art: vorsorge ? "medizinisch" : "dokumente", mitarbeiter, maDokumente: vw.maDokumente || [], dokumentTypen: vw.dokumentTypen || [], maFunktionen: vw.maFunktionen || {}, einstellungen, schichten, heute });
    return nachweisLage({ zeilen, schichten, heute, uhrzeit: uhrBerlin(), vorsorge, sperrt: vorsorge ? undefined : nachweisSperrt(nichtPlanbar(mitarbeiter, vw.maDokumente || [], vw.dokumentTypen || [], vw.maFunktionen || {}, new Date(), einstellungen)), bald: vorsorge ? [] : laeuftAbListe(vw.maDokumente || [], vw.dokumentTypen || [], mitarbeiter, new Date()).filter((d) => d.kategorie !== "medizinisch" && d.kategorie) });
  }, [vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, mitarbeiter, weeks, einstellungen, vorsorge]);
  return <LageZuerst lage={lage} anker="personal.lage" knopf={geste({ vw, ...rest })} />;
}

function Urlaub({ vw, mitarbeiter, weeks, ...rest }) {
  const q = useAntraegeLage(), { refetch } = q, gefallen = !!useLeseFehler("state:antraege"), vorher = useRef(gefallen);
  useEffect(() => { if (vorher.current && !gefallen) refetch(); vorher.current = gefallen; }, [gefallen, refetch]);   // S2 24.12 : eine gefallene Lesung gibt [] MIT Erfolg ; kommt sie zurück, wird neu gelesen
  const lage = useMemo(() => {
    if (q.isLoading) return null;
    const konten = vw.urlaubKonto || {}, aktiv = mitarbeiter.filter((m) => m && m.id && !m.deletedAt);
    const ohneAnspruch = aktiv.filter((m) => { const k = konten[m.id] || {}; return urlaubAnspruchAnzeige(k, urlaubAnspruchStandardFest(m, k.jahr)).wert == null; });
    return urlaubLage({ antraege: q.isError || gefallen ? null : q.data, schichten: planEinsaetze(weeks || []), ohneAnspruch, konten: aktiv.length, heute: heuteIso(), uhrzeit: uhrBerlin() });
  }, [q.isLoading, q.isError, q.data, gefallen, vw.urlaubKonto, mitarbeiter, weeks]);
  return <LageZuerst lage={lage} anker="personal.lage" knopf={geste({ vw, ...rest })} />;
}

function Schulungen({ vw, mitarbeiter, weeks, ...rest }) {
  const lage = useMemo(() => {
    const heute = heuteIso(), schichten = planEinsaetze(weeks || []), schulungen = vw.schulungen || [];
    return schulungLage({ schulungen, unterweisung: unterweisungBefund({ mitarbeiter, schulungen, schichten, heute }).zeilen, mitarbeiter, schichten, heute, uhrzeit: uhrBerlin() });
  }, [vw.schulungen, mitarbeiter, weeks]);
  return <LageZuerst lage={lage} anker="personal.lage" knopf={geste({ vw, ...rest })} />;
}

function Psa({ vw, mitarbeiter, weeks, einstellungen, ...rest }) {
  const lage = useMemo(() => {
    const heute = heuteIso(), schichten = planEinsaetze(weeks || []);
    const typen = (vw.dokumentTypen || []).filter((t) => t && t.kategorie === "psa_quittung"), psa = new Set(typen.map((t) => t.id));   // nur die Quittungen : dasselbe Ergebnis, ohne jeden anderen Nachweis mitzurechnen
    const zeilen = !typen.length ? [] : nachweisZeilen({ art: "psa", mitarbeiter, maDokumente: (vw.maDokumente || []).filter((d) => d && psa.has(d.typId)), dokumentTypen: typen, maFunktionen: vw.maFunktionen || {}, einstellungen, schichten, heute });
    return psaLage({ zeilen, artikel: vw.psaArtikel || [], bestellungen: vw.psaBestellungen || [], schichten, heute, uhrzeit: uhrBerlin() });
  }, [vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, vw.psaArtikel, vw.psaBestellungen, mitarbeiter, weeks, einstellungen]);
  return <LageZuerst lage={lage} anker="personal.lage" knopf={geste({ vw, ...rest })} />;
}

/** Personal : Dokumente, Medizinische Unterlagen (Vorsorge, qui lit la santé seulement) et Urlaub. */
const LUECKE = Object.freeze({ satz: LUECKE_TEXT, faelle: [] });   // S2 24.12 : ohne Plan oder Personen wäre « niemand gesperrt » erfunden
export default function PersonalLage({ view, vw, med = false, mitarbeiter = [], ...rest }) {
  const urteil = useUrteilMoeglich(rest.weeks, mitarbeiter);
  if (!personalLageAn() || !vw || vw.laedt || vw.lesefehler || vw.leseOhneDaten === true) return null;
  if ((!urteil.plan || !urteil.stamm) && (["urlaubverw", "dokumente", "schulungen", "psakleidung"].includes(view) || (view === "medizinisch" && med))) return <LageZuerst lage={LUECKE} anker="personal.lage" knopf={() => null} />;
  if (view === "urlaubverw") return <Urlaub vw={vw} mitarbeiter={mitarbeiter} {...rest} />;
  if (view === "dokumente") return <Nachweise vw={vw} mitarbeiter={mitarbeiter} {...rest} />;
  if (view === "schulungen") return <Schulungen vw={vw} mitarbeiter={mitarbeiter} {...rest} />;
  if (view === "psakleidung") return <Psa vw={vw} mitarbeiter={mitarbeiter} {...rest} />;
  return view === "medizinisch" && med ? <Nachweise vw={vw} mitarbeiter={mitarbeiter} vorsorge {...rest} /> : null;
}

/** Abwesenheiten : tout vient de l'écran, aucune lecture de plus. */
export function AbwesenheitenLage({ liste, heuteWeg, antraege, weeks, mitarbeiter = [], heute, gelesen = true, drole = "", freigabeDarf = false, auDarf = false }) {
  useAbgelehnt("state:antraege", !(antraege || []).length);   // MA-1 24.12 : leer, weil abgelehnt ≠ « niemand abwesend » ; der Schirm fragt den Lesestand selbst
  const urteil = useUrteilMoeglich(weeks, mitarbeiter), offen = !urteil.plan || !urteil.stamm;   // S2 24.12 : « 3 von 0 Kollegen »
  const freigaben = useQuery({ queryKey: ["verwaltung", "einsatzfreigaben"], queryFn: () => verwaltungRepository.einsatzFreigaben(), enabled: personalLageAn() }).data || null;   // dieselbe Liste wie der Block darunter
  const lage = useMemo(() => (offen && gelesen && personalLageAn() ? LUECKE : personalLageAn() ? abwesenheitLage({ liste, heuteWeg, antraege: antraege || [], freigaben, gelesen, heute: heute || heuteIso(), uhrzeit: uhrBerlin(),
    gesamt: mitarbeiter.filter((m) => m && !m.deletedAt).length, schichten: planEinsaetze(weeks || []), au: krankOhneAU(antraege || [], heute || new Date()) }) : null),
  [offen, liste, heuteWeg, antraege, weeks, mitarbeiter, freigaben, heute, gelesen]);
  return <LageZuerst lage={lage} anker="abwesenheiten.lage" knopf={geste({ drole, freigabeDarf, auDarf })} />;
}

/** Stammdaten. `kontaktLesbar` : le profil écrit les fiches, rien ne lui est masqué. */
export function StammLage({ sd, weeks = [], vw, qualis = null, kontaktLesbar = false, drole = "" }) {
  useAbgelehnt("app:stammdaten", !(sd && (sd.mitarbeiter || []).length)); useAbgelehnt("state:verwaltung", !!(vw && vw.ohneWert));   // MA-1 24.12 : leer, weil abgelehnt ≠ leer
  const ungelesen = !!useLeseFehler("state:verwaltung") && !!(vw && vw.ohneWert);
  const an = personalLageAn() && !!vw && !vw.laedt && !vw.lesefehler && !ungelesen && !!sd;
  const urteil = useUrteilMoeglich(weeks, sd && sd.mitarbeiter), offen = !urteil.plan || !urteil.stamm;   // S2 24.12 : nicht gelesen ist nicht « 0 Kollegen »
  const lage = useMemo(() => {
    if (!an) return null; if (offen) return LUECKE;
    const heute = heuteIso(), schichten = planEinsaetze(weeks);
    const befund = stammBefund({ sd, weeks, schichten, heute, qualis: Array.isArray(qualis) ? qualis : null, maDokumente: vw.maDokumente || [], dokumentTypen: vw.dokumentTypen || [], maFunktionen: vw.maFunktionen || {}, einstellungen: sd });
    return stammLage({ befundZeilen: befund.zeilen, mitarbeiter: sd.mitarbeiter || [], ohneAdresse: new Set([...new Set(schichten.filter((s) => s.datum >= heute).map((s) => clean(s.baustelle)))].filter((b) => b && b !== "—" && adressStatus(baustellenAdresseFelder(sd, b)) === "fehlt")), schichten, heute, uhrzeit: uhrBerlin(), kontaktLesbar });
  }, [an, offen, sd, weeks, vw, qualis, kontaktLesbar]);
  if (!lage) return null;
  return <LageZuerst lage={lage} anker="stammdaten.lage" knopf={geste({ drole, stammDarf: kontaktLesbar })}
    verweis={lage.verweis && ansichtenVon(drole).includes(lage.verweis.view) ? <button type="button" className="linkbtn no-print" data-anker="lage-verweis" onClick={() => zuSchirm(lage.verweis.view, "")}>{lage.verweis.text}</button> : null} />;
}
