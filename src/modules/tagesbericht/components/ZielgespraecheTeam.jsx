// ============================================================
//  TAGESBERICHT · E4 · Zielgespräche de la leitung (25.11.2026), dans l'onglet « Ziele » de Tagesberichte Team, SOUS la
//  clé tagesbericht:zielgespraech (avec tagesbericht:modul et tagesbericht:ziele ; AUS : jamais monté).
//    · la vue d'ensemble : par personne, le dernier entretien, le prochain, le statut — DES DATES, aucun chiffre ;
//      l'ordre est celui des noms (serveur), jamais une valeur ;
//    · une personne ouverte : planen (la GF seule ouvre), verschieben / absagen, la préparation SEULEMENT si la
//      personne l'a freigegeben, le protocole (structure fermée : Rückblick, Unterstützung avec « wer » et « bis »,
//      Entwicklungsziele proposés — nés seulement quand la personne bestätigt —, Vereinbarungen), abschließen.
//  L'Administrator lit (aucun bouton : le serveur refuse de toute façon). Aucune note, aucune échelle, aucun
//  classement, aucun lien avec une rémunération.
// ============================================================
import DatumFeld from "../../../components/DatumFeld.jsx";   // la date de la maison (agenten-datumfeld ③), jamais un input nu
import { useId, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { DiktatFuer } from "./DiktatKnopf.jsx";   // F4b : le micro en ligne (clé tagesbericht:diktat_online ; éteinte : rien)
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { quartalVon } from "../ziele.js";
import { useStamm, useZiele } from "../hooks.js";
import { istFehler } from "../repository.js";
import { useZielgespraeche, useZielgespraechSchreiben, useZielgespraechUebersicht } from "../zielgespraechHooks.js";
import { datumDe, EZ_MESSARTEN, ezBisGrenzen, planGrenzen, protokollFehler, statusAnzeige, WER_WERTE, ZG_ZWECK_SATZ, zieleDerPerson } from "../zielgespraech.js";
import { ProtokollAnsicht } from "./ZielgespraechTeile.jsx";
import ZielgespraechTermin from "./ZielgespraechTermin.jsx";   // Termin du Zielgespräch (26.11, clé tagesbericht:zielgespraech_termin)
import { tagesberichtZielgespraechTerminAn } from "../schalter.js";

const neueId = () => {
  try { if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") return globalThis.crypto.randomUUID(); } catch { /* ci-dessous */ }
  const h = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, "0");
  return `${h()}${h()}-${h()}-4${h().slice(1)}-8${h().slice(1)}-${h()}${h()}${h()}`;
};
const meldungAus = (r) => (istFehler(r) ? { text: r.fehler, fehler: true } : { text: tt("Gespeichert"), fehler: false });
function Meldung({ m }) {
  return m ? <span className={m.fehler ? "tb-fehler" : "tb-gespeichert"} role={m.fehler ? "alert" : "status"}>{m.text}</span> : null;
}
const statusText = (key) => statusAnzeige({ status: key === "vorbereitet" ? "geplant" : key === "nicht_bestaetigt" ? "gefuehrt" : key,
  vorbereitet: key === "vorbereitet", nicht_bestaetigt: key === "nicht_bestaetigt" }).label;

function Planen({ profil, heute, schreiben }) {
  const basis = "tb-zgp-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const g = planGrenzen(heute);
  const [datum, setDatum] = useState(heute);
  const [m, setM] = useState(null);
  return (
    <div className="tb-ziel-form">
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-d"}>{tt("Datum des Zielgesprächs")}</label>
        <DatumFeld id={basis + "-d"} className="tb-ziel-eingabe" min={g.min || undefined} max={g.max || undefined} value={datum} onChange={(e) => setDatum(e.target.value)} />
      </div>
      <button type="button" className="tb-knopf tb-knopf-prim"
        onClick={async () => setM(meldungAus(await schreiben({ art: "planen", id: neueId(), profil_id: profil, datum })))}>
        {tt("Zielgespräch planen")}
      </button>
      <Meldung m={m} />
    </div>
  );
}

const leeresEz = () => ({ titel: "", beschreibung: "", messart: "meilensteine", bis: "", schritte: "" });

function ProtokollEditor({ g, heute, ziele, schreiben }) {
  const basis = "tb-zge-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const p = g.protokoll || {};
  const [rb, setRb] = useState(() => (Array.isArray(p.rueckblick) ? p.rueckblick : []).map((e) => ({ ...e })));
  const [us, setUs] = useState(() => (Array.isArray(p.unterstuetzung) ? p.unterstuetzung : []).map((e) => ({ ...e, bis: e.bis || "" })));
  const [ez, setEz] = useState(() => (Array.isArray(p.entwicklungsziele) ? p.entwicklungsziele : [])
    .map((e) => ({ ...e, beschreibung: e.beschreibung || "", schritte: (e.schritte || []).join("\n") })));
  const [vb, setVb] = useState(p.vereinbarungen || "");
  const [m, setM] = useState(null);
  const ezG = ezBisGrenzen(heute);
  const setze = (setter, i, feld) => (e) => { const w = e.target.value; setter((alt) => alt.map((x, j) => (j === i ? { ...x, [feld]: w } : x))); };
  const weg = (setter, i) => () => setter((alt) => alt.filter((_, j) => j !== i));
  const protokoll = () => ({
    rueckblick: rb.filter((e) => e.ziel_id || (e.text || "").trim()).map((e) => ({ ziel_id: e.ziel_id, text: (e.text || "").trim() })),
    unterstuetzung: us.filter((e) => (e.text || "").trim()).map((e) => ({ text: e.text.trim(), wer: e.wer, bis: e.bis || null })),
    entwicklungsziele: ez.filter((e) => (e.titel || "").trim()).map((e) => ({ titel: e.titel.trim(), beschreibung: (e.beschreibung || "").trim() || null,
      messart: e.messart, bis: e.bis, schritte: e.messart === "meilensteine" ? String(e.schritte || "").split("\n").map((s) => s.trim()).filter(Boolean) : [] })),
    vereinbarungen: vb.trim() || null,
  });
  const speichern = async () => {
    const pr = protokoll();
    const f = protokollFehler(pr, heute);
    if (f) return { fehler: tt(f), code: "22023" };
    return schreiben({ art: "protokoll", id: g.id, version: g.version, ...pr });
  };
  return (
    <div className="tb-ziel-form" data-anker="tagesbericht.zg-protokoll-editor">
      <p className="tb-hinweis">{tt("Protokoll in vier Teilen: Rückblick, Unterstützung, Entwicklungsziele, Vereinbarungen. Die Person sieht es nach dem Abschließen.")}</p>
      <fieldset className="tb-zg-teil">
        <legend className="tb-feld-label">{tt("Rückblick")}</legend>
        {rb.map((e, i) => (
          <div key={i} className="tb-ziel-form">
            <div className="tb-feld">
              <label className="tb-feld-label" htmlFor={`${basis}-rz${i}`}>{tt("Ziel")}</label>
              <JosanWahl id={`${basis}-rz${i}`} value={e.ziel_id || ""} onChange={setze(setRb, i, "ziel_id")}>
                <option value="">{tt("— Ziel wählen —")}</option>
                {ziele.map((z) => <option key={z.id} value={z.id}>{z.titel}</option>)}
              </JosanWahl>
            </div>
            <div className="tb-feld">
              <label className="tb-feld-label" htmlFor={`${basis}-rt${i}`}>{tt("Stand in einem Satz")}</label>
              <input id={`${basis}-rt${i}`} className="tb-ziel-eingabe" type="text" maxLength={500} value={e.text || ""} onChange={setze(setRb, i, "text")} />
            </div>
            <button type="button" className="tb-knopf" onClick={weg(setRb, i)}>{tt("Entfernen")}</button>
          </div>
        ))}
        {rb.length < 20 ? <button type="button" className="tb-knopf" onClick={() => setRb((a) => [...a, { ziel_id: "", text: "" }])}>{tt("Rückblick hinzufügen")}</button> : null}
      </fieldset>
      <fieldset className="tb-zg-teil">
        <legend className="tb-feld-label">{tt("Hindernisse & Unterstützung")}</legend>
        {us.map((e, i) => (
          <div key={i} className="tb-ziel-form">
            <div className="tb-feld">
              <label className="tb-feld-label" htmlFor={`${basis}-ut${i}`}>{tt("Maßnahme")}</label>
              <input id={`${basis}-ut${i}`} className="tb-ziel-eingabe" type="text" maxLength={300} value={e.text || ""} onChange={setze(setUs, i, "text")} />
            </div>
            <div className="tb-feld">
              <label className="tb-feld-label" htmlFor={`${basis}-uw${i}`}>{tt("Wer")}</label>
              <JosanWahl id={`${basis}-uw${i}`} value={e.wer || "leitung"} onChange={setze(setUs, i, "wer")}>
                {WER_WERTE.map((w) => <option key={w.key} value={w.key}>{tt(w.label)}</option>)}
              </JosanWahl>
            </div>
            <div className="tb-feld">
              <label className="tb-feld-label" htmlFor={`${basis}-ub${i}`}>{tt("Bis (freiwillig)")}</label>
              <DatumFeld id={`${basis}-ub${i}`} className="tb-ziel-eingabe" value={e.bis || ""} onChange={setze(setUs, i, "bis")} />
            </div>
            <button type="button" className="tb-knopf" onClick={weg(setUs, i)}>{tt("Entfernen")}</button>
          </div>
        ))}
        {us.length < 10 ? <button type="button" className="tb-knopf" onClick={() => setUs((a) => [...a, { text: "", wer: "leitung", bis: "" }])}>{tt("Maßnahme hinzufügen")}</button> : null}
      </fieldset>
      <fieldset className="tb-zg-teil">
        <legend className="tb-feld-label">{tt("Entwicklungsziele (entstehen erst, wenn die Person bestätigt)")}</legend>
        {ez.map((e, i) => (
          <div key={i} className="tb-ziel-form">
            <div className="tb-feld">
              <label className="tb-feld-label" htmlFor={`${basis}-et${i}`}>{tt("Titel")}</label>
              <input id={`${basis}-et${i}`} className="tb-ziel-eingabe" type="text" maxLength={120} value={e.titel || ""} onChange={setze(setEz, i, "titel")} />
            </div>
            <div className="tb-feld">
              <label className="tb-feld-label" htmlFor={`${basis}-em${i}`}>{tt("Messart")}</label>
              <JosanWahl id={`${basis}-em${i}`} value={e.messart || "meilensteine"} onChange={setze(setEz, i, "messart")}>
                {EZ_MESSARTEN.map((x) => <option key={x.key} value={x.key}>{tt(x.label)}</option>)}
              </JosanWahl>
            </div>
            <div className="tb-feld">
              <label className="tb-feld-label" htmlFor={`${basis}-eb${i}`}>{tt("Bis")}</label>
              <DatumFeld id={`${basis}-eb${i}`} className="tb-ziel-eingabe" min={ezG.min || undefined} max={ezG.max || undefined} value={e.bis || ""} onChange={setze(setEz, i, "bis")} />
            </div>
            <div className="tb-feld">
              <label className="tb-feld-label" htmlFor={`${basis}-ed${i}`}>{tt("Beschreibung")}</label>
              <textarea id={`${basis}-ed${i}`} className="tb-ziel-eingabe" rows={2} maxLength={2000} value={e.beschreibung || ""} onChange={setze(setEz, i, "beschreibung")} />
              <DiktatFuer feldId={`${basis}-ed${i}`} feldLabel={tt("Beschreibung")} />
            </div>
            {e.messart === "meilensteine" ? (
              <div className="tb-feld">
                <label className="tb-feld-label" htmlFor={`${basis}-es${i}`}>{tt("Meilensteine (einer je Zeile)")}</label>
                <textarea id={`${basis}-es${i}`} className="tb-ziel-eingabe" rows={3} value={e.schritte || ""} onChange={setze(setEz, i, "schritte")} />
                <DiktatFuer feldId={`${basis}-es${i}`} feldLabel={tt("Meilensteine")} />
              </div>
            ) : null}
            <button type="button" className="tb-knopf" onClick={weg(setEz, i)}>{tt("Entfernen")}</button>
          </div>
        ))}
        {ez.length < 3 ? <button type="button" className="tb-knopf" onClick={() => setEz((a) => [...a, leeresEz()])}>{tt("Entwicklungsziel vorschlagen")}</button> : null}
      </fieldset>
      <div className="tb-feld">
        <label className="tb-feld-label" htmlFor={basis + "-v"}>{tt("Vereinbarungen")}</label>
        <textarea id={basis + "-v"} className="tb-ziel-eingabe" rows={3} maxLength={2000} value={vb} onChange={(e) => setVb(e.target.value)} />
        <DiktatFuer feldId={basis + "-v"} feldLabel={tt("Vereinbarungen")} />
      </div>
      <div className="tb-zg-aktionen">
        <button type="button" className="tb-knopf" onClick={async () => setM(meldungAus(await speichern()))}>{tt("Entwurf speichern")}</button>
        <button type="button" className="tb-knopf tb-knopf-prim" onClick={async () => {
          const r = await speichern();
          if (istFehler(r)) { setM(meldungAus(r)); return; }
          setM(meldungAus(await schreiben({ art: "abschliessen", id: g.id, version: r.version })));
        }}>{tt("Gespräch abschließen")}</button>
      </div>
      <Meldung m={m} />
    </div>
  );
}

export function GespraechKarte({ g, heute, ziele, titel, schreiben }) {
  const basis = "tb-zgk-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const st = statusAnzeige(g);
  const [datum, setDatum] = useState(g.datum);
  const [m, setM] = useState(null);
  const pg = planGrenzen(heute);
  const offen = g.status === "geplant";
  return (
    <li className={"tb-zg-karte" + (offen ? "" : " tb-zg-karte--zu")}>
      <div className="tb-zg-kopf">
        <h4>{tt("Zielgespräch am")} {datumDe(g.datum)}</h4>
        <span className="tb-zg-status">{tt(st.label)}</span>
      </div>
      {offen && g.eigen_gf ? (
        <div className="tb-zg-aktionen">
          <label className="tb-feld-label" htmlFor={basis + "-d"}>{tt("Neues Datum")}</label>
          <DatumFeld id={basis + "-d"} className="tb-ziel-eingabe" min={pg.min || undefined} max={pg.max || undefined} value={datum} onChange={(e) => setDatum(e.target.value)} />
          <button type="button" className="tb-knopf" onClick={async () => setM(meldungAus(await schreiben({ art: "verschieben", id: g.id, version: g.version, datum })))}>{tt("Verschieben")}</button>
          <button type="button" className="tb-knopf" onClick={async () => setM(meldungAus(await schreiben({ art: "absagen", id: g.id, version: g.version })))}>{tt("Absagen")}</button>
        </div>
      ) : null}
      <Meldung m={m} />
      {offen && g.eigen_gf && tagesberichtZielgespraechTerminAn() ? <ZielgespraechTermin g={g} heute={heute} /> : null}
      {offen ? (g.vorbereitet && g.vorbereitung ? (
        <div className="tb-zg-teil">
          <h5>{tt("Vorbereitung der Person (freigegeben)")}</h5>
          {Array.isArray(g.vorbereitung.markiert) && g.vorbereitung.markiert.length
            ? <ul className="tb-zg-punkte">{g.vorbereitung.markiert.map((id) => <li key={id}>{titel.get(id) || tt("Ziel")}</li>)}</ul> : null}
          {g.vorbereitung.punkte ? <p className="tb-zg-text">{g.vorbereitung.punkte}</p> : null}
        </div>
      ) : <p className="tb-zg-meta">{tt("Die Vorbereitung ist noch nicht freigegeben.")}</p>) : null}
      {offen && g.eigen_gf ? <ProtokollEditor g={g} heute={heute} ziele={ziele} schreiben={schreiben} /> : null}
      {(!offen || !g.eigen_gf) && g.protokoll ? <ProtokollAnsicht protokoll={g.protokoll} titel={titel} /> : null}
      {g.status === "gefuehrt" ? <p className="tb-zg-meta">{tt("Antwort der Person bis")} {datumDe(g.frist_bis)}</p> : null}
      {g.stellungnahme ? <div className="tb-zg-teil"><h5>{tt("Stellungnahme der Person")}</h5><p className="tb-zg-text">{g.stellungnahme}</p></div> : null}
    </li>
  );
}

function PersonGespraeche({ profil, heute, ziele, schreiben }) {
  const { daten, laedt, fehler } = useZielgespraeche(profil);
  const { stamm } = useStamm();
  // audit 28.11 (lot D) : seulement ce que le serveur accepte pour CETTE personne (ziel_sichtbar), jamais tous les Funktionsziele
  const eigene = useMemo(() => zieleDerPerson(ziele, stamm && stamm.zuordnungen, profil), [ziele, stamm, profil]);
  const titel = useMemo(() => new Map(ziele.map((z) => [z.id, z.titel])), [ziele]);
  const liste = daten && Array.isArray(daten.gespraeche) ? daten.gespraeche : [];
  const geplant = liste.some((g) => g.status === "geplant");
  return (
    <div className="tb-zg-inhalt">
      {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
      {laedt ? <p className="tb-hinweis" role="status">{tt("Wird geladen …")}</p> : null}
      {daten && daten.darf_planen && !geplant ? <Planen profil={profil} heute={heute} schreiben={schreiben} /> : null}
      <ul className="tb-zg-liste">
        {liste.map((g) => <GespraechKarte key={g.id + ":" + g.version} g={g} heute={heute} ziele={eigene} titel={titel} schreiben={schreiben} />)}
      </ul>
    </div>
  );
}

/**
 * @param {{ heute:string, namen?:Record<string,string> }} props — namen : profil_id → nom (liste des comptes, lecture seule).
 */
export default function ZielgespraecheTeam({ heute, namen = {} }) {
  const basis = "tb-zgt-" + String(useId()).replace(/[^a-zA-Z0-9_-]/g, "");
  const [offen, setOffen] = useState(null);
  const { daten, laedt, fehler } = useZielgespraechUebersicht();
  const q = quartalVon(heute);
  const { ziele: zDaten } = useZiele(q && q.von, q && q.bis, { aktiv: !!offen });
  const { schreiben } = useZielgespraechSchreiben();
  const ziele = (zDaten && Array.isArray(zDaten.ziele)) ? zDaten.ziele : [];
  const personen = daten && Array.isArray(daten.personen) ? daten.personen : [];
  return (
    <section className="tb-zg" aria-labelledby={basis + "-t"} data-anker="tagesbericht.zielgespraeche-team">
      <h3 id={basis + "-t"} className="tb-vertr-titel">{tt("Zielgespräche")}</h3>
      <p className="tb-ziel-zweck">{tt(ZG_ZWECK_SATZ)}</p>
      {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
      {laedt ? <p className="tb-hinweis" role="status">{tt("Wird geladen …")}</p> : null}
      {!laedt && !fehler && !personen.length ? <p className="tb-hinweis">{tt("Noch keine Person im Tagesbericht.")}</p> : null}
      <ul className="tb-zg-liste">
        {personen.map((p) => (
          <li key={p.profil_id}>
            <div className="tb-zg-person">
              <div>
                <strong>{namen[p.profil_id] || tt("Person")}</strong>
                <p className="tb-zg-meta">
                  {tt("Letztes")}: {p.letztes ? datumDe(p.letztes) : "—"} · {tt("Nächstes")}: {p.naechstes ? datumDe(p.naechstes) : "—"}
                  {p.status ? " · " + tt(statusText(p.status)) : ""}
                </p>
              </div>
              <button type="button" className="tb-knopf" aria-expanded={offen === p.profil_id}
                onClick={() => setOffen((o) => (o === p.profil_id ? null : p.profil_id))}>
                {offen === p.profil_id ? tt("Schließen") : tt("Öffnen")}
              </button>
            </div>
            {offen === p.profil_id ? <PersonGespraeche profil={p.profil_id} heute={heute} ziele={ziele} schreiben={schreiben} /> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
