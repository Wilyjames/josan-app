// ============================================================
//  BAUSTELLEN OHNE ADRESSE · 23.12.2026 — « DIESE ADRESSE STEHT SCHON WOANDERS. STIMMT SIE? »
//  Monté par BaustellenAdressenPanel sous la clé `stammdaten:adress_vorschlag_1223` (AUS : absent, rien n'est lu).
//  Un oui par adresse : le bouton « Übernehmen » écrit CETTE adresse par la porte du panneau (`uebernehmen`), jamais une série.
//  Ensuite seulement : la distance de chaque personne déjà planifiée là, gardée dans la matrice de l'app
//  (même file, même rythme, même source nommée que « Matrix füllen », GeoLauf.jsx). Lecture au premier clic, pas à l'ouverture.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../i18n.js"; import { weekEinsaetze } from "../../lib/woche.js"; import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";
import { adressVorschlaege, einsaetzeAus, herkunft, personenDer, wahlAusPunkt } from "./adressVorschlaege.js"; import { entfernungenMessen, folgeSatz, werkzeug, zahl } from "./adressEntfernungen.js"; import "./adressVorschlaege.css";

const anfragenLesen = async () => { const { sGetStand } = await import("../../lib/storage.js"), { wert, gefallen } = await sGetStand("state:fuelreq", null); return gefallen ? null : (wert && Array.isArray(wert.anfragen) ? wert.anfragen : []); };

