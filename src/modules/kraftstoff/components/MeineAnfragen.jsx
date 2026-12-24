// ============================================================
//  MeineAnfragen — liste MA (P3, cahier §1/§15) : statuts colorés,
//  saldo + historique des bewegungen, upload du Tankbelegs depuis
//  la transaction (photo + montant saisi + OCR-Vorschlag lazy).
//  Les DEUX montants (Vorschlag / freigegeben) restent visibles.
// ============================================================
import { useEffect, useRef, useState } from "react"; import { kfStand } from "../kfStand.js"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js";
import { WARTET_AUF_NETZ } from "../offlineWartend.js";   // BA-05 E2E hors ligne
import { tt } from "../../../i18n.js"; import { mitVorbehalt } from "../offlineVorbehalt.js";   // n°189 (AUS)
// n°310 (famille (ii), Wortlaut 162) : une seule autorite pour le mot
// du verrou — roles.js l. 400-402.
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
import { euro, tsLabel, uid } from "../../../lib/format.js";
import { dateienVorbereiten, ablehnungText, auswahlLauf, belegSendenGesperrt, dateienAblegen, VORBEREITUNG_TEXT, BELEG_WARTET_TEXT, BELEG_OHNE_NETZ_TEXT } from "../belegAuswahl.js";   // HOTFIX TANKBELEG 07.12 (H1/H2/H4)
// 23.10.2026 · Wortlaut de Proprietaire — « tout ce qui est upload dans l app doit
// pouvoir etre visible etreouvrable..lorsquon clik dessus ». Le geste d ouverture
// est celui de la maison, une fois : `DateiVorschau` montre, le hook lit et dit.
import { useDateiAnsicht } from "../../../components/dateiAnsicht.js";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import { AblehnungHinweis } from "./BelegAblehnen.jsx";   // M3 28.11 : kraftstoff:beleg_ablehnen
import OffenOhneBeleg from "./OffenOhneBeleg.jsx"; import { belegTeilannahmeAn, teilOffen } from "../belegTeilannahme.js";   // M3 28.11 : le reste sans Tankbeleg (kraftstoff:beleg_teilannahme_1128, AUS : rien)
import { monatDe, statusInfo, belegFehlt, belegDifferenz, routenPunkte, belegBasis, anfrageZeitpunkt, fahrtenDerAnfrage, fahrtenFreigegebenDer, fahrtenText } from "../logic.js"; import { tagAbsageAn, fahrtenAbgesagtDer, absageText } from "../tagAbsage.js";   // T45.2 (AUS kraftstoff:tag_absage_grund_1119)
import { belegTuerOffen, sendeKnopfGesperrt } from "../belegTuer.js";
// Bloc 16 : l'analyse complète — plusieurs PDF, plusieurs pages, Multitank.
import { erkenneDateien } from "../ocr.js";
import { useKraftstoff, useAufrechnungFreigeschaltet } from "../hooks.js";
import TransaktionsChat from "./TransaktionsChat.jsx"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { FUELREQ_KEY } from "../repository.js";   // T28 (12.11) : la panne n'est pas « rien »
import AnfrageFrise from "./AnfrageFrise.jsx"; import { tankFehlerMeldung } from "../tankFehlerText.js";   // 07.11 LAUF 4 MA : la frise de la maquette v22 · NUIT 21.11 : plus de « Kollision (veraltet): state:fuelreq » au toast
import ZahlFeld from "../../../components/ZahlFeld.jsx"; /* AUD-D10-301 (04.11.2026) : « 23,05 » restait 2305 dans un champ numérique */ 
const BEWEGUNG_LABEL = {
  tankbeleg_differenz: "Tankbeleg-Differenz",
  aufrechnung: "Aufrechnung",
  lohnabzug: "Lohnabzug",
  // 04.09.2026 — la contre-écriture d'une retenue reprise. Sans son nom, la
  // ligne s'affichait en clé brute (`lohnabzug_storno`) sur le compte du
  // Mitarbeiter, dans les six langues à la fois.
  lohnabzug_storno: "Storno",
  // 17.09.2026 — voir LeitstandBelege : c'est le compte du Mitarbeiter que
  // `vorschussFehlend` met en négatif, et c'est ici qu'il le lit.
  storno_vorschuss: "Fehlendes Geld",
  storno_vorschuss_storno: "Storno fehlendes Geld",
  korrektur: "Korrektur",
  auszahlung: "Auszahlung",
};

// HOTFIX TANKBELEG 07.12 (H4) : le motif de fuhrpark/fotoAnhang.js — la première coupure (réseau faible,
// navigator.onLine encore vrai) bascule dans la file hors ligne des fichiers, les suivants y vont
// directement. Le Tankbeleg ne part jamais sans ses pièces : sans file (démo, poste seul), on le dit.
async function belegDateienAblegen(ids, fotos, toast) {
  const r = await dateienAblegen(ids, fotos);
  if (r.ohneNetz) throw new Error(tt(BELEG_OHNE_NETZ_TEXT));
  if (r.wartend) toast && toast(tt(BELEG_WARTET_TEXT), "warn");
  return r;
}

