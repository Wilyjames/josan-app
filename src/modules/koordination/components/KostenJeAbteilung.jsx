// ============================================================
//  22.11.2026 · n°1020 — ÜBERWACHUNG : « KOSTEN JE ABTEILUNG ».
//  Lecture seule. Rendu seulement sous la clé `ueberwachung:kosten_abteilung_1122`
//  (la garde est chez l'appelant, UeberwachungTab) ; les sommes viennent toutes
//  de `kostenAbteilung.js`, qui cite la porte existante de chacune.
//
//  UNE ABTEILUNG QUE LE PROFIL NE LIT PAS N'EST PAS LUE : sa requête reste
//  éteinte (`enabled: false`) et sa ligne dit « nicht gemessen ».
//  Les clés de requête sont celles des écrans propriétaires — même cache, pas
//  de seconde lecture.
//
//  23.11.2026 · n°1065 — LIGNE « MATERIAL » (Mietmaterial) sous la clé
//  `ueberwachung:kosten_material_1123`. AUS : `useQueries` reçoit une liste
//  VIDE — aucune requête créée, le rendu des quatre lignes à l'identique.
//  AN : la requête de l'écran Mietmaterial (`material/hooks.js#useMaterial`,
//  clé ["material","inventar"]), éteinte tant que le profil n'ouvre pas la
//  vue « material » OU ne lit pas les montants du Mietmaterial
//  (`mieteGeldSicht(drole)`, la règle de l'écran) : ligne « nicht gemessen ».
// ============================================================
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueries } from "@tanstack/react-query";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { zahlOderStrich } from "../../../lib/planUngelesen.js";
import { heuteIso } from "../../../lib/dates.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { unterkunftRepository, unterkunftVertragRepository, unterkunftZahlungRepository, UNTERKUNFT_QK } from "../../unterkunft/repository.js";
import { fuhrparkRepository } from "../../fuhrpark/repository.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { materialRepository } from "../../material/repository.js";
import { mieteGeldSicht, mieteHeute } from "../../material/miete.js";
import {
  KOSTEN_PERIODEN, KOSTEN_PERIODE_WORT, kostenPeriode, kostenPeriodeSchritt, kostenJeAbteilung, kostenMaterialAn,
} from "../kostenAbteilung.js"; import { kostenVollAn } from "../kostenAbteilungVoll1224.js"; import { Zahl, ZahlTeileZeile } from "../../statistik/components/ZahlAuf.jsx"; import { useZahlAuf } from "../../statistik/zahlAuf1224.js"; import { SUMME } from "../../statistik/zahlTeile1224.js"; import { abteilungTeile } from "../abteilungTeile1225.js";

const KEIN_RECHT = "nicht dein Bereich";
const bereit = (q) => !!q && q.isSuccess && q.data !== undefined;

