// ============================================================
//  Z0 · 24.12.2026 (COORD, nach dem Chef) — « Welche Kosten fehlen? » IN DER LAGE DER GESCHÄFTSFÜHRUNG.
//  Eine ruhige Zeile unter « Bei dir » : « Es fehlen Beträge in 2 Bereichen: Material und Fuhrpark. » ; « Ansehen » zeigt je Bereich,
//  was keinen Betrag hat, und führt dorthin, wo man ihn einträgt. Dieselbe Rechnung wie Wily und wie die Zeile der Statistik
//  (kostenFehlen1224.js, A4 ; die Einträge baut `eineZeile`, wie dort) : eine zweite Liste gibt es nicht. Gelesen nach der Anzeige (imLeerlauf), nur lesen.
//  Nichts fehlt : nichts zu sehen. Ein Bereich, der nicht gelesen ist, wird genannt und nie als 0 gezählt.
//  Schalter `statistik:kosten_fehlen_1224` aus, oder ein anderes Profil als die Geschäftsführung : dieses Stück rendert nichts und liest nichts.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { imLeerlauf } from "../../../lib/imLeerlauf.js";
import { ansichtenVon } from "../../../lib/roles.js";
import { kostenFehlenAn, eineZeile } from "../kostenFehlen1224.js";
import { kostenEintragenAn, kostenListeZeigen, KOSTEN_LISTE_VIEW } from "../kostenEintragen1224.js";

const CSS = `.zkf{margin:12px 0 0;padding:10px 16px;border:1px solid var(--linie-weich);border-radius:14px;background:var(--flaeche);color:var(--tinte);min-width:0}
.zkf-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;min-width:0}
.zkf-kopf>svg{flex:none;color:var(--akzent-tx)}
.zkf-satz{flex:1 1 16rem;min-width:0;margin:0;font-size:var(--fs-md);line-height:1.4;overflow-wrap:anywhere}
.zkf-kopf button,.zkf-liste button{flex:none;min-height:36px;margin:0;white-space:nowrap}
.zkf-liste{margin:10px 0 0;padding:0;list-style:none;border-top:1px solid var(--linie-weich)}
.zkf-liste li{display:flex;flex-wrap:wrap;align-items:center;gap:2px 12px;padding:8px 0;min-width:0;font-size:var(--fs-md);line-height:1.4}
.zkf-liste li+li{border-top:1px solid var(--linie-weich)}
.zkf-wo{flex:0 0 8.5rem;min-width:0;font-weight:650;overflow-wrap:anywhere}
.zkf-was{flex:1 1 12rem;min-width:0;color:var(--tx-body);overflow-wrap:anywhere}
.zkf-liste li[data-stand=ungelesen] .zkf-was{color:var(--tx-muted)}
@media (max-width:620px){.zkf{padding:12px 14px}.zkf-wo{flex:1 1 100%}.zkf-kopf button,.zkf-liste button{flex:1 1 100%;min-height:44px;justify-content:center}}`;

const und = (l) => (l.length <= 1 ? l.join("") : `${l.slice(0, -1).join(", ")} ${tt("und")} ${l.at(-1)}`);
/** PUR. `module` : kostenFehlen(…) → { satz, zeilen: [{ key, name, text, view, stand }] } ; nichts fehlt und alles gelesen : `null`. */
export function kostenLageSicht(module) {
  const M = Array.isArray(module) ? module : [];
  // ein leerer Bereich : in der Statistik kommt sein Eintrag aus fehltInKosten1224.js (« nichts erfasst ») ; hier derselbe Eintrag, ohne die Rechnung des Zeitraums
  const leer0 = M.filter((m) => m.stand === "leer").map((m) => ({ key: m.key, wort: m.name, view: m.view, grund: "nichts erfasst" }));
  const l = eineZeile(leer0, M).map((x) => ({ key: x.key, name: x.wort, view: x.view, stand: x.teile ? "fehlt" : x.grund === "nichts erfasst" ? "leer" : "ungelesen", text: x.teile ? x.teile.map((t) => t.text).join(", ") : x.grund }));
  if (!l.length) return null;
  const namen = (stand) => und(l.filter((x) => x.stand === stand).map((x) => tt(x.name))), n = l.filter((x) => x.stand === "fehlt").length, un = namen("ungelesen"), leer = namen("leer");
  const satz = [n ? `${n === 1 ? tt("Es fehlen Beträge in 1 Bereich") : `${tt("Es fehlen Beträge in")} ${n} ${tt("Bereichen")}`}: ${namen("fehlt")}.` : "", leer ? `${tt("Nichts erfasst")}: ${leer}.` : "", un ? `${tt("Nicht gelesen")}: ${un}.` : ""].filter(Boolean).join(" ");
  const rang = { fehlt: 0, leer: 1, ungelesen: 2 }; return { satz, zeilen: [...l].sort((a, b) => rang[a.stand] - rang[b.stand]) };
}

