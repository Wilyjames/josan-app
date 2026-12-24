// ============================================================
//  T48 · « BAUTAGEBUCH » — la feuille du Sakra (palette mx-sheet), ouverte depuis Heute
//  (HeuteHeld, « Du bist Sakra dieser Schicht ») quand read_from["doku:bautagebuch"] = "an".
//  Une entrée par jour et par Baustelle : Wetter, Leistung, Behinderungen, Mängel, Fotos,
//  Personal (repris du plan, modifiable). Le serveur rejuge tout.
//  Hors ligne : l'entrée reste sur l'appareil et part à la reconnexion ; une photo sans réseau
//  ne part pas (n°416) et l'écran dit « Fotos nachreichen » (modèle K1-OFFLINE).
// ============================================================
import { createPortal } from "react-dom";
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { prepFile, anhangOderOhneNetz } from "../../../lib/files.js";
import { isoDay } from "../../../lib/dates.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // pas de <select> natif : la liste maison
import { bautagebuchRepository, wacheStarten, ausstehend, abgelehnt, abgelehntVerstanden, aufAenderung, ortSchluessel, vereintHinweis } from "../repository.js"; import { abgelehnterEntwurf } from "../abgelehntEntwurf.js"; import { bautagebuchSatz } from "../../ma/infoSatz.js";
import {
  WETTER, BEHINDERUNG_ARTEN, FOTOS_JE_EINTRAG_SAKRA, OHNE_NETZ_TEXT, FOTOS_NACHREICHEN_TEXT,
  eintragFehler, eintragFormen, personalAusSchicht, elementId, neueEintragId, tagDe,
} from "../logic.js";

const ZIEL = { minHeight: "var(--mx-ziel)" };   // une cible du pouce
const X = "M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z";

const ausServer = (e) => ({
  wetter: e.wetter || "", temperatur: e.temperatur == null ? "" : String(e.temperatur).replace(".", ","), leistung: e.leistung || "",
  behinderungen: e.behinderungen || [], maengel: e.maengel || [], fotos: e.fotos || [], personal: e.personal || [],
});

// Sans Schicht (rendu sans props, ou Schicht pas encore chargée), la feuille ne s'ouvre pas : rien à écrire, rien à lire.
export default function BautagebuchEintrag(props) {
  const schicht = props && props.schicht;
  if (!schicht || typeof schicht !== "object") return null;
  // A2-TERRAIN 1223 : la feuille vit à la racine de l'app MA (motif Blatt.jsx) ; née dans la carte de Heute, elle passait dessous.
  const blatt = <div className="ma-c2-hote ma-c2-fix"><BautagebuchBlatt {...props} /></div>;
  const wurzel = typeof document === "undefined" ? null : document.querySelector(".maapp");
  return wurzel ? createPortal(blatt, wurzel) : blatt;
}

/** MA-3 · F2 : l'autre appareil avait aussi écrit ; rien n'est remplacé en silence. */
function Vereint({ h }) {
  if (!h) return null;
  const wert = (feld, w) => (feld === "temperatur" ? `${String(w).replace(".", ",")} °C` : tt(w));
  return <p className="mx-info" data-anker="bautagebuch.vereint"><span>{tt("Zu diesem Tag gab es schon einen anderen Eintrag. Beide sind jetzt zusammen gespeichert.")}
    {(h.verworfen || []).map((v) => <span key={v.feld}> {tt(v.feld === "wetter" ? "Wetter" : "Temperatur")}: {wert(v.feld, v.gilt)} {tt("statt")} {wert(v.feld, v.nicht)}.</span>)}</span></p>;
}

