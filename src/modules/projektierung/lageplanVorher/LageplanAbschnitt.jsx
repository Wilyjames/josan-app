// GELÉ (17.11.2026) · le Lageplan d'AVANT la clé projektierung:lageplan_haus_1117 : copie mot pour mot de components/LageplanAbschnitt.jsx @ 728276edfb
// (seuls les chemins d'import changent). NE RIEN CORRIGER ICI : ce dossier part quand la clé reste allumée.
// ============================================================
//  PROJEKTIERUNG · LA PROJEKTIERUNG DESSINÉE SUR LE PLAN RÉEL
//
//  Le Sicherungsplan porte en annexe le Lageplan de la BzS. L'écran rend la
//  page choisie en image (lageplanBild.js), le planificateur y pose des
//  points de référence (un clic, un km), et la feuille s'y dessine : zone,
//  Beginn der Annäherungsstrecken, centrale, postes (LageplanZeichnung.jsx).
//
//  Le PDF n'est pas gardé : il se relit du fichier que l'écran tient encore.
//  Après un rechargement de la page, le fichier se choisit de nouveau.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { pdfjsLaden } from "../../../lib/pdfjsLaden.js";
import { pdfWorker } from "../pdfWorker.js";
import { lageplanSeite } from "../lageplanBild.js";
import { leereZeichnung, seiteWaehlen } from "./lageplan.js";
import LageplanZeichnung from "./LageplanZeichnung.jsx";
import { handschalterPlan } from "../handschalter.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const ZIELBREITE = 1600;

// `modell`, `plan`, `optionen` sont en option : avec eux, la pose automatique connaît la
// vitesse et les saisies (optionen.handschalter) ; sans eux, elle part des feuilles seules.
/**
 * `behalten` (clé projektierung:lageplan_behalten, lageplanAblage.js) : absent, l'écran est celui d'avant.
 * { zeiger, ausAuszug, laeuft, onBehalten(seite), onEntfernen() } — `ausAuszug` : le fichier montré est la page gardée, pas le plan entier.
 */
