// ============================================================
//  M3 HOTFIX 08.12 · PROJEKTE PREMIUM (read_from["projekte:premium_1208"] = "an") — la carte d'un projet dans la
//  liste et les tuiles de chiffres-clés du détail. Monté par ProjekteBereich SOUS AN seulement (AUS : rien).
//  Les chiffres viennent des mêmes sources que l'écran d'hier (budgetStand, projektIstGemerkt, les Nachträge) ;
//  ce qui change : le cadre d'un projet à LV est son Auftragswert (projektPremium.js, défaut 1), les heures se lisent
//  Ist / Soll · % · Rest et l'écart ne s'affiche que s'il existe (défaut 2), « 22.500,0 h » (défaut 3).
//  Rien n'est tronqué : le texte replie, l'infobulle répète le chiffre entier.
// ============================================================
import { tt } from "../../i18n.js"; import { standardSatzText } from "../standardwerte/katalog.js";
import { euro, prozent } from "../../lib/format.js";
import LinienIcon from "../gemeinsam/LinienIcon.jsx";
import { useQuery } from "@tanstack/react-query";
import { stundenDe, stundenZahl, LV_QK, lvDatenLaden, pjpZahlen } from "./projektPremium.js";
import { projektIstGemerkt } from "./logic.js";
import { berlinTag } from "../../lib/dates.js";
import { planWochenFehlen } from "../../lib/planUngelesen.js";
import { usePlanUngelesen } from "../../lib/planUngelesenHook.js";

const pct = (q) => (q == null ? "—" : prozent(q * 100));
const breite = (q) => Math.min(100, Math.max(0, Math.round((q || 0) * 100)));
/** Une case chiffrée : étiquette en petites capitales, valeur tabulaire, sous-ligne. */
export function PjpZahl({ label, wert, klein = null, ton = null, titel, testid, kachel = false, children = null }) {
  return (
    <div className={kachel ? "pjp-kachel" : "pjp-zahl"} data-ton={ton || undefined} title={titel} data-testid={testid}>
      <span className="pjp-zahl-l">{label}</span>
      <span className="pjp-zahl-w tnum">{wert}</span>
      {klein && <span className="pjp-zahl-k">{klein}</span>}
      {children}
    </div>
  );
}

/** Le texte et le ton de la case « Stunden » (défaut 2 : pas d'écart avant le travail, pas d'écart négatif). */
function stundenAnzeige(h, fehlt = false) {
  // Eine Woche des Plans nicht gelesen : jede Summe daraus ist zu klein, auch eine über 0. Dann « – », nie « 0,0 / 3.600,0 Std. · Rest 3.600,0 ».
  if (fehlt) return { wert: h && h.soll != null ? <>– <span className="pjp-von">/ {stundenDe(h.soll)}</span></> : "–", klein: tt("Wochenplan nicht gelesen"), ton: null };
  if (!h || h.soll == null) return { wert: h ? stundenDe(h.ist) : "—", klein: tt("Kein Soll gesetzt"), ton: null };
  const wert = <>{stundenZahl(h.ist)} <span className="pjp-von">/ {stundenDe(h.soll)}</span></>;
  if (h.ueber) return { wert, klein: `${pct(h.quote)} · ${tt("über Soll")} +${stundenDe(h.mehr)}`, ton: "gefahr" };
  if (h.prognoseUeber) return { wert, klein: `${pct(h.quote)} · ${tt("Prognose")} ${stundenDe(h.prognose)} > ${tt("Soll")}`, ton: "warn" };
  return { wert, klein: `${pct(h.quote)} · ${tt("Rest")} ${stundenDe(h.rest)}`, ton: null };
}

