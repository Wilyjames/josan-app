// Wortlaut n°193 : la documentation se lit sur UNE feuille et dit tout — trois
// pas à l'écran, une seule feuille rendue, et la colonne « Weitere Angaben »
// exhaustive plutôt qu'un résumé.
// ============================================================
//  DOKUMENTATION — l'écran d'UNE Abteilung.
//
//  ORDRE DE PROPRIETAIRE (11.09.2026) — Wortlaut n°189 : « Chaque Abteilung doit pouvoir
//  télécharger une documentation de tout ce qui se fait dans son Abteilung,
//  télécharger la documentation par jour, par mois ou par an. La documentation
//  de chaque Abteilung doit pouvoir être envoyée à la Chefin, au Teamleiter ou
//  au Master … La documentation doit pouvoir être téléchargeable. »
//
//  12.09.2026 — LE LIVRE DE BORD (Wortlaut 195, les quinze décisions du n°197).
//  Le choix garde ses trois champs et en reçoit un quatrième, le Fokus (UN
//  objet : une Baustelle, un Fahrzeug, un Artikel, un Mitarbeiter) ; deux cases
//  disent ce qui part en plus (« mit Belegen (ZIP) », « mit Vorgangsprotokoll »,
//  décochée à l'ouverture — décision ⑨) ; la Woche est la quatrième période
//  (décision ⑦) ; l'Einsatzleitung a une quatrième sortie, le Bautagebuch
//  « für den Auftraggeber » (décision ④) ; la Geschäftsführung règle les seuils
//  des Auffälligkeiten (décision ⑥). La feuille porte un sommaire par objet.
//
//  TROIS GESTES, ET RIEN D'AUTRE : choisir, VOIR ce que la pièce contiendra
//  (Wortlaut 191 : rien ne part sans avoir été lu), puis TÉLÉCHARGER ou ENVOYER.
//
//  AUCUN react-query ICI, à dessein : cet écran n'observe aucun magasin, il
//  fabrique une pièce à la demande. Il se rend donc hors ligne
//  (react-dom/server) sans Provider — c'est ce que le banc mesure.
// ============================================================
import { useEffect, useMemo, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import ZentraleKopf from "../../gemeinsam/ZentraleKopf.jsx"; import { tt } from "../../../i18n.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";   // G6 (30.10)
import { useDateiAnsicht } from "../../../components/dateiAnsicht.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { clean } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { dokumentAbschnitte } from "../../../lib/export/dokument.js";
import DatumFeld from "../../../components/DatumFeld.jsx"; import { DokumentationZwilling } from "../../zwillingRegler/verhalten/AlarmZwilling.jsx";
import {
  PERIODEN, PERIODE_LABEL, EMPFAENGER, abteilungenFuer, periodeSpanne,
  dokuDateiname, tagLabel,
  LEER_TEXT,
} from "../logic.js";
import { dokumentationRepository, hatBuch } from "../repository.js";
import { ausgabeFreigegeben, vorschauSchluessel, AUSGABE_SPERRE_TEXT, berlinTagVon, letzteAnfrage, abschnittSchluessel, OHNE_NETZ_TEXT } from "../logic.js"; import { mitNetzWache } from "../netzWache.js";
import { SCHWELLEN } from "../regeln.js";
import { hatRecht } from "../../../lib/rechte.js"; import BautagebuchBuero from "../../bautagebuch/components/BautagebuchBuero.jsx";   // T48

function Sec({ ic, t, sub, chip, children }) {
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone(ic)}</span><span className="sec-t">{tt(t)}</span>
        {chip != null && <span className="sec-act">{chip}</span>}</div>
      {sub && <div className="sec-sub">{tt(sub)}</div>}
      <div className="sec-b">{children}</div>
    </section>);
}

/** Qui règle les seuils (décision ⑥) : le droit nommé `sonder.doku_schwellen`
 *  (role_permissions, migration r33 20261029130000) — la même porte que le dépôt. */
const DOKU_SCHWELLEN_RECHT = "sonder.doku_schwellen";

/** 23.09.2026 (Gate Sweep ⑦) — la clef d'UN envoi (`clientRequestId`). */
const neuerSendeRuf = () => "dok-" + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);

