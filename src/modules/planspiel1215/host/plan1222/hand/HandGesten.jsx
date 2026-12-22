// ============================================================
//  PLAN 1222 · HAND — LES GESTES D'UN OBJET, SUR PLACE (fiche de la carte, intérieurs) : le geste → ce qu'il faut encore choisir →
//  la même carte « Übernehmen » (liste, Ja, résultat, Rückgängig). Un autre écran seulement quand aucun geste n'existe ici.
// ============================================================
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Knopf, Gesten, Zeile, Laden } from "../design/Bauteile.jsx";
import HandUebernehmen from "./HandUebernehmen.jsx";
import { handFuer } from "./gesten.js";
import { handAn } from "./fenster.js";
import { echtePorten } from "./porten.js";
import { isoVon, txt } from "./form.js";
import { handStilSetzen } from "./stil.js";

const ZEIGEN = 8;
function Auswahl({ feld, werte, wert, onWahl, porten }) {
  const id = useId(), [liste, setListe] = useState(undefined), [such, setSuch] = useState("");
  const sig = feld.k === "ersatz" || (feld.k === "name" && werte.weekTag) ? [werte.weekTag, werte.block, werte.tag, werte.pi].join("|") : "";
  useEffect(() => { let da = true; setListe(undefined); feld.laden({ heute: () => isoVon(porten.jetzt()), ...porten }, werte).then((l) => da && setListe(l), () => da && setListe(null)); return () => { da = false; }; }, [feld.k, sig, porten]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (wert) return <div className="hd-feld"><span className="hd-neben">{feld.name}</span><Gesten><strong>{wert.name}</strong><Knopf onClick={() => onWahl(null)}>Ändern</Knopf></Gesten></div>;
  const s = such.trim().toLowerCase(), treffer = (liste || []).filter((o) => !s || o.name.toLowerCase().includes(s)), nah = treffer.slice(0, ZEIGEN);
  return (
    <div className="hd-feld">
      <label htmlFor={id}>{feld.name}</label>
      <input id={id} type="search" autoComplete="off" value={such} placeholder="Suchen" onChange={(e) => setSuch(e.target.value)} />
      {liste === undefined ? <Laden /> : liste === null ? <p className="hd-grund" role="status">Nicht gelesen. Ohne die Liste geht es hier nicht weiter.</p>
        : <><ul className="hd-auswahl" aria-label={feld.name}>{nah.map((o) => <Zeile key={o.id} name={o.name} neben={o.neben} aria-disabled={o.zu ? "true" : undefined} onClick={() => { if (!o.zu) onWahl(o); }} />)}</ul>
          <p className="hd-leise" role="status">{!treffer.length ? "Kein Treffer." : treffer.length > ZEIGEN ? `${ZEIGEN} von ${treffer.length}. Tippe einen Namen, um zu suchen.` : ""}</p></>}
    </div>
  );
}
function Feld({ feld, werte, wert, onWahl, porten }) {
  const id = useId();
  if (feld.art === "person" || feld.art === "liste") return <Auswahl feld={feld} werte={werte} wert={wert} onWahl={onWahl} porten={porten} />;
  if (feld.art === "wahl") return <fieldset className="hd-feld"><legend>{feld.name}</legend><div className="hd-wahl">{feld.optionen.map((o) => <Knopf key={o.id} aria-pressed={!!wert && wert.id === o.id} onClick={() => onWahl(o)}>{o.name}</Knopf>)}</div></fieldset>;
  return (
    <div className="hd-feld"><label htmlFor={id}>{feld.name}{feld.pflicht ? "" : " (freiwillig)"}</label>
      <input id={id} type="text" autoComplete="off" placeholder={feld.art === "datum" ? "TT.MM.JJJJ" : undefined} inputMode={feld.art === "zahl" ? "decimal" : feld.art === "datum" ? "numeric" : undefined} value={wert ? wert.id : ""} aria-required={feld.pflicht ? "true" : undefined}
        onChange={(e) => onWahl(e.target.value === "" ? null : { id: e.target.value })} /></div>
  );
}
const zahl = (v) => { const t = txt(v), n = Number(/,/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t); return t !== "" && Number.isFinite(n) ? n : null; };
/** « 5.1.2027 » ou « 05.01.2027 » → 2027-01-05 ; null : pas une date. */
export const datumLesen = (v) => { const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(txt(v)); if (!m) return null; const d = new Date(Date.UTC(+m[3], +m[2] - 1, +m[1])); return d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[1] ? d.toISOString().slice(0, 10) : null; };
/** La saisie → les werte du geste ; `fehlt` : le premier champ obligatoire sans valeur valable. */
export function werteAus(geste, wahl) {
  const w = { ...geste.werte }; let fehlt = "";
  for (const f of geste.felder) {
    const o = wahl[f.k] || null, v = o && f.art === "zahl" ? { ...o, id: zahl(o.id) } : o && f.art === "datum" ? { ...o, id: datumLesen(o.id) } : o;
    if (!v || v.id === null || txt(v.id) === "") { if (!fehlt && (f.pflicht || (o && txt(o.id) !== ""))) fehlt = f.art === "datum" ? `${f.name} (TT.MM.JJJJ)` : f.name; continue; }
    Object.assign(w, f.setzt(typeof v.id === "string" ? { ...v, id: v.id.trim() } : v));
  }
  return { werte: w, fehlt };
}

const werIst = (o) => (o ? `${o.typ}|${o.id}` : "");
export default function HandGesten({ objekt: jetzt, onFertig = null, porten: gegeben = null, an = handAn }) {
  const porten = useMemo(() => gegeben || echtePorten(), [gegeben]);
  // un geste ouvert garde SON objet : la ville relue entre-temps (la place porte déjà le nouveau nom, le véhicule un autre conducteur) n'efface
  // ni la saisie, ni le résultat et son « Rückgängig » ; un AUTRE objet ferme la carte
  const [offen, setOffen] = useState(null), gehalten = useRef(jetzt), wer = werIst(jetzt); if (!offen || werIst(gehalten.current) !== wer) gehalten.current = jetzt;
  const objekt = gehalten.current, sig = JSON.stringify(objekt || null), gesten = useMemo(() => handFuer(objekt), [sig]);   // eslint-disable-line react-hooks/exhaustive-deps
  const [wahl, setWahl] = useState({}), [aktionen, setAktionen] = useState(null), [melden, setMelden] = useState(""), [name, setName] = useState(""), kopf = useRef(null);
  useEffect(() => { handStilSetzen(); setOffen(null); setAktionen(null); }, [wer]);
  useEffect(() => { if (offen && kopf.current) kopf.current.focus(); }, [offen]);
  const zu = () => { setOffen(null); setAktionen(null); };
  if (an() && aktionen) return <div data-hand-gesten={objekt.typ}><HandUebernehmen eingebettet titel={name} aktionen={aktionen} porten={porten} onFertig={onFertig} onZu={zu} /></div>;
  if (!an() || !gesten.length) return null;
  const g = gesten.find((x) => x.id === offen) || null;
  const starten = (geste, w) => { setName(geste.name); setAktionen([{ id: "geste", art: geste.art, objekt: { typ: objekt.typ, id: objekt.id }, werte: w }]); };
  const auf = (geste) => { setMelden(""); setWahl(Object.fromEntries(geste.felder.filter((f) => f.vorgabe).map((f) => [f.k, { id: f.vorgabe }]))); setOffen(geste.id); if (geste.felder.length) setAktionen(null); else starten(geste, geste.werte); };
  if (!g) return <div data-hand-gesten={objekt.typ}><Gesten>{gesten.map((x) => <Knopf key={x.id} onClick={() => auf(x)} data-hand-geste={x.id}>{x.name}</Knopf>)}</Gesten></div>;
  const { werte, fehlt } = werteAus(g, wahl);
  const weiter = (e) => { e.preventDefault(); if (fehlt) setMelden(`Bitte noch angeben: ${fehlt}.`); else starten(g, werte); };
  return (
    <form className="hd-form" data-hand-gesten={objekt.typ} onSubmit={weiter} noValidate>
      <strong ref={kopf} tabIndex={-1}>{g.name}</strong>
      {g.felder.map((f) => <Feld key={f.k} feld={f} werte={werte} wert={wahl[f.k] || null} porten={porten} onWahl={(o) => { setMelden(""); setWahl((x) => ({ ...x, [f.k]: o })); }} />)}
      <p className="hd-grund" role="status" aria-live="polite">{melden}</p>
      <Gesten><Knopf art="haupt" onClick={weiter}>Weiter zur Prüfung</Knopf><Knopf onClick={zu}>Abbrechen</Knopf></Gesten>
    </form>
  );
}
