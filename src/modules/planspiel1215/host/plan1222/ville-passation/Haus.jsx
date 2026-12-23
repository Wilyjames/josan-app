// PLANSPIEL 1222 · ville-passation (K5) — l'étage « Dossiers » d'un bâtiment (concept V2 §11.1, §14.4). Un dossier est un couloir : une
// pièce par résultat, UNE personne responsable par pièce, la porte fermée là où ça s'arrête. La pièce touchée dit tout à droite.
import { useRef, useState } from "react";
import { Huelle, Kiste, Mensch, P, blatt, poly } from "./bau.jsx";
import { NG, datumText } from "./modell.js";
import { wiederAufnehmen, wiederPruefen } from "./wieder.js";

const FARBE = { erledigt: "#7FF0CC", offen: "#C9B8FF", hakt: "#FF8A66", wartet: "#FFD08A", spaeter: "#5B7588" };
const wort = (x) => (x.geprueft ? "geprüft" : x.stand === "erledigt" ? "erledigt" : x.stand === "hakt" ? ({ blockiert: "blockiert", unzureichend: "zurück zum Nachbessern" }[x.status] || "abgebrochen") : x.stand === "wartet" ? "niemand hat übernommen" : x.ausgesetzt ? "steht still" : x.stand === "offen" ? (x.angenommen ? "in Arbeit" : "noch nicht angenommen") : "kommt danach");
const wer = (x, name) => (x.profil ? name(x.profil) : x.funktion || "niemand");
const ROLLE = { dran: "hier dran", pilot: "führt es", beitrag: "hilft mit" };
const fristText = (x) => (!x.frist ? "ohne Frist" : x.fristLage === "ueberfaellig" ? `überfällig seit ${datumText(x.frist)}` : x.fristLage === "heute" ? "heute" : `bis ${datumText(x.frist)}`);

/** Une pièce = un résultat. */
export function ErgebnisRaum({ x, letzte = false }) {
  const f = FARBE[x.stand], da = x.verantwortung === "ok" || x.verantwortung === "nur_vertreter" || (x.verantwortung == null && x.stand !== "wartet"), warn = x.stand === "hakt" || x.stand === "wartet";
  const tafel = [P(0, 0.25, 32), P(0, 0.65, 32), P(0, 0.65, 14), P(0, 0.25, 14)];
  return (
    <svg className="vp-raum" viewBox="0 0 180 142" aria-hidden="true" data-ergebnis={x.id} data-stand={x.stand} data-tuer={letzte ? undefined : x.stand === "erledigt" ? "auf" : "zu"}>
      <Huelle rand={f} hell={x.stand !== "spaeter"} tuer={letzte ? "keine" : x.stand === "erledigt" ? "auf" : "zu"} warn={warn} />
      <polygon points={poly(tafel)} fill={x.stand === "erledigt" ? "#0F5A45" : "#0D1D29"} stroke={f} strokeWidth="1.2" />
      {x.stand === "erledigt" ? <path d="M46 52l5 7 10-17" fill="none" stroke="#7FF0CC" strokeWidth="3.5" strokeLinecap="round" /> : null}
      {x.geprueft ? <path d="M53 48l5 7 10-17" fill="none" stroke="#7FF0CC" strokeWidth="3.5" strokeLinecap="round" /> : null}
      <Kiste u={0.36} v={0.36} w={0.42} t={0.26} h={15} />
      {x.angenommen ? blatt(0.5, 0.41, 15.5) : null}
      {da ? <Mensch u={0.34} v={0.76} f={x.stand === "spaeter" ? "#5B7588" : x.verantwortung === "nur_vertreter" ? "#C9B8FF" : f} /> : <g><ellipse cx={P(0.34, 0.76)[0]} cy={P(0.34, 0.76)[1]} rx="9" ry="4" fill="none" stroke="#FFD08A" strokeDasharray="3 3" /><text x={P(0.34, 0.76)[0]} y={P(0.34, 0.76)[1] - 8} textAnchor="middle" fontSize="18" fontWeight="700" fill="#FFD08A">?</text></g>}
      {x.ausgesetzt ? <g><polygon points={poly([P(0.05, 1, 20), P(0.95, 1, 20), P(0.95, 1, 14), P(0.05, 1, 14)])} fill="#FFD08A" /><path d={`M${P(0.12, 1).join(" ")}v-20M${P(0.88, 1).join(" ")}v-20`} stroke="#FFD08A" strokeWidth="3" /></g> : null}
    </svg>
  );
}
const Zeile = ({ t, children, eng }) => <div><dt>{t}</dt><dd data-eng={eng ? "" : undefined}>{children}</dd></div>;