export default function AdressVorschlaege({ zeilen = [], weeks = [], stammdaten = {}, darf = false, drole = "", uebernehmen, lesen = anfragenLesen, T = null }) {
  const [stand, setStand] = useState("zu"), [anfragen, setAnfragen] = useState(null), [zeile, setZeile] = useState({}), [alle, setAlle] = useState(false), [aus, setAus] = useState({});
  const lebt = useRef(true); useEffect(() => { lebt.current = true; return () => { lebt.current = false; }; }, []);
  const ohne = zeilen.filter((z) => z.status === "fehlt").length;
  const einsaetze = useMemo(() => (stand === "da" ? einsaetzeAus(weeks, weekEinsaetze) : []), [stand, weeks]);
  const liste = useMemo(() => (stand === "da" ? adressVorschlaege({ zeilen, einsaetze, anfragen }) : []), [stand, zeilen, einsaetze, anfragen]);
  if (!darf || (!ohne && !Object.keys(zeile).length)) return null;
  const setz = (name, s) => lebt.current && setZeile((z) => ({ ...z, [name]: s }));
  const suchen = async () => { setStand("liest"); const a = await Promise.resolve().then(lesen).catch(() => null); if (!lebt.current) return; setAnfragen(a); setStand("da"); };
  const ja = async (name, w) => {
    setz(name, { phase: "speichert" });
    try { if ((await uebernehmen(name, w.felder)) === false) return setz(name, { phase: "fehler", text: "Nicht gespeichert. Bitte noch einmal versuchen." }); } catch { return setz(name, { phase: "fehler", text: "Nicht gespeichert. Bitte noch einmal versuchen." }); }
    const P = personenDer(name, { einsaetze, mitarbeiter: stammdaten.mitarbeiter });
    if (!darfSchreiben("plan", drole, schreibRechteAktuell())) return setz(name, { phase: "fertig", nurAdresse: "recht", ohne: 0 });
    if (!P.mit.length) return setz(name, { phase: "fertig", nurAdresse: "niemand", ohne: P.ohne });
    setz(name, { phase: "misst" });
    try { const bilanz = await entfernungenMessen({ adresse: w.text, personen: P.mit, T: T || await werkzeug(), weiter: () => lebt.current, melden: (s) => setz(name, { phase: "misst", stand: s }) }); setz(name, { phase: "fertig", bilanz, ohne: P.ohne }); }
    catch { setz(name, { phase: "fehler", text: "Die Adresse ist gespeichert. Die Entfernungen konnten nicht gespeichert werden: Der Wochenplan misst sie über „Matrix füllen“." }); }
    return undefined;
  };
  const link = async (z) => {
    setAus((a) => ({ ...a, [z.name]: "sucht" }));
    try { const [{ kurzLinkPunkt }, { adresseAusPunkt }] = await Promise.all([import("../../lib/kartenlink.js"), import("../../lib/geo.js")]); let w = null;
      for (const u of z.links) { const { punkt } = await kurzLinkPunkt(u); if (punkt) { w = wahlAusPunkt((await adresseAusPunkt(punkt)).adresse); if (w) break; } }
      if (lebt.current) setAus((a) => ({ ...a, [z.name]: w || "nichts" }));
    } catch { if (lebt.current) setAus((a) => ({ ...a, [z.name]: "nichts" })); }
  };
  const offen = liste.filter((z) => !zeile[z.name]), sicht = alle ? offen : offen.slice(0, 5), getan = Object.entries(zeile);
  const wahl = (name, w) => <div key={w.text} className="av-z" data-anker="adress-vorschlag.wahl"><span><span className="av-t">{w.text}</span><span className="av-d">{herkunft(w)}</span></span><button type="button" className="btn-ghost" onClick={() => ja(name, w)} aria-label={`${name}: ${w.text} ${tt("übernehmen")}`}>{tt("Übernehmen")}</button></div>;
  return (
    <section className="card adr-vor" data-anker="adress-vorschlag" aria-label={tt("Adressen, die schon in der App stehen")}>
      <div className="av-z av-kopf"><span><span className="av-t">{ohne === 1 ? tt("1 Baustelle hat keine Adresse.") : `${ohne} ${tt("Baustellen haben keine Adresse.")}`}</span><span className="av-d">{tt("Ohne Adresse kennt die App keine Entfernung, kein Fahrgeld und keinen Bedarf an Betten.")}</span></span>
        {stand !== "da" && <button type="button" className="btn-ghost" disabled={stand === "liest"} title={stand === "liest" ? tt("Die Suche läuft noch.") : undefined} onClick={suchen} data-anker="adress-vorschlag.suchen">{stand === "liest" ? tt("Wird gesucht …") : tt("Bekannte Adressen suchen")}</button>}</div>
      {stand === "da" && <p className="av-satz" role="status">{offen.length ? `${offen.length === 1 ? tt("Für 1 Baustelle") : `${tt("Für")} ${offen.length} ${tt("Baustellen")}`} ${tt("steht schon woanders in der App eine Adresse. Stimmt sie, übernimm sie.")}` : tt("Für die übrigen Baustellen steht nirgends in der App eine Adresse. Bitte unten eintragen.")}{anfragen === null ? ` ${tt("Die Tankanfragen sind nicht gelesen: Dort können weitere stehen.")}` : ""}</p>}
      {getan.map(([name, s]) => <div key={name} className="av-b" data-anker="adress-vorschlag.getan"><div className="av-z" role="status"><span><span className="av-t">{name}</span><span className="av-d">{folgeSatz(s)}</span></span>{s.phase === "fehler" && <button type="button" className="btn-ghost" onClick={() => setZeile((z) => { const n = { ...z }; delete n[name]; return n; })}>{tt("Verstanden")}</button>}</div></div>)}
      {sicht.map((z) => { const l = aus[z.name]; return <div key={z.name} className="av-b" data-anker="adress-vorschlag.baustelle"><div className="av-name">{z.name} · {zahl(z.einsaetze, "Einsatz", "Einsätze")}</div>
        {[...(l && l.text ? [l] : []), ...z.wahl.slice(0, 3)].map((w) => wahl(z.name, w))}
        {z.links.length > 0 && !(l && l.text) && (l === "nichts" ? <div className="av-d">{tt("Hinter dem Kartenlink im Treffpunkt wurde keine Adresse gefunden.")}</div> : <button type="button" className="linkbtn" disabled={l === "sucht"} title={l === "sucht" ? tt("Der Kartenlink wird noch gelesen.") : undefined} onClick={() => link(z)}>{l === "sucht" ? tt("Der Kartenlink wird gelesen …") : tt("Adresse aus dem Kartenlink im Treffpunkt lesen")}</button>)}
      </div>; })}
      {offen.length > sicht.length && <button type="button" className="linkbtn" onClick={() => setAlle(true)}>{`${tt("Weitere zeigen")} (${offen.length - sicht.length})`}</button>}
    </section>
  );
}
