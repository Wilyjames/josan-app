// ============================================================
//  V2 · ÉCRANS · F28 C2-ZWILLING-REEL (compte 2, 19.12.2026) · ReelModi.jsx — les modes « Unternehmen » et « Karte und
//  Abhängigkeiten » du Digitaler Zwilling sur le plan RÉEL déjà chargé (concept 10.3, l. 779 et 781). Montés par
//  V2Zwilling.jsx (ModiInhalt) SEULEMENT sous concept:v2_zwilling_reel_1219 ; AUS : l'exercice fictif d'hier, à l'octet.
//  Lecture : appStand() (abonné), calcul : anschluss/echt.js lauf (via reel.js), droits : anschluss/sicht.js.
//  Les échéances : la SEULE lecture serveur, zwilling_buero_offen_lesen (même porte que Büro, client lu par
//  kern/appTor.js). Aucune écriture, aucun envoi. La seule mémoire : l'empreinte « seit deinem letzten Besuch » du navigateur.
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { ohneArt } from "../lage/fehltWort1224.js";
import { tt } from "../../../../i18n.js"; import { datumAnzeigeAn } from "../datumAnzeige.js"; import { anzeigeDatum } from "../../zeit/anzeigeDatum.js";   // I163e : fix:datum_anzeige_1219
import { VerdiktChip } from "../Teile.jsx"; import { appSupabase } from "../../kern/appTor.js";
import { appStand } from "../../anschluss/appStand.js"; import { appStandLesend } from "../../anschluss/wocheSelbst1221.js";
import { aktuellerLeser } from "../../anschluss/sicht.js";
import { bueroPorten, bueroFehlerText } from "./echt.js";
import { seitBesuch, NICHT_GEMESSEN } from "./modell.js";
import { StundenSeit } from "./StundenSeit1225.jsx"; import { laufWoche, unternehmenEcht, fristenEcht, fristenZusammen, karteEcht, karteFiltern, ECHT_SATZ } from "./reel.js";
import { v2ZwillingGrapheAn } from "./schalter.js";   // I13 C2-ZWILLING-GRAPHE : graphe SVG + bascule Graph | Liste (clé concept:v2_zwilling_graphe_1219)
import { GraphAnsicht, GraphListeSchalter, V2G_CSS } from "./GraphKarte.jsx";
import { graphDaten, standardAnsicht } from "./graph.js";
import { useLaufRuhig } from "../../anschluss/laufRuhig1223.js"; import { probenSpaeterAn, useEinzelpunkte } from "./proben1223.js";   // C2-VITESSE (perf:app_tempo_1223) : le calcul hors du rendu
import { bueroKonto, nichtBueroFehler } from "./bueroTor.js";   // C2-403-C2 : garde client (AUDIT-403-C2)