function Zimmer({ d, x, name, ich, regler, vertritt, springen, geaendert, zeigen }) {
  const [frage, setFrage] = useState(false), [antwort, setAntwort] = useState(null), [laeuft, setLaeuft] = useState(false);
  const titel = (id) => { const r = d.raeume.find((y) => y.id === id); return r ? r.titel : id; }, w = d.wieder, darf = wiederPruefen(x, { ich, regler, vertritt }), v = x.vertreter;
  const sperre = useRef(false);   // deux clics dans le même instant : un seul départ
  const tun = async () => { if (sperre.current) return; sperre.current = true; setLaeuft(true); const r = await wiederAufnehmen(x, { ich, regler, vertritt }); sperre.current = false; setLaeuft(false); setFrage(false); setAntwort(r); if (r.ok && geaendert) geaendert(); };
  return (
    <aside className="vp-zimmer" aria-label={`Raum ${x.id}: ${x.titel}`} data-vp-zimmer={x.id}>
      <h4>{x.titel}</h4>
      <dl>
        <Zeile t="Verantwortlich" eng={x.verantwortung === "kein_verantwortlicher" || x.stand === "wartet"}>{wer(x, name)}{x.verantwortung === "kein_verantwortlicher" ? " (gerade nicht besetzt)" : x.verantwortung === "nicht_gemessen" ? ` (besetzt: ${NG})` : ""}</Zeile>
        {x.lohn ? null : <Zeile t="Vertretung">{v ? `${name(v.profil)}${x.verantwortung === "nur_vertreter" ? ", übernimmt gerade" : ""}` : regler ? "niemand eingestellt" : NG}</Zeile>}
        <Zeile t="Angenommen">{x.stand === "spaeter" ? "noch nicht dran" : x.angenommen ? "ja" : "nein"}</Zeile>
        <Zeile t="Erledigt" eng={x.stand === "hakt"}>{x.stand === "erledigt" ? (x.geprueft ? "ja, und geprüft" : "ja, vom Fach gemeldet") : `nein, ${wort(x)}`}</Zeile>
        {x.grund ? <Zeile t="Grund" eng>{x.grund}</Zeile> : null}
        {x.stand === "erledigt" ? null : <Zeile t="Frist" eng={x.fristLage === "ueberfaellig"}>{fristText(x)}</Zeile>}
        {x.nach.length ? <Zeile t="Braucht zuerst">{x.nach.map(titel).join(", ")}</Zeile> : null}
      </dl>
      {w && (x.stand === "hakt" || x.ausgesetzt) ? <div className="vp-wieder" data-vp-wieder={d.id}>
        <h5>So geht es weiter</h5>
        <p><b>Bleibt fertig:</b> {w.behalten.length ? w.behalten.map(titel).join(", ") : "noch nichts"}.</p>
        <p><b>Steht still:</b> {w.ausgesetzt.length ? w.ausgesetzt.map(titel).join(", ") : "nichts weiter"}.</p>
        {x.alternative ? <p><b>Vorschlag:</b> {x.alternative}</p> : null}
        {x.stand === "hakt" ? darf.darf ? frage ? <div className="vp-knoepfe"><p>Dieser Schritt geht wieder auf „in Arbeit“. Sonst ändert sich nichts.</p><button type="button" className="vp-ja" disabled={laeuft} onClick={tun}>Ja, hier weitermachen</button><button type="button" disabled={laeuft} onClick={() => setFrage(false)}>Abbrechen</button></div>
          : <button type="button" className="vp-ja" onClick={() => setFrage(true)}>Hier weitermachen</button> : <p className="vp-leise">{darf.grund}</p> : null}
      </div> : null}
      {w && x.stand === "erledigt" ? <div className="vp-wieder"><h5>Wenn das Dossier aufgegeben wird</h5><p>{x.geprueft ? "Schon geprüft: nur die Geschäftsführung kann es mit Grund wieder öffnen." : "Der Schritt kann wieder geöffnet werden."} Was draußen schon passiert ist, bleibt und muss dort storniert werden. Kosten dafür: nicht gemessen.</p></div> : null}
      {antwort ? <p role="status" className={antwort.ok ? "vp-gut" : "vp-warn"}>{antwort.text}</p> : null}
      <p className="vp-knoepfe">{x.profil ? <button type="button" onClick={() => springen(`prof.${x.profil}`)}>Zum Haus {name(x.profil)}</button> : null}<button type="button" onClick={() => zeigen(d)}>Weg in der Stadt zeigen</button></p>
    </aside>
  );
}

