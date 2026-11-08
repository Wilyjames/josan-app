// ============================================================
//  MaterialMaBereich — CÔTÉ MITARBEITER (mobile). Quand un MA prend du matériel
//  au Lager pour un chantier, il le SCANNE : c'est documenté (qui, quoi, quand,
//  quelle Baustelle). « Mein Material » liste ce qu'il a pris et doit rapporter
//  EXACTEMENT — il rescanne pour rendre. Verlauf personnel de tous ses scans.
//  Deep-link ?mat=<id> (appareil photo natif iPhone/Android) ouvre l'article ici.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import { kartenPuces } from "../maKartenPuces.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { clean } from "../../../lib/format.js"; import { materialPlanMonatStopp } from "../logic.js"; import { abschlussRepository } from "../../abschluss/repository.js";   // SIM5 ABW-X04 : la cloture du mois avant la Planmenge
import { effektiveZelle } from "../../../lib/woche.js";
import { berlinZeit } from "../../../lib/dates.js"; import { useBaustellenQrDeep } from "../baustellenQr.js"; import { BaustellenAusgabeSheet } from "./BaustellenQr.jsx";   // Meldung 11 : Ausgabe-QR je Baustelle
import { getFile, prepFile, saveFile } from "../../../lib/files.js";
import { QrCode } from "../../../components/QrCode.jsx";
import DateiVorschau from "../../../components/DateiVorschau.jsx";
import ZahlFeld from "../../../components/ZahlFeld.jsx"; /* AUD-D09-301 (04.11.2026) */ import { matDeepLink } from "../../../lib/qr.js";
// n°310 : le motif du verrou vient de SON autorité, pas d'un littéral
// recopié. `MA_ANSICHT_SPERRWORT` existe « pour que le motif ne
// vieillisse pas en six endroits différents » (roles.js l. 400-402) —
// il était exporté, traduit, et ce fichier ne le lisait pas.
import { MA_ANSICHT_SPERRWORT } from "../../../lib/roles.js";
import { useMaterial } from "../hooks.js";
import { meinMaterial, meinVerlauf, artikelStand, matArtikelCode, matEinheitCode, matKategorieLabel, offeneRueckgabeMenge, geplanteAusgabe, einheitFehler, uebergabeNochUnterwegs, uebergabeUnterwegsMenge, transferQuelle, matQrKennung, matDeepZiel, MAT_QR_ERSETZT } from "../logic.js"; import { nichtGesendetIds, nichtGesendetHinweisIds, NICHT_GESENDET_WORT, maRueckgabeAnzeige, ohneUngesendete, mitGeparkten, ausstehendeRueckgaben } from "../rueckgabeTuer.js"; import { ausstandEintrag } from "../../../lib/storage.js";   // K1-MATERIAL-FIX 31.10 : une Rückgabe seulement garée sur l'appareil le DIT
import MaterialScan from "./MaterialScan.jsx";
import { MqIc } from "../../maDesign3/MqIc.jsx";
import "./maquette-material.css";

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
    getFile(fileId).then((f) => { if (aktiv) setDatei(f && f.data ? f : null); })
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
    if (fileId) getFile(fileId).then((f) => { if (aktiv) setDatei(f || null); });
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
export default function MaterialMaBereich({ maName, maId, weeks = [], toast, openId: openIdRoh, openEinheit=null, onOpenConsumed, updateWeek, nurLesen = false, onTeam = null }) {
  const mat = useMaterial();
  const inventar = useMemo(() => mat.inventar || [], [mat.inventar]);
  const bewegungen = useMemo(() => mat.bewegungen || [], [mat.bewegungen]);
  const geparkt = useMemo(() => ausstandEintrag("state:material"), [mat.rueckgaben]); // eslint-disable-line react-hooks/exhaustive-deps -- K1-MATERIAL-FIX : la file (et le Papierkorb) se relit avec le magasin
  const wartendeRueckgabeIds = () => { try { return ausstehendeRueckgaben().map((r) => r.id); } catch { return []; } }; const rueckgaben = useMemo(() => mitGeparkten(mat.rueckgaben || [], geparkt), [mat.rueckgaben, geparkt]); const ungesendet = useMemo(() => new Set([...nichtGesendetIds(geparkt), ...wartendeRueckgabeIds()]), [geparkt, mat.rueckgaben]); const hinweis = useMemo(() => new Set([...nichtGesendetHinweisIds(geparkt), ...wartendeRueckgabeIds()]), [geparkt, mat.rueckgaben]); /* AUD-D20-301 (04.11.2026) : une Rückgabe qui attend le réseau (file M2) n'est PAS « in Prüfung » — elle se dit « Nicht gesendet » */ // eslint-disable-line react-hooks/exhaustive-deps -- K1-BAU-MAT3 (L3) : neu eingereicht → der Hinweis geht   // K1-MATERIAL-FIX-2 : la saisie mise au Papierkorb se VOIT, « nicht gesendet »
  const mein = useMemo(() => meinMaterial(inventar, bewegungen, maName), [inventar, bewegungen, maName]);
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
  const verlauf = useMemo(() => meinVerlauf(bewegungen, rueckgaben, { maId, maName }),
    [bewegungen, rueckgaben, maId, maName]);

  const [scan, setScan] = useState(false);
  const [mqSheet, setMqSheet] = useState(null); // MA-DESIGN-3 : feuille de la maquette ouverte (bs | pr | foto)
  const [vorschau, setVorschau] = useState(null); // { name, type, data } → DateiVorschau
  const [aktiv, setAktiv] = useState(null); // artikel
  const [aktivEinheit, setAktivEinheit] = useState(null);
  const [uebergabeDetails, setUebergabeDetails] = useState({});
  // Bloc 22 : une Übergabe déjà répondue (abgelehnt), storniert ou
  // fehlgeschlagen ne se représente plus au Mitarbeiter.
  // n°311 : ni une remise dont la marchandise est DÉJÀ RENTRÉE au Lager —
  // lui demander de confirmer une réception qui n'a plus d'objet, c'est
  // l'inviter à refuser, et un refus rembourse la quantité une seconde fois.
  // BUGS-947 · S171-5 — meme garde que pour les Pruefungen ci-dessus : sans id
  // ni nom, aucune remise n'est « la mienne ».
  const uebergaben = useMemo(()=>bewegungen.filter((b)=>uebergabeNochUnterwegs(b, bewegungen)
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

  // LAUF 4 · MA-DESIGN-3 — l'écran Material de la maquette (coord/uebergabe ·
  // maquettes/ma-mitarbeiter-app.html, material() et ses feuilles mtBs, mtPr,
  // mtFoto, mtUeb), transposé tel quel. Les données et les gestes sont ceux
  // d'avant : useMaterial, uebergabeBestaetigen, MaMaterialSheet, MaterialScan.
  const nachBaustelle = [...new Set(mein.map((m) => m.baustelle))];
  const entschieden = verlauf.filter((v) => v.typ === "pruefung" && (v.status === "akzeptiert" || v.status === "abgelehnt"));
  const einheitVon = (id) => ((inventar.find((x) => x.id === id) || {}).einheit) || "Stück";
  const zuMir = () => { setMqSheet(null); const el = typeof document !== "undefined" && document.getElementById("mt-bei"); if (el && el.scrollIntoView) el.scrollIntoView({ block: "start", behavior: "smooth" }); };
  const mqH = (ic, t, s, zu) => <div className="sh-h"><span className="tic" style={{ "--c": "var(--gold-d)", "--c-s": "var(--gold-p)" }}><MqIc n={ic} /></span><span><b>{t}</b><small>{s}</small></span><button className="x" aria-label={tt("Schließen")} onClick={zu}><MqIc n="x" /></button></div>;
  const mqBlatt = (body, zu) => <><div className="scrim on" onClick={zu} /><div className="sheet on" role="dialog" aria-modal="true">{body}</div></>;
  const verlaufArt = (b) => b.typ === "ausgabe" ? (b.storniert || b.fehlgeschlagen ? "r" : "b")
    : b.typ === "pruefung" ? (b.status === "akzeptiert" ? "g" : b.status === "abgelehnt" ? "r" : "o")
    : (b.quelle === "storno" || b.quelle === "fehlschlag" ? "r" : "g");
  return (
    <div className="ln-mgmt mat-verf ma-mat-shell mq-mat"><div className="page">
      <section className="hero mth">
        <div className="k">{tt("Mein Material")}</div>
        <h2>{tt("Alles im Blick.")}<br />{tt("Alles sauber zurück.")}</h2>
        <p className="hp">{tt("Scanne den QR-Code beim Mitnehmen und beim Zurückbringen. So weißt du jederzeit, was noch bei dir ist.")}</p>
        <button className="ma-mat-scan no-print" disabled={nurLesen} data-anker="ma-material-scan"
          title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
          onClick={() => { if (nurLesen) return; setScan(true); }}>
          <MqIc n="cam" /><span><b>{tt("QR-Code scannen")}</b><small>{nurLesen ? tt(MA_ANSICHT_SPERRWORT) : tt("Mitnehmen oder zurückbringen")}</small></span>
        </button>
        <div className="hst c4">
          <button onClick={zuMir}><b>{mein.length}</b><small>{tt(mein.length === 1 ? "offene Position" : "offene Positionen")}</small><MqIc n="chev" /></button>
          <button onClick={zuMir}><b>{gesamt}</b><small>{tt(gesamt === 1 ? "Teil bei dir" : "Teile bei dir")}</small><MqIc n="chev" /></button>
          <button onClick={() => setMqSheet({ k: "bs" })}><b>{baustellenAnzahl}</b><small>{tt(baustellenAnzahl === 1 ? "Baustelle" : "Baustellen")}</small><MqIc n="chev" /></button>
          <button onClick={() => setMqSheet({ k: "pr" })}><b>{pruefung.length}</b><small>{tt("in Prüfung")}</small><MqIc n="chev" /></button>
        </div>
      </section>

      {uebergaben.length>0&&<section data-anker="mitarbeiter-material-uebergabe" className="card mtu" id="mt-ueb"><div className="sec-h"><h3>{tt("Übergabe am Einsatzort bestätigen")} ({uebergaben.length})</h3></div>
        <p className="lead">{tt("Das Lager hat dir Material hingelegt. Prüfe es und bestätige die Übernahme.")}</p>
          {uebergaben.map((b)=>{const a=inventar.find((x)=>x.id===b.artikelId);
            const draussen=uebergabeUnterwegsMenge(b, bewegungen);const ein=(a&&a.einheit)||"Stück";const d0=uebergabeDetails[b.id]||{};
            const setD=(p)=>setUebergabeDetails((x)=>({...x,[b.id]:{...(x[b.id]||{}),...p}}));
            return <div className="mtu-c" key={b.id} data-id={b.id}>
            <div className="mtu-h"><span className="ri"><MqIc n="material" /></span><span className="tx"><b>{a?.name||b.artikelId} · {draussen} {ein}</b><small>{b.baustelle} · {tt("Vom Lager übermittelt")}{b.wer?`: ${b.wer}`:""}</small></span></div>
            <div className="mtu-g"><button onClick={()=>b.fotoId?setMqSheet({k:"foto",id:b.id}):null}><small>{tt("Zustand bei Ausgabe")}</small><b>{zustandWort(b.zustand)}</b>{b.fotoId&&<span><MqIc n="image" />{tt("Foto ansehen")}</span>}</button>
              <button onClick={()=>onTeam&&onTeam()} disabled={!onTeam}><small>{tt("Nachricht vom Lager")}</small><b>{b.notiz || tt("Keine Nachricht")}</b>{onTeam&&<span><MqIc n="team" />{tt("Antworten in Team")}</span>}</button></div>
            {b.fotoId&&<button className={"mtu-f"+(d0.fotoGeprueft?" ok":"")} onClick={()=>setMqSheet({k:"foto",id:b.id})}><MqIc n={d0.fotoGeprueft?"check":"image"} /><span>{tt(d0.fotoGeprueft?"Foto des Ablageorts angesehen":"Foto des Ablageorts ansehen (zuerst öffnen)")}</span></button>}
            {/* La consigne (n°310 ⑨) : sans photo, elle est dite ici ; avec photo, le bouton « zuerst öffnen » la porte. */}
            {!b.fotoId&&<div className="hint">{tt("Prüfe Foto, Material und Nachricht. Bestätige den Empfang erst danach.")}</div>}
            <div className="mtu-a no-print">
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
              <button className="ma-mat-return" disabled={nurLesen||(!!b.fotoId&&!uebergabeDetails[b.id]?.fotoGeprueft)} data-anker="material-ma-uebergabe-bestaetigen" data-id={b.id} data-wert="voll"
                title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined} onClick={async()=>{
                if(nurLesen)return;
                const d=uebergabeDetails[b.id]||{};
                if(!await frage({titel:tt("Material geprüft und ALLES erhalten?"),gefahr:false,okLabel:tt("Ja, alles erhalten")}))return;
                try{let fotoId=null;if(d.foto){fotoId="matan-"+Date.now();await saveFile(fotoId,d.foto);}
                  await mat.uebergabeBestaetigen(b.id,maName,{zustand:d.zustand||"einsatzbereit",notiz:d.notiz,maengel:d.maengel,fotoId,fotoName:d.foto?d.foto.name:null,annahme:"voll"});
                  toast&&toast(tt("Empfang bestätigt — alles angenommen ✓"));}catch(err){toast&&toast(err.message,"err");}}}>✓ {tt("Alles annehmen")}</button>
              <button className="btn-ghost sm" data-anker="material-ma-uebergabe-bestaetigen" data-id={b.id} data-wert="teil" disabled={nurLesen} title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined} onClick={()=>setUebergabeDetails(x=>({...x,[b.id]:{...(x[b.id]||{}),teil:true}}))}>◐ {tt("Nur teilweise …")}</button>
              <button className="btn line no" disabled={nurLesen} title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined} onClick={()=>setD({ab:true,teil:false})}>{"✗ "}{tt("Ablehnen")}</button>
            </div>
            {mqSheet&&mqSheet.k==="foto"&&mqSheet.id===b.id&&mqBlatt(<>{mqH("image",tt("Foto des Ablageorts"),`${tt("vom Lager")}${b.wer?" · "+b.wer:""}`,()=>setMqSheet(null))}
              <div className="sh-b"><figure className="mt-ph"><UebergabeFoto fileId={b.fotoId} name={b.fotoName} onOpen={setVorschau}
                onLoaded={()=>setUebergabeDetails((x)=>x[b.id]?.fotoGeprueft?x:{...x,[b.id]:{...(x[b.id]||{}),fotoGeprueft:true}})} />
                <figcaption><b>{b.notiz || tt("Keine Nachricht")}</b><span>{zeit(b.ts)} · {b.baustelle}{b.wer?" · "+b.wer:""}</span></figcaption></figure>
                <div className="nk-sum"><div><small>{tt("Was liegt dort")}</small><b>{a?.name||b.artikelId} · {draussen} {ein}</b></div><div><small>{tt("Zustand bei Ausgabe")}</small><b>{zustandWort(b.zustand)}</b></div></div>
                <p className="nk-h">{tt("Vergleiche das Foto mit dem, was du vor Ort findest. Stimmt etwas nicht, nimm nur teilweise an oder lehne mit Grund ab.")}</p></div>
              <div className="sh-f"><button className="btn line" onClick={()=>setMqSheet(null)}>{tt("Zurück")}</button>
                {/* le même geste que « ✓ Alles annehmen » de la carte : on presse CE bouton-là (sa question, son écriture) */}
                <button className="btn gold no-print" disabled={nurLesen||!d0.fotoGeprueft} title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined}
                  onClick={()=>{setMqSheet(null);const el=document.querySelector(`[data-anker="material-ma-uebergabe-bestaetigen"][data-id="${b.id}"][data-wert="voll"]`);if(el)el.click();}}>{"✓ "}{tt("Alles annehmen")}</button></div></>,()=>setMqSheet(null))}
            {(d0.teil||d0.ab)&&mqBlatt(<>{mqH("material",tt(d0.teil?"Nur teilweise annehmen":"Übergabe ablehnen"),`${a?.name||b.artikelId} · ${draussen} ${ein} · ${b.baustelle}`,()=>setD({teil:false,ab:false}))}
              <div className="sh-b">
            {/* Bloc 21 : les TROIS issues du destinataire — tout, partie, rien. n°312 : on ne reçoit que ce qui
                est là, il ne repart que ce qui est encore dehors ; `menge−1` reste la borne du registre. */}
            {uebergabeDetails[b.id]?.teil&&<div className="ma-mat-handover-info">
              <label className="fld">{tt("Wie viele hast du erhalten?")}<input className="inp cell r w-menge" type="number" min="1" max={Math.min(draussen,Number(b.menge)-1)}
                value={uebergabeDetails[b.id]?.mengeErhalten||""} onChange={(e)=>setUebergabeDetails(x=>({...x,[b.id]:{...(x[b.id]||{}),mengeErhalten:e.target.value}}))}/></label>
              <div className="nk-h">{tt("Abgelehnt (geht zurück)")}: <b>{Math.max(0,draussen-(Number(uebergabeDetails[b.id]?.mengeErhalten)||0))}</b> {ein}</div>
            </div>}
            <label className={"file no-print"+(d0.foto?" ok":"")} style={{cursor:"pointer"}}><MqIc n={d0.foto?"check":"cam"} /><span className="tx"><b>{d0.foto?(d0.foto.name||tt("Foto/Dokument angehängt ✓")):tt("Foto oder Dokument")}</b><small style={{display:"block",color:"var(--muted)"}}>{d0.foto?tt("bereit"):tt("zeigt, was wirklich da ist")}</small></span>
              <input type="file" accept="image/*,application/pdf" hidden onChange={async(e)=>{const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;
              try{const pf=await prepFile(f,1600);setUebergabeDetails(x=>({...x,[b.id]:{...(x[b.id]||{}),foto:pf}}));toast&&toast(tt("Foto/Dokument angehängt ✓"));}catch(err){toast&&toast(err.message,"err");}}}/></label>
            {/* n°291 : le motif est Pflicht pour les DEUX issues (repository l. 338) ; le champ le dit. */}
            <label className="lbl">{tt("Zustand / Besonderheiten")} (Pflicht)
              <input className="inp" value={uebergabeDetails[b.id]?.notiz||""} placeholder={tt(d0.teil?"z. B. 2 Baken fehlen auf dem LKW":"z. B. Material nicht am Ablageort")} onChange={(e)=>setUebergabeDetails(x=>({...x,[b.id]:{...(x[b.id]||{}),notiz:e.target.value}}))}/></label>
            <div className="fld">{tt("Zustand")}<div className="seg mtz">{MQ_ZUST.map(([v,l])=><button key={v} type="button" aria-pressed={(d0.zustand||"einsatzbereit")===v} onClick={()=>setD({zustand:v})}>{tt(l)}</button>)}</div></div>
            {/* Bloc 21 : défauts (Pflicht si defekt/beschädigt). */}
            {["defekt","beschaedigt"].includes(uebergabeDetails[b.id]?.zustand)&&
              <label className="lbl">{tt("Mängel beschreiben (Pflicht)")}
                <textarea className="inp ta" rows={3} value={uebergabeDetails[b.id]?.maengel||""} placeholder={tt("Mängel beschreiben (Pflicht)")} onChange={(e)=>setUebergabeDetails(x=>({...x,[b.id]:{...(x[b.id]||{}),maengel:e.target.value}}))}/></label>}
              </div>
              <div className="sh-f no-print"><button className="btn line" onClick={()=>setD({teil:false,ab:false})}>{tt("Abbrechen")}</button>
              {d0.teil
                ?<button className="btn-ghost sm" data-anker="material-ma-uebergabe-bestaetigen" data-id={b.id} data-wert="teilweise" disabled={nurLesen} title={nurLesen?tt(MA_ANSICHT_SPERRWORT):undefined} onClick={async()=>{
                  if(nurLesen)return;
                  const d=uebergabeDetails[b.id]||{};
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
                  try{let fotoId=null;if(d.foto){fotoId="matan-"+Date.now();await saveFile(fotoId,d.foto);}
                    await mat.uebergabeBestaetigen(b.id,maName,{zustand:d.zustand||"einsatzbereit",notiz:d.notiz,maengel:d.maengel,fotoId,fotoName:d.foto?d.foto.name:null,annahme:"teilweise",mengeErhalten:d.mengeErhalten});
                    // 06.09.2026 · S42, 2e CONFIRMATION — LA TEILANNAHME N'A PAS
                    // DE FEUILLE : ce toast est LA SEULE phrase que l'homme lit
                    // sur le reliquat. « der Rest geht zurück » ne dit pas OÙ, et
                    // pour un TRANSFERT c'est faux — le reliquat ne rentre pas au
                    // comptoir, il reste EN LITIGE sur la Baustelle source
                    // (`uebergabeBestaetigen`, `zurueckAufQuelle`). Même autorité
                    // et même forme que le toast du Fehlschlag côté Dispo
                    // (MaterialVerfolgung, l.~1345). Sortie DU LAGER : inchangé.
                    const strittigAuf=transferQuelle(b, bewegungen);
                    toast&&toast(strittigAuf
                      ?`${tt("Teilannahme bestätigen")} ✓ · ${tt("Ausgabe in Prüfung")}: ${strittigAuf}`
                      :tt("Teilannahme dokumentiert — der Rest geht zurück ✓"));}catch(err){toast&&toast(err.message,"err");}}}>◐ {tt("Teilannahme bestätigen")}</button>
                :<>
              <button className="btn-ghost sm" disabled={nurLesen}
                title={nurLesen?tt(MA_ANSICHT_SPERRWORT):clean(uebergabeDetails[b.id]?.notiz)?undefined:tt("Grund oben in „Zustand / Besonderheiten“ — Pflicht.")}
                onClick={async()=>{
                if(nurLesen)return;
                const d=uebergabeDetails[b.id]||{};
                // n°291 : le motif est Pflicht (repository l. 338) — on le dit
                // AVANT la fenêtre, pas après. Sans ce garde, l'homme traversait
                // « Material wirklich KOMPLETT ablehnen? », confirmait, et
                // n'apprenait qu'ensuite — par un toast de 2,6 s — que rien
                // n'était parti. Sur un chantier, il croit avoir refusé.
                if(!clean(d.notiz)){toast&&toast(tt("Grund oben in „Zustand / Besonderheiten“ — Pflicht."),"err");return;}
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
                try{let fotoId=null;if(d.foto){fotoId="matan-"+Date.now();await saveFile(fotoId,d.foto);}
                  await mat.uebergabeBestaetigen(b.id,maName,{zustand:d.zustand||"einsatzbereit",notiz:d.notiz,maengel:d.maengel,fotoId,fotoName:d.foto?d.foto.name:null,annahme:"abgelehnt"});
                  // 06.09.2026 · S42, 2e CONFIRMATION — LA FEUILLE DIT OÙ, LE
                  // TOAST NE LE DISAIT PAS. La feuille du refus nomme A depuis
                  // le 05.09 (l.292) ; la phrase qui CONFIRME le geste, elle,
                  // annonçait encore « Material geht zurück » — sans destination,
                  // et c'est celle qui reste à l'écran une fois la boîte fermée.
                  const strittigAuf=transferQuelle(b, bewegungen);
                  toast&&toast(strittigAuf
                    ?`${tt("Ablehnen")} ✓ · ${tt("Ausgabe in Prüfung")}: ${strittigAuf}`
                    :tt("Ablehnung dokumentiert — Material geht zurück"));}catch(err){toast&&toast(err.message,"err");}}}>✗ {tt("Ablehnen")}</button>
                </>}</div></>,()=>setD({teil:false,ab:false}))}
          </div>;})}</section>}
      <section className="card ma-mat-open" id="mt-bei"><div className="sec-h"><h3>{tt("Noch bei mir")} ({mein.length})</h3></div>
        <p className="lead">{tt("Diese Positionen wurden dir zugeordnet. Wähle eine Karte, wenn du Material ins Lager zurückbringst.")}</p>
        {/* Tant que le stock n'est pas lu, la FORME des cartes (squelette), jamais « tout est rendu ». */}
        {mat.laedt && !mein.length
          ? <div className="mtl" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div key={i} className="skel-karte">
                  <div className="skel skel-z lang" />
                  <div className="skel skel-z mittel" />
                  <div className="skel skel-z kurz" />
                </div>))}
            </div>
          : !mein.length
          ? <div className="none" style={{ padding: "4px 16px 16px" }}><b>{tt("Alles zurückgegeben")}</b><br />{tt("Du hast aktuell kein Lager-Material bei dir.")}</div>
          : <div className="mtl">
              {mein.map((m) => {
                const a = inventar.find((x) => x.id === m.artikelId);
                const anz = maRueckgabeAnzeige({ rueckgaben, ungesendet, hinweis, artikelId: m.artikelId, baustelle: m.baustelle, maId, maName, menge: m.menge, offeneMenge: (l) => offeneRueckgabeMenge(l, { artikelId: m.artikelId, baustelle: m.baustelle, maId, maName }) }); const pending = anz.pending;   // K1-MATERIAL-FIX-2 : garée ≠ « wird geprüft »
                return (
                  <article key={m.artikelId + "|" + m.baustelle} className="mtc" onClick={() => a && setAktiv(a)}>
                    <span className="mtc-q">{a ? <QrCode value={matDeepLink(a.id, undefined, null, matQrKennung(a))} size={56} /> : null}<small>{a ? matArtikelCode(a) : m.artikelId}</small></span>
                    <span className="tx"><b>{m.name}</b><small>{matKategorieLabel(m.kategorie)} · {m.menge} {einheitVon(m.artikelId)}</small>
                      <span className="mtc-m ma-mat-meta"><i><MqIc n="site" />{m.baustelle}</i><i><MqIc n="stunden" />{tt("seit")} {zeit(m.seit)}</i>
                        {kartenPuces(m).map((c) => <span key={c.art} className={"ma-mat-puce " + c.art} data-anker={"material-ma-puce-" + c.art}><MqIc n={c.art === "frist" ? "bell" : "car"} />{tt(c.text)}</span>)}</span>
                      {anz.ungesendet > 0 && <span className="mst r" role="status">⚠ {anz.ungesendet} · {tt(NICHT_GESENDET_WORT)} — {tt("Bitte erneut zurückgeben — der Server hat diese Rückgabe nie erhalten.")}</span>}
                      {pending > 0 && <span className="mst o">{tt("Rückgabe wird geprüft")} · {pending} {tt("zur Prüfung eingereicht — Bestand noch unverändert")}</span>}
                      {a && <button className="ma-mat-return no-print mtc-b" data-anker="material-ma-rueckgabe-einreichen" data-id={a.id} disabled={nurLesen || pending >= m.menge}
                        title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined}
                        onClick={(e) => { e.stopPropagation(); if (nurLesen) return; setAktiv(a); }}>↩ {tt(anz.knopf)}</button>}</span>
                  </article>
                );
              })}
            </div>}
      </section>

      {verlauf.length > 0 &&
        <section className="card ma-mat-history-sec" id="mt-verl"><div className="sec-h"><h3>{tt("Mein Verlauf")} ({verlauf.length})</h3></div>
          <div className="rows ma-mat-history">
            {verlauf.map((b) => { const c = verlaufArt(b); const label = tt(b.typ === "rueckgabe"
                ? (b.quelle === "storno" ? "Ausgabe storniert"
                  : b.quelle === "fehlschlag" ? "Ausgabe fehlgeschlagen" : "zurückgebracht")
                : b.typ === "pruefung"
                ? (b.status === "akzeptiert" ? "Rückgabe akzeptiert" : b.status === "abgelehnt" ? "Rückgabe abgelehnt" : ungesendet.has(String(b.id).replace(/^pruefung:/, "")) ? NICHT_GESENDET_WORT : "Rückgabe in Prüfung")
                : "mitgenommen");
              return (
              <div className="row" data-anker="material-ma-mein-verlauf" data-id={b.id} key={b.id}>
                <span className={"ri " + c}><MqIc n={b.typ === "ausgabe" ? "send" : "archive"} /></span>
                <span className="tx"><b>{(inventar.find((x) => x.id === b.artikelId) || {}).name || b.artikelId} · {b.menge} {einheitVon(b.artikelId)}</b>
                  <small>{zeit(b.ts)} · {b.baustelle || "—"}{b.pruefer ? <> · {tt("Prüfer")}: {b.pruefer}</> : null}{b.pruefNotiz ? ` · ${b.pruefNotiz}` : ""}</small>
                  {/* n°157 : une Ausgabe annulée le DIT — et dit pourquoi. */}
                  {b.typ === "ausgabe" && (b.storniert || b.fehlgeschlagen) &&
                    <small className="ma-mat-history-storno">⊘ {tt(b.storniert ? "storniert" : "fehlgeschlagen")}
                      {(b.storniertGrund || b.fehlgeschlagenGrund) ? ` · ${b.storniertGrund || b.fehlgeschlagenGrund}` : ""}</small>}
                  {(b.zustand || b.notiz) && <small className="ma-mat-history-doc">
                    {b.zustand ? `${tt("Zustand")}: ${tt(b.zustand)}` : ""}{b.zustand && b.notiz ? " · " : ""}{b.notiz || ""}
                  </small>}
                  {b.fotoId && <DokumentLink fileId={b.fotoId} name={b.fotoName || tt("Foto öffnen")} onOpen={setVorschau} />}</span>
                <span className={"mst" + (c === "b" ? "" : " " + c)}>{label}</span>
              </div>); })}
          </div>
        </section>}
      <div style={{ height: 6 }} />
      </div>

      {mqSheet && mqSheet.k === "bs" && mqBlatt(<>{mqH("site", tt("Material nach Baustelle"), `${mein.length} ${tt("Positionen")} · ${nachBaustelle.length} ${tt(nachBaustelle.length === 1 ? "Baustelle" : "Baustellen")}`, () => setMqSheet(null))}
        <div className="sh-b">{nachBaustelle.length ? nachBaustelle.map((bs) => <div className="wk-s" key={bs}><h4>{bs}</h4><div className="rows">
          {mein.filter((m) => m.baustelle === bs).map((m) => { const a = inventar.find((x) => x.id === m.artikelId);
            return <button className="row" key={m.artikelId} onClick={() => { setMqSheet(null); if (a) setAktiv(a); }}><span className="ri"><MqIc n="material" /></span><span className="tx"><b>{m.name} · {m.menge} {einheitVon(m.artikelId)}</b><small>{a ? matArtikelCode(a) : m.artikelId} · {tt("seit")} {zeit(m.seit)}</small></span><MqIc n="chev" c="i chev" /></button>; })}
          </div></div>) : <div className="none">{tt("Kein Material draußen.")}</div>}</div>
        <div className="sh-f"><button className="btn line" onClick={() => setMqSheet(null)}>{tt("Schließen")}</button><button className="btn gold" disabled={nurLesen} title={nurLesen ? tt(MA_ANSICHT_SPERRWORT) : undefined} onClick={() => { if (nurLesen) return; setMqSheet(null); setScan(true); }}><MqIc n="cam" />{tt("QR-Code scannen")}</button></div></>, () => setMqSheet(null))}
      {mqSheet && mqSheet.k === "pr" && mqBlatt(<>{mqH("archive", tt("Rückgaben in Prüfung"), tt("Die Materialwirtschaft prüft Foto und Zustand"), () => setMqSheet(null))}
        <div className="sh-b"><div className="wk-s hl"><h4>{tt("In Prüfung")} ({pruefung.length})</h4>{pruefung.length ? <div className="rows">{pruefung.map((r) =>
            <div className="row" key={r.id}><span className="ri b"><MqIc n="archive" /></span><span className="tx"><b>{(inventar.find((x) => x.id === r.artikelId) || {}).name || r.artikelId} · {r.menge} {einheitVon(r.artikelId)}</b><small>{r.baustelle} · {tt("Zustand")}: {tt(r.zustand || "—")} · {tt("Bestand noch unverändert")}</small></span><span className="mst o">{tt("wird geprüft")}</span></div>)}</div>
            : <div className="none sm">{tt("Gerade ist keine Rückgabe in Prüfung.")}</div>}</div>
          <div className="wk-s"><h4>{tt("Zuletzt entschieden")}</h4>{entschieden.length ? <div className="rows">{entschieden.map((v) =>
            <div className="row" key={v.id}><span className={"ri " + (v.status === "akzeptiert" ? "g" : "r")}><MqIc n="archive" /></span><span className="tx"><b>{(inventar.find((x) => x.id === v.artikelId) || {}).name || v.artikelId} · {v.menge} {einheitVon(v.artikelId)}</b><small>{zeit(v.ts)} · {v.baustelle || "—"}{v.pruefNotiz ? ` · ${v.pruefNotiz}` : ""}</small></span><span className={"mst " + (v.status === "akzeptiert" ? "g" : "r")}>{tt(v.status)}</span></div>)}</div>
            : <div className="none sm">{tt("Noch nichts entschieden.")}</div>}</div></div>
        <div className="sh-f"><button className="btn line" onClick={() => setMqSheet(null)}>{tt("Schließen")}</button><button className="btn gold" onClick={zuMir}>{tt("Noch bei mir")}</button></div></>, () => setMqSheet(null))}

      {aktiv && (
        <MaMaterialSheet artikel={aktiv} bewegungen={bewegungen} rueckgaben={ohneUngesendete(rueckgaben, ungesendet)} maName={maName} maId={maId} baustellen={baustellen}
          mein={mein} mat={mat} toast={toast} einheitNr={aktivEinheit} vorgabe={geplanteAusgabe(aktiv,weeks,bewegungen)} nurLesen={nurLesen}
          onPlanMengeAendern={async(v,menge)=>{if(!updateWeek||v?.wi==null)return;const motiv=await materialPlanMonatStopp(weeks,v,(k)=>abschlussRepository.istGeschlossen(k));if(motiv){toast&&toast(motiv,"err");return;}updateWeek(v.wi,w=>{const m=w.blocks?.[v.bi]?.mat?.[v.mi];if(m)m.menge=menge;});}}
          onClose={() => {setAktiv(null);setAktivEinheit(null);}} />
      )}
      {scan && (
        <MaterialScan mq inventar={inventar} toast={toast} onBaustelle={(token) => { setScan(false); bsOeffnen(token); }}
          onErkannt={(id,unit) => { setScan(false); const a = inventar.find((x) => x.id === id); if (a) {setAktivEinheit(unit);setAktiv(a);} }}
          onClose={() => setScan(false)} />
      )}{bsAusgabe && <BaustellenAusgabeSheet baustelle={bsAusgabe} inventar={inventar} bewegungen={bewegungen} mat={mat} maName={maName} maId={maId} gueltigeBaustellen={baustellen.length ? baustellen : undefined} toast={toast} nurLesen={nurLesen} onClose={() => setBsAusgabe(null)} />}
      {vorschau && <DateiVorschau file={vorschau} name={vorschau.name} onClose={() => setVorschau(null)} />}
    </div>
  );
}