const Chip = ({ z }) => <VerdiktChip v={{ zustand: z }} />;
const ZUSTAND_WORT = { bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" };
export const tagKurz = (iso) => { const [y, m, d] = String(iso || "").slice(0, 10).split("-"); return y && m && d ? `${["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][new Date(Date.UTC(+y, m - 1, +d)).getUTCDay()]} ${datumAnzeigeAn() === true && /^\d{4}$/.test(y) ? anzeigeDatum(`${y}-${m}-${d}`) : `${d}.${m}.`}` : String(iso || ""); };   // I163e : AN → « Fr 18.12.2026 »
const heuteBerlin = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const jetztMinute = () => Math.floor(Date.now() / 60000);

async function rpcLesen(name, args) {
  if (name !== "zwilling_buero_offen_lesen") throw Object.assign(new Error("nur lesen"), { code: "42501" });
  if (!bueroKonto()) throw nichtBueroFehler();   // C2-403-C2 : 403 pour MA / sans profil (AUDIT-403-C2) → aucun appel, « nicht gelesen »
  const supabase = appSupabase(); if (!supabase) throw new Error("nicht geladen");   // C2-INT (A61) : le client par la porte kern/appTor.js, plus d'import de supabase.js (keine-paie) ; porte vide → « Nicht gelesen. »
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** Le plan déposé par le relais, relu à chaque dépôt. `stand` passé (banc) : il prime. */
function useStand(stand) {
  const [, setV] = useState(0);
  useEffect(() => (stand === undefined ? appStandLesend(() => setV((x) => x + 1)) : undefined), [stand]);
  return stand === undefined ? appStand() : stand;
}

export function EchtBand() {
  return <p className="v2e-kopie" role="note" data-v2-echt="">{tt(ECHT_SATZ)}</p>;
}

function besuchLesen(k) { try { const t = window.localStorage.getItem(k); return { ok: true, wert: t ? JSON.parse(t) : null }; } catch { return { ok: false, wert: null }; } }
function besuchSchreiben(k, v) { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible : rien */ } }
export const besuchSchluesselEcht = (profil) => `v2:zwilling_besuch_reel_1219:${profil || "ohne"}`;

// ---------------------------------------------------------------- Unternehmen
export function UnternehmenEcht({ profil = "", stand = undefined, jetzt = undefined, heute = undefined, leser = undefined, porten = null }) {
  const L = leser === undefined ? aktuellerLeser() : leser;
  const tag = heute || heuteBerlin();
  const s = useLaufRuhig(useStand(stand), tag), spaeter = probenSpaeterAn();
  const u = useMemo(() => unternehmenEcht(s, { jetzt: jetzt === undefined ? jetztMinute() : jetzt, heute: tag, leser: L, spaeter }), [s, jetzt, tag, L, spaeter]);
  const punkte = useEinzelpunkte(u), jetztM = useMemo(() => (jetzt === undefined ? jetztMinute() : jetzt), [s, jetzt]);   // eslint-disable-line react-hooks/exhaustive-deps -- l'heure de CETTE lecture
  const P = useMemo(() => porten || bueroPorten(rpcLesen), [porten]);
  const [antwort, setAntwort] = useState(null);
  const darf = !!(u.gelesen && !u.verweigert);
  useEffect(() => { let weg = false; if (darf) P.lesen().then((a) => { if (!weg) setAntwort(a); }); return () => { weg = true; }; }, [P, darf]);
  const fr = fristenEcht(antwort, { heute: tag, fehlerText: bueroFehlerText });
  const k = besuchSchluesselEcht(profil);
  const [vorher] = useState(() => besuchLesen(k));
  useEffect(() => { if (darf) besuchSchreiben(k, { abdruck: u.abdruck, namen: u.namen }); }, [k, u, darf]);
  if (!u.gelesen) return <div className="v2e-karte" data-modus="unternehmen" data-echt="nicht-gelesen"><EchtBand /><p className="v2e-leise">{tt(u.grund)}</p></div>;
  if (u.verweigert) return <div className="v2e-karte" data-modus="unternehmen" data-echt="verweigert"><p className="v2e-leise">{tt(u.text)}</p></div>;
  const neu = vorher.ok ? seitBesuch(vorher.wert && vorher.wert.abdruck, u.abdruck) : null;
  const altNamen = (vorher.wert && vorher.wert.namen) || {};
  return (
    <div className="v2e-stapel" data-modus="unternehmen" data-echt="">
      <EchtBand />
      <div className="v2e-karte" data-anker="v2.modi.dienste">
        <h3>{tt("Dienste in den nächsten")} {u.stunden} {tt("Std.")}</h3>
        {u.dienste.length ? u.dienste.map((d) => (
          <div key={d.id} className="v2z-zeile" data-dienst={d.id}><span><b>{d.baustelle}</b> · {tt(d.zeit)} · {tt(d.team)}{d.fehlend.length ? ` · ${tt("fehlt")}: ${d.fehlend.map(ohneArt).join(", ")}` : ""}</span><Chip z={d.zustand} /></div>
        )) : <p className="v2e-leise">{tt("Kein Dienst im Plan in diesem Zeitraum.")}</p>}
        {u.nichtGelesen ? <p className="v2e-leise" data-nicht-gelesen="">{tt(u.nichtGelesen)}</p> : null}
      </div>
      <div className="v2e-karte" data-anker="v2.modi.einzelpunkte">
        <h3>{tt("Einzelne Ausfallpunkte")}</h3>
        <p className="v2e-leise">{tt("Fällt nur diese eine Person oder dieses eine Fahrzeug weg, wird einer dieser Dienste schlechter.")}</p>
        {punkte.fehler ? <p className="v2e-leise" data-proben="fehler">{tt("nicht gelesen")}</p> : !punkte.liste ? <p className="v2e-leise" role="status" data-proben="laeuft">{tt("Wird gerechnet …")} ({punkte.fertig} {tt("von")} {punkte.von})</p> : punkte.liste.length ? punkte.liste.map((p) => (
          <div key={`${p.art}-${p.id}`} className="v2z-zeile" data-einzelpunkt={p.id}><span><b>{p.name}</b> ({tt(p.art)})</span><span>{tt("betrifft")} {p.faellt.join(", ")}</span></div>
        )) : <p className="v2e-leise">{tt("Kein einzelner Ausfallpunkt.")}</p>}
        {u.fahrzeugeGeprueft ? null : <p className="v2e-leise" data-fahrzeug-nicht="">{tt("Fahrzeuge: nicht gelesen oder nicht freigegeben, darum nicht geprüft.")}</p>}
      </div>
      <div className="v2e-karte" data-anker="v2.modi.fristen">
        <h3>{tt("Optionen, die bald verfallen")}</h3>
        {!fr.gelesen ? <><p className="v2z-wert v2e-ng">{tt("nicht gelesen")}</p><p className="v2e-leise" data-fristen="nicht-gelesen">{tt(fr.text)}</p></>
          : <>
            <p className="v2e-leise">{tt("Frist in den nächsten")} {fr.stunden} {tt("Std.")}: {fr.bald.length}{fr.abgelaufen.length ? ` · ${tt("schon abgelaufen")}: ${fr.abgelaufen.length}` : ""}</p>
            {fristenZusammen(fr.bald, { jeTag: true }).map((f) => <div key={f.id} className="v2z-zeile" data-frist={f.id}><span><b>{f.titel}</b>{f.zahl > 1 ? ` · ${f.zahl} ×` : ""}</span><span>{tt(tagKurz(f.frist))}</span></div>)}
            {fristenZusammen(fr.abgelaufen).map((f) => <div key={f.id} className="v2z-zeile" data-frist-ab={f.id}><span>{f.titel}{f.zahl > 1 ? ` · ${f.zahl} ×` : ""}</span><span className="v2e-leise">{tt(f.zahl > 1 ? "abgelaufen seit" : "abgelaufen")} {tt(tagKurz(f.frist))}</span></div>)}
          </>}
      </div>
      <StundenSeit lauf={laufWoche(s, tag)} jetzt={jetztM} profil={profil} />
      <div className="v2e-karte" data-anker="v2.modi.seit">
        <h3>{tt("Seit deinem letzten Besuch")}</h3>
        {!vorher.ok ? <p className="v2e-leise" data-seit="kein-speicher">{tt("Dieser Browser speichert nichts: kein Vergleich mit deinem letzten Besuch möglich.")}</p>
          : neu == null ? <p className="v2e-leise" data-seit="erst">{tt("Erster Besuch auf diesem Gerät: ab jetzt wird verglichen.")}</p>
          : neu.length ? neu.map((x) => <div key={x.id} className="v2z-zeile"><span><b>{u.namen[x.id] || altNamen[x.id] || x.id}</b></span><span>{tt(ZUSTAND_WORT[x.vorher] || x.vorher)} → {tt(ZUSTAND_WORT[x.jetzt] || x.jetzt)}</span></div>)
            : <p className="v2e-leise" data-seit="gleich">{tt("Nichts hat sich geändert.")}</p>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Karte und Abhängigkeiten
function OrtAbhaengig({ o }) {
  return (
    <div className="v2z-feld" data-abhaengig={o.id}>
      <p><b>{tt("Nächste Folge")}:</b> {tt(o.folge)}</p>
      {o.schichten.map((s) => <div key={s.id} className="v2z-zeile" data-schicht={s.id}><span>{tt(s.zeit)} · {s.funktionen.join(" + ")}</span><Chip z={s.zustand} /></div>)}
      <p className="v2e-leise"><b>{tt("Personen")}:</b> {o.personen.length ? o.personen.join(", ") : "—"}</p>
      <p className="v2e-leise"><b>{tt("Fahrzeuge")}:</b> {o.fahrzeuge ? (o.fahrzeuge.length ? o.fahrzeuge.join(", ") : tt("keins zugeordnet")) : tt(o.fahrzeugeText)}</p>
      <div className="v2e-leise"><b>{tt("Startpunkte")}:</b> {o.startpunkte ? (o.startpunkte.length
        ? o.startpunkte.map((p, i) => <p key={p.id || `${p.name}|${i}`} data-start="">{p.name}{p.adresse ? ` (${p.adresse})` : ""} → {tt(p.fahrt)}</p>)
        : tt("keine Unterkunft für diese Baustelle erfasst")) : tt(o.startText)}</div>
    </div>
  );
}

/** Le téléphone : même seuil que la feuille V2 (40rem). Sans fenêtre (rendu serveur, banc) : pas un téléphone. */
const schmalJetzt = () => { try { return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(max-width: 40rem)").matches; } catch { return false; } };

export function KarteEcht({ stand = undefined, heute = undefined, leser = undefined }) {
  const L = leser === undefined ? aktuellerLeser() : leser;
  const tag = heute || heuteBerlin();
  const s = useLaufRuhig(useStand(stand), tag);
  const k0 = useMemo(() => karteEcht(s, { heute: tag, leser: L }), [s, tag, L]);
  const [filter, setFilter] = useState({ tag: null, funktion: null });
  const [offen, setOffen] = useState(() => new Set());
  const [ansichtWahl, setAnsicht] = useState(null);   // I13 : null = la vue par défaut (graphe, liste au téléphone si trop de nœuds)
  const [schmal] = useState(schmalJetzt);
  if (!k0.gelesen) return <div className="v2e-karte" data-modus="karte" data-echt="nicht-gelesen"><EchtBand /><p className="v2e-leise">{tt(k0.grund)}</p></div>;
  if (k0.verweigert) return <div className="v2e-karte" data-modus="karte" data-echt="verweigert"><p className="v2e-leise">{tt(k0.text)}</p></div>;
  const k = karteFiltern(k0, filter);
  const auf = (id) => { const n = new Set(offen); if (n.has(id)) n.delete(id); else n.add(id); setOffen(n); };
  const graph = v2ZwillingGrapheAn();
  const ansicht = !graph ? "liste" : ansichtWahl || standardAnsicht({ knoten: graphDaten(k).knoten.length, schmal });
  return (
    <div className="v2e-karte" data-modus="karte" data-echt="">
      <EchtBand />
      <h3>{tt("Orte und Abhängigkeiten")}</h3>
      <p className="v2e-leise">{tt("Als Liste: kein GPS. Entfernungen nur, wenn sie bei der Unterkunft erfasst sind.")} {tt("Woche")} {tagKurz(k0.von)}–{tagKurz(k0.bis)}</p>
      {k0.ohneAdresse.length ? <p className="v2e-leise" data-ohne-adresse="">{tt("Ohne Adresse, Fahrten nicht berechenbar")}: {k0.ohneAdresse.join(", ")}</p> : null}
      <div className="v2e-wahl" role="group" aria-label={tt("Tag")}>
        <button type="button" aria-pressed={!filter.tag} data-filter-tag="alle" onClick={() => setFilter({ ...filter, tag: null })}>{tt("alle Tage")}</button>
        {k0.tage.map((t) => <button key={t} type="button" aria-pressed={filter.tag === t} data-filter-tag={t} onClick={() => setFilter({ ...filter, tag: t })}>{tt(tagKurz(t))}</button>)}
      </div>
      <div className="v2e-wahl" role="group" aria-label={tt("Dienst")}>
        <button type="button" aria-pressed={!filter.funktion} data-filter-funktion="alle" onClick={() => setFilter({ ...filter, funktion: null })}>{tt("alle Dienste")}</button>
        {k0.funktionen.map((f) => <button key={f} type="button" aria-pressed={filter.funktion === f} data-filter-funktion={f} onClick={() => setFilter({ ...filter, funktion: f })}>{f}</button>)}
      </div>
      {graph ? <><style>{V2G_CSS}</style><GraphListeSchalter ansicht={ansicht} setzen={setAnsicht} /></> : null}
      {ansicht === "graph" ? <GraphAnsicht k={k} /> : k.orte.length ? k.orte.map((o) => (
        <div key={o.id} className="v2e-stapel" data-ort={o.id}>
          <div className="v2z-zeile">
            <span><b>{o.ort}</b> · {o.adresse ? o.adresse : <span className="v2e-ng">{tt("Adresse fehlt")}</span>} · {o.schichten.length} {tt(o.schichten.length === 1 ? "Schicht" : "Schichten")}</span>
            <Chip z={o.zustand} />
          </div>
          <div className="v2e-reihe"><button type="button" className="v2e-knopf" data-klein="" aria-expanded={offen.has(o.id)} data-geste="v2-karte-abhaengig" onClick={() => auf(o.id)}>{tt(offen.has(o.id) ? "Abhängigkeiten schließen" : "Abhängigkeiten zeigen")}</button></div>
          {offen.has(o.id) ? <OrtAbhaengig o={o} /> : null}
        </div>
      )) : <p className="v2e-leise">{tt("Kein Ort mit diesem Filter.")}</p>}
      <p className="v2e-leise">{tt("Fahrzeiten")}: <span className="v2e-ng">{tt(NICHT_GEMESSEN)}</span></p>
    </div>
  );
}
