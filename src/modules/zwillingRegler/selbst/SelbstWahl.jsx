// ============================================================
//  Z1 · AUTO-1214 (14.12.2026) — « WIE SELBSTSTÄNDIG ARBEITET DEIN ZWILLING? » : cinq gros choix, l'aperçu en une ligne,
//  un seul bouton « Ja, so einstellen ». Un lien discret ouvre les bereiche (mêmes cinq choix, même Ja). Lohn : immer Stufe 1.
//  Monté en tête de Regler › Selbstständigkeit et de « Profil einstellen » (EineSeite), sous zwilling:autopilot_1214 seulement.
//  Charte : jetons de l'app, échelle --fs-*, rem (1px seulement pour les traits), aucune liste déroulante, aucun champ date.
// ============================================================
import { useCallback, useEffect, useState } from "react"; import { useTabellenRunde } from "../../../lib/useTabellenRunde.js";
import { tt } from "../../../i18n.js";
import { ZpStil } from "../premium/Teile.jsx";
import { selbstAn, selbstPorten, SELBST_STUFEN, SELBST_TEXT as T0, selbstBereiche, selbstText, vorschauSatz, selbstSchalterListe } from "./selbst.js"; import { stufe5An } from "../stufe5/stand.js"; import { lesbarAn, AUTONOMIE_WORT } from "../../../lib/hotfixLesbar1215.js"; import { katalogSatz as katalogSatzHeute } from "../../../lib/lesbarZahlen1215.js"; import { chiffresReglerAn, katalogSatzKlar } from "../../../lib/hotfixChiffresRegler1215.js"; const katalogSatz = (v, a) => (chiffresReglerAn() ? katalogSatzKlar : katalogSatzHeute)(v, a); import { nurAnsehen, planspielRechteAn } from "../../../lib/planspielRecht1223.js";   // hotfix:chiffres_regler_1215 : « N Aktionen im Katalog » (AUS : la phrase d'aujourd'hui)
// Les inscriptions des fenêtres (convention de l'interface AUTO-1214) : chaque fenêtre pose src/modules/<module>/autopilot*/selbst.js,
// qui appelle selbstSchalterRegistrieren(...) à son chargement. Chargées ici une fois, avec la page (aucune autre lecture).
import.meta.glob(["../../*/autopilot*/selbst.js", "!../../*[lL][oO][hH][nN]*/**", "!../../*[lL][oO][hH][nN]*"], { eager: true });

const CSS = `
.zsw{display:flex;flex-direction:column;gap:1rem;padding:1.25rem 1.4rem;border:1px solid var(--linie-weich);border-radius:1.1rem;background:linear-gradient(135deg,color-mix(in oklab,var(--akzent) 10%,var(--flaeche)) 0%,var(--flaeche) 60%);color:var(--tinte)}
.zsw-marke{margin:0;font-size:var(--fs-xs);font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--akzent-tx)}
.zsw-titel{margin:0;font-size:var(--fs-xl);font-weight:750;line-height:1.3}
.zsw-satz{margin:0;font-size:var(--fs-md);color:var(--tx-body)}
.zsw-wahl{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:.6rem;margin:0;padding:0;list-style:none}
.zsw-stufe{display:flex;flex-direction:column;align-items:flex-start;gap:.35rem;width:100%;min-height:5.5rem;padding:.8rem .9rem;border:1px solid var(--linie);border-radius:.9rem;background:var(--flaeche);color:var(--tinte);font:inherit;text-align:left;cursor:pointer}
.zsw-stufe b{font-size:var(--fs-2xl);line-height:1}
.zsw-stufe span{font-size:var(--fs-sm);line-height:1.35}
.zsw-stufe[aria-pressed=true]{border-color:var(--akzent);box-shadow:0 0 0 1px var(--akzent);background:var(--akzent-weich)}
.zsw-stufe:disabled{cursor:default;opacity:.75}
.zsw-vorschau{margin:0;font-size:var(--fs-md);font-weight:600;color:var(--tinte)}
.zsw-reihe{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem 1rem}
.zsw-ja{padding:.7rem 1.3rem;border:1px solid var(--akzent);border-radius:.8rem;background:var(--akzent);color:var(--flaeche);font:inherit;font-weight:700;cursor:pointer}
.zsw-ja:disabled{opacity:.55;cursor:default}
.zsw-link{padding:0;border:0;background:none;color:var(--akzent-tx);font:inherit;font-size:var(--fs-sm);text-decoration:underline;cursor:pointer}
.zsw-leise{font-size:var(--fs-sm);color:var(--tx-body)}
.zsw-bereiche{display:flex;flex-direction:column;gap:.9rem;margin:0;padding:0;list-style:none}
.zsw-bereich{display:flex;flex-direction:column;gap:.45rem;padding-top:.8rem;border-top:1px solid var(--linie-weich)}
.zsw-bereich h4{margin:0;font-size:var(--fs-md)}
.zsw-klein{display:flex;flex-wrap:wrap;gap:.4rem;margin:0;padding:0;list-style:none}
.zsw-klein .zsw-stufe{min-height:auto;flex-direction:row;align-items:center;padding:.45rem .7rem;width:auto}
.zsw-klein .zsw-stufe b{font-size:var(--fs-md)}
.zsw-meldung{margin:0;font-size:var(--fs-sm)}
`;

