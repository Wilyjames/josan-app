// ============================================================
//  T05 (12.11.2026) · M1.ba-13 — les deux feuilles du Mitarbeiter (Stunden) :
//  « Tag nachmelden » et « Reklamieren », et la liste « Meine Meldungen ».
//  Elles ne font que remplir une demande et la remettre à `onMeldung(typ, payload)`
//  — la porte d'Antrag d'App.jsx (`submit`) : fichier joint, state:antraege,
//  journal, cloche. Aucune écriture d'heure ici (logic.js, en tête).
// ============================================================
import { klartextBreit } from "../../lib/klartextBreit.js"; import { useRef, useState } from "react";
import { tt } from "../../i18n.js"; import DatumFeld from "../../components/DatumFeld.jsx";   // 37 (ba-21) : le champ de date de la maison (agenten-datumfeld ③)
import { fmtH } from "../../lib/format.js"; import { prepFile } from "../../lib/files.js"; import { meldungAngenommen, meldungFehler, auditFix1208An, sitzungsMaIdFuer } from "../ma/auditFix1208.js";   // ma-audit-fix-1208 B1/G1
import { meldungSatz } from "../ma/infoSatz.js"; import { NOCH_AUF_TELEFON } from "../ma-design/infoSatz.js"; import WartetAufNetz from "../../components/WartetAufNetz.jsx";   /* Z3 26.12 : was noch auf dem Telefon liegt, ist nicht « Gesendet » */ import { stdEinheit } from "../../lib/hotfixEcranRegeln1219.js"; /* I162 (hotfix:ecran_std_1219, AUS = octet) */ import { NACHMELDUNG, REKLAMATION, nachmeldungFehler, reklamationFehler, nachmeldungPayload, reklamationPayload, meineZeitMeldungen, zeitMeldungStatus, MELDUNG_OFFEN_TEXT, ZEIT_MELDUNG_META } from "./logic.js";

const neueId = () => "a" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);

/** La feuille « Tag nachmelden ». `vorschlag` : { datum, baustelle } pré-remplis. */
export function NachmeldenForm({ heuteIso, vorschlag = null, monatZu = () => false, onMeldung, onFertig }) {
  const [f, setF] = useState({ datum: (vorschlag && vorschlag.datum) || "", baustelle: (vorschlag && vorschlag.baustelle) || "", stunden: "", motiv: "" });
  const [fehler, setFehler] = useState(""); const [busy, setBusy] = useState(false);
  const entwurf = useRef(neueId()); const sendet = useRef(false);
  const set = (k) => (ev) => setF((p) => ({ ...p, [k]: ev.target.value }));
  const senden = async () => {
    const e = nachmeldungFehler(f, heuteIso); setFehler(e ? tt(e) : "");
    if (e || sendet.current || !onMeldung) return;
    sendet.current = true; setBusy(true);
    try { const v = await onMeldung(NACHMELDUNG, nachmeldungPayload(f, { monatZu: !!monatZu(f.datum), entwurfId: entwurf.current, jetzt: new Date().toISOString() })); if (meldungAngenommen(v)) { onFertig && onFertig(); } else if (auditFix1208An()) setFehler(klartextBreit(tt(meldungFehler(v)))); }   // G1 : la feuille ne se ferme que sur un oui de la porte ; CONFORT 1 (clé) : le refus se lit ici
    catch (err) { setFehler(klartextBreit(tt((err && err.message) || "Nicht gespeichert"))); }
    finally { sendet.current = false; setBusy(false); }
  };
  return (
    <div className="mx-sh-b" data-anker="ma-stunden-nachmelden">
      <div className="mx-info mx-q-klein">{tt("Du hast an einem Tag gearbeitet, der nicht im Plan steht? Melde ihn hier. Die Disposition prüft ihn; erst nach ihrer Freigabe wird der Tag eingeplant und gezählt.")}</div>
      <label className="mx-fld">{tt("Datum")}<DatumFeld className="mx-q-datum" value={f.datum} max={heuteIso || undefined} onChange={set("datum")} data-testid="nachmelden-datum" /></label>
      <label className="mx-fld">{tt("Baustelle")}<input type="text" value={f.baustelle} onChange={set("baustelle")} data-testid="nachmelden-baustelle" /></label>
      <label className="mx-fld">{tt("Stunden (netto)")}<input type="text" inputMode="decimal" placeholder="8 / 7:30" value={f.stunden} onChange={set("stunden")} data-testid="nachmelden-stunden" /></label>
      <label className="mx-fld">{tt("Begründung")}<textarea rows={3} value={f.motiv} onChange={set("motiv")} data-testid="nachmelden-motiv" /></label>
      {fehler && <div className="mx-sd-warn sm" role="alert" data-testid="nachmelden-fehler"><span>{fehler}</span></div>}
      <button className="mx-btn pri full" onClick={senden} disabled={busy} data-testid="nachmelden-senden">{tt("Zur Prüfung senden")}</button>
    </div>
  );
}

