/* eslint-disable react-refresh/only-export-components -- 03.09.2026, todo-korb : `aufgabeLoeschenMitFrage` est la GARDE de la corbeille (la question posée avant `todoLoeschen`) ; elle vit ici parce qu'elle appartient à ce bouton-ci, et elle est exportée pour que le banc puisse la mettre à l'épreuve — répondre NON et vérifier que rien n'est supprimé — sans rendre l'écran. */
// ============================================================
//  TodoEcke — le « coin todo » de CHAQUE profil Dispo (P5, Wortlaut 18.07).
//    · VUE CALENDRIER (grille mensuelle, tâches sur le jour de leur deadline)
//      + vue Liste, avec compteurs offen / überfällig / kritisch.
//    · 3 sources visibles côte à côte : 🤖 System-Vorschlag · 📌 Zugewiesen ·
//      ✍️ Selbst. Le profil ajoute ses propres tâches (selbst).
//    · AUTO-Recensement : les Vorschläge dérivés des anomalies (LN/Beleg/
//      Dokument/Bestätigung) qui concernent CE profil sont proposés à
//      l'übernehmen (idempotent).
//    · Réponse à une tâche assignée : « Organisation vorschlagen » (Deadline)
//      → remonte à l'Überwachung du demandeur (Teamleiter/GF). Fil de
//      messages bidirectionnel tout au long.
// ============================================================
import { oderLuecke, zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js"; import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { TodoIc } from "../todoIkon.jsx"; import BerichtKennzahlenBand, { BerichtKachelKontext } from "./BerichtKennzahlenBand.jsx"; import { berichtKennzahlenAn } from "../../koordination/kachelKennzahlen.js"; import { tagesberichtAn, TAGESBERICHT_ANSICHT } from "../../tagesbericht/schalter.js"; import { useQuery } from "@tanstack/react-query"; import { queryClient } from "../../../data/queryClient.js"; import TagesberichtVorschlag from "../../zwillingRegler/verhalten/TagesberichtZwilling.jsx";   // GF-20 K23.13b (koordination:bericht_kennzahlen) ; A-ersatz (fiche TB.2 FICHE 1) : la clé du module (déjà dans la coque) ; le dépôt et la règle du module se chargent À LA DEMANDE, seulement sous la clé
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { vorratRuheVorschlaege } from "../../tagesbericht/vorratRuhe.js";   // C4 (26.11, tagesbericht:vorrat_ruhe ; AUS : la même liste)
import { tt } from "../../../i18n.js"; import { Suspense } from "react"; import { faul } from "../../../components/FaulerBildschirm.jsx"; import { todoAblaufZeigen } from "../../tagesbericht/ablaufSicht.js"; import { tagesberichtAblaufAn } from "../../tagesbericht/schalter.js";   // M3-AS (07.12) point 2 : cle tagesbericht:ablauf_sicht_1207 (AUS : rien de monte, rien de charge) ; sur une ligne existante (le banc tb-ersatz garde le nombre de lignes)
// 03.09.2026 — la boîte de la maison entre dans le coin todo : voir
// `aufgabeLoeschenMitFrage`.
import { frage } from "../../../lib/frage.js";
import { isoDay, dateLabel, dayDate } from "../../../lib/dates.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { useMeineTodos } from "../hooks.js"; import { rechnungFehltFuerTodo, useRechnungFehlt } from "../../ln/rechnungFehltStand.js";
import { useKoordination } from "../../koordination/hooks.js";
import Kalender from "./Kalender.jsx";
// 04.09.2026 (16 h 35) — PROPRIETAIRE : « les Ziele fixés doivent être REÇUS par
// les différentes Abteilungen ». Le bloc de LECTURE des objectifs du profil
// courant vit ici, à côté du formulaire de Bericht, parce que « todos » est
// la seule vue que les quatorze profils possèdent tous (roles.js).
import MeineZiele from "../../koordination/components/MeineZiele.jsx";
// 04.09.2026 (17 h 45) — PROPRIETAIRE : « ça doit être un rapport soit journalier
// soit de la semaine ». La période, sa date et le refus d'une période inventée
// vivent dans la logique de koordination — l'écran refuse EXACTEMENT ce que la
// porte refuse (A1), avec la même fonction, pas avec une copie de ses règles.
import { berichtFehler, berichtPeriode, montagVon, BERICHT_PERIODEN } from "../../koordination/logic.js";
import BerichtChips from "../../koordination/components/BerichtChips.jsx";
// 05.09.2026 (09 h 05), ordre de Proprietaire — la pièce jointe d'un Bericht et
// l'accusé de lecture chez l'auteur : les MÊMES morceaux que la boîte de la
// GF et du Teamleiter, pas une seconde mise en page pour les mêmes faits.
import { BerichtGelesenZeile, BerichtAnlagen } from "../../koordination/components/BerichtEingang.jsx";
import { prepFile, saveFile } from "../../../lib/files.js";
import { uid } from "../../../lib/format.js";
import { useLeitstand } from "../../kraftstoff/hooks.js";
import { useVerwaltung } from "../../verwaltung/hooks.js";
import { useUnbestaetigt } from "../../bestaetigung/hooks.js";
import { belegFehlt } from "../../kraftstoff/logic.js";
import { laeuftAbListe } from "../../verwaltung/logic.js"; import { ablaufSperrtFrage } from "../../verwaltung/ablaufSperrt1223.js";
import { lnManagementListe, arbeitsliste } from "../../ln/management.js"; import { useLnDokumente, liestLnDokumente } from "../../ln/useLnDokumente1225.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import {
  TODO_PRIO, statusInfo, quelleInfo, prioInfo, istUeberfaellig,
  todoZusammenfassung, todosSortiert, selbstTodo,
  // Les trois Bereiche du Wortlaut 18.07 : ce qui m'appartient, ma journée,
  // et mes engagements — trois questions, trois écrans.
  bereichZaehler, meinArbeitstag, offeneFristen,
  autoTodos, neueVorschlaege, vorschlaegeFuer, todosKalender, monatVerschieben,
  // deadlineTag : la seule autorite du module sur « ce jour est-il lisible ».
  deadlineTag, aufgabenZonen, organisationMoeglich, kostenAnomalieTitel, nurDiePerson,
} from "../logic.js";

const rolleLabel = (r) => tt(DROLE_LABEL[r] || r); const MeineAblaufSchritte = faul(() => import("../../tagesbericht/components/MeineAblaufSchritte.jsx").catch(() => ({ default: () => null })), { still: true });   /* M3 dispo-verw-fix-1208 (audit2-f2) : faul() au lieu d'un lazy nu — même repli (module introuvable : rien), rien pendant le chargement */   // M3-AS point 2 : chargee a la demande, seulement sous la cle