function Wahl({ wert, setzen, darf, laeuft, klein = false, folgt = null }) {
  if (!darf && planspielRechteAn()) { const s = SELBST_STUFEN.find((x) => x.n === wert); return s ? <p className="zsw-leise" data-stufe={s.n}><b>{s.n}</b> · {tt(s.satz)}</p> : folgt != null ? <p className="zsw-leise"><b>{folgt}</b> · {tt(T0.wieGlobal)}</p> : null; }   // RECHTE-1223 : la valeur, pas de bouton mort
  return (
    <ul className={klein ? "zsw-klein" : "zsw-wahl"} aria-label={tt("Stufe")}>
      {folgt != null ? (
        <li><button type="button" className="zsw-stufe" aria-pressed={wert == null} disabled={!darf || laeuft} title={!darf ? tt(T0.nurGf) : ""} onClick={() => setzen(null)}>
          <b>{folgt}</b><span>{tt(T0.wieGlobal)}</span></button></li>
      ) : null}
      {SELBST_STUFEN.map((s) => (
        <li key={s.n}>
          <button type="button" className="zsw-stufe" data-stufe={s.n} aria-pressed={wert === s.n} disabled={!darf || laeuft || (s.n === 5 && !stufe5An())} title={!darf ? tt(T0.nurGf) : s.n === 5 && !stufe5An() ? tt("Stufe 5 ist noch nicht freigegeben.") : ""} onClick={() => setzen(s.n)}>
            <b>{s.n}</b><span>{tt(s.satz)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Un interrupteur de fenêtre (accroche de l'interface) : lu par sa porte, basculé d'un clic par la Geschäftsführung. */
function Zusatz({ s, darf, sagen }) {
  const [an, setAn] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  useEffect(() => { let lebt = true; Promise.resolve().then(s.lesen).then((v) => { if (lebt) setAn(v === true); }, () => { if (lebt) setAn(null); }); return () => { lebt = false; }; }, [s]);
  if (an === null) return null;
  const kippen = async () => {
    setLaeuft(true);
    try { const r = await s.setzen(!an); sagen(r || {}, `${s.titel}: ${!an ? "an" : "aus"}`); if (!(r && r.fehler)) setAn(!an); } finally { setLaeuft(false); }
  };
  return (
    <li className="zsw-bereich" data-zusatz={s.id}>
      <h4>{tt(s.titel)}</h4>
      {s.satz ? <span className="zsw-leise">{tt(s.satz)}</span> : null}
      <ul className="zsw-klein">
        {!darf && planspielRechteAn() ? <li className="zsw-leise">{tt(an ? "Eingeschaltet" : "Ausgeschaltet")}</li> : <li><button type="button" className="zsw-stufe" aria-pressed={an} disabled={!darf || laeuft} title={!darf ? tt(T0.nurGf) : ""} onClick={kippen}><b>{an ? "✓" : "–"}</b><span>{tt(an ? "Eingeschaltet" : "Ausgeschaltet")}</span></button></li>}
      </ul>
    </li>
  );
}

/** @param {{ porten?: object, start?: object, nurLesen?: boolean, melden?: Function }} props */
export default function SelbstWahl({ porten = null, start = null, nurLesen = false, melden = null, heuteStart = undefined } = {}) {
  const T = selbstText(), SELBST_BEREICHE = selbstBereiche();   // fix:autonomie_ohne_deckel_1221 : AUS = SELBST_TEXT / SELBST_BEREICHE d'hier
  const an = selbstAn();
  const [P] = useState(() => porten || selbstPorten());
  const [d, setD] = useState(start);
  const [wahl, setWahl] = useState(null);
  const [offen, setOffen] = useState(false);
  const [bWahl, setBWahl] = useState({});
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState(null); const [heuteA, setHeuteA] = useState(heuteStart);   // hotfix:lesbar_1215 (K12) : la trace du jour ; undefined = pas encore lue
  const rundeN = useTabellenRunde(/^zwilling_selbststaendigkeit$/), rundeH = useTabellenRunde(/^(netz_motor_|tagesbericht_netz_vorschlaege$|zwilling_auftraege$)/);   // 26.12 (echtzeit:tabellen_1226)
  const holen = useCallback(async () => { const r = await P.lesen(); setD(r); return r; }, [P]);
  useEffect(() => {
    if (!an || start) return undefined;
    let lebt = true;
    Promise.resolve(P.lesen()).then((r) => { if (lebt) setD(r); }, () => { if (lebt) setD({ fehler: true, code: "" }); });
    return () => { lebt = false; };
  }, [an, start, P, rundeN]); useEffect(() => { if (!an || !lesbarAn() || heuteStart !== undefined || typeof P.heute !== "function") return undefined; let lebt = true; Promise.resolve(P.heute()).then((r) => { if (lebt) setHeuteA(r); }, () => { if (lebt) setHeuteA(null); }); return () => { lebt = false; }; }, [an, heuteStart, P, rundeH]);
  if (!an || !d || d.fehler) return null;   // AUS, pas encore lu, ou refus (55000) : rien — la page d'hier
  const darf = d.darf === true && !nurLesen;
  const gewaehlt = wahl == null ? d.global : wahl;
  const vorschau = Array.isArray(d.vorschau) ? d.vorschau.find((v) => v && v.stufe === gewaehlt) : null;
  const sagen = (r, text) => {   // la page hôte a sa ligne de message : on lui passe ; sinon la nôtre
    if (typeof melden === "function") { melden(r, text); return; }
    setMeldung(r && r.fehler ? { fehler: true, text: tt("Nicht gespeichert — bitte erneut versuchen.") } : { fehler: false, text: tt(text) });
  };
  const ja = async () => {
    setLaeuft(true);
    try {
      const r = await P.setzen({ stufe: gewaehlt });
      sagen(r, `${T.gespeichert} ${tt("Stufe")} ${gewaehlt}`);
      if (!r.fehler) { await holen(); setWahl(null); }
    } finally { setLaeuft(false); }
  };
  const bereichJa = async (b) => {
    if (!(b in bWahl)) return;
    setLaeuft(true);
    try {
      const r = await P.setzen({ stufe: bWahl[b], bereich: b });
      sagen(r, `${T.gespeichert} ${tt(SELBST_BEREICHE[b] || b)}`);
      if (!r.fehler) { await holen(); setBWahl((x) => { const y = { ...x }; delete y[b]; return y; }); }
    } finally { setLaeuft(false); }
  };
  const bereiche = Array.isArray(d.bereiche) ? d.bereiche.filter((b) => b && SELBST_BEREICHE[b.bereich]) : [];
  return (
    <section className="zsw" data-anker="zwilling.selbststaendigkeit" aria-label={tt(T.titel)}>
      <ZpStil /><style>{CSS}</style>
      <div>
        <p className="zsw-marke">{tt(T.marke)}</p>
        <h3 className="zsw-titel">{tt(T.titel)}</h3>
        <p className="zsw-satz">{tt(T.satz)}</p>
      </div>
      <Wahl wert={gewaehlt} setzen={(n) => setWahl(n)} darf={darf} laeuft={laeuft} />
      {vorschau ? <p className="zsw-vorschau" data-anker="zwilling.selbststaendigkeit.vorschau">{tt(vorschauSatz(vorschau))}{lesbarAn() && katalogSatz(vorschau, heuteA) ? <><br /><small data-lesbar="katalog">{katalogSatz(vorschau, heuteA)}</small></> : null}{lesbarAn() ? <><br /><small data-lesbar="eingestellt">{tt(AUTONOMIE_WORT.hinweis)}</small></> : null}</p> : null}
      <div className="zsw-reihe">
        {darf ? <button type="button" className="zsw-ja" disabled={laeuft || gewaehlt === d.global} title={gewaehlt === d.global ? tt("Diese Stufe gilt schon.") : ""} onClick={ja}>{tt(T.ja)}</button>
          : <span className="zsw-leise">{tt(nurAnsehen(T.nurGf))}</span>}
        <span className="zsw-leise" data-anker="zwilling.selbststaendigkeit.lohn">{tt(T.lohn)}: {tt(T.lohnFest)}</span>
        {bereiche.length ? <button type="button" className="zsw-link" aria-expanded={offen} onClick={() => setOffen(!offen)}>{tt(offen ? T.bereichZu : T.bereich)}</button> : null}
      </div>
      {meldung ? <p className="zsw-meldung" role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
      {selbstSchalterListe().length ? (
        <ul className="zsw-bereiche" data-anker="zwilling.selbststaendigkeit.zusatz">
          {selbstSchalterListe().map((z) => <Zusatz key={z.id} s={z} darf={darf} sagen={sagen} />)}
        </ul>
      ) : null}
      {offen ? (
        <ul className="zsw-bereiche" data-anker="zwilling.selbststaendigkeit.bereiche">
          {bereiche.map((b) => {
            const w = b.bereich in bWahl ? bWahl[b.bereich] : b.stufe;
            return (
              <li key={b.bereich} className="zsw-bereich" data-bereich={b.bereich}>
                <h4>{tt(SELBST_BEREICHE[b.bereich])} <span className="zsw-leise">· {b.aktionen} {tt(b.aktionen === 1 ? "Aktion" : "Aktionen")} · {tt("jetzt Stufe")} {b.wirksam}</span></h4>
                <Wahl klein wert={w} folgt={b.bereich === "projekte" ? null : d.global} setzen={(n) => setBWahl((x) => ({ ...x, [b.bereich]: n }))} darf={darf} laeuft={laeuft} />
                {darf && b.bereich in bWahl && bWahl[b.bereich] !== b.stufe ? (
                  <div className="zsw-reihe"><button type="button" className="zsw-ja" disabled={laeuft} onClick={() => bereichJa(b.bereich)}>{tt(T.ja)}</button></div>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
