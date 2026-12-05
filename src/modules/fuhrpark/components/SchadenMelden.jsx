// ============================================================
//  SchadenMelden — T02 (12.11.2026). « Schaden / Unfall melden » sur tout
//  véhicule que le MA a utilisé (pool, Fahrgemeinschaft), dans la carte
//  MEIN FAHRZEUG du profil. Rien sans l'interrupteur fuhrpark:schaden_jedes_fahrzeug.
//  La règle vit dans schadenMelden.js ; la porte la rejuge.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useState } from "react"; import { fz4Toast, fzI } from "../fzIkon.jsx";   // M12 lot 3 · F4 (clé fuhrpark:glocke_lot3_1205 ; AUS : les emoji d'hier) ; lot 4 (clé fuhrpark:emoji_lot4_1205 ; AUS : hier)
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { queryClient } from "../../../data/queryClient.js";
import { fuhrparkRepository } from "../repository.js";
import { fotosVorbereiten, fotosAblegen, FZ_FOTO_OHNE_NETZ_TEXT, fotoWartetZusatz } from "../fotoAnhang.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { schadenJedesFahrzeugAn, schadenHandfahrtAn, genutzteFahrzeuge, schadenFehler, SCHADEN_ARTEN, SCHADEN_ART_WORT, SCHADEN_TEXTE, SCHADEN_MAX_TAGE, unfallVerletztHinweis } from "../schadenMelden.js"; import { ARBEITSUNFALL_SCHALTER } from "../../arbeitsunfall/logic.js"; import { schalterAn } from "../../../data/backendFlag.js";   // audit L6 (30.11) · C35 : le blessé est renvoyé au Verbandbuch (AUS fuhrpark:unfall_verletzt_hinweis_1130 : rien)

const lokal = (d) => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 16); };