// ---------- Bericht an die Leitung (producteur — audit 23.07) ----------
//  La vue GF « Berichte » agrège ce que les Abteilungen remontent : chaque
//  profil peut envoyer ici sa Lage (titre + texte) — 1 clic, horodaté.
// ============================================================
//  04.09.2026 (17 h 45) · DÉCISION DE PROPRIETAIRE — « ÇA DOIT ÊTRE UN RAPPORT
//  SOIT JOURNALIER SOIT DE LA SEMAINE. Ce sont juste les trois qui reçoivent
//  les Berichte (GF, Teamleiter, Admin) ; les rapports ne peuvent s'envoyer
//  qu'à ces trois profils, uniquement. »
//
//  CE QUI ÉTAIT MESURÉ ICI. Ce formulaire envoyait `periode: "woche"` EN DUR
//  et aucune date : le dépôt datait alors le rapport du JOUR DE LA FRAPPE
//  (repository.js : `datum: b.datum || isoDay(new Date())`). Donc un rapport
//  de la journée n'existait pas du tout, et celui de la semaine ne disait pas
//  DE QUELLE semaine il parlait — le lundi matin, la Lage de la semaine
//  écoulée se rangeait sous la semaine qui commence.
//
//  CE QUI N'ARRIVE PAS ICI, ET C'EST LA MOITIÉ DE LA DÉCISION : aucun choix
//  de destinataire. La liste des trois lecteurs vit dans la logique de
//  koordination, elle n'est pas offerte à l'écran, et AUCUN champ de
//  destinataire n'existe dans ce formulaire — le banc du jour, qui relit
//  cette source, garde cette porte fermée.
//
//  LA SEMAINE PORTE SON LUNDI (`montagVon`) : sans cette ancre, deux rapports
//  de la même semaine porteraient deux dates et la même KW se lirait deux
//  fois. Le hint le dit à celui qui saisit, plutôt que de corriger sa date en
//  silence.
// ============================================================
const KEIN_ERSATZ = Object.freeze({ ersatz: false, onGoto: null }); export const BerichtErsatzKontext = createContext(KEIN_ERSATZ); async function inKraftLesen(heute) { const [{ tagesberichtRepository, istFehler }, { inZuordnung }] = await Promise.all([import("../../tagesbericht/repository.js"), import("../../tagesbericht/logic.js")]); const b = await tagesberichtRepository.lesen({ profil: null, von: heute, bis: heute }); return !!b && !istFehler(b) && inZuordnung(heute, b.zuordnungen); } export const ersatzSchluessel = (heute) => ["tagesbericht", "bericht", "ich", heute || "", heute || "", "ersatz"]; export function useBerichtErsatz(haupt, onGoto) { const kandidat = haupt === true && tagesberichtAn(); const heute = isoDay(new Date()); const q = useQuery({ queryKey: ersatzSchluessel(heute), queryFn: () => inKraftLesen(heute), enabled: kandidat, retry: false }, queryClient); const ersatz = kandidat && q.data === true; const ziel = kandidat && typeof onGoto === "function" ? onGoto : null; return useMemo(() => (ersatz || ziel ? { ersatz, onGoto: ziel } : KEIN_ERSATZ), [ersatz, ziel]); }   /* Tagesbericht A-ersatz (fiche TB.2 FICHE 1, §0 Q2) : « Mein Tagesbericht » REMPLACE la période Tag du Bericht an die Leitung pour le profil principal d un compte bureau (tagesberichtHaupt = istHauptprofil, posé par la coque), sous tagesbericht:modul = an, et seulement s il a au moins une affectation en vigueur ce jour-là (décision TB.2 n° 1 : sans affectation, ou tant que la lecture n a pas répondu, le Tag reste). Clé AUS ou profil secondaire : aucune lecture (requête éteinte), KEIN_ERSATZ ; sous la clé, SON rapport du jour (tagesbericht_lesen, soi seul), le dépôt et logic.js du module chargés à la demande — le coin todo ne les embarque pas ; la clé de cache vit sous ["tagesbericht","bericht"] : chaque écriture du module la relit. Garde d ÉCRAN, pas de sécurité : la porte accepte toujours periode tag (anciens Berichte lisibles partout) */ export function BerichtBox({ drole, toast, akteur = "", ersatz: ersatzProp = null, onGoto: gotoProp = null }) { const tbErsatz = useContext(BerichtErsatzKontext) || KEIN_ERSATZ; const ersatz = ersatzProp == null ? tbErsatz.ersatz === true : ersatzProp === true; const onGoto = gotoProp || tbErsatz.onGoto || null;   // A-ersatz : par props (banc, autre montage) ou par le contexte de TodoEcke (la ligne du montage reste mot pour mot)
  // 05.09.2026 (09 h 05) — l'auteur DIT QUI IL EST : la porte lui rend SES
  // rapports (et ceux de son Abteilung), jamais ceux des autres — c'est la
  // moitié « l'auteur voit toujours SES Berichte » de l'ordre du matin.
  const ko = useKoordination({ drole, akteur });
  const [f, setF] = useState(null);
  // BUGS-947 S193-5 — `patch` ACCEPTE DESORMAIS UNE FONCTION. Il ne prenait
  // qu'un objet, donc tout appelant devait fabriquer sa valeur a partir du `f`
  // CAPTURE au rendu — et deux ecritures asynchrones coup sur coup partaient
  // de la meme liste d'avant, la seconde ecrasant la premiere. Avec la forme
  // fonctionnelle, l'appelant lit l'etat COURANT au moment d'ecrire, comme
  // `setState` le veut. La forme objet reste acceptee : rien d'autre ne change.
  const patch = (p) => setF((x) => ({ ...x, ...(typeof p === "function" ? p(x) : p) }));
  // 23.09.2026 (Gate Sweep ⑦) — LA CLEF DE CET ENVOI. Frappée au premier
  // clic, gardée tant que l'envoi n'a pas réussi : un double clic repart
  // avec la MÊME clef et la porte rend la pièce déjà née ; après un succès
  // elle retombe, et le prochain formulaire est une pièce neuve.
  const rufRef = useRef(null);
  const ruf = () => (rufRef.current = rufRef.current
    || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36))); const kzAn = berichtKennzahlenAn(); const kennzahlenGemessen = useCallback((kz) => setF((x) => (x && JSON.stringify(x.kennzahlen || null) !== JSON.stringify(kz || null) ? { ...x, kennzahlen: kz || null } : x)), []);   /* GF-20 K23.13b : les chiffres de la tuile, sans saisie ; AUS = rien */
  const senden = async () => {
    try {
      // Le lundi est posé UNE fois, ici, à l'envoi : ce qui part est ce que
      // le formulaire montrait.
      const periode = f.periode;
      const datum = periode === "woche" ? montagVon(f.datum) : String(f.datum || "").trim();
      // A1 — l'écran refuse EXACTEMENT ce que la porte refuse, par la MÊME
      // fonction : une date effacée ne doit pas devenir « aujourd'hui » en
      // silence par le défaut du dépôt.
      const fehler = berichtFehler({ abteilung: drole, titel: f.titel, periode, datum });
      if (fehler) throw new Error(fehler);
      await ko.berichtSpeichern({ abteilung: drole, titel: f.titel, text: f.text, periode, datum, ...((kzAn && f.kennzahlen) ? { kennzahlen: f.kennzahlen } : {}),
        autor: akteur || null, clientRequestId: ruf(),
        // 29.09.2026 · MISSION D3 (update 6) — D'OÙ PARLE CE RAPPORT. Le
        // lecteur unique montre la Baustelle et la Schicht (`sid`) ; sans un
        // endroit pour les ÉCRIRE, les deux champs resteraient vides à
        // jamais — c'est le DÉCLENCHEUR MANQUANT, une règle juste que rien
        // n'appelle quand le fait arrive. Les deux restent FACULTATIFS : une
        // Lage d'Abteilung ne parle pas toujours d'un chantier.
        baustelle: f.baustelle, sid: f.sid,
        // 05.09.2026 · ORDRE DE PROPRIETAIRE — « tous les Berichte doivent pouvoir
        // porter un Anlage ». Le binaire est DÉJÀ dans `file:<id>` (déposé par
        // la porte de fichiers au moment du choix) : le rapport ne transporte
        // que sa référence, comme le Leistungsnachweis et l'Aushang.
        anlagen: f.anlagen || [] });
      toast && toast("✓ " + tt("Bericht an die Leitung gesendet"));
      rufRef.current = null;
      setF(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  // ------------------------------------------------------------
  //  05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — « accusé visible chez
  //  l'AUTEUR ». Il envoyait sa Lage dans le vide : rien, sur son écran, ne
  //  disait qu'elle avait été ouverte. Ses derniers rapports s'affichent
  //  maintenant sous le formulaire, avec leur état et le « gelesen von … ».
  //  TROIS, pas toute la série : c'est un accusé de réception, pas une
  //  archive — celle-ci vit chez ceux qui la rangent.
  // ------------------------------------------------------------
  const meine = (ko.berichte || [])
    .filter((b) => b && (b.abteilung === drole || (akteur && b.autor === akteur)))
    .sort((a, b) => String(b.datum || b.createdAt || "").localeCompare(String(a.datum || a.createdAt || "")))
    .slice(0, 3);
  return (
    <section className="sec" data-anker="einsatzleiter-todos-ziele-bericht">
      <div className="sec-h"><span className="sec-n">{secIkone("📤")}</span>
        <span className="sec-t">{tt("BERICHT AN DIE LEITUNG")}</span>
        <span className="grow" />
        {!f && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }}
          onClick={() => setF({ periode: ersatz ? "woche" : "tag", datum: ersatz ? montagVon(isoDay(new Date())) : isoDay(new Date()), titel: "", text: "", baustelle: "", sid: "", anlagen: [] })}>＋ {tt("Bericht")}</button>}
      </div>
      {f && <div className="sec-b">
        <BerichtFormular f={f} patch={patch} onSenden={senden} onAbbrechen={() => setF(null)} toast={toast} perioden={ersatz && f.periode !== "tag" ? ["woche"] : BERICHT_PERIODEN} onGoto={onGoto} />{kzAn && <BerichtKennzahlenBand drole={drole} onGemessen={kennzahlenGemessen} />}<TagesberichtVorschlag f={f} patch={patch} drole={drole} />{/* Z1 F5b (13.12) : Tagesbericht aus dem Tag, Schalter zwilling:modul_verhalten_1213 (AUS : rien) */}
      </div>}
      {!f && !!meine.length && <div className="sec-b">
        <div className="hint">{tt("Meine Berichte")}</div>
        <div className="kf-liste" data-testid="meine-berichte">
          {meine.map((b) => (
            <div key={b.id} className="kf-item" data-id={b.id}>
              <div className="kf-item-h"><b className="kf-item-t">📄 {b.titel}</b>
                <span className="grow" /><BerichtChips b={b} /></div>
              <BerichtAnlagen b={b} akteur={akteur} drole={drole}
                onEntfernen={async (a) => {
                  try {
                    await ko.berichtAnlageEntfernen({ id: b.id, anlageId: a.id, akteur, rolle: drole });
                    // « Archiviert » : le mot que la maison emploie déjà pour
                    // ce geste — retirer une pièce, c'est la ranger.
                    toast && toast("✓ " + tt("Archiviert"));
                  } catch (e) { toast && toast(tt(e.message), "err"); }
                }} />
              <BerichtGelesenZeile b={b} />
            </div>
          ))}
        </div>
      </div>}
    </section>
  );
}

/** Le formulaire lui-même — SANS état ni repository, pour que le banc le
 *  RENDE (react-dom/server) au lieu de lire son texte source : « le choix de
 *  la période existe » et « il n'y a pas de destinataire » sont des faits
 *  d'écran, ils se mesurent à l'écran. */
