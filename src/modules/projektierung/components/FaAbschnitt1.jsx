// ============================================================
//  PROJEKTIERUNG · L'ABSCHNITT 1 « AUF- UND ABBAU FESTE ABSPERRUNG » (écran)
//
//  Ordre du propriétaire, 17.11.2026 : « pour les FA le système doit pouvoir
//  faire le Abschnitt 1 du SiPla ». Quand le plan fixe une Feste Absperrung,
//  la maison demande un second Sicherungsplan pour la monter et la démonter,
//  et en remplit l'Abschnitt 1.
//
//  Le même jour : « c'est le système qui remplit l'Abschnitt 1 ». L'écran
//  montre donc l'Abschnitt 1 REMPLI, dans l'ordre du formulaire : les valeurs
//  en texte, les cases cochées comme sur le papier. Rien n'est à saisir. Un
//  champ ne s'ouvre à la saisie que si le système ne peut pas le savoir (Betra,
//  téléphone : facultatifs) ou s'il manque ; l'adresse e-mail vient du compte ; « Angaben ändern » ouvre
//  tout le reste. Chaque ligne se copie (pour le SiPla-Workflow), l'ensemble
//  sort en PDF.
//
//  Le calcul : faAbschnitt1.js. Le PDF : faAbschnitt1Pdf.js. Les saisies vont
//  dans UN champ du dossier : optionen.faAbschnitt1. Monté seulement quand la
//  clé `projektierung:fa_abschnitt1` est allumée.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import SignaturPad from "../../../components/SignaturPad.jsx";
import { FA1_TEXT_MAX, FA1_UNTERSCHRIFT_MAX, FA1_UNTERSCHRIFT_ZEILEN, faAbschnitt1, faAbschnitt1Setzen, faAbschnitt1Text, faAbschnitt1UnterschriftSetzen } from "../faAbschnitt1.js";
import { signaturKlein } from "../unterschrift.js";
import { kontoEmailLesen } from "../kontoEmail.js";
import { telefonGemerkt, telefonMerken } from "../faTelefon.js";
import { abschnitt1OffenAn, abschnitt1UnterschriftAn, faTelefonMerkenAn } from "../schalter.js";
import { faAbschnitt1Pdf } from "../faAbschnitt1Pdf.js";
import { dateiSpeichern } from "../ergebnis.js";
import { inZwischenablage } from "../zwischenablage.js";

const HERKUNFT_WORT = Object.freeze({
  sipla: "aus dem Sicherungsplan", vorgabe: "Vorgabe des Hauses", eingabe: "bitte eintragen", konto: "aus Ihrem Konto", eigen: "von Hand geändert",
  gemerkt: "zuletzt von Ihnen eingetragen",
  heute: "heutiges Datum, änderbar", unterschrift: "Datum der Unterschrift, änderbar",
});
/** Ce que le plan ne dit pas et que le formulaire n'exige pas : le système ne le remplit pas, personne n'y est obligé. */
const FREIWILLIG = "freiwillig · steht nicht im Sicherungsplan";
const herkunftWort = (f) => (f.frei && f.herkunft === "eingabe" ? FREIWILLIG : HERKUNFT_WORT[f.herkunft] || "");

const wachsen = (el) => { if (el && el.style) { el.style.height = "auto"; el.style.height = `${el.scrollHeight + 2}px`; } };

export function Feld({ f, gesperrt, onWert }) {
  const anker = `projektierung-fa1-feld-${f.id}`;
  if (Array.isArray(f.wahl)) {
    return (
      <div className="pj-fa1-wahl" role="group" aria-label={tt(f.titel)} data-anker={anker} data-wert={f.wert}>
        {f.wahl.map((w) => (
          <button key={w} type="button" className="pj-knopf wahl" aria-pressed={f.wert === w} disabled={gesperrt} title={gesperrt ? tt("Ein archiviertes Dossier wird nicht mehr geändert.") : ""}
            data-anker={`${anker}-${w === f.wahl[0] ? "a" : "b"}`} onClick={() => { if (f.wert !== w) onWert(w); }}>{tt(w)}</button>))}
      </div>
    );
  }
  const start = f.wert || "";
  const fertig = (e) => { const neu = e.target.value.replace(/\s+/g, " ").trim(); if (neu !== start && onWert(neu) === false) e.target.value = start; };
  // Un champ qui grandit avec son texte : sur un téléphone, une adresse ou une durée se lit en entier.
  return (
    <textarea key={start} ref={wachsen} className="inp pj-fa1-text" rows={1} maxLength={FA1_TEXT_MAX} data-anker={anker} defaultValue={start} disabled={gesperrt} aria-label={tt(f.titel)}
      onInput={(e) => wachsen(e.currentTarget)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }} onBlur={fertig} />
  );
}

