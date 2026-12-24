// ============================================================
//  Z1 · F5b (13.12.2026) — FUHRPARK à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien calculé).
//  Règles : fuhrparkZwilling.js. « Vorschlag übernehmen » est le geste de l'écran Fahrzeugbedarf, tel quel :
//  contrôle de collision (zuordnungPeriodeFehler), motif si le créneau est pris, puis fp.zuordnenPeriode.
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { frage } from "../../../lib/frage.js";
import { wortOderWartet, WARTET_TEXT } from "../../../lib/ehrlicheRueckmeldung.js";
import { zuordnungPeriodeFehler } from "../../fuhrpark/logic.js";
import { periodeGrundKlaeren } from "../../fuhrpark/periodeGrund.js";
import { modulVerhaltenAn } from "./schalter.js";
import { fuhrparkLage, fuhrparkBefund, ohneVersicherungZahl } from "./fuhrparkZwilling.js"; import { flotteTuev1215 } from "../../../lib/hotfixChiffresRessourcen1215.js";   // hotfix:chiffres_ressourcen_1215 R6 (AUS : null)
import ZwillingBefund from "./ZwillingBefund.jsx";
import { CONF_KEYS, useUrteilMoeglich } from "../../../lib/quellenGelesen1223.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import FuhrparkGeldPanel, { FUHRPARK_GELD_VIEWS } from "./FuhrparkGeldZwilling.jsx";   // F5b geld (13.12) : Eingänge, Fahrten, Kosten je Fahrzeug

const VIEWS = new Set(["fzliste", "fzzuord", "fzprotokoll", "fzfuehrerschein", "fzadac", "fzwartung", "fzereignis", "fzversicherung"]);
const GELD_VIEWS = new Set(FUHRPARK_GELD_VIEWS);

export default function FuhrparkZwillingPanel({ view, fp, data, mitarbeiter, akteur = "", toast = null, nurLesen = false, an = undefined, heute = undefined }) {
  const schalter = an === undefined ? modulVerhaltenAn() : !!an;
  const ein = schalter && VIEWS.has(view || "fzliste");
  const daten = useMemo(() => {
    if (!ein || !fp || fp.geladen === false || !data) return null;   // A4 (23.12) : pas encore lu ≠ rien à signaler
    const uebernehmen = async (b, v) => {
      if (nurLesen || typeof fp.zuordnenPeriode !== "function") return;
      if (!await frage({ titel: tt("Fahrzeugvorschlag übernehmen?"), text: `${v.kennzeichen || ""} → ${b.name} (${b.von}${b.bis && b.bis !== b.von ? ` – ${b.bis}` : ""})`, okLabel: tt("Übernehmen") })) return;
      const fehler = zuordnungPeriodeFehler({ mitarbeiterId: b.maId, von: b.von, bis: b.bis, fahrzeugId: v.fahrzeugId, zuordnungen: fp.zuordnungen || [] });
      const kl = await periodeGrundKlaeren({ fehler, frage });
      if (!kl.ok) { if (kl.meldung && toast) toast(tt(kl.meldung), "warn"); return; }
      try {
        await fp.zuordnenPeriode({ fahrzeugId: v.fahrzeugId, mitarbeiterId: b.maId, mitarbeiterName: b.name, von: b.von, bis: b.bis, akteur, ...(kl.grund ? { grund: kl.grund } : {}) });
        if (toast) toast(wortOderWartet(`✓ ${v.kennzeichen || ""} → ${b.name}`, "state:fuhrpark", tt(WARTET_TEXT)));
      } catch (e) { if (toast) toast(tt((e && e.message) || "Zuordnung fehlgeschlagen"), "err"); }
    };
    let lage;
    try { lage = fuhrparkLage({ data, mitarbeiter: mitarbeiter || [], fp, heute: heute || heuteIso() }); } catch { lage = null; }
    return { lage, view, heute: heute || heuteIso(), uebernehmen, darf: !nurLesen, flotte: flotteTuev1215(fp.fahrzeuge, heute || heuteIso()), ohneVersicherung: ohneVersicherungZahl(fp.fahrzeuge, fp.versicherungen) };
  }, [ein, fp, data, mitarbeiter, akteur, toast, nurLesen, view, heute]);
  const kann = useUrteilMoeglich(data && data.weeks, mitarbeiter); if (schalter && !kann.plan) return null;   /* A4 23.12 : plan non lu ; le bandeau du plan le dit */ if (schalter && !kann.conf && GELD_VIEWS.has(view)) return <LeseFehlerHinweis quelle={CONF_KEYS} className="hint" />; if (schalter && !kann.stamm && (ein || GELD_VIEWS.has(view))) return <LeseFehlerHinweis quelle="app:stammdaten" className="hint" />;
  if (GELD_VIEWS.has(view)) return schalter && !(fp && fp.geladen === false) ? <FuhrparkGeldPanel view={view} fp={fp} data={data} mitarbeiter={mitarbeiter} heute={heute} /> : null;
  if (!daten) return null;
  return <ZwillingBefund an rechne={rechne} daten={daten} ueber="Zwilling · Fuhrpark" anker="zwilling.fuhrpark" />;
}
const rechne = (d) => { if (d.lage === null) throw new Error("lage"); return fuhrparkBefund(d); };
