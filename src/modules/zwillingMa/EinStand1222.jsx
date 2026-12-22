// ============================================================
//  PLANSPIEL 1222 · C2-PLAN-PROFILE (AU-4.2c) — le branchement de « bei dir » (beiDir1222.js) : le lecteur de sa chaîne et le calcul
//  chez Heute, le haut de la feuille « Mein digitaler Zwilling ». Clé commune planspiel:plan_konzept_1222 ; AUS : rien n'est monté.
//  Lecture : useZwillingQuellen, mêmes dépôts et mêmes clés de cache que la feuille ; aucune écriture.
// ============================================================
import { useEffect, useMemo } from "react";
import { tt } from "../../i18n.js";
import { heuteIso } from "../../lib/dates.js";
import { ketteBauen } from "./kette.js";
import { useZwillingQuellen } from "./quellen.js";
import { ZpErst, ZpAktion } from "../zwillingRegler/premium/Teile.jsx";
import { beiDirRechnen, standSetzen, standRuht, teilSetzen, useBeiDirStand } from "./beiDir1222.js";
import { geheZu } from "./ZwillingMaAnsicht.jsx";

// Ce que Heute ne lit pas lui-même : une source en route retient le compte, une source en panne se dit.
const NUR_KETTE = [["antraege", "Anträge"], ["zeiten", "Zeiten"], ["material", "Material"]];
export function BeiDirLeser({ daten, meId, name }) {
  const ma = useMemo(() => ({ id: meId, name }), [meId, name]);
  const quellen = useZwillingQuellen({ sicht: "ma", ma, daten });
  const teil = useMemo(() => {
    const k = ketteBauen({ ma, heute: heuteIso(), sicht: "ma", quellen });
    return { faeden: k.bereiche.flatMap((b) => b.faeden).filter((f) => !f.erledigt && f.am === "ma"),
      laedt: NUR_KETTE.some(([q]) => quellen[q] === undefined), nichtGelesen: NUR_KETTE.filter(([q]) => quellen[q] && quellen[q].ok === false).map(([, w]) => w) };
  }, [ma, quellen]);
  useEffect(() => { teilSetzen("zwilling", teil); }, [teil]);
  return null;
}

/** Chez Heute : la liste entière, et LA prochaine action. `an` faux : null, rien n'est déposé. */
// eslint-disable-next-line react-refresh/only-export-components
export function useEinStand({ an, aufgaben, gelesen, person, tueren, zeit }) {
  const { teile } = useBeiDirStand();
  const z = teile.zwilling;
  const r = !an ? null : beiDirRechnen({ aufgaben, gelesen, tueren, oeffnen: geheZu, faeden: z ? z.faeden : [], laedt: !z || z.laedt, nichtGelesen: z ? z.nichtGelesen : [], glieder: teile.glieder || [], weg: teile.weg || null });
  useEffect(() => { if (r) standSetzen(person, r, zeit); });
  useEffect(() => (an ? standRuht : undefined), [an]);
  return r;
}

const uhrzeit = (d) => (d instanceof Date ? d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }) : "");
/** « 3 offen » : le même mot, le même nombre aux deux endroits. */
// eslint-disable-next-line react-refresh/only-export-components
export const offenWort = (r) => `${r.nichtGelesen.length ? `${tt("mind.")} ` : ""}${r.anzahl} ${tt("offen")}`;

/** La feuille qui se ferme rend son entrée d'historique (maB3/rueckTaste.js : history.back au tour suivant) ; une feuille ouverte avant ce
 *  retour serait refermée par lui. On agit donc après le retour, ou après 400 ms s'il ne vient pas. */
// eslint-disable-next-line react-refresh/only-export-components
export function nachRueck(tun, win = window) {
  let t = null; const los = () => { win.removeEventListener("popstate", los); clearTimeout(t); setTimeout(tun, 0); };
  win.addEventListener("popstate", los); t = setTimeout(los, 400);
}

/** Le haut de la feuille : le nombre de Heute, la seule prochaine action, puis les autres lignes. */
export function EinStandKopf({ meId, onZu = null }) {
  const { stand, person, aktiv, zeit } = useBeiDirStand();
  const r = stand && person === meId ? stand : null;
  const zuHeute = () => { if (onZu) onZu(); geheZu({ tab: "heute" }); };
  if (!r || !r.bereit) return (
    <section className="zwma-karte" data-anker="ein-stand" data-bereit="nein" aria-label={tt("Bei dir")}>
      <h3>{tt("Bei dir")}<span className="zwma-zahl">{tt("nicht gelesen")}</span></h3>
      <p className="zwma-leise">{tt(r && aktiv ? "Deine Aufgaben werden gerade gelesen." : "Deine Aufgaben liest die Seite „Heute“.")}</p>
      <button type="button" className="zwma-geste" onClick={zuHeute}>{tt("„Heute“ öffnen")} →</button>
    </section>);
  const n = r.naechste, tun = (z) => () => { if (!aktiv || !z.tuer) { zuHeute(); return; } if (onZu) onZu(); nachRueck(z.tuer); };
  return (
    <section className="zwma-karte" data-anker="ein-stand" data-bereit="ja" data-anzahl={r.anzahl} aria-label={tt("Bei dir")}>
      <h3>{tt("Bei dir")}<span className={`zwma-zahl ${r.anzahl ? "zwma-ton-orange" : "zwma-ton-gruen"}`} data-anker="ein-stand.zahl">{offenWort(r)}</span></h3>
      {n ? <ZpErst anker="ein-stand.naechste" ueber="Als Nächstes" titel={`${n.zahl ? `${n.zahl} ` : ""}${tt(n.verb)}`} grund={n.sub || ""}
        knopf={<ZpAktion onClick={tun(n)} data-geste="ein-stand.naechste">{tt(n.knopf || "Jetzt erledigen")}</ZpAktion>} />
        : <p className="zwma-leise">{tt(r.nichtGelesen.length ? "Nichts offen, soweit gelesen." : "Nichts zu tun.")}</p>}
      {r.zeilen.length > 1 ? <><p className="zwma-leise">{tt("Danach")}</p><ul className="zwma-liste">{r.zeilen.slice(1).map((z) => (
        <li key={z.id} className="zwma-faden" data-id={z.id}><div className="zwma-zeile"><span style={{ minWidth: 0 }}><b>{z.zahl ? `${z.zahl} ` : ""}{tt(z.verb)}</b>{z.sub ? <small>{z.sub}</small> : null}</span>
          {z.due ? <span className={`zwma-pill ${z.g === 0 ? "zwma-ton-rot" : "zwma-ton-orange"}`}>{tt(z.due)}</span> : null}</div></li>))}</ul></> : null}
      {r.nichtGelesen.length ? <p className="zwma-nicht">{tt("nicht gelesen")}: {r.nichtGelesen.map((w) => tt(w)).join(", ")}</p> : null}
      <p className="zwma-leise">{tt("Dieselbe Liste wie auf „Heute“")}{zeit ? ` · ${tt("gelesen um")} ${uhrzeit(zeit)} ${tt("Uhr")}` : ""}</p>
    </section>);
}