export default function DokumentationBereich({ drole = "", akteur = "",
  schreibRechte = null, toast = null, mitarbeiter = [] }) {
  //  23.10.2026 · Wortlaut de Proprietaire — la piece d archive se REGARDE.
  const ansicht = useDateiAnsicht({ toast });
  const meine = useMemo(() => abteilungenFuer(drole, schreibRechte), [drole, schreibRechte]);
  const [abteilungId, setAbteilungId] = useState(() => (meine[0] ? meine[0].id : ""));
  const [art, setArt] = useState("tag");
  const [datum, setDatum] = useState(() => heuteIso());
  const [fokus, setFokus] = useState("");
  const [mitVerlauf, setMitVerlauf] = useState(false);
  const [mitBelegen, setMitBelegen] = useState(false);
  // Décision ⑭ : les petites images dans le PDF — décoché à l'ouverture,
  // comme le Vorgangsprotokoll : une pièce est sobre par défaut.
  const [mitBildern, setMitBildern] = useState(false);
  const [an, setAn] = useState("chefin");
  const [busy, setBusy] = useState("");
  const [vorschau, setVorschau] = useState(null);
  // Les seuils : le catalogue standard tout de suite (l'écran se rend hors
  // ligne), puis ce que la Geschäftsführung a réglé, dès que la porte répond.
  const [regeln, setRegeln] = useState(() => ({ roh: {}, schwellen: Object.fromEntries(SCHWELLEN.map((s) => [s.id, s.standard])), katalog: SCHWELLEN }));
  const [regelnOffen, setRegelnOffen] = useState(false);

  const spanne = useMemo(() => periodeSpanne({ art, datum }), [art, datum]);
  const gewaehlt = meine.find((a) => a.id === abteilungId) || null;
  const dateiname = gewaehlt ? dokuDateiname({ abteilungId, spanne, fokus }) : "";
  const sagen = (txt, stil) => { if (toast) toast(stil ? tt(txt) : "✓ " + tt(txt), stil); };
  const darfRegeln = hatRecht(DOKU_SCHWELLEN_RECHT, drole);
  const kundenVariante = abteilungId === "einsatzleitung";

  useEffect(() => {
    if (!darfRegeln) return;
    let lebt = true;
    dokumentationRepository.regelnLesen().then((r) => { if (lebt) setRegeln(r); }).catch(() => { /* la porte dit son motif à l'écriture */ });
    return () => { lebt = false; };
  }, [darfRegeln]);

  const wahl = () => ({ abteilungId, art, datum, fokus: clean(fokus), mitProtokoll: mitVerlauf, mitBelegen, mitBildern });
  const gemeinsam = () => ({
    abteilungId, art, datum, drole, akteur,
    schreibRechte: schreibRechte || null,
    fokus: clean(fokus), mitVerlauf, mitBildern,
  });
  const [lauf] = useState(() => ({ vorschau: letzteAnfrage(), archiv: letzteAnfrage() })); const zuruecksetzen = () => { lauf.vorschau.neu(); setVorschau(null); };   // rev-dokumentation 3 : changer le choix périme l'aperçu EN ROUTE

  const anzeigen = async () => {
    if (!gewaehlt) return; if (typeof navigator !== "undefined" && navigator.onLine === false) { zuruecksetzen(); sagen(OHNE_NETZ_TEXT, "warn"); return; }   // rev-dokumentation 14 (parcours 088-1) : hors ligne, aucune pièce — elle « belegt » ce qui n'a pas été lu
    setBusy("vorschau"); const meinLauf = lauf.vorschau.neu();
    try {
      const r = await mitNetzWache(() => dokumentationRepository.zusammenstellen(gemeinsam()));   // P038-3 (11.11) : le réseau tombe PENDANT la lecture → refus dit, boutons rendus (netzWache.js)
      // Wortlaut 191 : le document ENTIER (le même objet que le PDF) est montré,
      // et sa clé dit pour quel choix ; télécharger et envoyer s'ouvrent après.
      if (lauf.vorschau.gilt(meinLauf)) setVorschau({   // rev-dokumentation 3 : la réponse d'un choix quitté ne s'affiche plus
        schluessel: vorschauSchluessel(wahl()),
        // 23.09.2026 (Gate Sweep ⑦) — la clef de l'ENVOI de cette pièce,
        // frappée avec l'aperçu qui l'autorise (Wortlaut 191) : un second
        // départ du même envoi rend celui déjà fait, au lieu de refaire
        // sonner le destinataire (`dokumentationRepository.senden`).
        sendeRuf: neuerSendeRuf(),
        // S115-7 : le resultat ENTIER est garde — telecharger et envoyer
        // remettent CETTE piece-la, sans la reassembler sur des donnees qui
        // ont peut-etre bouge depuis la lecture (Wortlaut 191).
        ergebnis: r,
        dok: r.dok,
        abteilung: r.abteilung.label,
        zeitraum: r.spanne.label || r.spanne.schluessel,
        vorgaenge: r.eintraege.length,
        ausArchiv: r.ausArchiv,
        stand: r.stand,
        hatBuch: r.hatBuch,
        anlagen: (r.buch && r.buch.anlagen) || [],
        abschnitte: r.abschnitte,
        auffaelligkeiten: (r.buch && r.buch.auffaelligkeiten ? r.buch.auffaelligkeiten.length : 0),
        offen: (r.buch && r.buch.offen ? r.buch.offen.length : 0),
      });
    } catch (e) { if (lauf.vorschau.gilt(meinLauf)) sagen(e.message, "err"); }
    setBusy("");
  };

  // Wortlaut 191 : sans la documentation lue à l'écran pour CE choix, ni PDF ni envoi.
  const freigegeben = ausgabeFreigegeben(vorschau, wahl());

  const herunterladen = async () => {
    if (!gewaehlt) return;
    if (!freigegeben) { sagen(AUSGABE_SPERRE_TEXT, "warn"); return; }
    setBusy("pdf");
    try {
      const r = await dokumentationRepository.erstellen({ ...gemeinsam(), vorbereitet: vorschau.ergebnis });
      if (mitBelegen) {
        // Décision ⑭ : les pièces partent en ZIP à côté du PDF — le PDF, puis
        // chaque Beleg nommé dans « Anlagen », avec l'inventaire.
        const a = await dokumentationRepository.archivMitBelegen({ dok: r.dok, anlagen: (r.buch && r.buch.anlagen) || [], akteur, drole });
        blobLaden(new Blob([a.daten], { type: "application/zip" }), a.name);
        sagen("Dokumentation mit Belegen heruntergeladen"); if (a.verzeichnisFehlt) sagen("Archiv unvollständig — Inhaltsverzeichnis fehlt", "warn");
      } else {
        // Le moteur PDF de la maison — le MÊME gabarit que le Nachweis et la
        // Rentabilität ; il déclenche lui-même le téléchargement du navigateur.
        const { erzeugePremiumPdf } = await import("../../../lib/export/pdf.js");
        await erzeugePremiumPdf(r.dok);
        sagen("Dokumentation heruntergeladen");
      }
      // S118-1 : la piece est partie entre les mains de quelqu'un ; si le
      // registre ne l'a pas prise, l'ecran le DIT (K0 : la source qui n'a pas
      // pu lire se nomme) au lieu de laisser croire a un numero.
      if (r.archivFehler) sagen(r.archivFehler, "warn"); if (r.archivKundeFehler) sagen(tt("Die Fassung für den Kunden wurde nicht archiviert") + ": " + r.archivKundeFehler, "warn");
      // S115-5 : le telechargement archive la piece — la liste d'en dessous
      // doit la montrer tout de suite, pas au prochain changement d'Abteilung.
      ladeArchiv();
    } catch (e) { sagen(e.message, "err"); }
    setBusy("");
  };

  // Décision ④ : la quatrième sortie de l'Einsatzleitung, sans données internes.
  const fuerAuftraggeber = async () => {
    if (!gewaehlt || !kundenVariante) return;
    if (!freigegeben) { sagen(AUSGABE_SPERRE_TEXT, "warn"); return; }
    setBusy("kunde");
    try {
      const r = await dokumentationRepository.erstellen({ ...gemeinsam(), variante: "kunde" });
      if (!r.varianten || !r.varianten.kunde) throw new Error("Für diese Abteilung gibt es keine Fassung für den Auftraggeber");
      const { erzeugePremiumPdf } = await import("../../../lib/export/pdf.js");
      await erzeugePremiumPdf(r.varianten.kunde);
      sagen("Bautagebuch für den Auftraggeber heruntergeladen");
      if (r.archivFehler) sagen(r.archivFehler, "warn"); if (r.archivKundeFehler) sagen(tt("Die Fassung für den Kunden wurde nicht archiviert") + ": " + r.archivKundeFehler, "warn");
      ladeArchiv();   // S115-5
    } catch (e) { sagen(e.message, "err"); }
    setBusy("");
  };

  const senden = async () => {
    if (!gewaehlt) return;
    if (!freigegeben) { sagen(AUSGABE_SPERRE_TEXT, "warn"); return; }
    setBusy("senden");
    try {
      const r = await dokumentationRepository.erstellen({ ...gemeinsam(), vorbereitet: vorschau.ergebnis });
      // Décision ③ : le Teamleiter reçoit la fassung sans montants quand elle existe.
      const dokFuer = dokumentationRepository.fuerEmpfaenger(r, an);
      // La MÊME pièce que le téléchargement, en data-URL : elle est déposée au
      // magasin (`file:<id>`) puis voyage avec la cloche. Deux moteurs pour la
      // même pièce, ce serait deux gabarits qui divergent.
      const { pdfDatenUrl } = await import("../../../lib/export/pdf.js");
      const datei = await pdfDatenUrl(dokFuer);
      const res = await dokumentationRepository.senden({
        abteilungId, spanne: r.spanne, an, datei, dok: dokFuer, fokus: clean(fokus),
        variante: dokFuer !== r.dok ? "ohneBetraege" : "",
        akteur, drole, schreibRechte: schreibRechte || null,
        clientRequestId: (vorschau && vorschau.sendeRuf) || null,
        betraege: dokFuer === r.dok && !!(r.varianten && r.varianten.ohneBetraege),   // R33
      });
      // L'envoi est parti : le suivant, s'il est voulu, est un NOUVEL envoi —
      // il reçoit sa propre clef (deux envois délibérés restent deux envois).
      if (!res.meldungFehler) setVorschau((v) => (v ? { ...v, sendeRuf: neuerSendeRuf() } : v));   // Meldung nicht raus : derselbe Ruf, der zweite Versuch bleibt EIN Envoi
      if (res.meldungFehler) sagen(`${tt("Die Dokumentation ist abgelegt, aber ohne Meldung. Bitte noch einmal senden an")} ${res.an.label}.`, "warn"); else sagen(`Dokumentation an ${res.an.label} gesendet`);
      // S118-1 : l'envoi a eu lieu, mais le registre a peut-etre refuse la
      // piece. Elle est alors partie SANS numero : ca se dit, ca ne se tait
      // pas derriere un « gesendet » (n°158).
      if (res.archivFehler) sagen(res.archivFehler, "warn"); if (res.archivKundeFehler) sagen(tt("Die Fassung für den Kunden wurde nicht archiviert") + ": " + res.archivKundeFehler, "warn");
      ladeArchiv();
    } catch (e) { sagen(e.message, "err"); }
    setBusy("");
  };

  // 12.09.2026 (⑮) — l'archive de cette Abteilung : numéro, version, ce qui a changé.
  const [archiv, setArchiv] = useState([]); const [archivFehler, setArchivFehler] = useState(false);   // G6 / 21 F11 : une lecture tombée n'est pas une archive vide
  const ladeArchiv = () => {
    if (!abteilungId) return;
    const meinLauf = lauf.archiv.neu(); dokumentationRepository.archivListe({ abteilungIds: [abteilungId], drole }).then((l) => { if (!lauf.archiv.gilt(meinLauf)) return; setArchivFehler(false); setArchiv(l || []); }).catch(() => { if (!lauf.archiv.gilt(meinLauf)) return; setArchiv([]); setArchivFehler(true); });   // rev-dokumentation 3 : seule la DERNIÈRE lecture (l'Abteilung choisie) remplit le tableau
  };
  useEffect(() => { ladeArchiv(); }, [abteilungId]); // eslint-disable-line react-hooks/exhaustive-deps
  //  23.10.2026 — la piece d archive se REGARDE. Elle tombait dans le dossier
  //  des telechargements, et l ecran ne montrait rien.
  const archivOeffnen = (e) => ansicht.oeffnen(e.dateiId, e.dateiName || e.nummer + ".pdf");

  const regelnSpeichern = async () => {
    if (!regeln) return;
    setBusy("regeln");
    try {
      const r = await dokumentationRepository.regelnSpeichern({ schwellen: regeln.roh, drole, akteur });
      setRegeln({ ...regeln, schwellen: r.schwellen, roh: r.roh });
      sagen("Schwellen gespeichert");
      zuruecksetzen();
    } catch (e) { sagen(e.message, "err"); }
    setBusy("");
  };

  if (!meine.length) {
    return (
      <Sec ic="📘" t="DOKUMENTATION">
        <div className="hint" data-anker="dokumentation.ohne-abteilung">{tt("Für dieses Profil ist keine Abteilung zum Dokumentieren hinterlegt.")}
          {" "}{tt("Die Geschäftsführung vergibt dieses Recht unter Stammdaten › Schreibrechte.")}</div>
      </Sec>);
  }

  const sommaire = vorschau ? dokumentAbschnitte(vorschau.dok).filter((a) => a.ebene === 1) : [];

  /* 14.10.2026, ANC3 — la racine de l'écran porte le nom de la vue (décision ④,
     forme K16), comme `BilanzSchirm.jsx:39`. `dokumentation` (37 cit.,
     KONTROLLE) et `hoch474-dokumentation` (1 cit., V3) demandent la MÊME
     valeur : une seule pose. Elle ne va PAS dans `Sec`, qui sert aussi la
     seconde section de ce fichier — une ancre nomme UN élément (banc n°467 ④) —
     mais sur une enveloppe `.jt-tor`, la classe `display:contents` de la maison
     (`styles.js:20207`, comme `App.jsx:6174`) : aucune boîte, aucun pixel. */
  return (
    <div className="jt-tor rf-qm-doku" data-anker="dokumentation"><ZentraleKopf anker="dokumentation-zentrale" titel="Dokumentation" /><DokumentationZwilling archiv={archivFehler ? null : archiv} mitarbeiter={mitarbeiter} oeffnen={archivOeffnen} />
    <Sec ic="📘" t="DOKUMENTATION DER ABTEILUNG"
      sub="Alles, was in diesem Zeitraum getan wurde: das Buch der Abteilung — geplant und geschehen, Abweichungen mit Grund, offene Posten, Belege."
      chip={<span className="kf-chip grau">{tt(DROLE_LABEL[drole] || drole)}</span>}>

      {/* 11.09.2026, 23 h — « formate mieux l'onglet Dokumentation » (Proprietaire) :
          trois pas lisibles, une feuille. Pas 1 le choix, pas 2 la lecture à
          l'écran, pas 3 la sortie (PDF ou envoi), qui ne s'ouvre qu'après le pas 2.
          08.10.2026 · Wortlaut 455 (inventaire des manques) : l'écran ne
          portait AUCUNE ancre, ni sonde ni Tutorial ne pouvaient le viser
          (clause 232). Chaque zone porte maintenant `dokumentation.*`. */}
      <div className="dok-schritte no-print" data-anker="dokumentation.schritte">
        <div className={"dok-schritt " + (vorschau ? "done" : "on")}>
          <span className="nr">1</span><span>{tt("Auswahl")}: {tt("Abteilung")} · {tt("Zeitraum")} · {tt("Datum")} · {tt("Fokus")}</span></div>
        <div className={"dok-schritt " + (freigegeben ? "done" : vorschau ? "on" : "")}>
          <span className="nr">2</span><span>{tt("Vorschau")}: {tt("Inhalt anzeigen")}</span></div>
        <div className={"dok-schritt " + (freigegeben ? "on" : "")}>
          <span className="nr">3</span><span>{tt("Als PDF herunterladen")} · {tt("Senden")}</span></div>
      </div>

      <div className="dok-wahl" data-anker="dokumentation.wahl">
        <label className="lbl">{tt("Abteilung")}
          {/* S115-6 : le Fokus est un objet DE l'Abteilung quittee — un nom de
              Mitarbeiter garde en changeant d'Abteilung filtrerait le livre
              suivant sur un objet qui ne lui appartient pas. */}
          <JosanWahl className="inp" value={abteilungId} onChange={(e) => { setAbteilungId(e.target.value); setFokus(""); zuruecksetzen(); }}>
            {meine.map((a) => <option key={a.id} value={a.id}>{a.ikone} {tt(a.label)}</option>)}
          </JosanWahl></label>
        <label className="lbl">{tt("Zeitraum")}
          <JosanWahl className="inp" value={art} onChange={(e) => { setArt(e.target.value); zuruecksetzen(); }}>
            {PERIODEN.map((p) => <option key={p} value={p}>{tt(PERIODE_LABEL[p])}</option>)}
          </JosanWahl></label>
        <label className="lbl">{tt("Datum")}
          <DatumFeld className="inp" value={datum} onChange={(e) => { setDatum(e.target.value); zuruecksetzen(); }} /></label>
        {/* 12.09.2026, ordre de Proprietaire : « on peut sélectionner le Mitarbeiter
            et on voit toute sa documentation par jour, par semaine, par mois,
            par an ». On CHOISIT dans la liste de la maison : un nom tapé à la
            main se trompe d'une lettre et rend un livre vide sans le dire. */}
        {abteilungId === "mitarbeiter" ? (
          <label className="lbl">{tt("Mitarbeiter")}
            <JosanWahl className="inp" value={fokus} onChange={(e) => { setFokus(e.target.value); zuruecksetzen(); }}>
              <option value="">{tt("— Mitarbeiter wählen —")}</option>
              {(mitarbeiter || []).map((m) => <option key={m.id || m.name} value={m.name}>{m.name}</option>)}
            </JosanWahl></label>
        ) : (
          <label className="lbl">{tt("Fokus")}
            <input className="inp" value={fokus}
              placeholder={tt("Eine Baustelle, ein Fahrzeug, ein Artikel, ein Mitarbeiter — leer = alles")}
              onChange={(e) => { setFokus(e.target.value); zuruecksetzen(); }} /></label>
        )}
        <label className="lbl dok-check">
          <input type="checkbox" checked={mitVerlauf} onChange={(e) => { setMitVerlauf(e.target.checked); zuruecksetzen(); }} />
          <span>{tt("mit Vorgangsprotokoll (Anhang)")}</span></label>
        <label className="lbl dok-check">
          <input type="checkbox" checked={mitBelegen} onChange={(e) => { setMitBelegen(e.target.checked); zuruecksetzen(); }} />
          <span>{tt("mit Belegen (ZIP)")}</span></label>
        <label className="lbl dok-check">
          <input type="checkbox" checked={mitBildern} onChange={(e) => { setMitBildern(e.target.checked); zuruecksetzen(); }} />
          <span>{tt("kleine Bilder im PDF")}</span></label>
      </div>

      <div className="dok-meta" data-anker="dokumentation.meta">
        <span>{tt("Erfasster Zeitraum")}: <b>{tagLabel(spanne.von)} – {tagLabel(spanne.bis)}</b>{art === "woche" ? <> · <b>{spanne.label}</b></> : null}</span>
        <span>{tt("Datei")}: <b className="fns">{dateiname}</b></span>
        {gewaehlt && !hatBuch(gewaehlt.id) &&
          <span className="kf-chip grau">{tt("Fachdaten (Buch folgt)")}</span>}
      </div>

      {/* La règle propre à l'Einsatzleitung se lit AVANT de produire la pièce,
          pas seulement dedans : celui qui l'envoie doit savoir ce qu'elle
          contient (Anordnung 11.09.2026). */}
      {abteilungId === "einsatzleitung" &&
        <div className="dok-hinweis">
          {tt("In dieser Abteilung zählt ausschließlich der Mitarbeiter, der in der Spalte „Abgerechnet als“ steht.")}
        </div>}

      {darfRegeln && regeln && (
        <details className="dok-regeln no-print" open={regelnOffen} onToggle={(e) => setRegelnOffen(e.target.open)}>
          <summary>⚙ {tt("Schwellen der Auffälligkeiten")} <span className="fns">{tt("Standardwerte, von der Geschäftsführung regelbar")}</span></summary>
          <div className="dok-regeln-felder">
            {SCHWELLEN.map((s) => (
              <label key={s.id} className="lbl">{tt(s.label)}
                <input className="inp" type="number" min="0" step="1" value={regeln.roh[s.id] == null ? "" : regeln.roh[s.id]}
                  placeholder={String(s.standard)}
                  onChange={(e) => setRegeln({ ...regeln, roh: { ...regeln.roh, [s.id]: e.target.value } })} />
              </label>))}
          </div>
          <div className="dok-aktion">
            <button className="btn-prim" disabled={!!busy} onClick={regelnSpeichern}>💾 {busy === "regeln" ? tt("…") : tt("Schwellen speichern")}</button>
            <span className="fns">{tt("Leer = Standardwert. Eine Änderung gilt für jede neue Dokumentation.")}</span>
          </div>
        </details>)}

      {abteilungId === "mitarbeiter" && !clean(fokus) &&
        <div className="dok-hinweis">{tt("Die Mitarbeiter-Chronik gehört zur Personalakte: bitte oben einen Mitarbeiter wählen.")}</div>}
      <div className="dok-aktion no-print" data-anker="dokumentation.aktion">
        <button className="btn-dark" data-anker="dokumentation.anzeigen" disabled={!!busy} onClick={anzeigen}>
          👁 {busy === "vorschau" ? tt("…") : tt("Inhalt anzeigen")}</button>
        {!freigegeben &&
          <span className="fns">{tt("Zuerst „Inhalt anzeigen“: die Dokumentation wird vor dem Herunterladen oder Senden auf dem Bildschirm gelesen.")}</span>}
      </div>

      {vorschau && (
        <div className="kf-liste" data-anker="dokumentation.vorschau" style={{ marginTop: 12 }}>
          <div className="kf-item">
            <div className="kf-item-h">
              <b className="kf-item-t">📘 {tt(vorschau.abteilung)} · {vorschau.zeitraum}</b>
              <span className="grow" />
              <span className={"kf-chip " + (vorschau.stand === "endgueltig" ? "gruen" : "grau")}>{vorschau.stand === "endgueltig" ? tt("endgültig") : tt("vorläufig")}</span>
              {vorschau.hatBuch && <span className={"kf-chip " + (vorschau.auffaelligkeiten ? "orange" : "grau")}>{tt("Auffälligkeiten")}: {vorschau.auffaelligkeiten}</span>}
              {vorschau.hatBuch && <span className={"kf-chip " + (vorschau.offen ? "blau" : "grau")}>{tt("Offene Posten")}: {vorschau.offen}</span>}
              {vorschau.anlagen.length > 0 && <span className="kf-chip grau">{tt("Belege")}: {vorschau.anlagen.length}</span>}
              {mitVerlauf && <span className={"kf-chip " + (vorschau.vorgaenge ? "blau" : "grau")}>
                {vorschau.vorgaenge} {tt("Vorgänge im Verlauf")}</span>}
              {vorschau.ausArchiv > 0 && mitVerlauf &&
                <span className="kf-chip grau">{vorschau.ausArchiv} {tt("aus dem Archiv")}</span>}
            </div>
          </div>
          {sommaire.length > 0 && (
            <div className="kf-item dok-nav">
              <b className="kf-item-t">{tt("Inhalt")}</b>
              <div className="dok-nav-links">
                {sommaire.map((a) => <a key={a.anker} href={"#dok-" + a.anker}>{a.titel}</a>)}
              </div>
            </div>)}
          {vorschau.abschnitte.map((a, i) => (
            <div key={abschnittSchluessel(a, i)} className="kf-item">
              <div className="kf-item-h">
                <b className="kf-item-t">{tt(a.titel)}</b>
                <span className="grow" />
                <span className={"kf-chip " + (a.anzahl ? "gruen" : "grau")}>{a.anzahl}</span>
              </div>
            </div>
          ))}
          {!vorschau.vorgaenge && !vorschau.abschnitte.some((a) => a.anzahl) &&
            <div className="hint">{tt(LEER_TEXT)}</div>}
        </div>
      )}
      {vorschau && <DokumentAnsicht dok={vorschau.dok} />}

      <div className={"dok-ausgabe no-print" + (freigegeben ? "" : " zu")}>
        <button className="btn-prim" disabled={!!busy || !freigegeben}
          title={!freigegeben ? tt("Zuerst „Inhalt anzeigen“: die Dokumentation wird vor dem Herunterladen oder Senden auf dem Bildschirm gelesen.") : ""}
          onClick={herunterladen}>
          📄 {busy === "pdf" ? tt("…") : mitBelegen ? tt("Mit Belegen herunterladen (ZIP)") : tt("Als PDF herunterladen")}</button>
        {kundenVariante &&
          <button className="btn-ghost" disabled={!!busy || !freigegeben}
            title={!freigegeben ? tt("Zuerst „Inhalt anzeigen“: die Dokumentation wird vor dem Herunterladen oder Senden auf dem Bildschirm gelesen.")
              : tt("Das Bautagebuch ohne interne Angaben — für den Auftraggeber.")}
            onClick={fuerAuftraggeber}>
            🏗 {busy === "kunde" ? tt("…") : tt("Für den Auftraggeber (PDF)")}</button>}
        <span className="grow" />
        <label className="lbl">{tt("Senden an")}
          <JosanWahl className="inp w-kurz" value={an} onChange={(e) => setAn(e.target.value)}>
            {EMPFAENGER.map((e) => <option key={e.id} value={e.id}>{tt(e.label)}</option>)}
          </JosanWahl></label>
        <button className="btn-prim" disabled={!!busy || !freigegeben}
          title={!freigegeben ? tt("Zuerst „Inhalt anzeigen“: die Dokumentation wird vor dem Herunterladen oder Senden auf dem Bildschirm gelesen.") : ""}
          onClick={senden}>
          📨 {busy === "senden" ? tt("…") : tt("Senden")}</button>
      </div>
      {kundenVariante && <BautagebuchBuero spanne={spanne} />}{/* T48 : les entrées du Bautagebuch et leurs cases « an Auftraggeber freigeben » (AUS : rien) */}
      {/* 12.09.2026, décision ⑮ — chaque pièce produite est figée, numérotée,
          versionnée : l'archive de l'Abteilung se relit ici, et chaque pièce
          se rouvre telle qu'elle est partie. */}
      <details className="dok-regeln no-print dok-archiv" data-anker="dokumentation.archiv">
        <summary>🗂 {tt("Archiv der Dokumentationen")} <span className="fns">{archiv.length ? archiv.length : tt("Nummer und Version werden beim Herunterladen oder Senden vergeben.")}</span></summary>
        {/* 21.10.2026 · SIM5 X16 — LE TABLEAU DE L'ARCHIVE VIT MAINTENANT
            DANS SON PROPRE COMPOSANT, `ArchivTabelle` (bas de ce fichier).
            Deux raisons, et aucune n'est cosmetique.

            ① Il se MESURE. Le reste de cet ecran se rend hors ligne
               (react-dom/server, en-tete de ce fichier), mais l'archive
               arrive par un effet : sous `renderToStaticMarkup`, la liste
               est vide et le tableau n'existe pas. Aucun banc ne pouvait
               donc lire la chaine d'ancetres que ses cellules portent —
               exactement ce qu'il fallait lire pour prouver qu'a 375 px
               elles sortent de l'ecran (ABW-X16-LANG-16/-17/-18/-22,
               `ist/formes-X16.json`, jusqu'a 332 px hors du cadre, et le
               bouton « Öffnen » de la derniere colonne avec eux).

            ② Il se REPLIE. Neuf colonnes ne tiennent pas dans 375 px : la
               maison a pour cela `ts-karten` / `tbl-karten`, qui changent
               la ligne en carte sous 620 px. C'est le meme geste que le
               Datencenter avait deja fait (« la ou la LECTURE prime, la
               carte bat le tableau qui glisse ») : sans toucher la feuille.

            Le compte de lignes ne bouge pas : le bloc parti en bas est
            remplace ligne pour ligne (LAUF 4 : remplacer, jamais inserer). */}
        {archiv.length === 0
          ? (archivFehler ? <LeseFehlerHinweis fehler onErneut={ladeArchiv} className="hint" text={tt("Das Archiv konnte nicht gelesen werden — es ist also nicht unbedingt leer.")} /> : <div className="hint">{tt("Keine archivierte Dokumentation für diese Abteilung.")}</div>)
          : <ArchivTabelle archiv={archiv} oeffnen={archivOeffnen} />}
      </details>
    </Sec>
      {ansicht.datei &&
        <DateiVorschau file={ansicht.datei} name={ansicht.datei.name} onClose={ansicht.schliessen} />}
    </div>
  );
}

