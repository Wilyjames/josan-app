// A1 SMART (24.12.2026, V5 §7.4.7 « leçon du chantier ») — sous « Zu tun » : les leçons qui valent pour les Baustellen de la semaine affichée, avec leur Baustelle.
// La même lecture (même clé) et le même juge que la Lage (modules/erfahrung/hooks.js) ; le client est nommé, le panneau se monte aussi sans fournisseur. Rien de lu ou rien qui vaille ici : rien d'affiché.
// 26.12 (Smart, Erfahrung) : wer die Lehre schließen darf, sagt es hier, wo sie stört : ein Grund, dann weg, mit « Rückgängig ». Nicht gelesen steht da, statt still zu fehlen.
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { LEHREN_QK } from "../../../lib/erfahrung/lehren.js";
import { lehrenRepository } from "../../../lib/erfahrung/repository.js";
import { darfLehre } from "../../../lib/erfahrung/lehrenEigen1224.js"; import { frage } from "../../../lib/frage.js"; import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";
import { baustellenDerWoche, lektionenFuerLage } from "../../erfahrung/lageQuellen.js";
import "./planungSmart.css";

/** Une ligne par leçon ; seules celles dont la portée est établie ici (« treffen »). */
export const lehrenZeilen = (lektionen) => (Array.isArray(lektionen) ? lektionen : []).filter((l) => l && l.stand === "treffen" && l.text);
const ZURUECK_GRUND = "Versehentlich geschlossen";
/** Une phrase gardée deux fois se ferme deux fois (`ids`) ; la première qui refuse arrête et se dit. */
async function alle(ids, tun) { const gut = []; for (const id of ids) { const r = await tun(id); if (r && r.refus) return { gut, wort: r.refus.text }; gut.push(id); } return { gut, wort: "" }; }

export function LehrenDerWoche({ week }) {
  const orte = useMemo(() => baustellenDerWoche(week), [week]), [stand, setStand] = useState(null), [laeuft, setLaeuft] = useState(false);
  const q = useQuery({ queryKey: [...LEHREN_QK, "lage"], queryFn: () => lehrenRepository.liste(), staleTime: 30000 }, queryClient);
  const daten = q.isError ? null : q.data, l = useMemo(() => lehrenZeilen(lektionenFuerLage(daten, { baustellen: orte })), [daten, orte]);
  const darf = useMemo(() => { const ja = new Set((Array.isArray(daten) ? daten : []).filter((x) => darfLehre(x)).map((x) => x.id)); return (x) => (x.ids || [x.id]).every((id) => ja.has(id)); }, [daten]);
  const machen = async (f) => { setLaeuft(true); try { await f(); } catch (e) { setStand({ wort: fehlerKlartext(e) || "Das hat nicht geklappt. Bitte noch einmal versuchen.", fehler: true }); } finally { setLaeuft(false); } };
  const schliessen = async (x) => {
    const a = await frage({ titel: tt("Lehre schließen — sie erscheint nicht mehr in der Vorbereitung"), okLabel: tt("Schließen"), eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true } }), grund = a && a.ok ? String(a.text || "").trim() : "";
    if (grund) await machen(async () => { const r = await alle(x.ids || [x.id], (id) => lehrenRepository.lehreSchliessen({ id, grund })); setStand({ wort: r.wort || "Lehre geschlossen", fehler: !!r.wort, ids: r.gut }); });
  };
  const zurueck = () => machen(async () => { const r = await alle(stand.ids, (id) => lehrenRepository.lehreWiederoeffnen({ id, grund: ZURUECK_GRUND })); setStand({ wort: r.wort || "Lehre wieder geöffnet", fehler: !!r.wort, ids: [] }); });
  if (daten === null && orte.length) return <div className="ps-luecken" data-anker="planung.lehren"><b>{tt("Lehren für diese Woche")}</b><p className="ps-satz">{tt("nicht gelesen")}</p></div>;
  if (!l.length && !stand) return null;
  return (
    <div className="ps-luecken" data-anker="planung.lehren">
      <b>{tt("Lehren für diese Woche")}</b>
      {l.map((x) => <div key={x.id} className="ps-luecke" data-lehre={x.id}><p className="ps-satz"><b>{(x.orte || [x.baustelle]).join(", ")}</b>: {x.text}</p>
        {darf(x) ? <div><button type="button" className="btn-ghost" data-anker="planung.lehre-schliessen" aria-label={`${tt("Stimmt nicht mehr")}: ${x.text}`} disabled={laeuft} title={laeuft ? tt("Wird gespeichert …") : undefined} onClick={() => schliessen(x)}>{tt("Stimmt nicht mehr")}</button></div> : null}</div>)}
      {stand ? <div className="ps-luecke" role="status"><p className={"ps-satz " + (stand.fehler ? "ps-offen" : "ps-klar")}>{tt(stand.wort)}</p>
        {stand.ids && stand.ids.length ? <div><button type="button" className="btn-ghost" data-anker="planung.lehre-zurueck" disabled={laeuft} title={laeuft ? tt("Wird gespeichert …") : undefined} onClick={zurueck}>{tt("Rückgängig")}</button></div> : null}</div> : null}
    </div>
  );
}
