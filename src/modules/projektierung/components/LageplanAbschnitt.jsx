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
//
//  D'ABORD LE BON SENS, D'ABORD AGRANDI (propriétaire, 17.11.2026). Le plan de
//  voies est couché sur sa page et n'en tient qu'une part : la page offerte est
//  celle du plan de voies (la règle de la feuille, blattLageplan.js), elle est
//  tournée pour se lire droit et découpée au cadre du plan AVANT qu'on y pose
//  un point (lageplanAnsicht.js). Deux gestes restent au planificateur : tourner
//  d'un quart de tour, revenir à la page entière.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { pdfjsLaden } from "../../../lib/pdfjsLaden.js";
import { pdfWorker } from "../pdfWorker.js";
import { lageplanSeite } from "../lageplanBild.js";
import { leereZeichnung, seiteWaehlen } from "../lageplan.js";
import { lageplanAnlage } from "../blattLageplan.js";
import { ansichtGleich, ansichtMass, ansichtOrdnen, ansichtVorschlag, ansichtWahl, zeichnungUmsetzen } from "../lageplanAnsicht.js";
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
  // La page offerte d'abord : le plan de voies de l'Abschnitt 1 (la règle de la feuille), sinon l'annexe la
  // plus dessinée (un Lageplan est fait de traits ou d'une image, une annexe de texte n'en a presque pas).
  const vorgabe = useMemo(() => {
    const plan = lageplanAnlage({ anlagen: anlagen || [] });
    if (plan) return plan.seite;
    const gezeichnet = [...(anlagen || [])].sort((a, b) => (b.bilder || 0) * 1000 + (b.pfade || 0) - ((a.bilder || 0) * 1000 + (a.pfade || 0)));
    return gezeichnet.length ? gezeichnet[0].seite : null;
  }, [anlagen]);
  // `gewaehlt` : la page que le planificateur a choisie ici ; sans choix, la page du dessin gardé, sinon la page offerte.
  const [gewaehlt, setGewaehlt] = useState(undefined);
  const [blattNr, setBlattNr] = useState(0);
  const [bild, setBild] = useState(null);
  const bildJetzt = useRef(null);
  const schluessel = String(Math.min(blattNr, Math.max(0, (blaetter || []).length - 1)));
  const gespeichert = (zeichnungen && zeichnungen[schluessel]) || null;
  // Depuis la page gardée, seules les pages gardées s'offrent : les autres sont vides dans l'extrait.
  const ausAuszug = Boolean(behalten && behalten.ausAuszug && behalten.zeiger);
  const alleSeiten = ausAuszug ? [...behalten.zeiger.seiten] : Array.from({ length: seitenzahl || 0 }, (_, i) => i + 1);
  const erste = gespeichert && Number.isInteger(gespeichert.seite) ? gespeichert.seite : vorgabe;
  const seite = gewaehlt !== undefined ? gewaehlt : ausAuszug && !alleSeiten.includes(erste) ? (alleSeiten.length ? Number(alleSeiten[0]) : null) : erste;
  const zeichnung = gespeichert || leereZeichnung(seite);
  // Le dessin du moment, pour le rendu qui arrive plus tard (noté hors du rendu de React).
  const zeichnungJetzt = useRef(null);
  useEffect(() => { zeichnungJetzt.current = gespeichert; });
  // La vue proposée pour cette page (son sens de lecture, le cadre du plan) et celle que le dessin a déjà.
  const vorschlag = ansichtVorschlag((anlagen || []).find((a) => a.seite === seite) || null);
  const vorschlagText = JSON.stringify(vorschlag);
  const wunsch = zeichnung.ansicht ? JSON.stringify(ansichtOrdnen(zeichnung.ansicht)) : "vorschlag";

  // Le rendu d'une page est un travail hors de React (pdf.js, canvas) : il
  // arrive plus tard, et un rendu dépassé par un autre choix est jeté.
  useEffect(() => {
    let lebt = true;
    if (!datei || !seite) return undefined;
    // La vue vient d'être notée dans le dessin et c'est celle qui est déjà à l'écran : rien à rendre de nouveau.
    const da = bildJetzt.current;
    const jetzt = zeichnungJetzt.current;
    if (da && da.datei === datei && da.seite === seite && !da.fehler && jetzt && jetzt.ansicht && ansichtGleich(da.ansicht, jetzt.ansicht)) return undefined;
    (async () => {
      try {
        const pdfjs = await pdfjsLaden();
        // Des octets neufs à chaque rendu : pdf.js peut vider le tampon qu'il reçoit.
        const bytes = await datei.arrayBuffer();
        // `lageplanSeite` rend ses refus en valeur : pas de reprise à faire ici, le worker gardé suffit.
        const r = await lageplanSeite(pdfjs, bytes, seite, ZIELBREITE, { worker: pdfWorker(pdfjs), ansicht: (mass) => ansichtWahl(jetzt, mass, JSON.parse(vorschlagText)) });
        if (lebt) { bildJetzt.current = { datei, seite, ...r }; setBild(bildJetzt.current); }
      } catch { if (lebt) { bildJetzt.current = { datei, seite, fehler: "seite_nicht_lesbar" }; setBild(bildJetzt.current); } }
    })();
    return () => { lebt = false; };
  }, [datei, seite, wunsch, vorschlagText]);

  const aktuell = bild && bild.seite === seite && bild.datei === datei ? bild : null;
  const sicht = aktuell && !aktuell.fehler && aktuell.ansicht ? aktuell : null;
  // Le dessin tel qu'il se montre : porté dans la vue rendue (un dessin d'avant suit sans rien perdre).
  const gezeigt = useMemo(() => {
    const z = gespeichert || leereZeichnung(seite);
    return sicht ? zeichnungUmsetzen(z, sicht.seitenMass, sicht.ansicht, { breite: sicht.breite, hoehe: sicht.hoehe }) : z;
  }, [sicht, gespeichert, seite]);

  if (!blaetter || !blaetter.length) return null;
  const blatt = blaetter[Math.min(blattNr, blaetter.length - 1)];
  const setzen = (z) => onZeichnungen({ ...(zeichnungen || {}), [schluessel]: z });
  const seiteSetzen = (nr) => { setGewaehlt(nr); if (!nurLesen && zeichnung.seite !== nr) setzen(seiteWaehlen(zeichnung, nr)); };
  // Changer de vue : le dessin est porté dans la nouvelle vue, puis la page se rend de nouveau.
  const sichtSetzen = (neu) => {
    const mass = sicht && ansichtMass(sicht.seitenMass, neu, ZIELBREITE);
    if (mass) setzen(zeichnungUmsetzen(gezeigt, sicht.seitenMass, neu, { breite: mass.breite, hoehe: mass.hoehe }));
  };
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
              <JosanWahl className="inp" data-anker="projektierung-lageplan-blatt" value={schluessel} onChange={(e) => { setGewaehlt(undefined); setBlattNr(Number(e.target.value)); }}>
                {blaetter.map((b, i) => <option key={i} value={i}>{b.schutzgleise.join(" / ")}</option>)}</JosanWahl></label>}
            {seite && !aktuell && <div className="hint">{tt("Die Seite wird gezeichnet …")}</div>}
            {sicht && !nurLesen && <div data-anker="projektierung-lageplan-ansicht" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginTop: 8 }}>
              <button className="btn-ghost sm" data-anker="projektierung-lageplan-drehen" title={tt("Dreht den Plan um eine Vierteldrehung. Gesetzte Punkte und Symbole drehen sich mit.")}
                onClick={() => sichtSetzen({ ...sicht.ansicht, drehung: sicht.ansicht.drehung + 90 })}>{tt("Plan drehen")}</button>
              {sicht.ansicht.kasten
                ? <button className="btn-ghost sm" data-anker="projektierung-lageplan-ganze-seite" title={tt("Zeigt die ganze Seite statt des vergrößerten Plans.")}
                  onClick={() => sichtSetzen({ ...sicht.ansicht, kasten: null })}>{tt("Ganze Seite zeigen")}</button>
                : vorschlag.kasten && <button className="btn-ghost sm" data-anker="projektierung-lageplan-vergroessern" title={tt("Zeigt nur den Plan, vergrößert auf die volle Breite.")}
                  onClick={() => sichtSetzen({ ...sicht.ansicht, kasten: vorschlag.kasten })}>{tt("Auf den Plan vergrößern")}</button>}
            </div>}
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
        blatt={blatt} zeichnung={gezeigt} onZeichnung={setzen} nurLesen={nurLesen} handschalter={hs} blattNr={Math.min(blattNr, blaetter.length - 1)} />}
    </div>
  );
}
