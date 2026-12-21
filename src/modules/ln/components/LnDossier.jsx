// ============================================================
//  LN-DOSSIER — L'ÉCRAN DE L'UPDATE 11 (E3, Wortlaut 219, clause 237).
//  Une FILE à gauche, un DOSSIER à droite. Section 5, écran n°13 du concept.
//
//  CE QU'IL MONTRE, ET POURQUOI DANS CET ORDRE. Le concept l'énumère : «
//  période, chantier, Kunde, modèle, destinataire, état, date limite, pièces
//  et versions, checklist d'erreurs, décision, rapprochement facture ». Ce
//  sont les onze cases du dossier, et elles sont ici dans cet ordre, parce
//  que c'est celui dans lequel un LN-Manager décide : d'abord de QUOI on
//  parle, ensuite ce qui manque, en dernier la décision.
//
//  CLAUSE 237 — UN DOSSIER PAR BAUSTELLE, POUR TOUT SON LEISTUNGSZEITRAUM.
//  L'écran ne montre plus « une ligne par jour » comme la vue Klassisch : il
//  montre LE CHANTIER, et ses journées sont les pièces du dossier. Les clés
//  journalières `week.tag|bi|d` restent lisibles — et cliquables — mais elles
//  ne sont plus l'unité de travail.
//
//  CE QUI N'EST PAS DANS CE FICHIER. Le calcul du dossier, la table étapes ↔
//  statuts, la checklist et le rapprochement vivent en logique PURE dans
//  `../dossier.js` : le banc les joue sans rendre un pixel
//  ([[banc-nest-pas-navigateur]]). Les droits, le mois clos, la trace, la
//  cloche et les chemins de retour vivent dans `../dossierRepository.js`.
//  Ce fichier DISPOSE et APPELLE.
//
//  TROIS RÈGLES QU'IL TIENT À L'ŒIL.
//   ① Un statut se lit dans sa PASTILLE (`.lnd-chip`), jamais dans la couleur
//      d'un bouton (charte 4B.6, [[faux-vert-picto-du-bouton]]).
//   ② Tout contrôle qui refuse DIT POURQUOI, par son `title` (S38) — et un
//      refus n'est jamais un bouton absent : le geste reste visible, grisé,
//      avec sa raison.
//   ③ Ce qui n'a pas été mesuré s'écrit « nicht gemessen », jamais « keine » :
//      `null` n'est pas `[]` (n°450).
//
//  LECTURE DE PDF CONFORTABLE (concept, update 11). `pdfAnsehen` de la
//  voisine (`lib/dokument/geraet.js`) peint les pages ; l'écran ajoute le
//  défilement, trois paliers de zoom, la comparaison plan / réel côte à côte,
//  et il garde le bouton de décision ACCESSIBLE pendant la lecture — au
//  téléphone il est collé en bas, jamais perdu sous huit pages.
//
//  RENDU (clause 228, section 4C) : classes préfixées `.lnd-`, déclarées dans
//  le bloc ANKER-E3-LNDOSSIER de `src/styles.js`. Aucune couleur en dur,
//  aucun `!important` neuf, en-tête collant, une colonne sous 430 px, cibles
//  de 44 px, focus visible, deux thèmes. Chaque texte passe par `tt()`.
//
//  CLAUSE 249 : la seule saisie libre de cet écran (le motif d'une décision)
//  est un `GeduldigesFeld` — elle ne refuse pas lettre par lettre.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useMemo, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import DatumFeld from "../../../components/DatumFeld.jsx"; import { lnInKorrekturGlockeAn, einreicherVon } from "../inKorrekturGlocke.js";   // L3 v2 (C10) : ln:in_korrektur_glocke_1130 (AUS)
import { tt } from "../../../i18n.js"; import { auditQuellen, leerText, dossierAudit3An, NICHT_GELESEN } from "../../../lib/dossierAudit3_1219.js"; import { useLeseFehler } from "../../../lib/leseFehlerHook.js";   // fix:dossier_audit_3_1219
import { clean, euroOderStrich } from "../../../lib/format.js";
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx";
import { pdfAnsehen } from "../../../lib/dokument/geraet.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { LN_DOSSIER_KEY } from "../dossierRepository.js";   // T28 (12.11) : la panne n'est pas « rien »
import { datumDeutsch } from "../../../lib/lnw.js"; import { phaseAufAlleTage, phaseZielTage, monatSperreFuerDossier, entscheidungSperre } from "../dossierPhase.js"; import { useGeschlosseneMonate } from "../lnMonatSperre.js"; import { lnMonatAusKey } from "../logic.js";   // REV-LN 1111 · D1 ; 12.11 ln-dossier-props ; M1.ba-03b (train 37 : union des deux)
import {
  lnWarteschlange, warteschlangeBilanz, dossierMeta,
  SCHRITT_STATUS, schritteOhneTor, LN_DOSSIER_STATUS, statusBekannt,
} from "../dossier.js";

