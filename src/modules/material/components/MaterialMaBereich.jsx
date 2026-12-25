// ============================================================
//  MaterialMaBereich — CÔTÉ MITARBEITER (mobile). Quand un MA prend du matériel
//  au Lager pour un chantier, il le SCANNE : c'est documenté (qui, quoi, quand,
//  quelle Baustelle). « Mein Material » liste ce qu'il a pris et doit rapporter
//  EXACTEMENT — il rescanne pour rendre. Verlauf personnel de tous ses scans.
//  Deep-link ?mat=<id> (appareil photo natif iPhone/Android) ouvre l'article ici.
// ============================================================
import { heldSatz } from "../heldSatz.js"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { useEffect, useMemo, useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { kartenPuces } from "../maKartenPuces.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { clean } from "../../../lib/format.js"; import { zustandWort } from "../baustelleArtikelweise.js"; import { materialPlanMonatStopp } from "../logic.js"; import { abschlussRepository } from "../../abschluss/repository.js"; import { artikelNameOder, einheitZusatz } from "../materialName.js";   // SIM5 ABW-X04 : la cloture du mois avant la Planmenge ; §17.23 : le mot d'unité, une seule autorité
import { effektiveZelle } from "../../../lib/woche.js";
import { berlinZeit } from "../../../lib/dates.js"; import { useBaustellenQrDeep } from "../baustellenQr.js"; import { BaustellenAusgabeSheet } from "./BaustellenQr.jsx";   // Meldung 11 : Ausgabe-QR je Baustelle
import { prepFile, saveFile } from "../../../lib/files.js"; import { dateiFuerAnsicht } from "../../../lib/dateiGemerkt.js";   // 18.11 lenteur : les deux photos AFFICHÉES au montage (perf:datei_ansicht_merken, AUS = getFile tel quel)
import { QrCode } from "../../../components/QrCode.jsx";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import ZahlFeld from "../../../components/ZahlFeld.jsx"; /* AUD-D09-301 (04.11.2026) */ import { matDeepLink } from "../../../lib/qr.js";
// n°310 : le motif du verrou vient de SON autorité, pas d'un littéral
// recopié. `MA_ANSICHT_SPERRWORT` existe « pour que le motif ne
// vieillisse pas en six endroits différents » (roles.js l. 400-402) —
// il était exporté, traduit, et ce fichier ne le lisait pas.
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js"; import { MA_GRUND_PFLICHT } from "../maWorte.js";   // BA-05 · mitarbeiter-1 : une seule autorité
import { teilannahmeFehltAn } from "../repository.js";   // BA-05 : la case « Der Rest fehlt » n'existe que sous sa clé (AUS), dont le magasin est l'autorité
import { useMaterial } from "../hooks.js"; import { WARTET_TEXT } from "../../../lib/ehrlicheRueckmeldung.js"; import { uebergabeWarten } from "../uebergabeWarten.js"; import { useWartende } from "../../../lib/wartelisteHook.js"; import UebergabeWartet from "./UebergabeWartet.jsx"; import UebergabeNichtGezaehlt from "./UebergabeNichtGezaehlt.jsx";   // MA-TELEFON 23.12
import { meinMaterial, meinMaterialOhneUnterwegs, istAblehnungsGegenbuchung, maVerlaufWort, meinVerlauf, artikelStand, matArtikelCode, matEinheitCode, matKategorieLabel, matKategorieIcon, offeneRueckgabeMenge, geplanteAusgabe, einheitFehler, uebergabeNochUnterwegs, uebergabeUnterwegsMenge, transferQuelle, matQrKennung, matDeepZiel, MAT_QR_ERSETZT, mengenJeEinheit, stueckGanzFehler, normName } from "../logic.js"; import { nichtGesendetIds, nichtGesendetHinweisIds, NICHT_GESENDET_WORT, mitWartenden, maRueckgabeAnzeige, ohneUngesendete, mitGeparkten, ausstehendeRueckgaben } from "../rueckgabeTuer.js"; import { ausstandEintrag } from "../../../lib/storage.js";   // K1-MATERIAL-FIX 31.10 : une Rückgabe seulement garée sur l'appareil le DIT
import MaterialScan from "./MaterialScan.jsx"; import { dialogA11y } from "../../../lib/dialogFokus.js";
import { auditFix1208An } from "../../fuhrpark/auditFix1208.js";   // AUDIT 08.12 (G13 Material, C8)
import MaterialFotoAnhang from "./MaterialFotoAnhang.jsx"; import VerlustMaMelden from "./VerlustMaMelden.jsx";   // H-MAT volet MA : rien sans les deux clés

// Bloc 2 (mission 48) : dans le scan du matériel, JAMAIS un nom de Baustelle
// sans horodatage complet — date (avec année) + heure, fuseau Europe/Berlin.
const zeit = (iso) => berlinZeit(iso);

// Baustellen où CE MA est planifié (pour pré-remplir « auf welche Baustelle »).
// Aperçu INTÉGRÉ (DateiVorschau) — un lien/onglet direct vers une data:-URL est
// bloqué par Chrome/Safari (onglet vide) → toujours ouvrir DANS l'app.
function UebergabeFoto({ fileId, name, onLoaded, onOpen }) {
  // undefined = en chargement · null = introuvable → on DÉBLOQUE la confirmation
  // (sinon « Empfang bestätigen » resterait grisé pour toujours).
  const [datei, setDatei] = useState(() => (fileId ? undefined : null));
  const [fehler, setFehler] = useState(false);
  useEffect(() => { let aktiv = true;
    if (!fileId) return undefined;
    dateiFuerAnsicht(fileId).then((f) => { if (aktiv) setDatei(f && f.data ? f : null); })
      .catch(() => { if (aktiv) setDatei(null); });
    return () => { aktiv = false; };
  }, [fileId]);
  useEffect(() => { if (datei === null || fehler) onLoaded && onLoaded(); }, [datei, fehler, onLoaded]);
  if (!fileId) return null;
  // 05.09.2026, ronde PREMIUM — squelette, jamais une roue : la forme de la
  // photo est connue, on la montre AVANT elle. Le mot ne bouge pas.
  if (datei === undefined) return <div className="hint mat-laedt">{tt("Foto wird geladen …")}</div>;
  if (datei === null || fehler) return <div className="warnrow">⚠ <span>{tt("Foto nicht verfügbar — bitte Material vor Ort besonders sorgfältig prüfen.")}</span></div>;
  return <button type="button" className="ma-mat-depot-photo mat-foto-btn" title={tt("Foto groß öffnen")}
    onClick={() => onOpen && onOpen({ ...datei, name: datei.name || name })}>
    <img src={datei.data} alt={name || tt("Foto des Ablageorts")} className="mat-pruef-foto"
      onLoad={onLoaded} onError={() => setFehler(true)} />
    <span>{tt("Foto des Ablageorts — antippen zum Vergrößern")}</span>
  </button>;
}

function DokumentLink({ fileId, name, onOpen }) {
  const [datei, setDatei] = useState(null);
  useEffect(() => { let aktiv = true;
    if (fileId) dateiFuerAnsicht(fileId).then((f) => { if (aktiv) setDatei(f || null); });
    return () => { aktiv = false; };
  }, [fileId]);
  if (!fileId) return null;
  return (datei && datei.data)
    ? <button type="button" className="linkbtn" onClick={() => onOpen && onOpen({ ...datei, name: datei.name || name })}>📎 {name || tt("Foto öffnen")}</button>
    : <span className="fns">{tt("Foto wird geladen …")}</span>;
}

function meineBaustellen(weeks, maName) {
  const n = clean(maName).toLowerCase();
  const set = new Set();
  for (const w of weeks || []) for (const b of (w.blocks || [])) {
    const titel = (b.titles || []).find(Boolean) || "";
    if (!titel) continue;
    for (const p of (b.pers || [])) for (const d of (p.perDay || [])) {
      // Wortlaut 376 : seul l'homme de « abgerechnet als » (sinon celui de
      // « gemeldet als ») va au chantier et porte son matériel. Le remplacé
      // voyait encore la Baustelle dont il a été retiré.
      if (clean(effektiveZelle(d).name).toLowerCase() === n) { set.add(titel); break; }
    }
  }
  return [...set].sort();
}

//  `nurLesen` (n°303 · Wortlaut 162) — « pas de scan matériel ». Sortir du
//  matériel, le rendre, accepter ou REFUSER une remise sont des actes qui
//  chargent ou déchargent une personne : ils ne naissent que d'elle. Restent
//  lus : ce qu'elle détient, ses QR, son Verlauf, ses remises en attente.
/** AUDIT 08.12 (G7) : l'id d'une photo d'Übergabe (gardé par carte d'un essai à l'autre). */
function neueUebergabeFotoId() { return "matan-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8); }

export default function MaterialMaBereich({ maName, maId, weeks = [], toast, openId: openIdRoh, openEinheit=null, onOpenConsumed, updateWeek, nurLesen = false, startScan = false }) {
  const mat = useMaterial();
  const inventar = useMemo(() => mat.inventar || [], [mat.inventar]);
  const bewegungen = useMemo(() => mat.bewegungen || [], [mat.bewegungen]);
  const geparkt = useMemo(() => ausstandEintrag("state:material"), [mat.rueckgaben]); // eslint-disable-line react-hooks/exhaustive-deps -- K1-MATERIAL-FIX : la file (et le Papierkorb) se relit avec le magasin
  const wartendeRueckgabeIds = () => { try { return ausstehendeRueckgaben().map((r) => r.id); } catch { return []; } }; const rueckgaben = useMemo(() => mitGeparkten(mat.rueckgaben || [], geparkt), [mat.rueckgaben, geparkt]); const ungesendet = useMemo(() => new Set([...nichtGesendetIds(geparkt), ...wartendeRueckgabeIds()]), [geparkt, mat.rueckgaben]); const hinweis = useMemo(() => new Set([...nichtGesendetHinweisIds(geparkt), ...wartendeRueckgabeIds()]), [geparkt, mat.rueckgaben]); /* AUD-D20-301 (04.11.2026) : une Rückgabe qui attend le réseau (file M2) n'est PAS « in Prüfung » — elle se dit « Nicht gesendet » */ // eslint-disable-line react-hooks/exhaustive-deps -- K1-BAU-MAT3 (L3) : neu eingereicht → der Hinweis geht   // K1-MATERIAL-FIX-2 : la saisie mise au Papierkorb se VOIT, « nicht gesendet »
  const meinRoh = useMemo(() => meinMaterial(inventar, bewegungen, maName), [inventar, bewegungen, maName]); const mein = useMemo(() => meinMaterialOhneUnterwegs(inventar, bewegungen, maName, maId), [inventar, bewegungen, maName, maId]);   // P004-06 : « Noch bei mir » = la règle du nouvel écran (remises sans réponse exclues) ; la feuille de retour garde le brut
  const baustellen = useMemo(() => meineBaustellen(weeks, maName), [weeks, maName]); const { openId, bsAusgabe, setBsAusgabe, bsOeffnen } = useBaustellenQrDeep({ openIdRoh, laedt: mat.laedt, nurLesen, toast, onOpenConsumed, sperrwort: MA_ANSICHT_SPERRWORT });   // Meldung 11 : ?mat=bs.<jeton> ouvre la liste d'Ausgabe de la Baustelle
  const gesamt = useMemo(() => mein.reduce((sum, m) => sum + m.menge, 0), [mein]);
  // BUGS-947 · S171-5 — `undefined === undefined` EST VRAI, ET `"" === ""` AUSSI.
  //
  // Les deux rapprochements de cet ecran — les Pruefungen ici, les Uebergaben
  // plus bas — comparaient l'id et le nom SANS verifier qu'ils existent. Un
  // Mitarbeiter ouvert sans `maId` (le cas d'un profil incomplet) voyait donc
  // TOUTES les lignes dont l'`empfaengerId` est lui aussi vide : les
  // Uebergaben et les Pruefungen D'AUTRES HOMMES. Meme chose pour un nom vide.
  // Chaque moitie se garde elle-meme : sans id ET sans nom, on ne reconnait
  // personne — et c'est le bon resultat.
  const mirZugeordnet = useMemo(() => {
    const id = clean(maId);
    const name = clean(maName).toLowerCase();
    return (zeileId, zeileName) => (!!id && clean(zeileId) === id)
      || (!!name && clean(zeileName).toLowerCase() === name);
  }, [maId, maName]);
  const pruefung = useMemo(() => ohneUngesendete(rueckgaben, ungesendet).filter((r) => r.status === "pruefung"
    && mirZugeordnet(r.maId, r.maName)), [rueckgaben, ungesendet, mirZugeordnet]);   // K1-MATERIAL-FIX-2 : une Rückgabe garée n'est PAS « in Prüfung »
  const baustellenAnzahl = useMemo(() => new Set(mein.map((m) => m.baustelle)).size, [mein]);
  // ============================================================
  //  15.08 · DÉFAUT n°157 — UN REGISTRE À SENS UNIQUE.
  //
  //  Mesuré en production (TEST 4) : « MEIN VERLAUF (9) » listait NEUF
  //  « mitgenommen » — 30 pièces — et pas une seule décharge, alors que le
  //  bandeau du haut disait « ✓ Alles zurückgegeben · 0 Teile bei dir ». Les
  //  deux étaient vrais séparément et se contredisaient à l'écran : ce qui
  //  CHARGE la personne s'inscrivait chez elle, ce qui la DÉCHARGE non.
  //
  //  Quand la Disposition annule une Ausgabe (Storno) ou la déclare
  //  fehlgeschlagen, l'app écrit une Rückgabe compensatoire — mais `wer` est
  //  alors le Disponent et `empfaenger` reste vide : le filtre « moi »
  //  (empfaenger === moi || wer === moi) ne la voyait jamais. Le lien existait
  //  pourtant sur l'écriture : `stornoVon` / `fehlschlagVon` / `annahmeVon`
  //  pointent l'Ausgabe, qui porte mon nom. Une valeur que personne ne lisait.
  //
  //  Conséquence réelle : si on lui demande où sont les dix cônes, son
  //  téléphone montre qu'il les a pris — et rien d'autre. La preuve de sa
  //  décharge n'existait que dans le journal de la Disposition.
  // ============================================================
  const verlauf = useMemo(() => meinVerlauf(bewegungen, rueckgaben, { maId, maName }).filter((x) => !istAblehnungsGegenbuchung(x)),
    [bewegungen, rueckgaben, maId, maName]);

  const [scan, setScan] = useState(!!startScan && !nurLesen);   // P004-06 : « QR-Code scannen » du nouvel écran ouvre le scanner au premier tap
  const [vorschau, setVorschau] = useState(null); // { name, type, data } → DateiVorschau
  const [aktiv, setAktiv] = useState(null); // artikel
  const [aktivEinheit, setAktivEinheit] = useState(null);
  const [uebergabeDetails, setUebergabeDetails] = useState({});
  // AUDIT 08.12 (G7) : une carte d'Übergabe, UN geste à la fois (double appui,
  // second clic pendant l'envoi : plus de seconde confirmation), et la photo garde
  // son id d'un essai à l'autre (un essai rejoué ne pose pas un second fichier).
  const kartenLauf = useRef(new Set()); const [kartenBusy, setKartenBusy] = useState({}); const kartenFotoIds = useRef({});
  const fotoIdFuer = (id) => kartenFotoIds.current[id] || (kartenFotoIds.current[id] = neueUebergabeFotoId());
  const karteGeste = async (id, fn) => {
    if (kartenLauf.current.has(id)) return;
    if (uebergabeDetails[id]?.vorbereitung) { toast && toast(tt("Foto wird vorbereitet … bitte kurz warten"), "warn"); return; }   // G6 : la remise attend la photo en préparation
    kartenLauf.current.add(id); setKartenBusy((x) => ({ ...x, [id]: true }));
    try { await fn(); } finally { kartenLauf.current.delete(id); setKartenBusy((x) => { const n = { ...x }; delete n[id]; return n; }); }
  };
  // Bloc 22 : une Übergabe déjà répondue (abgelehnt), storniert ou
  // fehlgeschlagen ne se représente plus au Mitarbeiter.
  // n°311 : ni une remise dont la marchandise est DÉJÀ RENTRÉE au Lager —
  // lui demander de confirmer une réception qui n'a plus d'objet, c'est
  // l'inviter à refuser, et un refus rembourse la quantité une seconde fois.
  // BUGS-947 · S171-5 — meme garde que pour les Pruefungen ci-dessus : sans id
  // ni nom, aucune remise n'est « la mienne ».
  const antwortWartet = useWartende(uebergabeWarten, mat.refresh); const uebergaben = useMemo(()=>bewegungen.filter((b)=>uebergabeNochUnterwegs(b, bewegungen)
    && mirZugeordnet(b.empfaengerId, b.empfaenger)),[bewegungen,mirZugeordnet]);

  // ============================================================
  //  05.09.2026 · S42, PASSAGE DE CONFIRMATION — « Es geht zurück ins Lager. »
  //
  //  La feuille du REFUS COMPLET promettait le comptoir à tout le monde.
  //  Depuis la correction de ce matin, un refus qui porte sur un TRANSFERT
  //  ne rend rien au comptoir : la marchandise n'y était plus, elle reste
  //  EN LITIGE sur la Baustelle source, au nom de celui qui l'y portait
  //  (`uebergabeBestaetigen`, `zurueckAufQuelle`). L'homme qui refuse sous
  //  la pluie lisait donc, à la seconde du geste, une destination fausse.
  //
  //  Pour une sortie DU LAGER la phrase reste vraie (Bloc 21) et sort telle
  //  quelle : `transferQuelle` rend "". Même autorité que la porte et que
  //  l'écran Dispo (MaterialVerfolgung, `wohinStrittig`) — une question,
  //  une réponse. Aucune clef `tt()` neuve : « Transfer », « Ausgabe in
  //  Prüfung » et « Quelle » ont déjà leurs cinq traductions.
  // ============================================================
  const wohinStrittig = (b) => {
    const von = transferQuelle(b, bewegungen);
    if (!von) return "";
    return `⚠ ${tt("Transfer")}: ${von} → ${clean(b && b.baustelle) || "—"}`
      + `\n${tt("Ausgabe in Prüfung")} · ${tt("Quelle")}: ${von}`;
  };

  // AUDIT 08.12 (G13, partie Material — clé fuhrpark:audit_fix_1208) : un QR scanné
  // alors que le Material est chargé mais VIDE (ou illisible) restait sans réponse :
  // rien ne s'ouvrait, rien ne se disait, et le lien restait pendu. Il se dit et se rend.
  const g13An = auditFix1208An();
  useEffect(() => {
    if (!g13An || !openId || mat.laedt || inventar.length) return;
    toast && toast(tt(mat.fehler ? "Material konnte nicht geladen werden — QR bitte später erneut scannen" : "Artikel nicht gefunden (QR veraltet?)"), "warn");
    onOpenConsumed && onOpenConsumed();
  }, [g13An, openId, mat.laedt, mat.fehler, inventar.length, toast, onOpenConsumed]);
  useEffect(() => {
    if (!openId || !inventar.length) return;
    const ziel = matDeepZiel(openId, inventar), a = ziel.artikel;   // K4-QR-NEU : un QR renouvelé rend l'ancien caduc
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      if (a) {setAktivEinheit(openEinheit);setAktiv(a);}
      else toast && toast(tt(ziel.ersetzt ? MAT_QR_ERSETZT : "Artikel nicht gefunden (QR veraltet?)"), "warn");
      onOpenConsumed && onOpenConsumed();
    });
    return () => { cancelled = true; };
  }, [openId, openEinheit, inventar, toast, onOpenConsumed]);

  return (
    <div className="ln-mgmt mat-verf ma-mat-shell">
      <section className="ma-mat-hero">
        <div className="ma-mat-hero-copy">
          <span className="ma-mat-eyebrow">{secIkone("📦")} {tt("Mein Material")}</span>
          <h2>{tt("Alles im Blick.")} {tt(heldSatz({ gelesen: mat.gelesen, bei: mein.length, unterwegs: uebergaben.length, pruefung: pruefung.length }))}</h2>
          <p>{tt("Scanne den QR-Code beim Mitnehmen und beim Zurückbringen. So weißt du jederzeit, was noch bei dir ist.")}</p>
        </div>
        <button className="ma-mat-scan no-print" disabled={nurLesen} data-anker="ma-material-scan"
          title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
          onClick={() => { if (nurLesen) return; setScan(true); }}>
          <span>{secIkone("📷")}</span><b>{tt("QR-Code scannen")}</b><small>{nurLesen ? tt(MA_ANSICHT_SPERRWORT) : tt("Mitnehmen oder zurückbringen")}</small>
        </button>{/* H-MAT volet MA (12.11) : le MA déclare une perte — rendu nul si une clé est éteinte */}<VerlustMaMelden maName={maName} maId={maId} weeks={weeks} toast={toast} nurLesen={nurLesen} />
        <div className="ma-mat-stats">
          <div><strong>{mein.length}</strong><span>{tt("offene Positionen")}</span></div>
          {beiDirKacheln(mein, inventar, gesamt).map((t) => <div key={t.familie || t.einheit} data-anker={"ma-material-bei-dir-" + (t.familie || "teile")}><strong>{t.menge}</strong><span>{t.einheit} {tt("bei dir")}</span></div>)}
          <div><strong>{baustellenAnzahl}</strong><span>{tt("Baustellen")}</span></div>
          <div><strong>{pruefung.length}</strong><span>{tt("in Prüfung")}</span></div>
        </div>
      </section>

      <UebergabeNichtGezaehlt warten={antwortWartet} offen={uebergaben} bewegungen={bewegungen} artikelVon={(id)=>inventar.find((x)=>x.id===id)} />
      {uebergaben.length>0&&<section data-anker="mitarbeiter-material-uebergabe" className="sec"><div className="sec-h"><span className="sec-n">{secIkone("📍")}</span><span className="sec-t">{tt("ÜBERGABE AM EINSATZORT BESTÄTIGEN")} ({uebergaben.length})</span></div>
        <div className="sec-b"><div className="hint">{tt("Das Lager hat das Material am dokumentierten Ausgabeort abgelegt. Prüfe es vor Ort und bestätige erst dann den Empfang.")}</div>
          {/* n°312 : la carte annonce ce qui est ENCORE DEHORS, pas la
              quantité de l'écriture d'origine. Une remise de 4 dont 2 sont
              déjà rentrées au comptoir en affichait 4 — et le refus qui
              suivait en rendait 4 au Lager. L'homme voit désormais le même
              nombre que la porte plafonne : rien à plafonner en silence. */}
          <div className="ma-mat-grid">{uebergaben.map((b)=>{const a=inventar.find((x)=>x.id===b.artikelId);
            const draussen=uebergabeUnterwegsMenge(b, bewegungen);return <article className="ma-mat-card" key={b.id}>
            <div className="ma-mat-card-top"><span className="ma-mat-card-icon">{secIkone("📦")}</span><div><b>{artikelNameOder(a, b.artikelId)}</b><small>{b.baustelle}</small></div><strong className="ma-mat-qty">{draussen}{einheitWortAuf(a)}</strong></div>
            <div className="ma-mat-handover-info">
              <b>{tt("Vom Lager übermittelt")}</b>
              <span>{tt("Zustand bei Ausgabe")}: <strong>{tt(zustandWort(b.zustand || "einsatzbereit"))}</strong></span>
              <span>{tt("Nachricht")}: <strong>{b.notiz || tt("Keine Nachricht")}</strong></span>
            </div>
            <UebergabeFoto fileId={b.fotoId} name={b.fotoName} onOpen={setVorschau}
              onLoaded={()=>setUebergabeDetails((x)=>x[b.id]?.fotoGeprueft?x:{...x,[b.id]:{...(x[b.id]||{}),fotoGeprueft:true}})} />
            <div className={"hint"+((!!b.fotoId&&!uebergabeDetails[b.id]?.fotoGeprueft&&!nurLesen)?" orange":"")} data-anker="material-ma-uebergabe-pruefen" role={(!!b.fotoId&&!uebergabeDetails[b.id]?.fotoGeprueft&&!nurLesen)?"status":undefined}>{(!!b.fotoId&&!uebergabeDetails[b.id]?.fotoGeprueft&&!nurLesen)?"⚠ ":""}{tt("Prüfe Foto, Material und Nachricht. Bestätige den Empfang erst danach.")}</div>{/* BA-05 · VT2609 mitarbeiter-2 — DÉCISION M1 (12.11.2026, option B) : pas d'infobulle (invisible au toucher) ; la consigne déjà là S'ALLUME tant que la photo n'est pas ouverte et « Alles annehmen » grisé. */}
            <JosanWahl className="inp" value={uebergabeDetails[b.id]?.zustand||"einsatzbereit"} onChange={(e)=>setUebergabeDetails(x=>({...x,[b.id]:{...(x[b.id]||{}),zustand:e.target.value}}))}>
              <option value="einsatzbereit">{tt("Einsatzbereit")}</option><option value="gebraucht">{tt("Gebraucht")}</option><option value="beschaedigt">{tt("Beschädigt")}</option><option value="unvollstaendig">{tt("Unvollständig")}</option><option value="defekt">{tt("Defekt")}</option>
            </JosanWahl>
            {/* 04.09.2026, audit des champs (B, territoire 3, l.187/190) : le
                placeholder servait d'étiquette et disparaissait à la frappe ;
                et on décrit un DÉFAUT — pas un mot — dans une `.inp.ta`. */}
            <label className="lbl">{tt("Zustand / Besonderheiten")}
              <input className="inp" value={uebergabeDetails[b.id]?.notiz||""} placeholder={tt("Zustand / Besonderheiten")} onChange={(e)=>setUebergabeDetails(x=>({...x,[b.id]:{...(x[b.id]||{}),notiz:e.target.value}}))}/></label>
            {/* Bloc 21 : défauts (Pflicht si defekt/beschädigt) + photo éventuelle. */}
            {["defekt","beschaedigt"].includes(uebergabeDetails[b.id]?.zustand)&&
              <label className="lbl">{tt("Mängel beschreiben (Pflicht)")}
                <textarea className="inp ta" rows={3} value={uebergabeDetails[b.id]?.maengel||""} placeholder={tt("Mängel beschreiben (Pflicht)")} onChange={(e)=>setUebergabeDetails(x=>({...x,[b.id]:{...(x[b.id]||{}),maengel:e.target.value}}))}/></label>}
            <MaterialFotoAnhang foto={uebergabeDetails[b.id]?.foto||null} nurLesen={nurLesen} onFehler={(m)=>toast&&toast(m,"err")} vorbereitung={!!uebergabeDetails[b.id]?.vorbereitung} onVorbereitung={(v)=>setUebergabeDetails(x=>({...x,[b.id]:{...(x[b.id]||{}),vorbereitung:v}}))}
              onFoto={(pf)=>{delete kartenFotoIds.current[b.id];setUebergabeDetails(x=>({...x,[b.id]:{...(x[b.id]||{}),foto:pf}}));if(pf)toast&&toast(tt("Foto/Dokument angehängt ✓"));}} />
            {/* Bloc 21 : les TROIS issues du destinataire — tout, partie, rien. */}
            {uebergabeDetails[b.id]?.teil&&<div className="ma-mat-handover-info">
              {/* n°312 : on ne peut recevoir que ce qui est là, et il ne
                  repart au Lager que ce qui en est encore dehors. Le
                  plafond du repository (l. 345) et celui-ci sont le MÊME
                  nombre ; `menge−1` reste la borne du registre (une
                  Teilannahme n'est pas une acceptation totale). */}
              {/* 04.09.2026, audit des champs (l.200) : `.r` (styles.js:1147)
                  aligne à droite en chiffres tabulaires, `w-menge` (R8) donne
                  la largeur d'une quantité — 70 px en dur ne disaient ni l'un
                  ni l'autre. */}
              <span>{tt("Angenommen")}: <ZahlFeld className="inp cell r w-menge" min="1" max={Math.min(draussen,Number(b.menge)-1)}
                value={uebergabeDetails[b.id]?.mengeErhalten||""} onChange={(e)=>setUebergabeDetails(x=>({...x,[b.id]:{...(x[b.id]||{}),mengeErhalten:e.target.value}}))}/></span>
              <span>{tt("Abgelehnt (geht zurück)")}: <strong>{Math.max(0,draussen-(Number(uebergabeDetails[b.id]?.mengeErhalten)||0))}</strong></span>
              {/* BA-05 · MT-04, la cloche `restFehlt` du plan : le wagon la juge déjà côté porte, aucun écran ne la posait.
                  Sous sa clé AUS (repository.js) elle n'est pas rendue du tout : l'écran d'aujourd'hui ne bouge pas.
                  EIN : le MA dit que le reliquat MANQUE, sans avoir à écrire le mot dans le motif. */}
              {teilannahmeFehltAn()&&<label className="lbl" data-anker="material-ma-rest-fehlt">
                <input type="checkbox" disabled={nurLesen} title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined} checked={!!uebergabeDetails[b.id]?.restFehlt}
                  onChange={(e)=>setUebergabeDetails(x=>({...x,[b.id]:{...(x[b.id]||{}),restFehlt:e.target.checked}}))} />
                {" "}{tt("Der Rest fehlt — nicht ins Lager zurück")}</label>}
            </div>}
            {/* n°291 : la phrase qui NOMME l'obligation vivait DANS le bloc
                `teil` — la branche REFUS ne la lisait jamais. Le motif est
                pourtant Pflicht pour les DEUX (repository l. 338). Elle sort
                donc du bloc et gouverne la carte entière, comme
                « Mängel beschreiben (Pflicht) » trois lignes plus haut. */}
            <span className="fns">{tt(MA_GRUND_PFLICHT)}</span>
            {antwortWartet.some((x)=>x.id===b.id)?<UebergabeWartet e={antwortWartet.find((x)=>x.id===b.id)}/>:<div className="kf-lt-akt no-print" style={{gap:6,flexWrap:"wrap"}}>
              {/* n°310 (famille (ii), Wortlaut 162) — « les contrôles sont
                  masqués ou inertes, AVEC UN MOT QUI DIT POURQUOI ». Ces
                  trois issues de la remise étaient inertes SANS le mot :
                  seul « ✗ Ablehnen » le portait. Mesuré à l'écran le
                  21.08 : 5 boutons `disabled` dans la vue empruntée, le
                  `title` sur 3, ABSENT sur « ✓ Alles annehmen » et
                  « ◐ Nur teilweise … » — le contrôle même de la réception
                  partielle (TEST 63). Le second motif de ce bouton-ci (la
                  photo pas encore ouverte) garde son mot d'origine, la
                  phrase visible de la carte trois lignes plus haut. */}
              {/* DETTE (17.09.2026) — CORRECTIF DE BALAYAGE RETIRÉ ICI.
                  Ce qui était JUSTE dans le constat : ce bouton est fermé pour
                  DEUX raisons (la vue empruntée, et la photo du Lager pas
                  encore ouverte), et son `title` n'en nomme qu'une. Un gris
                  sans mot se lit comme une porte absente : c'est exactement la
                  famille que le n°310 poursuit, et le constat ne meurt pas
                  avec le correctif.
                  POURQUOI IL EST RETIRÉ, deux raisons qui tiennent chacune
                  toute seule.
                  1. Le n°310 ⑨ épingle EXPRÈS le second motif à `undefined`,
                     et il écrit sa raison : la consigne visible de la carte,
                     « Prüfe Foto, Material und Nachricht. Bestätige den
                     Empfang erst danach. », porte déjà ce mot-là trois lignes
                     plus haut, sans infobulle et sans souris (sur un
                     téléphone de chantier, un `title` ne s'ouvre pas). Le banc
                     mesure donc un choix de forme, pas un oubli. On ne le
                     défait pas en silence.
                  2. La phrase ajoutée par le correctif n'existait dans AUCUN
                     des cinq dictionnaires. `tt()` rend alors la clef telle
                     quelle : les six langues auraient reçu de l'allemand. Et
                     `i18n.auto.js` ne s'édite pas depuis ce composant.
                  CE QU'IL FAUDRAIT POUR LE FAIRE PROPREMENT, dans cet ordre :
                  faire trancher au pupitre si l'infobulle doit doubler la
                  consigne de la carte ou si la consigne suffit ; si elle doit
                  la doubler, faire traduire la phrase dans les six langues,
                  puis réviser n°310 ⑨ AVEC sa raison écrite. Une autre voie
                  existe et ne demande aucune phrase neuve : rendre la consigne
                  déjà traduite visiblement active tant que la photo n'est pas
                  ouverte, puisqu'elle dit déjà quoi faire. Elle se décide au
                  même endroit. */}
              <button className="ma-mat-return" disabled={nurLesen||(!!b.fotoId&&!uebergabeDetails[b.id]?.fotoGeprueft)} aria-busy={!!kartenBusy[b.id]||undefined} data-anker="material-ma-uebergabe-bestaetigen" data-id={b.id} data-wert="voll"
                title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined} onClick={()=>karteGeste(b.id,async()=>{
                if(nurLesen)return;
                const d=uebergabeDetails[b.id]||{};
                if(!await frage({titel:tt("Material geprüft und ALLES erhalten?"),gefahr:false,okLabel:tt("Ja, alles erhalten")}))return;
                try{let fotoId=null;if(d.foto){fotoId=fotoIdFuer(b.id);await saveFile(fotoId,d.foto);}
                  const r=await mat.uebergabeBestaetigen(b.id,maName,{zustand:d.zustand||"einsatzbereit",notiz:d.notiz,maengel:d.maengel,fotoId,fotoName:d.foto?d.foto.name:null,annahme:"voll"});
                  toast&&toast(r&&r.wartet?tt(WARTET_TEXT):tt("Empfang bestätigt — alles angenommen ✓"));}catch(err){toast&&toast(err.message,"err");}})}>✓ {tt("Alles annehmen")}</button>
              {!uebergabeDetails[b.id]?.teil
                ?<button className="btn-ghost sm" data-anker="material-ma-uebergabe-bestaetigen" data-id={b.id} data-wert="teil" disabled={nurLesen} title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined} onClick={()=>setUebergabeDetails(x=>({...x,[b.id]:{...(x[b.id]||{}),teil:true}}))}>◐ {tt("Nur teilweise …")}</button>
                :<button className="btn-ghost sm" data-anker="material-ma-uebergabe-bestaetigen" data-id={b.id} data-wert="teilweise" disabled={nurLesen} aria-busy={!!kartenBusy[b.id]||undefined} title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined} onClick={()=>karteGeste(b.id,async()=>{
                  if(nurLesen)return;
                  const d=uebergabeDetails[b.id]||{}; if(!clean(d.notiz)){toast&&toast(tt(MA_GRUND_PFLICHT),"err");return;} /* BA-05 · DÉCISION M1 (12.11.2026, option B) : le motif se dit AVANT l'envoi, par issue, même hors ligne — la dette ci-dessous est tranchée. */
                  // DETTE (17.09.2026) — CORRECTIF DE BALAYAGE RETIRÉ ICI.
                  // Ce qui était JUSTE dans le constat : le motif est Pflicht
                  // pour la Teilannahme comme pour le refus (repository,
                  // « Teilannahme: der Grund ist Pflicht »), et cette branche
                  // n'a aucun garde à elle : elle part au magasin, revient en
                  // erreur, et l'homme ne l'apprend que par un toast.
                  // POURQUOI IL EST RETIRÉ : le correctif nommait l'obligation
                  // en recopiant la phrase « Grund oben in … — Pflicht. » deux
                  // fois de plus (le `title` du bouton et un garde client). Or
                  // n°291 a tranché l'inverse : la phrase SORT des branches et
                  // gouverne la carte entière depuis un seul endroit (le `span`
                  // « fns » au-dessus des trois boutons, déjà visible pour la
                  // Teilannahme), et son banc compte ces occurrences. Un
                  // quatrième et un cinquième exemplaire ne réparaient donc
                  // rien de visible : ils défaisaient la forme choisie.
                  // CE QU'IL FAUDRAIT POUR LE FAIRE PROPREMENT : décider au
                  // pupitre si l'obligation doit être dite UNE fois par carte
                  // (état actuel) ou UNE fois par issue. Si c'est par issue, la
                  // phrase a besoin d'une autorité unique hors de ce fichier,
                  // comme MA_ANSICHT_SPERRWORT dans roles.js, et le compte du
                  // banc n291 ⑨ se révise alors expressément, pas en silence.
                  // Le verrou du magasin reste l'autorité dans les deux cas.
                  try{let fotoId=null;if(d.foto){fotoId=fotoIdFuer(b.id);await saveFile(fotoId,d.foto);}
                    const r=await mat.uebergabeBestaetigen(b.id,maName,{zustand:d.zustand||"einsatzbereit",notiz:d.notiz,maengel:d.maengel,fotoId,fotoName:d.foto?d.foto.name:null,annahme:"teilweise",mengeErhalten:d.mengeErhalten,restFehlt:!!d.restFehlt});   /* BA-05 · la case ; sous AUS la porte ne la lit pas */
                    // 06.09.2026 · S42, 2e CONFIRMATION — LA TEILANNAHME N'A PAS
                    // DE FEUILLE : ce toast est LA SEULE phrase que l'homme lit
                    // sur le reliquat. « der Rest geht zurück » ne dit pas OÙ, et
                    // pour un TRANSFERT c'est faux — le reliquat ne rentre pas au
                    // comptoir, il reste EN LITIGE sur la Baustelle source
                    // (`uebergabeBestaetigen`, `zurueckAufQuelle`). Même autorité
                    // et même forme que le toast du Fehlschlag côté Dispo
                    // (MaterialVerfolgung, l.~1345). Sortie DU LAGER : inchangé.
                    const strittigAuf=transferQuelle(b, bewegungen);
                    toast&&toast(r&&r.wartet?tt(WARTET_TEXT):strittigAuf
                      ?`${tt("Teilannahme bestätigen")} ✓ · ${tt("Ausgabe in Prüfung")}: ${strittigAuf}`
                      :tt("Teilannahme dokumentiert — der Rest geht zurück ✓"));}catch(err){toast&&toast(err.message,"err");}})}>◐ {tt("Teilannahme bestätigen")}</button>}
              <button className="btn-ghost sm" disabled={nurLesen} aria-busy={!!kartenBusy[b.id]||undefined}
                title={nurLesen?tt(MA_ANSICHT_SPERRWORT):clean(uebergabeDetails[b.id]?.notiz)?undefined:tt(MA_GRUND_PFLICHT)}
                onClick={()=>karteGeste(b.id,async()=>{
                if(nurLesen)return;
                const d=uebergabeDetails[b.id]||{};
                // n°291 : le motif est Pflicht (repository l. 338) — on le dit
                // AVANT la fenêtre, pas après. Sans ce garde, l'homme traversait
                // « Material wirklich KOMPLETT ablehnen? », confirmait, et
                // n'apprenait qu'ensuite — par un toast de 2,6 s — que rien
                // n'était parti. Sur un chantier, il croit avoir refusé.
                if(!clean(d.notiz)){toast&&toast(tt(MA_GRUND_PFLICHT),"err");return;}
                // n°145 : refuser n'est pas supprimer. Sans `okLabel`, la boîte
                // proposait « OK, löschen » sous une corbeille rouge — le geste
                // affiché n'était pas le geste demandé. Voir « ✓ Alles annehmen »
                // trois lignes plus haut, qui le fait bien depuis toujours.
                // S42 (confirmation) : un refus de TRANSFERT ne rend rien au
                // comptoir — le `details` nomme la Baustelle où la marchandise
                // reste, et sous quel état on l'y retrouvera. Le `titel` et le
                // `okLabel` ne bougent pas d'une lettre (n°145 ④ les mesure
                // collés l'un à l'autre) : seule la DESTINATION était fausse.
                if(!await frage({titel:tt("Material wirklich KOMPLETT ablehnen?"),gefahr:false,
                  okLabel:tt("Ja, komplett ablehnen"),details:wohinStrittig(b)||tt("Es geht zurück ins Lager.")}))return;
                try{let fotoId=null;if(d.foto){fotoId=fotoIdFuer(b.id);await saveFile(fotoId,d.foto);}
                  const r=await mat.uebergabeBestaetigen(b.id,maName,{zustand:d.zustand||"einsatzbereit",notiz:d.notiz,maengel:d.maengel,fotoId,fotoName:d.foto?d.foto.name:null,annahme:"abgelehnt"});
                  // 06.09.2026 · S42, 2e CONFIRMATION — LA FEUILLE DIT OÙ, LE
                  // TOAST NE LE DISAIT PAS. La feuille du refus nomme A depuis
                  // le 05.09 (l.292) ; la phrase qui CONFIRME le geste, elle,
                  // annonçait encore « Material geht zurück » — sans destination,
                  // et c'est celle qui reste à l'écran une fois la boîte fermée.
                  const strittigAuf=transferQuelle(b, bewegungen);
                  toast&&toast(r&&r.wartet?tt(WARTET_TEXT):strittigAuf
                    ?`${tt("Ablehnen")} ✓ · ${tt("Ausgabe in Prüfung")}: ${strittigAuf}`
                    :tt("Ablehnung dokumentiert — Material geht zurück"));}catch(err){toast&&toast(err.message,"err");}})}>✗ {tt("Ablehnen")}</button>
            </div>}
          </article>;})}</div></div></section>}

      <section className="sec ma-mat-open">
        <div className="sec-h"><span className="sec-n">{secIkone("📦")}</span>
          <span className="sec-t">{tt("NOCH BEI MIR")} ({mein.length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Diese Positionen wurden dir zugeordnet. Wähle eine Karte, wenn du Material ins Lager zurückbringst.")}</div>
          {/* 05.09.2026, ronde PREMIUM — TANT QUE LE STOCK N'EST PAS LU, on
              ne dit pas « tout est rendu » : on montre la FORME des cartes
              qui arrivent (trois barres, largeurs décroissantes). Un
              squelette n'affirme rien ; le bandeau vert, si. Rien d'autre
              ne change : dès que la donnée est là, l'écran est celui
              d'avant, au mot près. */}
          {mat.laedt && !mein.length
            ? <div className="ma-mat-grid" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="skel-karte">
                    <div className="skel skel-z lang" />
                    <div className="skel skel-z mittel" />
                    <div className="skel skel-z kurz" />
                  </div>))}
              </div>
            : !mein.length
            ? <div className="ma-mat-empty"><span>✓</span><div><b>{tt("Alles zurückgegeben")}</b><small>{tt(leerSatz("Du hast aktuell kein Lager-Material bei dir.", QUELLE.material))}</small></div></div>
            : <div className="ma-mat-grid">
                {mein.map((m) => {
                  const a = inventar.find((x) => x.id === m.artikelId);
                  const anz = maRueckgabeAnzeige({ rueckgaben: mitWartenden(rueckgaben), ungesendet, hinweis, wartend: new Set(wartendeRueckgabeIds()), artikelId: m.artikelId, baustelle: m.baustelle, maId, maName, menge: m.menge, offeneMenge: (l) => offeneRueckgabeMenge(l, { artikelId: m.artikelId, baustelle: m.baustelle, maId, maName }) }); const pending = anz.pending;   // K1-MATERIAL-FIX-2 : garée ≠ « wird geprüft »
                  return (
                    <article key={m.artikelId + "|" + m.baustelle} className="ma-mat-card">
                      <div className="ma-mat-card-top"><span className="ma-mat-card-icon">{matKategorieIcon(m.kategorie)}</span>
                        <div><b>{m.name}</b><small>{matKategorieLabel(m.kategorie)}</small></div>
                        <strong className="ma-mat-qty">{m.menge}{einheitWortAuf(a)}</strong></div>
                      <div className="ma-mat-meta"><span>🚧 {m.baustelle}</span><span>🕒 {tt("seit")} {zeit(m.seit)}</span>
                        {kartenPuces(m).map((c) => <span key={c.art} className={"ma-mat-puce " + c.art} data-anker={"material-ma-puce-" + c.art}>{c.art === "frist" ? "🔔" : "🚗"} {tt(c.text)}</span>)}</div>
                      {anz.ungesendet > 0 && <div className="ma-mat-ungesendet" role="status"><span className="ma-mat-ungesendet-ico" aria-hidden="true">⚠</span><span><b>{anz.ungesendet} · {tt(NICHT_GESENDET_WORT)}</b><small>{tt(nichtGesendetHinweisIds(geparkt).size ? "Bitte erneut zurückgeben — der Server hat diese Rückgabe nie erhalten." : "Sie geht von selbst hinaus, sobald Netz da ist. Nicht noch einmal zurückgeben.")}</small></span></div>}{anz.wartet > 0 && <div className="okrow warte" data-anker="material-ma-rueckgabe-wartet">⏳ <span><b>{anz.wartet.toLocaleString("de-DE")} · {tt("wartet auf Netz")}</b> — {tt("geht von allein raus, du musst nichts tun.")}</span></div>}
                      {pending > 0 && <div className="okrow warte">⏳ <span>{pending.toLocaleString("de-DE")} {tt("zur Prüfung eingereicht — Bestand noch unverändert")}</span></div>}
                      {a && <button className="ma-mat-qr-preview no-print" onClick={() => setAktiv(a)}
                        aria-label={`${tt("QR-Code")} ${m.name}`}>
                        <QrCode value={matDeepLink(a.id, undefined, null, matQrKennung(a))} size={92} label={matArtikelCode(a)} badge={matKategorieIcon(a.kategorie)} />
                        <span><b>{tt("Material-QR-Code")}</b><small>{tt("Antippen zum Öffnen oder Zurückbringen")}</small></span>
                      </button>}
                      {a && <button className="ma-mat-return no-print" data-anker="material-ma-rueckgabe-einreichen" data-id={a.id} disabled={nurLesen || anz.gesperrt}
                        title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
                        onClick={() => { if (nurLesen) return; setAktiv(a); }}>↩ {tt(anz.knopf)}</button>}
                    </article>
                  );
                })}
              </div>}
        </div>
      </section>

      {verlauf.length > 0 &&
        <section className="sec ma-mat-history-sec">
          <div className="sec-h"><span className="sec-n">{secIkone("🕓")}</span>
            <span className="sec-t">{tt("MEIN VERLAUF")} ({verlauf.length})</span></div>
          <div className="sec-b"><div className="ma-mat-history">
            {verlauf.map((b) => (
              <div className="ma-mat-history-row" data-anker="material-ma-mein-verlauf" data-id={b.id} key={b.id}>
                <span className={b.typ === "ausgabe" ? "raus" : "rein"}>{b.typ === "rueckgabe" ? "↩" : b.typ === "pruefung" ? "✓" : "➡"}</span>
                <div><b>{artikelNameOder(inventar.find((x) => x.id === b.artikelId), b.artikelId)}</b>
                  <small>{tt(b.typ === "rueckgabe"
                    ? (b.quelle === "storno" ? "Ausgabe storniert"
                      : b.quelle === "fehlschlag" ? "Ausgabe fehlgeschlagen" : maVerlaufWort(b))   /* P004-03 : « nicht angenommen » / « Übergabe abgelehnt » (material/logic.js) */
                    : b.typ === "pruefung"
                    ? (b.status === "akzeptiert" ? "Rückgabe akzeptiert" : b.status === "abgelehnt" ? "Rückgabe abgelehnt" : ungesendet.has(String(b.id).replace(/^pruefung:/, "")) ? NICHT_GESENDET_WORT : "Rückgabe in Prüfung")
                    : maVerlaufWort(b))} · {b.baustelle || "—"}</small>
                  {/* n°157 : une Ausgabe annulée le DIT — et dit pourquoi (règle du 09.08 :
                      un refus exige son motif). Le motif vit déjà sur l'écriture. */}
                  {b.typ === "ausgabe" && (b.storniert || b.fehlgeschlagen) &&
                    <small className="ma-mat-history-storno">⊘ {tt(b.storniert ? "storniert" : "fehlgeschlagen")}
                      {(b.storniertGrund || b.fehlgeschlagenGrund) ? ` · ${b.storniertGrund || b.fehlgeschlagenGrund}` : ""}</small>}
                  {b.pruefer && <small>{tt("Prüfer")}: <b>{b.pruefer}</b>{b.pruefNotiz ? ` · ${b.pruefNotiz}` : ""}</small>}
                  {b.fotoId && <DokumentLink fileId={b.fotoId} name={b.fotoName || tt("Foto öffnen")} onOpen={setVorschau} />}</div>
                {(b.zustand || b.notiz) && <small className="ma-mat-history-doc">
                  {b.zustand ? `${tt("Zustand")}: ${tt(zustandWort(b.zustand))}` : ""}{b.zustand && b.notiz ? " · " : ""}{b.notiz || ""}
                </small>}
                <div className="ma-mat-history-value"><strong>{b.menge}{einheitZusatz(inventar.find((x) => x.id === b.artikelId))}</strong><small>{zeit(b.ts)}</small></div>
              </div>))}
          </div></div>
        </section>}

      {aktiv && (
        <MaMaterialSheet artikel={aktiv} bewegungen={bewegungen} rueckgaben={mitWartenden(ohneUngesendete(rueckgaben, ungesendet))} maName={maName} maId={maId} baustellen={baustellen}
          mein={meinRoh} mat={mat} toast={toast} einheitNr={aktivEinheit} vorgabe={geplanteAusgabe(aktiv,weeks,bewegungen)} nurLesen={nurLesen}
          onPlanMengeAendern={async(v,menge)=>{if(!updateWeek||v?.wi==null)return;const motiv=await materialPlanMonatStopp(weeks,v,(k)=>abschlussRepository.istGeschlossen(k));if(motiv){toast&&toast(motiv,"err");return;}updateWeek(v.wi,w=>{const m=w.blocks?.[v.bi]?.mat?.[v.mi];if(m)m.menge=planMengeNachEntnahme(m.menge,v.menge,menge);});}}
          onClose={() => {setAktiv(null);setAktivEinheit(null);}} />
      )}
      {scan && (
        <MaterialScan einfach inventar={inventar} toast={toast} onBaustelle={(token) => { setScan(false); bsOeffnen(token); }}
          onErkannt={(id,unit) => { setScan(false); const a = inventar.find((x) => x.id === id); if (a) {setAktivEinheit(unit);setAktiv(a);} }}
          onClose={() => setScan(false)} />
      )}{bsAusgabe && <BaustellenAusgabeSheet baustelle={bsAusgabe} inventar={inventar} bewegungen={bewegungen} mat={mat} maName={maName} maId={maId} gueltigeBaustellen={baustellen.length ? baustellen : undefined} toast={toast} nurLesen={nurLesen} onClose={() => setBsAusgabe(null)} />}
      {vorschau && <DateiVorschau file={vorschau} name={vorschau.name} onClose={() => setVorschau(null)} />}
    </div>
  );
}