export function BelegUpload({ anfrage, onEinreichen, toast, faellig = true }) {
  // Wortlaut 47.2 : PLUSIEURS tickets par demande (Multitank) — chaque
  // photo est lue par l'OCR, la somme fait le Vorschlag.
  const [fotos, setFotos] = useState([]);      // [{ name, type, data }]
  const [betrag, setBetrag] = useState("");
  const [ocr, setOcr] = useState(null);        // montant lu — SEULEMENT affiché
  const [tickets, setTickets] = useState([]);  // Bloc 16 : les champs lus par ticket
  const [ungelesen, setUngelesen] = useState([]); // fichiers dont AUCUN montant n'a pu être lu
  const [ocrLaeuft, setOcrLaeuft] = useState(false);
  const [busy, setBusy] = useState(false);
  const [vorbereitung, setVorbereitung] = useState(0);   // HOTFIX TANKBELEG 07.12 (H1) : sélections encore en préparation
  const fotosJetzt = useRef(fotos); useEffect(() => { fotosJetzt.current = fotos; }, [fotos]);
  const [gesendet, setGesendet] = useState(false);
  const ref = useRef();
  // BUGS-947 S148-3 / S148-7 : le numero de la derniere lecture OCR lancee.
  const ocrLauf = useRef(0);
  // ============================================================
  //  BUGS-947 S149-1 — LES OCTETS QUE PERSONNE NE RECLAMAIT PLUS.
  //
  //  Chaque tentative d envoi frappait un `uid()` NEUF par ticket et posait
  //  les octets AVANT l appel a la porte. Si la porte refusait (mois ferme,
  //  droit retire, reseau), l homme recliquait : une seconde serie d octets
  //  partait sous de nouveaux ids, et la premiere restait dans le magasin
  //  sans un Beleg qui la nomme — invisible, introuvable, ineffacable.
  //
  //  Les ids suivent donc la regle de la clef d envoi : frappes au premier
  //  essai, GARDES tant que l envoi n a pas abouti, reposes au succes. Le
  //  second essai reecrit les MEMES octets au MEME endroit. Ils retombent
  //  aussi des que le jeu de fichiers change — d autres fichiers sont un
  //  autre envoi.
  // ============================================================
  const dateiIdsRef = useRef(null);
  const dateiIds = (anzahl) => {
    const g = dateiIdsRef.current;
    if (g && g.length === anzahl) return g;
    const neu = Array.from({ length: anzahl }, () => uid());
    dateiIdsRef.current = neu;
    return neu;
  };
  // Baustellen servies par cette Tankfüllung (Wortlaut 19.07) : proposées depuis
  // l'Anfrage (multi-Baustelle) ; le MA coche celles réellement servies + trajet réel.
  const belegOpt = (Array.isArray(anfrage.baustellen) && anfrage.baustellen.filter((b) => b.schichtId).length)
    ? anfrage.baustellen.filter((b) => b.schichtId)
    : (anfrage.schichtId ? [{ schichtId: anfrage.schichtId, baustelle: (anfrage.schichtInfo && anfrage.schichtInfo.baustelle) || tt("Schicht") }] : []);
  const [served, setServed] = useState(() => new Set(belegOpt.map((o) => o.schichtId)));
  const [trajekt, setTrajekt] = useState("");
  const [kmStand, setKmStand] = useState("");

  // 11.11.2026 (M1.c-kraft, K2) : UNE lecture OCR, pour l'ajout COMME pour la suppression. La suppression relançait
  // une lecture sans compteur : celle des trois tickets, plus lente, écrasait celle des deux restants.
  // OCR en arrière-plan (tesseract.js + pdfjs lazy) — chaque fichier, chaque page, chaque ticket est lu (Bloc 16) ;
  // la SOMME fait le Vorschlag, JAMAIS substituée à la saisie du MA. Seule la dernière lancée a le droit d'écrire.
  const lesen = (liste) => {
    const n = ++ocrLauf.current;
    if (!liste.length) { setOcrLaeuft(false); return; }
    setOcrLaeuft(true);
    erkenneDateien(liste).then((r) => {
      if (n !== ocrLauf.current) return;
      setOcr(r.summe); setTickets(r.tickets); setUngelesen(r.nichtGelesen || []); setOcrLaeuft(false); });
  };

  const fotoWaehlen = async (ev) => {
    const files = [...(ev.target.files || [])];
    ev.target.value = "";
    if (!files.length) return;
    // HOTFIX TANKBELEG 07.12 : (H2) chaque fichier seul, le refusé nommé (tt) ;
    // (H1) l'envoi attend, et l'ajout part de l'état COURANT (plus `fotos` périmé).
    setVorbereitung((n) => n + 1);
    try {
      const { neue, abgelehnt } = await dateienVorbereiten(files);
      if (abgelehnt.length) toast && toast(ablehnungText(abgelehnt, tt), "err");
      if (!neue.length) return;
      setFotos((alt) => [...alt, ...neue]);
      const alle = [...fotosJetzt.current, ...neue]; fotosJetzt.current = alle;   // la liste que l'OCR lit : celle d'APRÈS l'ajout, même si deux sélections se chevauchent
      // BUGS-947 S149-1 : d autres fichiers sont un autre envoi.
      dateiIdsRef.current = null;
      setOcr(null); setTickets([]); setUngelesen([]);
      // ============================================================
      //  BUGS-947 S148-7 — LA LECTURE QUI REVIENT EN DERNIER GAGNAIT.
      //
      //  Chaque ajout de fichier relance une lecture OCR, et RIEN ne disait
      //  laquelle etait la plus recente : une lecture lancee sur deux tickets,
      //  plus lente, ecrasait en arrivant la lecture des QUATRE. Les valeurs
      //  perimees — `ocr`, `tickets`, `ungelesen` — partaient ensuite AVEC le
      //  Beleg (`ocrBetrag`, `ocrTickets`), et le gestionnaire comparait le
      //  montant saisi a la somme d un autre jeu de tickets.
      //
      //  Un compteur de course : seule la derniere lancee a le droit d ecrire.
      // ============================================================
      lesen(alle);
    } finally { setVorbereitung((n) => Math.max(0, n - 1)); }
  };

  const senden = async () => {
    if (!fotos.length) { toast && toast(tt("Zuerst den Beleg anhängen"), "warn"); return; }   // Audit 10.11.2026 (tank-fuhrpark M1) : pas de Tankbeleg sans pièce
    if (vorbereitung > 0) { toast && toast(tt(VORBEREITUNG_TEXT), "warn"); return; }   // HOTFIX TANKBELEG 07.12 (H1)
    const b = parseFloat(String(betrag).replace(",", "."));
    if (!(b >= 0)) { toast && toast(tt("Betrag angeben"), "warn"); return; }
    setBusy(true);
    // R3.4 (Kraftstoff zu langsam) : ✓ dès que L'ÉCRITURE du Beleg a passé ;
    // Zuordnung, cloches et Verlauf suivent sans retenir le bouton.
    let quittiert = false;
    const fertig = (r) => {
      if (quittiert) return;
      quittiert = true;
      setGesendet(true);   // 11.11.2026 (K3) : le formulaire reste plein jusqu'à la relecture — le bouton ne se réarme pas
      dateiIdsRef.current = null;
      const diff = r && r.differenz != null ? r.differenz : belegDifferenz(b, anfrage.betragFreigegeben != null ? +anfrage.betragFreigegeben : anfrage.transaktion.betrag);
      toast && toast(...kfStand(diff < 0
        ? `${tt("Beleg gesendet")} — ${tt("Differenz")} ${euro(diff)} ${tt("wird deinem Konto belastet")}`
        : tt("Beleg gesendet — danke!")));
      setBusy(false);
    };
    try {
      // Tous les tickets sont sauvés — le premier porte l'id historique,
      // les suivants voyagent dans dateiIds (multi-PDF du Bloc 4.2).
      const ids = dateiIds(fotos.length);
      await belegDateienAblegen(ids, fotos, toast);   // HOTFIX TANKBELEG 07.12 (H4)
      const r = await onEinreichen({
        transaktionId: anfrage.transaktion.id,
        dateiId: ids[0] || null, dateiIds: ids.slice(1),
        belegBetrag: b, ocrBetrag: ocr,
        // Bloc 16 : TOUS les champs lus (par ticket, avec incertitudes) —
        // archivés sur le Beleg pour la Prüfung du gestionnaire.
        ocrTickets: tickets,
        // n°242 : l'avertissement affiché juste au-dessus voyage AVEC le
        // Beleg. Il ne servait qu'ici, à celui qui n'arbitre pas.
        ocrNichtGelesen: ungelesen,
        baustellen: belegOpt.filter((o) => served.has(o.schichtId)),
        trajektReal: trajekt, kmStand, clientRequestId: ids[0] ? "beleg-" + ids[0] : null,   // 27.10.2026 (R3.2) : la clef de CET envoi (les ids des fichiers, gardés jusqu au succès) — un double clic ou un essai rejoué rend le Beleg déjà posé
      }, { geschrieben: fertig });
      fertig(r);
    } catch (err) { if (quittiert) console.warn("[kraftstoff] nach dem Beleg", err); else toast && toast(...tankFehlerMeldung(err)); }
    if (!quittiert) setBusy(false);
  };

  return (
    <div className="kf-beleg no-print">
      <div className="kf-beleg-h">🧾 <b>{faellig ? tt("Tankbeleg fehlt") : tt("Tankbeleg einreichen")}</b> — {tt("bitte Foto + Betrag einreichen")}</div>
      <div className="kf-beleg-row">
        {fotos.map((f, i) => (
          <span key={i} className="kfs-upok">📷 {f.name}
            <button aria-label={tt("Foto entfernen")} className="linkbtn del" onClick={() => {
              const rest = fotos.filter((_, j) => j !== i);
              dateiIdsRef.current = null;   // d'autres fichiers sont un autre envoi (S149-1)
              setFotos(rest); setOcr(null); setTickets([]); setUngelesen([]);
              lesen(rest);
            }}>✕</button></span>))}
        <button className="btn-ghost sm" onClick={() => ref.current && ref.current.click()}>
          📷 {fotos.length ? tt("weiteren Beleg hinzufügen") : tt("Beleg oder PDF hinzufügen")}</button>
        {/* Bloc 16 : PLUSIEURS fichiers, PDF compris — capture retirée
             (incompatible avec multiple sur certains mobiles). */}
        <input ref={ref} type="file" accept="image/*,application/pdf" multiple style={{ display: "none" }} onChange={fotoWaehlen} />
      </div>
      {belegOpt.length > 0 && (
        <div className="kf-beleg-row" style={{ flexDirection: "column", alignItems: "stretch", gap: 4 }}>
          <label className="lbl" style={{ margin: 0 }}>{tt("Für welche Baustelle(n) war diese Tankfüllung?")}</label>
          {belegOpt.map((o) => (
            <label key={o.schichtId} className="chk" style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <input type="checkbox" checked={served.has(o.schichtId)}
                onChange={() => setServed((s) => { const n = new Set(s); if (n.has(o.schichtId)) n.delete(o.schichtId); else n.add(o.schichtId); return n; })} />
              {o.baustelle}
            </label>
          ))}
          {/* 04.09 — RÈGLE (3), audit-felder l.208 : l'étiquette reste visible ;
              le placeholder ne garde qu'un exemple. */}
          <label className="lbl">{tt("Fahrtstrecke / Bemerkung")}
            <input className="inp" value={trajekt} onChange={(e) => setTrajekt(e.target.value)}
              placeholder={tt("Tatsächliche Fahrtstrecke / Bemerkung (optional)")} /></label>
        </div>
      )}
      <div className="kf-beleg-row">
        {/* 04.09 — RÈGLE (3), audit-felder l.209 : largeur de la maison en `ch`
            (R8) à la place d'un maxWidth de 160 px, et un vrai label.
            L'alignement à droite en chiffres tabulaires vient de R1. */}
        <label className="lbl">{tt("km-Stand")}
          <ZahlFeld className="inp w-menge" nachkomma={0} value={kmStand}
            placeholder={tt("km-Stand (Tacho)")} onChange={(e) => setKmStand(e.target.value)} /></label>
      </div>
      <div className="kf-beleg-row">
        <ZahlFeld className="inp kf-betrag" min="0" geld
          value={betrag} placeholder={tt("Betrag €")} onChange={(e) => setBetrag(e.target.value)} />
        {ocrLaeuft && <span className="kf-ocr laeuft">🔍 {tt("Beleg wird gelesen …")}</span>}
        {!ocrLaeuft && ocr != null && <span className="kf-ocr">🔍 {tt("Erkannt:")} {euro(ocr)}{tickets.length > 1 ? ` (${tickets.length} ${tt("Tickets")})` : ""}</span>}
        {/* Le montant lu ne vaut que pour ce qui a PU être lu. Un fichier
             illisible se dit ici, sinon la somme passe pour complète. */}
        {!ocrLaeuft && ungelesen.length > 0 && (
          <span className="kf-ocr warn">⚠️ {ungelesen.length} {tt("Datei(en) ohne lesbaren Betrag")} — {tt("Summe bitte selbst prüfen")}</span>)}
        <button className="btn-prim kf-beleg-send" disabled={sendeKnopfGesperrt({ busy, gesendet, fotos, betrag }) || vorbereitung > 0}
          title={!fotos.length ? tt("Zuerst den Beleg anhängen") : !String(betrag).trim() ? tt("Zuerst den Betrag eintragen") : undefined} onClick={senden}>
          {busy ? tt("Wird gesendet …") : vorbereitung ? tt(VORBEREITUNG_TEXT) : tt("Beleg senden")}
        </button>
      </div>
      {/* Bloc 16 : les champs lus, ticket par ticket — l'incertain se dit
           et demande la validation MANUELLE (la saisie du MA fait foi). */}
      {!ocrLaeuft && tickets.length > 0 && (
        <div className="kf-beleg-row" style={{ flexDirection: "column", alignItems: "stretch", gap: 2 }}>
          {tickets.map((t, i) => (
            <div key={i} className="fns">
              🎫 {t.datei}{t.seite ? ` · S.${t.seite}` : ""} — {[
                t.betrag != null && euro(t.betrag),
                t.datum, t.station, t.kraftstoff,
                t.menge != null && `${String(t.menge).replace(".", ",")} L`,
                t.ticketNr && `Nr. ${t.ticketNr}`, t.fahrzeug, t.waehrung,
              ].filter(Boolean).join(" · ") || tt("nichts erkannt")}
              {t.betraege && t.betraege.length > 1 &&
                <span> · {tt("mehrere Beträge")}: {t.betraege.map((x) => euro(x)).join(" / ")}</span>}
              {t.unsicher.length > 0 &&
                <span style={{ color: "var(--st-warn)" }}> · ⚠ {tt("unsicher — bitte manuell prüfen")}: {t.unsicher.join(", ")}</span>}
            </div>))}
        </div>
      )}
      <div className="hint">{tt("Deine Eingabe zählt — der erkannte Betrag ist nur ein Vorschlag für die Prüfung.")}</div>
    </div>
  );
}

