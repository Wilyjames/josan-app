// ============================================================
//  TAGESBERICHT · E3 · Onglet « Ziele » de Tagesberichte Team (25.11.2026) — SOUS la clé tagesbericht:ziele
//  (AUS : l'onglet n'existe pas). Concept v7 §4 « E », axe T4 §2.3. La leitung (sonder.vollzugriff) :
//    · le trimestre (‹ Q4 2026 ›) — les Funktionsziele valent un trimestre civil ;
//    · Zielkarten : une par Funktionsziel, triées par fonction ; jauge de l'objectif (stock de travail) ;
//      « Zielbezüge im Zeitraum » PAR FONCTION (serveur ; moins de 2 auteurs : « kleine Gruppe ») ; gestes :
//      Messpunkt, Meilensteine, Ja/Nein, Abschluss (Ergebnis + Warum si ≠ erreicht), archivieren ;
//    · Hindernis-Tafel : fonction × Art, jours distincts, marque « wiederkehrend » ; un clic montre les extraits
//      (date, tâche, texte) SANS nom d'auteur ;
//    · les Entwicklungsziele : titre, personne, Stand (tenu par la personne) — aucun compte, aucun taux ;
//    · deux formulaires : Funktionsziel anlegen, Entwicklungsziel festhalten (vereinbart mit der Person).
//  Aucun tri, rang, couleur ni comparaison entre personnes ; aucun export par personne.
// ============================================================
import DatumFeld from "../../../components/DatumFeld.jsx";   // la date de la maison (agenten-datumfeld ③), jamais un input nu
import { useId, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DiktatFuer } from "./DiktatKnopf.jsx";   // F4b : le micro en ligne (clé tagesbericht:diktat_online ; éteinte : rien)
import { heuteIso } from "../../../lib/dates.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import {
  ERGEBNIS_WERTE, HINDERNIS_ARTEN, hindernisLabel, KLEIN_TEXT, MESSARTEN, quartalPlus, quartalVon, RICHTUNGEN, standLabel, ZWECK_SATZ,
} from "../ziele.js";
import { useStamm, useZiele, useZieleJauge, useZieleSchreiben } from "../hooks.js";
import { tagesberichtDesignAn } from "../schalter.js";
import { istFehler } from "../repository.js";
import ZielKarte, { datumKurz, MesspunktForm } from "./ZielKarte.jsx";

const neueId = () => {
  try { if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") return globalThis.crypto.randomUUID(); } catch { /* ci-dessous */ }
  const h = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, "0");
  return `${h()}${h()}-${h()}-4${h().slice(1)}-8${h().slice(1)}-${h()}${h()}${h()}`;
};
const meldungAus = (r) => (istFehler(r) ? { text: r.fehler, fehler: true } : { text: tt("Gespeichert"), fehler: false });
function Meldung({ m }) {
  return m ? <span className={m.fehler ? "tb-fehler" : "tb-gespeichert"} role={m.fehler ? "alert" : "status"}>{m.text}</span> : null;
}