export function BerichtFormular({ f, patch, onSenden, onAbbrechen, toast, perioden = BERICHT_PERIODEN, onGoto = null }) {   // A-ersatz : `perioden` = les choix offerts (défaut : les deux, l objet d aujourd hui) ; un formulaire ouvert en tag garde ses deux choix
  const vorschau = { periode: f.periode,
    datum: f.periode === "woche" ? montagVon(f.datum) : f.datum };
  const pi = berichtPeriode(vorschau);
  // Changer de période ne perd pas la date saisie : on la ramène seulement à
  // son lundi quand on passe à la semaine.
  const waehle = (p) => patch({ periode: p,
    datum: p === "woche" ? (montagVon(f.datum) || montagVon(isoDay(new Date()))) : f.datum });
  // 05.09.2026 — LA PIÈCE JOINTE passe par la porte de fichiers de la maison
  // AVANT que le rapport parte : si le binaire ne s'enregistre pas, `saveFile`
  // le DIT (il relit ce qu'il vient d'écrire) et rien n'est attaché — jamais
  // une référence vers un fichier qui n'existe pas.
  const anlageRef = useRef(null);
  const anlageWaehlen = async (ev) => {
    const d = ev.target.files && ev.target.files[0];
    ev.target.value = "";
    if (!d) return;
    try {
      const pf = await prepFile(d, 1600);
      const fid = uid();
      await saveFile(fid, pf);
      // BUGS-947 S193-5 — DEUX PIECES, UNE SEULE GARDEE. La liste etait batie
      // sur le `f.anlagen` CAPTURE au rendu qui a fabrique ce gestionnaire :
      // une seconde piece choisie pendant que la premiere s'enregistre repart
      // de la liste d'AVANT et l'ecrase. Le fichier etait bien enregistre —
      // seul le rapport l'oubliait. On lit l'etat COURANT au moment d'ecrire.
      patch((x) => ({ anlagen: [...((x && x.anlagen) || []),
        { dateiId: fid, dateiName: pf.name, typ: pf.type || null,
          groesse: pf.data ? pf.data.length : null }] }));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return (
    <div className="kf-item blau">
      <div className="kf-item-h">
        {/* La section porte déjà « BERICHT AN DIE LEITUNG » : la carte n'a pas
            à la répéter — elle dit CE QU'ELLE COUVRE, à droite, en chips. */}
        <b className="kf-item-t">📤 {tt("Bericht")}</b>
        <span className="grow" />
        {/* `status={false}` : un rapport qu'on est en train d'écrire n'a pas
            encore d'état — « Neu » y serait un mensonge d'écran. */}
        <BerichtChips b={vorschau} status={false} />
      </div>
      <div className="fp-form">
        <div>
          <span className="lbl">{tt("Zeitraum")} *</span>
          {perioden.length > 1 ? <div className="seg2 no-print">
            {perioden.map((p) => (
              <button key={p} type="button" className={f.periode === p ? "on" : ""}
                onClick={() => waehle(p)}>
                {p === "tag" ? "☀ " + tt("Tagesbericht") : "🗓 " + tt("Wochenbericht")}
              </button>
            ))}
          </div> : <span className={"kf-chip " + (perioden[0] === "tag" ? "blau" : "grau")}>{perioden[0] === "tag" ? "☀ " + tt("Tagesbericht") : "🗓 " + tt("Wochenbericht")}</span>}{!perioden.includes("tag") && <div className="hint">{tt("Deinen Tagesbericht schreibst du jetzt in „Mein Tagesbericht“.")}{onGoto ? <>{" "}<button type="button" className="btn-ghost sm no-print" onClick={() => onGoto(TAGESBERICHT_ANSICHT)}>{tt("Zu „Mein Tagesbericht“")}</button></> : null}</div>}
        </div>
        {/* `inp` NU, et pas `inp w-zeit` : `.datum-anzeige` (styles.js l.4022)
            vit entre `left:12px` et `right:40px` avec une ellipse, et
            `w-zeit` vaut 8ch + 24px — « Fr., 04.09.2026 » y serait tronqué à
            « F… ». Toutes les dates de la maison passent par `inp` seul, dans
            une colonne `.fp-form` de 220 px au minimum. */}
        {/* « Tag » et « Woche » : les deux mots que ZieleTab emploie déjà pour
            la même question — le hint dessous porte la règle du lundi. */}
        <label className="lbl">{f.periode === "tag" ? tt("Tag") : tt("Woche")} *
          <DatumFeld className="inp" value={f.datum}
            onChange={(e) => patch({ datum: f.periode === "woche"
              ? (montagVon(e.target.value) || e.target.value) : e.target.value })} /></label>
        <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Titel")} *
          <input className="inp" value={f.titel} onChange={(e) => patch({ titel: e.target.value })}
            placeholder={f.periode === "tag"
              ? tt("z. B. Lage des Tages — alles im Plan")
              : tt("z. B. Lage der Woche — alles im Plan")} /></label>
        <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Text")}
          <textarea className="inp ta" rows={3} value={f.text} onChange={(e) => patch({ text: e.target.value })} /></label>
        {/* 29.09.2026 (D3) — LES DEUX CHAMPS NEUFS, facultatifs et nommés.
            Vides, ils n'écrivent rien : le lecteur dira « nicht angegeben »,
            et non un chantier deviné. */}
        <label className="lbl" data-anker="bericht-form-baustelle">{tt("Baustelle des Berichts")}
          <input className="inp" value={f.baustelle || ""}
            onChange={(e) => patch({ baustelle: e.target.value })} /></label>
        <label className="lbl" data-anker="bericht-form-schicht">{tt("Schicht des Berichts (SID)")}
          <input className="inp" value={f.sid || ""}
            onChange={(e) => patch({ sid: e.target.value })} /></label>
      </div>
      <div className="hint">{f.periode === "woche"
        ? tt("Wochenbericht: Das Datum wird auf den Montag der gewählten Woche gesetzt.")
        : tt("Tagesbericht: der Tag, über den berichtet wird.")} · {pi.zeitraum}</div>
      {/* ------------------------------------------------------------
          05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — « tous les Berichte doivent
          pouvoir porter un Anlage (on doit pouvoir uploader un document)
          lorsqu'un profil envoie un Bericht au GF, à l'Admin ou au Teamleiter ».
          Le fichier passe par la PORTE DE FICHIERS de la maison
          (`prepFile` → `saveFile` : compression, plafond de taille, index de
          sauvegarde) au moment du choix — comme l'Aushang du Schwarzes Brett.
          Le formulaire ne garde que la RÉFÉRENCE. Plusieurs pièces sont
          permises : une Lage de semaine s'accompagne souvent d'un tableau ET
          d'une photo.
          ------------------------------------------------------------ */}
      <div className="kf-item-z koo-wrap no-print">
        {(f.anlagen || []).map((a) => (
          <span key={a.dateiId} className="kf-chip grau">📎 {a.dateiName}
            <button aria-label={tt("Anhang entfernen")} className="linkbtn" title={tt("Anhang entfernen")}
              onClick={() => patch({ anlagen: (f.anlagen || []).filter((x) => x.dateiId !== a.dateiId) })}> ✕</button>
          </span>
        ))}
        <button className="btn-ghost sm" data-testid="bericht-anlage-waehlen"
          onClick={() => anlageRef.current && anlageRef.current.click()}>
          📎 {tt("Datei anhängen")}
        </button>
        <input ref={anlageRef} type="file" accept="image/*,application/pdf"
          style={{ display: "none" }} onChange={anlageWaehlen} />
      </div>
      <div className="kf-lt-akt" style={{ marginTop: 8 }}>
        <button className="btn-prim fp-einst-btn" onClick={onSenden}>{tt("Senden")}</button>
        <button className="btn-ghost sm" onClick={onAbbrechen}>{tt("Abbrechen")}</button>
      </div>
    </div>
  );
}
const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : "—");

// ---------- Auto-Vorschläge live (mêmes anomalies que le cockpit Teamleiter) ----------
function useVorschlaege({ drole, week, lnState, mitarbeiter, todos }) { const rechnungFehlt = useRechnungFehlt(), lt = useLeitstand({ enabled: true }), vw = useVerwaltung(), ub = useUnbestaetigt(week, {}), dokumente = useLnDokumente(liestLnDokumente(drole));   // C2-UEBUNG M4 : la liste de la file ; null = clé éteinte
  return useMemo(() => vorschlaegeAus({ lt, vw, ub, week, lnState, dokumente, mitarbeiter, rechnungFehlt, drole, todos }), [lt.anfragen, vw.maDokumente, vw.dokumentTypen, week, lnState, dokumente, mitarbeiter, ub.zeilen, drole, todos, rechnungFehlt]);   // eslint-disable-line react-hooks/exhaustive-deps -- les mêmes sources qu'hier : `lt`, `vw` et `ub` changent d'objet à chaque rendu
}
// 25.12.2026 (ZWILLING-SMART-4) : le calcul seul, pur ; écran et Wily (todo/vorschlaege.js) lisent la même liste.
export function vorschlaegeAus({ lt, vw, ub, week, lnState, dokumente = null, mitarbeiter, rechnungFehlt, drole, todos, jetzt = new Date() }) {
    const anfragen = lt.anfragen || [];
    // n154 : chaque anomalie transporte la DATE DE SON EVENEMENT. Sans elle,
    // `autoTodos` ne pouvait ancrer ses echeances que sur `now` — donc elles
    // poursuivaient l observateur et rien ne devenait jamais en retard.
    const belegeFehlen = anfragen.filter((a) => a.status !== "eingereicht" && belegFehlt(a))
      .map((a) => ({ id: a.id, mitarbeiter: a.mitarbeiter || a.name,
        datum: a.createdAt || a.datum || null }));
    const sperrt = ablaufSperrtFrage(vw, mitarbeiter || [], jetzt); const dokAblauf = laeuftAbListe(vw.maDokumente, vw.dokumentTypen, mitarbeiter || [])
      .map((d) => ({ maName: d.maName, typ: d.typName, refId: d.id, tage: d.tage,
        // n154 : la date de peremption etait DEJA la (`ablaufAm`), le
        // producteur ne transmettait que le nombre de jours restants — donc
        // l echeance se recalculait a chaque rendu au lieu d etre fixe.
        ablauf: d.ablaufAm || null,
        abgelaufen: d.status === "abgelaufen", ...(d.status === "abgelaufen" ? { sperrt: sperrt(d) } : {}) }));
    const lnListe = week ? lnManagementListe(week, lnState || {}, null, dokumente, jetzt) : [];
    const lnOffen = arbeitsliste(lnListe).filter((e) => e.needsLn && e.lnStand !== "kommt")   // S5 23.12 : pas d'Aufgabe pour une Schicht qui n'est pas finie
      // n154 : `dd` est le JOUR DE LA SCHICHT, deja calcule par
      // `lnManagementListe`. Il suffisait de le passer.
      .map((e) => ({ baustelle: e.title, key: e.key, id: e.key, datum: e.dd || null }));
    const cl = (x) => String(x || "").trim();
    // Rechnung fehlt : Baustelle active dieser Woche ohne RE-Haken/Rechnungs-Nr.
    const rechnungOffen = [];
    if (week) (week.blocks || []).forEach((b, bi) => {
      const titel = (b.titles || []).find(Boolean) || "";
      const aktiv = (b.days || []).some((d) => cl(d && d.uhrzeit) || cl(d && d.kunde) || cl(d && d.anr));
      const hatRe = cl(b.rechnr) || (b.days || []).some((d) => String(d && d.re) === "X");
      // n154 : la facture est due APRES les travaux — on ancre sur le
      // DERNIER jour actif du chantier cette semaine.
      let letzterTag = null;
      (b.days || []).forEach((d, di) => {
        if (cl(d && d.uhrzeit) || cl(d && d.kunde) || cl(d && d.anr)) letzterTag = di;
      });
      if (titel && aktiv && !hatRe) rechnungOffen.push({ baustelle: titel,
        key: `${week.tag}|${bi}`,
        datum: letzterTag == null ? null : dayDate(week.monday, letzterTag) });
    });
    // Anfrage Kraftstoff eingereicht (wartet auf Bearbeitung).
    const anfrageOffen = anfragen.filter((a) => a.status === "eingereicht")
      .map((a) => ({ id: a.id, mitarbeiter: a.mitarbeiter || a.name,
        datum: a.createdAt || a.datum || null }));
    // Anomalie de coût : Tankbeleg deutlich unter dem gesendeten Betrag.
    const kostenAnomalie = anfragen.filter((a) => a.beleg && a.beleg.belegBetrag != null
      && a.beleg.betragGesendet != null && (a.beleg.belegBetrag - a.beleg.betragGesendet) <= -20)
      .map((a) => ({ id: a.beleg.id, titel: kostenAnomalieTitel(a),
        datum: a.beleg.datum || a.beleg.createdAt || a.createdAt || null,
        beschreibung: "Beleg deutlich unter dem gesendeten Betrag — prüfen." }));
    // n154 : deplie les Schichten non confirmees en liste DATEE. Une seule
    // proposition en sortira (voir autoTodos), mais ancree sur la plus
    // proche des Schichten concernees.
    const unbestDatiert = [];
    for (const z of (ub.zeilen || [])) {
      for (const e of [...(z.offen || []), ...(z.pendeln || []), ...(z.geaendert || [])]) {
        const d = e && e.monday != null && e.tag != null ? dayDate(e.monday, e.tag) : null;
        unbestDatiert.push({ name: z.name, datum: d });
      }
    }
    const drafts = autoTodos({
      lnOffen, belegeFehlen, dokAblauf,
      rechnungOffen: rechnungFehlt === null ? rechnungOffen : rechnungFehltFuerTodo(rechnungFehlt), anfrageOffen, kostenAnomalie,
      // n154, le cas le plus lourd : c etait un NOMBRE (`ub.badge`), donc il
      // n existait AUCUNE date a laquelle s ancrer. Or confirmer une Schicht
      // n a de sens qu AVANT qu elle ait lieu. `ub.zeilen` porte deja les
      // Einsatze eux-memes — il suffisait de les deplier.
      schichtUnbestaetigt: unbestDatiert,
    }, jetzt);
    return neueVorschlaege(vorschlaegeFuer(vorratRuheVorschlaege(drafts), drole), todos || []);   // C4 : sans les 5 familles qui doublent la file
  // n154 : `ub.badge` a quitte cette liste avec son usage — la source est
// desormais `ub.zeilen`, qui porte les Einsatze et donc leurs dates.
//
}

// ============================================================
//  Fil de messages d'une tâche
// ============================================================
function Nachrichten({ t, wer, onSend }) {
  const [text, setText] = useState("");
  const liste = t.nachrichten || [];
  // BUGS-947 S193-6 — LE MESSAGE PERDU AVEC SON BROUILLON. `onSend` est le
  // `wrap()` de la carte : il attrape l'erreur, montre un toast et resout.
  // `await` rendait donc toujours la main, et `setText("")` effacait le texte
  // qu'on venait d'ecrire — meme quand la porte avait refuse. L'homme voyait
  // un toast rouge et un champ vide : son message n'existait plus nulle part,
  // et il devait le retaper de memoire. `wrap` rend desormais son verdict,
  // et on ne vide le champ que sur un envoi reussi.
  const send = async () => {
    if (!text.trim()) return;
    if (await onSend({ id: t.id, von: wer, text }) === false) return;
    setText("");
  };
  return (
    <div className="td-thread">
      {liste.map((n) => (
        <div key={n.id} className="td-msg">
          <b>{rolleLabel(n.von)}:</b> <span>{n.text}</span>
          <em className="fns"> · {tagLbl(n.ts)}</em>
        </div>
      ))}
      <div className="td-msg-in no-print">
        <input className="inp" data-anker="todo.koordination.todo-nachricht" data-koordination-key={t.id} placeholder={tt("Nachricht an den/die Auftraggeber:in …")} aria-label={tt("Nachricht an den/die Auftraggeber:in …")}
          value={text} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") send(); }} />
        <button className="btn-ghost sm" onClick={send} data-anker="todo.koordination.todo-nachricht-senden" data-koordination-key={t.id}>{tt("Senden")}</button>
      </div>
    </div>
  );
}

// ============================================================
//  03.09.2026 — LA CORBEILLE DES AUFGABEN DEMANDE AVANT D'EFFACER.
//
//  Elle supprimait en UN clic, sans un mot : le seul geste irréversible de
//  cet écran était aussi le seul qui ne posait aucune question. Et depuis le
//  renvoi #13 il ne s'arrête plus au bord de l'écran — `todoLoeschen`
//  (koordination/repository.js) prévient désormais le `zugewiesenVon` : un
//  pouce distrait n'efface plus seulement chez soi, il écrit chez quelqu'un
//  d'autre, et cette cloche-là ne se rattrape pas.
//
//  La boîte de la maison (`lib/frage.js`, décision du 10.08 : plus une seule
//  fenêtre système) est ici SANS `wort` : une tâche personnelle n'est ni un
//  Werksreset ni une Baustelle, faire taper « LÖSCHEN » pour une ligne qu'on
//  s'est donnée à soi-même serait une brimade. Ce qui manquait n'était pas
//  une épreuve, c'était la question.
//
//  Le geste vit ICI, exporté et non dans le `onClick`, parce que la règle
//  « sans OUI, rien n'est supprimé » doit pouvoir être MISE À L'ÉPREUVE :
//  `loeschen` n'est atteint qu'après une réponse vraie, et le banc du module
//  monte un hôte qui répond non pour le vérifier.
// ============================================================
export async function aufgabeLoeschenMitFrage(t, loeschen) {
  const a = await frage({
    titel: tt("Wirklich löschen?"),
    // La tâche est NOMMÉE : une confirmation qui ne dit pas ce qu'elle
    // efface ne protège rien (n°124).
    text: (t && t.titel) || "",
    details: tt("Die Aufgabe wird endgültig entfernt.")
      // La cloche du renvoi #13 n'est annoncée que s'il y a quelqu'un à
      // prévenir — exactement la condition du dépôt.
      + (t && t.zugewiesenVon ? "\n" + tt("Der/die Auftraggeber:in wird über die Löschung benachrichtigt.") : ""),
    okLabel: tt("OK, löschen"),
    // 23.09.2026 (Gate Sweep ⑤) — le MOTIF, que la porte exige désormais :
    // une délégation détruite se relit, et le délégant prévenu doit pouvoir
    // lire pourquoi. Avec `eingabe`, la boîte répond `{ ok, text }`.
    eingabe: { label: tt("Grund der Löschung (Pflicht)"), pflicht: true },
  });
  if (!a || !a.ok) return false;
  await loeschen(a.text);
  return true;
}

// ============================================================
//  Le DÉTAIL d'une tâche — tout ce qui a été écrit pour elle.
//
//  05.09.2026 · PROPRIETAIRE : « quand on clique sur les Aufgaben qui sont
//  zugewiesen, ça doit s'ouvrir pour qu'on voie le détail de TOUT ce qui a été
//  écrit pour l'Aufgabe ».
//
//  Exporté, et séparé de la carte, pour une raison de mesure : la maison rend
//  ses composants en STATIQUE au banc (`renderToStaticMarkup`) — un état qui
//  ne s'atteint qu'après un clic ne se mesurerait pas. Ici l'état ouvert EST
//  un composant : le banc le rend directement.
//
//  RIEN N'EST INVENTÉ : chaque ligne ne paraît que si le magasin la porte ;
//  une tâche nue le DIT au lieu de laisser un trou. Les sous-tâches (Bloc 26)
//  n'avaient jusqu'ici aucune surface — elles se LISENT ici, elles ne se
//  cochent pas : cocher serait une écriture que personne n'a demandée.
// ============================================================
export function AufgabeDetail({ t, td, wer, toast }) {
  const st = statusInfo(t.status);
  const q = quelleInfo(t.quelle);
  const ueber = istUeberfaellig(t);
  // BUGS-947 S193-6 — `wrap` RENDAIT `undefined` DANS LES DEUX CAS, donc
  // aucun appelant ne pouvait savoir si la porte avait ecrit. Il rend son
  // verdict : true si l'ecriture est passee, false si elle a ete refusee.
  const wrap = async (fn, ok) => {
    try { await fn(); toast && toast("✓ " + tt(ok)); return true; }
    catch (e) { toast && toast(tt(e.message), "err"); return false; }
  };
  return (
    <div className="td-detail">
      <dl className="td-detail-dl">
        {t.beschreibung
          ? (<><dt>{tt("Beschreibung")}</dt><dd className="td-detail-text">{t.beschreibung}</dd></>)
          : (<><dt>{tt("Beschreibung")}</dt><dd className="fns">{tt("Keine Beschreibung hinterlegt.")}</dd></>)}
        {t.zugewiesenVon && (<><dt>{tt("Zugewiesen von")}</dt><dd>{rolleLabel(t.zugewiesenVon)}</dd></>)}
        {t.gesetztVon && t.gesetztVon !== t.zugewiesenVon && (<><dt>{tt("Gesetzt von")}</dt><dd>{rolleLabel(t.gesetztVon)}</dd></>)}
        {(t.besitzerName || t.besitzerRolle) && (<><dt>{tt("Zuständig")}</dt><dd>{t.besitzerName || rolleLabel(t.besitzerRolle)}</dd></>)}
        <dt>{tt("Priorität")}</dt><dd>{tt(prioInfo(t.prioritaet).label)}</dd>
        <dt>{tt("Status")}</dt><dd>{tt(st.label)}{ueber ? " · ⏰ " + tt("überfällig") : ""}</dd>
        {t.deadline && (<><dt>{tt("Frist")}</dt><dd>{tagLbl(t.deadline)}</dd></>)}
        {/* Décision 22 : c'est l'échéance ACCEPTÉE qui est opposable — les deux
            sont montrées, pour qu'on voie laquelle compte. */}
        {t.organisationStatus && (<><dt>{tt("Organisation")}</dt>
          <dd>{tt(t.organisationStatus)}{t.organisationDeadline ? " · " + tagLbl(t.organisationDeadline) : ""}
            {t.organisationStatus === "akzeptiert" && t.organisationDeadline
              ? <span className="fns"> — {tt("gilt für die Frist")}</span> : null}</dd></>)}
        {t.nachbesserung && (<><dt>{tt("Nachzubessern")}</dt><dd className="td-detail-text">{t.nachbesserung}</dd></>)}
        {Array.isArray(t.mitwirkende) && t.mitwirkende.length > 0 &&
          (<><dt>{tt("Mitwirkende")}</dt><dd>{t.mitwirkende.map((m) => (m && (m.name || rolleLabel(m.rolle))) || m).filter(Boolean).join(" · ")}</dd></>)}
        {t.vorschlagKey && (<><dt>{tt("Quelle")}</dt><dd className="fns">{tt(q.label)} · {t.vorschlagKey}</dd></>)}
        {t.updatedAt && (<><dt>{tt("Zuletzt geändert")}</dt><dd>{tagLbl(t.updatedAt)}</dd></>)}
      </dl>
      {Array.isArray(t.unteraufgaben) && t.unteraufgaben.length > 0 && (
        <div className="td-detail-sub">
          <span className="fns">{tt("Teilaufgaben")}</span>
          <ul>{t.unteraufgaben.map((u, i) => (
            <li key={(u && u.id) || i}>{(u && u.erledigt) ? "☑ " : "☐ "}{(u && (u.titel || u.text)) || String(u)}</li>))}</ul>
        </div>)}
      <Nachrichten t={t} wer={wer && wer.rolle} onSend={(a) => wrap(() => td.todoNachricht(a), "Nachricht gesendet")} />
    </div>
  );
}

// ============================================================
//  Carte d'une tâche
// ============================================================
/** La carte d'une tâche, côté PORTEUR. Exportée depuis le 04.09 (20 h 00) pour
 *  que le banc la RENDE : « la consigne de nachbesserung est sous les yeux du
 *  porteur » est une promesse d'écran, elle se mesure à l'écran. Elle reçoit
 *  déjà tout par props — rien à monter. */
export function AufgabeKarte({ t, td, wer, toast }) {
  // ------------------------------------------------------------
  //  BUGS-947 S193-8 — LE CHAMP DE DATE NE SUIVAIT PAS LA TACHE.
  //
  //  `useState` ne lit son argument QU'AU MONTAGE. Quand le demandeur accepte
  //  l'organisation proposee, ou qu'il deplace sa propre echeance, la carte se
  //  rerend avec la tache NEUVE — et ce champ gardait la date du premier
  //  rendu. Le porteur relisait donc une echeance perimee ; pire, un
  //  « An Auftraggeber:in melden » la reproposait telle quelle et ecrasait la
  //  date acceptee par l'ancienne.
  //
  //  Le champ reste MODIFIABLE : on ne le remet en phase que quand la tache
  //  change de date, jamais pendant la frappe. L'ajustement se fait PENDANT le
  //  rendu — le patron documente de React pour « un etat derive d'une prop qui
  //  change » — et non dans un effet : un `setState` dans un effet declenche
  //  un second rendu en cascade, ce que la regle `react-hooks/set-state-in-effect`
  //  de la maison refuse (meme idiome que `DispoChatFaeden`, l.101).
  // ------------------------------------------------------------
  const fristAusTodo = t.organisationDeadline ? isoDay(new Date(t.organisationDeadline))
    : (t.deadline ? isoDay(new Date(t.deadline)) : "");
  const [orgDeadline, setOrgDeadline] = useState(fristAusTodo);
  const [letzteFrist, setLetzteFrist] = useState(fristAusTodo);
  if (fristAusTodo !== letzteFrist) {
    setLetzteFrist(fristAusTodo);
    setOrgDeadline(fristAusTodo);
  }
  const [threadOpen, setThreadOpen] = useState(false);
  // ============================================================
  //  05.09.2026 · PROPRIETAIRE — « quand on clique sur les Aufgaben qui sont
  //  zugewiesen, ça doit s'ouvrir pour qu'on voie le détail de TOUT ce qui a
  //  été écrit pour l'Aufgabe ».
  //
  //  Ce que la carte montrait : le titre, deux chips, une ligne de méta, la
  //  description. Ce qu'elle taisait : qui a donné la tâche et quand, les
  //  co-porteurs, les sous-tâches (elles vivent dans le magasin depuis le
  //  Bloc 26 et n'avaient AUCUNE surface), les deux échéances côte à côte —
  //  celle du demandeur et celle qui a été acceptée (décision 22) —, le motif
  //  de renvoi, et le fil des messages qu'il fallait aller chercher.
  //
  //  Le détail s'OUVRE, il ne remplace rien : tout ce qui était visible le
  //  reste, et l'en-tête devient le bouton qui déplie. Les messages s'ouvrent
  //  avec le détail (c'est « tout ce qui a été écrit »), et le bouton
  //  « Nachrichten » continue de fonctionner seul pour qui ne veut que le fil.
  // ============================================================
  const [detailOffen, setDetailOffen] = useState(false);
  const st = statusInfo(t.status);
  const q = quelleInfo(t.quelle);
  const ueber = istUeberfaellig(t);
  // BUGS-947 S193-6 — `wrap` RENDAIT `undefined` DANS LES DEUX CAS, donc
  // aucun appelant ne pouvait savoir si la porte avait ecrit. Il rend son
  // verdict : true si l'ecriture est passee, false si elle a ete refusee.
  const wrap = async (fn, ok) => {
    try { await fn(); toast && toast("✓ " + tt(ok)); return true; }
    catch (e) { toast && toast(tt(e.message), "err"); return false; }
  };
  const zugewiesen = t.quelle === "zugewiesen";
  const abgeschlossen = ["geprueft", "storniert", "verworfen"].includes(t.status);
  const anzahlMsg = (t.nachrichten || []).length;
  return (
    <div className={"kf-item " + st.farbe}>
      <div className="kf-item-h td-karte-h" role="button" tabIndex={0}
        aria-expanded={detailOffen} aria-label={(t.titel || "") + " — " + tt("Details")}
        onClick={() => setDetailOffen((o) => !o)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setDetailOffen((o) => !o); } }}>
        <b className="kf-item-t"><TodoIc e={q.ic} />{t.titel}</b>
        <span className="grow" />
        <span className={"kf-chip " + prioInfo(t.prioritaet).farbe}>{tt(prioInfo(t.prioritaet).label)}</span>
        <span className={"kf-chip " + st.farbe}>{tt(st.label)}</span>
        {ueber && <span className="kf-chip rot"><TodoIc e="⏰" />{tt("überfällig")}</span>}
        <span className="td-karte-caret" aria-hidden="true">{detailOffen ? "▾" : "›"}</span>
      </div>
      <div className="kf-item-z">
        <span><TodoIc e={q.ic} />{tt(q.label)}{t.zugewiesenVon ? " · " + tt("von") + " " + rolleLabel(t.zugewiesenVon) : ""}</span>
        {t.deadline && <span><TodoIc e="📅" />{tt("bis")} {tagLbl(t.deadline)}</span>}
        {t.organisationStatus &&
          <span><TodoIc e="🗂" />{tt("Organisation")}: {tt(t.organisationStatus)}{t.organisationDeadline ? ` (${tagLbl(t.organisationDeadline)})` : ""}</span>}
      </div>
      {t.beschreibung && <div className="kf-item-g">{t.beschreibung}</div>}

      {detailOffen && <AufgabeDetail t={t} td={td} wer={wer} toast={toast} />}


      {/* 04.09.2026 (20 h 00) · PROPRIETAIRE — « le même cycle de suivi » pour une
          Aufgabe. La tâche est REVENUE : celui qui l'a donnée l'a jugée
          insuffisante et a écrit ce qui manque. Sans cette ligne, le porteur
          verrait sa tâche redevenue ouverte sans savoir pourquoi — le tort que
          « Wieder öffnen » causait tout seul jusqu'à ce soir. */}
      {t.status === "unzureichend" && t.nachbesserung &&
        <div className="hint orange">↩ {tt("Nachzubessern")}: {t.nachbesserung}</div>}
      {/* 29.09.2026 — D2 : le porteur lit POURQUOI sa tâche est arrêtée. */}
      {t.status === "blockiert" && t.blockGrund &&
        <div className="hint orange">⛔ {tt("Blockiert weil")}: {t.blockGrund}</div>}

      {/* Consigne explicite au profil destinataire (Wortlaut 18.07) */}
      {organisationMoeglich(t) && !t.organisationStatus &&
        <div className="hint" style={{ margin: "6px 0", borderLeft: "3px solid #B45A1B", background: "rgba(180,90,27,.08)" }}>
          <TodoIc e="📌" />{tt("Dir wurde diese Aufgabe zugewiesen. Bitte schlage eine Organisation vor (wie & bis wann) und halte die Frist ein.")}
        </div>}

      {/* Réponse à une tâche assignée : proposer une organisation (Deadline) */}
      {organisationMoeglich(t) &&
        <div className="td-org no-print">
          <span className="fns">{t.organisationStatus === "vorgeschlagen" ? tt("Organisation aktualisieren") : tt("Organisation vorschlagen")}:</span>
          <DatumFeld className="inp" value={orgDeadline} onChange={(e) => setOrgDeadline(e.target.value)} data-anker="todo.koordination.todo-organisation-frist" data-koordination-key={t.id} />
          <button className="btn-ghost sm" data-anker="todo.koordination.todo-organisation" data-koordination-key={t.id} onClick={() => wrap(
            () => td.todoOrganisation({ id: t.id, organisationDeadline: orgDeadline ? new Date(orgDeadline).toISOString() : null }),
            "Organisation vorgeschlagen — Auftraggeber:in benachrichtigt")}>
            📤 {tt("An Auftraggeber:in melden")}</button>
        </div>}

      <div className="kf-lt-akt no-print">
        {/* R3.3 — une tâche close (geprüft, storniert, verworfen) n'offre plus
            « In Arbeit » / « Erledigt » au porteur : la même règle que la ligne
            du Teamleiter (TeamleiterBereich, AufgabeZeile). */}
        {t.status !== "in_arbeit" && t.status !== "erledigt" && !abgeschlossen &&
          <button className="btn-ghost sm" onClick={() => wrap(() => td.todoStatus({ id: t.id, status: "in_arbeit" }), "Aufgabe aktualisiert")}>▶ {tt("In Arbeit")}</button>}
        {/* 04.09.2026 (20 h 00) — « ERLEDIGT » EST UNE RÜCKMELDUNG. Le geste ne
            change pas de nom ni de place ; ce qui change, c'est qu'il PARLE :
            la porte prévient désormais celui qui a donné la tâche, et le
            `rolle` de la session lui dit qui rend compte (il refuse un service
            tiers). Le toast le dit aussi, sinon le porteur croirait avoir
            simplement coché une case. */}
        {t.status !== "erledigt" && !abgeschlossen && !(nurDiePerson(t) && wer.id !== t.besitzerId) &&
          <button className="btn-ghost sm" onClick={() => wrap(() => td.todoStatus({ id: t.id, status: "erledigt", rolle: wer.rolle, konto: wer.id || "" }),
            t.zugewiesenVon || t.gesetztVon ? "Erledigt gemeldet — der Auftraggeber prüft" : "Aufgabe erledigt")}>✓ {tt("Erledigt")}</button>}
        {t.status === "erledigt" &&
          <button className="btn-ghost sm" onClick={() => wrap(() => td.todoStatus({ id: t.id, status: "offen" }), "Aufgabe aktualisiert")}>↺ {tt("Wieder öffnen")}</button>}
        {(zugewiesen || anzahlMsg > 0) &&
          <button className="btn-ghost sm" onClick={() => setThreadOpen((o) => !o)}>💬 {tt("Nachrichten")}{anzahlMsg > 0 ? ` (${anzahlMsg})` : ""}</button>}
        {/* 03.09.2026 — LA CORBEILLE NE DEMANDAIT RIEN (voir
            `aufgabeLoeschenMitFrage` plus haut). La question passe par la
            boîte de la maison ; sans un OUI, `td.todoLoeschen` n'est jamais
            appelé — et aucun toast ne ment sur une suppression. */}
        {t.quelle === "selbst" &&
          <button className="linkbtn" title={tt("Aufgabe löschen")} aria-label={tt("Aufgabe löschen")} data-anker="todo.koordination.todo-loeschen" data-koordination-key={t.id} onClick={() => aufgabeLoeschenMitFrage(t, (grund) => wrap(() => td.todoLoeschen(t.id, grund), "Aufgabe gelöscht"))}>🗑</button>}
      </div>
      {/* Le fil seul, pour qui n'ouvre pas le détail — jamais deux fois. */}
      {threadOpen && !detailOffen && <Nachrichten t={t} wer={wer.rolle} onSend={(a) => wrap(() => td.todoNachricht(a), "Nachricht gesendet")} />}
    </div>
  );
}

