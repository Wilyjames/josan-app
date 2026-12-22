// ============================================================
//  PLANSPIEL · AuftragNachweis.jsx (C2-KONZEPT-RECHTE P3, 22.12.2026) — sous le résultat de « Wenn? » › « Neuer Auftrag » : le justificatif
//  (§7.9), les autres jours (§7.7), « An die Disposition geben » et « Als neues Projekt vorbereiten » (§16.7).
//  Clé planspiel:wenn_neues_projekt_1222 AUS, ou aucun Auftrag joué : rien. Ce qui a été remis vit dans `merk` (l'hôte repeint le tiroir).
// ============================================================
import { useEffect, useRef, useState } from "react";
import { neuesProjektAn, neuesProjektOeffnen } from "./neuesProjekt1222.js";
import { nachweiseAus, kern, probeAusAuftrag, andereTage, anDisposition } from "./auftragNachweis1222.js";
import { zustandText, NG } from "../../wennEinsModell1222.js";
import { blattAus } from "./nachweisBlatt1222.js";
import NachweisBlatt from "./NachweisBlatt.jsx";
import { verlaufAkteur } from "../../../../../lib/akteurKarte.js";

const jetzt = () => Date.now();
const abgegeben = (merk, id, g) => { merk.nachweise = { ...(merk.nachweise || {}), [id]: g }; };
const Pille = ({ z, liste = false }) => <span className="we-pille" data-z={z || ""} style={liste ? { flex: "none", marginRight: ".5rem", padding: ".125rem .5rem" } : undefined}>{z ? zustandText(z) : NG}</span>;