function Gesten({ ziel, heute, schreiben, messpunkt }) {
  const basis = "tb-zg-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const [ergebnis, setErgebnis] = useState("erreicht");
  const [warum, setWarum] = useState("");
  const [abschluss, setAbschluss] = useState(false);
  const [m, setM] = useState(null);
  const los = async (ops) => setM(meldungAus(await schreiben(ops)));
  if (ziel.status !== "aktiv") return null;
  return (
    <div className="tb-ziel-gesten">
      {ziel.messart === "messpunkt" ? <MesspunktForm heute={heute} onSenden={(a) => messpunkt({ ziel_id: ziel.id, ...a })} /> : null}
      {ziel.messart === "meilensteine" && ziel.schritte.length ? (
        <ul className="tb-ziel-schritte">
          {ziel.schritte.map((s) => (
            <li key={s.id}>
              <label className="tb-ziel-check">
                <input type="checkbox" checked={!!s.erledigt_am} onChange={(e) => los([{ art: "schritt", id: s.id, ziel_id: ziel.id, erledigt: e.target.checked }])} />
                {" "}{s.titel}{s.erledigt_am ? " · " + datumKurz(s.erledigt_am) : ""}
              </label>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="tb-werkzeug">
        {ziel.messart === "janein" ? (
          <button type="button" className="tb-knopf" onClick={() => los([{ art: "janein", ziel_id: ziel.id, erfuellt: !ziel.erfuellt_am, version: ziel.version }])}>
            {ziel.erfuellt_am ? tt("Als offen markieren") : tt("Als erfüllt markieren")}
          </button>
        ) : null}
        <button type="button" className="tb-knopf" aria-expanded={abschluss} onClick={() => setAbschluss((x) => !x)}>{tt("Abschließen")}</button>
        <button type="button" className="tb-knopf" onClick={() => los([{ art: "ziel", id: ziel.id, archiviert: true, version: ziel.version }])}>{tt("Archivieren")}</button>
      </div>
      {abschluss ? (
        <div className="tb-ziel-form">
          <div className="tb-feld">
            <label className="tb-feld-label" htmlFor={basis + "-e"}>{tt("Ergebnis")}</label>
            <JosanWahl id={basis + "-e"} value={ergebnis} onChange={(e) => setErgebnis(e.target.value)}>
              {ERGEBNIS_WERTE.map((x) => <option key={x.key} value={x.key}>{tt(x.label)}</option>)}
            </JosanWahl>
          </div>
          <div className="tb-feld">
            <label className="tb-feld-label" htmlFor={basis + "-w"}>{tt("Warum — woran lag es? (bei „teilweise“ oder „nicht erreicht“)")}</label>
            <textarea id={basis + "-w"} className="tb-ziel-eingabe" rows={3} maxLength={2000} value={warum} onChange={(e) => setWarum(e.target.value)} />
            <DiktatFuer feldId={basis + "-w"} feldLabel={tt("Warum")} />
          </div>
          <button type="button" className="tb-knopf tb-knopf-prim"
            onClick={() => los([{ art: "abschluss", ziel_id: ziel.id, ergebnis, warum, version: ziel.version }])}>{tt("Ergebnis festhalten")}</button>
        </div>
      ) : null}
      <Meldung m={m} />
    </div>
  );
}

function FunktionszielForm({ funktionen, q, schreiben }) {
  const basis = "tb-zf-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const [f, setF] = useState({ funktion_id: "", titel: "", beschreibung: "", messart: "messpunkt", richtung: "hoechstens", startwert: "", zielwert: "", einheit: "", schritte: "" });
  const [m, setM] = useState(null);
  const setz = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const anlegen = async () => {
    const id = neueId();
    const op = { art: "ziel", id, typ: "funktion", funktion_id: f.funktion_id, titel: f.titel, beschreibung: f.beschreibung, von: q.von, bis: q.bis, messart: f.messart };
    if (f.messart === "messpunkt") Object.assign(op, { richtung: f.richtung, startwert: f.startwert === "" ? null : Number(f.startwert), zielwert: f.zielwert === "" ? null : Number(f.zielwert), einheit: f.einheit });
    const schritte = f.messart === "meilensteine" ? f.schritte.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 12) : [];
    const r = await schreiben([op, ...schritte.map((titel, i) => ({ art: "schritt", id: neueId(), ziel_id: id, titel, position: i + 1 }))]);
    setM(meldungAus(r));
    if (!istFehler(r)) setF((x) => ({ ...x, titel: "", beschreibung: "", startwert: "", zielwert: "", einheit: "", schritte: "" }));
  };
  return (
    <details className="tb-ziel-form" data-anker="tagesbericht.ziele.neu">
      <summary className="tb-knopf">{tt("Funktionsziel anlegen")} · {q.label}</summary>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-f"}>{tt("Funktion")}</label>
        <JosanWahl id={basis + "-f"} value={f.funktion_id} onChange={setz("funktion_id")}>
          <option value="">{tt("— Funktion wählen —")}</option>
          {funktionen.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </JosanWahl>
      </div>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-t"}>{tt("Titel")}</label>
        <input id={basis + "-t"} className="tb-ziel-eingabe" type="text" maxLength={120} value={f.titel} onChange={setz("titel")} />
      </div>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-b"}>{tt("Beschreibung")}</label>
        <textarea id={basis + "-b"} className="tb-ziel-eingabe" rows={2} maxLength={2000} value={f.beschreibung} onChange={setz("beschreibung")} />
        <DiktatFuer feldId={basis + "-b"} feldLabel={tt("Beschreibung")} />
      </div>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-m"}>{tt("Messart")}</label>
        <JosanWahl id={basis + "-m"} value={f.messart} onChange={setz("messart")}>
          {MESSARTEN.map((x) => <option key={x.key} value={x.key}>{tt(x.label)}</option>)}
        </JosanWahl>
      </div>
      {f.messart === "messpunkt" ? (
        <>
          <div className="tb-feld">
            <label className="tb-feld-label" htmlFor={basis + "-r"}>{tt("Richtung")}</label>
            <JosanWahl id={basis + "-r"} value={f.richtung} onChange={setz("richtung")}>
              {RICHTUNGEN.map((x) => <option key={x.key} value={x.key}>{tt(x.label)}</option>)}
            </JosanWahl>
          </div>
          <div className="tb-feld">
            <label className="tb-feld-label" htmlFor={basis + "-s"}>{tt("Startwert")}</label>
            <input id={basis + "-s"} className="tb-ziel-eingabe" type="number" min="0" step="1" value={f.startwert} onChange={setz("startwert")} />
          </div>
          <div className="tb-feld">
            <label className="tb-feld-label" htmlFor={basis + "-z"}>{tt("Zielwert")}</label>
            <input id={basis + "-z"} className="tb-ziel-eingabe" type="number" min="0" step="1" value={f.zielwert} onChange={setz("zielwert")} />
          </div>
          <div className="tb-feld">
            <label className="tb-feld-label" htmlFor={basis + "-ei"}>{tt("Einheit (Stand der Arbeit, z. B. „offene Rückfragen“)")}</label>
            <input id={basis + "-ei"} className="tb-ziel-eingabe" type="text" maxLength={40} value={f.einheit} onChange={setz("einheit")} />
          </div>
        </>
      ) : null}
      {f.messart === "meilensteine" ? (
        <div className="tb-feld">
          <label className="tb-feld-label" htmlFor={basis + "-ms"}>{tt("Meilensteine (einer je Zeile, höchstens 12)")}</label>
          <textarea id={basis + "-ms"} className="tb-ziel-eingabe" rows={3} value={f.schritte} onChange={setz("schritte")} />
          <DiktatFuer feldId={basis + "-ms"} feldLabel={tt("Meilensteine")} />
        </div>
      ) : null}
      <button type="button" className="tb-knopf tb-knopf-prim" onClick={anlegen}>{tt("Ziel anlegen")}</button>
      <Meldung m={m} />
    </details>
  );
}

function EntwicklungszielForm({ personen, heute, schreiben }) {
  const basis = "tb-ze-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const [f, setF] = useState({ profil_id: "", titel: "", beschreibung: "", messart: "meilensteine", bis: quartalVon(quartalPlus(heute, 2)).bis, schritte: "" });
  const [m, setM] = useState(null);
  const setz = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const anlegen = async () => {
    const id = neueId();
    const schritte = f.messart === "meilensteine" ? f.schritte.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 12) : [];
    const r = await schreiben([{ art: "ziel", id, typ: "person", profil_id: f.profil_id, titel: f.titel, beschreibung: f.beschreibung, von: heute, bis: f.bis, messart: f.messart },
      ...schritte.map((titel, i) => ({ art: "schritt", id: neueId(), ziel_id: id, titel, position: i + 1 }))]);
    setM(meldungAus(r));
    if (!istFehler(r)) setF((x) => ({ ...x, titel: "", beschreibung: "", schritte: "" }));
  };
  return (
    <details className="tb-ziel-form" data-anker="tagesbericht.ziele.entwicklung">
      <summary className="tb-knopf">{tt("Entwicklungsziel festhalten (mit der Person vereinbart)")}</summary>
      <p className="tb-hinweis">{tt("Ohne Ergebnis, ohne Bewertung: den Stand führt die Person selbst.")}</p>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-p"}>{tt("Person")}</label>
        <JosanWahl id={basis + "-p"} value={f.profil_id} onChange={setz("profil_id")}>
          <option value="">{tt("— Person wählen —")}</option>
          {personen.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </JosanWahl>
      </div>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-t"}>{tt("Titel")}</label>
        <input id={basis + "-t"} className="tb-ziel-eingabe" type="text" maxLength={120} value={f.titel} onChange={setz("titel")} />
      </div>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-b"}>{tt("Beschreibung")}</label>
        <textarea id={basis + "-b"} className="tb-ziel-eingabe" rows={2} maxLength={2000} value={f.beschreibung} onChange={setz("beschreibung")} />
        <DiktatFuer feldId={basis + "-b"} feldLabel={tt("Beschreibung")} />
      </div>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-m"}>{tt("Messart")}</label>
        <JosanWahl id={basis + "-m"} value={f.messart} onChange={setz("messart")}>
          {MESSARTEN.filter((x) => x.key !== "messpunkt").map((x) => <option key={x.key} value={x.key}>{tt(x.label)}</option>)}
        </JosanWahl>
      </div>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-bis"}>{tt("Bis")}</label>
        <DatumFeld id={basis + "-bis"} className="tb-ziel-eingabe" min={heute} value={f.bis} onChange={setz("bis")} />
      </div>
      {f.messart === "meilensteine" ? (
        <div className="tb-feld">
          <label className="tb-feld-label" htmlFor={basis + "-ms"}>{tt("Meilensteine (einer je Zeile, höchstens 12)")}</label>
          <textarea id={basis + "-ms"} className="tb-ziel-eingabe" rows={3} value={f.schritte} onChange={setz("schritte")} />
          <DiktatFuer feldId={basis + "-ms"} feldLabel={tt("Meilensteine")} />
        </div>
      ) : null}
      <button type="button" className="tb-knopf tb-knopf-prim" onClick={anlegen}>{tt("Festhalten")}</button>
      <Meldung m={m} />
    </details>
  );
}

function HindernisTafel({ jauge, funktionen, q, auszuege }) {
  const [wahl, setWahl] = useState(null);   // { funktion, art, laedt, daten, fehler }
  const zellen = (jauge && Array.isArray(jauge.tafel)) ? jauge.tafel : [];
  const zeilen = funktionen.filter((f) => zellen.some((c) => c.funktion_id === f.id));
  const oeffnen = async (funktion, art) => {
    setWahl({ funktion, art, laedt: true });
    const r = await auszuege({ funktion, art, von: q.von, bis: q.bis });
    setWahl(istFehler(r) ? { funktion, art, fehler: r.fehler } : { funktion, art, daten: r });
  };
  const team = (jauge && jauge.team && jauge.team.hindernis_tage) || {};
  return (
    <section className="tb-ziel-tafel-bereich" aria-label={tt("Hindernis-Tafel")}>
      <h3 className="tb-kopf-titel">{tt("Hindernis-Tafel")}</h3>
      <p className="tb-hinweis">{tt("Tage mit diesem Hindernis je Funktion — um es zu beheben, nicht um zu fragen, wer es gemeldet hat.")}</p>
      {!zeilen.length ? <p className="tb-hinweis">{tt("Keine Hindernisse in diesem Quartal.")}</p> : (
        <div className="tb-ziel-tafel" role="region" aria-label={tt("Hindernis-Tafel")} tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">{tt("Funktion")}</th>
                {HINDERNIS_ARTEN.map((a) => <th key={a.key} scope="col">{tt(a.label)}</th>)}
              </tr>
            </thead>
            <tbody>
              {zeilen.map((f) => {
                const klein = zellen.some((c) => c.funktion_id === f.id && c.klein);
                return (
                  <tr key={f.id} data-funktion={f.id}>
                    <th scope="row">{f.name}</th>
                    {klein ? <td colSpan={HINDERNIS_ARTEN.length} className="tb-hinweis">{tt(KLEIN_TEXT)}</td>
                      : HINDERNIS_ARTEN.map((a) => {
                        const c = zellen.find((x) => x.funktion_id === f.id && x.art === a.key);
                        if (!c) return <td key={a.key} className="tb-ziel-zelle">—</td>;
                        return (
                          <td key={a.key} className="tb-ziel-zelle">
                            <button type="button" className="tb-knopf" data-zelle={f.id + ":" + a.key}
                              aria-label={`${f.name} · ${tt(a.label)}: ${c.n_tage} ${tt("Tage")}${c.wiederkehrend ? " · " + tt("wiederkehrend") : ""}`}
                              onClick={() => oeffnen(f.id, a.key)}>
                              {c.n_tage}
                            </button>
                            {c.wiederkehrend ? <span className="tb-ziel-wiederkehrend">{tt("wiederkehrend")}</span> : null}
                          </td>
                        );
                      })}
                  </tr>
                );
              })}
              <tr className="tb-matrix-summe">
                <th scope="row">{tt("Team gesamt")}</th>
                {HINDERNIS_ARTEN.map((a) => <td key={a.key} className="tb-ziel-zelle">{team[a.key] ? String(team[a.key]) : "—"}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      )}
      {wahl ? (
        <div className="tb-ziel-auszuege" role="region" aria-live="polite" aria-label={tt("Auszüge")}>
          <p className="tb-feld-label">{(funktionen.find((f) => f.id === wahl.funktion) || {}).name} · {tt(hindernisLabel(wahl.art))}</p>
          {wahl.laedt ? <p className="tb-hinweis">{tt("Wird geladen …")}</p> : null}
          {wahl.fehler ? <p className="tb-fehler" role="alert">{wahl.fehler}</p> : null}
          {wahl.daten && wahl.daten.klein ? <p className="tb-hinweis">{tt(KLEIN_TEXT)}</p> : null}
          {wahl.daten && !wahl.daten.klein ? (
            <ul className="tb-ziel-auszug-liste">
              {wahl.daten.auszuege.map((x, i) => (
                <li key={x.datum + x.thema_id + i}><strong>{datumKurz(x.datum)}</strong> · {x.thema} — {x.text}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/**
 * @param {{ heute:string, namen?:Record<string,string> }} props — namen : profil_id → nom (liste des comptes, lecture seule).
 */
export default function ZieleTeam({ heute: heuteProp, namen = {} }) {
  const heute = heuteProp || heuteIso();   // audit-schirm-rendu : sans prop, le jour de Berlin (jamais une chute)
  const [anker, setAnker] = useState(heute);
  const q = quartalVon(anker) || quartalVon(heute);
  const { ziele: daten, laedt, fehler } = useZiele(q.von, q.bis);
  const { jauge } = useZieleJauge(q.von, q.bis);
  const { stamm } = useStamm();
  const { schreiben, messpunkt, auszuege } = useZieleSchreiben();
  const funktionen = useMemo(() => ((stamm && stamm.funktionen) || []).filter((f) => !f.archiviert)
    .sort((a, b) => (a.position || 0) - (b.position || 0) || String(a.id).localeCompare(String(b.id))), [stamm]);
  const personen = useMemo(() => {
    const ids = [...new Set(((stamm && stamm.zuordnungen) || []).filter((z) => !z.archiviert && (!z.gueltig_bis || z.gueltig_bis >= heute)).map((z) => z.profil_id))];
    return ids.map((id) => ({ id, name: namen[id] || ((stamm.zuordnungen.find((z) => z.profil_id === id) || {}).email) || id }))
      .sort((a, b) => String(a.name).localeCompare(String(b.name), "de"));
  }, [stamm, namen, heute]);
  const pos = (fid) => { const i = funktionen.findIndex((f) => f.id === fid); return i === -1 ? 999 : i; };
  const liste = (daten && Array.isArray(daten.ziele)) ? daten.ziele : [];
  const funktionsziele = liste.filter((z) => z.art === "funktion").sort((a, b) => pos(a.funktion_id) - pos(b.funktion_id) || String(a.titel).localeCompare(String(b.titel), "de"));
  const entwicklung = liste.filter((z) => z.art === "person");
  const jaugeVon = (id) => ((jauge && jauge.ziele) || []).find((x) => x.ziel_id === id) || null;
  const fName = (id) => (funktionen.find((f) => f.id === id) || {}).name || id;

  let design;
  try { design = tagesberichtDesignAn() === true; } catch { design = false; }
  // M8 design3c (clé tagesbericht:design ; AUS : l'écran d'hier, au même octet) : grandes cartes calmes, jauges fines,
  //  beaucoup d'air. Les Funktionsziele en grille (3 au plus), puis la Hindernis-Tafel en carte à côté d'une carte d'appel
  //  « Neues Ziel » (le formulaire d'hier, replié), puis les Entwicklungsziele en carte. MÊMES lectures, MÊMES gestes.
  if (design) {
    return (
      <div className="tb-ziele tb-zt" data-anker="tagesbericht.ziele.team">
        <nav className="tb-navi" aria-label={tt("Quartal")}>
          <button type="button" className="tb-navi-pfeil" aria-label={tt("Zurück")} onClick={() => setAnker(quartalPlus(anker, -1))}>‹</button>
          <strong aria-live="polite">{q.label}</strong>
          <button type="button" className="tb-navi-pfeil" aria-label={tt("Weiter")} onClick={() => setAnker(quartalPlus(anker, 1))}>›</button>
          <button type="button" className="tb-navi-heute" onClick={() => setAnker(heute)}>{tt("Heute")}</button>
        </nav>
        {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
        {laedt ? <p className="tb-hinweis" role="status">{tt("Ziele werden geladen …")}</p> : null}
        <section className="tb-zt-sektion" aria-labelledby="tbzt-funktion">
          <header className="tb-zt-skopf">
            <h3 className="tb-zt-stitel" id="tbzt-funktion">{tt("Funktionsziele")}</h3>
            <p className="tb-zt-meta">{q.label} · {funktionsziele.length} {funktionsziele.length === 1 ? tt("Ziel") : tt("Ziele")}</p>
          </header>
          <p className="tb-ziel-zweck">{tt(ZWECK_SATZ)}</p>
          {!laedt && !funktionsziele.length ? <p className="tb-zt-leer">{tt("Für dieses Quartal sind keine Funktionsziele hinterlegt.")}</p> : null}
          <div className="tb-ziel-karten tb-zt-karten">
            {funktionsziele.map((z) => (
              <ZielKarte key={z.id} variante="design" ziel={z} heute={heute} funktionName={fName(z.funktion_id)} jauge={jaugeVon(z.id)}>
                {z.status === "aktiv" ? <Gesten ziel={z} heute={heute} schreiben={schreiben} messpunkt={messpunkt} /> : null}
              </ZielKarte>
            ))}
          </div>
        </section>
        <div className="tb-zt-reihe">
          <HindernisTafel jauge={jauge} funktionen={funktionen} q={q} auszuege={auszuege} />
          <section className="tb-zt-neu" aria-labelledby="tbzt-neu">
            <p className="tb-zt-ueber">{tt("Neues Ziel")}</p>
            <h3 className="tb-zt-neu-titel" id="tbzt-neu">{tt("Funktionsziel für")} {q.label}</h3>
            <p className="tb-zt-neu-text">{tt("Ein Ziel je Funktion, mit Messgröße. Mitarbeitende können ihre Arbeit im Bericht darauf beziehen.")}</p>
            <FunktionszielForm funktionen={funktionen} q={q} schreiben={schreiben} />
          </section>
        </div>
        <section className="tb-zt-sektion tb-zt-entwicklung" aria-labelledby="tbzt-entwicklung">
          <header className="tb-zt-skopf">
            <h3 className="tb-zt-stitel" id="tbzt-entwicklung">{tt("Entwicklungsziele")}</h3>
            <p className="tb-zt-meta">{tt("Mit der Person vereinbart; den Stand führt sie selbst. Kein Ergebnis, keine Bewertung, kein Vergleich.")}</p>
          </header>
          {!entwicklung.length ? <p className="tb-zt-leer">{tt("Keine Entwicklungsziele in diesem Zeitraum.")}</p> : (
            <ul className="tb-zt-liste">
              {entwicklung.map((z) => (
                <li key={z.id} data-ziel={z.id} className="tb-zt-zeile">
                  <span className="tb-zt-zeile-name">{namen[z.profil_id] || tt("Person")}</span>
                  <span className="tb-zt-zeile-titel">{z.titel}</span>
                  <span className="tb-zt-zeile-datum">{datumKurz(z.von)}–{datumKurz(z.bis)}</span>
                  <span className="tb-d3-pastille">{tt("Stand")}: {tt(standLabel(z.stand))}</span>
                </li>
              ))}
            </ul>
          )}
          <EntwicklungszielForm personen={personen} heute={heute} schreiben={schreiben} />
        </section>
      </div>
    );
  }

  return (
    <div className="tb-ziele" data-anker="tagesbericht.ziele.team">
      <nav className="tb-navi" aria-label={tt("Quartal")}>
        <button type="button" className="tb-navi-pfeil" aria-label={tt("Zurück")} onClick={() => setAnker(quartalPlus(anker, -1))}>‹</button>
        <strong aria-live="polite">{q.label}</strong>
        <button type="button" className="tb-navi-pfeil" aria-label={tt("Weiter")} onClick={() => setAnker(quartalPlus(anker, 1))}>›</button>
        <button type="button" className="tb-navi-heute" onClick={() => setAnker(heute)}>{tt("Heute")}</button>
      </nav>
      <p className="tb-ziel-zweck">{tt(ZWECK_SATZ)}</p>
      {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
      {laedt ? <p className="tb-hinweis" role="status">{tt("Ziele werden geladen …")}</p> : null}

      <section aria-label={tt("Zielkarten")}>
        <h3 className="tb-kopf-titel">{tt("Funktionsziele")}</h3>
        {!laedt && !funktionsziele.length ? <p className="tb-hinweis">{tt("Für dieses Quartal sind keine Funktionsziele hinterlegt.")}</p> : null}
        <div className="tb-ziel-karten">
          {funktionsziele.map((z) => (
            <ZielKarte key={z.id} ziel={z} heute={heute} funktionName={fName(z.funktion_id)} jauge={jaugeVon(z.id)}>
              <Gesten ziel={z} heute={heute} schreiben={schreiben} messpunkt={messpunkt} />
            </ZielKarte>
          ))}
        </div>
      </section>

      <HindernisTafel jauge={jauge} funktionen={funktionen} q={q} auszuege={auszuege} />

      <section aria-label={tt("Entwicklungsziele")}>
        <h3 className="tb-kopf-titel">{tt("Entwicklungsziele")}</h3>
        <p className="tb-hinweis">{tt("Mit der Person vereinbart; den Stand führt sie selbst. Kein Ergebnis, keine Bewertung, kein Vergleich.")}</p>
        {!entwicklung.length ? <p className="tb-hinweis">{tt("Keine Entwicklungsziele in diesem Zeitraum.")}</p> : (
          <ul className="tb-ziel-auszug-liste">
            {entwicklung.map((z) => (
              <li key={z.id} data-ziel={z.id}>
                <strong>{namen[z.profil_id] || tt("Person")}</strong> · {z.titel} · {datumKurz(z.von)}–{datumKurz(z.bis)} · {tt("Stand")}: {tt(standLabel(z.stand))}
              </li>
            ))}
          </ul>
        )}
      </section>

      <FunktionszielForm funktionen={funktionen} q={q} schreiben={schreiben} />
      <EntwicklungszielForm personen={personen} heute={heute} schreiben={schreiben} />
    </div>
  );
}
