// ============================================================
//  TAGESBERICHT · MeineDaten — « Meine Daten im Tagesbericht » (A+2, fiche TB.2 FICHE 2, 25.11.2026).
//
//  Art. 15 (Auskunft) : tout ce que le Tagesbericht garde de la personne CONNECTÉE — et d'elle seule : aucun
//  choix de profil n'existe à l'écran, ni dans l'appel (tagesbericht_auskunft n'a pas de paramètre de profil).
//    · le sommaire (useAuskunft(null)) : Datenschutzhinweis lu (Fassung, date), sa ligne personnelle (heure
//      standard, couleur), ses Funktionen (archivées comprises), ses Erinnerungen (jamais qui a rappelé), ses
//      années « Jahr {jjjj} · {n} Tage » ;
//    · une année dépliée (« Anzeigen », useAuskunft(jahr)) : chaque jour, ses entrées et ses Änderungsvermerke en
//      clair (« Status geändert, vorher: … », « Zeit geändert, vorher: … », « Text geändert (alter Text nicht
//      aufbewahrt) », « Geschwärzt am … — von dir / von der Geschäftsführung ») ;
//    · G1 (R2 de TB.2) : ses quittances d'Auftrag (« Übernehmen », section `auftrag_quittungen` du sommaire,
//      20261125340000) — jour, fonction, « Vertretung » le cas échéant, Frist, la référence de l'Auftrag
//      (« tba-… », jamais un uuid) ; ce que le bloc « Aufträge » lui montre déjà. Ni Abteilung, ni qui a
//      envoyé, ni le motif. Aucune quittance : le serveur n'envoie pas la section, rien n'est rendu ;
//  Art. 20 : « Als Datei herunterladen » = le JSON reçu de tagesbericht_auskunft, TEL QUEL, sans ajout.
//    k97p R2 : le fichier d'une année (p_jahr) ne porte pas le sommaire (person, zuordnungen, erinnerungen,
//    auftrag_quittungen…). « Überblick als Datei herunterladen » rend le sommaire DÉJÀ chargé (useAuskunft(null)),
//    TEL QUEL lui aussi, dans un second fichier — le fichier d'année et son banc ne changent pas d'un octet.
//  Art. 17 : « Verlauf schwärzen » sur un jour qui a d'anciennes valeurs (statut, heures) : confirmation (frage),
//  puis tagesbericht_text_schwaerzen(feld "verlauf", profil null = soi, la version lue). Abbrechen : aucun appel.
//  Les refus du serveur : leur message tel quel. Monté seulement sous la clé (DatenschutzHinweis).
//  A+3 (20261125310000) : les sections d'étape du sommaire (dialog, ziele, vertretung — chacune sous SA clé, rendue
//  par le serveur) sont montrées par MeineDatenStufen, après les Erinnerungen ; une année rend aussi ses
//  « Bezug zu Ziel » / « Hindernis » (zielbezuege). Sans ces sections : l'écran d'A+2 tel quel.
//  Kompakt (20261126100000) : un jour qui a un « Geplant » du jour (tagesbericht_tage.geplant, rendu par tag_json
//  seulement s'il existe) le montre après ses Aufgaben. Sans lui : l'écran d'hier.
// ============================================================
import { useId, useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js"; import { dateiAusgeben, mobilGeraet, blobHerunterladen } from "../../../lib/dateiAusgabe.js";   // MOBIL-B : la porte de sortie commune
import { frage } from "../../../lib/frage.js";
import { FELDER, REGISTERFARBEN, statusLabel } from "../konstanten.js";
import { useAuskunft, useSchwaerzen, auskunftHolen } from "../hooks.js";
import { AUFTRAG_ID_MUSTER, fristText } from "../auftrag.js";
import TextAnzeige from "./TextAnzeige.jsx";
// A+3 · les sections d'étape (montées seulement quand le serveur les rend)
import MeineDatenStufen from "./MeineDatenStufen.jsx";

// (les libellés de la liste fermée d'E, ziele.js HINDERNIS_ARTEN)
const HINDERNIS_TEXT = { rueckmeldung: "Rückmeldung fehlt", information: "Information/Unterlage fehlt", technik: "Technik/System",
  kapazitaet: "Kapazität/Zeit", extern: "Extern (Kunde, Baustelle, Behörde)", sonstiges: "Sonstiges" };
const mitStufen = (a) => !!a && (a.dialog != null || a.ziele != null || a.vertretung != null);

const ART_TEXT = { haupt: "Hauptfunktion", vertretung: "Vertretung" };
const KANAL_TEXT = { team: "über Team gesendet", fehlgeschlagen: "über Team nicht zugestellt", ausstehend: "Versand ausstehend" };

/** « YYYY-MM-DD » ou un horodatage → « TT.MM.JJJJ » (jour de Berlin). */
function datumText(x) {
  const s = String(x || "");
  const d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : (() => { try { return berlinTag(s) || ""; } catch { return ""; } })();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : s;
}
const uhr = (t) => (t == null || t === "" ? "" : String(t).slice(0, 5));
const feldLabel = (k) => { const f = FELDER.find((x) => x.key === k); return f ? f.label : String(k || ""); };
const hat = (o, k) => !!o && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k);