/** La carte d'un projet dans la liste (AN). `z` = les chiffres préparés par ProjekteBereich. */
export function PjpKarte({ p, z, onOeffnen, planLaedt = false, planLaedtText = "", planFehlt = false }) {
  const { stand, lv, abgerufen, nt, h, ist } = z;
  const s = stundenAnzeige(h, planFehlt), geldFehlt = planFehlt && !abgerufen.lv;
  const meta = [p.kunde, p.pnr && `${tt("Projekt-Nr.")} ${p.pnr}`, lv.summe != null && `${lv.positionen} ${tt(lv.positionen === 1 ? "LV-Position" : "LV-Positionen")}`].filter(Boolean);
  const quote = stand.gesamt > 0 ? abgerufen.wert / stand.gesamt : null;
  const titel = p.titel || p.pnr || "—";
  return (
    <li className="pjp-karte" data-anker="projekte.projekt" data-such-key={"projekt:" + p.id} data-stufe={stand.stufe} data-testid={`pjp-karte-${p.id}`}
      onClick={() => onOeffnen(p.id)} role="button" tabIndex={0} aria-label={`${titel} — ${tt("öffnen")}`}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOeffnen(p.id); } }}>
      <div className="pjp-kopf">
        <span className="pjp-ikone" aria-hidden="true"><LinienIcon name="baustelle" size={20} /></span>
        <div className="pjp-titelblock">
          <h3 className="pjp-titel">{titel}</h3>
          <div className="pjp-meta">{meta.map((m, i) => <span key={i}>{m}</span>)}</div>
        </div>
        <span className="pjp-chev" aria-hidden="true"><LinienIcon name="chevron" size={20} /></span>
      </div>
      <div className="pjp-zahlen">
        <PjpZahl label={lv.summe != null ? tt("Auftragswert") : tt("Budget")} testid="pjp-auftragswert"
          wert={stand.gesamt ? euro(stand.gesamt) : "—"} titel={stand.nachtrag ? `${euro(stand.basis)} + ${euro(stand.nachtrag)} ${tt("genehmigte Nachträge")}` : undefined}
          klein={!stand.gesamt ? tt("Kein Budget gesetzt") : lv.summe != null ? (stand.nachtrag ? `${tt("LV")} + ${tt("Nachträge")}` : tt("aus dem LV")) : tt("Budget (manuell)")} />
        <PjpZahl label={abgerufen.lv ? tt("Abgerufen") : tt("Verbraucht")} testid="pjp-abgerufen"
          wert={geldFehlt ? "–" : stand.ohnePreis && !(abgerufen.wert > 0) && !abgerufen.lv ? "—" : euro(abgerufen.wert)}
          klein={geldFehlt ? tt("Wochenplan nicht gelesen") : quote != null ? `${pct(quote)} ${tt(lv.summe != null ? "vom Auftragswert" : "vom Budget")}` : abgerufen.lv ? tt("LN + Rechnung") : tt("Stunden × Preis")} />
        <PjpZahl label={tt("Nachträge")} testid="pjp-nachtraege" ton={nt.nOffen ? "warn" : null}
          wert={euro(nt.genehmigt)} klein={nt.nOffen ? `${nt.nOffen} ${tt("offen")} · ${euro(nt.offen)}` : nt.nGenehmigt ? tt("genehmigt") : tt("keine")} />
        <PjpZahl label={tt("Stunden Ist / Soll")} testid="pjp-stunden" wert={s.wert} klein={s.klein} ton={s.ton} />
      </div>
      {stand.gesamt > 0 && !geldFehlt && (
        <div className="pjp-balkenzeile" title={`${euro(abgerufen.wert)} / ${euro(stand.gesamt)}`}>
          <div className="pjp-balken" data-stufe={stand.stufe} role="img" aria-label={`${pct(quote)} ${tt(lv.summe != null ? "vom Auftragswert" : "vom Budget")}`}><i style={{ width: breite(quote) + "%" }} /></div>
          <span>{tt("Rest")} {euro(stand.gesamt - abgerufen.wert)}</span>
        </div>
      )}
      {(nt.nOffen > 0 || ist.korrigiert || planLaedt || stand.stufe === "ueber" || stand.stufe === "warnung") && <div className="pjp-fuss">
        {stand.stufe === "ueber" && <span className="kf-chip rot">{tt("Budget überschritten")}</span>}
        {stand.stufe === "warnung" && <span className="kf-chip orange">{tt("80 % des Budgets erreicht")}</span>}
        {nt.nOffen > 0 && <span className="kf-chip orange">{nt.nOffen} {tt(nt.nOffen === 1 ? "Nachtrag offen" : "Nachträge offen")}</span>}
        {ist.korrigiert && <span className="kf-chip grau">{tt("Ist von Hand korrigiert")}</span>}
        {planLaedt && <span className="kf-chip grau" data-anker="projekte.plan-laedt" title={planLaedtText}>{tt("Plan wird noch geladen")}</span>}
      </div>}
    </li>
  );
}