/** La valeur remplie par le système, telle que sur le formulaire : un texte, ou les cases dont l'une est cochée. */
export function Wert({ f }) {
  const anker = `projektierung-fa1-feld-${f.id}`;
  if (Array.isArray(f.wahl)) {
    return (
      <div className="pj-fa1-kreuze" role="group" aria-label={`${tt(f.titel)}: ${f.wert ? tt(f.wert) : "—"}`} data-anker={anker} data-wert={f.wert} data-lesen="ja">
        {f.wahl.map((w) => (
          <span key={w} className="pj-fa1-kreuz" data-an={f.wert === w ? "ja" : "nein"}><span className="pj-fa1-kasten" aria-hidden="true" />{tt(w)}</span>))}
      </div>
    );
  }
  return <span className="pj-fa1-wert" data-anker={anker} data-lesen="ja">{f.wert || "—"}</span>;
}

/** Le tracé du pad, rogné et réduit jusqu'à tenir dans le dossier (qui borne ses champs libres). */
async function signaturPassend(strich) {
  let bild = strich;
  for (const breite of [360, 280, 200, 140, 100]) {
    bild = await signaturKlein(strich, breite);
    if (bild && bild.length <= FA1_UNTERSCHRIFT_MAX) return bild;
  }
  return bild;
}

/** La ligne « Unterschrift » : on signe au doigt ou à la souris, comme pour les Leistungsnachweise. */
export function Signatur({ unterschrift, gesperrt, onSetzen }) {
  const [offen, setOffen] = useState(false);
  const [strich, setStrich] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const u = unterschrift || null;
  const grund = gesperrt ? tt("Ein archiviertes Dossier wird nicht mehr geändert.") : "";
  const uebernehmen = async () => {
    if (!strich || laeuft) return;
    setLaeuft(true);
    const ok = await onSetzen(await signaturPassend(strich));
    setLaeuft(false);
    if (ok !== false) { setOffen(false); setStrich(null); }
  };
  return (
    <div className="pj-fa1-zeile pj-fa1-signatur" data-anker="projektierung-fa1-unterschrift" data-unterschrieben={u ? "ja" : "nein"}>
      <div className="pj-fa1-label">
        <span>{tt("Unterschrift")}</span>
        <span className="pj-fa1-leise">{u ? `${tt("Unterschrieben")}${u.datumText ? ` ${tt("am")} ${u.datumText}` : ""}` : tt("bitte unterschreiben")}</span>
      </div>
      <div className="pj-fa1-zeichen">
        {u && !offen && <div className="pj-us-bild" data-anker="projektierung-fa1-unterschrift-bild"><img src={u.bild} alt={tt("Unterschrift")} /></div>}
        {!u && !offen && <span className="pj-fa1-leise">{tt("Noch nicht unterschrieben. Im PDF bleibt die Unterschrift leer.")}</span>}
        {offen && <div className="pj-us-pad" data-anker="projektierung-fa1-unterschrift-pad">
          <span className="pj-fa1-leise">{tt("Bitte hier mit dem Finger oder der Maus unterschreiben.")}</span>
          <SignaturPad onChange={setStrich} height={150} />
        </div>}
        <div className="pj-us-gesten">
          {!offen && <button type="button" className={u ? "pj-knopf" : "btn-prim pj-haupt"} data-anker="projektierung-fa1-unterschrift-oeffnen" disabled={gesperrt} title={grund}
            onClick={() => { setStrich(null); setOffen(true); }}>{u ? tt("Neu unterschreiben") : tt("Unterschreiben")}</button>}
          {!offen && u && <button type="button" className="pj-knopf" data-anker="projektierung-fa1-unterschrift-entfernen" disabled={gesperrt} title={grund} onClick={() => onSetzen(null)}>{tt("Unterschrift entfernen")}</button>}
          {offen && <button type="button" className="btn-prim pj-haupt" data-anker="projektierung-fa1-unterschrift-uebernehmen" disabled={!strich || laeuft}
            title={laeuft ? tt("Die Unterschrift wird gerade übernommen.") : !strich ? tt("Erst im Feld unterschreiben, dann übernehmen.") : ""} onClick={uebernehmen}>{tt("Unterschrift übernehmen")}</button>}
          {offen && <button type="button" className="pj-knopf" data-anker="projektierung-fa1-unterschrift-abbrechen" onClick={() => { setOffen(false); setStrich(null); }}>{tt("Abbrechen")}</button>}
        </div>
      </div>
    </div>
  );
}

