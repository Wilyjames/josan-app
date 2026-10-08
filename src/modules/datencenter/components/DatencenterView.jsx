// ============================================================
//  DATENCENTER — Wortlaut 24.07 (15) : « un Datencenter où TOUS les documents
//  sont retrouvables et classés AUTOMATIQUEMENT par catégorie ; on peut
//  nous-mêmes modifier le SORTIERUNG de ces documents ».
//
//  Le classement est automatique (déduit de l'origine du document) ; le TRI
//  et l'ORDRE DES CATÉGORIES sont réglables et persistés.
// ============================================================
import { useEffect, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
import { C } from "../../../styles.js";
import { tt, activeLocale } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { getFile, downloadDataUrl } from "../../../lib/files.js";
import { sGet } from "../../../lib/storage.js";
import { BAUSTELLE_DELETE_AUDIT_KEY } from "../../../lib/baustelleCascade.js";
import { aktiveBaustellenNamen } from "../../../lib/woche.js";
import { useDatencenter } from "../hooks.js";
// PHASE C · 29.09.2026 (clause 219) — la porte des quatre écrans, sans JSX.
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
import { dateienRepository } from "../../dateien/repository.js";
import { KATEGORIEN, SORT_FELDER, katMeta, kategorieReihenfolge, BEARB_STATUS, bearbMeta } from "../logic.js";
// §12.1/§12.2 — doublons et complétude par Baustelle.
import DokumentPruefung from "./DokumentPruefung.jsx";
// 04.09.2026, S68 — la PRÜFUNG d'UNE pièce : stand + note + demande au porteur.
// À ne pas confondre avec `DokumentPruefung.jsx` juste au-dessus, qui est le
// panneau d'ENSEMBLE (doublons, complétude, qualité, échéances) : celui-ci
// s'ouvre sur une ligne et écrit ; l'autre lit tout le centre et n'écrit rien.
import DokumentPruefDialog from "./DokumentPruefDialog.jsx";
import DatencenterNachweisPaket from "./DatencenterNachweisPaket.jsx";
import { DC_PAKET_TOR } from "../anker.js";

const datumLabel = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "—"
    : d.toLocaleDateString(activeLocale(), { day: "2-digit", month: "2-digit", year: "2-digit" });
};