/** `dossiers` : dossiersFuer (null = pas lus). */
export default function Haus({ dossiers, profil, ich = null, regler = null, vertritt = null, name, springen, zeigen, geaendert, start = null }) {
  const ort = useRef(null), [wahl, setWahl] = useState(start && start.dossier), [raum, setRaum] = useState(start && start.raum);
  if (dossiers == null) return <p className="vp-leise">Dossiers: {NG}.</p>;
  if (!dossiers.length) return <p className="vp-leise">In diesem Haus liegt gerade kein offenes Dossier.</p>;
  const d = dossiers.find((x) => x.id === wahl) || dossiers[0];
  const x = d.raeume.find((r) => r.id === raum) || d.jetzt.find((r) => r.profil === profil) || d.jetzt[0] || d.raeume[0];
  return (
    <div className="vp-doss">
      <div className="vp-tueren" role="group" aria-label="Dossiers in diesem Haus">
        {dossiers.map((o) => <button type="button" key={o.id} aria-pressed={o.id === d.id} data-eng={o.eng ? "" : undefined} data-vp-dossier={o.id} onClick={() => { setWahl(o.id); setRaum(null); }}>
          <b>{o.name}</b><span>{o.anlass ? `${o.anlass.replace(/_/g, " ")} · ` : ""}{ROLLE[o.rolle]}</span><span className="vp-punkte" aria-hidden="true">{o.raeume.map((r) => <i key={r.id} style={{ background: FARBE[r.stand] }} />)}</span></button>)}
      </div>
      <p className="vp-zeit"><b>{d.fertig} von {d.raeume.length}</b> Ergebnissen fertig. {d.pilot ? <>Es führt: <b>{name(d.pilot)}</b>. Führen heißt: Fristen und Abhängigkeiten sehen, nicht mehr dürfen.</> : "Wer das Dossier führt, ist nicht eingetragen."}</p>
      <div className="vp-paar">
        <ol className="vp-flur" aria-label="Räume des Dossiers">
          {d.raeume.map((r, i) => <li key={r.id} data-stand={r.stand} data-neben={i > 0 && d.raeume[i - 1].nr === r.nr ? "" : undefined}>
            <button type="button" aria-pressed={r.id === x.id} data-vp-raum={r.id} onClick={() => { setRaum(r.id); if (window.innerWidth < 800) requestAnimationFrame(() => { if (ort.current) ort.current.scrollIntoView({ block: "center", behavior: "smooth" }); }); }}><ErgebnisRaum x={r} letzte={i === d.raeume.length - 1} /><b>{wer(r, name)}</b><span>{wort(r)}</span></button></li>)}
        </ol>
        <div ref={ort}><Zimmer key={`${d.id}#${x.id}`} d={d} x={x} name={name} ich={ich} regler={regler} vertritt={vertritt} springen={springen} geaendert={geaendert} zeigen={zeigen} /></div>
      </div>
    </div>
  );
}