function BautagebuchBlatt({ schicht, me, onClose, toast = null }) {
  const ort = { weekTag: schicht.weekTag, block: schicht.block, tag: schicht.tag };
  const k = ortSchluessel(ort);
  const [start] = useState(() => {
    const entwurf = ausstehend().find((x) => ortSchluessel(x) === k);
    if (entwurf) return { id: entwurf.id, f: ausServer(entwurf.eintrag), entwurf: true, basis: entwurf.basis || null }; const zurueck = abgelehnterEntwurf(abgelehnt(), k); if (zurueck) return { id: neueEintragId(), f: ausServer(zurueck.eintrag), zurueck: true };   // nuit 21.11 : le brouillon refusé revient (abgelehntEntwurf.js, sous sa clé)
    return { id: neueEintragId(), f: { wetter: "", temperatur: "", leistung: "", behinderungen: [], maengel: [], fotos: [], personal: personalAusSchicht(schicht, me) } };
  });
  const basisRef = useRef(start.zurueck ? null : start.entwurf ? start.basis : eintragFormen(start.f));   // ce que la feuille montrait à l'ouverture (zusammen1224.js)
  const idRef = useRef(start.id);   // l'identité du brouillon : le même envoi rejoué ne fait qu'une entrée
  const [f, setF] = useState(start.f);
  const [wartet, setWartet] = useState(() => ausstehend().some((x) => ortSchluessel(x) === k));
  const [abg, setAbg] = useState(() => abgelehnt().find((x) => x.schluessel === k) || null);
  const [nachreichen, setNachreichen] = useState(0);
  const [fehler, setFehler] = useState("");
  const [busy, setBusy] = useState(false);
  const [fertig, setFertig] = useState(false);
  const laeuft = useRef(false);
  // audit modA 08.12 — LA LECTURE QUI ÉCHOUE N'EST PAS UNE JOURNÉE VIDE. Seul le Funkloch garde le formulaire vide
  // (le brouillon part à la reconnexion) ; tout autre refus de `schichtLesen` se dit, et l'envoi attend une relecture
  // réussie : sinon le formulaire vide remplaçait, champ par champ, l'entrée déjà écrite (par lui ou l'Einsatzleitung).
  const [lesFehler, setLesFehler] = useState("");
  const [lesRunde, setLesRunde] = useState(0); const [da, setDa] = useState();   // undefined = (noch) nicht gelesen : dann sagt der Schirm nichts
  const patch = (p) => { setF((x) => ({ ...x, ...p })); setFehler(""); };

  useEffect(() => {
    wacheStarten();
    const ab = aufAenderung(() => { setWartet(ausstehend().some((x) => ortSchluessel(x) === k)); setAbg(abgelehnt().find((x) => x.schluessel === k) || null); });
    let lebt = true;
    // l'entrée déjà écrite (par lui ou par l'Einsatzleitung) : on la complète, on n'en crée pas une seconde
    if (!ausstehend().some((x) => ortSchluessel(x) === k))
      bautagebuchRepository.schichtLesen(ort).then((e) => { if (!lebt) return; setLesFehler(""); setDa(e || null); if (e) { idRef.current = e.id; if (!start.zurueck) { basisRef.current = eintragFormen(ausServer(e)); setF(ausServer(e)); } } })
        .catch((e) => { if (lebt && !(e && e.ohneNetz)) setLesFehler(klartextBreit((e && e.message) || tt("Bautagebuch nicht lesbar"))); /* hors ligne : le formulaire vide */ });
    return () => { lebt = false; ab(); };
  }, [k, lesRunde]);   // eslint-disable-line react-hooks/exhaustive-deps

  const fotoNehmen = async (dateien) => {
    const liste = [...(dateien || [])].slice(0, Math.max(0, FOTOS_JE_EINTRAG_SAKRA - f.fotos.length));
    let ohne = 0;
    for (const file of liste) {
      try {
        const pf = await prepFile(file, 1400);
        const id = elementId("f");
        const datei = "bautagebuch-" + idRef.current + "-" + id;
        const an = await anhangOderOhneNetz(datei, pf);
        if (!an.gespeichert) { ohne += 1; continue; }
        setF((x) => ({ ...x, fotos: [...x.fotos, { id, datei, name: file.name || "Foto" }] }));
      } catch (e) { setFehler(klartextBreit((e && e.message) || tt("Foto nicht gespeichert"))); }
    }
    if (ohne) { setNachreichen((n) => n + ohne); toast && toast(tt(FOTOS_NACHREICHEN_TEXT)); }
  };

  const speichern = async () => {
    if (laeuft.current || lesFehler) return;
    const eintrag = eintragFormen(f);
    const fe = eintragFehler(eintrag);
    if (fe) return setFehler(fe);
    laeuft.current = true; setBusy(true); setFehler("");
    try {
      const r = await bautagebuchRepository.speichern({ id: idRef.current, ...ort, eintrag, basis: basisRef.current });
      if (r.gespeichert) { idRef.current = r.eintrag.id; toast && toast(tt("Bautagebuch gespeichert")); }
      else toast && toast(tt(OHNE_NETZ_TEXT));
      setFertig(true); if (start.zurueck) abgelehntVerstanden(k);   // renvoyé (ou remis en file) : le refus est soldé
    } catch (e) {
      setFehler(klartextBreit((e && e.message) || tt("Speichern fehlgeschlagen. Bitte erneut versuchen.")));
    } finally { laeuft.current = false; setBusy(false); }
  };

  const liste = (feld, neu) => ({
    add: () => patch({ [feld]: [...f[feld], neu()] }),
    set: (i, p) => patch({ [feld]: f[feld].map((x, j) => (j === i ? { ...x, ...p } : x)) }),
    weg: (i) => patch({ [feld]: f[feld].filter((_, j) => j !== i) }),
  });
  const beh = liste("behinderungen", () => ({ id: elementId("b"), art: "zug_verspaetet", text: "" }));
  const mg = liste("maengel", () => ({ id: elementId("m"), text: "" }));
  const ps = liste("personal", () => ({ name: "", funktion: "" }));

  return (
    <div className="mx-scrim on" onClick={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div className="mx-sheet on" role="dialog" aria-modal="true" aria-label={tt("Bautagebuch")}>
        <div className="mx-sh-h">
          <span><b className="mx-xs">{tt("Bautagebuch")}</b><small>{schicht.baustelle || "—"} · {tagDe(schicht.dd ? isoDay(new Date(schicht.dd)) : "")}</small></span>
          <button className="mx-x" type="button" onClick={() => onClose && onClose()} aria-label={tt("Schließen")}>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={X} /></svg>
          </button>
        </div>
        {fertig ? (
          <div className="mx-sh-b">
            <p className="mx-info"><span>{wartet ? tt(OHNE_NETZ_TEXT) : tt("Bautagebuch gespeichert")}</span></p>
            {!wartet && <Vereint h={vereintHinweis(k)} />}
            {nachreichen > 0 && <p className="mx-sd-warn sm">{tt(FOTOS_NACHREICHEN_TEXT)} ({nachreichen})</p>}
            <button className="mx-btn gold" type="button" onClick={() => onClose && onClose()}>{tt("Fertig")}</button>
          </div>
        ) : (<>
          <div className="mx-sh-b">
            {!wartet && !abg && <Vereint h={vereintHinweis(k)} />}
            {wartet && <p className="mx-info"><span>{tt(OHNE_NETZ_TEXT)}</span></p>}
            {lesFehler && <p className="mx-sd-warn sm" role="alert" data-anker="bautagebuch.lesefehler">{tt("Der Eintrag dieses Tages konnte nicht gelesen werden — erst nach dem Lesen kann gespeichert werden.")} {lesFehler} <button type="button" className="mx-lnk" onClick={() => setLesRunde((n) => n + 1)}>{tt("Erneut versuchen")}</button></p>}
            {abg && <p className="mx-sd-warn sm" role="alert">{tt("Vom Server abgelehnt")}: {abg.grund} <button type="button" className="mx-lnk" onClick={() => abgelehntVerstanden(k)}>{tt("Verstanden")}</button></p>}
            {da !== undefined && !wartet && !abg && !lesFehler && <p className="mx-hint2" data-anker="bautagebuch.stand">{tt(bautagebuchSatz(da, { datum: schicht.dd ? isoDay(new Date(schicht.dd)) : "", von: schicht.von, bis: schicht.bis }))}</p>}
            <div className="mx-fld"><span>{tt("Wetter")}</span>
              <div className="mx-seg mtz" role="radiogroup" aria-label={tt("Wetter")}>
                {WETTER.map((w) => <button key={w} type="button" style={ZIEL} aria-pressed={f.wetter === w} data-wetter={w} onClick={() => patch({ wetter: f.wetter === w ? "" : w })}>{tt(w)}</button>)}
              </div></div>
            <label className="mx-fld"><span>{tt("Temperatur °C (optional)")}</span>
              <input id="bt-temp" type="text" inputMode="decimal" value={f.temperatur} onChange={(e) => patch({ temperatur: e.target.value })} /></label>
            <label className="mx-fld"><span>{tt("Leistung")}</span>
              <textarea id="bt-leistung" rows="3" value={f.leistung} placeholder={tt("z. B. Gleis 4 km 12,3–12,8 gestopft")} onChange={(e) => patch({ leistung: e.target.value })} /></label>

            <div className="mx-fld"><span>{tt("Behinderungen")} <small>{tt("gehen als Meldung an die Einsatzleitung")}</small></span>
              {f.behinderungen.map((b, i) => (
                <div key={b.id} style={{ display: "grid", gap: "var(--sp-2)" }}>
                  <JosanWahl className="mx-inp2" aria-label={tt("Art der Behinderung")} value={b.art} onChange={(e) => beh.set(i, { art: e.target.value })}>
                    {BEHINDERUNG_ARTEN.map((a) => <option key={a.k} value={a.k}>{tt(a.t)}</option>)}
                  </JosanWahl>
                  <input type="text" aria-label={tt("Beschreibung")} value={b.text} onChange={(e) => beh.set(i, { text: e.target.value })} />
                  <button type="button" className="mx-btn line sm" style={ZIEL} onClick={() => beh.weg(i)}>{tt("Entfernen")}</button>
                </div>))}
              <button type="button" className="mx-btn line sm" style={ZIEL} onClick={beh.add}>＋ {tt("Behinderung")}</button></div>

            <div className="mx-fld"><span>{tt("Mängel")}</span>
              {f.maengel.map((m, i) => (
                <div key={m.id} style={{ display: "grid", gap: "var(--sp-2)" }}>
                  <input type="text" aria-label={tt("Mangel")} value={m.text} onChange={(e) => mg.set(i, { text: e.target.value })} />
                  <button type="button" className="mx-btn line sm" style={ZIEL} onClick={() => mg.weg(i)}>{tt("Entfernen")}</button>
                </div>))}
              <button type="button" className="mx-btn line sm" style={ZIEL} onClick={mg.add}>＋ {tt("Mangel")}</button></div>

            <label className="mx-file"><input id="bt-fotos" type="file" hidden accept="image/*" capture="environment" multiple disabled={f.fotos.length >= FOTOS_JE_EINTRAG_SAKRA}
                onChange={(e) => { fotoNehmen(e.target.files); e.target.value = ""; }} />
              <span className="mx-tx"><b className="mx-xs">📷 {tt("Foto hinzufügen")} ({f.fotos.length}/{FOTOS_JE_EINTRAG_SAKRA})</b>
              {f.fotos.map((x) => <small key={x.id}>📎 {x.name}</small>)}
              {nachreichen > 0 && <small className="mx-sd-warn sm">{tt(FOTOS_NACHREICHEN_TEXT)} ({nachreichen})</small>}</span></label>

            <div className="mx-fld"><span>{tt("Personal")} <small>{tt("aus dem Plan, änderbar")}</small></span>
              {f.personal.map((p, i) => (
                <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", alignItems: "center" }}>
                  <input type="text" style={{ flex: "1 1 14rem", minWidth: 0 }} aria-label={tt("Name")} value={p.name} onChange={(e) => ps.set(i, { name: e.target.value })} />
                  <input type="text" style={{ flex: "1 1 6rem", minWidth: 0 }} aria-label={tt("Funktion")} value={p.funktion || ""} onChange={(e) => ps.set(i, { funktion: e.target.value })} />
                  <button type="button" className="mx-btn line sm" style={ZIEL} aria-label={tt("Entfernen")} onClick={() => ps.weg(i)}>✕</button>
                </div>))}
              <button type="button" className="mx-btn line sm" style={ZIEL} onClick={ps.add}>＋ {tt("Person")}</button></div>
          </div>
          <div className="mx-sh-f">
            {fehler ? <p className="mx-sd-warn sm" id="bt-err" role="alert">{tt(fehler)}</p> : null}{/* audit modA 08.12 : `hidden` perdait contre le display de .mx-sd-warn — une pastille rouge vide à côté du bouton (capture 440 px) */}
            <button className="mx-btn gold" type="button" disabled={busy || !!lesFehler} title={lesFehler ? tt("Der Eintrag dieses Tages konnte nicht gelesen werden — erst nach dem Lesen kann gespeichert werden.") : undefined} onClick={speichern}>
              {busy ? tt("Wird gespeichert …") : tt("Bautagebuch speichern")}</button>
          </div>
        </>)}
      </div>
    </div>
  );
}
