// ============================================================
//  FahrzeugProtokollSheet — Übernahme/Rückgabe d'un véhicule DANS l'app
//  (Wortlaut 23.07) : état du véhicule zustimmé, conditions écrites,
//  clause Schäden/Strafen, SIGNATURE sur le téléphone, remise en
//  ENTREPRISE. Utilisé par le Fuhrpark-Manager ET en self-service par
//  QR quand le Manager n'est pas là (selbst=true → il est notifié).
//  Modèle d'UX : MaterialAktionSheet (mobile-first, fermeture après Buchung).
// ============================================================
import FolgenTor from "../../zwillingFolgen/FolgenTor.jsx"; import { folgeFuer, folgeTun } from "../../zwillingFolgen/folge.js";   // A4 25.12 : die Folge vor jeder Geste
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { createElement, useRef, useState } from "react"; import { josanFormularAn } from "../josanFormular.js"; import JosanProtokollSheet from "../josanSheet.jsx"; import FsEintragen1223 from "./FsEintragen1223.jsx"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { fz4Toast, fzI, fzT, lot3An } from "../fzIkon.jsx"; import { gemI } from "../../gemeinsam/emojiGemeinsam.jsx";   // FIX-TANK 08.11 (n°15) : 🚗 / 🪪 → icônes au trait   // M12 lot 3 · F4 (clé fuhrpark:glocke_lot3_1205 ; AUS : les emoji d'hier) ; lot 4 (clé fuhrpark:emoji_lot4_1205 ; AUS : hier)
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js"; import DatumZeitFeld from "../../../components/DatumZeitFeld.jsx";   // N4 (13.12, app-B BAS) : plus de datetime-local natif
import { clean } from "../../../lib/format.js";
import { saveFile } from "../../../lib/files.js";
import { fzDeepLink } from "../../../lib/qr.js";
import { dateLabel } from "../../../lib/dates.js";
import { QrCode } from "../../../components/QrCode.jsx";
import SignaturPad from "../../../components/SignaturPad.jsx";
import ZahlFeld from "../../../components/ZahlFeld.jsx"; import { C } from "../../../styles.js";   // la marque « nicht gesendet » se colore sur place (design.klassen-existieren)
import { heuteIso } from "../../../lib/dates.js";
import { ausstehendeSchreibungen } from "../../../lib/storage.js";
import { FUHRPARK_KEY } from "../repository.js"; import { protokollDatumAn, protokollZeitFehler, lokalNachIso, isoNachLokal, NACHTRAG_AB_MIN } from "../protokollZeit.js";   // T08 (M1.ba-13) : le protocole daté après coup
import { rueckholungOffen } from "../austrittRueckholung1223.js"; import { fuhrparkStempel, fuhrparkNichtGesendet, NICHT_GESENDET_PROTOKOLL } from "../logic.js";
import { uebernahmeStatusSperre, rueckgabeFremdSperre, startArtFuer } from "../qrSperren.js";   // AUDIT 08.12 (G2, G3) : les refus de la porte, dits avant la signature
import { laufendePeriodeDesFahrers, TANKSTAND, fuehrerscheinStatus, fuehrerscheinSperre, fuehrerscheinSperrGrund, letztesProtokoll, tuevSperrGrund, protokollZuordnungMeldung, protokollFehler, fuehrerscheinSperreHinweis } from "../logic.js";
import { lesbar } from "../../../lib/farbeLesbar.js"; import { fotosVorbereiten, fotosAblegen, FZ_FOTOS_MAX, FZ_FOTO_OHNE_NETZ_TEXT, fotoWartetZusatz } from "../fotoAnhang.js"; import { dialogA11y } from "../../../lib/dialogFokus.js";   // BA-05 terrain (12.11) : les photos de l'état
const FOND_OFFEN = "Das Protokoll ist noch nicht unterschrieben — deine Eingabe bleibt stehen. Zum Verlassen „Abbrechen“ drücken.";
// Q58 (02.09.2026, agents) — DÉCISION PROPRIETAIRE : « seul le conducteur courant ou
// le rôle Fuhrpark peut signer la Rückgabe ». Le sheet transmet donc le rôle de
// l'écran qui l'ouvre (`rolle`) ; le flux QR self-service n'en a pas, et c'est
// exactement le point : là-bas, seul le conducteur courant signe sa restitution.
// FIX-TANK 08.11 (n°15, décision A 17:31Z) : dans l'app MA, les onglets Übernahme / Rückgabe portent une flèche au trait, pas ➡ / ↩.
const PFEIL_UEB = "M4 12h15M13 6l6 6-6 6";
const PFEIL_RUECK = "M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11";
const PfeilIc = ({ d }) => <svg className="fz-pfeil" viewBox="0 0 24 24" aria-hidden="true" width="1.125em" height="1.125em" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", verticalAlign: "middle", marginRight: "var(--sp-1)" }}><path d={d} /></svg>;
// FIX-TANK 08.11 (n°15) : le permis (🪪) en icône au trait — secIkone ne connaît pas 🪪.
const FsIc = () => <svg viewBox="0 0 24 24" aria-hidden="true" width="1.125em" height="1.125em" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flex: "none", verticalAlign: "middle" }}><path d="M3 5h18v14H3zM7 10h4M7 14h6M15 10h3" /></svg>;

