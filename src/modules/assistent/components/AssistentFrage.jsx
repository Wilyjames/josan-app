// ============================================================
//  S8 · 01.10.2026 — LE CHAMP DE QUESTION DU JOSAN-ASSISTENT.
//  (Concept concret v1 §3 ; concept « entreprise vivante » v1 §11 ;
//   Wortlaut 268 et Wortlaut 274 ; décision 56 : sans modèle, sans voix.)
//
//  CE QU'IL FAIT : il prend la question, la passe au Faktenraum
//  (`lib/assistent/faktenraum.js`), rend la réponse en phrases
//  (`lib/assistent/formulierung.js`) avec la SOURCE de chacune, et offre les
//  gestes. Un geste ne part qu'au clic, et par la porte que l'hôte lui donne
//  (`lib/assistent/geste.js`) : ce composant n'écrit rien lui-même.
//
//  CE QU'IL NE FAIT PAS : il ne calcule rien au rendu. Les sources (`welt`)
//  peuvent arriver sous forme de FONCTION ; elle n'est appelée qu'au moment
//  où la question part — la Mappe et le plan ne sont pas recalculés à chaque
//  frappe.
//
//  CLASSES EXISTANTES SEULEMENT (`card`, `lbl`, `inp`, `btn`, `ghost`,
//  `muted`, `chip`) : le thème sombre suit sans une règle neuve.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { frageStellen, frageSchluessel, FRAGEN } from "../../../lib/assistent/faktenraum.js";
import { formulieren } from "../../../lib/assistent/formulierung.js";
import { gesteAusfuehren } from "../../../lib/assistent/geste.js";

export default function AssistentFrage({
  kontext = null, welt = null, sprache = "de", tueren = null,
  // Les questions que CET hôte propose en exemple : la Disposition n'a pas
  // à lire celle de la Mappe, et l'inverse.
  beispiele = null, startText = "",
}) {
  const [text, setText] = useState(startText);
  const [antwort, setAntwort] = useState(null);
  const [ergebnis, setErgebnis] = useState(null);
  const [laeuft, setLaeuft] = useState(false);

  const fragen = () => {
    const w = typeof welt === "function" ? welt() : welt;
    const e = frageStellen(text, kontext, w);
    setErgebnis(null);
    setAntwort({ e, f: formulieren(e, sprache) });
  };

  const ausfuehren = async (g) => {
    if (laeuft) return;
    setLaeuft(true);
    try {
      const r = await gesteAusfuehren(g, {
        akteur: kontext && kontext.person ? { name: kontext.person.name, rolle: kontext.drole || null } : null,
        tueren, frage: antwort ? frageSchluessel(antwort.e) : null,
      });
      setErgebnis(r);
    } finally { setLaeuft(false); }
  };

  const liste = Array.isArray(beispiele) && beispiele.length
    ? beispiele : Object.values(FRAGEN).map((q) => q.id);
  const platzhalter = FRAGEN[liste[0]] ? tt(FRAGEN[liste[0]].beispiel) : "";
  const f = antwort ? antwort.f : null;

  return (
    <section className="card" data-anker="assistent.feld">
      <label className="lbl" htmlFor="assistent-eingabe">{tt("Frage an Josan")}</label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <input id="assistent-eingabe" className="inp" data-anker="assistent.eingabe"
          style={{ flex: "1 1 220px", minWidth: 0 }}
          value={text} placeholder={platzhalter}
          onChange={(ev) => setText(ev.target.value)}
          onKeyDown={(ev) => { if (ev.key === "Enter") fragen(); }} />
        <button type="button" className="btn" data-anker="assistent.fragen"
          disabled={!String(text).trim()} onClick={fragen}>{tt("Fragen")}</button>
      </div>
      <p className="muted" style={{ margin: "6px 0 0" }}>
        {tt("Die Antwort entsteht aus den Daten der App, ohne externes Sprachmodell.")}
      </p>

      {f ? (
        <div data-anker={f.art === "refus" ? "assistent.refus" : f.art === "praezisierung" ? "assistent.praezisierung" : "assistent.antwort"}
          style={{ marginTop: 10 }}>
          {f.saetze.map((s, i) => (
            <p key={i} data-anker={s.grenze ? "assistent.grenze" : "assistent.satz"}
              className={s.grenze ? "muted" : ""} style={{ margin: "4px 0" }}>
              {s.text}{" "}
              <span className="chip" data-anker="assistent.quelle" title={tt("Quelle")}>{s.quelleText}</span>
            </p>
          ))}
          {f.gesten && f.gesten.length ? (
            <div data-anker="assistent.gesten" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
              {f.gesten.map((g, i) => (
                <button key={`${g.id}-${i}`} type="button" className="btn ghost"
                  data-anker={"assistent.geste-" + g.id}
                  disabled={laeuft || !!g.refus}
                  title={g.refus ? tt(g.refus.text) : (g.titelDossier || "")}
                  onClick={() => ausfuehren(g)}>
                  {g.text}{g.titelDossier ? ` · ${g.titelDossier}` : ""}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {ergebnis ? (
        <p data-anker="assistent.ergebnis" className={ergebnis.ok ? "muted" : ""} style={{ marginTop: 8 }}>
          {ergebnis.ok
            ? (ergebnis.art === "meldung"
              ? (ergebnis.spur === false
                ? tt("Die Anfrage ist gesendet; die Spur im Verlauf konnte nicht geschrieben werden.")
                : tt("Die Anfrage ist gesendet und im Verlauf vermerkt."))
              : null)
            : tt(ergebnis.refus ? ergebnis.refus.text : "")}
        </p>
      ) : null}
    </section>
  );
}
