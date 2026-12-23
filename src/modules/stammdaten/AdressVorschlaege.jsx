// ============================================================
//  BAUSTELLEN OHNE ADRESSE · 23.12.2026 — « DIESE ADRESSE STEHT SCHON WOANDERS. STIMMT SIE? »
//  Monté par BaustellenAdressenPanel sous la clé `stammdaten:adress_vorschlag_1223` (AUS : absent, rien n'est lu).
//  Un oui par adresse : le bouton « Übernehmen » écrit CETTE adresse par la porte du panneau (`uebernehmen`), jamais une série.
//  Ensuite seulement : la distance de chaque personne déjà planifiée là, gardée dans la matrice de l'app
//  (même file, même rythme, même source nommée que « Matrix füllen », GeoLauf.jsx). Lecture au premier clic, pas à l'ouverture.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../i18n.js"; import { weekEinsaetze } from "../../lib/woche.js"; import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js";
import { adressVorschlaege, einsaetzeAus, herkunft, personenDer, wahlAusPunkt } from "./adressVorschlaege.js"; import { entfernungenMessen, folgeSatz, werkzeug, zahl } from "./adressEntfernungen.js";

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
  const wahl = (name, w) => <div key={w.text} className="reihe" data-anker="adress-vorschlag.wahl"><span className="grow"><b>{w.text}</b><span className="fns" style={{ display: "block" }}>{herkunft(w)}</span></span><button type="button" className="btn-ghost sm" onClick={() => ja(name, w)} aria-label={`${name}: ${w.text} ${tt("übernehmen")}`}>{tt("Übernehmen")}</button></div>;
  return (
    <section className="card stk" data-anker="adress-vorschlag" aria-label={tt("Adressen, die schon in der App stehen")}>
      <div className="reihe"><span className="grow"><b>{ohne === 1 ? tt("1 Baustelle hat keine Adresse.") : `${ohne} ${tt("Baustellen haben keine Adresse.")}`}</b><span className="fns" style={{ display: "block" }}>{tt("Ohne Adresse kennt die App keine Entfernung, kein Fahrgeld und keinen Bedarf an Betten.")}</span></span>
        {stand !== "da" && <button type="button" className="btn-ghost" disabled={stand === "liest"} onClick={suchen} data-anker="adress-vorschlag.suchen">{stand === "liest" ? tt("Wird gesucht …") : tt("Bekannte Adressen suchen")}</button>}</div>
      {stand === "da" && <div className="hint" role="status">{offen.length ? `${zahl(offen.length, "Baustelle", "Baustellen")}: ${tt("Eine Adresse steht schon woanders in der App. Bitte einzeln ansehen und übernehmen.")}` : tt("Für die übrigen Baustellen steht nirgends in der App eine Adresse. Bitte unten eintragen.")}{anfragen === null ? ` ${tt("Die Tankanfragen sind nicht gelesen: Dort können weitere stehen.")}` : ""}</div>}
      {getan.map(([name, s]) => <div key={name} className="reihe" role="status" data-anker="adress-vorschlag.getan"><b>{name}</b><span className="grow">{folgeSatz(s)}</span>{s.phase === "fehler" && <button type="button" className="btn-ghost sm" onClick={() => setZeile((z) => { const n = { ...z }; delete n[name]; return n; })}>{tt("Verstanden")}</button>}</div>)}
      {sicht.map((z) => { const l = aus[z.name]; return <div key={z.name} className="stk" data-anker="adress-vorschlag.baustelle"><div><b>{z.name}</b> <span className="fns">{zahl(z.einsaetze, "Einsatz", "Einsätze")}</span></div>
        {[...(l && l.text ? [l] : []), ...z.wahl.slice(0, 3)].map((w) => wahl(z.name, w))}
        {z.links.length > 0 && !(l && l.text) && (l === "nichts" ? <div className="fns">{tt("Hinter dem Kartenlink im Treffpunkt wurde keine Adresse gefunden.")}</div> : <button type="button" className="linkbtn" disabled={l === "sucht"} onClick={() => link(z)}>{l === "sucht" ? tt("Der Kartenlink wird gelesen …") : tt("Adresse aus dem Kartenlink im Treffpunkt lesen")}</button>)}
      </div>; })}
      {offen.length > sicht.length && <button type="button" className="linkbtn" onClick={() => setAlle(true)}>{`${tt("Weitere zeigen")} (${offen.length - sicht.length})`}</button>}
    </section>
  );
}