// ---------- Feuille MA : mitnehmen / zurückbringen (empfänger = le MA) ----------
const zustandWort = (v) => tt((MQ_ZUST.find((z) => z[0] === (v || "einsatzbereit")) || [0, v])[1]);
const MQ_ZUST = [["einsatzbereit", "Einsatzbereit"], ["gebraucht", "Gebraucht"], ["beschaedigt", "Beschädigt"], ["unvollstaendig", "Unvollständig"], ["defekt", "Defekt"]];

function MaMaterialSheet({ artikel, bewegungen, rueckgaben = [], maName, maId, baustellen = [], mein = [], mat, toast, onClose,
  einheitNr=null, vorgabe=null, onPlanMengeAendern, nurLesen = false }) {
  const [modus, setModus] = useState(null); // 'nehmen' | 'zurueck'
  const [baustelle, setBaustelle] = useState(vorgabe?.baustelle || baustellen[0] || "");
  const [menge, setMenge] = useState(einheitNr?"1":String(vorgabe?.menge||1));
  const [foto, setFoto] = useState(null);
  const [notiz, setNotiz] = useState("");
  const [zustand, setZustand] = useState("einsatzbereit");
  const [busy, setBusy] = useState(false); const fondGeste = useRef(false);   // ABW-FUHRPARK-02, meme famille : les DEUX bouts du geste, l.561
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
  const mqEin = artikel.einheit || "Stück";
  const draussenSumme = meineDavon.reduce((s, m) => s + m.menge, 0);
  const zustandWahl = (label) => <div className="fld">{label} *<div className="seg mtz">{MQ_ZUST.map(([v, l]) => <button key={v} type="button" aria-pressed={zustand === v} onClick={() => setZustand(v)}>{tt(l)}</button>)}</div></div>;
  const rueckUngueltig = !(mengeNum > 0) || mengeNum > rueckMax;

  const buchen = async (typ) => {
    if (nurLesen) return toast && toast(tt(MA_ANSICHT_SPERRWORT), "warn");
    setBusy(true);
    try {
      if (typ === "nehmen") {
        // Même contrôle que côté Lager : la Baustelle doit exister dans la
        // planification du MA (pas de chantier fantôme par faute de frappe).
        await mat.bewegungBuchen({ artikelId: artikel.id, typ: "ausgabe", einheitNr,
          gueltigeBaustellen: baustellen.length ? baustellen : undefined,
          baustelle, menge, wer: maName, empfaenger: maName, empfaengerId: maId, zustand, notiz });
        if(vorgabe&&vorgabe.wi!=null&&vorgabe.bi!=null&&vorgabe.mi!=null&&onPlanMengeAendern&&Number(menge)!==Number(vorgabe.menge))onPlanMengeAendern(vorgabe,einheitNr?1:Number(menge));
        toast && toast("✓ " + tt("Mitgenommen") + " · " + menge);
      } else {
        if (!foto) throw new Error("Foto der Rückgabe ist Pflicht");
        const pf = await prepFile(foto, 1600);
        const fotoId = (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : "matfoto-" + Date.now();
        await saveFile(fotoId, pf);
        const rg = await mat.rueckgabeEinreichen({ artikelId: artikel.id, baustelle, menge, maId, maName,
          fotoId, fotoName: pf.name, notiz, zustand, einheitNr });
        if (rg && rg.nichtGesendet) toast && toast("⚠ " + tt(NICHT_GESENDET_WORT), "warn"); else if (rg && rg.wartetAufNetz) toast && toast("⚠ " + tt(NICHT_GESENDET_WORT) + " — " + tt("die Rückgabe wird gesendet, sobald das Gerät wieder online ist"), "warn"); else toast && toast("✓ " + tt("Rückgabe zur Prüfung eingereicht"));   // K1-MATERIAL-FIX-2 : jamais « eingereicht » pour une saisie restée sur l'appareil
      }
      onClose();
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  return (
    <>
      {/* LAUF 4 · MA-DESIGN-3 — la feuille d'article de la maquette (mtArtSheet) : en-tête, QR et
          stand, puis les deux portes ; les juges et l'écriture sont ceux d'avant. */}
      <div className="scrim on" onMouseDown={(e) => { fondGeste.current = e.target === e.currentTarget; }} onMouseUp={(e) => { fondGeste.current = fondGeste.current && e.target === e.currentTarget; }} onClick={(e) => { if (fondGeste.current && e.target === e.currentTarget) onClose(); }} />
      <div className="sheet on ma-mat-sheet" role="dialog" aria-modal="true">
        <div className="sh-h"><span className="tic" style={{ "--c": "var(--gold-d)", "--c-s": "var(--gold-p)" }}><MqIc n="material" /></span><span><b>{artikel.name}{einheitNr?` · ${tt("Einheit")} ${einheitNr}`:""}</b><small>{matKategorieLabel(artikel.kategorie)} · {matEinheitCode(artikel,einheitNr)}</small></span><button className="x" aria-label={tt("Schließen")} onClick={onClose}><MqIc n="x" /></button></div>
        <div className="sh-b">
          <div className="mt-ah"><span className="mt-qr"><QrCode value={matDeepLink(artikel.id,undefined,einheitNr,matQrKennung(artikel))} size={72} /></span>
            <div className="mt-ak"><div><small>{tt("Im Lager")}</small><b>{stand.imLager} {mqEin}</b></div><div><small>{tt("Du hast draußen")}</small><b>{draussenSumme} {mqEin}</b>{meineDavon.length > 0 && <span>{meineDavon.map((m) => m.baustelle).join(", ")}</span>}</div></div></div>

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
          {modus === "nehmen" && <>
            {vorgabe&&<div className="info" style={{fontSize:13}}><span>{tt("Aus Einsatzplan übernommen")}: <b>{vorgabe.baustelle}</b> · {vorgabe.menge}</span></div>}
              <label className="fld">{tt("Für welche Baustelle?")} *
                <input className="inp2" list="ma-mat-baustellen" value={baustelle} onChange={(e) => setBaustelle(e.target.value)} />
                <datalist id="ma-mat-baustellen">{baustellen.map((b) => <option key={b} value={b} />)}</datalist></label>
              <label className="fld">{tt("Menge")} *
                <ZahlFeld className="inp2" min="0" value={menge} readOnly={!!einheitNr} onChange={(e) => setMenge(e.target.value)} /></label>
            {zustandWahl(tt("Zustand bei Mitnahme"))}
              <label className="fld">{tt("Dokumentation / Notiz")}<input className="inp2" value={notiz} onChange={(e)=>setNotiz(e.target.value)} placeholder={tt("Zustand, Zubehör, Besonderheiten")}/></label>
            {mengeNum > stand.imLager && <div className="sd-warn sm"><MqIc n="warn" /><span>{tt("Diese Menge ist nicht im Lager verfügbar.")}</span></div>}
          </>}
          {modus === "zurueck" && <>
              <label className="fld">{tt("Von welcher Baustelle?")} *
                <JosanWahl className="inp2" value={baustelle} onChange={(e) => setBaustelle(e.target.value)}>
                  {meineDavon.map((m) => <option key={m.baustelle} value={m.baustelle}>{m.baustelle} · {m.menge} {mqEin} {tt("bei dir")}</option>)}
                </JosanWahl></label>
              <label className="fld">{tt("Menge")} *
                <ZahlFeld className="inp2" min="0" value={menge} onChange={(e) => setMenge(e.target.value)} /></label>
            <label className={"file" + (foto ? " ok" : "")} style={{ cursor: "pointer" }}><MqIc n={foto ? "check" : "cam"} /><span className="tx"><b>{foto ? foto.name : tt("Foto des zurückgegebenen Materials") + " *"}</b><small style={{ display: "block", color: "var(--muted)" }}>{foto ? tt("tippen zum Ändern") : tt("Kamera öffnet sich")}</small></span>
              <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => setFoto(e.target.files && e.target.files[0])} /></label>
            {zustandWahl(tt("Zustand bei Rückgabe"))}
              <label className="fld">{tt("Notiz (optional)")}
                <input className="inp2" value={notiz} onChange={(e) => setNotiz(e.target.value)} placeholder={tt("Zustand / Besonderheiten")} /></label>
            <div className="info" style={{ fontSize: 12.5 }}>{tt("Der Lagerbestand wird erst nach der Freigabe durch den Material-Manager aktualisiert.")}</div>
              {/* 09.08 : le bouton grisé doit dire CE QUI manque.
                 La quantité avait déjà ses deux messages ; la photo — la
                 condition qui bloque le plus souvent — n'en avait aucun. Le
                 salarié voyait un bouton gris et une astérisque, sans savoir
                 lequel des quatre champs le retenait. C'est la règle posée le
                 même jour pour les refus : nommer le motif, toujours. */}
              {!foto && !rueckUngueltig &&
                <div className="sd-warn sm"><MqIc n="warn" /><span>{tt("Noch ein Foto des Materials — ohne Foto kann die Rückgabe nicht geprüft werden.")}</span></div>}
              {rueckMax <= 0 && schonPruefung > 0
                ? <div className="sd-warn sm"><MqIc n="warn" /><span>{tt("Diese Rückgabe wird bereits vollständig geprüft.")}</span></div>
                : mengeNum > rueckMax && <div className="sd-warn sm"><MqIc n="warn" /><span>{tt("Du kannst nicht mehr zurückgeben, als dir zugeordnet ist.")}</span></div>}
          </>}
        </div>
        {!modus && !nurLesen && <div className="sh-f stk">
              <button className="btn line" data-anker="material-ma-mitnehmen" data-id={artikel.id} data-wert="oeffnen" disabled={!kannNehmen} title={kannNehmen ? undefined : tt("Du hast diesen Artikel schon draußen")} onClick={() => { setModus("nehmen"); setBaustelle(vorgabe?.baustelle||baustellen[0] || ""); setMenge(einheitNr?"1":String(vorgabe?.menge||1)); }}>{tt("Mitnehmen (auf die Baustelle)")}</button>
              {/* S38 (11.09.2026) — un bouton gris sur « Zurückbringen » laissait
                  croire à un droit manquant. Il ne manque rien : l'homme n'a
                  simplement rien de cet article sur une Baustelle. */}
              <button className="btn gold" disabled={!kannZurueck}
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
        </div>}
        {modus === "nehmen" && <div className="sh-f"><button className="btn line" disabled={busy} onClick={() => setModus(null)}>{tt("Abbrechen")}</button>
                <button className="btn gold" data-anker="material-ma-mitnehmen" data-id={artikel.id} data-wert="buchen" disabled={busy || !clean(baustelle) || nehmenUngueltig}
                  title={!clean(baustelle) ? tt("Zuerst die Baustelle angeben")
                    : (!(mengeNum > 0) ? tt("Zuerst eine Menge größer als 0 angeben")
                      : (mengeNum > stand.imLager ? tt("Diese Menge ist nicht im Lager verfügbar.") : ""))}
                  onClick={() => buchen("nehmen")}>✓ {tt("Mitnehmen")}</button>
        </div>}
        {modus === "zurueck" && <div className="sh-f"><button className="btn line" disabled={busy} onClick={() => setModus(null)}>{tt("Abbrechen")}</button>
                <button data-anker="mitarbeiter-material-zurueck" className="btn gold" disabled={busy || rueckUngueltig || !foto}
                  title={!(mengeNum > 0) ? tt("Zuerst eine Menge größer als 0 angeben")
                    : (mengeNum > rueckMax
                      ? (rueckMax <= 0 && schonPruefung > 0 ? tt("Diese Rückgabe wird bereits vollständig geprüft.") : tt("Du kannst nicht mehr zurückgeben, als dir zugeordnet ist."))
                      : (!foto ? tt("Noch ein Foto des Materials — ohne Foto kann die Rückgabe nicht geprüft werden.") : ""))}
                  onClick={() => buchen("zurueck")}>✓ {tt("Zur Prüfung senden")}</button>
        </div>}
      </div>
    </>
  );
}
