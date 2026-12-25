// ============================================================
//  C2-EINSTELLEN 8 (23.12.2026) — le bloc « Einstellungen: was fehlt » des Stammdaten. Clé `einstellungen:was_fehlt_1223`, AUS : jamais monté.
//  Classes existantes seulement (aucune CSS nouvelle). Changer : le droit de la section (`darf`) ; les Standardwerte : la Leitung (serveur).
//  Props : sd, setStammdaten, weeks, darf, drole, onZiel, toast. Un bouton n'apparaît que si le profil a l'écran ; la ligne dit toujours qui saisit. `tueren`, `startDaten` : bancs et scène.
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { einstellenDarf } from "../../lib/planspielRecht1223.js"; import { simAbsichtSetzen } from "../zwillingRegler/q6/simAbsicht.js";
import { tt } from "../../i18n.js";
import { frage } from "../../lib/frage.js";
import { aktiveBaustellenNamen } from "../../lib/woche.js";
import { ohneArchivierte } from "../../lib/baustellenArchiv.js";
import { schluesselLesen, oder } from "../statistik/baustellenKosten1222.js";
import { DROLE_LABEL, ansichtenVon } from "../../lib/roles.js";
import { sprungId } from "../stammdaten/stammSchirm.js"; import { hinMelden } from "../stammdaten/StammFalten.jsx";
import { STANDARDWERTE, standardLesen } from "./katalog.js";
import { standardSpeichern, useStandardwerte } from "./repository.js";
import { bettenStand, nachweisStand, postenOhnePreis, vertragStand } from "./fehlZaehlen.js";
import { useUrteilMoeglich } from "../../lib/quellenGelesen1223.js";
import { BETT_STANDARD, STAND_WORT, ordnen, telefonLesen, wasFehlt, wertText } from "./wasFehltRein.js";

const TUEREN = {
  regeln: async () => (await import("../unterkunft/repository.js")).unterkunftEntscheidungRegelnRepository.lesen(),
  bettSetzen: async (p) => (await import("../unterkunft/repository.js")).unterkunftEntscheidungRegelnRepository.parameterSetzen(p),
  material: () => schluesselLesen("state:material", {}),
  fuhrpark: () => schluesselLesen("state:fuhrpark", {}),
  projekte: async () => schluesselLesen((await import("../projekte/logic.js")).PROJEKTE_KEY, []),
  haeuser: async () => { const u = await schluesselLesen("state:unterkunft", {}); return u && (Array.isArray(u.unterkuenfte) ? u.unterkuenfte : []); },
  verwaltung: () => schluesselLesen("state:verwaltung", {}),
  kataloge: () => schluesselLesen("state:kundenkataloge", {}),
  mail: async () => (await import("../projekte/lnVersand/lnVersandDaten.js")).lnMailLaden(),
  ziele: async () => { const r = await (await import("../zwillingRegler/eineSeite/sollZiele.js")).sollZielePorten().profilLesen(); return r && !r.fehler && Array.isArray(r.soll) ? r.soll : null; },
};
const QUELLEN = ["regeln", "material", "fuhrpark", "projekte", "haeuser", "verwaltung", "kataloge", "mail", "ziele"];
/** Un compte sur des sources : une en cours → undefined, une non lue → null. */
const aus = (fn, ...q) => (q.includes(undefined) ? undefined : q.includes(null) ? null : fn());
const FARBE = { fehlt: "rot", abweichung: "orange", ungelesen: "", standard: "blau", ok: "gruen" };