// ---------- Feuille MA : mitnehmen / zurückbringen (empfänger = le MA) ----------
function MaMaterialSheet({ artikel, bewegungen, rueckgaben = [], maName, maId, baustellen = [], mein = [], mat, toast, onClose,
  einheitNr=null, vorgabe=null, onPlanMengeAendern, nurLesen = false }) {
  const [modus, setModus] = useState(null); // 'nehmen' | 'zurueck'
  const [baustelle, setBaustelle] = useState(vorgabe?.baustelle || baustellen[0] || "");
  const [menge, setMenge] = useState(einheitNr?"1":String(vorgabe?.menge||1));
  const [foto, setFoto] = useState(null); const fotoRef = useRef(null);   // V-15 (11.11) : le champ fichier natif (anglais) se cache derrière un bouton de la maison
  const [notiz, setNotiz] = useState("");
  const [zustand, setZustand] = useState("einsatzbereit");
  const [busy, setBusy] = useState(false); const fondGeste = useRef(false);
  // AUDIT 08.12 (G8) : un geste à la fois (serrure synchrone, l'état `busy` arrive après le rendu) et un
  // `clientRequestId` gardé d'un essai à l'autre : un essai rejoué après une réponse perdue ne pose pas une 2e sortie.
  const buchLauf = useRef(false); const buchRuf = useRef(null); const rueckFotoId = useRef(null), rueckRuf = useRef(null);   // ABW-FUHRPARK-02, meme famille : les DEUX bouts du geste, l.561
  const stand = useMemo(() => artikelStand(artikel, bewegungen), [artikel, bewegungen]);
  const meineDavon = mein.filter((m) => m.artikelId === artikel.id);
  // DÉCISION 08.08 — le second scan de la MÊME unité est refusé, et il l'est
  // ICI, avant le formulaire : le refus vivait au fond du repository, on ne
  // l'apprenait qu'après avoir tout rempli, debout sur le chantier.
  // Le raisonnement est par UNITÉ : tenir le cône n° 7 n'a jamais empêché de
  // prendre le n° 8 — cet écran, lui, le croyait (il jugeait par article).
  // n°288, balayage de famille : cet écran-ci portait bien la règle, mais avec
  // SA copie du texte et un seul des deux cas nommé. Il juge désormais avec le
  // MÊME `einheitFehler` que l'écriture et que le sheet Lager — une règle, un
  // texte. Le cas miroir (unité au Lager → retour impossible) grisait son
  // bouton SANS dire pourquoi : un refus exige son motif (décision du 09.08).
  // 02.09.2026, agents — « le juge de l'écran ignore le plafond du comptoir
  // sur le numéro d'unité QR » : on lui passe l'ARTICLE, il porte les deux
  // règles (solde de l'unité ET plafond du Bestand) et l'écran ne découvre
  // plus le refus au dernier clic.
  const einheitNehmenFehler = einheitFehler({ artikel, artikelId: artikel.id, einheitNr, typ: "ausgabe" }, bewegungen);
  const einheitZurueckFehler = einheitFehler({ artikel, artikelId: artikel.id, einheitNr, typ: "rueckgabe" }, bewegungen);
  const einheitRaus = !!einheitNehmenFehler;
  const kannNehmen = einheitNr != null ? !einheitRaus : !meineDavon.length;
  // BUGS-947 · S171-6 — LE BOUTON DU RETOUR LISAIT LE JUGE DE L'AUTRE SENS.
  // `einheitRaus` vient de `einheitNehmenFehler` — le juge de la SORTIE. Il
  // dit « cette unite est dehors », ce qui est necessaire mais pas suffisant :
  // `einheitZurueckFehler`, le juge du RETOUR, est calcule juste au-dessus et
  // personne ne le lisait. Le bouton pouvait donc s'ouvrir sur un retour que
  // le comptoir refuse ensuite — exactement la forme fermee par les n°288 et
  // n°394 (« l'ecran ne decouvre plus le refus au dernier clic »). Et le
  // motif, lui, s'affiche DEJA a l'ecran juste en dessous (l.567).
  const kannZurueck = einheitNr != null
    ? (!einheitZurueckFehler && !!meineDavon.length)
    : !!meineDavon.length;
  const mengeNum = +String(menge).replace(",", ".");
  const rueckOffen = (meineDavon.find((m) => m.baustelle === baustelle) || {}).menge || 0;
  const schonPruefung = offeneRueckgabeMenge(rueckgaben, { artikelId: artikel.id, baustelle, maId, maName });
  const rueckMax = Math.max(0, rueckOffen - schonPruefung);
  const nehmenUngueltig = !(mengeNum > 0) || mengeNum > stand.imLager;
  const halbesStueck = !!stueckGanzFehler(artikel, mengeNum) && Math.abs(mengeNum - rueckMax) > 1e-9;   /* verdict A …2zfy : le reste exact d'une ancienne demi-pièce rentre */ const rueckUngueltig = !(mengeNum > 0) || mengeNum > rueckMax || halbesStueck;   // P004-01 : une pièce se rend entière — §17.22 : le juge de la porte, pas une copie étroite

  const buchen = async (typ) => {
    if (nurLesen) return toast && toast(tt(MA_ANSICHT_SPERRWORT), "warn");
    if (buchLauf.current) return;
    buchLauf.current = true;
    if (!buchRuf.current) buchRuf.current = "mat-ma-" + ((typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
    setBusy(true);
    try {
      if (typ === "nehmen") {
        // Même contrôle que côté Lager : la Baustelle doit exister dans la
        // planification du MA (pas de chantier fantôme par faute de frappe).
        await mat.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe", einheitNr,
          gueltigeBaustellen: baustellen.length ? baustellen : undefined,
          baustelle, menge, wer: maName, empfaenger: maName, empfaengerId: maId, zustand, notiz, clientRequestId: buchRuf.current });
        const mengeFuerPlan=einheitNr?1:Number(menge); // BA-05 · E1 : le porteur de ce rappel (l.478) convertit lui-même en TOTAL par planMengeNachEntnahme (juge du gel, audit ba-16 du 12.11) — d'ici part la quantité prise
        if(vorgabe&&vorgabe.wi!=null&&vorgabe.bi!=null&&vorgabe.mi!=null&&normName(baustelle)===normName(vorgabe.baustelle)&&onPlanMengeAendern&&mengeFuerPlan!==Number(vorgabe.menge))onPlanMengeAendern(vorgabe,mengeFuerPlan); // BA-05 · E1 : seulement sur la Baustelle de la vorgabe
        toast && toast("✓ " + tt("Mitgenommen") + " · " + menge);
      } else {
        if (!foto) throw new Error("Foto der Rückgabe ist Pflicht");
        const pf = await prepFile(foto, 1600);
        const fotoId = rueckFotoId.current || (rueckFotoId.current = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "matfoto-" + Date.now());   // G8 : le même fichier d'un essai à l'autre
        await saveFile(fotoId, pf);
        const sig = JSON.stringify([artikel.id, baustelle, menge, zustand, notiz, einheitNr]); if (!rueckRuf.current || rueckRuf.current.sig !== sig) rueckRuf.current = { sig, id: (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "rg-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10) };   // A6 24.12 : une clef par Rückgabe, gardée jusqu'à la réussite
        const rg = await mat.rueckgabeEinreichen({ artikelId: artikel.id, baustelle, menge, maId, maName,
          fotoId, fotoName: pf.name, notiz, zustand, einheitNr, clientRequestId: rueckRuf.current.id });
        if (rg && rg.nichtGesendet) toast && toast("⚠ " + tt(NICHT_GESENDET_WORT), "warn"); else if (rg && rg.wartetAufNetz) toast && toast("⚠ " + tt(NICHT_GESENDET_WORT) + " — " + tt("die Rückgabe wird gesendet, sobald das Gerät wieder online ist"), "warn"); else toast && toast("✓ " + tt("Rückgabe zur Prüfung eingereicht") + " · " + menge + einheitZusatz(artikel));   // K1-MATERIAL-FIX-2 : jamais « eingereicht » pour une saisie restée sur l'appareil
      }
      buchRuf.current = null; rueckFotoId.current = null; rueckRuf.current = null;
      onClose();
    } catch (e) { toast && toast(tt(e.message), "err"); }
    buchLauf.current = false;
    setBusy(false);
  };

  return (
    <div className="modal-bg" onMouseDown={(e) => { fondGeste.current = e.target === e.currentTarget; }} onMouseUp={(e) => { fondGeste.current = fondGeste.current && e.target === e.currentTarget; }} onClick={(e) => { if (fondGeste.current && e.target === e.currentTarget) onClose(); }}>
      <div className="modal ma-mat-sheet" {...dialogA11y(artikel.name)} onClick={(e) => e.stopPropagation()}>
          <div className="modal-h"><b>📦 {artikel.name}{einheitNr?` · ${tt("Einheit")} ${einheitNr}`:""}</b><button className="m-x" aria-label="Schließen" onClick={onClose}>{tt("×")}</button></div>
        <div className="modal-b">
          {/* mat-sheet-kopf : masqué sur téléphone — on vient de SCANNER ce QR,
              l'action (Mitnehmen/Zurück) doit être immédiatement sous le titre. */}
          <div className="mat-sheet-kopf">
            <QrCode value={matDeepLink(artikel.id,undefined,einheitNr,matQrKennung(artikel))} size={110} label={matEinheitCode(artikel,einheitNr)} badge={matKategorieIcon(artikel.kategorie)} />
            <div>
              <div className="fns">{matKategorieLabel(artikel.kategorie)}</div>
              <div className="fns" style={{ marginTop: 4 }}>{tt("Im Lager")}: <b>{stand.imLager}</b>{einheitZusatz(artikel)}</div>
              {meineDavon.length > 0 && <div className="fns">{tt("Du hast draußen")}: <b>{meineDavon.reduce((s, m) => s + m.menge, 0)}</b>{einheitZusatz(artikel)}</div>}
            </div>
          </div>
          <div className="fns mat-sheet-kompakt">{matKategorieLabel(artikel.kategorie)} · {tt("Im Lager")}: <b>{stand.imLager}</b>{einheitZusatz(artikel)}{meineDavon.length>0&&<> · {tt("Du hast draußen")}: <b>{meineDavon.reduce((s,m)=>s+m.menge,0)}</b>{einheitZusatz(artikel)}</>}</div>

          {!modus && (einheitNehmenFehler || einheitZurueckFehler) && (
            <div className="fns" style={{ marginTop: 10 }}>
              🚫 {tt(einheitNehmenFehler || einheitZurueckFehler)}
              {einheitRaus && !meineDavon.length && ` — ${tt("sie ist bei jemand anderem")}`}
            </div>
          )}
          {/* n°303 : la feuille reste OUVRABLE — c'est là que se lit le stand,
              le QR et ce qu'il détient. Seules ses deux portes d'écriture
              s'abstiennent sous des yeux étrangers. */}
          {!modus && nurLesen && (
            <div className="hint" style={{ marginTop: 12 }}>
              {tt(MA_ANSICHT_SPERRWORT)}
            </div>
          )}
          {!modus && !nurLesen && (
            <div className="kf-lt-akt" style={{ marginTop: 12 }}>
              {kannNehmen&&<button className="btn-prim" data-anker="material-ma-mitnehmen" data-id={artikel.id} data-wert="oeffnen" onClick={() => { setModus("nehmen"); setBaustelle(vorgabe?.baustelle||baustellen[0] || ""); setMenge(einheitNr?"1":String(vorgabe?.menge||1)); }}>➡ {tt("Mitnehmen (auf die Baustelle)")}</button>}
              {/* S38 (11.09.2026) — un bouton gris sur « Zurückbringen » laissait
                  croire à un droit manquant. Il ne manque rien : l'homme n'a
                  simplement rien de cet article sur une Baustelle. */}
              <button className="btn-ghost" disabled={!kannZurueck}
                title={kannZurueck ? "" : tt("Von diesem Artikel ist nichts draußen")}
                onClick={() => {
                  // BUGS-947 · S171-8 — LE FORMULAIRE S'OUVRE SUR UNE BAUSTELLE
                  // QUI A ENCORE QUELQUE CHOSE A RENDRE. Il prenait toujours
                  // `meineDavon[0]`, quelle que soit la Rueckgabe deja en
                  // Pruefung dessus : l'homme ouvrait une feuille a 0 alors
                  // qu'une AUTRE Baustelle attendait son materiel, et il devait
                  // deviner laquelle. On choisit la premiere dont il reste
                  // vraiment quelque chose ; a defaut la premiere, comme avant.
                  const reste=(m)=>Math.max(0,(m?m.menge:0)
                    -offeneRueckgabeMenge(rueckgaben,{artikelId:artikel.id,baustelle:m?m.baustelle:"",maId,maName}));
                  const erste=meineDavon.find((m)=>reste(m)>0)||meineDavon[0];
                  const bs=erste?erste.baustelle:"";
                  setModus("zurueck");setBaustelle(bs);
                  setMenge(String(erste?reste(erste):1));setFoto(null); }}>↩ {tt("Zurückbringen (ins Lager)")}</button>
            </div>
          )}

          {modus === "nehmen" && (
            <div className="fp-form" style={{ marginTop: 10 }}>
              {vorgabe&&Number(vorgabe.menge)>0&&<div className="okrow" style={{gridColumn:"1/-1"}}>📅 <span>{tt("Aus Einsatzplan übernommen")}: <b>{vorgabe.baustelle}</b> · {vorgabe.menge}{einheitZusatz(artikel)}</span></div>}
              <label className="lbl">{tt("Für welche Baustelle?")} *
                <input className="inp" list="ma-mat-baustellen" value={baustelle} onChange={(e) => setBaustelle(e.target.value)} />
                <datalist id="ma-mat-baustellen">{baustellen.map((b) => <option key={b} value={b} />)}</datalist></label>
              <label className="lbl">{tt("Menge")} *
                <ZahlFeld className="inp" min="0" value={menge} readOnly={!!einheitNr} onChange={(e) => setMenge(e.target.value)} /></label>
              <label className="lbl">{tt("Zustand bei Mitnahme")} *
                <JosanWahl className="inp" value={zustand} onChange={(e)=>setZustand(e.target.value)}><option value="einsatzbereit">{tt("Einsatzbereit")}</option><option value="gebraucht">{tt("Gebraucht")}</option><option value="beschaedigt">{tt("Beschädigt")}</option><option value="unvollstaendig">{tt("Unvollständig")}</option><option value="defekt">{tt("Defekt")}</option></JosanWahl></label>
              <label className="lbl">{tt("Dokumentation / Notiz")}<input className="inp" value={notiz} onChange={(e)=>setNotiz(e.target.value)} placeholder={tt("Zustand, Zubehör, Besonderheiten")}/></label>
              <div className="kf-lt-akt" style={{ gridColumn: "1 / -1" }}>
                {/* S38 — trois manques, trois phrases ; celle du stock est déjà
                    affichée sous le formulaire, on la reprend telle quelle. */}
                <button className="btn-prim" data-anker="material-ma-mitnehmen" data-id={artikel.id} data-wert="buchen" disabled={busy || !clean(baustelle) || nehmenUngueltig}
                  title={!clean(baustelle) ? tt("Zuerst die Baustelle angeben")
                    : (!(mengeNum > 0) ? tt("Zuerst eine Menge größer als 0 angeben")
                      : (mengeNum > stand.imLager ? tt("Diese Menge ist nicht im Lager verfügbar.") : ""))}
                  onClick={() => buchen("nehmen")}>✓ {tt("Mitnehmen")}</button>
                <button className="btn-ghost sm" disabled={busy} onClick={() => setModus(null)}>{tt("Abbrechen")}</button>
              </div>
              {(!clean(baustelle) || !(mengeNum > 0)) && <div className="hint ma-mat-form-error" data-anker="ma-material-nehmen-fehlt">{tt(!clean(baustelle) ? "Zuerst die Baustelle angeben" : "Zuerst eine Menge größer als 0 angeben")}</div>}
              {mengeNum > stand.imLager && <div className="hint ma-mat-form-error">{tt("Diese Menge ist nicht im Lager verfügbar.")}</div>}
            </div>
          )}

          {modus === "zurueck" && (
            <div className="fp-form" style={{ marginTop: 10 }}>
              <label className="lbl">{tt("Von welcher Baustelle?")} *
                <JosanWahl className="inp" value={baustelle} onChange={(e) => setBaustelle(e.target.value)}>
                  {meineDavon.map((m) => <option key={m.baustelle} value={m.baustelle}>{m.baustelle} ({m.menge}{einheitZusatz(artikel)})</option>)}
                </JosanWahl></label>
              <label className="lbl">{tt("Menge")} *
                <ZahlFeld className="inp" min="0" value={menge} onChange={(e) => setMenge(e.target.value)} /></label>
              <div className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Foto des zurückgegebenen Materials")} * {/* V-15 (11.11) : bouton de la maison, le champ natif (anglais) caché */}
                <span className="row" style={{ gap: 8, alignItems: "center", flexWrap: "wrap" }}><button type="button" className="btn-ghost sm" onClick={() => fotoRef.current && fotoRef.current.click()}>📷 {tt(foto ? "Anderes Foto wählen" : "Foto aufnehmen oder wählen")}</button><small className="fns">{foto ? `✓ ${foto.name}` : tt("Kein Foto gewählt")}</small><input ref={fotoRef} type="file" accept="image/*" capture="environment" hidden aria-label={tt("Foto des zurückgegebenen Materials")} onChange={(e) => setFoto(e.target.files && e.target.files[0])} /></span></div>
              <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Zustand bei Rückgabe")} *
                <JosanWahl className="inp" value={zustand} onChange={(e)=>setZustand(e.target.value)}><option value="einsatzbereit">{tt("Einsatzbereit")}</option><option value="gebraucht">{tt("Gebraucht")}</option><option value="beschaedigt">{tt("Beschädigt")}</option><option value="unvollstaendig">{tt("Unvollständig")}</option><option value="defekt">{tt("Defekt")}</option></JosanWahl></label>
              <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Notiz (optional)")}
                <input className="inp" value={notiz} onChange={(e) => setNotiz(e.target.value)} placeholder={tt("Zustand / Besonderheiten")} /></label>
              <div className="hint" style={{ gridColumn: "1 / -1" }}>{tt("Der Lagerbestand wird erst nach der Freigabe durch den Material-Manager aktualisiert.")}</div>
              <div className="kf-lt-akt" style={{ gridColumn: "1 / -1" }}>
                {/* S38 — les trois phrases existaient DÉJÀ sous le formulaire
                    (photo, quantité, contrôle en cours) ; le bouton les porte
                    maintenant lui aussi, dans le même ordre de priorité. */}
                <button data-anker="mitarbeiter-material-zurueck" className="btn-prim" disabled={busy || rueckUngueltig || !foto}
                  title={!(mengeNum > 0) ? tt("Zuerst eine Menge größer als 0 angeben") : halbesStueck ? tt("Stückzahl muss eine ganze Zahl sein")
                    : (mengeNum > rueckMax
                      ? (rueckMax <= 0 && schonPruefung > 0 ? tt("Diese Rückgabe wird bereits vollständig geprüft.") : tt("Du kannst nicht mehr zurückgeben, als dir zugeordnet ist."))
                      : (!foto ? tt("Noch ein Foto des Materials — ohne Foto kann die Rückgabe nicht geprüft werden.") : ""))}
                  onClick={() => buchen("zurueck")}>✓ {tt("Zur Prüfung senden")}</button>
                <button className="btn-ghost sm" disabled={busy} onClick={() => setModus(null)}>{tt("Abbrechen")}</button>
              </div>
              {/* 09.08 : le bouton grisé doit dire CE QUI manque.
                 La quantité avait déjà ses deux messages ; la photo — la
                 condition qui bloque le plus souvent — n'en avait aucun. Le
                 salarié voyait un bouton gris et une astérisque, sans savoir
                 lequel des quatre champs le retenait. C'est la règle posée le
                 même jour pour les refus : nommer le motif, toujours. */}
              {/* A4 (23.12) : « 1,5 » ou un champ vide ne le disaient que dans l'infobulle, invisible au doigt. */}
              {(!(mengeNum > 0) || halbesStueck) && !(rueckMax <= 0 && schonPruefung > 0) && <div className="hint ma-mat-form-error" data-anker="ma-material-rueck-menge">{tt(!(mengeNum > 0) ? "Zuerst eine Menge größer als 0 angeben" : "Stückzahl muss eine ganze Zahl sein")}</div>}
              {!foto && !rueckUngueltig &&
                <div className="hint ma-mat-form-error">{tt("Noch ein Foto des Materials — ohne Foto kann die Rückgabe nicht geprüft werden.")}</div>}
              {rueckMax <= 0 && schonPruefung > 0
                ? <div className="hint ma-mat-form-error">{tt("Diese Rückgabe wird bereits vollständig geprüft.")}</div>
                : mengeNum > rueckMax && <div className="hint ma-mat-form-error">{tt("Du kannst nicht mehr zurückgeben, als dir zugeordnet ist.")}</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
//  11.11.2026 · BUGS-947 · S169-4/6 (fenêtre c-material), EN FIN DE FICHIER
//  POUR NE DÉPLACER AUCUNE LIGNE CITÉE (les ancres de ce fichier sont relevées
//  avec leur numéro de ligne par la table FAKTEN du Gate Sweep).
//
//  « Teile bei dir » additionnait les quantités de TOUS ses articles : 20 Stück
//  + 50 m + 7 Rollen s'affichaient « 77 Teile ». L'homme qui rapporte compte ce
//  qu'il porte ; une pièce et un mètre ne font pas deux pièces. Chaque unité a
//  donc sa tuile (`mengenJeEinheit`, la même autorité que le module) ; une seule
//  unité ⇒ une seule tuile, la mise en page d'aujourd'hui. Rien d'écrit nulle
//  part ⇒ la somme brute et le mot « Teile » d'hier, tels quels.
// ============================================================
function beiDirKacheln(mein, inventar, gesamt) {
  const teile = mengenJeEinheit(mein, inventar);
  return teile.length ? teile : [{ familie: "", einheit: tt("Teile"), menge: gesamt }];
}

/** L'unité de l'article sur une carte du Mitarbeiter, quand elle n'est pas
 *  « Stück » (11.11.2026 · revue c-material). « 50 » d'un câble ne dit pas s'il
 *  s'agit de 50 mètres ou de 50 rouleaux, et c'est LUI qui doit rapporter
 *  exactement ce qu'il a pris. « Stück » reste muet : la carte en est déjà une.
 *  En fin de fichier, comme le reste : aucune ancre de ce fichier ne bouge. */
function einheitWortAuf(artikel) {
  // §17.23 : la RÈGLE (« le mot de l'unité, sauf pour la pièce ») vit dans
  // materialName.js, à côté de la table des familles — trois écrans l'écrivaient
  // à la main, donc trois règles. Ici il ne reste que la FORME, qui est du JSX
  // et n'appartient qu'à cet écran.
  const e = einheitZusatz(artikel).trim();
  if (!e) return null;
  // §17.11 corrigé le 11.11 (banc design.klassen-existieren) : la classe
  // `ma-mat-qty-einheit` que j'avais écrite N'EXISTE PAS dans la feuille de
  // style — le mot se serait affiché sans mise en forme, sans erreur, et
  // `src/styles.js` n'est pas à moi (jeton A.hotfix-bureau). Un `<small>` nu
  // suffit : il hérite du blanc de la pastille `.ma-mat-qty` (donc aucun
  // risque de contraste) et il est plus petit que le nombre, ce qui était
  // toute l'intention.
  return <small> {e}</small>;
}

/** E1 (…8jjz), 3e site — audit ba-16 (12.11.2026). La vorgabe du MA porte le RESTE du plan
 *  (geplanteAusgabe : plan − ce qui est déjà dehors). Quand le MA prend une autre quantité, la
 *  ligne du plan reçoit l'ancien TOTAL corrigé de l'écart (pris − reste), jamais la quantité
 *  sortie seule. Plan 10, 6 dehors (reste 4), il en prend 3 → 9 ; il en prend 6 → 12. */
export function planMengeNachEntnahme(planAlt, rest, genommen) {
  const n = (x) => { const z = Number(String(x ?? "").replace(",", ".")); return Number.isFinite(z) ? z : 0; };
  return Math.max(0, Math.round((n(planAlt) + n(genommen) - n(rest)) * 100) / 100);
}