/** Un Änderungsvermerk en clair (jamais un texte ancien : le serveur n'en garde aucun). */
function korrekturText(k, themaTitel = () => "") {
  if (!k || typeof k !== "object") return "";
  const wo = k.thema_id ? [themaTitel(k.thema_id), k.feld && k.feld !== "verlauf" ? tt(feldLabel(k.feld)) : ""].filter(Boolean).join(" · ")
    : k.feld === "geplant" ? tt(feldLabel(k.feld)) : "";   // Kompakt : le Geplant du jour (sans tâche)
  if (k.art === "geschwaerzt") {
    const von = k.durch === "leitung" ? tt("von der Geschäftsführung") : tt("von dir");
    const was = k.feld === "verlauf" ? tt("Verlauf") : wo;
    return `${tt("Geschwärzt am")} ${datumText(k.am)} — ${von}${was ? ` (${was})` : ""}`;
  }
  if (k.art === "text_geaendert") return `${tt("Text geändert (alter Text nicht aufbewahrt)")}${wo ? ` — ${wo}` : ""} · ${datumText(k.am)}`;
  if (k.feld === "status") return `${tt("Status geändert, vorher:")} ${k.vorher ? tt(statusLabel(k.vorher)) || String(k.vorher) : "—"} · ${datumText(k.am)}`;
  if (k.feld === "zeit") {
    const v = k.vorher;
    const alt = v && (v.von || v.bis) ? `${uhr(v.von) || "—"}–${uhr(v.bis) || "—"}` : "—";
    return `${tt("Zeit geändert, vorher:")} ${alt} · ${datumText(k.am)}`;
  }
  return `${tt("Geändert")} · ${datumText(k.am)}`;
}

/** Un jour a-t-il encore d'anciennes valeurs (statut, heures) à schwärzen ? (le serveur refuse sinon) */
const verlaufDa = (tag) => !!tag && !tag.archiviert && Array.isArray(tag.korrekturen)
  && tag.korrekturen.some((k) => hat(k, "vorher") && k.vorher != null);

/** Le fichier de l'appareil : le texte reçu, tel quel. Lève si le navigateur refuse.
 *  MOBIL-B (30.11.2026) : par la porte de sortie commune — au téléphone (PWA iOS
 *  comprise) la fenêtre de partage, « In Dateien sichern » ; au bureau le lien
 *  `download` d'hier, synchrone (une erreur y lève comme avant). */
function dateiHerunterladen(name, text) {
  const blob = new Blob([text], { type: "application/json" });
  if (!mobilGeraet()) { if (!blobHerunterladen(blob, name)) throw new Error("download"); return; }
  dateiAusgeben({ blob, name }).catch(() => {});
}

