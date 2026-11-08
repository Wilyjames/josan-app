// ============================================================
//  K1-MATERIAL-FIX-2 · 31.10.2026 (Teil B) — DER QR-CODE GEHÖRT ZUM MATERIAL.
//
//  Inhaber, 31.10. ~08:45Z (Koordinator-Auftrag, wörtlich) : « Le QR code,
//  c'est par matériel. Mais s'il advienne que deux matériels ont le même QR
//  code, il fallait que nous soyons capables de erzeugen nous-mêmes le QR
//  code pour un matériel et le changer nous-mêmes. Mais pas un QR code par
//  Baustelle. »
//
//  Drei Bausteine der QR-Verfolgung › Artikel :
//   · QrDoppelte      — die Artikel, die denselben QR-Code tragen, oben, mit
//                       « Neuen QR-Code erzeugen » je Artikel (matCodeKollisionen,
//                       n°287 — eine einzige Autorität) ;
//   · QrCodeAendern   — den Code SELBST wählen (6 Zeichen), geprüft gegen alle
//                       gültigen, abgeleiteten und früheren Codes ;
//   · QrVerlauf       — die früheren Codes des Artikels (sie gelten nicht mehr).
//  Recht : dasselbe wie « Neuen QR-Code erzeugen » (darfSchreiben("material"),
//  die Tür inventarSpeichern mit materialRechtFehler) — kein neues Recht.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { matCodeKollisionen, matArtikelCode, matQrKennung, matQrWunschFehler, matQrWunschNorm, matQrVerlauf, MAT_QR_WUNSCH_FORM } from "../logic.js";

/** Les doublons, nommés là où l'étiquette se fabrique, chacun avec son remède. */
export function QrDoppelte({ inventar = [], darf = false, NeuKnopf = null, knopfProps = {} }) {
  const doppelt = [...matCodeKollisionen(inventar)];
  if (!doppelt.length) return <div className="mat-qr-eindeutig no-print" role="status">✓ {tt("Alle QR-Codes sind eindeutig — jedes Material hat seinen eigenen.")}</div>;
  return (
    <section className="mat-qr-doppelt no-print" role="region" aria-label={tt("Doppelte QR-Codes")}>
      <div className="mat-qr-doppelt-kopf"><span className="mat-qr-doppelt-ico" aria-hidden="true">⚠</span>
        <div><b>{tt("Doppelte QR-Codes")} ({doppelt.length})</b>
          <small>{tt("Diese Materialien tragen denselben QR-Code. Der Scan kann sie nicht unterscheiden — für eines davon einen neuen QR-Code erzeugen oder selbst einen wählen.")}</small></div></div>
      <ul className="mat-qr-doppelt-liste">
        {doppelt.map(([code, arr]) => (
          <li key={code} className="mat-qr-doppelt-zeile">
            <span className="mat-qr-doppelt-code">{code}</span>
            <div className="mat-qr-doppelt-artikel">
              {arr.map((a) => (
                <div key={a.id} className="mat-qr-doppelt-eintrag">
                  <b>{a.name || a.id}</b>
                  {darf && NeuKnopf ? <NeuKnopf artikel={a} mehrdeutig {...knopfProps} /> : null}
                </div>
              ))}
            </div>
          </li>
        ))}
      </ul>
      {!darf && <div className="fns">{tt("Nur wer Material verwalten darf, kann einen QR-Code ändern.")}</div>}
    </section>
  );
}

/** « QR-Code selbst ändern » : un code de 6 signes, choisi à la main. */
export function QrCodeAendern({ artikel, inventar = [], mat, drole, toast = null }) {
  const [offen, setOffen] = useState(false);
  const [wert, setWert] = useState("");
  const [busy, setBusy] = useState(false);
  const fehler = wert ? matQrWunschFehler(wert, artikel, inventar) : "";
  const los = async () => {
    if (busy || !wert || fehler) return;
    setBusy(true);
    try {
      const neu = await mat.inventarSpeichern({ ...artikel, rolle: drole, qrNeu: true, qrErsetzt: matQrKennung(artikel), qrWunsch: matQrWunschNorm(wert) });
      toast && toast(`${tt("QR-Code geändert")}: ${matArtikelCode(neu || artikel)} — ${tt("bitte das neue Etikett drucken")}`);
      setOffen(false); setWert("");
    } catch (e) {
      toast && toast(tt(String((e && e.message) || "Fehler")), "err");
    } finally { setBusy(false); }
  };
  if (!offen) return <button className="linkbtn mat-qr-aendern-knopf" onClick={() => setOffen(true)}>✎ {tt("QR-Code selbst ändern")}</button>;
  return (
    <div className="mat-qr-aendern" role="group" aria-label={tt("QR-Code selbst ändern")}>
      <label className="mat-qr-aendern-feld"><span>{tt("Neuer QR-Code")}</span>
        <span className="mat-qr-aendern-eingabe"><span className="mat-qr-aendern-praefix" aria-hidden="true">M-</span>
          <input value={wert} maxLength={8} autoCapitalize="characters" autoComplete="off" spellCheck={false} inputMode="text"
            placeholder="ABC123" aria-invalid={!!fehler} onChange={(e) => setWert(matQrWunschNorm(e.target.value).slice(0, 6))}
            onKeyDown={(e) => { if (e.key === "Enter") los(); }} /></span></label>
      <div className={`mat-qr-aendern-hinweis ${fehler ? "fehler" : wert ? "ok" : ""}`} role={fehler ? "alert" : undefined}>
        {fehler ? `⚠ ${tt(fehler)}` : wert ? `✓ ${tt("Frei")} · ${tt("Das alte Etikett wird ungültig.")}` : tt(MAT_QR_WUNSCH_FORM)}</div>
      <div className="mat-qr-aendern-akt">
        <button className="btn-ghost sm" disabled={busy || !wert || !!fehler} title={fehler ? tt(fehler) : !wert ? tt(MAT_QR_WUNSCH_FORM) : ""} onClick={los}>{tt("Übernehmen")}</button>
        <button className="linkbtn" disabled={busy} onClick={() => { setOffen(false); setWert(""); }}>{tt("Abbrechen")}</button>
      </div>
    </div>
  );
}

/** Les anciens codes de l'article — ils ne valent plus au scan (« ersetzt »). */
export function QrVerlauf({ artikel }) {
  const alt = matQrVerlauf(artikel);
  if (!alt.length) return null;
  return <div className="mat-qr-verlauf">{tt("Frühere QR-Codes (ungültig)")}: {alt.map((c) => <s key={c}>{c}</s>)}</div>;
}