export default function KostenJeAbteilung({ istErreichbar = () => false, goto = null, heute = null, startPeriode = "woche", drole = null }) {
  const [art, setArt] = useState(KOSTEN_PERIODEN.includes(startPeriode) ? startPeriode : "woche");
  const [anker, setAnker] = useState(() => String(heute || heuteIso()).slice(0, 10));
  const periode = useMemo(() => kostenPeriode(art, anker), [art, anker]);
  const lesbar = (view) => { try { return istErreichbar(view) === true; } catch { return false; } };

  const darfKf = lesbar("fuel"), darfUk = lesbar("unterkunft"), darfSchu = lesbar("kosten"), darfFp = lesbar("fzkosten");
  const qKf = useQuery({ queryKey: ["kraftstoff", "leitstand"], queryFn: () => kraftstoffRepository.leitstand(), enabled: darfKf });
  const qU = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste(), enabled: darfUk });
  const qV = useQuery({ queryKey: ["unterkunft", "vertraege"], queryFn: () => unterkunftVertragRepository.liste(), enabled: darfUk });
  const qZa = useQuery({ queryKey: ["unterkunft", "zahlungen"], queryFn: () => unterkunftZahlungRepository.liste(), enabled: darfUk });
  const qVw = useQuery({ queryKey: ["verwaltung", "uebersicht"], queryFn: () => verwaltungRepository.uebersicht(), enabled: darfSchu });
  const qFp = useQuery({ queryKey: ["fuhrpark", "uebersicht"], queryFn: () => fuhrparkRepository.uebersicht(), enabled: darfFp });
  // n°1065 : AUS → liste vide, aucune requête ; AN → la requête de l'écran Mietmaterial, éteinte sans droit de vue ou sans montants.
  const matAn = kostenMaterialAn();
  const darfMat = matAn && lesbar("material");
  const geldMat = matAn && (() => { try { return mieteGeldSicht(drole) === true; } catch { return false; } })();
  const [qMat] = useQueries({ queries: matAn
    ? [{ queryKey: ["material", "inventar"], queryFn: () => materialRepository.uebersicht(), enabled: darfMat && geldMat }] : [] });

  const quellen = {
    kraftstoff: darfKf && bereit(qKf) ? { anfragen: (qKf.data && qKf.data.anfragen) || [], voll: qKf.data || null } : undefined,
    unterkunft: darfUk && bereit(qU) && bereit(qV) && bereit(qZa)
      ? { unterkuenfte: qU.data || [], vertraege: qV.data || [], zahlungen: qZa.data || [], voll: true } : undefined,
    schulung: darfSchu && bereit(qVw) ? { kostenPositionen: (qVw.data && qVw.data.kostenPositionen) || [], voll: qVw.data || null } : undefined,
    fuhrpark: darfFp && bereit(qFp) ? { kfzKosten: (qFp.data && qFp.data.kfzKosten) || [], voll: qFp.data || null } : undefined,
    ...(matAn ? { material: darfMat && geldMat && bereit(qMat) ? { miete: (qMat.data && qMat.data.miete) || [], heute: mieteHeute(), voll: qMat.data || null } : undefined } : {}),
  };
  const t = matAn ? kostenJeAbteilung({ periode, lesbar, quellen, material: true, geldSichtbar: geldMat })
    : kostenJeAbteilung({ periode, lesbar, quellen });
  const za = useZahlAuf(), auf = { za, drole, goto, spalten: 2, fest: false, rechne: (a, darf) => abteilungTeile(a, darf, { t, quellen, periode }) };   // Z2 25.12. : jeder Betrag öffnet sich (statistik:zahl_oeffnet_1224)
  // N6 24.12 : kein Recht, unterwegs und gefallen sind drei verschiedene Dinge ; eine gefallene Lesung versucht der Schirm selbst noch einmal.
  const fragen = [qKf, qU, qV, qZa, qVw, qFp, qMat].filter(Boolean), laedt = fragen.some((q) => q.isFetching), gefallen = fragen.filter((q) => q.isError);
  const nochmal = () => { gefallen.forEach((q) => q.refetch()); }, zweiter = useRef(false);
  useEffect(() => { if (!gefallen.length || zweiter.current) return undefined; zweiter.current = true; const u = setTimeout(nochmal, 700); return () => clearTimeout(u); }, [gefallen.length]);   // eslint-disable-line react-hooks/exhaustive-deps
  const namen = (f) => t.zeilen.filter((z) => !z.gemessen && f(z.grund)).map((z) => z.titel), fremd = namen((g) => g !== "nicht_gelesen"), offen = namen((g) => g === "nicht_gelesen");

  return (
    <section className="sec" data-anker="kostenblick-abteilung" data-periode={art} data-von={periode ? periode.von : ""} data-bis={periode ? periode.bis : ""}>
      <div className="sec-h"><span className="sec-n">{secIkone("💶")}</span>
        <span className="sec-t">{tt("KOSTEN JE ABTEILUNG")}</span></div>
      <div className="sec-b">
        <div className="row" style={{ gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          <div className="seg" role="group" aria-label={tt("Zeitraum")}>
            {KOSTEN_PERIODEN.map((p) => (
              <button key={p} type="button" className={art === p ? "on" : ""} aria-pressed={art === p}
                data-anker={`kostenblick-abteilung.${p}`} onClick={() => setArt(p)}>{tt(KOSTEN_PERIODE_WORT[p])}</button>
            ))}
          </div>
          <button type="button" className="btn-ghost sm" aria-label={tt("zurück")} data-anker="kostenblick-abteilung.zurueck"
            onClick={() => setAnker(kostenPeriodeSchritt(art, anker, -1))}>‹</button>
          <b data-anker="kostenblick-abteilung.zeitraum">{periode ? periode.label : "—"}</b>
          <button type="button" className="btn-ghost sm" aria-label={tt("weiter")} data-anker="kostenblick-abteilung.weiter"
            onClick={() => setAnker(kostenPeriodeSchritt(art, anker, 1))}>›</button>
        </div>
        <table className="tbl" style={{ marginTop: 8 }}>
          <thead><tr><th>{tt("Abteilung")}</th><th>{tt("Kosten")}</th></tr></thead>
          <tbody>
            {t.zeilen.map((z) => (
              <Fragment key={z.rolle}><tr data-rolle={z.rolle} data-gemessen={z.gemessen ? "ja" : "nein"} title={tt("Quelle")+ ": " + z.quelle}>
                <td>{z.gemessen && typeof goto === "function"
                  ? <button type="button" className="btn-ghost sm" data-anker={`kostenblick-abteilung.oeffnen.${z.rolle}`}
                    onClick={() => goto(z.view)}>{z.ic} {tt(z.titel)} ›</button>
                  : <span>{z.ic} {tt(z.titel)}</span>}</td>
                <td data-betrag={z.gemessen ? z.betrag.toFixed(2) : ""}>{z.gemessen ? <Zahl za={za} k={z.rolle} s="kosten" leer={!z.betrag}>{zahlOderStrich(euro(z.betrag))}</Zahl> : <span className="muted">{tt(z.grund === "kein_recht" || z.grund === "geld_verborgen" ? KEIN_RECHT : laedt ? "wird gelesen" : "nicht gelesen")}</span>}</td>
              </tr><ZahlTeileZeile {...auf} k={z.rolle} /></Fragment>
            ))}
          </tbody>
          <tfoot><tr data-rolle="gesamt"><th>{t.vollstaendig ? tt("Gesamt") : tt("Gesamt (gemessen)")}</th>
            <th data-betrag={t.gesamt == null ? "" : t.gesamt.toFixed(2)}>{t.gesamt == null ? tt(laedt ? "wird gelesen" : "nicht gelesen") : <Zahl za={za} k={SUMME} s="kosten" leer={!t.gesamt}>{zahlOderStrich(euro(t.gesamt))}</Zahl>}</th></tr><ZahlTeileZeile {...auf} k={SUMME} /></tfoot>
        </table>
        {fremd.length > 0 && <div className="hint" data-anker="kostenblick-abteilung.kein-recht">{tt("Gehört nicht zu deinem Profil, das weiß die jeweilige Abteilung")}: {fremd.map((x) => tt(x)).join(", ")}</div>}
        {offen.length > 0 && <div className="hint">{tt(laedt ? "Wird gelesen" : "Nicht gelesen")}: {offen.map((x) => tt(x)).join(", ")}{laedt ? null : <> <button type="button" className="btn-ghost sm" onClick={nochmal}>{tt("Nochmal lesen")}</button></>}</div>}
        {matAn && t.zeilen.some((z) => z.grund === "geld_verborgen") && <div className="hint" data-anker="kostenblick-abteilung.geld-verborgen">{tt("Material: Mietbeträge sind für dieses Profil verborgen.")}</div>}
        <div className="hint">{tt(kostenVollAn() ? "Kraftstoff ist das ausgezahlte Geld nach dem Beleg, ohne das zurückgezahlte. Keine Lohnkosten, keine Beträge je Person." : "Kraftstoff zählt nur den gesendeten (freigegebenen) Betrag, nie den Vorschlag. Keine Lohnkosten, keine Beträge je Person.")}</div>
      </div>
    </section>
  );
}