function JahrTage({ daten, laedt, fehler, onVerlauf, meldung, laeuft }) {
  if (fehler) return <p className="tb-fehler" role="alert">{fehler.fehler}</p>;
  if (laedt || !daten) return <p className="tb-hinweis" role="status">{tt("Wird geladen …")}</p>;
  const tage = Array.isArray(daten.tage) ? daten.tage : [];
  const titel = new Map((Array.isArray(daten.themen) ? daten.themen : []).map((t) => [t.id, t.titel]));
  const themaTitel = (id) => titel.get(id) || tt("Aufgabe");
  if (!tage.length) return <p className="tb-hinweis">{tt("Keine Tage in diesem Jahr.")}</p>;
  // A+3 · « Bezug zu Ziel » et « Hindernis » de ses entrées (section `zielbezuege`, sous la clé tagesbericht:ziele)
  const bezuege = Array.isArray(daten.zielbezuege) ? daten.zielbezuege : null;
  const bezugListe = bezuege ? (
    <section key="zielbezuege" aria-label={tt("Bezug zu Ziel")} data-anker="tagesbericht.meine-daten.zielbezuege">
      <h5>{tt("Bezug zu Ziel und Hindernisse")}</h5>
      {bezuege.length ? (
        <ul>
          {bezuege.map((b, i) => (
            <li key={i}>
              {datumText(b.datum)} · {themaTitel(b.thema_id)}{b.ziel_id ? ` · ${tt("Ziel")}: ${b.ziel_titel || tt("Ziel")}` : ""}
              {b.hindernis_art ? ` · ${tt("Hindernis")}: ${tt(HINDERNIS_TEXT[b.hindernis_art] || String(b.hindernis_art))}` : ""}
            </li>
          ))}
        </ul>
      ) : <p className="tb-hinweis">{tt("Keine")}</p>}
    </section>
  ) : null;
  const tagListe = tage.map((g, i) => {
    const korr = Array.isArray(g.korrekturen) ? g.korrekturen : [];
    const eintraege = (Array.isArray(g.eintraege) ? g.eintraege : []).filter((e) => e && FELDER.some((f) => e[f.key] != null));
    const zeit = g.von || g.bis ? `${uhr(g.von) || "—"}–${uhr(g.bis) || "—"}` : tt("ohne Uhrzeit");
    return (
      <article key={g.datum + ":" + i} className="tb-meine-daten-tag" data-datum={g.datum}>
        <h5>{datumText(g.datum)}{g.archiviert ? ` · ${tt("archiviert")}` : ""}</h5>
        <p>{g.status ? tt(statusLabel(g.status)) : tt("Kein Status")} · {zeit}{g.nachgetragen ? ` · ${tt("Nachgetragen")}` : ""}</p>
        {eintraege.map((e) => (
          <div key={e.thema_id} className="tb-feld">
            <span className="tb-feld-label">{themaTitel(e.thema_id)}</span>
            {FELDER.filter((f) => e[f.key] != null).map((f) => (
              <div key={f.key}>
                <span className="tb-hinweis">{tt(f.label)}</span>
                <TextAnzeige text={String(e[f.key])} />
              </div>
            ))}
          </div>
        ))}
        {g.geplant != null ? (
          <div className="tb-feld" data-anker="tagesbericht.meine-daten.tag-geplant">
            <span className="tb-feld-label">{tt(feldLabel("geplant"))}</span>
            <TextAnzeige text={String(g.geplant)} />
          </div>
        ) : null}
        {korr.length ? (
          <>
            <h6>{tt("Änderungsvermerke")}</h6>
            <ul>
              {korr.map((k, j) => (
                <li key={j} className={k && k.art === "geschwaerzt" ? "tb-korrektur tb-korrektur--geschwaerzt" : "tb-korrektur"}>
                  {korrekturText(k, themaTitel)}
                </li>
              ))}
            </ul>
          </>
        ) : null}
        {meldung && meldung.datum === g.datum ? <p className="tb-fehler" role="alert">{meldung.text}</p> : null}
        {verlaufDa(g) ? (
          <button type="button" className="tb-schwaerzen" data-anker="tagesbericht.meine-daten.verlauf"
            disabled={laeuft} onClick={() => onVerlauf(g)}>{tt("Verlauf schwärzen")}</button>
        ) : null}
      </article>
    );
  });
  return bezugListe ? [...tagListe, bezugListe] : tagListe;
}

