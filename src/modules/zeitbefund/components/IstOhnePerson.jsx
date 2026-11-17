// ============================================================
//  D6 (14.11.2026, M2.a2-droits) — « Stunden ohne Person ».
//  Monté dans la Zeiterfassung, à côté de « Monat abschließen ».
//  Rien n'est rendu sans `read_from["zeit:ist_person_zuordnen"] = "an"` ET le
//  droit `sonder.ist_person_zuordnen` : AUS, le DOM est celui d'aujourd'hui.
//  Le clic ouvre une fenêtre : la liste des cases sans personne (istOhnePerson.js),
//  une personne à choisir par ligne (le Vorschlag, s'il est unique, est déjà
//  choisi), puis « Zuordnen ». L'écriture passe par la RPC ist_person_zuordnen.
// ============================================================
import { useState } from "react"; import { frage } from "../../../lib/frage.js";
import { tt } from "../../../i18n.js";
import { sGet } from "../../../lib/storage.js";
import { clean } from "../../../lib/format.js"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : aucune liste déroulante native
import { istSchluesselTeile } from "../istMaId.js";
import { IST_KEY, ohnePersonListe, personenZuordnen, zuordnenSichtbar } from "../istOhnePerson.js";

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const GRUND = { mehrdeutig: "mehrere Fiches mit diesem Namen", keine_fiche: "keine Fiche mit diesem Namen", kein_name: "kein Name in der Zelle" };

async function ohnePersonLaden() {   // non exportée : react-refresh (un fichier de composant n'exporte que des composants)
  const ist = (await sGet(IST_KEY, {})) || {};
  const stammdaten = (await sGet("app:stammdaten", {})) || {};
  const tags = [...new Set(Object.keys(ist).map((k) => istSchluesselTeile(k)).filter(Boolean).map((o) => o.weekTag))];
  const wochen = {};
  for (const t of tags) wochen[t] = await sGet("plan:week:" + t, null);
  return { ...ohnePersonListe({ ist, wochen, stammdaten }), stammdaten };
}

