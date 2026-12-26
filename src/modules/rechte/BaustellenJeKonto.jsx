// ============================================================
//  RECHTE · BaustellenJeKonto.jsx (C2-KONZEPT-RECHTE P1, 22.12.2026) — l'onglet « Baustellen » de « Alle Rechte » (concept V2 §16.5).
//  On choisit une personne ; sans restriction elle voit tout (l'état de départ). On coche les chantiers visibles, puis on enregistre.
//  « Wieder alle zeigen » lève la restriction d'un seul geste. La Leitung et son propre compte ne se restreignent pas.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react"; import { useTabellenRuf } from "../../lib/useTabellenRunde.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import JosanWahl from "../gemeinsam/JosanWahl.jsx";
import { baustellenRechteLesen, baustellenRechteSetzen, baustellenNamenLaden, namenZusammen, standSatz } from "./baustellenJeKonto.js";

const kontoLabel = (k, wort) => `${wort(k.email || k.id)}${k.drole ? " · " + (DROLE_LABEL[k.drole] || k.drole) : ""}${k.aktiv === false ? " (deaktiviert)" : ""}`;

// `start` : vorbelegt (Bank ohne DOM) { konten, rechte, namen, wahl, ich }
export default function BaustellenJeKonto({ supabase, toast = () => {}, tt = (s) => s, darf = true, start = null, namenLaden = baustellenNamenLaden, wort = (s) => s }) {
  const [konten, setKonten] = useState(start ? start.konten : null);
  const [rechte, setRechte] = useState(start ? start.rechte : null);
  const [namen, setNamen] = useState(start ? start.namen : undefined);   // undefined = lädt ; null = nicht gelesen
  const [ich, setIch] = useState(start ? start.ich : null);
  const [fehler, setFehler] = useState("");
  const [wahl, setWahl] = useState(start ? start.wahl : "");
  const [entwurf, setEntwurf] = useState(null);   // null = der gespeicherte Stand
  const [suche, setSuche] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const imFlug = useRef(false);

  const rechteLesen = useCallback(async () => {
    try { setRechte(await baustellenRechteLesen(supabase)); setFehler(""); } catch (e) { setFehler(fehlerKlartext(e && e.message) || "Rechte je Baustelle nicht gelesen."); }
  }, [supabase]); useTabellenRuf(/^v2_baustelle_sicht_1220$/, rechteLesen, !!supabase);

  useEffect(() => {
    if (!supabase) return undefined;
    let weg = false;
    Promise.resolve(supabase.rpc("dispo_team_konten")).then(({ data, error }) => {
      if (weg) return;
      if (error || !Array.isArray(data)) { setKonten([]); setFehler("Konten nicht gelesen."); return; }
      setKonten([...data].sort((a, b) => String(a.email || "").localeCompare(String(b.email || ""), "de")));
    }, () => { if (!weg) { setKonten([]); setFehler("Konten nicht gelesen."); } });
    baustellenRechteLesen(supabase).then((r) => { if (!weg) setRechte(r); }, (e) => { if (!weg) setFehler(fehlerKlartext(e && e.message) || "Rechte je Baustelle nicht gelesen."); });
    namenLaden().then((r) => { if (!weg) setNamen(r); }, () => { if (!weg) setNamen(null); });
    try {
      Promise.resolve(supabase.auth && supabase.auth.getSession && supabase.auth.getSession())
        .then((r) => { const id = r && r.data && r.data.session && r.data.session.user && r.data.session.user.id; if (!weg && id) setIch(String(id)); }, () => {});
    } catch { /* sans auth : le serveur juge */ }
    return () => { weg = true; };
  }, [supabase, namenLaden]);

  const person = (konten || []).find((k) => k.id === wahl) || null;
  const gespeichert = person && rechte ? rechte.jeKonto.get(String(person.id)) || null : null;
  const leitung = !!person && !!rechte && rechte.immerOffen.has(String(person.id));
  const selbst = !!person && !!ich && String(person.id) === String(ich);
  const gewaehlt = entwurf || gespeichert || [];
  const hat = new Set(gewaehlt.map((n) => n.toLowerCase()));
  const alle = namenZusammen(gespeichert, namen ? namen.namen : []);
  const s = suche.trim().toLowerCase();
  const gezeigt = alle.filter((n) => !s || n.toLowerCase().includes(s));
  const waehlen = (id) => { setWahl(id); setEntwurf(null); setSuche(""); };
  const haken = (n, an) => setEntwurf(an ? [...gewaehlt, n] : gewaehlt.filter((x) => x.toLowerCase() !== n.toLowerCase()));

  const speichern = async (liste) => {
    if (!person || !supabase || imFlug.current) return;
    imFlug.current = true; setLaeuft(true);
    try {
      await baustellenRechteSetzen(supabase, person.id, liste);
      toast(`${wort(person.email || person.id)}: ${tt(standSatz(liste))}`);
      setEntwurf(null);
      await rechteLesen();
    } catch (e) { toast(tt(fehlerKlartext(e && e.message) || "Nicht gespeichert."), "err"); }
    finally { imFlug.current = false; setLaeuft(false); }
  };

  const eingeschraenkt = rechte ? (konten || []).filter((k) => rechte.jeKonto.has(String(k.id))) : [];
  const zu = !darf || laeuft;
  return (
    <div data-anker="rechte.baustellen" style={{ display: "flex", flexDirection: "column", gap: "0.7em" }}>
      <div className="sec-sub">{tt("Jede Person sieht alle Baustellen, bis hier etwas anderes gespeichert wird. Eine verborgene Baustelle erscheint nur als „nicht verfügbar“. Das gilt für die Lage, das Leitwerk, den Digitalen Zwilling und die Antworten von Wily. Wochenplan und Tagesplan bleiben, wie sie sind, auch die Kachel „Heute im Einsatz“.")}</div>
      {fehler && <div className="hint" role="alert" data-anker="rechte.baustellen.fehler">{tt(fehler)}</div>}
      {rechte && <div className="muted" data-anker="rechte.baustellen.uebersicht">{eingeschraenkt.length
        ? `${tt("Eingeschränkt")}: ${eingeschraenkt.map((k) => `${wort(k.email || k.id)} (${rechte.jeKonto.get(String(k.id)).length})`).join(", ")}`
        : tt("Zurzeit ist niemand eingeschränkt.")}</div>}
      <label className="lbl" style={{ margin: 0 }}>{tt("Person")}{" "}
        <JosanWahl className="inp" data-anker="rechte.baustellen.person" value={wahl} onChange={(ev) => waehlen(ev.target.value)}>
          <option value="">{konten === null ? tt("Lädt …") : tt("— Person wählen —")}</option>
          {(konten || []).map((k) => <option key={k.id} value={k.id}>{kontoLabel(k, wort)}</option>)}
        </JosanWahl></label>
      {person && rechte && <div role="status" data-anker="rechte.baustellen.stand"><b>{tt(standSatz(leitung ? null : gespeichert))}</b>{entwurf ? ` ${tt("Änderung noch nicht gespeichert.")}` : ""}</div>}
      {person && leitung && <div className="hint" role="note" data-anker="rechte.baustellen.leitung">{tt("Dieses Konto gehört zur Leitung und sieht immer alle Baustellen.")}</div>}
      {person && !leitung && selbst && !gespeichert && <div className="hint" role="note" data-anker="rechte.baustellen.selbst">{tt("Das eigene Konto lässt sich nicht einschränken.")}</div>}
      {person && rechte && !leitung && !selbst && <>
        {namen === undefined && <div className="muted">{tt("Baustellen werden gelesen …")}</div>}
        {namen === null && <div className="hint" role="note">{tt("Baustellen: nicht gelesen.")}</div>}
        {namen && !namen.planGelesen && <div className="hint" role="note">{tt("Wochenplan: nicht gelesen. Die Liste zeigt nur die Baustellen aus den Stammdaten.")}</div>}
        {alle.length > 0 && <>
          <input className="inp" type="search" aria-label={tt("Baustelle suchen")} placeholder={tt("Baustelle suchen …")} value={suche} onChange={(ev) => setSuche(ev.target.value)} />
          <ul style={{ listStyle: "none", padding: 0, margin: 0, maxHeight: "50vh", overflowY: "auto" }} data-anker="rechte.baustellen.liste">
            {gezeigt.map((n) => (
              <li key={n}><label className="chk" style={{ minWidth: 0, minHeight: "2.75rem" }}>
                <input type="checkbox" checked={hat.has(n.toLowerCase())} disabled={zu} onChange={(ev) => haken(n, ev.target.checked)} />
                <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{n}</span></label></li>))}
            {!gezeigt.length && <li className="muted">{tt("Keine Baustelle gefunden.")}</li>}
          </ul>
          <div className="muted">{tt("Eine neue Baustelle bleibt für dieses Konto verborgen, bis sie hier angehakt ist. Die Änderung wirkt bei der Person spätestens nach 10 Minuten.")}</div>
        </>}
      </>}
      {person && rechte && !leitung && <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6em" }}>
        {!selbst && <button type="button" className="btn-prim" data-anker="rechte.baustellen.speichern" disabled={zu || !entwurf || !gewaehlt.length}
          title={!darf ? tt("Dein Profil darf das nicht ändern.") : !gewaehlt.length ? tt("Wähle mindestens eine Baustelle.") : !entwurf ? tt("Es gibt keine Änderung zum Speichern.") : undefined}
          onClick={() => speichern(gewaehlt)}>{tt("Nur diese Baustellen zeigen")}</button>}
        {gespeichert && <button type="button" className="btn-ghost" data-anker="rechte.baustellen.aufheben" disabled={zu} title={darf ? undefined : tt("Dein Profil darf das nicht ändern.")} onClick={() => speichern(null)}>{tt("Wieder alle Baustellen zeigen")}</button>}
      </div>}
    </div>);
}