// ============================================================
//  Formulaire « Selbst-Aufgabe »
// ============================================================
const LEER = { titel: "", beschreibung: "", prioritaet: "info", deadline: "" };
// « selbstTodo jette une RangeError nue sur une echeance illisible »
// (02.09.2026, agents) : le formulaire construisait la tache DANS le onClick,
// donc HORS du try/catch de `save` — l exception ne touchait jamais le toast,
// elle remontait nue au gestionnaire de clic. Le formulaire rend desormais sa
// SAISIE BRUTE ; c est `save` qui la lit, la valide et la construit, a
// l interieur du try. (`wer` n a donc plus a descendre jusqu ici.)
// BUGS-947 S194-3 — `toast` entre ici : l'echec d'une piece jointe doit se
// DIRE, et ce formulaire n'a pas d'autre surface pour le dire.
function SelbstFormular({ onSave, onClose, toast = null }) {
  const [f, setF] = useState(LEER);
  const patch = (p) => setF((x) => ({ ...x, ...p }));
  return (
    <div className="kf-item blau" style={{ marginBottom: 10 }}>
      <div className="kf-item-h"><b className="kf-item-t"><TodoIc e="✍" />{tt("Eigene Aufgabe")}</b></div>
      <div className="fp-form">
        <label className="lbl">{tt("Priorität")}
          <JosanWahl className="inp" value={f.prioritaet} onChange={(e) => patch({ prioritaet: e.target.value })}>
            {TODO_PRIO.map((p) => <option key={p} value={p}>{tt(prioInfo(p).label)}</option>)}
          </JosanWahl></label>
        <label className="lbl">{tt("Frist")}
          <DatumFeld className="inp" value={f.deadline} onChange={(e) => patch({ deadline: e.target.value })} /></label>
        <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Titel")} *
          <input className="inp" value={f.titel} onChange={(e) => patch({ titel: e.target.value })} /></label>
        <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Beschreibung")}
          <textarea className="inp ta" rows={2} value={f.beschreibung} onChange={(e) => patch({ beschreibung: e.target.value })} /></label>
        {/* Cahier §13 (Bloc 5.2) : une tâche porte ses pièces jointes. */}
        <label className="lbl" style={{ gridColumn: "1 / -1" }}>{tt("Anhang (optional)")}
          <input className="inp" type="file" accept="image/*,application/pdf"
            // BUGS-947 S194-3 — TROIS MANQUES SUR UN SEUL CHAMP, ET LE MEME
            // QU'EN S142-4 cote Teamleiter. ① aucun filet autour de `prepFile`
            // et `saveFile` : un fichier illisible, un quota depasse, et le
            // rejet partait non capture, sans un mot a l'ecran. ② la liste
            // etait batie sur le `f.dateien` CAPTURE au rendu, donc deux
            // fichiers choisis coup sur coup se perdaient l'un l'autre.
            // ③ le champ ne se vidait pas : apres un echec, rechoisir LE MEME
            // fichier ne declenchait aucun `change`, et le second essai ne
            // partait jamais.
            onChange={async (e) => {
              const feld = e.target;
              const file = feld.files && feld.files[0];
              if (!file) return;
              try {
                const { prepFile, saveFile } = await import("../../../lib/files.js");
                const bereit = await prepFile(file, 1400);
                const id = "todo-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
                await saveFile(id, bereit);
                setF((x) => ({ ...x, dateien: [...((x && x.dateien) || []), { dateiId: id, name: file.name }] }));
              } catch (err) {
                toast && toast(tt(err && err.message ? err.message : "Datei ist leer"), "err");
              } finally { feld.value = ""; }
            }} />
          {(f.dateien || []).map((d) => <span key={d.dateiId} className="wchip slate" style={{ marginRight: 4 }}>📎 {d.name}</span>)}</label>
      </div>
      <div className="kf-lt-akt" style={{ marginTop: 8 }}>
        <button className="btn-prim fp-einst-btn" onClick={() => onSave(f)}>{tt("Hinzufügen")}</button>
        <button className="btn-ghost sm" onClick={onClose}>{tt("Abbrechen")}</button>
      </div>
    </div>
  );
}


