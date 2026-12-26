// ============================================================
//  V2-SELBST · SelbstFaelle.jsx — Zwilling-Steuerung › Selbstständigkeit, version complète V2 (concept 10.6, 14.5–14.7 ;
//  maquette #selbst). Par domaine : losgeschickt / beantwortet / mit Nachweis geschlossen, comptés en DOSSIERS par le
//  serveur (v2_selbst_faelle, LECTURE seule), les tentatives à part ; Heute ou 7 Tage ; un Stopp par domaine
//  (Geschäftsführung SEULE — darf de la page, et la porte serveur le vérifie), avec Rückgängig.
//  Stopp = le niveau du domaine passe à 1 par la porte EXISTANTE zwilling_selbststaendigkeit_setzen : plus aucun nouveau
//  départ ; ce qui est parti reste vérifiable (les comptes restent). Lohn et Geld · Lexoffice : exclus, sans Stopp.
//  Monté par V2Selbst.jsx quand concept:v2_ecran_selbst_1217 ET concept:v2_selbst_faelle_1217 sont « an » (sinon : rien).
//  Übung (nurLesen) : lecture seule, aucun bouton.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react"; import { useTabellenRuf } from "../../../../lib/useTabellenRunde.js";
import { tt } from "../../../../i18n.js";
import { selbstPorten } from "../../../zwillingRegler/selbst/selbst.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { faellePorten } from "./porten.js";
import { faelleLesen, faelleZeilen, zahlText, versucheText, anteil, stoppPlan, ZEITRAUM, SPALTEN, selbstKatalogLibell, RUECK_NUR_GF, rueckFehlerText } from "./faelle.js";
import { libellDazu } from "../libellen/LibellZeile.jsx";   // LOT 5 : libellé §10.2 (concept:v2_libellen_1218 ; AUS : l'élément tel quel, le même objet)
import { V2S_CSS } from "./stil.js";
import { selbstRueckVersionAn, INZWISCHEN_GEAENDERT } from "../../../../lib/zweiTabs1218/schalter.js";   // RACCORD C1 §1 (fix:selbst_rueckgaengig_1218)
import { stempelEinzeln } from "../../quellen/montage.jsx";   /* QUELLEN : tampon « Stand hh:mm · Quelle » (concept:v2_quellen_1218 ; AUS : rien) */
import { faelleListeAn } from "./faelleListe1220.js"; import { FaelleListe1220 } from "./FaelleListe1220.jsx";   /* LOT 7 (concept:v2_selbst_faelle_liste_1220, §14.7) : AUS = rien monté, rien lu */ import { nurAnsehen } from "../../../../lib/planspielRecht1223.js";