/** Les tuiles du détail (AN) : Auftragswert · Abgerufen · Nachträge · Stunden, puis la ligne des faits secondaires. */
export function PjpKacheln({ projekt, stand, lv, abgerufen, nt, h, verbraucht, ohnePreis, planFehlt = false }) {
  const s = stundenAnzeige(h, planFehlt), geldFehlt = planFehlt && !abgerufen.lv;
  const quote = stand.gesamt > 0 ? abgerufen.wert / stand.gesamt : null;
  const budgetFeld = +((projekt && projekt.budget && projekt.budget.gesamt) || 0);
  const lvAbweichend = lv.summe != null && budgetFeld > 0 && Math.round(budgetFeld * 100) !== Math.round(lv.summe * 100);
  return (
    <div data-testid="pjp-kacheln">
      <div className="pjp-kacheln">
        <PjpZahl kachel label={lv.summe != null ? tt("Auftragswert") : tt("Budget")} testid="pjp-k-auftragswert" wert={stand.gesamt ? euro(stand.gesamt) : "—"}
          klein={!stand.gesamt ? tt("Kein Budget gesetzt") : lv.summe != null
            ? `${tt("aus dem LV")} · ${lv.lose} ${tt(lv.lose === 1 ? "Los" : "Lose")} · ${lv.positionen} ${tt("Positionen")}${stand.nachtrag ? ` · + ${euro(stand.nachtrag)} ${tt("Nachträge")}` : ""}`
            : stand.nachtrag ? `${euro(stand.basis)} + ${euro(stand.nachtrag)} ${tt("Nachträge")}` : tt("Budget (manuell)")} />
        <PjpZahl kachel label={abgerufen.lv ? tt("Abgerufen") : tt("Verbraucht")} testid="pjp-k-abgerufen"
          wert={geldFehlt ? "–" : ohnePreis && !abgerufen.lv && !(abgerufen.wert > 0) ? "—" : euro(abgerufen.wert)}
          klein={geldFehlt ? tt("Wochenplan nicht gelesen") : quote != null ? `${pct(quote)} · ${tt("Rest")} ${euro(stand.gesamt - abgerufen.wert)}` : abgerufen.lv ? tt("LN + Rechnung") : tt("Stunden × Preis")}>
          {stand.gesamt > 0 && !geldFehlt && <div className="pjp-balken" data-stufe={stand.stufe} aria-hidden="true"><i style={{ width: breite(quote) + "%" }} /></div>}
        </PjpZahl>
        <PjpZahl kachel label={tt("Nachträge")} testid="pjp-k-nachtraege" ton={nt.nOffen ? "warn" : null} wert={euro(nt.genehmigt)}
          klein={`${nt.nGenehmigt} ${tt("genehmigt")}${nt.nOffen ? ` · ${nt.nOffen} ${tt("offen")}: ${euro(nt.offen)}` : ""}`} />
        <PjpZahl kachel label={tt("Stunden Ist / Soll")} testid="pjp-k-stunden" wert={s.wert} klein={s.klein} ton={s.ton}>
          {h && h.soll && !planFehlt ? <div className="pjp-balken" data-stufe={h.ueber ? "ueber" : h.prognoseUeber ? "warnung" : "ok"} aria-hidden="true"><i style={{ width: breite(h.quote) + "%" }} /></div> : null}
        </PjpZahl>
      </div>
      <div className="pjp-unter">
        {abgerufen.lv && <span>{tt("Verbraucht laut Plan")}: <b>{planFehlt ? "–" : ohnePreis ? "—" : euro(verbraucht)}</b></span>}
        {lvAbweichend && <span data-testid="pjp-budgetfeld">{tt("Budget-Feld")}: <b>{euro(budgetFeld)}</b> — {tt("ersetzt durch den LV-Wert")}</span>}
        {stand.standard && !abgerufen.lv && <span data-anker="projekte.budget.standardwert">{standardSatzText(stand.standard)}</span>}
        {ohnePreis && <span data-anker="projekte.budget.ohne-preis">{tt("Kein Preis hinterlegt — Budgetverbrauch nicht messbar")}</span>}
      </div>
    </div>
  );
}

/** La lecture LV (registre des factures, validations) : la requête de LvLosePanel, même clé, même forme. */
function useLvDaten() { const q = useQuery({ queryKey: LV_QK, queryFn: lvDatenLaden }); return q.data || null; }

/** La liste (AN) : une carte par projet, triée par `sortFn` (le tri de l'écran, sur les mêmes champs). */
export function PjpListe({ projekte = [], alle = 0, weeks = [], kataloge = {}, nachtraege = [], sortFn = null, onOeffnen, planLaedt = false, planLaedtText = "" }) {
  const lvDaten = useLvDaten(); usePlanUngelesen(); const planFehlt = planWochenFehlen(weeks);
  const heute = berlinTag(new Date());
  const zeilen = projekte.map((p) => {
    const ist = projektIstGemerkt({ weeks, projekt: p, katalogKunde: kataloge[p.kunde] || {}, heute });
    const z = pjpZahlen({ p, ist, nachtraege, lvDaten, heute });
    return { p, z, pStand: { ...z.stand, quote: z.stand.gesamt ? z.abgerufen.wert / z.stand.gesamt : null }, offenN: z.nt.nOffen, abwH: z.h.soll == null ? null : z.h.ist - z.h.soll };
  }).sort(sortFn || (() => 0));
  return (
    <ul className="pjp-raster" data-pj-teil="projekte" data-testid="pjp-raster">
      {zeilen.map(({ p, z }) => <PjpKarte key={p.id} p={p} z={z} onOeffnen={onOeffnen} planLaedt={planLaedt} planLaedtText={planLaedtText} planFehlt={planFehlt} />)}
      {alle > 0 && !zeilen.length && <li className="pjp-leer"><b>{tt("Kein Projekt für diesen Filter.")}</b>{tt("Filter „Kunde“ zurücksetzen oder das Archiv anzeigen.")}</li>}
    </ul>
  );
}

/** Les tuiles du détail (AN), avec la lecture LV. */
export function PjpDetailKacheln({ projekt, ist, nachtraege = [], verbraucht = 0, ohnePreis = false, weeks = [] }) {
  const lvDaten = useLvDaten(); usePlanUngelesen();
  const z = pjpZahlen({ p: projekt, ist, nachtraege, lvDaten, heute: berlinTag(new Date()) });
  return <PjpKacheln projekt={projekt} stand={z.stand} lv={z.lv} abgerufen={z.abgerufen} nt={z.nt} h={z.h} verbraucht={verbraucht} ohnePreis={ohnePreis} planFehlt={planWochenFehlen(weeks)} />;
}