export default function IstOhnePerson({ drole = null, karte = null, toast = null, rpc = undefined, laden = ohnePersonLaden }) {
  const [offen, setOffen] = useState(false);
  const [stand, setStand] = useState(null);
  const [wahl, setWahl] = useState({});
  const [laeuft, setLaeuft] = useState(false);
  const [meldung, setMeldung] = useState("");
  if (!zuordnenSichtbar(drole, karte)) return null;

  const neuLaden = async () => {
    setMeldung(""); setStand(null);
    try {
      const s = await laden();
      setStand(s);
      setWahl(Object.fromEntries(s.faelle.filter((f) => f.vorschlag).map((f) => [f.key, f.vorschlag])));
    } catch { setMeldung(tt("Die Stunden konnten nicht gelesen werden.")); }
  };
  const oeffnen = () => { setOffen(true); neuLaden(); };
  const fiches = (stand && stand.stammdaten && Array.isArray(stand.stammdaten.mitarbeiter) ? stand.stammdaten.mitarbeiter : [])
    .filter((m) => m && clean(m.id) && m.aktiv !== false)
    .sort((a, b) => clean(a.name).localeCompare(clean(b.name)));
  const gewaehlt = Object.entries(wahl).filter(([, m]) => clean(m));
  const zuordnen = async () => {
    if (laeuft || !gewaehlt.length) return;
    const n = gewaehlt.length;
    if (!(await frage({ titel: tt("Stunden zuordnen?"), okLabel: tt("Zuordnen"),   // n124 : la boîte de la maison, plus la fenêtre système (décision du 10.08)
        text: tt("{n} Stunde(n) werden der gewählten Person zugeordnet. Fortfahren?").replace("{n}", String(n)) }))) return;
    setLaeuft(true); setMeldung("");
    const r = await personenZuordnen(gewaehlt.map(([key, maId]) => ({ key, maId })), rpc ? { rpc } : undefined);
    setLaeuft(false);
    if (r.ok) {
      const t = tt("{n} Stunde(n) zugeordnet.").replace("{n}", String(r.zugeordnet));
      setMeldung(t); if (toast) toast(t, "ok");
      await neuLaden();
      setMeldung(t);
    } else { setMeldung(tt(r.fehler)); if (toast) toast(tt(r.fehler), "fehler"); }
  };

  return (
    <>
      <button type="button" className="btn-ghost" data-anker="ze-ohne-person" onClick={oeffnen}>{tt("Stunden ohne Person")}</button>
      {offen ? (
        <div role="dialog" aria-modal="true" aria-label={tt("Stunden ohne Person")} data-anker="ze-ohne-person-dialog"
          style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,.35)", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: 16, overflowY: "auto" }}>
          <div className="card" style={{ width: "100%", maxWidth: 760, background: "var(--bg, #fff)", color: "var(--fg, inherit)", borderRadius: 12, padding: 16, display: "grid", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <strong>{tt("Stunden ohne Person")}</strong>
              <button type="button" className="btn-ghost" data-anker="ze-ohne-person-zu" onClick={() => setOffen(false)}>{tt("Schließen")}</button>
            </div>
            <p className="muted" style={{ margin: 0 }}>{tt("Stunden, die keiner Person zugeordnet sind (weder im Eintrag noch in der Plan-Zelle). Eine schon zugeordnete Stunde wird hier nie umgehängt; ein abgeschlossener Monat wird abgelehnt.")}</p>
            {stand == null && !meldung ? <p className="muted" role="status">{tt("Wird geladen …")}</p> : null}
            {stand && !stand.faelle.length ? <p data-anker="ze-ohne-person-leer">{tt("Keine Stunden ohne Person.")}</p> : null}
            {stand && stand.ohneWoche ? <p className="muted">{tt("{n} Eintrag/Einträge: Woche nicht lesbar — nicht geprüft.").replace("{n}", String(stand.ohneWoche))}</p> : null}
            {stand && stand.faelle.length ? (
              <div style={{ display: "grid", gap: 8 }}>
                {stand.faelle.map((f) => (
                  <div key={f.key} data-anker="ze-ohne-person-zeile" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", borderTop: "1px solid var(--line, #ddd)", paddingTop: 8 }}>
                    <span style={{ minWidth: 150 }}>{f.weekTag} · {tt(TAGE[f.tag] || "")}</span>
                    <span style={{ minWidth: 100 }}>{f.von || "–"}–{f.bis || "–"}</span>
                    <span style={{ minWidth: 140 }}>{f.name || tt("(ohne Name)")}</span>
                    <label style={{ display: "flex", gap: 6, alignItems: "center", flex: "1 1 200px" }}>
                      <span className="muted">{tt("Person")}</span>
                      <JosanWahl value={wahl[f.key] || ""} onChange={(e) => setWahl((w) => ({ ...w, [f.key]: e.target.value }))}
                        aria-label={tt("Person für") + " " + f.weekTag}>
                        <option value="">{tt("— wählen —")}</option>
                        {fiches.map((m) => <option key={clean(m.id)} value={clean(m.id)}>{clean(m.name)}</option>)}
                      </JosanWahl>
                    </label>
                    {!f.vorschlag && GRUND[f.vorschlagGrund] ? <span className="muted">{tt(GRUND[f.vorschlagGrund])}</span> : null}
                  </div>
                ))}
              </div>
            ) : null}
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <button type="button" className="btn-prim" data-anker="ze-ohne-person-zuordnen" disabled={laeuft || !gewaehlt.length}
                title={laeuft ? tt("Wird gespeichert …") : !gewaehlt.length ? tt("Keine Zeile gewählt — erst eine Person wählen.") : ""} onClick={zuordnen}>
                {tt("Zuordnen")}{gewaehlt.length ? ` (${gewaehlt.length})` : ""}
              </button>
              {meldung ? <span role="status">{meldung}</span> : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