function Feld({ start = "", name, einheit = "", pruefen, speichern, falsch, text }) {
  const [t, setT] = useState(start), [laeuft, setLaeuft] = useState(false), w = pruefen(t);
  return (
    <form className="rowbtns" onSubmit={async (e) => { e.preventDefault(); if (w == null || laeuft) return; setLaeuft(true); try { await speichern(w); } finally { setLaeuft(false); } }}>
      <input className="inp" style={{ maxWidth: "14rem" }} value={t} inputMode={einheit ? "decimal" : "tel"} aria-label={`${name}${einheit ? ` (${einheit})` : ""}`} aria-invalid={t.trim() && w == null ? true : undefined} onChange={(e) => setT(e.target.value)} />
      {einheit && <span className="fns">{einheit}</span>}
      <button type="submit" className="btn-ghost sm" disabled={w == null || laeuft} title={w == null ? tt(t.trim() ? falsch : "Dieses Feld ist noch leer.") : undefined}>{tt(text)}</button>
      {t.trim() && w == null ? <span className="fns" role="status">{tt(falsch)}</span> : null}
    </form>
  );
}

export default function WasFehlt({ sd: sdRoh, setStammdaten, weeks = null, darf = false, drole = null, onZiel = null, toast = () => {}, tueren = TUEREN, startDaten = null }) {
  const standard = useStandardwerte();
  const { stamm } = useUrteilMoeglich(null, (sdRoh || {}).mitarbeiter), sd = stamm ? sdRoh : null;   // S2 24.12. : non lue ≠ vide
  const [daten, setDaten] = useState(startDaten || {}), [offenFeld, setOffenFeld] = useState(null), [alles, setAlles] = useState(false);
  useEffect(() => {
    if (startDaten) return undefined;
    let da = true;
    for (const k of QUELLEN) oder(tueren[k]).then((v) => { if (da) setDaten((d) => ({ ...d, [k]: v })); });
    return () => { da = false; };
  }, [tueren, startDaten]);
  const orte = useMemo(() => (Array.isArray(weeks) ? ohneArchivierte(aktiveBaustellenNamen(weeks), sd, weeks) : null), [weeks, sd]);
  const zahlen = useMemo(() => { const { haeuser, verwaltung, projekte, kataloge } = daten; return {
    betten: aus(() => bettenStand(haeuser), haeuser), vertrag: aus(() => vertragStand(sd), sd ?? null), nachweise: aus(() => nachweisStand(verwaltung, sd), verwaltung, sd ?? null),
    posten: weeks ? aus(() => postenOhnePreis({ weeks, projekte, kataloge }), projekte, kataloge) : undefined }; }, [daten, sd, weeks]);
  const z = useMemo(() => ordnen(wasFehlt({ sd, standard, orte, ...daten, ...zahlen })), [sd, standard, orte, daten, zahlen]);
  const offenFuer = (view) => view.startsWith("#") || view === "zwilling_regler" || !drole || ansichtenVon(drole).includes(view);
  const laden = !startDaten && QUELLEN.some((k) => daten[k] === undefined);

  const tun = async (fn, gut) => { try { await fn(); setOffenFeld(null); toast(tt(gut)); } catch (e) { toast(tt(e && e.code === "42501" ? "Das darf nur die Geschäftsführung oder der Administrator ändern." : "Nicht gespeichert. Bitte noch einmal versuchen."), "warn"); } };
  const bett = async () => {
    const S = BETT_STANDARD;
    if (!(await frage({ titel: tt("Standard übernehmen?"), gefahr: false, text: `${tt("Die App prüft eine Unterkunft dann ab")} ${S.km} km ${tt("oder")} ${S.minuten} ${tt("Minuten einfacher Fahrt.")}`, okLabel: tt("Übernehmen") }))) return;
    await tun(async () => { await tueren.bettSetzen({ kandidatAbKm: S.km, kandidatAbMinuten: S.minuten, kandidatVerknuepfung: "oder" }); const v = await oder(tueren.regeln); setDaten((d) => ({ ...d, regeln: v })); }, "Standard übernommen.");
  };
  const oeffnen = (g) => {
    if (!g.view.startsWith("#")) { if (onZiel) onZiel({ view: g.view }); return; }
    const el = document.getElementById(sprungId(g.view.slice(1)));
    hinMelden(el); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const geste = (x, g) => {
    if (g.art === "ziel") return !offenFuer(g.view) ? null : <button key={g.view} type="button" className="btn-ghost sm" onClick={() => oeffnen(g)}>{tt(g.text)}</button>;
    if (g.art === "bett") return darf ? <button key="b" type="button" className="btn-prim sm" onClick={bett}>{tt("Standard übernehmen")}</button> : null;
    if (g.art === "telefon") return darf ? <Feld key="t" name={tt("Telefon der Geschäftsführung")} pruefen={telefonLesen} text="Speichern" falsch="Bitte eine Telefonnummer eingeben."
      speichern={(w) => tun(() => setStammdaten({ ...sd, chefTel: w }), "Gespeichert.")} /> : null;
    if (g.art !== "standardwert" || !standard || !standard.darf) return null;
    const d = STANDARDWERTE.find((y) => y.key === g.wert);
    if (offenFeld !== x.key) return <span key="s" className="rowbtns"><button type="button" className="btn-ghost sm" onClick={() => setOffenFeld(x.key)}>{tt("Eigenen Wert eintragen")}</button>
      {g.eigen && <button type="button" className="btn-ghost sm" onClick={() => tun(() => standardSpeichern(d.key, null), "Standard übernommen.")}>{tt("Standard übernehmen")}</button>}</span>;
    return <Feld key="f" name={tt(d.name)} einheit={d.einheit} pruefen={(t) => standardLesen(d.key, t)} text="Speichern" falsch={`Bitte eine Zahl bis ${wertText(d, d.max)} eingeben.`} speichern={(w) => tun(() => standardSpeichern(d.key, w), "Gespeichert.")} />;
  };
  const zeile = (x) => (
    <li key={x.key} className="kf-item" data-anker="stammdaten.was_fehlt.zeile" data-key={x.key} data-stand={x.stand}>
      <div className="kf-item-h"><b className="kf-item-t">{tt(x.name)}</b><span className={`kf-chip ${FARBE[x.stand]}`.trim()}>{tt(STAND_WORT[x.stand])}</span></div>
      <div>{x.jetzt}{x.standard && x.stand !== "ok" ? <span className="fns"> · {tt("Standard")}: {x.standard}</span> : null}{x.quelle ? <span className="fns"> · {x.quelle}</span> : null}</div>
      <div className="hint">{tt(x.wirkung)}</div>
      {x.stand !== "ok" ? <div className="fns">{tt("Trägt ein")}: {tt(DROLE_LABEL[x.wer] || x.wer)}</div> : null}
      {x.stand !== "ok" && x.namen.length ? <details><summary className="fns">{tt("Liste zeigen")} ({x.namen.length})</summary><div style={{ overflowWrap: "anywhere" }}>{x.namen.join(" · ")}</div></details> : null}
      {x.gesten.length ? <div className="rowbtns">{x.gesten.map((g) => geste(x, g))}</div> : null}
    </li>
  );
  const satz = ["fehlt", "abweichung", "ungelesen", "standard"].filter((s) => z.n(s)).map((s) => `${tt(STAND_WORT[s])}: ${z.n(s)}`).join(" · ");
  return (
    <div data-anker="stammdaten.was_fehlt">
      <p role="status">{z.offen.length ? satz : tt("Es fehlt nichts.")}{laden ? ` · ${tt("Wird geladen")} …` : ""}</p>
      <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "0.6rem" }}>{z.offen.map(zeile)}{alles ? z.gut.map(zeile) : null}</ul>
      {z.gut.length ? <button type="button" className="linkbtn" aria-expanded={alles} onClick={() => setAlles(!alles)}>{alles ? tt("In Ordnung ausblenden") : `${z.gut.length} ${tt("in Ordnung anzeigen")}`}</button> : null}
      {onZiel && einstellenDarf(true) ? <button type="button" className="linkbtn" data-geste="alle-einstellungen" onClick={() => { simAbsichtSetzen({ tab: "einstellungen" }); onZiel({ view: "zwilling_regler" }); }}>{tt("Alle Einstellungen des Zwillings")}</button> : null}
    </div>
  );
}