// ============================================================
//  DÉFAUT n°249 — LE TICKET RETROUVÉ PLUS TARD N'AVAIT PAS DE PORTE.
//  Cahier §7 : « une même Tank-Anfrage doit permettre d'ajouter plusieurs
//  fichiers PDF » — et le magasin savait déjà le faire (`belegErgaenzen`,
//  documentée et testée). Mais `belegFehlt` devient faux dès le PREMIER
//  dépôt : le widget ci-dessus disparaît, et `belegEinreichen` refuse un
//  second envoi (« Tankbeleg bereits eingereicht »). Le deuxième ticket —
//  celui qu'on retrouve dans une poche le lendemain — n'avait AUCUN chemin.
//  Famille (iii), le déclencheur manquant, 2ᵉ occurrence après le n°248.
//
//  La saisie du MA reste l'autorité : le montant qu'il tape s'AJOUTE au
//  Beleg, l'OCR n'accompagne que comme Vorschlag (Wortlaut 17.07). Tant que
//  le gestionnaire n'a pas tranché, le nachreichen est ouvert ; après, le
//  magasin le refuse avec son motif et renvoie au fil de discussion.
// ============================================================
export function BelegNachreichen({ anfrage, onErgaenzen, toast }) {
  const [offen, setOffen] = useState(false);
  const [fotos, setFotos] = useState([]);
  const [betrag, setBetrag] = useState("");
  const [ocr, setOcr] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [ungelesen, setUngelesen] = useState([]);
  const [ocrLaeuft, setOcrLaeuft] = useState(false);
  const [busy, setBusy] = useState(false);
  const [vorbereitung, setVorbereitung] = useState(0);   // HOTFIX TANKBELEG 07.12 (H1) : sélections encore en préparation
  const fotosJetzt = useRef(fotos); useEffect(() => { fotosJetzt.current = fotos; }, [fotos]);
  const lauf = useRef(null); if (lauf.current == null) lauf.current = auswahlLauf();
  const ref = useRef();
  // BUGS-947 S148-3 / S148-7 : le numero de la derniere lecture OCR lancee.
  const ocrLauf = useRef(0);
  // ============================================================
  //  BUGS-947 S148-5 — LES OCTETS QUE PERSONNE NE RECLAMAIT PLUS.
  //
  //  Chaque tentative d envoi frappait un `uid()` NEUF par ticket et posait
  //  les octets AVANT l appel a la porte. Si la porte refusait (mois ferme,
  //  droit retire, reseau), l homme recliquait : une seconde serie d octets
  //  partait sous de nouveaux ids, et la premiere restait dans le magasin
  //  sans un Beleg qui la nomme — invisible, introuvable, ineffacable.
  //
  //  Les ids suivent donc la regle de la clef d envoi : frappes au premier
  //  essai, GARDES tant que l envoi n a pas abouti, reposes au succes. Le
  //  second essai reecrit les MEMES octets au MEME endroit. Ils retombent
  //  aussi des que le jeu de fichiers change — d autres fichiers sont un
  //  autre envoi.
  // ============================================================
  const dateiIdsRef = useRef(null);
  const dateiIds = (anzahl) => {
    const g = dateiIdsRef.current;
    if (g && g.length === anzahl) return g;
    const neu = Array.from({ length: anzahl }, () => uid());
    dateiIdsRef.current = neu;
    return neu;
  };

  // BUGS-947 S148-3 : meme course qu en S148-7, sur l autre formulaire. Une
  // lecture plus ancienne qui finit en dernier ecrasait `ocr`/`tickets` pour
  // le jeu de fichiers COURANT, et ces valeurs perimees partaient avec le
  // Beleg nachgereicht. Seule la derniere lecture lancee ecrit.
  const lesen = (liste) => {
    setOcr(null); setTickets([]); setUngelesen([]); setOcrLaeuft(true);
    const n = ++ocrLauf.current;
    erkenneDateien(liste).then((r) => {
      if (n !== ocrLauf.current) return;
      setOcr(r.summe); setTickets(r.tickets); setUngelesen(r.nichtGelesen || []); setOcrLaeuft(false); });
  };

  const fotoWaehlen = async (ev) => {
    const files = [...(ev.target.files || [])];
    ev.target.value = "";
    if (!files.length) return;
    setVorbereitung((n) => n + 1);   // HOTFIX TANKBELEG 07.12 (H1/H2) : même geste que BelegUpload
    const ticket = lauf.current.ticket();
    try {
      const { neue, abgelehnt } = await dateienVorbereiten(files);
      if (abgelehnt.length) toast && toast(ablehnungText(abgelehnt, tt), "err");
      if (!neue.length || !lauf.current.gueltig(ticket)) return;   // formulaire déjà refermé : rien n'y retombe
      setFotos((alt) => [...alt, ...neue]);
      const alle = [...fotosJetzt.current, ...neue]; fotosJetzt.current = alle;   // la liste que l'OCR lit : celle d'APRÈS l'ajout, même si deux sélections se chevauchent
      // BUGS-947 S148-5 : d autres fichiers sont un autre envoi.
      dateiIdsRef.current = null;
      lesen(alle);
    } finally { setVorbereitung((n) => Math.max(0, n - 1)); }
  };

  const zuruecksetzen = () => {
    lauf.current.neuerEntwurf();
    dateiIdsRef.current = null;
    setOffen(false); setFotos([]); setBetrag("");
    setOcr(null); setTickets([]); setUngelesen([]); setOcrLaeuft(false);
  };

  const senden = async () => {
    if (vorbereitung > 0) { toast && toast(tt(VORBEREITUNG_TEXT), "warn"); return; }   // HOTFIX TANKBELEG 07.12 (H1)
    if (!fotos.length) { toast && toast(tt("Beleg oder PDF hinzufügen"), "warn"); return; }
    const b = parseFloat(String(betrag).replace(",", "."));
    if (!(b >= 0)) { toast && toast(tt("Betrag angeben"), "warn"); return; }
    setBusy(true);
    try {
      const ids = dateiIds(fotos.length);
      await belegDateienAblegen(ids, fotos, toast);   // HOTFIX TANKBELEG 07.12 (H4)
      const r = await onErgaenzen({
        transaktionId: anfrage.transaktion.id,
        dateiId: ids[0], dateiIds: ids.slice(1), clientRequestId: "ks-ergaenzen:" + ids.join("+"), // 27.10.2026 (défaut 2) : la clef d'envoi suit les ids gardés d'un essai à l'autre
        belegBetrag: b, ocrBetrag: ocr,
        ocrTickets: tickets, ocrNichtGelesen: ungelesen,
      });
      const korr = r && r.korrektur;
      toast && toast(...kfStand(mitVorbehalt(korr
        ? `${tt("Beleg nachgereicht — danke!")} · ${tt("Konto")} ${korr > 0 ? "+" : ""}${euro(korr)}`
        : tt("Beleg nachgereicht — danke!"))));
      zuruecksetzen();
    } catch (err) { toast && toast(...tankFehlerMeldung(err)); }
    setBusy(false);
  };

  if (!offen)
    return (
      <button className="linkbtn no-print" style={{ marginLeft: 6 }} onClick={() => setOffen(true)}>
        ➕ {tt("Beleg nachreichen")}
      </button>
    );

  return (
    <div className="kf-beleg no-print">
      <div className="kf-beleg-h">➕ <b>{tt("Beleg nachreichen")}</b> — {tt("weiteres Ticket später gefunden?")}</div>
      <div className="kf-beleg-row">
        {fotos.map((f, i) => (
          <span key={i} className="kfs-upok">📷 {f.name}
            <button aria-label={tt("Foto entfernen")} className="linkbtn del" onClick={() => {
              const rest = fotos.filter((_, j) => j !== i);
              setFotos(rest);
              if (rest.length) lesen(rest);
              else { setOcr(null); setTickets([]); setUngelesen([]); setOcrLaeuft(false); }
            }}>✕</button></span>))}
        <button className="btn-ghost sm" onClick={() => ref.current && ref.current.click()}>
          📷 {fotos.length ? tt("weiteren Beleg hinzufügen") : tt("Beleg oder PDF hinzufügen")}</button>
        <input ref={ref} type="file" accept="image/*,application/pdf" multiple style={{ display: "none" }} onChange={fotoWaehlen} />
      </div>
      <div className="kf-beleg-row">
        <ZahlFeld className="inp kf-betrag" min="0" geld
          value={betrag} placeholder={tt("Betrag des Nachtrags €")} onChange={(e) => setBetrag(e.target.value)} />
        {ocrLaeuft && <span className="kf-ocr laeuft">🔍 {tt("Beleg wird gelesen …")}</span>}
        {!ocrLaeuft && ocr != null && <span className="kf-ocr">🔍 {tt("Erkannt:")} {euro(ocr)}{tickets.length > 1 ? ` (${tickets.length} ${tt("Tickets")})` : ""}</span>}
        {!ocrLaeuft && ungelesen.length > 0 && (
          <span className="kf-ocr warn">⚠️ {ungelesen.length} {tt("Datei(en) ohne lesbaren Betrag")} — {tt("Summe bitte selbst prüfen")}</span>)}
        {/* S38 (11.09.2026) — ce bouton engage de l'ARGENT : il nomme ce qui
            manque, et le nomme DEUX FOIS (infobulle et ligne visible). Deux
            manques possibles, deux phrases : l'homme ne doit pas deviner
            lequel des deux champs le retient. */}
        <button className="btn-prim kf-beleg-send" disabled={belegSendenGesperrt({ busy, fotos, betrag, vorbereitung })}
          title={!fotos.length ? tt("Zuerst den Beleg anhängen")
            : (!String(betrag).trim() ? tt("Zuerst den Betrag eintragen") : "")}
          onClick={senden}>
          {busy ? tt("Wird nachgereicht …") : vorbereitung ? tt(VORBEREITUNG_TEXT) : tt("Nachreichen")}
        </button>
        <button className="linkbtn" disabled={busy} onClick={zuruecksetzen}>{tt("Abbrechen")}</button>
      </div>
      {!busy && !fotos.length && <div className="hint">🚫 {tt("Zuerst den Beleg anhängen")}</div>}
      {!busy && !!fotos.length && !String(betrag).trim() && <div className="hint">🚫 {tt("Zuerst den Betrag eintragen")}</div>}
      <div className="hint">{tt("Trage 0 € ein, wenn es nur ein weiteres Foto desselben Tickets ist. Deine Eingabe zählt — der erkannte Betrag bleibt ein Vorschlag für die Prüfung.")}</div>
    </div>
  );
}