/** Les paliers de lecture. Trois, pas une glissière : sur un téléphone une
 *  glissière se pousse sans le vouloir, et l'on perd la page qu'on lisait. */
const ZOOM_STUFEN = [
  { id: "seite", label: "Ganze Seite", breite: 900 },
  { id: "lesen", label: "Lesbar", breite: 1400 },
  { id: "detail", label: "Detail", breite: 2000 },
];

/** Un inconnu s'écrit, il ne se tait pas. */
const oderUnbekannt = (v) => (clean(v) ? clean(v) : null);

// `entscheidungSperre` vit dans ../dossierPhase.js depuis le 12.11 (ln-dossier-props) : le banc la joue profil par profil.

export default function LnDossier({
  weeks = null,
  lnState = null,
  rechnungen = null,
  kunden = null,
  stammdaten = null,
  fristTage = null,
  darfSchreiben = false,
  monatGeschlossen = false,
  // 12.11.2026 · ln-dossier-props (M3 INVENTAIRE §D) : `monatPruefen(key)` async → phrase de la porte ou "".
  // L'hôte passe `lnDossierRepository.monatSperre` (AUS par défaut : rend "", écran = c502).
  monatPruefen = null,
  gelesen = null,
  // 30.09.2026, CÂBLAGE (I2) — LA PIÈCE N'ÉTAIT PAS ATTEIGNABLE. `dateienVonRec`
  // (dossier.js l.355) rend `{fileId, fname, ts}` et RIEN d'autre : ni `data`,
  // ni `laden`. `pdfAnsehen`, lui, veut les octets (`datei.data`). Sans ce
  // crochet, chaque clic sur une pièce tombait sur « Keine PDF-Datei erzeugt »
  // et la recette R5 ne pouvait pas passer. L'écran ne connaît pas le magasin
  // de fichiers, et c'est juste : c'est l'hôte qui le lui donne. Sans la prop,
  // le comportement d'avant est gardé tel quel.
  dateiLaden = null,
  onDateiOeffnen = null,
  onPhaseSetzen = null,
  onPhaseZuruecknehmen = null,
  onKlassischOeffnen = null,
  toast = null,
}) {
  const [gewaehlt, setGewaehlt] = useState(null);
  const [filter, setFilter] = useState("");
  const [zoom, setZoom] = useState("lesen");
  const [seiten, setSeiten] = useState(null);      // null = pas encore lu
  const [pdfFehler, setPdfFehler] = useState("");
  const [grund, setGrund] = useState("");
  const [phaseWahl, setPhaseWahl] = useState("entwurf"); const [frist, setFrist] = useState("");   // L3 v2 : la Korrekturfrist (AN seulement)
  const [vergleich, setVergleich] = useState(false); const lnGefallen = useLeseFehler(auditQuellen([LN_DOSSIER_KEY]));   // fix:dossier_audit_3_1219 : Nachweise nicht gelesen ≠ « keine »

  // `null` n'est pas `[]` : tant que l'hôte n'a rien passé, la lecture n'a
  // PAS eu lieu — l'écran le dit et ne montre pas une file vide.
  const nichtGemessen = weeks == null || lnState == null;

  const liste = useMemo(() => {
    if (nichtGemessen) return null;
    return lnWarteschlange(weeks, lnState, {
      rechnungen, kunden, stammdaten,
      ...(fristTage != null && fristTage !== "" && Number.isFinite(Number(fristTage)) ? { fristTage: Number(fristTage) } : {}),   // MOD-LN 1111 · 20 : `Number(null)` vaut 0 — un délai inconnu devenait une échéance au dernier jour du chantier
    });
  }, [nichtGemessen, weeks, lnState, rechnungen, kunden, stammdaten, fristTage]);

  const bilanz = useMemo(() => (liste ? warteschlangeBilanz(liste) : null), [liste]);

  const gefiltert = useMemo(() => {
    if (!liste) return null;
    if (!filter) return liste;
    return liste.filter((d) => d.status === filter);
  }, [liste, filter]);

  const dossier = useMemo(() => {
    if (!liste) return null;
    return liste.find((d) => d.id === gewaehlt) || null;
  }, [liste, gewaehlt]);

  const gelesenSet = gelesen && typeof gelesen.has === "function" ? gelesen : null;
  const ungelesen = useMemo(() => {
    if (!dossier) return 0;
    if (!gelesenSet) return dossier.dateien.length; // rien de lu n'est prouvé
    return dossier.dateien.filter((f) => f && f.fileId && !gelesenSet.has(f.fileId)).length;
  }, [dossier, gelesenSet]);

  const [monatSperre, setMonatSperre] = useState({ dossier: null, satz: "" });
  useEffect(() => {
    if (typeof monatPruefen !== "function" || !dossier) return undefined;
    let lebt = true;
    monatSperreFuerDossier(dossier, monatPruefen).then((satz) => { if (lebt) setMonatSperre({ dossier, satz }); });
    return () => { lebt = false; };
  }, [monatPruefen, dossier]);

  const zielMonate = dossier && Array.isArray(dossier.tage) && dossier.tage.length ? phaseZielTage(dossier, dossier.tage.find((t) => t.pflichtig) || dossier.tage[0]).map((t) => lnMonatAusKey(t && t.key)).filter(Boolean) : []; const zuStand = useGeschlosseneMonate(zielMonate); const zuMonat = zielMonate.find((m) => zuStand[m]) || null; const sperre = entscheidungSperre({ dossier, darfSchreiben, ungelesen, monatSatz: monatSperre.dossier === dossier ? monatSperre.satz : "",   // M1.ba-03b : les mois des jours que la phase touchera (la porte, dossierRepository monatGeschlossen, les juge un par un)
    monatZu: !!monatGeschlossen || !!zuMonat });

  const ohneTor = useMemo(() => schritteOhneTor(), []);

  // ------------------------------------------------------------
  //  LA LECTURE DU PDF. Elle ne part JAMAIS toute seule : peindre huit pages
  //  au chargement de l'écran coûte plus que ce que la plupart des visites
  //  demandent. Un clic, et la pièce s'ouvre.
  // ------------------------------------------------------------
  async function oeffne(datei) {
    setPdfFehler(""); setSeiten(null);
    if (typeof onDateiOeffnen === "function") onDateiOeffnen(datei);
    try {
      const breite = (ZOOM_STUFEN.find((z) => z.id === zoom) || ZOOM_STUFEN[1]).breite;
      const roh = typeof datei.laden === "function" ? await datei.laden()
        : typeof dateiLaden === "function" ? await dateiLaden(datei)
          : datei;
      // Un fichier introuvable (libéré par le Speicher, effacé) est un ÉTAT,
      // pas un PDF vide : sans ce refus, `pdfAnsehen` lisait `undefined.data`
      // et l'écran disait « aucune page », ce qui accuserait le déposant.
      if (!roh) throw new Error("Datei nicht gefunden (evtl. freigegeben)");
      const res = await pdfAnsehen(roh, { breite });
      setSeiten(res.seiten);
    } catch (e) {
      // Un échec de lecture est un ÉTAT, pas un vide : sans cette phrase,
      // l'absence de pages se lirait comme « ce Nachweis n'a rien dedans ».
      setPdfFehler(klartextBreit(String((e && e.message) || e)));
      setSeiten([]);
    }
  }

  async function phaseSetzen() {
    if (sperre || typeof onPhaseSetzen !== "function" || !dossier) return;
    const ziel = dossier.tage.find((t) => t.pflichtig) || dossier.tage[0];
    if (!ziel) return;
    try {
      const kAn = lnInKorrekturGlockeAn() && phaseWahl === "in_korrektur", ein = kAn ? einreicherVon(ziel, stammdaten) : null;   // L3 v2 (C10) : AN → la Frist et l'émetteur (une cloche, sur le jour visé) ; AUS → les arguments d'hier
      const r = await phaseAufAlleTage(dossier, ziel, (t) => onPhaseSetzen(kAn ? { key: t.key, phase: phaseWahl, grund: clean(grund), frist: clean(frist) || null, ...(t.key === ziel.key ? { einreicher: ein, baustelle: (dossier && dossier.titel) || "" } : {}) } : { key: t.key, phase: phaseWahl, grund: clean(grund) }));   // REV-LN 1111 · D1 : TOUS les jours dus du dossier
      setGrund(""); setFrist("");
      if (typeof toast === "function") toast(r.gesamt > 1 ? `${tt("Phase gesetzt")} (${r.gesetzt} ${tt("Tage")})` : tt("Phase gesetzt"));
    } catch (e) {
      if (typeof toast === "function") toast(String((e && e.message) || e), "warn");
    }
  }

  async function phaseZurueck() {
    if (!darfSchreiben || typeof onPhaseZuruecknehmen !== "function" || !dossier) return;
    // 16.10.2026 · BUGS-947 S154-2 — LA MEME JOURNEE QUE LA POSE.
    // `phaseSetzen` ecrit sur la premiere journee PFLICHTIG ; le retour
    // cherchait la premiere journee PORTANT UNE PHASE. Les deux ne sont pas
    // la meme des qu'une journee non pflichtig en porte une : le retour
    // defaisait alors une autre journee que celle qu'on venait de marquer.
    // Une pose et son retour s'adressent au meme endroit.
    const ziel = dossier.tage.find((t) => t.pflichtig) || dossier.tage[0];
    if (!ziel || !clean(ziel.rec && ziel.rec.phase)) return;
    try {
      await phaseAufAlleTage(dossier, ziel, (t) => onPhaseZuruecknehmen({ key: t.key, grund: clean(grund) }), (t) => !!clean(t.rec && t.rec.phase));   // REV-LN 1111 · D1 : les mêmes jours que la pose
      setGrund("");
      if (typeof toast === "function") toast(tt("Phase zurückgenommen"));
    } catch (e) {
      if (typeof toast === "function") toast(String((e && e.message) || e), "warn");
    }
  }

  const ruecknahmeSperre = !darfSchreiben
    ? "Für Leistungsnachweise besteht kein Schreibrecht in diesem Profil." : (monatGeschlossen || zuMonat) ? "Dieser Monat ist geschlossen — an diesem Nachweis ändert sich nichts mehr."
    : !clean(grund) ? "Eine Rücknahme braucht einen Grund." : "";

  // ------------------------------------------------------------
  //  LE RENDU.
  // ------------------------------------------------------------
  return (
    <div className="lnd" data-anker="lnd-schirm">
      <header className="schirm-kopf lnd-kopf" data-anker="lnd-kopf">
        <div className="lnd-kopf-t">
          <h2>{tt("LN-Dossier")}</h2>
          <p className="schirm-sub schirm-lese">
            {tt("Ein Leistungsnachweis je Baustelle, für ihren ganzen Leistungszeitraum.")}
          </p>
        </div>
        <div className="schirm-akt lnd-akt">
          <button type="button" className="btn-ghost" data-anker="lnd-klassisch"
            disabled={typeof onKlassischOeffnen !== "function"}
            title={typeof onKlassischOeffnen !== "function"
              ? tt("Dieser Schirm ist ohne Ziel eingebunden — es gibt nichts zu öffnen.") : ""}
            onClick={() => onKlassischOeffnen && onKlassischOeffnen(dossier)}>
            {tt("Klassisch (nur lesen)")}
          </button>
        </div>
      </header>

      {/* LA BALANCE. Chaque marque montre ce qu'elle retiendrait SEULE, et un
          état inconnu se compte À PART — le ranger dans « angefordert »
          relancerait un Sakra pour un Nachweis que personne ne lui doit. */}
      <div className="lnd-filter" data-anker="lnd-filter" role="group" aria-label={tt("Filter")}>
        <button type="button" className={`lnd-f${filter === "" ? " lnd-f-an" : ""}`}
          data-anker="lnd-filter-alle" aria-pressed={filter === ""}
          disabled={bilanz == null}
          title={bilanz == null ? tt("Noch nicht gemessen — der Filter hat nichts zu zählen.") : ""}
          onClick={() => setFilter("")}>
          {tt("Alle")}
          <span className="lnd-f-z">{bilanz == null ? tt("nicht gemessen") : bilanz.gesamt}</span>
        </button>
        {LN_DOSSIER_STATUS.map((s) => (
          <button key={s} type="button" data-anker={`lnd-filter-${s}`}
            className={`lnd-f${filter === s ? " lnd-f-an" : ""}`} aria-pressed={filter === s}
            disabled={bilanz == null}
            title={bilanz == null ? tt("Noch nicht gemessen — der Filter hat nichts zu zählen.")
              : tt(dossierMeta(s).satz)}
            onClick={() => setFilter(filter === s ? "" : s)}>
            {tt(dossierMeta(s).label)}
            <span className="lnd-f-z">{bilanz == null ? tt("nicht gemessen") : bilanz[s]}</span>
          </button>
        ))}
        {bilanz && bilanz.unbekannt > 0 ? (
          <span className="lnd-chip lnd-chip-grau" data-anker="lnd-filter-unbekannt">
            {tt("Unbekannter Status")} · {bilanz.unbekannt}
          </span>
        ) : null}
      </div>

      {nichtGemessen ? (
        <div className="empty" data-anker="lnd-leer-ungemessen">
          {tt("Noch nicht gemessen — weder Plan noch Nachweise wurden geladen. Das ist kein leeres Dossier.")}
        </div>
      ) : null}

      <div className="lnd-raum">
        {/* ------------------------------------------------------------
            ① LA FILE. Ce qui bloque d'abord, ce qui est fini à la fin.
            ------------------------------------------------------------ */}
        <section className="lnd-file" data-anker="lnd-file" aria-label={tt("Warteschlange")}>
          {gefiltert && !gefiltert.length ? (
            <LeerOderFehlerSchalter quelle={LN_DOSSIER_KEY}><div className="empty" data-anker="lnd-file-leer">
              {filter ? tt("Kein Dossier in diesem Status.")
                : tt("Keine Baustelle mit Leistungszeitraum in diesem Plan.")}
            </div></LeerOderFehlerSchalter>
          ) : null}
          <ul className="lnd-file-liste">
            {(gefiltert || []).map((d) => {
              const meta = d.status ? dossierMeta(d.status) : null;
              const sperrt = (d.checkliste || []).filter((c) => c.schwere === "sperrt").length;
              return (
                <li key={d.id}>
                  <button type="button" data-anker="lnd-file-eintrag"
                    className={`lnd-karte${gewaehlt === d.id ? " lnd-karte-an" : ""}`}
                    aria-pressed={gewaehlt === d.id}
                    onClick={() => { setGewaehlt(d.id); setSeiten(null); setPdfFehler(""); }}>
                    <span className="lnd-karte-t">{d.titel}</span>
                    <span className="lnd-karte-z">
                      {d.zeitraum ? d.zeitraum.label : tt("Kein Leistungszeitraum")}
                    </span>
                    <span className="lnd-karte-f">
                      {/* LE STATUT VIT DANS SA PASTILLE — le bouton reste neutre. */}
                      <span className={`lnd-chip lnd-chip-${meta ? meta.farbe : "grau"}`}>
                        {meta ? tt(meta.label) : tt("Ohne Tag")}
                      </span>
                      <span className="lnd-karte-n">
                        {d.tagePflichtig} {tt("Tag(e)")} · {d.dateien.length} {tt("Datei(en)")}
                      </span>
                      {sperrt ? (
                        <span className="lnd-chip lnd-chip-rot">{sperrt} {tt("Sperre(n)")}</span>
                      ) : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {/* ------------------------------------------------------------
            ② LE DOSSIER. Les onze cases du concept, dans l'ordre où l'on
               décide.
            ------------------------------------------------------------ */}
        <section className="lnd-dossier" data-anker="lnd-dossier" aria-label={tt("Dossier")}>
          {!dossier ? (
            <LeerOderFehlerSchalter quelle={LN_DOSSIER_KEY}><div className="empty" data-anker="lnd-dossier-leer">
              {tt("Kein Dossier gewählt — links eine Baustelle wählen.")}
            </div></LeerOderFehlerSchalter>
          ) : (
            <>
              <div className="lnd-d-kopf" data-anker="lnd-dossier-kopf">
                <h3>{dossier.titel}</h3>
                <span className={`lnd-chip lnd-chip-${dossier.statusMeta ? dossier.statusMeta.farbe : "grau"}`}
                  data-anker="lnd-dossier-status">
                  {dossier.statusMeta ? tt(dossier.statusMeta.label) : tt("Ohne Tag")}
                </span>
              </div>
              {dossier.statusMeta ? (
                <p className="lnd-satz" data-anker="lnd-dossier-satz">{tt(dossier.statusMeta.satz)}</p>
              ) : null}

              <dl className="lnd-gitter" data-anker="lnd-dossier-felder">
                <div className="lnd-paar"><dt>{tt("Leistungszeitraum")}</dt>
                  <dd className="lnd-mono">{dossier.zeitraum ? dossier.zeitraum.label
                    : <span className="lnd-offen">{tt("unbekannt")}</span>}</dd></div>
                <div className="lnd-paar"><dt>{tt("Kunde")}</dt>
                  <dd>{oderUnbekannt(dossier.kunde)
                    || <span className="lnd-offen">{tt("nicht am Plan")}</span>}</dd></div>
                <div className="lnd-paar"><dt>{tt("A-Nummer")}</dt>
                  <dd className="lnd-mono">{oderUnbekannt(dossier.anr)
                    || <span className="lnd-offen">{tt("unbekannt")}</span>}</dd></div>
                <div className="lnd-paar"><dt>{tt("Muster")}</dt>
                  <dd>{dossier.muster
                    || <span className="lnd-offen">{tt("kein Muster hinterlegt")}</span>}</dd></div>
                <div className="lnd-paar"><dt>{tt("Empfänger")}</dt>
                  <dd>{dossier.empfaenger ? dossier.empfaenger.name
                    : <span className="lnd-offen">{tt("kein Sakra, keine benannte Verantwortung")}</span>}</dd></div>
                <div className="lnd-paar"><dt>{tt("Frist")}</dt>
                  <dd className="lnd-mono">{dossier.frist ? dossier.frist.label
                    : <span className="lnd-offen">{tt("unbekannt")}</span>}</dd></div>
                <div className="lnd-paar"><dt>{tt("Rechnung")}</dt>
                  <dd>
                    {dossier.rechnung.nummern.length
                      ? dossier.rechnung.nummern.join(", ")
                      : <span className="lnd-offen">{tt(dossier.rechnung.hinweis)}</span>}
                    {(dossier.rechnung.gutschriften || []).map((g) => (
                      <div key={g.nummer} data-anker="lnd-gutschrift">
                        {tt("Gutschrift")} {g.nummer}
                        {g.betrag != null ? ` · ${euroOderStrich(g.betrag)}` : ""}
                        {" · "}{g.bezug.length
                          ? `${tt("zu Rechnung")} ${g.bezug.join(", ")}`
                          : tt("Ursprungsrechnung unbekannt")}
                      </div>))}
                  </dd></div>
                <div className="lnd-paar"><dt>{tt("Monate")}</dt>
                  <dd className="lnd-mono">{dossier.zeitraum && dossier.zeitraum.monate.length
                    ? dossier.zeitraum.monate.join(" · ")
                    : <span className="lnd-offen">{tt("unbekannt")}</span>}</dd></div>
              </dl>

              {dossier.kundenAbweichung ? (
                <p className="lnd-warn" data-anker="lnd-kunden-abweichung">
                  {tt("Diese Baustelle trägt im Zeitraum mehr als einen Kunden — das Dossier wählt keinen aus:")}
                  {" "}{dossier.kundenAbweichung.join(" · ")}
                </p>
              ) : null}

              {/* LA CHECKLIST D'ERREURS. Deux degrés, jamais confondus : ce
                  qui EMPÊCHE de sortir, et ce que le lecteur doit savoir. */}
              <div className="lnd-check" data-anker="lnd-checkliste">
                <h4>{tt("Fehler-Checkliste")}</h4>
                {!dossier.checkliste.length ? (
                  <p className={leerText(lnGefallen, "lnd-offen", "lnd-ok")}>{tt(leerText(lnGefallen, NICHT_GELESEN.checkliste, "Nichts hält dieses Dossier auf."))}</p>
                ) : (
                  <ul>
                    {dossier.checkliste.map((c) => (
                      <li key={c.code} data-anker={`lnd-check-${c.code}`}
                        className={c.schwere === "sperrt" ? "lnd-check-sperrt" : "lnd-check-hinweis"}>
                        <span className={`lnd-chip lnd-chip-${c.schwere === "sperrt" ? "rot" : "orange"}`}>
                          {c.schwere === "sperrt" ? tt("Sperre") : tt("Hinweis")}
                        </span>
                        {/* Le compte s'écrit À CÔTÉ de la phrase : une chaîne
                            fabriquée ne se traduit pas. */}
                        {c.anzahl == null ? null : <span className="lnd-mono">{" "}{c.anzahl}</span>}
                        {" "}{tt(c.text)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* LES JOURNÉES ET LEURS PIÈCES. La clé `tag|bi|d` reste
                  visible : c'est par elle que les anciens LN se retrouvent. */}
              <div className="lnd-tage" data-anker="lnd-tage">
                <h4>{tt("Tage und Belege")}</h4>
                <ul>
                  {dossier.tage.map((t) => {
                    const m = dossierMeta(t.status);
                    return (
                      <li key={t.key} data-anker="lnd-tag">
                        <span className="lnd-mono lnd-tag-d">{datumDeutsch(t.datum) || t.datum}</span>
                        <span className={`lnd-chip lnd-chip-${m.farbe}`}>{tt(m.label)}</span>
                        {!statusBekannt(t.status) ? (
                          <span className="lnd-chip lnd-chip-grau" data-anker="lnd-tag-unbekannt">
                            {t.status}
                          </span>
                        ) : null}
                        {t.planXOhneEntscheidung ? (
                          <span className="lnd-chip lnd-chip-orange" data-anker="lnd-tag-planx">
                            {tt("nur Plan-Haken")}
                          </span>
                        ) : null}
                        <span className="lnd-tag-k lnd-mono">{t.key}</span>
                        {!t.dateien.length ? (
                          <span className="lnd-offen">{tt("ohne Datei")}</span>
                        ) : t.dateien.map((f) => (
                          <button key={f.fileId} type="button" className="btn-ghost sm"
                            data-anker="lnd-datei-oeffnen"
                            title={gelesenSet && gelesenSet.has(f.fileId)
                              ? tt("Bereits geöffnet") : tt("Noch nicht geöffnet — vor der Entscheidung lesen.")}
                            onClick={() => oeffne(f)}>
                            {clean(f.fname) || tt("Beleg")}
                            {gelesenSet && gelesenSet.has(f.fileId) ? " ✓" : ""}
                          </button>
                        ))}
                        {t.motiv ? <span className="lnd-grund">{t.motiv}</span> : null}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* LES VERSIONS. Combien de fois, et quand. */}
              <div className="lnd-versionen" data-anker="lnd-versionen">
                <h4>{tt("Fassungen")}</h4>
                {!dossier.versionen.length ? (
                  <p className="lnd-offen">{tt(leerText(lnGefallen, NICHT_GELESEN.fassungen, "Keine Fassung eingetragen."))}</p>
                ) : (
                  <ol>
                    {dossier.versionen.map((v, i) => (
                      <li key={`${v.ts || "ohne"}-${i}`} className="lnd-mono">
                        {v.ts ? new Date(v.ts).toLocaleString() : tt("ohne Zeitstempel")}
                        {" · "}{v.st}{v.anzahlDateien ? ` · ${v.anzahlDateien}` : ""}
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              {/* ------------------------------------------------------------
                  ③ LA LECTURE DU PDF — défilement, zoom, plan contre réel.
                  ------------------------------------------------------------ */}
              <div className="lnd-leser" data-anker="lnd-leser">
                <div className="lnd-leser-akt">
                  {ZOOM_STUFEN.map((z) => (
                    <button key={z.id} type="button" data-anker={`lnd-zoom-${z.id}`}
                      className={`lnd-f${zoom === z.id ? " lnd-f-an" : ""}`}
                      aria-pressed={zoom === z.id}
                      onClick={() => setZoom(z.id)}>{tt(z.label)}</button>
                  ))}
                  <button type="button" data-anker="lnd-vergleich"
                    className={`lnd-f${vergleich ? " lnd-f-an" : ""}`} aria-pressed={vergleich}
                    onClick={() => setVergleich(!vergleich)}>{tt("Plan neben Ist")}</button>
                </div>
                {pdfFehler ? (
                  <p className="lnd-warn" data-anker="lnd-pdf-fehler">
                    {tt("Diese Datei ließ sich nicht lesen:")} {pdfFehler}
                  </p>
                ) : null}
                {seiten == null ? (
                  <p className="lnd-offen" data-anker="lnd-pdf-ungelesen">
                    {tt("Noch keine Datei geöffnet — nicht gemessen, nicht leer.")}
                  </p>
                ) : (
                  <div className={`lnd-seiten${vergleich ? " lnd-seiten-paar" : ""}`}>
                    {seiten.map((s) => (
                      <img key={s.nr} className="lnd-seite" data-anker="lnd-seite"
                        src={s.bild} width={s.breite} height={s.hoehe}
                        alt={`${tt("Seite")} ${s.nr}`} />
                    ))}
                  </div>
                )}
              </div>

              {/* ------------------------------------------------------------
                  ④ LA DÉCISION. Elle reste ACCESSIBLE pendant la lecture :
                     au téléphone la barre colle en bas, au bureau elle suit.
                  ------------------------------------------------------------ */}
              <div className="lnd-entscheidung" data-anker="lnd-entscheidung">
                <label className="lnd-feld">
                  <span className="lbl">{tt("Phase")}</span>
                  <JosanWahl className="inp" data-anker="lnd-phase-wahl" value={phaseWahl}
                    onChange={(e) => setPhaseWahl(e.target.value)}>
                    {["entwurf", "rueckgabe_erhalten", "in_korrektur", "archiviert"].map((p) => (
                      <option key={p} value={p}>{tt(dossierMeta(p).label)}</option>
                    ))}
                  </JosanWahl>
                </label>
                {lnInKorrekturGlockeAn() && phaseWahl === "in_korrektur" && <label className="lnd-feld"><span className="lbl">{tt("Korrekturfrist")}</span><DatumFeld className="inp" data-anker="lnd-korrekturfrist" value={frist} onChange={(ev) => setFrist(ev.target.value)} /></label>}<label className="lnd-feld lnd-feld-weit">
                  <span className="lbl">{tt("Grund")}</span>
                  {/* Clause 249 : jugé à la sortie du champ, pas à chaque lettre.
                      L'ancre passe par `ankerName` et NON par un attribut de
                      plus : `GeduldigesFeld` pose lui-même `data-anker` APRÈS
                      avoir étalé le reste, donc un `data-anker` glissé dans les
                      props serait écrasé par `undefined` et l'ancre
                      disparaîtrait de la page sans que rien ne le dise. */}
                  <GeduldigesFeld className="inp" ankerName="lnd-grund"
                    value={grund} mehrzeilig
                    pruefen={(v) => (clean(v).length >= 3 || !clean(v)
                      ? null : "Ein Grund von weniger als drei Zeichen erklärt nichts")}
                    onCommit={(v) => setGrund(v)} />
                </label>
                <div className="lnd-entscheidung-akt">
                  <button type="button" className="btn-prim" data-anker="lnd-phase-setzen"
                    disabled={!!sperre} title={sperre ? tt(sperre) : ""}
                    onClick={phaseSetzen}>{tt("Phase setzen")}</button>
                  <button type="button" className="btn-ghost" data-anker="lnd-phase-zurueck"
                    disabled={!!ruecknahmeSperre} title={ruecknahmeSperre ? tt(ruecknahmeSperre) : ""}
                    onClick={phaseZurueck}>{tt("Phase zurücknehmen")}</button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* ------------------------------------------------------------
          ⑤ LA TABLE ÉTAPES ↔ STATUTS. Le concept demande qu'elle soit
             RENDUE : elle l'est ici, à l'écran, et les étapes qu'aucune
             porte n'écrit encore sont NOMMÉES — un trou tu serait pire.
          ------------------------------------------------------------ */}
      <details className="lnd-tabelle" data-anker="lnd-schritte">
        <summary>{tt("Schritte und Status")}</summary>
        <div className="table-scroll"><table className="tbl">
          <thead><tr>
            <th>{tt("Schritt")}</th><th>{tt("Von")}</th><th>{tt("Nach")}</th>
            <th>{tt("Tor")}</th><th>{tt("Beweis")}</th>
          </tr></thead>
          <tbody>
            {SCHRITT_STATUS.map((s) => (
              <tr key={`${s.von || "start"}-${s.nach}`} data-anker="lnd-schritt">
                <td>{tt(s.schritt)}</td>
                <td>{s.von ? tt(dossierMeta(s.von).label) : "—"}</td>
                <td>{tt(dossierMeta(s.nach).label)}</td>
                <td className="lnd-mono">{s.tor
                  || <span className="lnd-offen">{tt("noch kein Tor")}</span>}</td>
                <td>{tt(s.beweis)}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        {ohneTor.length ? (
          <p className="lnd-offen" data-anker="lnd-schritte-ohne-tor">
            {ohneTor.length} {tt("Schritt(e) ohne Tor — erkannt, noch nicht geschrieben.")}
          </p>
        ) : null}
      </details>
    </div>
  );
}