export default function FahrzeugProtokollSheet({ fahrzeug, fp, mitarbeiter = [], wer, rolle = null, selbst = false, maVorgabe = null, toast, onClose, palette = false, fsRolle = "" }) {   // palette : monté dans l'app MA (.maapp) — onglets en icônes au trait (FIX-TANK, décision A 17:31Z) ; la Dispo garde ➡ / ↩
  const letzte = letztesProtokoll(fp.protokolle, fahrzeug.id);
  const austritt = maVorgabe ? null : rueckholungOffen(fp, fahrzeug.id), startArt = austritt ? "rueckgabe" : startArtFuer(letzte, fahrzeug, { maId: maVorgabe && maVorgabe.id, rolle });   // A4 23.12 : la personne est partie, la voiture revient — son nom et la Rückgabe sont proposés ; AUDIT 08.12 (G3) : la Rückgabe d'un autre n'est plus proposée d'office
  const [art, setArt] = useState(startArt);
  // AUD-D10-309 (04.11.2026) — LE CONDUCTEUR AFFECTÉ EST DÉJÀ CONNU. Le champ
  // s'ouvrait vide, en texte libre ; un nom mal tapé partait avec maId = null.
  // Il est désormais pré-rempli depuis la Zuordnung en cours du véhicule, et un
  // nom absent de la liste des Mitarbeiter est SIGNALÉ sous le champ.
  const zugeordnet = (() => {
    const z = laufendePeriodeDesFahrers(fp.zuordnungen, fahrzeug, heuteIso());
    const id = (z && z.mitarbeiterId) || fahrzeug.mitarbeiterId || null;
    return id ? (mitarbeiter || []).find((m) => m.id === id) || null : null;
  })();
  const [maName, setMaName] = useState(maVorgabe?.name || zugeordnet?.name || (austritt && austritt.mitarbeiterName) || "");
  const [km, setKm] = useState("");
  const [tank, setTank] = useState("voll");
  const [zustand, setZustand] = useState("");
  const [maengel, setMaengel] = useState("");
  const [bedingungen, setBedingungen] = useState(fahrzeug.notiz || "");
  const [bedingungenOk, setBedingungenOk] = useState(false);
  const [schaeden, setSchaeden] = useState(false);
  const [unterschrift, setUnterschrift] = useState(null); const [fotos, setFotos] = useState([]);   // BA-05 terrain (12.11, geste 1) : photos préparées, envoyées APRÈS la signature
  const [busy, setBusy] = useState(false); const fondGeste = useRef(false);   // ABW-FUHRPARK-02 : les DEUX bouts du geste, l.87 et l.89
  // 05.09.2026, S11 (confirmation KONF2) — LE REFUS QUE PERSONNE NE LISAIT,
  // DEUXIÈME PORTE. La même faute que le formulaire du véhicule (repariert[1],
  // confirmée VERTE à l'écran le même jour) vivait ici, sur le geste le plus
  // lourd du module : `protokollFehler` refuse en NOMMANT sa raison — « Zustand
  // des Fahrzeugs ist Pflicht », « Die Übernahme von Schäden/Strafen muss
  // bestätigt werden », « Kilometerstand kann nicht zurückgehen (zuletzt N km) »
  // — et le sheet envoyait tout cela dans un TOAST qui s'efface. L'homme (ou le
  // mesureur) signe au doigt, appuie sur le bouton contraignant, la fenêtre
  // reste ouverte et RIEN ne dit pourquoi : trois lauf de la sonde KONF2 ont
  // buté là, « cause non élucidée ». Doctrine n°83 : ce qui refuse une saisie
  // paraît à l'endroit même où on l'a saisie, et il y reste jusqu'à correction.
  const [fehler, setFehler] = useState("");
  // T08 : l'heure déclarée — seulement sous read_from["fuhrpark:protokoll_datum"] ; vide = maintenant (rien n'est envoyé).
  const [zeitAn] = useState(() => protokollDatumAn()); const [josanAn] = useState(() => josanFormularAn()); const [offenSeit] = useState(() => Date.now());   // l'heure d'ouverture de la feuille : référence du rendu (la porte rejuge à l'envoi)
  const [zeitLokal, setZeitLokal] = useState(""); const [zeitGrund, setZeitGrund] = useState("");
  const zeitIso = zeitAn && zeitLokal ? lokalNachIso(zeitLokal) : null;
  const nachtrag = !!zeitIso && Date.parse(zeitIso) < offenSeit - NACHTRAG_AB_MIN * 60000;

  const ma = maVorgabe || (mitarbeiter || []).find((m) => clean(m.name).toLowerCase() === clean(maName).toLowerCase()) || null;
  const fsAkte = (fp.fuehrerscheine || {})[ma?.id];   // la fiche porte la DATE
  const fs = fuehrerscheinStatus(fsAkte);             // le statut porte l'ÉTAT
  // S44 (05.09.2026) — la serrure du VÉHICULE, à l'entrée et avec sa date.
  // Elle ne pèse que sur l'Übernahme : une RÜCKGABE reste possible sur un TÜV
  // dépassé — c'est même le seul geste qui sort la voiture de la circulation
  // (doctrine n°331 ⑦, inchangée).
  const tuevSperre = tuevSperrGrund(fahrzeug);
  // AUDIT 08.12 (G2, G3) : Werkstatt / stillgelegt (Übernahme) et Rückgabe d'un autre — refusés par la porte, dits ici.
  const statusSperre = art === "uebernahme" ? uebernahmeStatusSperre(fahrzeug) : null;
  const rueckSperre = art === "rueckgabe" ? rueckgabeFremdSperre(fahrzeug, { maId: ma && ma.id, rolle }) : null;

  // n°420 (K-0263, mesuré en production) : deux clics dans le MÊME tour de
  // pile JS créaient DEUX protokolle — `busy` est un état React, posé APRÈS
  // le rendu, donc invisible au second clic. La garde doit être synchrone.
  const laeuft = useRef(false); const geste = useRef(null);   // FAUTE-FAHRZEUGE-01 (12.11.2026) : UNE clef par geste (feuille ouverte) — le renvoi après « nicht gesendet » ne crée pas une 2e pièce
  const speichern = async (fo = null) => {
    if (laeuft.current) return;
    laeuft.current = true;
    setBusy(true);
    setFehler("");
    try {
      if (statusSperre) throw new Error(statusSperre); if (rueckSperre) throw new Error(rueckSperre);   // G2/G3 : AVANT la signature déposée
      if (!unterschrift) throw new Error("Unterschrift auf dem Telefon ist Pflicht"); const vorab = protokollFehler({ fahrzeugId: fahrzeug.id, maName: ma?.name || maName, art, km, zustand, bedingungenOk, schaedenUebernahme: schaeden, unterschriftId: "vorab" }, fp.protokolle); if (vorab) throw new Error(vorab);   // REV-FUHRPARK 1 (11.11.2026, n°9) : la porte refusait APRÈS `saveFile` — chaque essai refusé (km manquant, compteur qui recule) laissait une signature PNG orpheline de plus
      if (zeitAn && zeitLokal && !zeitIso) throw new Error("Ungültiger Zeitpunkt für das Protokoll");
      const zFehler = zeitIso ? protokollZeitFehler({ fahrzeugId: fahrzeug.id, art, maId: ma?.id || null, maName: ma?.name || maName, km, zeitpunkt: zeitIso, zeitpunktGrund: zeitGrund }, fp.protokolle) : null;
      if (zFehler) throw new Error(zFehler);   // T08 : refusé AVANT la signature déposée (le serveur rejuge)
      const unterschriftId = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "sig-" + Date.now(); if (!geste.current) geste.current = "pv-" + unterschriftId;
      await saveFile(unterschriftId, { name: `Unterschrift-${fahrzeug.kennzeichen}-${art}.png`, type: "image/png", data: unterschrift }); const fzFotos = fotos.length ? await fotosAblegen(fotos, `Foto-${fahrzeug.kennzeichen}-${art}`) : { ids: [], ohneNetz: false };
      const vorher = (() => { try { return fuhrparkStempel(ausstehendeSchreibungen(), FUHRPARK_KEY); } catch { return null; } })();
      const r = await fp.protokollAnlegen({ ...(zeitIso ? { zeitpunkt: zeitIso, zeitpunktGrund: zeitGrund } : {}), fahrzeugId: fahrzeug.id, maId: ma?.id || null, maName: ma?.name || maName,
        art, km, tank, zustand, maengel, bedingungen, bedingungenOk, schaedenUebernahme: schaeden,
        selbstAbholung: selbst, unterschriftId, wer, rolle, fotoIds: fzFotos.ids, clientRequestId: geste.current }); if (fzFotos.ohneNetz) toast && toast(fz4Toast("⚠", tt(FZ_FOTO_OHNE_NETZ_TEXT)), "warn");
      // 03.11.2026 — la Zuordnung suit le PV par la porte `zuordnen` : le toast
      // dit de qui à qui, ou pourquoi elle n'a pas suivi (jamais en silence).
      const zm = protokollZuordnungMeldung(r && r.zuordnung);
      const zText = zm ? tt(zm.vorlage).replace(/\{(\w+)\}/g, (_, k) => (k in zm.werte ? zm.werte[k] : "{" + k + "}")) : "";
      // AUD-D10-303 (04.11.2026) : une écriture restée dans la file n'est pas « ✓ ».
      const wartet = (() => { try { return fuhrparkNichtGesendet(ausstehendeSchreibungen(), FUHRPARK_KEY, vorher); } catch { return false; } })();
      if (wartet) toast && toast(fz4Toast("⚠", tt(NICHT_GESENDET_PROTOKOLL)), "warn");
      else toast && toast(fz4Toast("✓", (art === "uebernahme" ? tt("Fahrzeug übernommen — Protokoll unterschrieben") : tt("Fahrzeug zurückgegeben — Protokoll unterschrieben"))
        + (zText ? " · " + zText : "") + fotoWartetZusatz(fzFotos, tt)), fzFotos.wartend || (zm && zm.art === "warn") ? "warn" : undefined);   // audit L6 : la photo qui attend le réseau se dit (le PV en file, lui, dit déjà « nachgesendet »)
      folgeTun(fo); onClose && onClose();
    } catch (e) {
      // Le sheet NE SE FERME PAS (il ne se fermait déjà pas) — mais désormais
      // il PARLE : le motif de la porte s'écrit sous le formulaire. Le toast
      // demeure : il alerte, il ne remplace pas l'écrit.
      setFehler(klartextBreit(tt(e && e.message ? e.message : "Nicht gespeichert")));
      toast && toast(tt(e.message), "err");
    }
    finally { laeuft.current = false; setBusy(false); }
  };
  const fondVerlassen = () => { if (clean(km) || clean(zustand) || clean(maengel) || unterschrift || fotos.length || tank !== "voll" || (!maVorgabe && clean(maName)) || (art === "uebernahme" && (bedingungenOk || schaeden || clean(bedingungen) !== clean(fahrzeug.notiz || "")))) { setFehler(tt(FOND_OFFEN)); toast && toast(tt(FOND_OFFEN), "err"); return; } onClose && onClose(); };   if (josanAn) return createElement(JosanProtokollSheet, { fahrzeug, fp, mitarbeiter, wer, rolle, selbst, maVorgabe, toast, onClose, palette, fsRolle });   /* HF 18.11 : AN fuhrpark:protokoll_josan_formular = le formulaire papier Josan (APRÈS tous les hooks : leur ordre ne bouge pas) ; AUS = la feuille d'aujourd'hui, mot pour mot */   // n°83 : l'écrit reste, le toast alerte
  return (
    <div className="modal-bg" onMouseDown={(e) => { fondGeste.current = e.target === e.currentTarget; }} onMouseUp={(e) => { fondGeste.current = fondGeste.current && e.target === e.currentTarget; }} onClick={(e) => { if (fondGeste.current && e.target === e.currentTarget) fondVerlassen(); }}>
      <div className="modal ma-mat-sheet" {...dialogA11y(fahrzeug.kennzeichen)} onClick={(e) => e.stopPropagation()}>
        <div className="modal-h"><b>{secIkone("🚗")} {fahrzeug.kennzeichen}{fahrzeug.name ? ` · ${fahrzeug.name}` : ""}</b>
          <button className="m-x" aria-label="Schließen" onClick={onClose}>{tt("×")}</button></div>
        <div className="modal-b">
          <div className="mat-sheet-kopf" style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <QrCode value={fzDeepLink(fahrzeug.id)} size={96} label={fahrzeug.kennzeichen} badge={gemI("🚗")} />
            <div className="fns">{tt("Übergabe und Rückgabe finden im BETRIEB statt. Das Protokoll wird in der App ausgefüllt und auf dem Telefon unterschrieben.")}</div>
          </div>
          <div className="seg2" style={{ margin: "8px 0" }}>
            <button className={art === "uebernahme" ? "on" : ""} onClick={() => { setFehler(""); setArt("uebernahme"); }}>{palette ? <PfeilIc d={PFEIL_UEB} /> : fzI("➡")}{tt("Übernahme")}</button>
            <button className={art === "rueckgabe" ? "on" : ""} onClick={() => { setFehler(""); setArt("rueckgabe"); }}>{palette ? <PfeilIc d={PFEIL_RUECK} /> : fzI("↩")}{tt("Rückgabe")}</button>
          </div>
          {/* Corriger un champ efface le motif : il ne survit pas à sa réparation. */}
          <div className="fp-form" onInput={() => { if (fehler) setFehler(""); }}
            onChange={() => { if (fehler) setFehler(""); }}>
            {/* S44 — LE REFUS À L'ENTRÉE, AVEC SA DATE. Le QR du pare-brise
                mène ici : c'est la première ligne que l'homme lit, avant le
                kilométrage et avant la signature. « seit » et le conseil
                passent par tt() ; la date, elle, reste une date. */}
            {art === "uebernahme" && tuevSperre && (
              <div className="okrow warte" style={{ gridColumn: "1 / -1" }}>
                {fzI("⛔")}<span><b>{tt(tuevSperre.wort)} {tuevSperre.datum}</b>
                  {" — " + tt(tuevSperre.hinweis)}</span></div>
            )}
            {(statusSperre || rueckSperre) && (
              <div className="okrow warte" style={{ gridColumn: "1 / -1" }} data-anker="fuhrpark-protokoll-sperre">
                {fzI("⛔")}<span><b>{tt(statusSperre || rueckSperre)}</b></span></div>
            )}
            {!maVorgabe && <label className="lbl">{tt("Mitarbeiter")} *
              <input className="inp" list="fz-prot-ma" value={maName} onChange={(e) => setMaName(e.target.value)} />
              <datalist id="fz-prot-ma">{(mitarbeiter || []).map((m) => <option key={m.id} value={m.name} />)}</datalist>
              {clean(maName) && !ma && austritt && clean(maName) === clean(austritt.mitarbeiterName) ? <span className="hint" role="status" data-anker="fz-prot-ma-austritt">{tt("Nicht mehr Mitarbeiter. Die Rückgabe ist möglich.")}</span> : clean(maName) && !ma && <span className="hint orange" role="status" data-anker="fz-prot-ma-unbekannt">{tt("Nicht in der Mitarbeiterliste — bitte einen Namen aus der Liste wählen.")}</span>}</label>}
            {/* n°332 — BALAYAGE : cette porte disait déjà le permis à l'entrée,
                mais avec les mêmes mots pour deux faits différents. Le dossier
                incomplet nomme désormais l'endroit où compléter ; le document
                périmé nomme sa date.
                S48 (05.09.2026) — il la nommait en ISO : « Führerschein
                abgelaufen (2026-09-09) ». Le scénario attend ce que le TÜV dit
                déjà trois lignes plus haut, « <mot> seit <date> », et l'homme
                du parking lit désormais les deux refus dans la même langue. */}
            {art === "uebernahme" && (ma || maName) && (() => {
              const sp = fuehrerscheinSperre(fs);
              const g = fuehrerscheinSperrGrund(fsAkte);
              return (
                <div className={"okrow" + (sp ? " warte" : "")} style={{ gridColumn: "1 / -1" }}>
                  <FsIc /> <span>{tt("Führerschein")}: <b>{tt(sp ? (g ? g.wort : sp.grund) : fs.label)}
                    {g && g.datum ? " " + g.datum : ""}</b>
                    {sp && " — " + tt("Übernahme nicht möglich") + " · " + tt(fuehrerscheinSperreHinweis(sp, selbst))}</span>{sp && sp.art === "fehlt" && !selbst && fsRolle && <FsEintragen1223 fp={fp} maId={ma?.id} name={ma?.name} akte={fsAkte} drole={fsRolle} toast={toast} />}</div>
              );
            })()}
            {/* S11 (05.09.2026, KONF2) — LE PLANCHER DU COMPTEUR SE LIT AVANT
                DE SIGNER. `protokollFehler` exige la monotonie du compteur
                (02.09 : « il pouvait RECULER de 162 000 km ») ; le sheet, lui,
                ne montrait NULLE PART le dernier relevé — on tapait un nombre,
                on signait au doigt, et le refus tombait après. Le PV révoqué
                ne compte plus (letztesProtokoll). */}
            {zeitAn && <label className="lbl" data-anker="fz-prot-zeitpunkt">{tt("Zeitpunkt der Übergabe")}
              <DatumZeitFeld value={zeitLokal} max={isoNachLokal(new Date(offenSeit + 5 * 60000).toISOString())} onChange={(e) => setZeitLokal(e.target.value)} />
              <span className="hint">{tt(zeitLokal ? "Nachträglich erfasst — Erfassung und angegebene Zeit werden beide gespeichert." : "Leer = jetzt.")}</span></label>}
            {zeitAn && nachtrag && <label className="lbl" data-anker="fz-prot-zeitpunkt-grund">{tt("Begründung für die nachträgliche Erfassung")} *
              <input className="inp" value={zeitGrund} onChange={(e) => setZeitGrund(e.target.value)} placeholder={tt("z. B. Übergabe gestern Abend, Telefon ohne Netz")} /></label>}
            <label className="lbl">{tt("Kilometerstand")} *
              {/* AUD-D10-301 (04.11.2026) : « 12.500 » est douze mille cinq cents km, pas 12,5 */}<ZahlFeld className="inp" min="0" nachkomma={0} value={km} onChange={(e) => setKm(e.target.value)} />
              {letzte && Number(letzte.km) >= 0 && (
                <span className="fns fz-prot-kmvor">{fzI("📍")}{tt("Zuletzt eingetragen")}: {letzte.km} {tt("km")} · {letzte.art === "uebernahme" ? fzT("➡", tt("Übernahme")) : fzT("↩", tt("Rückgabe"))}{letzte.ts ? " · " + dateLabel(new Date(letzte.ts)) : ""}
                  {(() => { try { return fuhrparkNichtGesendet(ausstehendeSchreibungen(), FUHRPARK_KEY); } catch { return false; } })()
                    && <b className="fz-prot-ungesendet" style={{ color: lesbar(C.red) }} role="status">{lot3An() ? <> · {fzI("⚠")}</> : " · ⚠ "}{tt("nicht gesendet")}</b>}</span>
              )}</label>
            <label className="lbl">{tt("Tankstand")}
              <JosanWahl className="inp" value={tank} onChange={(e) => setTank(e.target.value)}>
                {TANKSTAND.map((tk) => <option key={tk} value={tk}>{tk}</option>)}</JosanWahl></label>
            {/* 04.09.2026, audit des champs (B, territoire 3, lignes 99/101/104) :
                un constat SIGNÉ tient rarement sur une ligne. Les trois champs
                passent en `.inp.ta` — la hauteur de départ montre ce qu'on
                approuve, au lieu de le faire défiler sous le curseur. */}
            <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Zustand des Fahrzeugs (wird zugestimmt)")} *
              <textarea className="inp ta" rows={3} value={zustand} onChange={(e) => setZustand(e.target.value)} placeholder={tt("z. B. sauber, keine neuen Kratzer, Warnweste vorhanden")} /></label>
            <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Mängel / vorhandene Schäden")}
              <textarea className="inp ta" rows={3} value={maengel} onChange={(e) => setMaengel(e.target.value)} placeholder={tt("vorhandene Kratzer, Dellen … (dokumentieren!)")} /></label> <label className="lbl" style={{ gridColumn: "1 / -1" }} data-anker="fz-protokoll-fotos">{tt("Fotos (Zustand / Schäden)")} <span className="hint">{fotos.length}/{FZ_FOTOS_MAX}</span> <input className="inp" type="file" accept="image/*" multiple disabled={busy || fotos.length >= FZ_FOTOS_MAX} onChange={async (e) => { const liste = [...(e.target.files || [])]; e.target.value = ""; try { const neu = await fotosVorbereiten(liste, fotos); setFotos((a) => [...a, ...neu]); } catch (x) { setFehler(klartextBreit(tt(x.message))); } }} /> {fotos.length > 0 && <span className="hint">{fotos.map((f) => f.name).join(" · ")} <button type="button" className="linkbtn" onClick={() => setFotos([])}>{tt("Fotos entfernen")}</button></span>}</label>
            {art === "uebernahme" && <>
              <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Schriftliche Bedingungen")}
                <textarea className="inp ta" rows={4} value={bedingungen} onChange={(e) => setBedingungen(e.target.value)}
                  placeholder={tt("Bedingungen der Nutzung (werden vom Mitarbeiter bestätigt)")} /></label>
              <label className="lbl fz-prot-check" style={{ gridColumn: "1 / -1" }}>
                <input type="checkbox" checked={bedingungenOk} onChange={(e) => setBedingungenOk(e.target.checked)} />
                <span>{tt("Ich habe die schriftlichen Bedingungen gelesen und stimme zu.")}</span></label>
              <label className="lbl fz-prot-check" style={{ gridColumn: "1 / -1" }}>
                <input type="checkbox" checked={schaeden} onChange={(e) => setSchaeden(e.target.checked)} />
                <span><b>{tt("Ich bestätige: Schäden und Strafen während meiner Nutzung übernehme ICH.")}</b></span></label>
            </>}
            <div style={{ gridColumn: "1 / -1" }}>
              <span className="lbl" style={{ display: "block" }}>{tt("Unterschrift")} *</span>
              <SignaturPad onChange={setUnterschrift} />
            </div>
            {/* S11 : le motif du refus, écrit ici, et il y reste jusqu'à la correction. */}
            {fehler && <div className="hint rot fp-form-fehler" style={{ gridColumn: "1 / -1" }}>{fzI("✕")}{fehler}</div>}
            {!selbst && (art !== "uebernahme" || ma) ? <FolgenTor geste="haus" folge={folgeFuer("fz_fahrer", { fahrzeugId: fahrzeug.id, maId: art === "uebernahme" ? ma.id : null, name: art === "uebernahme" ? ma.name : "" }, "Unterschreiben")} onTun={(fo) => { if (busy || !unterschrift) return false; speichern(fo); return true; }} /> : null}
            <div className="kf-lt-akt" style={{ gridColumn: "1 / -1" }}>
              {/* S38 (11.09.2026) — cette signature ENGAGE : l'homme prend sur
                  lui les dégâts et les amendes. Les deux serrures de
                  l'Übernahme se disent donc chacune, et se VOIENT.
                  Celle du TÜV était déjà écrite en haut du formulaire (l.108),
                  celle du permis dans la ligne 🪪 (l.124) : les deux phrases
                  sont RECOMPOSÉES ici avec les mêmes morceaux et les mêmes
                  fonctions, jamais réécrites à la main — c'est exactement la
                  faute que le n°332 avait déjà coûtée à cette porte. */}
              {/* 01.10.2026 · Wortlaut 318 — LA PLEINE LARGEUR SE DEMANDE
                  MAINTENANT. `.btn-prim` ne la prend plus d'office : elle
                  écrasait ses voisins partout où le geste principal vit PARMI
                  d'autres, et trente-trois endroits avaient déjà dû la défaire
                  à la main. Ici elle est JUSTE, et le banc de ce territoire
                  l'avait déjà écrit : « le Speichern du protocole de remise vit
                  seul au bas d'un bottom-sheet, pleine largeur y est la bonne
                  réponse ». Elle est donc dite, au lieu d'être héritée. */}
              <button className="btn-prim btn-prim-breit" disabled={busy || !!statusSperre || !!rueckSperre || !!(art === "uebernahme" && tuevSperre) || (art === "uebernahme" && (ma || maName) && !fs.fahrbereit)}
                title={statusSperre || rueckSperre ? tt(statusSperre || rueckSperre) : art === "uebernahme" && tuevSperre ? `${tt(tuevSperre.wort)} ${tuevSperre.datum} — ${tt(tuevSperre.hinweis)}`
                  : (art === "uebernahme" && (ma || maName) && !fs.fahrbereit ? (() => {
                    const sp = fuehrerscheinSperre(fs);
                    const g = fuehrerscheinSperrGrund(fsAkte);
                    if (!sp) return tt(fs.label);
                    return `${tt(g ? g.wort : sp.grund)}${g && g.datum ? " " + g.datum : ""} — ${tt("Übernahme nicht möglich")} · ${tt(fuehrerscheinSperreHinweis(sp, selbst))}`;
                  })() : "")}
                onClick={() => speichern()}>
                {fzI("✓")}{art === "uebernahme" ? tt("Übernahme verbindlich unterschreiben") : tt("Rückgabe verbindlich unterschreiben")}</button>
              <button className="btn-ghost sm" disabled={busy} onClick={onClose}>{tt("Abbrechen")}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