//  `nurLesen` (n°303 · Wortlaut 162) — la LISTE, le solde, les Belege et le
//  Verlauf restent lus ; déposer ou compléter un justificatif au nom du
//  salarié — de l'argent — ne se monte pas dans la vue empruntée.
export default function MeineAnfragen({ me, toast, nurLesen = false }) {
  const { laedt, anfragen, bewegungen, saldo, chats, lohnabzuege, belegEinreichen, belegErgaenzen, belegTeilHinzufuegen, chatSenden } = useKraftstoff(me);   // M9 (01.12) kraftstoff-mehrere-belege (hier : belegTeilHinzufuegen)
  //  23.10.2026 · Wortlaut de Proprietaire — le Beleg que l homme a envoye, il doit
  //  pouvoir le REVOIR. Son propre justificatif de carburant lui revenait en
  //  telechargement muet.
  const ansicht = useDateiAnsicht({ toast }); const aufrechnungFreigeschaltet = useAufrechnungFreigeschaltet(me);   // KS-08 · 10-K3 : la même requête, aucune lecture de plus
  const [verlaufOffen, setVerlaufOffen] = useState(false);

  return (
    <div className="kf-liste" {...kfDesignAttr()}>
      {/* ---- Mon saldo (dérivé des bewegungen, §2.3) ---- */}
      <div className={"kf-saldo" + (saldo < 0 ? " neg" : "")}>
        <div className="kf-saldo-l">
          <span className="lbl" style={{ margin: 0 }}>{tt("Mein Kraftstoff-Konto")}</span>
          <b className="kf-saldo-v">{euro(saldo)}</b>
          {saldo < 0 && <span className="kf-saldo-h" data-aufrechnung={aufrechnungFreigeschaltet ? "an" : "aus"}>{aufrechnungFreigeschaltet ? tt("Offene Differenz — wird mit der nächsten Freigabe verrechnet.") : tt("Offene Differenz — bitte mit dem Kraftstoff-Manager klären; ein Lohnabzug ist möglich.")}</span>}{/* KS-08 · 10-K3 : le texte dit si l'Aufrechnung est ouverte pour LUI */}
        </div>
        {bewegungen.length > 0 &&
          <button className="linkbtn" onClick={() => setVerlaufOffen((v) => !v)}>
            {verlaufOffen ? tt("Verlauf verbergen") : tt("Verlauf ansehen")} ({bewegungen.length})
          </button>}
      </div>
      {/* Wortlaut 25.07 (24) : la coupure sur salaire ne doit pas tomber sans
          prévenir. Elle s'annonce ici, puis se confirme ici. */}
      {/* 04.09.2026 — « un refus qu'on cache au salarié n'est pas un refus,
          c'est un secret » (audit, rang 1). Le filtre `status !== "abgelehnt"`
          effaçait de SON écran l'issue d'une coupure annoncée sur SON salaire :
          l'app lui avait écrit « die Lohnbuchhaltung prüft; du wirst
          informiert », puis se taisait. Les quatre issues se lisent maintenant
          ici — proposée, retenue, refusée, et STORNIERT (la retenue reprise). */}
      {(lohnabzuege || []).map((l) => (
        <div key={l.id} className={"kf-abzug " + (l.status === "bestaetigt" ? "ok" : "warn")}>
          {l.status === "bestaetigt"
            ? <>✓ <b>{euro(l.betrag)}</b> {tt("wurden mit deinem Lohn verrechnet")} ({monatDe(l.monat)})
              {l.bestaetigtVon ? <span className="kf-bew-n"> — {tt("bestätigt von")} {l.bestaetigtVon}</span> : null}
              {l.bestaetigtAm ? <span className="kf-bew-d"> {tsLabel(l.bestaetigtAm)}</span> : null}</>
            : l.status === "abgelehnt"
            ? <>✕ <b>{euro(l.betrag)}</b> — {tt("Ablehnungsgrund")}: {l.abgelehntGrund || l.grund}
              {l.bestaetigtAm ? <span className="kf-bew-d"> {tsLabel(l.bestaetigtAm)}</span> : null}</>
            : l.status === "storniert"
            ? <>↩ <b>{euro(l.betrag)}</b> — {tt("Storno")}: {l.stornoGrund || l.grund}
              {l.storniertVon ? <span className="kf-bew-n"> — {l.storniertVon}</span> : null}
              {l.storniertAm ? <span className="kf-bew-d"> {tsLabel(l.storniertAm)}</span> : null}</>
            : <>⏳ <b>{euro(l.betrag)}</b> {tt("sollen mit deinem Lohn verrechnet werden")} ({monatDe(l.monat)}) — {tt("die Lohnbuchhaltung prüft noch.")}
              {l.grund ? <span className="kf-bew-n"> {l.grund}</span> : null}</>}
        </div>
      ))}
      {verlaufOffen && bewegungen.map((b) => (
        <div key={b.id} className="kf-bew">
          <span className="kf-bew-g">{tt(BEWEGUNG_LABEL[b.grund] || b.grund)}</span>
          <span className="kf-bew-n">{b.notiz || ""}</span>
          <span className="kf-bew-d">{tsLabel(b.createdAt)}</span>
          <b className={"kf-bew-b" + (b.betrag < 0 ? " neg" : " pos")}>{b.betrag > 0 ? "+" : ""}{euro(b.betrag)}</b>
        </div>
      ))}

      {/* ---- Mes demandes ---- */}
      {/* 05.09.2026, vague PREMIUM — squelette pendant que les demandes
          arrivent, et l etat vide porte sa forme (icone au-dessus du mot,
          langue de design §7). Le texte et sa clef ne bougent pas. */}
      {laedt && <div className="kf-laden" role="status">
        <span className="kf-laden-t">{tt("Wird geladen …")}</span>
        <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
      </div>}
      {!laedt && !anfragen.length &&
        <LeerOderFehlerSchalter quelle={FUELREQ_KEY}><div className="empty">
          <span className="empty-ic">⛽</span>
          {tt(leerSatz("Noch keine Kraftstoff-Anfrage — starte oben deine erste.", QUELLE.kraftstoff))}</div></LeerOderFehlerSchalter>}
      {anfragen.map((a) => {
        const st = statusInfo(a.status);
        const fehlt = belegFehlt(a);
        const tuer = belegTuerOffen(a);   // 11.11.2026 (K1) : la porte du dépôt n'est pas la relance (belegTuer.js)
        return (
          <div key={a.id} className={"kf-item " + st.farbe} data-anker="mitarbeiter-kraftstoff-beleg" data-id={a.id} data-baustelle={(a.schichtInfo && a.schichtInfo.baustelle) || ""} data-datum={String(anfrageZeitpunkt(a) || "").slice(0, 10)}>
            <div className="kf-item-h">
              <b className="kf-item-t">
                {a.besonderheit
                  ? "⭐ " + tt("Besonderheit")
                  : "🛠 " + ((a.schichtInfo && a.schichtInfo.baustelle) || tt("Schicht"))}
              </b>
              {/* 24.09.2026 — même geste que MaSonstigeAntraege.jsx : la
                  CLASSE (st.farbe) ne distingue pas tous les statuts entre
                  eux ; `data-status` porte la clé de `statusInfo`, jamais le
                  mot traduit — aucun changement visuel. */}
              <span className={"kf-chip " + st.farbe} data-status={st.key} style={st.farbe === "blau" ? blauDunkel() : undefined}>{tt(a.belegWartet ? "Tankbeleg" : st.label)}</span>
              {(a.offlineWartend || a.belegWartet) && <span className="kf-chip orange" data-anker="kraftstoff.anfrage.wartet-auf-netz">⏳ {tt(WARTET_AUF_NETZ)}</span>}
              {fehlt && <span className="kf-chip rot">🧾 {tt("Tankbeleg fehlt")}</span>}
              <span className="kf-item-d">{tsLabel(a.createdAt)}</span>
            </div>
            <AnfrageFrise status={a.status} />
            {a.besonderheit && a.besonderheitGrund && <div className="kf-item-g">„{a.besonderheitGrund}“</div>}
            {!a.besonderheit && a.schichtInfo &&
              <div className="kf-item-g">{tt(a.schichtInfo.tagLabel || "")} {a.schichtInfo.datum || ""} · {a.schichtInfo.uhrzeit || ""}</div>}
            <div className="kf-route sm">
              {routenPunkte(a).map((p, i) => (
                <div key={i} className={"kf-pt " + p.art}>
                  <i>{p.art === "start" ? "●" : p.art === "ziel" ? "◉" : "○"}</i>
                  <span>{p.adresse}{p.grund ? (kfDesignAn() ? <em>{p.grund}</em> : <em> — {p.grund}</em>) : null}</span>
                </div>
              ))}
            </div>
            <div className="kf-item-z">
              {a.kmBerechnet != null && <span>≈ {String(a.kmBerechnet).replace(".", ",")} km{a.hinRueck ? " ⇄" : ""}</span>}
              {a.kmBerechnet == null && <span>{tt("Kilometer noch nicht berechnet")}</span>}
              {a.betragVorschlag != null &&
                <span>{tt("Vorschlag")}: <b>{euro(a.betragVorschlag)}</b></span>}{fahrtenText(fahrtenDerAnfrage(a)) && <span data-testid="kf-fahrten-beantragt">{tt("Beantragt für")}: {fahrtenText(fahrtenDerAnfrage(a))}</span>}
              {a.betragFreigegeben != null &&
                <span className="kf-frei">✓ {tt("Freigegeben")}: <b>{euro(a.betragFreigegeben)}</b>{fahrtenText(fahrtenDerAnfrage(a)) ? <> — {tt("für")} {fahrtenText(fahrtenFreigegebenDer(a), { immer: true }) || "—"}</> : null}</span>}
              {a.transaktion && <span>{tt("Gesendet")}: <b>{euro(a.transaktion.betrag)}</b></span>}
            </div>
            {tagAbsageAn() && fahrtenAbgesagtDer(a).length > 0 && <div className="kf-abl" data-testid="kf-tag-absage">✕ {tt("Abgesagt")}: {absageText(fahrtenAbgesagtDer(a))}</div>}{a.status === "abgelehnt" && a.ablehnungsgrund &&
              <div className="kf-abl">✕ {tt("Ablehnungsgrund")}: {a.ablehnungsgrund}</div>}
            <AblehnungHinweis beleg={a.beleg} />{/* M3 28.11 : « abgelehnt: <Grund> — Kommentar » (rien sans refus, kraftstoff:beleg_ablehnen) */}<OffenOhneBeleg anfrage={a} />{/* M3 28.11 : « Noch ohne Tankbeleg: … » (AUS : rien) */}
            {tuer && !nurLesen && <BelegUpload anfrage={a} faellig={fehlt} onEinreichen={belegEinreichen} toast={toast} />}
            {fehlt && nurLesen && <div className="hint">🧾 {tt("Beleg fehlt")} — {tt(MA_ANSICHT_SPERRWORT)}</div>}
            {a.beleg && a.beleg.status !== "fehlt" && hatTeile(a.beleg) && <TeilbelegeMa anfrage={a} onTeilHinzufuegen={belegTeilHinzufuegen} toast={toast} nurLesen={nurLesen} oeffnen={ansicht.oeffnen} />}{/* M9 (01.12) kraftstoff-mehrere-belege (hier : les tickets d'un Beleg à Teilbelegen ; sans Teile : rien, l'écran d'aujourd'hui) */}{/* M9 (02.12) css-feinschliff P4 : les Teilbelege AVANT le fil (hier : après le chat) — déplacement seul */}
            {/* Le fil du Tankbeleg — il n'existait que chez le gestionnaire.
                Il s'ouvre tout seul quand il y a un message non lu de sa part. */}
            {a.transaktion && (
              <TransaktionsChat transaktionId={a.transaktion.id} chats={chats} nurLesen={nurLesen}
                chatSenden={chatSenden} von="ma" name={(me && me.name) || ""} toast={toast}
                titel={tt("Nachrichten zum Tankbeleg")}
                offenStandard={(chats || []).some((c) => c.transaktionId === a.transaktion.id && c.von !== "ma")} />
            )}
            {a.beleg && a.beleg.status !== "fehlt" && !hatTeile(a.beleg) && (
              <div className="kf-belegok">
                🧾 {tt("Beleg")}: <b>{euro(a.beleg.belegBetrag)}</b>
                {/* Bloc 16 : « consulter les pièces jointes après l'envoi » —
                     chaque fichier du Belegs s'ouvre d'un clic. */}
                {(a.beleg.dateien && a.beleg.dateien.length ? a.beleg.dateien : [a.beleg.dateiId].filter(Boolean))
                  .map((id, i) => (
                    <button key={id} className="linkbtn" style={{ marginLeft: 6 }}
                      /* 23.10.2026 — le commentaire de ce bloc promettait deja que
                         « chaque fichier du Belegs s ouvre d un clic ». Il
                         TELECHARGEAIT. Le hook tient la promesse, et il garde la
                         parole gagnee en BUGS-947 S148-6 : un refus du magasin se
                         DIT, il ne part pas dans le vide. */
                      onClick={() => ansicht.oeffnen(id, tt("Beleg") + " " + (i + 1))}>📎 {i + 1}</button>))}
                {a.beleg.ocrBetrag != null && <span className="kf-ocr"> · 🔍 {tt("Erkannt:")} {euro(a.beleg.ocrBetrag)}</span>}
                {belegDifferenz(a.beleg.belegBetrag, belegBasis(a.beleg)) < 0 &&
                  <span className="kf-bew-b neg"> · {tt("Differenz")} {euro(belegDifferenz(a.beleg.belegBetrag, belegBasis(a.beleg)))}</span>}
                {/* 17.09.2026 — LA RÉOUVERTURE DU CONTRÔLE, CÔTÉ HOMME. La
                     fiche d'Abbildung de `pruefung-wieder-oeffnen` promet qu'il
                     revoit sa carte « avec sous elle l'historique ↩ Prüfung
                     wieder geöffnet · montant — motif · auteur ». Il ne recevait
                     que la cloche : le motif du second contrôle n'était lisible
                     nulle part sur son écran. */}
                {(a.beleg.revisionen || []).map((r) => (
                  <div key={r.id} className="hint">
                    ↩ {tt("Prüfung wieder geöffnet")}
                    {r.betragGeprueft != null ? ` · ${euro(r.betragGeprueft)}` : ""}
                    {" — "}{r.grund}{r.akteur ? " · " + r.akteur : ""}
                    {" "}<span className="fns">{tsLabel(r.ts)}</span>
                  </div>))}
                {/* n°249 : la porte du ticket retrouvé plus tard — ouverte tant
                     que le gestionnaire n'a pas tranché, fermée ensuite. */}
                {(a.beleg.status === "eingereicht" || (belegTeilannahmeAn() && teilOffen(a.beleg))) && !nurLesen &&
                  <BelegNachreichen anfrage={a} onErgaenzen={belegErgaenzen} toast={toast} />}{/* M3 28.11 : + le reste ouvert d'une Teilannahme (AUS : comme avant) */}
              </div>
            )}
          </div>
        );
      })}
      <div className="hint">
        {tt("Der geschätzte Betrag ist ein Vorschlag — die Disposition prüft jede Anfrage und gibt den Betrag frei. Beide Beträge bleiben sichtbar.")}
      </div>
      {ansicht.datei &&
        <DateiVorschau file={ansicht.datei} name={ansicht.datei.name} onClose={ansicht.schliessen} />}
    </div>
  );
}
import { TeilbelegeMa } from "./Teilbelege.jsx"; import { hatTeile } from "../mehrereBelege.js"; import { kfDesignAn, kfDesignAttr } from "../kfDesign1211.js"; import "../kf-design-1211.css"; /* HOTFIX 11.12 kraftstoff:design_1211 (AUS : aucun attribut) */   // M9 (01.12) kraftstoff-mehrere-belege (hier : clé kraftstoff:mehrere_belege_1201, AUS)

//  M9 (02.12) css-feinschliff P4 — LA PASTILLE BLEUE EN THÈME SOMBRE. `.kf-chip.blau` prend --st-info-fl, qui vaut #16212E en
//  sombre (styles.js, non modifiable ici) : posée sur la carte #151B24, la pastille n'a plus de fond visible (un trou plus sombre
//  que la carte). Ici, en ligne et en sombre SEULEMENT : light-dark() garde EXACTEMENT --st-info-fl en clair et prend en sombre
//  18 % de --st-info dans --flaeche (variables existantes). Sans light-dark() (navigateur ancien) ni CSS (rendu serveur) : aucun
//  style, la règle d'hier. Même cure que kvFarbe (legacy/App.jsx). Banc : css-feinschliff-1202-chromium.test.js.
const BLAU_DUNKEL = Object.freeze({ background: "light-dark(var(--st-info-fl), color-mix(in srgb, var(--st-info) 18%, var(--flaeche)))" });
function blauDunkel() {
  return typeof CSS !== "undefined" && CSS && CSS.supports && CSS.supports("color", "light-dark(#000,#fff)") ? BLAU_DUNKEL : undefined;
}