/** La feuille « Reklamieren » sur une ligne (`r`, une ligne du Verlauf de Stunden). */
export function ReklamierenForm({ r, datumIso, monatZu = false, fremd = null, sakraMaId = null, onMeldung, onFertig }) {   // R10 : fremd / sakraMaId seulement sous zeit:ist_bestreiten_1121 (Stunden)
  const [motiv, setMotiv] = useState(""); const [fehler, setFehler] = useState(""); const [busy, setBusy] = useState(false);
  const datei = useRef(null); const entwurf = useRef(neueId()); const sendet = useRef(false);
  const senden = async () => {
    const f = { datum: datumIso, motiv };
    const e = reklamationFehler(f); setFehler(e ? tt(e) : "");
    if (e || sendet.current || !onMeldung) return;
    sendet.current = true; setBusy(true);
    const roh = datei.current && datei.current.files && datei.current.files[0] ? datei.current.files[0] : null;
    try { const fileAtt = roh ? await prepFile(roh, 1400) : null;   // B1 : le File brut n'a pas de `data` — saveFile levait « Datei ist leer » et la Reklamation était perdue
      const v = await onMeldung(REKLAMATION, reklamationPayload(f, { bezug: r, monatZu, fileAtt, fremd, sakraMaId, entwurfId: entwurf.current, jetzt: new Date().toISOString() })); if (meldungAngenommen(v)) { onFertig && onFertig(); } else if (auditFix1208An()) setFehler(klartextBreit(tt(meldungFehler(v)))); }
    catch (err) { setFehler(klartextBreit(tt((err && err.message) || "Nicht gespeichert"))); }
    finally { sendet.current = false; setBusy(false); }
  };
  return (
    <div className="mx-sh-b" data-anker="ma-stunden-reklamieren">{fremd && <div className="mx-info mx-q-klein" data-testid="reklamieren-fremd">{tt("Diese Zeiten hat jemand anderes erfasst")}: {fremd.wer}. {tt("Bestreitest du sie, geht deine Begründung an die Lohnbuchhaltung und an die Person, die sie erfasst hat.")}</div>}
      <div className="mx-info mx-q-klein">{tt("Die Reklamation geht an die Lohnbuchhaltung. Sie prüft und korrigiert in der App; bis dahin bleiben die Stunden, wie sie sind.")}{r ? ` · ${r.site || ""} · ${fmtH(r.net || 0)} h` : ""}</div>
      <label className="mx-fld">{tt(fremd ? "Was stimmt an diesen Zeiten nicht?" : "Was stimmt nicht?")}<textarea rows={3} value={motiv} onChange={(ev) => setMotiv(ev.target.value)} data-testid="reklamieren-motiv" /></label>
      <label className="mx-fld">{tt("Beleg (optional: Foto, PDF)")}<input type="file" accept="image/*,application/pdf" ref={datei} data-testid="reklamieren-datei" /></label>
      {fehler && <div className="mx-sd-warn sm" role="alert" data-testid="reklamieren-fehler"><span>{fehler}</span></div>}
      <button className="mx-btn pri full" onClick={senden} disabled={busy} data-testid="reklamieren-senden">{tt(fremd ? "Zeiten bestreiten" : "Reklamation senden")}</button>
    </div>
  );
}

/** « Meine Meldungen » : ce que le Mitarbeiter a déposé, et où cela en est. */
export function MeineMeldungen({ antraege, name, maId }) {   // CONFORT 8 (clé) : sans `maId` donné, la fiche de la session (sitzungsMaIdFuer ; AUS : null = le nom, comme hier)
  const l = meineZeitMeldungen(antraege, name, maId === undefined ? sitzungsMaIdFuer(name) : maId);
  if (!l.length) return null;
  return (
    <section className="mx-card" data-anker="ma-stunden-meldungen">
      <div className="mx-sec-h"><h3>{tt("Meine Meldungen")}</h3></div>
      {l.slice(0, 10).map((a) => {
        const st = zeitMeldungStatus(a); const tag = String(a.von || "");
        return (
          <div key={a.id} className="mx-srow st" data-testid="ma-meldung-zeile">
            <span className="mx-tx"><b>{tt(a.art === "ist_bestreiten" ? "Zeiten bestritten" : ZEIT_MELDUNG_META[a.typ].label)} · {tag.slice(8, 10)}.{tag.slice(5, 7)}.</b>
              <small>{[a.baustelle || (a.bezug && a.bezug.baustelle) || "", a.gemeldetMin ? fmtH(a.gemeldetMin) + " " + stdEinheit() : "", st.grund ? tt("Grund") + ": " + st.grund : ""].filter(Boolean).join(" · ")}</small>{st.text === MELDUNG_OFFEN_TEXT ? <small data-testid="ma-meldung-satz"><WartetAufNetz schluessel="state:antraege" id={a.id} klasse="" wort={NOCH_AUF_TELEFON}>{tt(meldungSatz(a))}</WartetAufNetz></small> : null}</span>
            <span className={"mx-mst " + st.c} data-testid="ma-meldung-status">{tt(st.text)}</span>
          </div>
        );
      })}
    </section>
  );
}
