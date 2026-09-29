// ============================================================
//  DokumentAnsicht — 29.09.2026 · F4, écran n°4 de la section 5 du concept :
//  « aperçu, PDF à télécharger et imprimer, liste à compléter, versions
//  chaînées, dépôt du retour signé, rapprochement ».
//
//  IL VIT DANS LE BAUSTELLEN-POSTFACH, pas ailleurs (F4 : « jamais dans un
//  stockage parallèle »). D'où sa place dans `modules/dateien/components/`,
//  à côté de `BaustellenPostfach.jsx`.
//
//  ============================================================
//  L'APERÇU N'EST PAS UNE IMAGE DU PDF — C'EST LE MÊME TEXTE.
//
//  Il serait tentant de rendre le PDF puis de l'afficher : ce serait deux
//  moteurs pour une vérité (le défaut que `baueDokument` a fermé le 11.09 pour
//  les exports premium). Ici, l'écran et le papier lisent la MÊME règle —
//  `feldText(dok, feld)` de `lib/dokument/objekt.js` — et le MÊME gabarit.
//  Ce qui est ambre à l'écran est ambre sur la feuille, et dit le même mot :
//  « zu ergänzen ».
//
//  ============================================================
//  CE QUE CET ÉCRAN NE FAIT PAS.
//
//  · Il ne coche aucune case, ne pose aucune signature, n'écrit aucune date
//    « déduite ». Le dépôt du retour est un FICHIER que quelqu'un a signé
//    ailleurs ; l'écran le range, il ne le fabrique pas.
//  · Il ne décide pas seul de « unterschrieben » : c'est un geste humain,
//    offert seulement quand une pièce de retour est là — sinon le bouton
//    n'existe pas, plutôt que d'exister et de refuser (audit des gestes morts).
//  · Il ne tait aucun refus. Chaque porte de `ablage.js` rend `{ refus }` avec
//    son motif ; l'écran l'affiche tel quel (« un refus exige son motif »,
//    09.08) au lieu du « Speichern fehlgeschlagen » qui ne dit rien.
//
//  CHARTE 4B : classes déclarées dans `src/styles.js` (préfixe `.dka-`),
//  aucune couleur en dur, aucun `!important`, une colonne sous 430 px, cibles
//  de 44 px, mode sombre complet. Chaque texte passe par `tt()` (cinq langues).
// ============================================================
import { useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { clean } from "../../../lib/format.js";
import { berlinDatum } from "../../../lib/dates.js";
import { prepFile } from "../../../lib/files.js";
import {
  ZU_ERGAENZEN_TEXT, feldText, offeneErgaenzungen, offenePflicht,
  istEingefroren, uebergangPruefen,
  DOKUMENT_ZUSTAENDE, Z_GESENDET, Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT,
} from "../../../lib/dokument/objekt.js";
import { normGabarit } from "../../../lib/dokument/pdf.js";

/** La pastille d'état. UN STATUT SE LIT DANS SA PASTILLE, jamais dans la
 *  couleur d'un bouton (charte 4B point 6, faux vert du pictogramme mesuré). */
const ZUSTAND_CHIP = {
  "Entwurf": "slate",
  "zu ergänzen": "amber",
  "gesendet": "blue",
  "zurück erhalten": "blue",
  "unterschrieben": "green",
  "abgelehnt": "red",
  "archiviert": "slate",
};
const chipVon = (z) => ZUSTAND_CHIP[z] || "slate";

export default function DokumentAnsicht({
  dokument, kette = [], gabarit, darfSchreiben = false, akteur = "",
  onVersion, onExport, onDrucken, onRueckgabe, onZustand, onNeueVersion,
  onSchliessen, toast,
}) {
  const [laeuft, setLaeuft] = useState(false);
  const [refusText, setRefusText] = useState("");
  const dateiRef = useRef(null);

  const G = useMemo(() => normGabarit(gabarit), [gabarit]);
  const offen = useMemo(() => offeneErgaenzungen(dokument), [dokument]);
  const pflicht = useMemo(() => offenePflicht(dokument), [dokument]);

  if (!dokument || !G) return null;
  const d = dokument;
  const eingefroren = istEingefroren(d);
  const hatRueckgabe = !!(d.rueckgabe && d.rueckgabe.dateiId);

  // Un refus remonté par une porte s'AFFICHE. `null` = pas de refus.
  const melde = (r) => {
    if (r && r.refus) { setRefusText(r.refus.text || ""); return true; }
    setRefusText("");
    return false;
  };

  const mitLauf = async (fn) => {
    setLaeuft(true);
    try { return await fn(); }
    catch (e) { toast && toast(tt((e && e.message) || "Aktion fehlgeschlagen"), "err"); return null; }
    finally { setLaeuft(false); }
  };

  const exportieren = () => mitLauf(async () => {
    const r = onExport && await onExport(d.id);
    if (melde(r)) return;
    // Un débordement MESURÉ se dit — il ne se découvre pas chez le destinataire.
    if (r && r.plan && r.plan.ueberlaeufe && r.plan.ueberlaeufe.length) {
      toast && toast(tt("PDF erstellt — aber Text läuft über. Bitte die gemeldeten Felder kürzen."), "warn");
      return;
    }
    toast && toast(tt("PDF erstellt."));
  });

  const drucken = () => mitLauf(async () => { melde(onDrucken && await onDrucken(d.id)); });

  const dateiGewaehlt = async (ev) => {
    const f = ev && ev.target && ev.target.files && ev.target.files[0];
    if (ev && ev.target) ev.target.value = "";
    if (!f) return;
    await mitLauf(async () => {
      const datei = await prepFile(f);
      const r = onRueckgabe && await onRueckgabe(d.id, {
        datei, woche: clean(d.zeitraum && d.zeitraum.woche), version: d.version, von: akteur,
      });
      if (melde(r)) return;
      toast && toast(tt("Rückgabe hinterlegt — dem Dokument, der Woche und der Version zugeordnet."));
    });
  };

  // `frageTitel` arrive DÉJÀ traduit, depuis le bouton qui l'appelle. Une
  // chaîne allemande nue qui voyage en paramètre et ne rencontre `tt()` que
  // plus bas est invisible au garde des cinq langues : il ne voit que les
  // `tt("…")` littéraux. Le banc de la livraison l'a mesuré sur « Rückgabe als
  // unterschrieben anerkennen ». Traduire au point d'appel rend la phrase
  // visible à qui la cherche, et ne change rien au moment du rendu.
  const zustandSetzen = (nach, frageTitel) => mitLauf(async () => {
    // Le refus est JUGÉ avant le clic : un bouton qui ouvre une question dont
    // la réponse est « non » fait perdre un geste (n°… « un bouton qui ouvre
    // une question », 24.09).
    const nein = uebergangPruefen(d.zustand, nach, d);
    if (nein) { setRefusText(nein.text); return; }
    const a = await frage({ titel: frageTitel, text: tt("Das wird im Verlauf festgehalten."), okLabel: tt("Bestätigen") });
    if (!a || !a.ok) return;
    melde(onZustand && await onZustand(d.id, nach, { grund: clean(a.text), von: akteur }));
  });

  const neueVersion = () => mitLauf(async () => {
    const a = await frage({
      titel: tt("Neue Version anlegen"),
      text: tt("Die bestehende Version bleibt unverändert erhalten und wird mit der neuen verkettet."),
      eingabe: { label: tt("Grund"), platzhalter: tt("z. B. Korrektur nach Rückmeldung") },
      okLabel: tt("Version anlegen"),
    });
    if (!a || !a.ok) return;
    melde(onNeueVersion && await onNeueVersion(d.id, { grund: clean(a.text), von: akteur }));
  });

  // ---- l'aperçu : le même texte que la feuille ----
  const kopfZellen = G.kopf || [];
  const abschnitte = G.abschnitte || [];

  return (
    <div className="dka" data-testid="dokument-ansicht" data-anker="dokument.schirm">
      <div className="dka-kopf" data-anker="dokument.kopf">
        <div className="dka-titel">
          <b>{tt(G.titel)}</b>
          <span className={"wchip " + chipVon(d.zustand)} data-testid="dka-zustand">{tt(d.zustand)}</span>
        </div>
        <div className="dka-meta">
          <span>{tt("Vorlage")} {G.version || tt(ZU_ERGAENZEN_TEXT)}</span>
          <span>{tt("Version")} {d.version}</span>
          {d.akte && <span>{clean(d.akte)}</span>}
          {d.erstelltAm && <span>{berlinDatum(d.erstelltAm)}</span>}
        </div>
        {onSchliessen &&
          <button className="dka-x" onClick={() => onSchliessen()} data-anker="dokument.schliessen"
            aria-label={tt("Schließen")} title={tt("Schließen")}>{tt("×")}</button>}
      </div>

      {refusText &&
        <div className="dka-refus" role="alert" data-testid="dka-refus" data-anker="dokument.refus">{tt(refusText)}</div>}

      {/* ---- les gestes. Un geste impossible n'est pas affiché grisé : il
              n'est pas là. Un geste possible dit ce qu'il fait. ---- */}
      <div className="dka-akt" data-anker="dokument.aktionen">
        <button className="btn-ghost" disabled={laeuft} onClick={exportieren}
          data-anker="dokument.pdf" data-testid="dka-pdf">📄 {tt("PDF erzeugen")}</button>
        <button className="btn-ghost" disabled={laeuft} onClick={drucken}
          data-anker="dokument.drucken" data-testid="dka-drucken">🖨 {tt("Drucken")}</button>
        {darfSchreiben && !eingefroren && d.zustand !== Z_GESENDET &&
          <button className="btn-ghost" disabled={laeuft} data-anker="dokument.versenden" data-testid="dka-senden"
            onClick={() => zustandSetzen(Z_GESENDET, tt("Dokument versenden"))}>
            📨 {tt("Versenden")}</button>}
        {darfSchreiben && hatRueckgabe && d.zustand !== Z_UNTERSCHRIEBEN &&
          <button className="btn-prim" disabled={laeuft} data-anker="dokument.unterschrieben" data-testid="dka-unterschrieben"
            onClick={() => zustandSetzen(Z_UNTERSCHRIEBEN, tt("Rückgabe als unterschrieben anerkennen"))}>
            ✓ {tt("Als unterschrieben anerkennen")}</button>}
        {darfSchreiben && d.zustand === Z_GESENDET &&
          <button className="btn-ghost" disabled={laeuft} data-anker="dokument.abgelehnt" data-testid="dka-abgelehnt"
            onClick={() => zustandSetzen(Z_ABGELEHNT, tt("Dokument wurde abgelehnt"))}>
            ✕ {tt("Ablehnung erfassen")}</button>}
        {darfSchreiben && eingefroren &&
          <button className="btn-ghost" disabled={laeuft} data-anker="dokument.neue-version" data-testid="dka-neue-version"
            onClick={neueVersion}>＋ {tt("Neue Version anlegen")}</button>}
      </div>

      {eingefroren &&
        <div className="dka-hinweis">
          {tt("Dieses Dokument ist abgeschlossen. Es wird nicht überschrieben — eine Korrektur entsteht als neue, verkettete Version.")}
        </div>}

      {/* ---- ce qu'il manque, AVANT l'aperçu : on ne découvre pas un trou
              après avoir lu deux pages ---- */}
      <section className="dka-block" data-anker="dokument.offen">
        <h4>{tt("Noch zu ergänzen")}{offen.length ? " · " + offen.length : ""}</h4>
        {!offen.length &&
          <p className="dka-leer">{tt("Nichts offen — alle Angaben dieser Vorlage sind belegt.")}</p>}
        {!!offen.length &&
          <ul className="dka-liste" data-testid="dka-offen">
            {offen.map((o) => (
              <li key={o.feld + "|" + o.label} className={o.pflicht ? "dka-pflicht" : ""}>
                <span className="dka-e-label">{tt(o.label)}</span>
                {o.pflicht && <span className="wchip red">{tt("Pflicht")}</span>}
                {o.grund && <span className="dka-e-grund">{tt(o.grund)}</span>}
              </li>
            ))}
          </ul>}
        {!!pflicht.length &&
          <p className="dka-warn">{tt("Solange Pflichtangaben fehlen, geht das Dokument nicht hinaus.")}</p>}
      </section>

      {/* ---- l'aperçu ---- */}
      <section className="dka-block" data-anker="dokument.vorschau">
        <h4>{tt("Vorschau")}</h4>
        {!!kopfZellen.length &&
          <div className="dka-gitter" data-testid="dka-kopf">
            {kopfZellen.map((k) => {
              const w = feldText(d, k.feld);
              return (
                <div className="dka-zeile" key={"k-" + k.feld}>
                  <span className="dka-label">{tt(k.label || k.feld)}</span>
                  <span className={"dka-wert" + (w === ZU_ERGAENZEN_TEXT ? " offen" : "")}>{tt(w)}</span>
                </div>
              );
            })}
          </div>}
        {abschnitte.map((a, i) => (
          <div className="dka-abschnitt" key={"a-" + i}>
            {a.titel && <h5>{tt(a.titel)}</h5>}
            {a.art === "felder" &&
              <div className="dka-gitter">
                {(a.felder || []).map((f) => {
                  const w = feldText(d, f.feld);
                  return (
                    <div className="dka-zeile" key={"f-" + f.feld}>
                      <span className="dka-label">{tt(f.label || f.feld)}</span>
                      <span className={"dka-wert" + (w === ZU_ERGAENZEN_TEXT ? " offen" : "")}>{tt(w)}</span>
                    </div>
                  );
                })}
              </div>}
            {a.art === "kaesten" &&
              <ul className="dka-kaesten">
                {(a.zeilen || []).map((z) => (
                  <li key={"z-" + z.nr + z.label}>
                    {/* La case se dessine VIDE. Aucun OK n'est fabriqué. */}
                    <span className="dka-box" aria-hidden="true" />
                    {z.nr && <span className="dka-nr">{z.nr}</span>}
                    <span>{tt(z.label)}</span>
                  </li>
                ))}
              </ul>}
            {a.art === "tabelle" && (() => {
              const roh = d.tabellen ? d.tabellen[a.tabelle] : undefined;
              const spalten = (a.spalten || []).filter(Boolean);
              const zeilen = Array.isArray(roh) ? roh : [];
              return (
                <div className="dka-tab-wrap">
                  <table className="dka-tab">
                    <thead><tr>{spalten.map((c) => <th key={"c-" + c.feld}>{tt(c.label)}</th>)}</tr></thead>
                    <tbody>
                      {!zeilen.length &&
                        <tr><td colSpan={spalten.length || 1} className={roh == null ? "dka-wert offen" : ""}>
                          {/* `null` (jamais alimenté) et `[]` (alimenté, vide)
                              ne disent pas la même chose — l'écran non plus. */}
                          {roh == null ? tt(ZU_ERGAENZEN_TEXT) : tt("Keine Zeilen")}
                        </td></tr>}
                      {zeilen.map((r, ri) => (
                        <tr key={"r-" + ri}>
                          {spalten.map((c) => {
                            const v = r && typeof r === "object" ? r[c.feld] : null;
                            const leer = v == null || v === "";
                            return <td key={"rc-" + c.feld} className={leer ? "dka-wert offen" : ""}>
                              {leer ? tt(ZU_ERGAENZEN_TEXT) : String(v)}</td>;
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })()}
            {a.art === "hinweis" && <p className="dka-hinweis">{tt(a.text)}</p>}
          </div>
        ))}
        {!!(G.unterschriften || []).length &&
          <div className="dka-sign" data-testid="dka-sign">
            {(G.unterschriften || []).map((u, i) => (
              <div className="dka-sign-f" key={"u-" + i}>
                <span className="dka-sign-linie" aria-hidden="true" />
                <small>{tt(u.label)}</small>
              </div>
            ))}
            <p className="dka-leer">{tt("Unterschriftsfelder bleiben leer — die App unterschreibt nicht.")}</p>
          </div>}
      </section>

      {/* ---- le retour signé, et son rapprochement ---- */}
      <section className="dka-block" data-anker="dokument.rueckgabe">
        <h4>{tt("Unterschriebene Rückgabe")}</h4>
        {hatRueckgabe &&
          <div className="dka-rueck" data-testid="dka-rueckgabe">
            <span className="wchip green">{tt("hinterlegt")}</span>
            <span>{clean(d.rueckgabe.name) || tt("Datei")}</span>
            <span className="dka-e-grund">
              {tt("Version")} {d.rueckgabe.version}
              {d.rueckgabe.woche ? " · " + tt("KW") + " " + clean(d.rueckgabe.woche) : ""}
              {d.rueckgabe.am ? " · " + berlinDatum(d.rueckgabe.am) : ""}
            </span>
          </div>}
        {!hatRueckgabe &&
          <p className="dka-leer">{tt("Noch keine Rückgabe hinterlegt. Die App erzeugt keine Unterschrift — die unterschriebene Datei wird hier abgelegt.")}</p>}
        {darfSchreiben && !eingefroren &&
          <>
            <button className="btn-ghost dka-upload" disabled={laeuft} data-anker="dokument.rueckgabe-waehlen" data-testid="dka-rueckgabe-waehlen"
              onClick={() => dateiRef.current && dateiRef.current.click()}>
              📎 {tt("Unterschriebene Datei hinterlegen")}</button>
            <input ref={dateiRef} type="file" className="dka-datei" onChange={dateiGewaehlt}
              accept="image/*,application/pdf" data-testid="dka-rueckgabe-datei" />
            <p className="dka-leer">
              {tt("Die Datei wird diesem Dokument, dieser Woche und dieser Version zugeordnet.")}</p>
          </>}
      </section>

      {/* ---- les versions chaînées ---- */}
      <section className="dka-block" data-anker="dokument.versionen">
        <h4>{tt("Versionen")}</h4>
        <ol className="dka-versionen" data-testid="dka-versionen">
          {(kette.length ? kette : [d]).map((v) => (
            <li key={v.id} className={"dka-version" + (v.id === d.id ? " aktuell" : "")}>
              <button className="dka-v-btn" onClick={() => onVersion && onVersion(v.id)}
                data-anker="dokument.version-oeffnen" data-testid={"dka-version-" + v.version}>
                <b>{tt("Version")} {v.version}</b>
                <span className={"wchip " + chipVon(v.zustand)}>{tt(v.zustand)}</span>
                {v.erstelltAm && <span className="dka-e-grund">{berlinDatum(v.erstelltAm)}</span>}
                {v.vorgaenger && <span className="dka-e-grund">{tt("folgt auf Version")} {v.version - 1}</span>}
              </button>
            </li>
          ))}
        </ol>
      </section>

      {/* ---- la trace des états, pour que rien ne s'explique tout seul ---- */}
      {!!(d.verlauf || []).length &&
        <section className="dka-block" data-anker="dokument.verlauf">
          <h4>{tt("Verlauf dieses Dokuments")}</h4>
          <ul className="dka-liste">
            {d.verlauf.map((s, i) => (
              <li key={"s-" + i}>
                <span className="dka-e-label">
                  {s.von ? tt(s.von) + " → " : ""}{tt(s.nach)}</span>
                {s.am && <span className="dka-e-grund">{berlinDatum(s.am)}</span>}
                {s.wer && <span className="dka-e-grund">{clean(s.wer)}</span>}
                {s.grund && <span className="dka-e-grund">{tt(s.grund)}</span>}
              </li>
            ))}
          </ul>
        </section>}
    </div>
  );
}

/** Les états, exportés pour l'écran qui voudrait un filtre — une seule liste,
 *  celle de `objekt.js`, jamais une copie. */
export { DOKUMENT_ZUSTAENDE, Z_ARCHIVIERT };