/** Le téléchargement d'un Blob par le mécanisme de la maison (un <a download>,
 *  une URL révoquée) — le même geste que le Postfach. */
function blobLaden(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
}

// ------------------------------------------------------------
//  LE BOUTON DES POSTFÄCHER — « Le Baustellen-Postfach doit pouvoir être
//  téléchargeable ainsi que le Fahrzeug-Postfach ».
//
//  Il vit ICI, avec le reste de la documentation, et les deux Postfächer
//  l'importent : un seul bouton, un seul comportement, un seul journal.
//  L'écran apporte ses `stuecke` — c'est lui qui sait ce que SON Postfach
//  contient ; la porte relit les binaires et nomme ce qui manque.
// ------------------------------------------------------------
export function PostfachDownload({ art = "baustelle", titel = "", stuecke = [],
  akteur = "", drole = "", toast = null, className = "btn-ghost sm" }) {
  const [busy, setBusy] = useState(false);
  const anzahl = (stuecke || []).length;
  const laden = async () => {
    setBusy(true);
    try {
      const r = await dokumentationRepository.postfachArchiv({
        art, titel, stuecke, akteur, drole });
      // Le téléchargement passe par le mécanisme de la maison — un Blob, un
      // <a download>, une URL révoquée (`lib/files.js#downloadText` fait de
      // même pour le texte ; ici le contenu est binaire).
      blobLaden(new Blob([r.daten], { type: "application/zip" }), r.name);
      if (toast) toast("✓ " + tt("Postfach heruntergeladen") + " — " + r.anzahl + " " + tt("Datei(en)")
        + (r.fehlend ? " · " + r.fehlend + " " + tt("ohne Datei im Speicher") : "")); if (toast && r.verzeichnisFehlt) toast(tt("Archiv unvollständig — Inhaltsverzeichnis fehlt"), "warn");
    } catch (e) { if (toast) toast(tt(clean(e.message)), "err"); }
    setBusy(false);
  };
  return (
    <button className={className + " no-print"} disabled={busy || !anzahl}
      title={tt("Alle Dokumente dieses Postfachs als ZIP-Archiv, mit Inhaltsverzeichnis als PDF.")}
      onClick={laden}>
      ⬇ {busy ? tt("…") : tt("Postfach herunterladen")}{anzahl ? ` (${anzahl})` : ""}
    </button>
  );
}