/** Was man sieht, ohne Zustand. `kann(view)` : dieses Profil hat den Schirm im Menü. */
export function KostenLageBild({ sicht, auf = false, onAuf = null, geh = null, kann = () => false }) {
  if (!sicht) return null;
  return (<>
    <style>{CSS}</style>
    <section className="zkf no-print" data-anker="lage.kosten-fehlen" aria-label={tt("Welche Kosten fehlen")}>
      <div className="zkf-kopf">
        <LinienIcon name="euro" size={18} />
        <p className="zkf-satz" role="status">{sicht.satz}</p>
        {onAuf ? <button type="button" className="btn-ghost" aria-expanded={auf} data-geste="kosten-fehlen-ansehen" onClick={onAuf}>{auf ? tt("Schließen") : tt("Ansehen")}</button> : null}
      </div>
      {auf ? <ul className="zkf-liste">{sicht.zeilen.map((z) => (
        <li key={z.key} data-stand={z.stand}>
          <span className="zkf-wo">{tt(z.name)}</span><span className="zkf-was">{tt(z.text)}</span>
          {z.stand !== "ungelesen" && geh && kann(z.view) ? <button type="button" className="btn-ghost" data-geste="kosten-fehlen-oeffnen" onClick={() => geh(z.view, z.key)}>{tt("Eintragen")}</button> : null}
        </li>))}</ul> : null}
    </section>
  </>);
}

/**
 * @param profil  das Profil der Liste, die die Lage zeigt (nicht der Akteur : der kann beim ersten Bild noch fehlen)
 * @param geh    (view) öffnet einen Schirm der App (die Lage gibt ihn) ; fehlt er : kein Knopf
 * @param lesen  Tür der Bank : ({ drole }) => Promise<kostenFehlen(…)> (sonst kostenFehlenLesen1224.js, erst bei Bedarf geladen)
 */
export default function KostenFehlenLage({ profil = "", geh = null, lesen = null, offen = false }) {
  const an = kostenFehlenAn() && profil === "chefin";
  const [module, setModule] = useState(null), [auf, setAuf] = useState(offen);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true;
    const los = async () => { try { const f = lesen || (await import("../kostenFehlenLesen1224.js")).kostenFehlenLesen, r = await f({ drole: profil }); if (lebt) setModule(r); } catch (e) { console.warn("[kosten-fehlen-lage] nicht gelesen", e); } };
    const halt = imLeerlauf(los, 4000);
    return () => { lebt = false; if (typeof halt === "function") halt(); };
  }, [an, profil, lesen]);
  const sicht = useMemo(() => kostenLageSicht(module), [module]), menue = useMemo(() => { try { return ansichtenVon(profil) || []; } catch { return []; } }, [profil]);
  /** « Eintragen » : die eine Liste zum Eintragen in der Rentabilität (FONCTIONS-1), beim richtigen Bereich ; ohne sie, oder ohne ihren Schirm im Menü, der Schirm des Bereichs. */
  const hin = geh ? (view, key) => { const liste = kostenEintragenAn() && menue.includes(KOSTEN_LISTE_VIEW) && menue.includes(view); if (liste) kostenListeZeigen(key); geh(liste ? KOSTEN_LISTE_VIEW : view); } : null;
  if (!an) return null;
  return <KostenLageBild sicht={sicht} auf={auf} onAuf={() => setAuf(!auf)} geh={hin} kann={(v) => menue.includes(v)} />;
}
