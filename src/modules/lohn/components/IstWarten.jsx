// JUMEAU-2 26.12.2026 — gemeldete Ist-Zeiten, die auf Freigabe warten, dort freigeben, wo der Lohn sie vermisst (Schlüssel lohn:konstat_monat_1226).
//  Dieselbe Tür wie « Freigeben » der Zeiterfassung und wie Wily (assistent/voll1224/geldZeitFrei.js) : Recht, abgeschlossener Monat und geänderte Zeiten prüft sie selbst.
import { useEffect, useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { anzeigeTag, heuteIso } from "../../../lib/dates.js";
import { IST_MARKE_OK, istFreigabeRolleFehler } from "../../zeitbefund/abrechnung.js";
import { wochenStuecke } from "../konstatMonat1226.js";
import "../konstatMonat1226.css";

const lesenTuer = async (ab, bis) => {
  const { schichtenAm, stempel } = await import("../../assistent/voll1224/geldZeiten.js"), W = await Promise.all(wochenStuecke(ab, bis).map(async (w) => ({ w, S: await schichtenAm(w.ab, null, null, w.bis) }))); if (W.some((x) => !x.S)) return null;
  return W.flatMap(({ w, S }) => S.zeilen.filter((z) => z.ist && z.ist.von && z.ist.bis && z.ist.abgleich !== IST_MARKE_OK).map((z) => ({ ...z, stempel: stempel(z), woche: { ...w, weekTag: S.weekTag } })));
};
const jeWoche = (l) => { const m = new Map(); for (const z of l) { const k = z.woche.ab; if (!m.has(k)) m.set(k, { woche: z.woche, l: [] }); m.get(k).l.push(z); } return [...m.values()]; };
const tueren = async () => (await import("../../assistent/voll1224/geldZeitFrei.js"));
const absage = (r) => (r && r.refus && r.refus.text) || "Fehlgeschlagen";
const anders = (z) => !!(z.plan && z.plan.von && (z.plan.von !== z.ist.von || z.plan.bis !== z.ist.bis));
const zeile = (z) => `${z.person.name} · ${anzeigeTag(z.tag)} · ${z.ist.von}–${z.ist.bis}${anders(z) ? ` ${tt("statt")} ${z.plan.von}–${z.plan.bis}` : ""}`;

export default function IstWarten({ monat, anzahl = 0, drole = "", wer = "", toast, lesen = lesenTuer }) {
  const [liste, setListe] = useState(undefined), [laeuft, setLaeuft] = useState(false), [fertig, setFertig] = useState(null);
  const heute = heuteIso(), ab = `${monat}-01`, ende = `${monat}-${String(new Date(+monat.slice(0, 4), +monat.slice(5, 7), 0).getDate()).padStart(2, "0")}`, bis = ende > heute ? heute : ende, kein = istFreigabeRolleFehler(drole);
  useEffect(() => { let da = true; if (!anzahl) return undefined; lesen(ab, bis).then((l) => { if (da) setListe(l); }, () => { if (da) setListe(null); }); return () => { da = false; }; }, [anzahl, ab, bis, lesen]);
  const offen = anzahl > 0 && Array.isArray(liste) ? liste : [];
  const freigeben = async (l) => {
    if (laeuft || !await frage({ titel: l.length === 1 ? tt("Diese Ist-Zeit freigeben?") : `${l.length} ${tt("Ist-Zeiten freigeben?")}`, gefahr: false, text: tt("Danach rechnet der Lohn mit diesen Zeiten."), details: l.map(zeile).join("\n"), okLabel: tt("Freigeben") })) return;
    setLaeuft(true);
    try {
      const T = await tueren(), gut = [], weg = [];
      for (const w of jeWoche(l)) { const args = { ...w.woche, profil: drole, von: wer }, r = await T.zeitFreiTueren()[T.ZEITFREI_TUER]({ ...args, ids: w.l.map((z) => [z.id, z.stempel]), grund: "" }); if (r.ok) { gut.push({ args, ergebnis: r }); if (r.hinweis) weg.push(r.hinweis); } else weg.push(absage(r)); }
      const n = gut.reduce((k, g) => k + g.ergebnis.frei.length, 0); setListe(await lesen(ab, bis)); if (!n) { toast && toast(tt(weg[0] || "Fehlgeschlagen"), "err"); return; }
      setFertig({ gut, text: [`${n} ${tt(n === 1 ? "Ist-Zeit freigegeben" : "Ist-Zeiten freigegeben")}`, ...new Set(weg)].join(". ").replace(/[.\s]*$/u, ".") });
    } catch (e) { toast && toast(tt((e && e.message) || "Fehlgeschlagen"), "err"); } finally { setLaeuft(false); }
  };
  const zurueck = async () => {
    setLaeuft(true);
    try { const T = await tueren(), bleibt = []; let text = ""; for (const g of fertig.gut) { const r = await T.zeitFreiTueren().istWocheFreigeben1225Zurueck({ ...g.args, ergebnis: g.ergebnis }); if (!r.ok) { bleibt.push(g); text = absage(r); } }
      toast && toast(tt(text || "Freigabe zurückgenommen"), text ? "err" : undefined); setFertig(bleibt.length ? { ...fertig, gut: bleibt } : null); setListe(await lesen(ab, bis)); } catch (e) { toast && toast(tt((e && e.message) || "Fehlgeschlagen"), "err"); } finally { setLaeuft(false); }
  };
  if (!offen.length && !fertig && !(anzahl > 0 && liste === null)) return null;
  return (
    <div className="km-block no-print" data-anker="lohn-ist-warten" aria-busy={laeuft || undefined}>
      {anzahl > 0 && liste === null && <p>{tt("Die wartenden Ist-Zeiten sind gerade nicht gelesen.")}</p>}
      {offen.length > 0 && <p><b>{offen.length} {tt(offen.length === 1 ? "gemeldete Ist-Zeit wartet auf Freigabe" : "gemeldete Ist-Zeiten warten auf Freigabe")}</b>{". "}{tt("Bis dahin rechnet der Lohn ohne diese Zeiten.")}</p>}
      {laeuft && <p role="status">{tt("Wird geschrieben, bitte einen Moment warten.")}</p>}
      {fertig && !laeuft && <p className="km-fertig" role="status"><span>{fertig.text}</span><button type="button" className="btn-ghost sm" disabled={laeuft} onClick={zurueck}>{tt("Rückgängig")}</button></p>}
      {offen.length > 0 && <ul className="km-liste">{offen.map((z) => <li key={z.id}><span className="km-ist">{zeile(z)}</span>{!kein && offen.length > 1 && <span className="km-tun"><button type="button" className="btn-ghost sm" disabled={laeuft} onClick={() => freigeben([z])}>{tt("Freigeben")}</button></span>}</li>)}</ul>}
      {offen.length > 0 && !kein && <button type="button" className="btn sm km-alle" disabled={laeuft} onClick={() => freigeben(offen)}>{offen.length === 1 ? tt("Ist-Zeit freigeben") : `${tt("Alle")} ${offen.length} ${tt("Ist-Zeiten freigeben")}`}</button>}
      {offen.length > 0 && kein && <p className="km-neben">{tt(kein)}</p>}
    </div>
  );
}