export default function DatencenterView({ data, toast, drole = "" }) {
  const dz = useDatencenter((data && data.weeks) || [], { drole });
  // Wortlaut 24.07 : toute Zuordnung (ici : classer / renommer une pièce)
  // porte le NOM de qui l'a faite et la DATE.
  // 01.10.2026 — QUI AGIT A UN NOM. Ce module passait un libellé de rôle pour
  // une personne dans chaque écriture ; la personne de la session d'abord, le
  // rôle en dernier recours (patron de la maison, App.jsx l.2530).
  const akteur = akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || tt("Datencenter");
  const [ordnen, setOrdnen] = useState(false);
  const [ansicht, setAnsicht] = useState(null);   // { dok, datei } — aperçu
  const [bearbeiten, setBearbeiten] = useState(null); // { id, name, kategorie }
  const [pruefen, setPruefen] = useState(null);       // S68 — le document en cours de contrôle
  // Wortlaut 04.08 (40) : la suppression est une cascade automatique « avec
  // une documentation ». Ce protocole est la SEULE chose qui survit à une
  // Baustelle supprimée — il doit donc être lisible, pas seulement stocké.
  const [protokoll, setProtokoll] = useState([]);
  useEffect(() => { sGet(BAUSTELLE_DELETE_AUDIT_KEY, []).then((p) => setProtokoll(Array.isArray(p) ? p : [])); }, []);
  // PHASE C · 29.09.2026 — ouvrir l'objet Dokument derrière la ligne. Le refus
  // se DIT par un toast : cet écran n'a pas de bandeau d'erreur, et un clic
  // muet serait pire qu'un message.
  const dokumentAnsicht = (d) => {
    const r = phaseCOeffnen({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: d && d.herkunft && d.herkunft.id });
    if (r && r.refus) toast && toast(tt(r.refus.text), "warn");
  };
  const reihenfolge = kategorieReihenfolge(dz.einst.kategorien);

  /** VISIONNER (Wortlaut 22) : aperçu à l'écran — images en clair, PDF dans
   *  la visionneuse du navigateur ; le téléchargement reste possible. */
  const ansehen = async (d) => {
    if (!d.dateiId) { toast && toast(tt("Zu diesem Eintrag ist keine Datei hinterlegt."), "warn"); return; }
    try {
      const f = await getFile(d.dateiId);
      if (!f || !f.data) { toast && toast(tt("Datei nicht gefunden."), "err"); return; }
      setAnsicht({ dok: d, datei: f });
    } catch (e) { toast && toast(tt(e.message || "Öffnen fehlgeschlagen"), "err"); }
  };
  const herunterladen = (a) => downloadDataUrl((a.datei && a.datei.name) || a.dok.name, a.datei.data);

  /** RETIRER / RESTAURER — n'écrit QUE la couche document du centre : la
   *  pièce d'origine, son dossier et les données métier restent intacts. */
  const entfernen = async (d) => {
    if (!await frage({
      titel: tt("Aus dem Datencenter entfernen?"), text: d && d.name,
      details: tt("Die Originaldatei und alle Daten der App bleiben unverändert."),
    })) return;
    await dz.dokumentSetzen(d.id, { geloescht: true }, akteur);
    toast && toast(tt("Aus dem Datencenter entfernt — Daten der App unverändert."));
  };
  const wiederherstellen = async (d) => {
    await dz.dokumentSetzen(d.id, { geloescht: false }, akteur);
    toast && toast(tt("Wiederhergestellt"));
  };
  // ------------------------------------------------------------
  //  04.09.2026 — LA PORTE ECRITE QUI N AVAIT AUCUN APPELANT.
  //  Audit SZENARIEN, « fonctions sans ecran » : `dateienRepository.
  //  wiederherstellen` (dateien/repository.js) — ZERO appelant dans tout
  //  `src`. Le « ↩ Wiederherstellen » juste au-dessus est un HOMONYME : il
  //  passe par `dz.dokumentSetzen(id,{geloescht:false})`, c est-a-dire la
  //  couche document du centre (`state:datencenter`) — un AUTRE magasin.
  //  L overlay de suivi (`state:dateien_status`), lui, n avait pas de retour :
  //  une piece passee `archiviert` sortait du travail courant, et une piece
  //  posee `geloescht` etait carrement HORS du `<select>` (BEARB_STATUS,
  //  datencenter/logic.js, n en compte que quatre) — le statut existait, la
  //  case pour en revenir n existait pas. C est le meme mensonge que la
  //  Kraftstoff-Karte de Wilfrid : un etat qu on peut poser et pas defaire.
  //  Le geste porte donc son propre bouton, la ou la piece se voit, et il
  //  appelle la porte NOMMEE — pas l homonyme.
  // ------------------------------------------------------------
  const suiviWiederherstellen = async (d) => {
    if (!await frage({
      titel: tt("Bearbeitungsstand wieder auf „Neu“ setzen?"), text: d && d.name,
      details: tt("Die Datei selbst wird nicht verändert — nur ihr Bearbeitungsstand kehrt in die laufende Arbeit zurück."),
      okLabel: tt("Wieder auf „Neu“ setzen"), // 04.09 (04 h), n145 : la boite nomme l acte, jamais « OK, löschen »
    })) return;
    try {
      await dateienRepository.wiederherstellen(d.id, akteur, drole);
      dz.refresh();
      toast && toast(tt("Bearbeitungsstand wiederhergestellt — die Datei ist wieder in Arbeit."));
    } catch (e) { toast && toast(tt((e && e.message) || "Wiederherstellen fehlgeschlagen"), "err"); }
  };
  // ------------------------------------------------------------
  //  04.09.2026, ronde 7 — LA DERNIÈRE PORTE ROUGE DE G8 DANS CE TERRITOIRE.
  //  `dateien/dateienRepository.statusEntfernen` (repository.js) : garde G8 du
  //  04.09, ROUGE, « terminale ». Son SEUL appelant était `fotoLoeschen`, une
  //  cascade interne — donc aucun être humain ne pouvait la déclencher. Or
  //  c'est exactement ce dont le Datencenter a besoin : le `<select>` d'à côté
  //  ne peut que POSER un état de traitement (`bearbStatusSetzen`), jamais le
  //  RETIRER. « ↩ Wieder in Arbeit » remet à « neu » — ce n'est pas la même
  //  chose : la ligne « neu · Julia Frank · 14:02 » continue d'affirmer que
  //  quelqu'un a touché la pièce. Sur un statut posé PAR ERREUR (mauvaise
  //  ligne, mauvais compte), la seule réponse honnête est de retirer le suivi,
  //  pas d'en écrire un autre.
  //  Le geste est terminal : motif OBLIGATOIRE, comme la règle du 04.09
  //  l'exige, et le profil voyage jusqu'à la porte (`darfDateien`) — un rôle
  //  hors du domaine `dateien` n'écrit pas ce magasin.
  // ------------------------------------------------------------
  const suiviEntfernen = async (d) => {
    const a = await frage({
      titel: tt("Bearbeitungsstand ganz entfernen — Grund ist Pflicht"), text: d && d.name,
      gefahr: true,
      // 04.09.2026, ronde des audits · A2-38 — le code se décrivait lui-même
      // comme TERMINAL (garde G8, rouge), et la boîte ne le disait pas. La
      // règle de Wilfrid demande les DEUX moitiés : « Bist du sicher ? » ET la
      // phrase qui nomme l'irréversible. `statusEntfernen` n'a pas de
      // corbeille (audit §0.3) : ni le suivi, ni QUI l'avait posé, ni QUAND ne
      // reviennent — seule une nouvelle saisie peut les recréer.
      details: tt("Der Bearbeitungsstand dieser Datei verschwindet ganz: sie zählt wieder als unberührt. Die Datei selbst und alle Daten der App bleiben unverändert. Dieser Schritt ist unwiderruflich — Bearbeiter und Zeitpunkt des Standes sind danach nicht mehr abrufbar. Der Vorgang steht mit deinem Namen und diesem Grund im Verlauf."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Ja, Stand entfernen"),
    });
    if (!a || !a.ok) return;
    try {
      await dateienRepository.statusEntfernen([d.id, d.dateiId].filter(Boolean),
        { wer: akteur, grund: (a.text || "").trim(), drole });
      dz.refresh();
      toast && toast(tt("Bearbeitungsstand entfernt — im Verlauf dokumentiert."));
    } catch (e) { toast && toast(tt((e && e.message) || "Entfernen fehlgeschlagen"), "err"); }
  };
  // ------------------------------------------------------------
  //  17.09.2026 — POURQUOI CE GESTE NE PEUT PLUS ÊTRE MUET. Le `<select>` de
  //  la colonne « Stand » lançait `dz.bearbStatusSetzen` sans l'attendre ni
  //  regarder ce qu'il rendait. Or la porte du domaine `dateien`
  //  (`dateienRepository.statusSetzen`, R21 ④) REFUSE EN SILENCE un profil
  //  qui se nomme hors de la matrice : la chaîne rend `null`, rien n'est
  //  écrit, et l'utilisateur voyait sa ligne garder la valeur choisie le
  //  temps d'un rendu puis revenir, sans un mot. Le voisin
  //  `DokumentPruefDialog` fait déjà le geste honnête pour la réclamation
  //  (« Anforderung nicht gesendet … ») ; c'est la même porte, prise par son
  //  second appelant. `dz.refresh()` sur le refus repeint la colonne sur
  //  l'état RÉEL — un contrôle ne reste pas peint sur un fait qui n'a pas eu
  //  lieu.
  // ------------------------------------------------------------
  const standSetzen = async (d, status) => {
    try {
      const r = await dz.bearbStatusSetzen(d.id, status, akteur);
      if (!r) {
        dz.refresh();
        // Le motif est dit avec DEUX clefs déjà traduites dans les cinq
        // langues (« Speichern fehlgeschlagen » + « Keine Berechtigung ») :
        // une tournure neuve n'aurait parlé qu'allemand, et le refus muet
        // serait resté muet pour cinq sixièmes de la maison.
        toast && toast(`${tt("Speichern fehlgeschlagen")} — ${tt("Keine Berechtigung")}`, "warn");
      }
    } catch (e) {
      dz.refresh();
      toast && toast(tt((e && e.message) || "Speichern fehlgeschlagen"), "err");
    }
  };
  const bearbeitenSpeichern = async () => {
    await dz.dokumentSetzen(bearbeiten.id, { name: bearbeiten.name, kategorie: bearbeiten.kategorie }, akteur);
    setBearbeiten(null);
    toast && toast(tt("Gespeichert — nur im Datencenter, die App-Daten bleiben unverändert."));
  };

  // Réordonner les catégories : monter/descendre (persisté).
  const verschieben = (id, delta) => {
    const i = reihenfolge.indexOf(id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= reihenfolge.length) return;
    const neu = [...reihenfolge];
    [neu[i], neu[j]] = [neu[j], neu[i]];
    dz.kategorienSetzen(neu);
  };

  return (
    <div className="kf-lt">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🗄</span>
          {/* CORRECTION 25.07 (démo) : le titre comptait TOUT le centre alors que
              l'écran n'affiche que « Mein Bereich ». L'Einsatzleitung lisait
              « DATENCENTER (17) » au-dessus de trois lignes — et les puces de
              catégorie, elles, comptaient juste. Le compteur suit désormais la
              portée réellement affichée. */}
          <span className="sec-t">{tt("DATENCENTER")} ({dz.meine.length})</span>
          <span className="grow" />
          {/* 05.09.2026, premium — DEUX BASCULES QUI NE DISAIENT PAS QU ELLES
              ETAIENT ENFONCEES. `.fp-typ-on` n'est peint dans la feuille que
              sous un parent `.fp-typ` (styles.js) — que ces boutons n'ont
              jamais eu : le Papierkorb ouvert avait exactement l'air du
              Papierkorb fermé. `.dz-kopf` est l'ancre qui manquait, et
              `aria-pressed` dit la même chose au lecteur d'écran. */}
          <button className={"btn-ghost sm no-print dz-kopf" + (ordnen ? " fp-typ-on" : "")}
            aria-pressed={ordnen} onClick={() => setOrdnen((v) => !v)}>
            ⇅ {tt("Kategorien ordnen")}</button>
          <button className={"btn-ghost sm no-print dz-kopf" + (dz.papierkorb ? " fp-typ-on" : "")}
            aria-pressed={!!dz.papierkorb}
            onClick={() => dz.setPapierkorb(!dz.papierkorb)}>
            🗑 {tt("Papierkorb")}{dz.imPapierkorb ? ` (${dz.imPapierkorb})` : ""}</button>
        </div>
        <div className="sec-b">
          {/* 01.10.2026 · clause 311 (étalon §1.2) — CE QUI EXPLIQUE SORT DE LA
              VUE. Cette phrase de cinq lignes au téléphone (161 px mesurés)
              poussait le premier document à 1 159 px du haut de l'écran. Elle
              reste dans le DOM, mot pour mot, derrière une ⓘ qui s'ouvre au
              doigt : une infobulle `title` ne s'ouvre pas sur un téléphone. */}
          <details className="dz-erkl">
            <summary>ⓘ {tt("Info")}</summary>
            <div className="hint">{tt("Alle Dokumente der App an einem Ort — automatisch nach Herkunft klassiert. Sortierung und Reihenfolge der Kategorien sind frei einstellbar und bleiben gespeichert. Jedes Profil sieht zuerst seinen eigenen Bereich (Posteingang) und kann jederzeit auf das ganze Haus umschalten.")}</div>
          </details>

          {/* Posteingang : Bearbeitungsstand — Konzept aus dem früheren
              „Eingang", der hier aufgegangen ist. */}
          <div className="kpis vw-abstand dz-kpis">
            <div className="kpi"><div className="ka" style={{ background: C.blue }} />
              <div className="kpi-row"><div className="kv">{dz.bilanz.neu}</div></div>
              <div className="kl">{tt("Neu")}</div></div>
            <div className="kpi"><div className="ka" style={{ background: C.amber }} />
              <div className="kpi-row"><div className="kv">{dz.bilanz.in_bearbeitung}</div></div>
              <div className="kl">{tt("In Bearbeitung")}</div></div>
            <div className="kpi"><div className="ka" style={{ background: C.green }} />
              <div className="kpi-row"><div className="kv">{dz.bilanz.bearbeitet}</div></div>
              <div className="kl">{tt("Bearbeitet")}</div></div>
            <div className="kpi"><div className="ka" style={{ background: C.slate }} />
              <div className="kpi-row"><div className="kv">{dz.bilanz.archiviert}</div></div>
              <div className="kl">{tt("Archiviert")}</div></div>
          </div>

          {/* 05.09.2026, premium — LES TROIS BARRES DU CENTRE (portée,
              recherche, catégories) portaient chacune leur repli et leur
              gouttière en dur, avec trois valeurs différentes. Elles passent
              par une seule classe (`.dz-leiste`) : même cadence, gouttière de
              l'échelle, et au pouce des boutons qui se répartissent la ligne
              au lieu de se serrer. `.kf-lt-akt` porte déjà le repli. */}
          <div className="kf-lt-akt dz-leiste no-print">
            <button className={"btn-ghost sm" + (dz.nurMeine ? " fp-typ-on" : "")}
              aria-pressed={!!dz.nurMeine}
              onClick={() => dz.setNurMeine(true)}>📥 {tt("Mein Bereich")}</button>
            <button className={"btn-ghost sm" + (dz.nurMeine ? "" : " fp-typ-on")}
              aria-pressed={!dz.nurMeine}
              onClick={() => dz.setNurMeine(false)}>🗄 {tt("Ganzes Haus")}</button>
            <button className={"btn-ghost sm" + (dz.nurOffen ? " fp-typ-on" : "")}
              aria-pressed={!!dz.nurOffen}
              onClick={() => dz.setNurOffen(!dz.nurOffen)}>
              ● {tt("Nur unerledigte")}{dz.bilanz.offen ? ` (${dz.bilanz.offen})` : ""}</button>
          </div>

          {/* Recherche + tri */}
          <div className="kf-lt-akt dz-leiste no-print">
            {/* 04.09.2026, audit des champs (R7) — `.inp.search` existe depuis
                toujours (styles.js:83) et n'était utilisée nulle part : trois
                écrans réinventaient chacun leur largeur. Le champ de recherche
                du Datencenter et celui du DokumentWaehler sont LE MÊME champ. */}
            <input className="inp search" value={dz.suche}
              onChange={(e) => dz.setSuche(e.target.value)}
              placeholder={tt("Suchen: Name, Zuordnung, Person …")} />
            <label className="fns">{tt("Sortieren nach")}{" "}
              <JosanWahl className="inp" value={dz.einst.sortFeld}
                onChange={(e) => dz.sortSetzen(e.target.value, dz.einst.sortRichtung)}>
                {SORT_FELDER.map((f) => <option key={f.id} value={f.id}>{tt(f.label)}</option>)}
              </JosanWahl></label>
            <button className="btn-ghost sm"
              onClick={() => dz.sortSetzen(dz.einst.sortFeld, dz.einst.sortRichtung === "asc" ? "desc" : "asc")}>
              {dz.einst.sortRichtung === "asc" ? "↑ " + tt("aufsteigend") : "↓ " + tt("absteigend")}</button>
          </div>

          {/* Réordonnancement des catégories */}
          {ordnen &&
            <div className="ln-panel vw-abstand">
              <div className="ln-panel-t">⇅ {tt("Reihenfolge der Kategorien")}</div>
              {reihenfolge.map((id, i) => (
                <div key={id} className="drow fns">
                  <span className="w150">{katMeta(id).ic} {tt(katMeta(id).label)}</span>
                  {/* S38 (11.09.2026) — deux flèches sans un mot : la première
                      et la dernière ligne portaient un gris qu'on pouvait
                      lire comme une panne. Elles disent leur borne. */}
                  <button className="btn-ghost sm" disabled={i === 0}
                    title={i === 0 ? tt("Schon an erster Stelle") : ""}
                    onClick={() => verschieben(id, -1)}>↑</button>
                  <button className="btn-ghost sm" disabled={i === reihenfolge.length - 1}
                    title={i === reihenfolge.length - 1 ? tt("Schon an letzter Stelle") : ""}
                    onClick={() => verschieben(id, 1)}>↓</button>
                </div>
              ))}
              <div className="fns" style={{ marginTop: 6, opacity: .75 }}>
                {tt("Gilt für die Sortierung nach Kategorie.")}</div>
            </div>}

          {/* Filtres par catégorie (comptés) */}
          <div className="kf-lt-akt dz-leiste no-print">
            <button className={"btn-ghost sm" + (dz.kategorie ? "" : " fp-typ-on")}
              aria-pressed={!dz.kategorie}
              onClick={() => dz.setKategorie(null)}>{tt("Alle")} ({dz.meine.length})</button>
            {reihenfolge.filter((id) => dz.zaehler[id]).map((id) => (
              <button key={id} className={"btn-ghost sm" + (dz.kategorie === id ? " fp-typ-on" : "")}
                aria-pressed={dz.kategorie === id}
                onClick={() => dz.setKategorie(dz.kategorie === id ? null : id)}>
                {katMeta(id).ic} {tt(katMeta(id).label)} ({dz.zaehler[id]})</button>
            ))}
          </div>

          {/* 05.09.2026, premium — le centre charge une LISTE : sa forme est
              connue d'avance, donc elle s'annonce en squelette (trois barres
              de largeurs différentes) et non par une phrase seule. Le mot part
              au lecteur d'écran, avec la même clef qu'avant. */}
          {dz.laedt &&
            <div className="vw-skel" aria-busy="true" aria-label={tt("Wird geladen …")}>
              <div className="skel-karte">
                <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
              </div>
              <div className="skel-karte">
                <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
              </div>
            </div>}
          {/* Trois vides différents, trois phrases différentes. Dire « rien ne
              correspond à la recherche » à un profil dont le domaine est
              simplement vide l'envoie chercher une faute de frappe qui
              n'existe pas — alors qu'il lui suffit d'ouvrir le reste.
              05.09.2026, premium : les trois phrases sont les mêmes ; ce qui
              change, c'est leur FORME — un état vide écrit (cadre pointillé,
              icône, respiration) au lieu d'un bandeau d'aide. */}
          {!dz.laedt && !dz.sichtbar.length &&
            <div className="empty vw-leer">
              <span className="empty-ic">🗄</span>
              {!dz.alle.length ? tt("Noch keine Dokumente vorhanden.")
                : !dz.meine.length ? (
                  <>{tt("In deinem Bereich liegt nichts.")}{" "}
                    <button className="btn-ghost sm" onClick={() => dz.setNurMeine(false)}>
                      🗄 {tt("Ganzes Haus zeigen")} ({dz.alle.length})</button></>
                ) : tt("Kein Dokument passt zur Suche.")}</div>}

          {/* 04.09.2026 (ronde responsive) — SEPT COLONNES NE TIENNENT PAS
              DANS 390 px. Le cadre `.table-scroll` empêchait déjà la page de
              déborder (loi L1), mais au téléphone on ne lisait que deux
              colonnes sur sept : le nom du document sortait du cadre. Sous
              620 px, `.tbl-karten` replie chaque ligne en CARTE (une paire
              étiquette/valeur par ligne, l'étiquette venant de `data-l`) —
              règle 1 du brief : là où la LECTURE prime, la carte bat le
              tableau qui glisse. Au poste de travail, rien ne change : le
              tableau reste un tableau (les sondes a9-r07/a9-r22 le lisent). */}
          {/* 01.10.2026 · clause 311 — `dz-tabelle` ENVELOPPE le cadre au lieu
              de s'ajouter à sa classe : deux gardes (charte 4B, ronde
              responsive) lisent `"table-scroll tbl-karten"` et `"tbl"` mot pour
              mot, et le redessin ne touche pas aux prises. */}
          {!!dz.sichtbar.length && <div className="dz-tabelle">
            <div className="table-scroll tbl-karten">
              <table className="tbl"><thead><tr>
                <th>{tt("Kategorie")}</th><th>{tt("Dokument")}</th><th>{tt("Zuordnung")}</th>
                <th>{tt("Datum")}</th><th>{tt("Von")}</th><th>{tt("Stand")}</th><th />
              </tr></thead><tbody>
                {dz.sichtbar.map((d) => (
                  <tr key={d.id}>
                    <td data-l={tt("Kategorie")}><span className="wchip">{katMeta(d.kategorie).ic} {tt(katMeta(d.kategorie).label)}</span></td>
                    <td className="b" data-l={tt("Dokument")}>{d.name}
                      {" "}
                      {d.bearbeitet && <span className="wchip blue">{tt("bearbeitet")}</span>}
                      {d.zuordnungHerkunft && <div className="fns">{tt("Zugeordnet von")} {d.zuordnungHerkunft}</div>}</td>
                    <td data-l={tt("Zuordnung")}>{d.bezug || "—"}</td>
                    <td data-l={tt("Datum")}>{datumLabel(d.datum)}</td>
                    <td data-l={tt("Von")}>{d.wer || "—"}</td>
                    <td className="no-print" data-l={tt("Stand")}>
                      <JosanWahl className="inp sm" value={d.bearbStatus || "neu"}
                        onChange={(e) => standSetzen(d, e.target.value)}>
                        {BEARB_STATUS.map((st) =>
                          <option key={st} value={st}>{bearbMeta(st).ic + " " + tt(bearbMeta(st).label)}</option>)}
                      </JosanWahl>
                      {/* S68 — la note SE LIT sans ouvrir la boîte : une raison
                          qu'il faut aller chercher n'est pas une raison. */}
                      {d.bearbNotiz &&
                        <div className="fns" data-testid={"stand-notiz-" + d.id}>✎ {d.bearbNotiz}</div>}
                    </td>
                    <td className="no-print" data-l={tt("Aktionen")}>
                      <div className="kf-lt-akt">
                      {d.dateiId
                        ? <button className="linkbtn" onClick={() => ansehen(d)}>👁 {tt("Ansehen")}</button>
                        : <span className="fns">{tt("ohne Datei")}</span>}
                      {" "}
                      {/* ============================================================
                          PHASE C · 29.09.2026 (clause 219) — LA DOKUMENT-ANSICHT
                          DEPUIS LE DATENCENTER.

                          `herkunft` porte depuis le 29.09 « écran d'origine —
                          sert au clic ouvrir la source » (logic.js l.242), et
                          F4 pose `{ view: "dokument", id }` sur chaque ligne
                          d'Ausgangsdokument. PERSONNE NE L'APPELAIT : la règle
                          était juste, rien ne la déclenchait quand le fait
                          arrivait. C'est ce déclencheur.

                          Le bouton n'apparaît QUE pour une ligne qui porte
                          vraiment cette origine — pas pour les LN, le carburant
                          ou le Fahrzeugpostfach, qui ont leurs propres écrans et
                          ne sont pas des objets Dokument. Un bouton posé sur
                          toutes les lignes aurait ouvert un panneau vide cinq
                          fois sur six. */}
                      {d.herkunft && d.herkunft.view === "dokument" && <>
                        <button className="linkbtn" data-testid={"dokument-" + d.id}
                          title={d.herkunft.id
                            ? tt("Dokument-Ansicht öffnen")
                            : tt("Ohne Baustelle oder Dokument lässt sich der Schirm nicht öffnen.")}
                          onClick={() => dokumentAnsicht(d)}>📤 {tt("Dokument-Ansicht")}</button>
                        {" "}
                      </>}
                      {dz.papierkorb
                        ? <button className="linkbtn" onClick={() => wiederherstellen(d)}>↩ {tt("Wiederherstellen")}</button>
                        : <>
                          {/* 04.09.2026, S68 — LA PORTE DE LA PRÜFUNG. Le
                              `<select>` d'à côté pose un état d'un clic ; ici
                              on l'EXPLIQUE (note) et on RÉCLAME la pièce à
                              celui qui la porte. */}
                          <button className="linkbtn" data-testid={"pruefen-" + d.id}
                            onClick={() => setPruefen(d)}>🔍 {tt("Prüfen")}</button>
                          {" "}
                          <button className="linkbtn" onClick={() => setBearbeiten({ id: d.id, name: d.name, kategorie: d.kategorie })}>✎ {tt("Bearbeiten")}</button>
                          {" "}
                          <button className="linkbtn del" onClick={() => entfernen(d)}>🗑</button>
                          {(d.bearbStatus === "archiviert" || d.bearbStatus === "geloescht") && <>
                            {" "}
                            <button className="linkbtn" onClick={() => suiviWiederherstellen(d)}>
                              ↩ {tt("Wieder in Arbeit")}</button>
                          </>}
                          {/* 04.09.2026, ronde 7 — retirer le SUIVI lui-même
                              (G8 : `statusEntfernen` n'avait aucun écran). */}
                          {d.bearbStatus && d.bearbStatus !== "neu" && <>
                            {" "}
                            <button className="linkbtn del" data-testid={"stand-weg-" + d.id}
                              onClick={() => suiviEntfernen(d)}>
                              ✕ {tt("Stand entfernen")}</button>
                          </>}
                        </>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody></table>
            </div></div>}
        </div>
      </section>

      {/* §12.1/§12.2 — les doublons et ce qui manque, chantier par
          chantier. Ne s'affiche que s'il y a quelque chose à dire. */}
      <DokumentPruefung dokumente={dz.meine}
        baustellen={aktiveBaustellenNamen((data && data.weeks) || [])}
        onOeffnen={(id) => {
        const d = dz.meine.find((x) => x.id === id);
        if (d) ansehen(d);
      }} />

      {/* 04.09.2026, S68 — PRÜFEN une pièce : stand + note + demande au
          porteur. La boîte relit `dz.sichtbar` à chaque rendu pour ne jamais
          montrer un stand périmé après une écriture d'un collègue. */}
      {pruefen &&
        <DokumentPruefDialog
          dok={dz.sichtbar.find((x) => x.id === pruefen.id) || pruefen}
          akteur={akteur}
          onStand={(id, st, wer, notiz) => dz.bearbStatusSetzen(id, st, wer, notiz)}
          onAnfordern={(d, wer, notiz) => dz.unterlageAnfordern(d, wer, notiz)}
          onClose={() => setPruefen(null)}
          toast={toast} />}

      {/* LÖSCH-PROTOKOLL (Wortlaut 40) : ce qui reste d'une suppression. */}
      <div data-anker={DC_PAKET_TOR}><DatencenterNachweisPaket weeks={(data && data.weeks) || []} drole={drole} akteur={akteurPerson(verlaufAkteur())} einstellungen={(data && data.stammdaten) || null} /></div>
      {protokoll.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">🗑</span>
            <span className="sec-t">{tt("LÖSCH-PROTOKOLL")} ({protokoll.length})</span></div>
          <div className="sec-b">
            <div className="hint">{tt("Eine gelöschte Baustelle zieht ALLES mit — automatisch, in der ganzen App. Nur dieses Protokoll bleibt: wer, wann, was, warum.")}</div>
            <div className="table-scroll tbl-karten">
              <table className="tbl"><thead><tr>
                <th>{tt("Datum")}</th><th>{tt("Baustelle(n)")}</th><th>{tt("Wer")}</th>
                <th>{tt("Grund")}</th><th className="r">{tt("Kästen")}</th><th className="r">{tt("Bereiche")}</th><th className="r">{tt("Dateien")}</th>
              </tr></thead><tbody>
                {[...protokoll].reverse().map((p) => (
                  <tr key={p.id}>
                    <td data-l={tt("Datum")}>{p.ts ? new Date(p.ts).toLocaleString(activeLocale(),
                      { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—"}</td>
                    <td className="b" data-l={tt("Baustelle(n)")}>{(p.baustellen && p.baustellen.length ? p.baustellen : [p.baustelle]).filter(Boolean).join(", ") || "—"}</td>
                    <td data-l={tt("Wer")}>{p.wer || "—"}</td>
                    <td data-l={tt("Grund")}>{p.grund || "—"}</td>
                    <td className="r tnum" data-l={tt("Kästen")}>{p.kaesten ?? "—"}</td>
                    <td className="r tnum" data-l={tt("Bereiche")}>{p.bereiche ?? "—"}</td>
                    <td className="r tnum" data-l={tt("Dateien")}>{p.dateien ?? "—"}</td>
                  </tr>
                ))}
              </tbody></table>
            </div>
          </div>
        </section>}

      {/* VISIONNER — aperçu à l'écran (Wortlaut 22) */}
      {ansicht &&
        <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && setAnsicht(null)}>
          <div className="modal gross">
            <div className="modal-h">
              <span className="antrag-ic blau">👁</span>
              <b>{ansicht.dok.name}</b>
              <button className="m-x" onClick={() => setAnsicht(null)}>{tt("×")}</button>
            </div>
            <div style={{ padding: "12px 18px" }}>
              <div className="fns" style={{ marginBottom: 8 }}>
                {katMeta(ansicht.dok.kategorie).ic} {tt(katMeta(ansicht.dok.kategorie).label)}
                {ansicht.dok.bezug ? ` · ${ansicht.dok.bezug}` : ""} · {datumLabel(ansicht.dok.datum)}
              </div>
              {/* 05.09.2026, premium — l'aperçu portait sa mesure et son rayon
                  en dur (8 px, hors des trois rayons de la maison) et, sur un
                  téléphone couché, 60 vh de PDF ne laissaient plus voir les
                  boutons. Les deux vues prennent une classe : rayon --r-s,
                  bord de la palette, et une hauteur qui s'ouvre en svh. */}
              {/^data:image\//.test(ansicht.datei.data || "")
                ? <img className="dz-vorschau" src={ansicht.datei.data} alt={ansicht.dok.name} />
                : <object className="dz-vorschau-pdf" data={ansicht.datei.data} type="application/pdf">
                    <div className="hint">{tt("Vorschau nicht möglich — bitte herunterladen.")}</div>
                  </object>}
              <div className="m-actions">
                <button className="btn-ghost" onClick={() => setAnsicht(null)}>{tt("Schließen")}</button>
                <button className="btn-prim"
                  onClick={() => herunterladen(ansicht)}>⤓ {tt("Herunterladen")}</button>
              </div>
            </div>
          </div>
        </div>}

      {/* MODIFIER — nom et catégorie, DANS LE CENTRE uniquement */}
      {bearbeiten &&
        <div className="modal-bg" onClick={(e) => e.target === e.currentTarget && setBearbeiten(null)}>
          <div className="modal">
            <div className="modal-h">
              <span className="antrag-ic blau">✎</span>
              <b>{tt("Dokument bearbeiten")}</b>
              <button className="m-x" onClick={() => setBearbeiten(null)}>{tt("×")}</button>
            </div>
            <div style={{ padding: "12px 18px 20px" }}>
              <label className="lbl">{tt("Name")}
                <input className="inp" value={bearbeiten.name}
                  onChange={(e) => setBearbeiten({ ...bearbeiten, name: e.target.value })} /></label>
              <label className="lbl">{tt("Kategorie")}
                <JosanWahl className="inp" value={bearbeiten.kategorie}
                  onChange={(e) => setBearbeiten({ ...bearbeiten, kategorie: e.target.value })}>
                  {KATEGORIEN.map((k) => <option key={k.id} value={k.id}>{k.ic} {tt(k.label)}</option>)}
                </JosanWahl></label>
              <div className="hint" style={{ marginTop: 8 }}>
                {tt("Gilt nur im Datencenter: das Originaldokument, seine Akte und alle Daten der App bleiben unverändert.")}</div>
              <div className="m-actions">
                <button className="btn-ghost" onClick={() => setBearbeiten(null)}>{tt("Abbrechen")}</button>
                <button className="btn-prim" onClick={bearbeitenSpeichern}>{tt("Speichern")}</button>
              </div>
            </div>
          </div>
        </div>}
    </div>
  );
}

export { KATEGORIEN };