/** Le client serveur de l'app, chargé au premier appel (comme selbstPorten de la page) ; injecté dans la brique pure porten.js. */
export async function echtesRpc(name, args) {
  const { supabase } = await import("../../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

function Zahl({ n, von, spalte }) {
  const a = anteil(n, von);
  return (
    <div data-v2s-zahl="" data-spalte={spalte.key}>
      <span data-v2s-etikett="">{tt(spalte.titel)}</span>
      {n == null ? <span className="v2e-ng">{tt("nicht gemessen")}</span>
        : <b>{spalte.key === "losgeschickt" ? tt(zahlText(n)) : tt(zahlText(n, von))}</b>}
      {a != null ? <span data-v2s-balken="" data-stufe={spalte.key} role="img" aria-label={tt(`${spalte.titel}: ${zahlText(n, von)}`)}><i style={{ width: `${Math.round(a * 100)}%` }} /></span> : null}
    </div>
  );
}

function Inhalt({ porten, nurLesen }) {
  const [P] = useState(() => porten || { ...selbstPorten(), ...faellePorten(echtesRpc) });
  const [seite, setSeite] = useState(null);
  const [roh, setRoh] = useState(null);
  const [tage, setTage] = useState(1);
  const [laeuft, setLaeuft] = useState(null);
  const [meldung, setMeldung] = useState(null);   // { text, fehler?, rueck?: { bereich, stufe, name } }
  const listeRef = useRef(null);

  const seiteLesen = async () => { try { setSeite(await P.lesen()); } catch { setSeite({ fehler: true }); } }; useTabellenRuf(/^zwilling_(selbststaendigkeit|autonomie)$/, seiteLesen);
  useEffect(() => {
    let lebt = true;
    Promise.resolve(P.lesen()).then((r) => { if (lebt) setSeite(r); }, () => { if (lebt) setSeite({ fehler: true }); });
    return () => { lebt = false; };
  }, [P]);
  useEffect(() => {
    let lebt = true;
    setRoh(null);
    if (typeof P.faelle === "function") Promise.resolve(P.faelle(tage)).then((r) => { if (lebt) setRoh(r); }, () => { if (lebt) setRoh({ fehler: true }); });
    else setRoh({ fehler: true });
    return () => { lebt = false; };
  }, [P, tage]);

  const faelle = useMemo(() => faelleLesen(roh), [roh]);
  const m0 = useMemo(() => faelleZeilen(seite, faelle), [seite, faelle]);
  const m = m0 && nurLesen ? { ...m0, darf: false } : m0;
  if (!seite) return null;
  if (!m) return <section className="v2e" data-v2s="" data-anker="v2.selbst.faelle"><V2Stil /><style>{V2S_CSS}</style><div className="v2e-karte"><p className="v2e-leise">{tt("Selbstständigkeit: nicht gelesen. Bitte später erneut öffnen.")}</p></div></section>;

  const setzen = async (z, plan, rueck) => {
    setLaeuft(z.bereich); setMeldung(null);
    try {
      const r = await P.setzen({ stufe: plan.stufe, bereich: plan.bereich });
      if (!r || r.fehler) { setMeldung({ fehler: true, text: r && r.code === "42501" ? nurAnsehen("Nur die Geschäftsführung kann einen Bereich stoppen.") : "Nicht gespeichert — bitte erneut versuchen." }); return; }
      if (plan.art === "stopp") {
        const vorher = Number.isInteger(r.vorher) ? r.vorher : plan.vorher ?? null;
        setMeldung({ text: `${z.name}: gestoppt. Keine neuen Starts; was schon gesendet ist, bleibt nachprüfbar.`, rueck: { bereich: z.bereich, stufe: vorher, name: z.name, ...(selbstRueckVersionAn() && Number.isInteger(r.version) ? { version: r.version } : {}) } });   // RACCORD C1 §1 : la version écrite par CE Stopp
      } else setMeldung({ text: rueck ? `${z.name}: zurückgenommen, wieder wie vorher.` : `${z.name}: wieder gestartet.` });
      await seiteLesen();
    } finally { setLaeuft(null); }
  };
  // RACCORD C1 §1 (fix:selbst_rueckgaengig_1218) : le retour envoie la version que le Stopp a écrite ; un autre réglage
  // depuis (autre onglet) → 40001 → « Inzwischen geändert — bitte neu laden. », rien d'écrit, la page relue. AUS : comme hier.
  const zuruecknehmen = async (r) => {
    if (!m.darf) { setMeldung({ fehler: true, text: nurAnsehen(RUECK_NUR_GF) }); return; }   // A44 : sans le droit lu, aucun appel (le bouton n'est d'ailleurs pas montré)
    setLaeuft(r.bereich); setMeldung(null);
    try {
      const a = await P.zuruecknehmen({ stufe: r.stufe, bereich: r.bereich, version: r.version });
      if (!a || a.fehler) setMeldung({ fehler: true, text: rueckFehlerText(a, INZWISCHEN_GEAENDERT) });   // A44 : 42501 → « Nur die Geschäftsführung kann einen Stopp zurücknehmen. »
      else setMeldung({ text: `${r.name}: zurückgenommen, wieder wie vorher.` });
      await seiteLesen();
    } finally { setLaeuft(null); }
  };
  const rueckgaengig = (r) => (Number.isInteger(r.version) && typeof P.zuruecknehmen === "function" && selbstRueckVersionAn() ? zuruecknehmen(r)
    : setzen({ bereich: r.bereich, name: r.name }, { stufe: r.stufe, bereich: r.bereich, art: "starten" }, true));
  const s = m.summe;
  const zeitraumText = tage === 1 ? "Heute" : `Letzte ${tage} Tage`;

  const ansehen = () => { const el = listeRef.current; if (el) { try { el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch { /* ancien navigateur */ } try { el.focus({ preventScroll: true }); } catch { /* idem */ } } };
  return libellDazu(
    <section className="v2e" data-v2s="" aria-label={tt("Losgeschickt, beantwortet, mit Nachweis geschlossen")} data-anker="v2.selbst.faelle">
      <V2Stil /><style>{V2S_CSS}</style>
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <div data-v2s-kopf="">
          <div>
            <p className="v2e-ueber">{tt(`${zeitraumText} · was wirklich passiert ist`)}</p>
            <h2>{tt("Losgeschickt, beantwortet, mit Nachweis geschlossen")}</h2>
          </div>
          <div data-v2s-zeitraum="" role="group" aria-label={tt("Zeitraum")}>
            {ZEITRAUM.map((z) => <button key={z.tage} type="button" aria-pressed={tage === z.tage} data-geste="v2s-zeitraum" onClick={() => setTage(z.tage)}>{tt(z.text)}</button>)}
          </div>
        </div>
        <p className="v2e-leise">{tt("Gezählt werden Fälle, nicht Versuche: eine zweite Erinnerung im selben Fall zählt nicht doppelt. Ein Stopp hält neue Starts an; was schon gesendet ist, bleibt nachprüfbar.")}</p>

        <div data-v2s-summe="" aria-live="polite">
          {SPALTEN.map((sp) => (
            <div key={sp.key} data-stufe={sp.key}>
              <small>{tt(sp.titel)}</small>
              {s[sp.key] == null ? <span className="v2e-ng">{tt("nicht gemessen")}</span> : <b>{s[sp.key]}</b>}
              <small>{tt(s[sp.key] == null ? sp.hilfe : sp.key === "losgeschickt" ? (s[sp.key] === 1 ? "Fall" : "Fälle") : `von ${s.von[sp.key]} ${s.von[sp.key] === 1 ? "Fall" : "Fällen"} · ${sp.hilfe}`)}</small>
            </div>
          ))}
        </div>

        {stempelEinzeln({ quelle: "Fälle je Bereich", gelesen: !!m.gelesen })}
        {!m.gelesen ? <p className="v2e-leise" data-v2s-nicht-gelesen="">{tt("Die Fälle je Bereich sind noch nicht lesbar — überall „nicht gemessen“, nie 0.")}</p> : null}
        {!m.darf ? <p className="v2e-leise" data-nur-gf="">{tt(nurAnsehen("Nur die Geschäftsführung kann einen Bereich stoppen."))}</p> : null}

        <div data-v2s-kopfzeile="" aria-hidden="true"><span>{tt("Bereich · Stufe")}</span>{SPALTEN.map((sp) => <span key={sp.key}>{tt(sp.titel)}</span>)}<span /></div>
        <ul data-v2s-liste="" data-tabelle="selbst-faelle" ref={listeRef} tabIndex={-1} aria-label={tt("Fälle je Bereich")}>
          {m.zeilen.map((z) => {
            const plan = stoppPlan(z);
            const vt = versucheText(z);
            return (
              <li key={z.bereich} data-v2s-zeile="" data-bereich={z.bereich} {...(z.gestoppt ? { "data-gestoppt": "" } : {})}>
                <div data-v2s-name="">
                  <b>{tt(z.name)}</b>
                  <span className="v2e-reihe">
                    <span className="v2e-chip" data-v2s-modus={z.gestoppt ? "gestoppt" : z.modus || ""}>{z.wirksam != null ? `${tt("Stufe")} ${z.wirksam}` : tt("Stufe nicht gelesen")}{z.gestoppt ? ` · ${tt("gestoppt")}` : z.modusText ? ` · ${tt(z.modusText)}` : ""}</span>
                  </span>
                  {vt ? <small className="v2e-leise">{tt(vt)}</small> : null}
                  {z.hinweis ? <small className="v2e-leise" data-v2s-hinweis="">{tt(z.hinweis)}</small> : null}
                </div>
                {SPALTEN.map((sp) => <Zahl key={sp.key} n={z[sp.key]} von={sp.key === "losgeschickt" ? null : z.losgeschickt} spalte={sp} />)}
                <div data-v2s-tat="">
                  {m.darf ? (
                    <button type="button" className="v2e-knopf" data-klein="" {...(z.gestoppt ? {} : { "data-stopp": "" })} aria-pressed={z.gestoppt}
                      aria-label={tt(z.gestoppt ? `${z.name} wieder starten` : `${z.name} stoppen`)} data-geste="v2-stopp" disabled={laeuft != null}
                      onClick={() => setzen(z, plan, false)}>{tt(z.gestoppt ? "Wieder starten" : "Stopp")}</button>
                  ) : null}
                  {z.gestoppt ? <small className="v2e-leise">{tt("keine neuen Starts")}</small> : null}
                </div>
              </li>
            );
          })}
          {m.ausgeschlossen.map((x) => (
            <li key={x.key} data-v2s-zeile="" data-bereich={x.key} data-ausgeschlossen="">
              <div data-v2s-name=""><b>{tt(x.name)}</b><small className="v2e-leise">{tt(x.stufe)}</small></div>
              <div data-v2s-text=""><span className="v2e-chip">{tt("ausgeschlossen")}</span> <span className="v2e-leise">{tt(x.satz)}</span></div>
              <div data-v2s-tat=""><small className="v2e-leise">{tt("kein Stopp nötig")}</small></div>
            </li>
          ))}
        </ul>
        {faelleListeAn() ? <FaelleListe1220 porten={P} rpc={echtesRpc} fenster={{ von: faelle.von, bis: faelle.bis, tage }} /> : null}

        {meldung ? (
          <div data-v2s-meldung="" {...(meldung.fehler ? { "data-fehler": "" } : {})} role={meldung.fehler ? "alert" : "status"}>
            <span>{tt(meldung.text)}</span>
            {meldung.rueck && m.darf ? <button type="button" className="v2e-knopf" data-klein="" data-geste="v2s-rueckgaengig" disabled={laeuft != null} title={laeuft != null ? tt("Läuft gerade") : undefined} onClick={() => rueckgaengig(meldung.rueck)}>{tt("Rückgängig")}</button> : null}
          </div>
        ) : null}

        <p className="v2e-leise" data-v2s-quelle="">
          <span>{tt("Quelle: die Spuren des Servers (Abläufe, Planung, Mitarbeiter & Baustelle, Kommunikation, Verwaltung, Ressourcen).")}</span>
          <span>{tt("Ohne Spur: „nicht gemessen“, nie 0. Lohn wird nie gelesen.")}</span>
        </p>
      </div>
    </section>,
    selbstKatalogLibell(seite), { onAktion: ansehen, ort: "selbst" },
  );
}

/** `porten` : bancs ({ lesen, setzen, faelle }) ; sinon les portes de la page + v2_selbst_faelle. L'hôte vérifie les clés. */
export function SelbstFaelle({ porten = null, nurLesen = false } = {}) {
  return <Inhalt porten={porten} nurLesen={nurLesen} />;
}
export default SelbstFaelle;