// ============================================================
//  Écran
// ============================================================
export default function TodoEcke({ drole, kontoId, toast, week, lnState, mitarbeiter, data = null, tagesberichtHaupt = false, onGoto = null }) { const tbErsatz = useBerichtErsatz(tagesberichtHaupt, onGoto); const ablaufHier = todoAblaufZeigen({ haupt: tagesberichtHaupt, ablaufAn: tagesberichtAblaufAn() });   /* M3-AS point 2 : profil secondaire -> "Meine Ablauf-Schritte" ici (AUS : faux) */   // GF-20 : `data` (semaines + Stammdaten) pour les chiffres de la tuile ; A-ersatz : tagesberichtHaupt / onGoto posés par la coque (docs/tagesbericht/AERSATZ-APP-PATCH.md), absents = aucun remplacement
  const wer = useMemo(() => ({ rolle: drole, id: kontoId || null }), [drole, kontoId]);
  const td = useMeineTodos(wer);
  const vorschlaege = useVorschlaege({ drole, week, lnState, mitarbeiter, todos: td.alleTodos });
  // Wortlaut 18.07 : trois Bereiche, trois questions différentes — ce qui
  // m'appartient, ce que je fais AUJOURD'HUI, ce sur quoi je m'engage.
  const [bereich, setBereich] = useState("meine");     // meine | tag | fristen
  const [ansicht, setAnsicht] = useState("kalender"); // kalender | liste
  const [form, setForm] = useState(false);
  const [monat, setMonat] = useState(() => ({ jahr: new Date().getFullYear(), monat: new Date().getMonth() }));
  const [selIso, setSelIso] = useState(null);

  const zus = todoZusammenfassung(td.meine);
  // BUGS-947 JOSAN-V2-F19 — LE COMMENTAIRE DISAIT VRAI, LE CODE NON.
  // « recalculée à chaque affichage, jamais mémorisée — sinon "aujourd'hui"
  // resterait celui de l'ouverture de l'onglet » : c'est exactement la
  // promesse, et les trois `useMemo` memorisaient pourtant leur `new Date()`
  // sous les seules deps `[td.meine]`. Un onglet laisse ouvert la nuit gardait
  // donc la journee de son ouverture, et les trois Bereiche repondaient avec
  // les comptes de la veille — « heute » d'hier, « uberfallig » d'hier.
  // On tient la promesse en la rendant VRAIE : ces trois calculs sont trois
  // filtres sur les taches du seul profil courant, ils ne coutent rien, et un
  // memo qui doit etre casse a chaque minuit n'en est pas un. Pas de clef de
  // jour a entretenir, pas de dep qui mente : on appelle.
  const zaehler = bereichZaehler(td.meine, new Date());
  const tagPlan = meinArbeitstag(td.meine, new Date());
  const fristen = offeneFristen(td.meine, new Date());
  const kal = todosKalender(td.meine, monat);   // MOD-TODO 8 : jamais mémorisé — sinon la case « heute » reste celle de l'ouverture de l'onglet (même tort que F19)
  const liste = useMemo(() => {
    if (bereich === "tag")
      return [...tagPlan.ueberfaellig, ...tagPlan.heute, ...tagPlan.ohneFrist];
    if (bereich === "fristen")
      return [...fristen.zuBeantworten, ...fristen.laufend];
    // BUGS-947 S194-4 — la case cliquee listait sur `t.deadline`, alors que la
    // grille RANGE sur `deadlineTag` (la Frist opposable, decision 22). Une
    // tache engagee au 21 et demandee pour le 22 s'affichait donc sur la case
    // du 21 et la case du 21, cliquee, ne rendait rien. Une seule autorite du
    // jour pour ranger et pour ouvrir.
    if (ansicht === "kalender" && selIso)
      return todosSortiert(td.meine.filter((t) => deadlineTag(t) === selIso));
    return todosSortiert(td.meine);
  }, [td.meine, ansicht, selIso, bereich, tagPlan, fristen]);

  // 23.09.2026 (Gate Sweep ⑦) — LA CLEF DE CET ENVOI. Frappée au premier
  // clic, gardée tant que l'envoi n'a pas réussi : un double clic repart
  // avec la MÊME clef et la porte rend la pièce déjà née ; après un succès
  // elle retombe, et le prochain formulaire est une pièce neuve.
  const rufRef = useRef(null);
  const ruf = () => (rufRef.current = rufRef.current
    || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));
  const save = async (f) => {
    try {
      // Meme defaut du 02.09.2026 : une echeance illisible (« 31.02.2026 »,
      // ce que rend un navigateur sans <input type=date>) ne doit ni jeter
      // une RangeError nue, ni disparaitre en silence. selbstTodo la lit
      // desormais sans jeter — elle deviendrait « pas de terme » — donc on
      // la REFUSE ici, dans le try, avec le message que la maison a deja.
      if (f.deadline && !deadlineTag({ deadline: f.deadline }))
        throw new Error("Bitte Datum wählen.");
      await td.todoSpeichern({ ...selbstTodo(f, wer), clientRequestId: ruf() });
      rufRef.current = null;
      toast && toast("✓ " + tt("Aufgabe hinzugefügt")); setForm(false);
    }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const uebernehmen = async (d) => {
    try { await td.vorschlagUebernehmen(d); toast && toast("✓ " + tt("Vorschlag übernommen")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };

  if (td.laedt) return <div className="hint">{tt("Wird geladen …")}</div>;

  return (
    <div data-anker="todos" className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🗒️")}</span>
          <span className="sec-t">
            {bereich === "tag" ? tt("MEIN ARBEITSTAG")
              : bereich === "fristen" ? tt("FRISTEN — MEINE ZUSAGEN")
                : tt("Meine Aufgaben")} — {rolleLabel(drole)}</span>
          <span className="grow" />
          {bereich === "meine" &&
            <div className="td-seg no-print">
              <button className={ansicht === "kalender" ? "on" : ""} onClick={() => setAnsicht("kalender")}><TodoIc e="📅" />{tt("Kalender")}</button>
              <button className={ansicht === "liste" ? "on" : ""} onClick={() => { setAnsicht("liste"); setSelIso(null); }}><TodoIc e="≣" />{tt("Liste")}</button>
            </div>}
          {!form && <button className="btn-ghost sm no-print" style={{ margin: "0 12px" }} onClick={() => setForm(true)}>＋ {tt("Aufgabe")}</button>}
        </div>
        <div className="sec-b">{ablaufHier ? <Suspense fallback={null}><MeineAblaufSchritte nurSchritte /></Suspense> : null}{/* M3-AS point 2 : mes etapes de chaine (tous mes profils) ; sans etape : rien */}
          {/* Wortlaut 18.07 : « un bereich où les profils organisent leur journée
              de travail .. un autre où ils fixent les Frist à leur aufgabe reçue
              et s'organisent jusqu'à erledigen la tâche ». */}
          <div className="seg2 wide no-print" style={{ marginBottom: 10 }}>
            <button className={bereich === "meine" ? "on" : ""} onClick={() => setBereich("meine")}>
              <TodoIc e="🗒" />{tt("Meine Aufgaben")}{zaehler.meine ? ` (${zaehler.meine})` : ""}</button>
            <button className={bereich === "tag" ? "on" : ""} onClick={() => { setBereich("tag"); setSelIso(null); }}>
              <TodoIc e="☀" />{tt("Mein Arbeitstag")}{zaehler.tag ? ` (${zaehler.tag})` : ""}</button>
            <button className={bereich === "fristen" ? "on" : ""} onClick={() => { setBereich("fristen"); setSelIso(null); }}>
              <TodoIc e="⏳" />{tt("Fristen")}{zaehler.fristen ? ` (${zaehler.fristen})` : ""}</button>
          </div>
          {bereich === "tag" && (
            <div className="hint" style={{ marginBottom: 8 }}>
              {tagPlan.ueberfaellig.length
                ? `⚠ ${tagPlan.ueberfaellig.length} ${tt("überfällig — zuerst diese.")} `
                : ""}
              {tt("Heute fällig")}: <b>{zahlOderStrich(tagPlan.heute.length)}</b>
              {tagPlan.ohneFrist.length ? ` · ${tagPlan.ohneFrist.length} ${tt("ohne Frist")}` : ""}
              {tagPlan.spaeter.length ? ` · ${tagPlan.spaeter.length} ${tt("später")}` : ""}
            </div>
          )}
          {bereich === "fristen" && (
            <div className="hint" style={{ marginBottom: 8 }}>
              {fristen.zuBeantworten.length
                ? <><TodoIc e="📌" />{`${fristen.zuBeantworten.length} ${tt("warten auf deine Zusage — jemand rechnet damit.")} `}</>
                : tt(oderLuecke("Keine offene Zusage.")) + " "}
              {fristen.laufend.length ? `${fristen.laufend.length} ${tt("laufend")}` : ""}
              {fristen.ueberfaellig.length
                ? ` · ⚠ ${fristen.ueberfaellig.length} ${tt("Zusage überschritten")}`
                : ""}
            </div>
          )}
          <div className="kf-lt-betraege" style={{ marginBottom: 10 }}>
            <div className="kf-lt-b frei"><span className="lbl" style={{ margin: 0 }}>{tt("offen")}</span><b>{zahlOderStrich(zus.offen, QUELLE.aufgaben)}</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("überfällig")}</span>
              <b style={{ color: zus.ueberfaellig ? "var(--st-gefahr)" : undefined }}>{zahlOderStrich(zus.ueberfaellig, QUELLE.aufgaben)}</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("kritisch")}</span><b>{zahlOderStrich(zus.kritisch, QUELLE.aufgaben)}</b></div>
            <div className="kf-lt-b"><span className="lbl" style={{ margin: 0 }}>{tt("erledigt")}</span><b>{zahlOderStrich(zus.erledigt, QUELLE.aufgaben)}</b></div>
          </div>
          {form && <SelbstFormular onSave={save} onClose={() => setForm(false)} toast={toast} />}
          {bereich === "meine" && ansicht === "kalender" &&
            <Kalender kal={kal} selIso={selIso} onPick={setSelIso}
              onNav={(delta) => { setMonat((m) => monatVerschieben(m.jahr, m.monat, delta)); setSelIso(null); }} />}
        </div>
      </section>

      {/* System-Vorschläge (auto-recensement) concernant ce profil */}
      {vorschlaege.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("🤖")}</span>
            <span className="sec-t">{tt("System-Vorschläge")} ({vorschlaege.length})</span></div>
          <div className="sec-b">
            <div className="hint">{tt("Automatisch aus Anomalien erkannt (LN · Belege · Dokumente · Bestätigungen). Übernehmen, um sie im Kalender zu verfolgen.")}</div>
            <div className="kf-liste" style={{ marginTop: 8 }}>
              {/* n154, seconde moitie. Corriger le CALCUL de l echeance ne
                  servait a rien tant que l ecran ne la montrait pas : une
                  proposition en retard ressemblait exactement a une autre,
                  et l escalade que le contrat demande — « elle ne meurt
                  jamais en silence » — n atteignait personne. C est la
                  famille du DECLENCHEUR MANQUANT (n153) : la regle est
                  juste, calculee, et rien ne l appelle quand le fait arrive.
                  Meme langage visuel que les vraies taches ci-dessus. */}
              {vorschlaege.map((d) => {
                const spaet = istUeberfaellig({ ...d, status: "offen" });
                return (
                <div key={d.vorschlagKey} className={"kf-item " + prioInfo(d.prioritaet).farbe}>
                  <div className="kf-item-h"><b className="kf-item-t"><TodoIc e="🤖" />{d.titel}</b>
                    <span className="grow" />
                    <span className={"kf-chip " + prioInfo(d.prioritaet).farbe}>{tt(prioInfo(d.prioritaet).label)}</span>
                    {spaet && <span className="kf-chip rot"><TodoIc e="⏰" />{tt("überfällig")}</span>}
                    <button className="btn-ghost sm no-print" onClick={() => uebernehmen(d)}>＋ {tt("Übernehmen")}</button>
                  </div>
                  {d.deadline &&
                    <div className="kf-item-z">
                      <span><TodoIc e="📅" />{tt("bis")} {tagLbl(d.deadline)}</span>
                      {/* Une echeance DEVINEE ne doit pas ressembler a une
                          echeance ancree — meme doctrine que `LAGE` (U0.3). */}
                      {d.fristAusEreignis === false &&
                        <span>≈ {tt("Frist geschätzt — kein Ereignisdatum")}</span>}
                    </div>}
                  {d.beschreibung && <div className="kf-item-g">{d.beschreibung}</div>}
                </div>);
              })}
            </div>
          </div>
        </section>}

      {/* 04.09.2026, 16 h 35 — Proprietaire : les Ziele que la Leitung fixe à CETTE
          Abteilung, en lecture. Sans condition de rôle : chaque profil y voit
          les siens, et rien que les siens (`z.rolle === drole`). Le verdict
          reste au Teamleiter — ce bloc n'écrit rien. */}
      <MeineZiele drole={drole} toast={toast} />
      {/* Audit 23.07 : PRODUCTEUR de Berichte — chaque Abteilung remonte sa
          Lage à la Leitung (vue GF « Berichte » n'avait que le seed démo). */}
      {/* 05.09.2026 — `kontoId` est le NOM de l'auteur au sens de la maison
          (l'adresse du compte) : il signe son rapport, et la porte lui rend
          les siens même s'il change d'Abteilung. */}
      <BerichtKachelKontext.Provider value={{ week, lnState, mitarbeiter, data }}><BerichtErsatzKontext.Provider value={tbErsatz}><BerichtBox drole={drole} toast={toast} akteur={kontoId || ""} /></BerichtErsatzKontext.Provider></BerichtKachelKontext.Provider>
      {/* Wortlaut #22 : TROIS zones — la JOURNÉE (heute + überfällig), les
          Aufgaben MIT FRIST (jusqu'à erledigen), puis le reste (ohne Frist). */}
      {(() => {
        const gefiltert = ansicht === "kalender" && selIso;
        const heuteIso = isoDay(new Date());
        // MOD-TODO 3 — une tâche close (geprüft, storniert, verworfen) n'est plus
        // « à faire aujourd'hui » : les bacs viennent de `aufgabenZonen` (logic.js).
        // BUGS-947 JOSAN-V2-F21 / S194-5 — les trois zones triaient sur
        // `t.deadline`, la date du DEMANDEUR, alors que tout le reste de
        // l'ecran (la grille, les compteurs, le retard) lit la Frist
        // OPPOSABLE (decision 22 : l'organisationDeadline acceptee gagne).
        // Une tache demandee pour le 22 et engagee au 21 tombait donc dans
        // « MIT FRIST » le 21 pendant que la pastille la disait deja du jour.
        // Meme correction que pour le calendrier : une seule autorite du jour,
        // `deadlineTag`, qui rend le jour LOCAL de la Frist opposable.
        // Les états OUVERTS seulement dans les trois premières zones ; ce qui est
        // fini et ce qui est abandonné ont chacun leur bac, nommé pour ce qu'il porte.
        const { heute, mitFrist, ohneFrist, erledigt, abgebrochen } = aufgabenZonen(liste, heuteIso);
        const zone = (n, titel, items, hint) => (
          <section className="sec">
            <div className="sec-h"><span className="sec-n">{secIkone(n)}</span>
              <span className="sec-t">{titel} ({zahlOderStrich(items.length, QUELLE.aufgaben)})</span>
              {gefiltert && <><span className="grow" /><button className="btn-ghost sm no-print" onClick={() => setSelIso(null)}>✕ {tt("Filter")}</button></>}
            </div>
            <div className="sec-b">
              {!items.length && <div className="hint">{hint}</div>}
              <div className="kf-liste">{items.map((t) => <AufgabeKarte key={t.id} t={t} td={td} wer={wer} toast={toast} />)}</div>
            </div>
          </section>
        );
        if (gefiltert) return zone("•", tt("Aufgaben am") + " " + tagLbl(selIso), liste, tt(oderLuecke("Keine Aufgabe an diesem Tag.")));
        return (<>
          {zone("☀️", tt("Heute zu erledigen (inkl. überfällig)"), heute, tt(oderLuecke("Heute ist nichts fällig.", QUELLE.aufgaben)))}
          {zone("⏳", tt("Mit Frist — bis zum Erledigen"), mitFrist, tt(oderLuecke("Keine Aufgabe mit kommender Frist.", QUELLE.aufgaben)))}
          {zone("•", tt("Ohne Frist / sonstige"), ohneFrist, tt(oderLuecke("Nichts Offenes ohne Frist.", QUELLE.aufgaben)))}
          {erledigt.length > 0 && zone("✓", tt("Erledigt"), erledigt, "")}{abgebrochen.length > 0 && zone("✕", tt("Storniert / verworfen"), abgebrochen, "")}
        </>);
      })()}
    </div>
  );
}