/**
 * @param {{ id?: string, onSchliessen?: () => void, herunterladen?: (name: string, text: string) => void }} props
 *   herunterladen : le geste de l'appareil (bancs : un double) ; par défaut un fichier .json.
 */
export default function MeineDaten({ id, onSchliessen, herunterladen = dateiHerunterladen }) {
  const basis = useId();
  const { auskunft, laedt, fehler } = useAuskunft(null);
  const [jahr, setJahr] = useState(null);           // l'année dépliée
  const jahrDaten = useAuskunft(jahr, { an: jahr != null });
  const { schwaerzen, laeuft } = useSchwaerzen();
  const [meldung, setMeldung] = useState(null);     // { datum?, text }
  const titelId = `${basis}-titel`;

  const verlauf = async (tag) => {
    const ja = await frage({
      titel: tt("Verlauf dieses Tages schwärzen?"),
      text: tt("Frühere Status- und Zeitangaben dieses Tages werden endgültig gelöscht. Der Vermerk „geschwärzt“ bleibt."),
      okLabel: tt("Schwärzen"), abbrechenLabel: tt("Abbrechen"), gefahr: true,
    });
    if (!ja) return;
    // profil null = SOI : l'écran ne connaît aucun autre profil
    const r = await schwaerzen({ profil: null, datum: tag.datum, thema_id: null, feld: "verlauf", version: tag.version });
    setMeldung(r && typeof r === "object" && r.fehler != null ? { datum: tag.datum, text: String(r.fehler) } : null);
  };

  const datei = async (j) => {
    setMeldung(null);
    const r = await auskunftHolen(j);
    if (!r || typeof r !== "object" || r.fehler != null) { setMeldung({ text: (r && r.fehler) || tt("Meine Daten konnten nicht geladen werden.") }); return; }
    try { herunterladen(`tagesbericht-meine-daten-${j}.json`, JSON.stringify(r, null, 2)); }
    catch { setMeldung({ text: tt("Die Datei konnte nicht gespeichert werden.") }); }
  };

  const ueberblickDatei = () => {
    setMeldung(null);
    try { herunterladen("tagesbericht-meine-daten-ueberblick.json", JSON.stringify(auskunft, null, 2)); }
    catch { setMeldung({ text: tt("Die Datei konnte nicht gespeichert werden.") }); }
  };

  let inhalt;
  if (fehler) inhalt = <p className="tb-fehler" role="alert">{fehler.fehler}</p>;
  else if (laedt || !auskunft) inhalt = <p className="tb-hinweis" role="status">{tt("Wird geladen …")}</p>;
  else {
    const p = auskunft.person || null;
    const zu = Array.isArray(auskunft.zuordnungen) ? auskunft.zuordnungen : [];
    const er = Array.isArray(auskunft.erinnerungen) ? auskunft.erinnerungen : [];
    const jahre = Array.isArray(auskunft.jahre) ? auskunft.jahre : [];
    const qu = (Array.isArray(auskunft.auftrag_quittungen) ? auskunft.auftrag_quittungen : []).filter((q) => q && typeof q === "object");
    const farbe = p && p.farbe ? (REGISTERFARBEN.find((f) => f.key === p.farbe) || { label: p.farbe }).label : "";
    inhalt = (
      <>
        <p data-anker="tagesbericht.meine-daten.hinweis">
          {p && p.hinweis_fassung != null && p.hinweis_am
            ? `${tt("Datenschutzhinweis gelesen am")} ${datumText(p.hinweis_am)} (${tt("Fassung")} ${p.hinweis_fassung})`
            : tt("Datenschutzhinweis noch nicht bestätigt")}
        </p>
        {p && (p.std_von || p.std_bis) ? <p>{tt("Eigene Standardzeit")}: {uhr(p.std_von) || "—"}–{uhr(p.std_bis) || "—"}</p> : null}
        {farbe ? <p>{tt("Farbe")}: {tt(farbe)}</p> : null}
        <h4>{tt("Funktionen")}</h4>
        {zu.length ? (
          <ul>
            {zu.map((z, i) => (
              <li key={i}>
                {z.funktion || tt("Funktion")} · {tt(ART_TEXT[z.art] || String(z.art || ""))} · {tt("ab")} {datumText(z.gueltig_ab)}
                {z.gueltig_bis ? ` ${tt("bis")} ${datumText(z.gueltig_bis)}` : ""}{z.archiviert ? ` · ${tt("archiviert")}` : ""}
              </li>
            ))}
          </ul>
        ) : <p className="tb-hinweis">{tt("Keine")}</p>}
        <h4>{tt("Erinnerungen")}</h4>
        {er.length ? (
          <ul>
            {er.map((e, i) => (
              <li key={i}>
                {datumText(e.gesendet_am)} — {tt("für")} {(Array.isArray(e.tage) ? e.tage : []).map(datumText).join(", ")} · {tt(KANAL_TEXT[e.kanal] || String(e.kanal || ""))}
              </li>
            ))}
          </ul>
        ) : <p className="tb-hinweis">{tt("Keine")}</p>}
        {qu.length ? (
          <section aria-label={tt("Aufträge")} data-anker="tagesbericht.meine-daten.auftraege">
            <h4>{tt("Aufträge")}</h4>
            <ul>
              {qu.map((q, i) => (
                <li key={i} data-datum={q.datum}>
                  {datumText(q.datum)} — {tt("Von dir übernommen")} · {q.funktion || tt("Funktion")}
                  {q.art === "vertretung" ? ` · ${tt("Vertretung")}` : ""} · {tt("Frist")}: {fristText(q.frist)}
                  {AUFTRAG_ID_MUSTER.test(String(q.auftrag_id || "")) ? ` · ${tt("Auftrag")} ${q.auftrag_id}` : ""}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {mitStufen(auskunft) ? <MeineDatenStufen auskunft={auskunft} /> : null}
        <div className="tb-werkzeug">
          <button type="button" className="tb-knopf" data-anker="tagesbericht.meine-daten.datei-ueberblick"
            onClick={ueberblickDatei}>{tt("Überblick als Datei herunterladen")}</button>
        </div>
        <h4>{tt("Tagesberichte")}</h4>
        {meldung && !meldung.datum ? <p className="tb-fehler" role="alert">{meldung.text}</p> : null}
        {jahre.length ? jahre.map((j) => {
          const offen = jahr === j.jahr;
          const inhaltId = `${basis}-jahr-${j.jahr}`;
          return (
            <section key={j.jahr} className="tb-meine-daten-jahr" aria-label={`${tt("Jahr")} ${j.jahr}`} data-jahr={j.jahr}>
              <div className="tb-werkzeug">
                <span>{tt("Jahr")} {j.jahr} · {j.tage} {tt("Tage")}</span>
                <button type="button" className="tb-knopf" aria-expanded={offen} aria-controls={inhaltId}
                  data-anker="tagesbericht.meine-daten.anzeigen" onClick={() => setJahr(offen ? null : j.jahr)}>{tt("Anzeigen")}</button>
                <button type="button" className="tb-knopf" data-anker="tagesbericht.meine-daten.datei"
                  onClick={() => datei(j.jahr)}>{tt("Als Datei herunterladen")}</button>
              </div>
              {offen ? (
                <div id={inhaltId}>
                  <JahrTage daten={jahrDaten.auskunft} laedt={jahrDaten.laedt} fehler={jahrDaten.fehler}
                    onVerlauf={verlauf} meldung={meldung} laeuft={laeuft} />
                </div>
              ) : null}
            </section>
          );
        }) : <p className="tb-hinweis">{tt("Noch keine Tage gespeichert.")}</p>}
      </>
    );
  }

  return (
    <section className="tb-meine-daten" id={id} aria-labelledby={titelId} data-anker="tagesbericht.meine-daten">
      <header className="tb-datenschutz-kopf">
        <h3 id={titelId}>{tt("Meine Daten im Tagesbericht")}</h3>
        {typeof onSchliessen === "function"
          ? <button type="button" className="tb-knopf" onClick={onSchliessen}>{tt("Schließen")}</button> : null}
      </header>
      <p className="tb-hinweis">{tt("Hier steht alles, was der Tagesbericht über dich speichert.")}</p>
      {inhalt}
    </section>
  );
}