export default function FaAbschnitt1({ plan, modell, optionen, setzen, heute, akteurName, akteurEmail, nurLesen, toast, onZiel }) {
  const eingaben = useMemo(() => ((optionen || {}).faAbschnitt1 && typeof optionen.faAbschnitt1 === "object" ? optionen.faAbschnitt1 : {}), [optionen]);
  const [gleis, setGleis] = useState(null);
  const [kopiert, setKopiert] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [aendern, setAendern] = useState(false);
  // L'adresse du compte connecté, lue une fois dans la session : le système remplit aussi la ligne « E-Mail-Adresse ».
  const [kontoEmail, setKontoEmail] = useState("");
  useEffect(() => {
    let lebt = true;
    kontoEmailLesen().then((mail) => { if (lebt) setKontoEmail(mail); });
    return () => { lebt = false; };
  }, []);
  const email = akteurEmail || kontoEmail;
  // Le téléphone tapé une fois, retenu sur l'appareil pour ce compte (clé projektierung:fa_telefon_merken) ; `gemerktStand` relit après une saisie.
  const merken = faTelefonMerkenAn();
  const [gemerktStand, setGemerktStand] = useState(0);
  const telefon = useMemo(() => (merken && gemerktStand >= 0 ? telefonGemerkt(email) : ""), [merken, email, gemerktStand]);
  // Clé projektierung:abschnitt1_unterschrift : nom, téléphone, e-mail et date se tapent directement ; la date va au PDF.
  const unterschriftZeilen = abschnitt1UnterschriftAn();
  const a1 = useMemo(() => faAbschnitt1(modell || null, plan || null, eingaben, { gleis, akteurName, akteurEmail: email, akteurTelefon: telefon, ...(unterschriftZeilen ? { mitDatum: true, heute: heute || berlinTag(new Date()) } : {}), ohneVorgaben: abschnitt1OffenAn() }), [modell, plan, eingaben, gleis, akteurName, email, telefon, unterschriftZeilen, heute]);
  const fest = Boolean(nurLesen) || typeof setzen !== "function";

  if (!a1.noetig) {
    return (
      <section className="sec" data-anker="projektierung-fa1" data-noetig="nein">
        <div className="sec-h"><span className="sec-t">{tt("ABSCHNITT 1 · AUF- UND ABBAU FESTE ABSPERRUNG")}</span></div>
        <div className="sec-b"><p className="pj-fa1-satz">{tt("Dieser Sicherungsplan legt keine Feste Absperrung fest. Ein Abschnitt 1 für den Auf- und Abbau ist nicht nötig.")}</p></div>
      </section>
    );
  }

  const wertSetzen = (f, text) => {
    if (fest) return false;
    const r = faAbschnitt1Setzen(eingaben, a1.gleis, f.id, text, f.vorschlag);
    if (r.fehler) { if (toast) toast(tt(r.fehler === "datum_ungueltig" ? "Das Datum ist nicht lesbar, bitte so eintragen: 19.11.2026." : "Diese Angabe ist zu lang und wurde nicht übernommen.")); return false; }
    const ok = setzen("faAbschnitt1", r.eingaben || undefined);
    // Le téléphone se retient au moment où il est saisi ; la ligne vidée l'oublie.
    if (ok !== false && merken && f.id === "telefon" && telefonMerken(email, text)) setGemerktStand((n) => n + 1);
    return ok;
  };
  const zurueck = () => {
    if (fest) return;
    const rest = { ...eingaben };
    delete rest[a1.gleis];
    setzen("faAbschnitt1", Object.keys(rest).length ? rest : undefined);
  };
  const unterschreiben = (bild) => {
    if (fest) return false;
    const r = faAbschnitt1UnterschriftSetzen(eingaben, { bild, datum: bild ? heute || berlinTag(new Date()) : null });
    if (r.fehler) { if (toast) toast(tt("Die Unterschrift konnte nicht übernommen werden. Bitte noch einmal unterschreiben.")); return false; }
    return setzen("faAbschnitt1", r.eingaben || undefined);
  };
  const kopieren = async (schluessel, text) => {
    const ok = await inZwischenablage(text);
    if (!ok) { if (toast) toast(tt("Kopieren ist in diesem Browser nicht möglich.")); return; }
    setKopiert(schluessel);
    setTimeout(() => setKopiert((k) => (k === schluessel ? null : k)), 1600);
  };
  const pdf = async () => {
    if (laeuft) return;
    setLaeuft(true);
    try {
      const pdfLib = await import("pdf-lib");
      const r = await faAbschnitt1Pdf(pdfLib, a1);
      dateiSpeichern(r.bytes, `Abschnitt1_FA_${a1.nummer || "Sicherungsplan"}.pdf`);
    } catch { if (toast) toast(tt("Das PDF konnte nicht erstellt werden.")); }
    setLaeuft(false);
  };

  const gruppen = [];
  for (const f of a1.felder) {
    const letzte = gruppen[gruppen.length - 1];
    if (letzte && letzte.titel === f.gruppe) letzte.felder.push(f); else gruppen.push({ titel: f.gruppe, felder: [f] });
  }
  const offen = a1.felder.filter((f) => a1.offen.includes(f.id));
  const freiwillig = a1.felder.filter((f) => f.frei && !f.wert);
  // Une ligne s'ouvre à la saisie quand le système ne peut pas la remplir ou qu'elle manque ; « Angaben ändern » ouvre les autres.
  // Clé projektierung:abschnitt1_offen : tout est ouvert, « Angaben ändern » n'a plus d'objet.
  const allesOffen = abschnitt1OffenAn();
  const zuSchreiben = (f) => !fest && (allesOffen || aendern || (unterschriftZeilen && FA1_UNTERSCHRIFT_ZEILEN.includes(f.id)) || !f.wert || f.herkunft === "eingabe" || (f.frei && f.herkunft === "eigen"));
  const grundFest = tt("Ein archiviertes Dossier wird nicht mehr geändert.");
  const aktuell = a1.gleise.find((g) => g.gleis === a1.gleis);

  return (
    <section className="sec" data-anker="projektierung-fa1" data-noetig="ja" data-gleis={a1.gleis} data-offen={offen.length} data-geaendert={a1.geaendert}>
      <div className="sec-h"><span className="sec-t">{tt("ABSCHNITT 1 · AUF- UND ABBAU FESTE ABSPERRUNG")}</span></div>
      <div className="sec-b pj-fa1">
        <div className="pj-fa1-kopf">
          <p className="pj-fa1-satz">
            {tt("Für den Auf- und Abbau der Festen Absperrung stellt das Haus einen eigenen Sicherungsplan. Seinen Abschnitt 1 hat das System ausgefüllt, aus dem Sicherungsplan")}{" "}<b>{a1.nummer || "—"}</b>{". "}
            {tt("Sie müssen nichts eintragen: prüfen, ganz unten unterschreiben, als PDF ausgeben. Jede Angabe lässt sich einzeln kopieren, zum Eintragen in den SiPla-Workflow; das PDF hat die Form des Sicherungsplans.")}
            {allesOffen && <>{" "}<span data-anker="projektierung-fa1-offen-satz">{tt("Jede Angabe ist ein Vorschlag: sie lässt sich direkt in ihrem Feld ändern, je nach Lage vor Ort.")}</span></>}
          </p>
          {a1.gleise.length > 1 && (
            <div className="pj-fa1-gleise" role="group" aria-label={tt("Feste Absperrung am Gleis")}>
              <span className="pj-fa1-leise">{tt("Feste Absperrung am Gleis")}</span>
              {a1.gleise.map((g) => (
                <button key={g.gleis} type="button" className="pj-knopf wahl" aria-pressed={g.gleis === a1.gleis} data-anker={`projektierung-fa1-gleis-${g.gleis}`} onClick={() => setGleis(g.gleis)}>{g.kurz}</button>))}
            </div>)}
          <div className="pj-fa1-gesten no-print">
            <button type="button" className="btn-prim pj-haupt" data-anker="projektierung-fa1-pdf" disabled={laeuft} title={laeuft ? tt("Das PDF wird gerade erstellt.") : ""} onClick={pdf}>{tt("Abschnitt 1 als PDF")}</button>
            <button type="button" className="pj-knopf wahl" data-anker="projektierung-fa1-alles-kopieren" onClick={() => kopieren("alles", faAbschnitt1Text(a1))}>{kopiert === "alles" ? tt("Kopiert") : tt("Alles kopieren")}</button>
            {!allesOffen && <button type="button" className="pj-knopf wahl" data-anker="projektierung-fa1-aendern" aria-pressed={aendern && !fest} disabled={fest} title={fest ? grundFest : ""}
              onClick={() => setAendern((x) => !x)}>{aendern && !fest ? tt("Ändern beenden") : tt("Angaben ändern")}</button>}
            {a1.geaendert > 0 && <button type="button" className="pj-knopf wahl" data-anker="projektierung-fa1-zurueck" disabled={fest} title={fest ? grundFest : ""} onClick={zurueck}>{tt("Vorschlag wiederherstellen")}</button>}
          </div>
          <p className="pj-fa1-stand" data-anker="projektierung-fa1-stand">
            {offen.length === 0
              ? tt("Alle Pflichtangaben sind ausgefüllt.")
              : <><b>{offen.length === 1 ? tt("1 Angabe fehlt noch") : `${offen.length} ${tt("Angaben fehlen noch")}`}</b>{": "}{offen.map((f) => tt(f.titel)).join(", ")}{"."}</>}
            {aktuell ? <>{" "}{tt("Abgesperrt wird zum")}{" "}{aktuell.kurz}{"."}</> : null}
            {freiwillig.length > 0 && <>{" "}<span data-anker="projektierung-fa1-freiwillig">{tt("Nicht im Sicherungsplan und freiwillig")}{": "}{freiwillig.map((f) => tt(f.titel).replace(/\.$/, "")).join(", ")}{"."}</span></>}
          </p>
        </div>

        {gruppen.map((g) => (
          <div key={g.titel} className="pj-fa1-gruppe" data-anker="projektierung-fa1-gruppe">
            <h3 className="pj-fa1-titel">{tt(g.titel)}</h3>
            {g.felder.map((f) => (
              <div key={f.id} className="pj-fa1-zeile" data-anker={`projektierung-fa1-zeile-${f.id}`} data-herkunft={f.herkunft} data-leer={f.wert ? "nein" : "ja"} data-pflicht={f.frei ? "nein" : "ja"}>
                <div className="pj-fa1-label">
                  <span>{tt(f.titel)}</span>
                  <span className="pj-fa1-leise">{tt(herkunftWort(f))}</span>
                </div>
                {zuSchreiben(f) ? <Feld f={f} gesperrt={fest} onWert={(text) => wertSetzen(f, text)} /> : <Wert f={f} />}
                <button type="button" className="pj-knopf wahl klein pj-fa1-kopie" data-anker={`projektierung-fa1-kopieren-${f.id}`} disabled={!f.wert}
                  title={f.wert ? "" : tt("Diese Angabe ist noch leer.")} aria-label={`${tt(f.titel)}: ${tt("Kopieren")}`} onClick={() => kopieren(f.id, f.wert)}>{kopiert === f.id ? tt("Kopiert") : tt("Kopieren")}</button>
              </div>))}
            {g === gruppen[gruppen.length - 1] && <Signatur unterschrift={a1.unterschrift} gesperrt={fest} onSetzen={unterschreiben} />}
          </div>))}

        {/* sans Projektierung de la Feste Absperrung (plan.faGleise), la fonction « Feste Absperrung » n'existe pas : pas de renvoi */}
        {typeof onZiel === "function" && !(plan && Array.isArray(plan.faGleise)) && (
          <div className="pj-fa1-fuss no-print">
            <span className="pj-fa1-leise">{tt("Länge, System und Material der Festen Absperrung stehen in der Funktion Feste Absperrung.")}</span>
            <button type="button" className="pj-knopf" data-anker="projektierung-fa1-zur-fa" onClick={() => onZiel("fa")}>{tt("Feste Absperrung öffnen")}</button>
          </div>)}
      </div>
    </section>
  );
}