export default function LageplanAbschnitt({ datei, onDatei, anlagen, seitenzahl, blaetter, zeichnungen, onZeichnungen, nurLesen, modell, plan, optionen, behalten = null }) {
  const hs = useMemo(() => handschalterPlan(modell || null, plan || { blaetter: blaetter || [] }, (optionen || {}).handschalter), [modell, plan, blaetter, optionen]);
  const seiten = (anlagen || []).map((a) => a.seite);
  // La page offerte d'abord : l'annexe la plus dessinée (un Lageplan est fait
  // de traits ou d'une image, une annexe de texte n'en a presque pas).
  const [seite, setSeite] = useState(() => {
    const gezeichnet = [...(anlagen || [])].sort((a, b) => (b.bilder || 0) * 1000 + (b.pfade || 0) - ((a.bilder || 0) * 1000 + (a.pfade || 0)));
    return gezeichnet.length ? gezeichnet[0].seite : null;
  });
  const [blattNr, setBlattNr] = useState(0);
  const [bild, setBild] = useState(null);

  // Le rendu d'une page est un travail hors de React (pdf.js, canvas) : il
  // arrive plus tard, et un rendu dépassé par un autre choix est jeté.
  useEffect(() => {
    let lebt = true;
    if (!datei || !seite) return undefined;
    (async () => {
      try {
        const pdfjs = await pdfjsLaden();
        // Des octets neufs à chaque rendu : pdf.js peut vider le tampon qu'il reçoit.
        const bytes = await datei.arrayBuffer();
        // `lageplanSeite` rend ses refus en valeur : pas de reprise à faire ici, le worker gardé suffit.
        const r = await lageplanSeite(pdfjs, bytes, seite, ZIELBREITE, { worker: pdfWorker(pdfjs) });
        if (lebt) setBild({ seite, ...r });
      } catch { if (lebt) setBild({ seite, fehler: "seite_nicht_lesbar" }); }
    })();
    return () => { lebt = false; };
  }, [datei, seite]);

  if (!blaetter || !blaetter.length) return null;
  const blatt = blaetter[Math.min(blattNr, blaetter.length - 1)];
  const schluessel = String(Math.min(blattNr, blaetter.length - 1));
  const aktuell = bild && bild.seite === seite ? bild : null;
  const zeichnung = (zeichnungen && zeichnungen[schluessel]) || leereZeichnung(seite);
  const setzen = (z) => onZeichnungen({ ...(zeichnungen || {}), [schluessel]: z });
  const seiteSetzen = (nr) => { setSeite(nr); if (zeichnung.seite !== nr) setzen(seiteWaehlen(zeichnung, nr)); };
  // Depuis la page gardée, seules les pages gardées s'offrent : les autres sont vides dans l'extrait.
  const ausAuszug = Boolean(behalten && behalten.ausAuszug && behalten.zeiger);
  const alleSeiten = ausAuszug ? [...behalten.zeiger.seiten] : Array.from({ length: seitenzahl || 0 }, (_, i) => i + 1);
  const mb = (n) => `${(n / 1048576).toFixed(1).replace(".", ",")} MB`;

  return (
    <div data-anker="projektierung-lageplan-rahmen">
      <section className="sec no-print" data-anker="projektierung-lageplan-wahl">
        <div className="sec-h"><span className="sec-n">🗺️</span><span className="sec-t">{tt("LAGEPLAN DES SICHERUNGSPLANS")}</span></div>
        <div className="sec-b">
          {!datei && <div className="hint">{tt("Zum Zeichnen im Lageplan bitte die Datei des Sicherungsplans erneut wählen. Sie wird nicht gespeichert.")}</div>}
          {!datei && onDatei && <label>{tt("Sicherungsplan als PDF")}
            <input className="inp" type="file" accept="application/pdf" data-anker="projektierung-lageplan-datei"
              onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; onDatei(f); }} /></label>}
          {datei && <>
            <label>{tt("Seite des Lageplans")}{" "}
              <JosanWahl className="inp" data-anker="projektierung-lageplan-seite" value={seite || ""} onChange={(e) => seiteSetzen(Number(e.target.value) || null)}>
                <option value="">—</option>
                {alleSeiten.map((nr) => <option key={nr} value={nr}>{nr}{seiten.includes(nr) ? ` · ${tt("Anlage")}` : ""}</option>)}</JosanWahl></label>{" "}
            {blaetter.length > 1 && <label>{tt("Blatt")}{" "}
              <JosanWahl className="inp" data-anker="projektierung-lageplan-blatt" value={schluessel} onChange={(e) => setBlattNr(Number(e.target.value))}>
                {blaetter.map((b, i) => <option key={i} value={i}>{b.schutzgleise.join(" / ")}</option>)}</JosanWahl></label>}
            {seite && !aktuell && <div className="hint">{tt("Die Seite wird gezeichnet …")}</div>}
          </>}
          {/* la page gardée avec le dossier : ce qui est gardé, le geste pour garder, le geste pour retirer */}
          {behalten && <div data-anker="projektierung-lageplan-behalten">
            {behalten.zeiger && <div className="hint" data-anker="projektierung-lageplan-behalten-stand">
              {tt("Mit der Projektierung gespeichert")}: {tt("Seite")} <span className="tnum">{behalten.zeiger.seiten.join(", ")}</span>{behalten.zeiger.groesse ? <> · <span className="tnum">{mb(behalten.zeiger.groesse)}</span></> : null}.{" "}
              {ausAuszug ? tt("Der Lageplan wird aus dieser gespeicherten Seite gezeigt. Für eine andere Seite bitte den Sicherungsplan erneut wählen.") : tt("Beim nächsten Öffnen muss die Datei nicht erneut gewählt werden.")}
              {!nurLesen && behalten.onEntfernen && <>{" "}<button className="linkbtn del" data-anker="projektierung-lageplan-behalten-entfernen" disabled={Boolean(behalten.laeuft)} title={behalten.laeuft ? tt("Die Lageplan-Seite wird gerade gespeichert.") : ""} onClick={() => behalten.onEntfernen()}>{tt("Gespeicherte Seite entfernen")}</button></>}
            </div>}
            {datei && !ausAuszug && seite && !nurLesen && behalten.onBehalten && (!behalten.zeiger || !behalten.zeiger.seiten.includes(seite)) &&
              <button className="btn-ghost sm" data-anker="projektierung-lageplan-behalten-knopf" disabled={Boolean(behalten.laeuft)} title={behalten.laeuft ? tt("Die Lageplan-Seite wird gerade gespeichert.") : tt("Nur diese Seite wird gespeichert, nicht der ganze Sicherungsplan.")} onClick={() => behalten.onBehalten(seite)}>
                {behalten.laeuft ? tt("Die Lageplan-Seite wird gespeichert …") : tt("Diese Lageplan-Seite mit der Projektierung speichern")}</button>}
            {ausAuszug && onDatei && <label>{tt("Sicherungsplan als PDF")}
              <input className="inp" type="file" accept="application/pdf" data-anker="projektierung-lageplan-datei-neu"
                onChange={(e) => { const f = e.target.files && e.target.files[0]; e.target.value = ""; onDatei(f); }} /></label>}
          </div>}
        </div>
      </section>
      {datei && seite && aktuell && <LageplanZeichnung bild={aktuell.bild} breite={aktuell.breite} hoehe={aktuell.hoehe} fehler={aktuell.fehler}
        blatt={blatt} zeichnung={zeichnung} onZeichnung={setzen} nurLesen={nurLesen} handschalter={hs} blattNr={Math.min(blattNr, blaetter.length - 1)} />}
    </div>
  );
}