// ============================================================
//  11.09.2026, 22 h 45 — WORTLAUT 191 : LE DOCUMENT LUI-MÊME, SUR LA PAGE.
//  Proprietaire : « il faut qu'on puisse voir d'abord cette documentation sur la
//  page […] elle n'est pas visible ». Cette vue rend le MÊME objet que le PDF
//  (`dok` de buchZuDokument : titre, bornes, KPIs, remarques, les titres
//  d'objets, les paragraphes, chaque table avec ses colonnes et ses lignes),
//  bloc par bloc, dans l'ordre du fichier. Rien n'est recalculé ici : ce que
//  l'homme lit est ce qui partira. 12.09.2026 : les titres de section portent
//  une ancre (le sommaire de la feuille saute d'un objet à l'autre).
// ============================================================
export function DokumentAnsicht({ dok }) {
  if (!dok || !Array.isArray(dok.bloecke)) return null;
  const rechts = (b, j) => (b.ausrichtung && b.ausrichtung[j] === "r");
  let ankerNr = 0;
  return (
    <div className="dok-blatt" data-testid="dok-ansicht" data-anker="dokumentation.blatt">
      <div className="dok-blatt-kopf">
        <h3>📄 {dok.titel}</h3>
        <span className="unter">{dok.untertitel}</span>
      </div>
      {Array.isArray(dok.meta) && dok.meta.length > 0 &&
        <div className="dok-blatt-meta">
          {dok.meta.map(([k, v]) => <div key={k}>{tt(k)}<b>{v || "—"}</b></div>)}
        </div>}
      <div className="dok-blatt-body">
        <div className="dok-hinweis">{tt("Das ist Seite für Seite die Datei, die heruntergeladen oder gesendet wird.")}</div>
        {dok.bloecke.map((b, i) => {
          if (b.typ === "kpis") {
            return (
              <div key={i} className="dok-kpis">
                {(b.kpis || []).map((k) => (
                  <div key={k.label} className="dok-kpi"><span>{tt(k.label)}</span><b>{k.wert}</b>{k.sub ? <small>{k.sub}</small> : null}</div>))}
              </div>);
          }
          if (b.typ === "abschnitt") {
            const anker = "dok-" + (b.anker || `abschnitt-${ankerNr++}`);
            const H = b.ebene === 1 ? "h3" : b.ebene === 2 ? "h4" : "h5";
            return (
              <div key={i} id={anker} className={"dok-objekt e" + (b.ebene || 1)}>
                <H>{tt(b.titel)}</H>
                {b.untertitel ? <div className="dok-objekt-unter">{b.untertitel}</div> : null}
              </div>);
          }
          if (b.typ === "absatz" || (b.typ === "text" && b.stil === "absatz")) {
            return <p key={i} className="dok-absatz">{b.text}</p>;
          }
          if (b.typ === "text") {
            return <div key={i} className={b.stil === "hinweis" ? "dok-hinweis" : "dok-text"}>{b.text}</div>;
          }
          if (b.typ === "bilder") {
            // Décision ⑭ : ce que l'aperçu montre est ce que le PDF portera.
            return (
              <div key={i} className="dok-abschnitt">
                {b.titel ? (
                  <div className="dok-abschnitt-h">
                    <h4>{tt(b.titel)}</h4>
                    <span className={"dok-zahl" + (b.bilder.length ? " voll" : "")}>{b.bilder.length}</span>
                  </div>) : null}
                <div className="dok-bilder">
                  {(b.bilder || []).map((bi, j) => (
                    <figure key={j} className="dok-bild">
                      <img src={bi.datenUrl} alt={bi.name} loading="lazy" />
                      <figcaption><b>{bi.name}</b>{bi.untertitel ? <span>{bi.untertitel}</span> : null}</figcaption>
                    </figure>))}
                </div>
              </div>);
          }
          if (b.typ === "tabelle") {
            const kopf = b.kopf || [];
            const zeilen = b.zeilen || [];
            return (
              <div key={i} className="dok-abschnitt">
                {b.titel ? (
                  <div className="dok-abschnitt-h">
                    <h4>{tt(b.titel)}</h4>
                    <span className={"dok-zahl" + (zeilen.length ? " voll" : "")}>{zeilen.length}</span>
                  </div>) : null}
                <div className="tbl-wrap">
                  <table className="tbl">
                    <thead><tr>{kopf.map((h, j) => <th key={j} className={rechts(b, j) ? "r" : ""}>{tt(h)}</th>)}</tr></thead>
                    <tbody>
                      {zeilen.length
                        ? zeilen.map((z, r) => (
                          <tr key={r}>{z.map((c, j) => <td key={j} className={rechts(b, j) ? "r tnum" : ""}>{c}</td>)}</tr>))
                        : <tr><td colSpan={kopf.length} className="leer">—</td></tr>}
                    </tbody>
                    {Array.isArray(b.summe) && b.summe.length > 0 &&
                      <tfoot><tr>{b.summe.map((c, j) => <td key={j} className={rechts(b, j) ? "r tnum" : ""}>{c}</td>)}</tr></tfoot>}
                  </table>
                </div>
              </div>);
          }
          return null;
        })}
      </div>
    </div>
  );
}