function Eintrag({ n, blatt, b, E, gegeben, merken, rechnen, geben, projekt }) {
  const [tage, setTage] = useState(null), [laeuft, setLaeuft] = useState(null), [meldung, setMeldung] = useState(null), lebt = useRef(true), [offen, setOffen] = useState(false);
  useEffect(() => { lebt.current = true; return () => { lebt.current = false; }; }, []);
  const [alt, setAlt] = useState(gegeben), k = kern(n), neu = !!alt && alt.kern !== k;
  const pruefen = async () => { setLaeuft("tage"); const t = await andereTage(b, E, n.e, rechnen, { weiter: () => lebt.current }); if (lebt.current) { setTage(t); setLaeuft(null); } };
  const abgeben = async () => { setLaeuft("geben"); const r = await geben(n, { blatt }); if (r.ok) { const g = { kern: k, stand: n.stand }; merken(n.id, g); if (lebt.current) setAlt(g); } if (lebt.current) { setMeldung(r.grund); setLaeuft(null); } };
  return (
    <li data-nachweis={n.id}>
      <b>{`${n.tag}, ${n.uhr} · ${n.posten}`}</b>
      <div className="we-stand"><Pille z={n.ergebnis} /><span>{`${n.stunden} angefragt`}</span></div>
      <p>{`Team: ${n.besetzt} von ${n.gebraucht} ${n.tage > 1 ? `Plätzen an ${n.tage} Tagen besetzt` : "gefunden"}${n.team.length ? ` (${n.team.join(", ")})` : ""}. ${n.reserve == null ? `Reserve: ${NG}.` : n.reserve ? `${n.reserve} weitere ${n.reserve === 1 ? "Person wäre" : "Personen wären"} frei.` : "Danach ist niemand mehr in Reserve."}`}</p>
      {n.vorbehalt.length ? <p className="we-grund">{`Noch zu prüfen – ${n.vorbehalt.join(" · ")}`}</p> : null}
      {n.fehlt.length ? <p>{`Es fehlt: ${n.fehlt.join(", ")}`}</p> : null}
      <p>{n.schlechter.length ? `Dadurch schwieriger: ${n.schlechter.map((x) => `${x.wo}, ${x.wann}: ${zustandText(x.nachher)}`).join(" · ")}` : "Keine geplante Schicht wird schwieriger."}</p>
      {n.risiko ? <p>{`Zuerst klären: ${n.risiko.wo}, ${n.risiko.wann}.`}</p> : null}
      <p className="we-grund">{`Geprüft: ${n.stand}.${n.zusammen ? " Zusammen mit deinen anderen Ereignissen gerechnet." : ""}${n.nichtGelesen.length ? ` Nicht gelesen: ${n.nichtGelesen.join(", ")}.` : ""}`}</p>
      {blatt ? <button type="button" className="we-leise" data-nachweis-knopf="nachweis-blatt" aria-expanded={offen} style={{ justifySelf: "start" }} onClick={() => setOffen(!offen)}>{offen ? "Nachweis schließen" : "Ganzen Nachweis zeigen"}</button> : null}
      {blatt && offen ? <NachweisBlatt b={b} n={blatt} /> : null}
      <div className="we-reihe">
        <button type="button" className="we-k" data-nachweis-knopf="nachweis-geben" disabled={!!laeuft} onClick={abgeben}>{laeuft === "geben" ? "Wird gesendet …" : neu ? "Neuen Stand an die Disposition geben" : "An die Disposition geben"}</button>
        {n.tage > 1 ? null : <button type="button" className="we-k" data-nachweis-knopf="nachweis-tage" disabled={!!laeuft} onClick={pruefen}>{laeuft === "tage" ? "Wird gerechnet …" : "Andere Tage prüfen"}</button>}
        <button type="button" className="we-k" data-nachweis-knopf="nachweis-projekt" onClick={() => setMeldung(projekt(probeAusAuftrag(n.e)).grund)}>Als neues Projekt vorbereiten</button>
      </div>
      {neu ? <p role="status" data-nachweis-alt="">{`Seit der Abgabe (${alt.stand}) hat sich etwas geändert: Der abgegebene Stand gilt nicht mehr.`}</p>
        : alt ? <p role="status" data-nachweis-gegeben="">{`Abgegeben an die Einsatzleitung, Stand ${alt.stand}.`}</p>
          : <p className="we-grund">Die Einsatzleitung bekommt eine Mitteilung und liest denselben Nachweis im Gebäude Einsatzleiter. Im Plan ändert sich nichts.</p>}
      {meldung ? <p role="alert">{meldung}</p> : null}
      {tage ? (tage.length ? <ul className="we-ev" data-nachweis-tage="" aria-label="Andere Tage">{tage.map((t) => <li key={t.id}><span>{`${t.tag}${t.schlechter ? ` · ${t.schlechter} geplante ${t.schlechter === 1 ? "Schicht" : "Schichten"} schwieriger` : ""}${t.fehlt.length ? ` · Es fehlt: ${t.fehlt.join(", ")}` : ""}`}</span><Pille z={t.ergebnis} liste /></li>)}</ul>
        : <p>In dieser Woche ist kein anderer Tag mehr möglich.</p>) : null}
    </li>
  );
}

export default function AuftragNachweis({ b, E, r, merk = {}, rechnen, an = neuesProjektAn, geben = anDisposition, projekt = neuesProjektOeffnen, jetztMs = null }) {
  const [um, setUm] = useState(() => ({ r, ms: jetztMs ?? Date.now() }));   // l'heure du contrôle : celle où CE résultat est arrivé
  if (um.r !== r) setUm({ r, ms: jetztMs ?? jetzt() });
  const n = an() ? nachweiseAus(E, r, um.ms) : [];
  if (!n.length) return null;
  const rolle = (verlaufAkteur() || {}).drole || "";
  return (
    <section className="we-gruppe" aria-label="Machbarkeit" data-machbarkeit-nachweis="">
      <h4>Machbarkeit des neuen Auftrags</h4>
      <ul className="we-erg">{n.map((x) => <Eintrag key={`${x.id}|${b.von}`} n={x} blatt={blattAus(b, E, r, x.e, { um: Math.floor(um.ms / 60000), rolle })} b={b} E={E} gegeben={(merk.nachweise || {})[x.id] || null} merken={(id, g) => abgegeben(merk, id, g)} rechnen={rechnen} geben={geben} projekt={projekt} />)}</ul>
    </section>
  );
}