export default function SchadenMelden({ fp = {}, fahrgemeinschaften = [], fahrten = [], me = {}, toast, an, nurLesen = false }) {
  const [offen, setOffen] = useState(false);
  const [fz, setFz] = useState(""), [art, setArt] = useState("schaden"), [zeit, setZeit] = useState(() => lokal(new Date()));
  const [ort, setOrt] = useState(""), [text, setText] = useState(""), [spaet, setSpaet] = useState(""), [foto, setFoto] = useState(null);
  const [fehler, setFehler] = useState(""), [busy, setBusy] = useState(false), [jetzt, setJetzt] = useState(() => Date.now());   // l'horloge lue à l'ouverture, pas au rendu
  if (!schadenJedesFahrzeugAn({ an }) || nurLesen) return null;
  const genutzt = genutzteFahrzeuge({ fp, fahrgemeinschaften, fahrten: schadenHandfahrtAn() ? fahrten : [], ma: me });   // NUIT 21.11 (n°178) : sous clé, les Fahrten saisies à la main comptent
  const liste = (fp.fahrzeuge || []).filter((f) => genutzt.includes(f.id));
  const fzId = fz || (liste[0] && liste[0].id) || "";
  const zp = zeit ? new Date(zeit) : new Date(jetzt);
  const alt = jetzt - zp.getTime() > SCHADEN_MAX_TAGE * 86400000;
  const verletztHinweis = unfallVerletztHinweis(art, { arbeitsunfallAn: (() => { try { return schalterAn(ARBEITSUNFALL_SCHALTER) === true; } catch { return false; } })() });   // C35 : null hors Unfall ou AUS
  if (!offen) return <button type="button" className="mx-btn line" data-anker="fuhrpark-schaden-melden-ma" onClick={() => { const t = Date.now(); setJetzt(t); setZeit(lokal(new Date(t))); setOffen(true); }}>{fzI("⚠")}{tt(SCHADEN_TEXTE.knopf)}</button>;
  const senden = async () => {
    if (busy) return;
    const f = schadenFehler({ art, beschreibung: text, zeitpunkt: zp.toISOString(), spaetGrund: spaet, fahrzeugId: fzId, genutzt });
    if (f) { setFehler(tt(f)); return; }
    setBusy(true); setFehler("");
    try {
      const fa = foto ? await fotosAblegen([foto], `Schaden-${fzId}`) : { ids: [], ohneNetz: false };
      const r = await fuhrparkRepository.schadenMelden({ fahrzeugId: fzId, maId: me.id, maName: me.name, art, beschreibung: text,
        zeitpunkt: zp.toISOString(), ort, spaetGrund: alt ? spaet : null, ...(fa.ids[0] ? { fotoId: fa.ids[0] } : {}) });
      queryClient.invalidateQueries({ queryKey: ["fuhrpark"] });
      toast && toast(fz4Toast("✓", tt(`${SCHADEN_ART_WORT[art]} gemeldet — der Fuhrpark wurde benachrichtigt`) + (fa.ohneNetz ? " · " + tt(FZ_FOTO_OHNE_NETZ_TEXT) : "") + (r && r.monatGeschlossen ? " · " + tt(SCHADEN_TEXTE.monatZu) : "") + fotoWartetZusatz(fa, tt) + (verletztHinweis ? " · " + tt(verletztHinweis) : "")), fa.wartend ? "warn" : (fa.ohneNetz || (r && r.monatGeschlossen)) ? "warn" : undefined);   // audit L6 : la photo qui attend le réseau se dit, en warn   // NUIT 21.11 (n°179) : sous clé, le mois clos se dit
      setOffen(false); setText(""); setSpaet(""); setOrt(""); setFoto(null);
    } catch (e) { setFehler(klartextBreit(tt(e.message))); }
    finally { setBusy(false); }
  };
  return (
    <div className="mx-prof-add" data-anker="fuhrpark-schaden-blatt">
      <b>{tt(SCHADEN_TEXTE.titel)}</b>
      {!liste.length ? <p className="mx-hint2">{tt("Kein Fahrzeug, das du genutzt hast — melde den Schaden beim Fuhrpark.")}</p> : <>
        <label className="mx-fld">{tt("Fahrzeug")}
          <JosanWahl className="mx-inp2" value={fzId} onChange={(e) => setFz(e.target.value)}>
            {liste.map((f) => <option key={f.id} value={f.id}>{[f.kennzeichen, f.name].filter(Boolean).join(" · ") || f.id}</option>)}
          </JosanWahl></label>
        <div className="mx-fg-a" role="radiogroup" aria-label={tt("Art")}>
          {SCHADEN_ARTEN.map((a) => <button key={a} type="button" className={"mx-btn " + (a === art ? "pri" : "line")} aria-pressed={a === art} onClick={() => setArt(a)}>{tt(SCHADEN_ART_WORT[a])}</button>)}
        </div>
        {verletztHinweis && <p className="mx-hint2" role="note" data-anker="fuhrpark-unfall-verletzt">{tt(verletztHinweis)}</p>}
        <label className="mx-fld">{tt("Wann? (darf in der Vergangenheit liegen)")}
          <input className="mx-inp2" type="datetime-local" max={lokal(new Date(jetzt))} value={zeit} onChange={(e) => setZeit(e.target.value)} /></label>
        {alt && <label className="mx-fld">{tt("Warum erst jetzt? (Pflicht, älter als 7 Tage)")}<input className="mx-inp2" value={spaet} onChange={(e) => setSpaet(e.target.value)} /></label>}
        <label className="mx-fld">{tt("Wo? (optional)")}<input className="mx-inp2" value={ort} onChange={(e) => setOrt(e.target.value)} /></label>
        <label className="mx-fld">{tt(SCHADEN_TEXTE.beschreibungPflicht)}<textarea className="mx-inp2" rows={3} value={text} onChange={(e) => setText(e.target.value)} /></label>
        <label className="mx-btn line" data-anker="fuhrpark-schaden-foto-ma">{fzI("📷")}{foto ? tt("Foto gewählt") : tt("Foto")}
          <input type="file" accept="image/*" hidden onChange={async (e) => { const f = (e.target.files || [])[0]; e.target.value = ""; if (!f) return;
            try { const [v] = await fotosVorbereiten([f]); setFoto(v); } catch (x) { setFehler(klartextBreit(tt(x.message))); } }} /></label>
        {fehler && <p className="mx-hint2" role="alert">{fehler}</p>}
      </>}
      <div className="mx-fg-a">
        <button type="button" className="mx-btn line" disabled={busy} onClick={() => setOffen(false)}>{tt("Abbrechen")}</button>
        {liste.length > 0 && <button type="button" className="mx-btn pri" disabled={busy || !clean(text)} data-anker="fuhrpark-schaden-senden" onClick={senden}>{tt("Melden")}</button>}
      </div>
    </div>);
}
