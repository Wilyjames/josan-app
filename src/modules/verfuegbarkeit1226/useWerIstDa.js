// « Wer ist da? » · Lesen, Drücken, Zurücknehmen. Eine Lesung für die ganze App (Büro) : was sie hält, geht an die Rechnungen (werDaSetzen) ; ein Druck gilt sofort überall.
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { tabellenKlingelAn } from "../../data/tabellenKlingel1226.js";
import { heuteIso } from "../../lib/dates.js";
import { istNetzAusfall } from "../../lib/netzAusfall.js";
import { werDaSetzen } from "../../lib/verfuegbarkeit/wirksam1226.js";
import { tt } from "../../i18n.js";
import { anwenden, montagVon, plusTage, zeileVon } from "./form.js";
import { werIstDaAn } from "./schalter.js";
import { lesen, nurZeile, warten } from "./tuer.js";

export const WURZEL = "verfuegbarkeit-woche", VOR = 7, NACH = 371;
const LEER = Object.freeze([]), neueId = () => (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);
/** Das gemeinsame Fenster : von letzter Woche bis 53 Wochen voraus (so weit reicht ein « bis »). */
export const fensterVon = (heute) => ({ von: plusTage(montagVon(heute), -VOR), bis: plusTage(montagVon(heute), NACH) });
const frage = ({ von, bis }, an) => ({ queryKey: ["verfuegbarkeit-woche", von, bis], queryFn: () => lesen(von, bis), enabled: an, retry: (n, e) => n < 2 && !(e && e.code), staleTime: 20000, refetchInterval: tabellenKlingelAn() ? 300000 : 60000 });

function useWartende(an) {
  const [w, setW] = useState(LEER);
  useEffect(() => { if (!an) return undefined; let lebt = true; const los = () => warten.wartende().then((l) => { if (lebt) setW(l.length ? l : LEER); }).catch(() => {}); los(); const ab = warten.auf(() => { los(); queryClient.invalidateQueries({ queryKey: [WURZEL] }); }); return () => { lebt = false; ab(); }; }, [an]);
  return w;
}
/** Was noch auf dem Gerät wartet, gilt hier schon. */
export function mitWartenden(d, w) {
  if (!d) return d; let zeilen = d.zeilen, geprueft = d.geprueft;
  for (const e of w) if (!e.fehler) { if (e.zeilen) zeilen = anwenden(zeilen, e.zeilen.map(nurZeile)).zeilen; else if (e.pruefen) geprueft = [...geprueft.filter((g) => g.woche !== e.pruefen), ...(e.an === false ? [] : [{ woche: e.pruefen, von_name: "", am: e.um }])]; }
  return zeilen === d.zeilen && geprueft === d.geprueft ? d : { ...d, zeilen, geprueft };
}
/** Der Stand für eine Woche (ohne `woche` : das gemeinsame Fenster). */
export function useWerIstDa(woche = null) {
  const an = werIstDaAn(), haupt = fensterVon(heuteIso()), drin = !woche || (woche > haupt.von && woche <= haupt.bis);
  const { von, bis } = drin ? haupt : { von: plusTage(woche, -7), bis: woche }, q = useQuery(frage({ von, bis }, an)), w = useWartende(an), d = useMemo(() => (q.data ? { ...mitWartenden(q.data, w), von, bis } : null), [q.data, w, von, bis]);
  return { an, d, um: q.dataUpdatedAt, liest: an && q.isPending, fehler: q.error || null, verweigert: !!(q.error && q.error.code === "42501"), abgelehnt: useMemo(() => w.filter((e) => e.fehler), [w]) };
}
/** Im Host des Büros, einmal : die Rechnungen bekommen, was gelesen ist. Fällt eine Lesung aus, gilt dort der letzte Stand weiter. */
export function useWerIstDaQuelle() {
  const { an, d, um } = useWerIstDa();
  useEffect(() => { if (an && d) werDaSetzen({ zeilen: d.zeilen, geprueft: d.geprueft, von: d.von, bis: d.bis }); }, [an, d, um]);   // `um` : auch dieselbe Antwort sagt « gerade gelesen »
}

const inAllen = (f) => queryClient.setQueriesData({ queryKey: [WURZEL] }, (d) => (d ? f(d) : d));
const satz = (e) => (e && e.code === "42501" ? tt("Du darfst das ansehen, aber nicht ändern.") : istNetzAusfall(e) ? tt("Kein Netz, und das Gerät kann nichts aufheben. Versuche es später noch einmal.") : tt("Nicht gespeichert. Versuche es noch einmal."));
let lauf = 0;
/** Ein Druck. → { ok, vorher, wartet } ; `vorher` zurückgegeben = « Rückgängig ». */
export async function schreiben(neue, stand) {
  const z = neue.map(nurZeile), { vorher } = anwenden(stand, z), ich = ++lauf; await queryClient.cancelQueries({ queryKey: [WURZEL] });
  inAllen((d) => ({ ...d, zeilen: anwenden(d.zeilen, z).zeilen }));
  try {
    const r = await warten.sendenOderWarten({ id: neueId(), zeilen: z.map((x) => { const da = zeileVon(stand, x.ma_id, x.woche); return !da || da.am ? { ...x, erwartet: da ? da.am : null } : x; }), um: new Date().toISOString() }, { frist: 4000 });
    if (r && r.konflikt && r.konflikt.length) { inAllen((d) => ({ ...d, zeilen: anwenden(anwenden(d.zeilen, vorher).zeilen, r.konflikt).zeilen })); return { ok: false, konflikt: r.konflikt, text: tt("Inzwischen hat jemand anders geantwortet. Nichts gespeichert, bitte noch einmal ansehen.") }; }
    if (r && r.wartet) return { ok: true, vorher: vorher.map(nurZeile), wartet: true };
    if (ich === lauf) { if (r && r.zeilen) inAllen((d) => ({ ...d, zeilen: anwenden(d.zeilen, r.zeilen).zeilen })); queryClient.invalidateQueries({ queryKey: [WURZEL] }); }
    return { ok: true, vorher: vorher.map(nurZeile), hinweis: r && r.aufgabe_fehlt ? tt("Die Aufgabe für die Verwaltung konnte nicht angelegt werden. Bitte sag dort selbst Bescheid.") : "" };   // `vorher` von hier : nach einer verlorenen Antwort wäre das des Servers schon das neue
  } catch (e) {
    inAllen((d) => ({ ...d, zeilen: anwenden(d.zeilen, vorher).zeilen })); queryClient.invalidateQueries({ queryKey: [WURZEL] });
    return { ok: false, text: satz(e) };
  }
}
export async function pruefen(woche, an = true) {
  try { const r = await warten.sendenOderWarten({ id: neueId(), pruefen: woche, an, um: new Date().toISOString() }, { frist: 4000 }); if (!(r && r.wartet)) await queryClient.invalidateQueries({ queryKey: [WURZEL] }); return { ok: true, wartet: !!(r && r.wartet) }; }
  catch (e) { return { ok: false, text: satz(e) }; }
}