// ============================================================
//  L'ARCHIVE DE L'ABTEILUNG, EN TABLEAU — decision ⑮ du 12.09.2026 :
//  chaque piece produite est figee, numerotee, versionnee, et se relit ici.
//
//  Sorti de l'ecran le 21.10.2026 (SIM5, ligne O4) pour qu'un banc puisse le
//  rendre : la liste arrive par un effet, et `renderToStaticMarkup` n'en
//  joue aucun. Le markup est celui d'avant, a la lettre.
// ============================================================
export function ArchivTabelle({ archiv = [], oeffnen = () => {} }) {
  const [alle, setAlle] = useState(false); return (   // rev-dokumentation 12 : au-delà de 40 pièces, le tableau le DIT et ouvre le reste
    <div className="tbl-wrap ts-karten"><table className="tbl tbl-karten">
      <thead><tr><th>{tt("Nummer")}</th><th>{tt("Version")}</th><th>{tt("Zeitraum")}</th><th>{tt("Fassung")}</th><th>{tt("Erstellt am")}</th><th>{tt("Erstellt von")}</th><th>{tt("Stand")}</th><th>{tt("Geändert")}</th><th></th></tr></thead>
      <tbody>{archiv.slice(0, alle ? archiv.length : 40).map((e) => (
        <tr key={e.id}>
          <td className="tnum" data-lbl={tt("Nummer")}>{e.nummer}</td><td className="tnum" data-lbl={tt("Version")}>{e.version}</td>
          <td data-lbl={tt("Zeitraum")}>{tt(PERIODE_LABEL[e.art] || e.art)} {e.schluessel}{e.fokus ? " · " + e.fokus : ""}</td>
          <td data-lbl={tt("Fassung")}>{e.variante === "kunde" ? tt("für den Auftraggeber") : e.variante === "ohneBetraege" ? tt("Fassung ohne Beträge") : "—"}</td>
          <td data-lbl={tt("Erstellt am")}>{tagLabel(berlinTagVon(e.erstelltAm) || String(e.erstelltAm || "").slice(0, 10)) /* mod-dokumentation 9 : le jour de Berlin, pas celui d'UTC */}</td><td data-lbl={tt("Erstellt von")}>{rolleWort(e.von)}</td>
          <td data-lbl={tt("Stand")}>{e.stand === "endgueltig" ? tt("endgültig") : tt("vorläufig")}</td>
          <td className="fns" data-lbl={tt("Geändert")}>{(e.unterschied || []).join(" · ")}</td>
          {/* 16.10.2026 · BUGS-947 S117-5 — DEUX MANQUES DIFFERENTS DISAIENT
              LA MEME PHRASE. Une entree sans `dateiId` peut venir de deux
              histoires : la piece a ete deposee puis a disparu du magasin, ou
              son depot a ECHOUE au moment de l'archivage (`archivieren` pose
              alors `dateiFehler`). Elles ne se reglent pas pareil — la seconde
              se refait en retelechargeant la piece. Deux clefs deja traduites
              dans les cinq langues le disent, au lieu d'une seule. */}
          <td>{e.dateiId
            ? <button className="btn-ghost sm" onClick={() => oeffnen(e)}>📄 {tt("Öffnen")}</button>
            : <span className="fns">{e.dateiFehler ? tt("Speichern fehlgeschlagen") : tt("Datei nicht mehr im Speicher")}</span>}</td>
        </tr>))}</tbody>{!alle && archiv.length > 40 && <tfoot><tr><td colSpan={9} className="fns">{tt("Die neuesten 40 von")} {archiv.length} {tt("Dokumentationen")} · <button className="btn-ghost sm" onClick={() => setAlle(true)}>{tt("Alle anzeigen")}</button></td></tr></tfoot>}
    </table></div>
  );
}

// ============================================================
//  SIM5 · X16-LANG (21.10.2026) — « ERSTELLT VON » PEIGNAIT LE MOT DU
//  PROFIL TEL QUEL.
//
//  `archivieren` ecrit dans `von` soit le nom d'une PERSONNE, soit, faute
//  de personne nommee, le mot du profil (`DROLE_LABEL[drole]`,
//  repository.js). La mesure du staging a lu « Lohnbuchhaltung » dans cette
//  cellule en fr, en, tr, pl et ro (`evidence/s5-formes-base-brut.json`,
//  ecran `dokumentation`, 375 px) alors que le dictionnaire porte le mot
//  dans les cinq langues : ABW-X16-LANG-01/-04/-07/-10/-13.
//
//  On ne traduit que ce qui EST un mot de la maison : un `tt` pose sur
//  toute la valeur traduirait une personne qui s'appellerait comme un
//  profil. Meme regle, meme table que l'ecran du Datencenter.
// ============================================================
const ROLLEN_WORTE = new Set(Object.values(DROLE_LABEL).map((l) => String(l).trim()));

function rolleWort(v) {
  const s = String(v == null ? "" : v).trim();
  if (!s) return "—";
  return ROLLEN_WORTE.has(s) ? tt(s) : s;
}
