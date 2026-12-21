// ============================================================
//  TAGESBERICHT · MeineDatenStufen — « Meine Daten » des étapes (A+3, 20261125310000, 25.11.2026).
//
//  Monté par MeineDaten (A+2) SEULEMENT quand l'Auskunft du serveur porte une section d'étape : `dialog` (clé
//  tagesbericht:dialog), `ziele` (tagesbericht:ziele), `vertretung` (tagesbericht:vertretung). Clés AUS : le
//  serveur ne rend pas la section, rien n'est monté (l'écran d'A+2 au bit près).
//  Art. 15 : ce que le Tagesbericht garde de la personne CONNECTÉE dans les étapes — l'auteur d'un message n'est
//  qu'un rôle (« von dir », « von der Geschäftsführung »), jamais un nom ni un compte ; une Weitergabe ne dit ni à
//  qui, ni de qui.
//  Art. 17 : « Schwärzen » sur SES textes (le serveur dit `schwaerzbar`) : confirmation (frage), puis
//  tagesbericht_stufen_schwaerzen(objekt, id, feld, version lue). Abbrechen : aucun appel. Les refus du serveur :
//  leur message tel quel. Textes allemands, texte brut (TextAnzeige), jamais de HTML.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { berlinTag } from "../../../lib/dates.js";
import { frage } from "../../../lib/frage.js";
import { useStufenSchwaerzen } from "../hooks.js";
import TextAnzeige from "./TextAnzeige.jsx";

export const STUFEN_MARKE = "— geschwärzt —";
const NACHRICHT_ART = { rueckmeldung: "Rückmeldung", antwort: "Antwort", stellungnahme: "Stellungnahme", anliegen: "Braucht GF" };
const PUNKT_STATUS = { offen: "offen", erledigt: "erledigt", zurueckgezogen: "zurückgezogen" };
const WEITERGABE_STATUS = { angeboten: "angeboten", angenommen: "angenommen", abgelehnt: "abgelehnt", zurueckgezogen: "zurückgezogen" };
const STAND = { offen: "offen", in_arbeit: "in Arbeit", erledigt: "erledigt", zurueckgestellt: "zurückgestellt" };   // = ziele.js STAND_WERTE
const QUELLE = { selbst: "von dir eingetragen", leitung: "von der Leitung eingetragen" };

/** « YYYY-MM-DD » ou un horodatage → « TT.MM.JJJJ » (jour de Berlin). */
export function datumText(x) {
  const s = String(x || "");
  const d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : (() => { try { return berlinTag(s) || ""; } catch { return ""; } })();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : s;
}
const liste = (x) => (Array.isArray(x) ? x : []);
const istText = (t) => typeof t === "string" && t.trim() !== "" && t !== STUFEN_MARKE;

function Text({ text, zurueck, geschwaerzt }) {
  if (zurueck) return <p className="tb-hinweis">{tt("zurückgenommen — kein Text mehr gespeichert")}</p>;
  if (geschwaerzt || text === STUFEN_MARKE) return <p className="tb-hinweis tb-geschwaerzt">{tt("geschwärzt")}</p>;
  if (!istText(text)) return null;
  return <TextAnzeige text={String(text)} />;
}

/**
 * @param {{ auskunft: object }} props — la réponse du sommaire de tagesbericht_auskunft (sections dialog / ziele / vertretung).
 */
export default function MeineDatenStufen({ auskunft }) {
  const { schwaerzen, laeuft } = useStufenSchwaerzen();
  const [meldung, setMeldung] = useState(null);   // { schluessel, text }
  const a = auskunft && typeof auskunft === "object" ? auskunft : {};
  const dialog = a.dialog && typeof a.dialog === "object" ? a.dialog : null;
  const ziele = a.ziele && typeof a.ziele === "object" ? a.ziele : null;
  const vertretung = a.vertretung && typeof a.vertretung === "object" ? a.vertretung : null;
  if (!dialog && !ziele && !vertretung) return null;

  const knopf = (schluessel, args, label = "Schwärzen") => (
    <>
      {meldung && meldung.schluessel === schluessel ? <p className="tb-fehler" role="alert">{meldung.text}</p> : null}
      <button type="button" className="tb-schwaerzen" data-anker="tagesbericht.meine-daten.stufen-schwaerzen"
        data-objekt={args.objekt} disabled={laeuft} onClick={() => los(schluessel, args)}>{tt(label)}</button>
    </>
  );
  async function los(schluessel, args) {
    const ja = await frage({
      titel: tt("Diesen Text schwärzen?"),
      text: tt("Der Text wird endgültig gelöscht. Der Vermerk „geschwärzt“ bleibt."),
      okLabel: tt("Schwärzen"), abbrechenLabel: tt("Abbrechen"), gefahr: true,
    });
    if (!ja) return;
    const r = await schwaerzen(args);
    setMeldung(r && typeof r === "object" && r.fehler != null ? { schluessel, text: String(r.fehler) } : null);
  }

  const nachrichten = dialog ? liste(dialog.nachrichten) : [];
  const punkte = dialog ? liste(dialog.punkte) : [];
  const gegeben = dialog && dialog.weitergaben ? liste(dialog.weitergaben.gegeben) : [];
  const erhalten = dialog && dialog.weitergaben ? liste(dialog.weitergaben.erhalten) : [];
  const gelesen = dialog ? liste(dialog.gelesen) : [];
  const ez = ziele ? liste(ziele.entwicklungsziele) : [];
  const mp = ziele ? liste(ziele.messpunkt_notizen) : [];
  const fenster = vertretung ? liste(vertretung.fenster) : [];
  const absagen = vertretung ? liste(vertretung.absagen) : [];
  const raenge = vertretung ? liste(vertretung.zuordnungen).filter((z) => z && z.rang != null) : [];

  return (
    <div data-anker="tagesbericht.meine-daten.stufen">
      {dialog ? (
        <>
          <h4>{tt("Rückmeldungen und Antworten")}</h4>
          {nachrichten.length ? (
            <ul>
              {nachrichten.map((n) => (
                <li key={n.id} className="tb-meine-daten-tag" data-art={n.art}>
                  <p>
                    {datumText(n.datum)} · {n.titel || tt("ganzer Tag")} · {tt(NACHRICHT_ART[n.art] || String(n.art || ""))} · {n.von_rolle === "selbst" ? tt("von dir") : tt("von der Geschäftsführung")}
                    {n.eigener_bericht === false ? ` · ${tt("im Bericht einer anderen Person")}` : ""}
                  </p>
                  <Text text={n.text} zurueck={n.zurueckgezogen} geschwaerzt={n.geschwaerzt} />
                  {n.schwaerzbar ? knopf("rm:" + n.id, { objekt: "rueckmeldung", id: n.id, feld: "text", version: n.version }) : null}
                </li>
              ))}
            </ul>
          ) : <p className="tb-hinweis">{tt("Keine")}</p>}
          <h4>{tt("Braucht GF")}</h4>
          {punkte.length ? (
            <ul>
              {punkte.map((p) => (
                <li key={p.id}>
                  {datumText(p.datum)} · {p.titel || tt("ganzer Tag")}{p.dringend ? ` · ${tt("Dringend")}` : ""} · {tt(PUNKT_STATUS[p.status] || String(p.status || ""))}
                  {p.erledigt_am ? ` ${tt("am")} ${datumText(p.erledigt_am)}` : ""}
                </li>
              ))}
            </ul>
          ) : <p className="tb-hinweis">{tt("Keine")}</p>}
          <h4>{tt("Weitergaben")}</h4>
          {gegeben.length || erhalten.length ? (
            <ul>
              {gegeben.map((w) => (
                <li key={w.id} className="tb-meine-daten-tag">
                  <p>{tt("Weitergegeben für")} {datumText(w.datum)} · {w.titel} · {tt(WEITERGABE_STATUS[w.status] || String(w.status || ""))}</p>
                  <Text text={w.notiz} geschwaerzt={w.geschwaerzt} />
                  {w.schwaerzbar ? knopf("wg:" + w.id, { objekt: "weitergabe", id: w.id, feld: "notiz", version: w.version }, "Notiz schwärzen") : null}
                </li>
              ))}
              {erhalten.map((w) => (
                <li key={w.id} className="tb-meine-daten-tag">
                  <p>{tt("Erhalten für")} {datumText(w.datum)} · {w.titel} · {tt(WEITERGABE_STATUS[w.status] || String(w.status || ""))}</p>
                  <Text text={w.notiz} geschwaerzt={w.geschwaerzt} />
                </li>
              ))}
            </ul>
          ) : <p className="tb-hinweis">{tt("Keine")}</p>}
          <p>{tt("Gelesene Fäden")}: {gelesen.length}</p>
        </>
      ) : null}

      {ziele ? (
        <>
          <h4>{tt("Entwicklungsziele")}</h4>
          {ez.length ? ez.map((z) => (
            <article key={z.id} className="tb-meine-daten-tag" data-ziel={z.id}>
              <h5>{z.titel === STUFEN_MARKE ? tt("geschwärzt") : z.titel}{z.archiviert ? ` · ${tt("archiviert")}` : ""}</h5>
              <p>{datumText(z.von)} – {datumText(z.bis)} · {tt("Stand")}: {tt(STAND[z.stand] || String(z.stand || "—"))}</p>
              <Text text={z.beschreibung} />
              {z.stand_notiz != null ? (
                <>
                  <span className="tb-hinweis">{tt("Notiz zum Stand")}</span>
                  <Text text={z.stand_notiz} />
                </>
              ) : null}
              {z.schwaerzbar ? knopf("ez:" + z.id, { objekt: "ziel", id: z.id, feld: "stand_notiz", version: z.version }, "Notiz schwärzen") : null}
              {liste(z.schritte).length ? (
                <ul>
                  {liste(z.schritte).map((s) => (
                    <li key={s.id}>
                      {s.titel === STUFEN_MARKE ? tt("geschwärzt") : s.titel}{s.erledigt_am ? ` · ${tt("erledigt am")} ${datumText(s.erledigt_am)}` : ""}
                      {s.schwaerzbar ? knopf("sc:" + s.id, { objekt: "schritt", id: s.id, feld: "titel", version: z.version }) : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          )) : <p className="tb-hinweis">{tt("Keine")}</p>}
          <h4>{tt("Notizen zu Messpunkten")}</h4>
          {mp.length ? (
            <ul>
              {mp.map((m) => (
                <li key={m.id} className="tb-meine-daten-tag">
                  <p>{datumText(m.datum)} · {m.ziel_titel} · {tt("Wert")} {m.wert}</p>
                  <Text text={m.notiz} geschwaerzt={m.geschwaerzt} />
                  {m.schwaerzbar ? knopf("mp:" + m.id, { objekt: "messpunkt", id: m.id, feld: "notiz", version: m.version }, "Notiz schwärzen") : null}
                </li>
              ))}
            </ul>
          ) : <p className="tb-hinweis">{tt("Keine")}</p>}
        </>
      ) : null}

      {vertretung ? (
        <>
          <h4>{tt("Abwesenheitsfenster")}</h4>
          {fenster.length ? (
            <ul>
              {fenster.map((f) => (
                <li key={f.id}>
                  {datumText(f.von)} – {f.bis ? datumText(f.bis) : tt("bis auf Weiteres")} · {tt(QUELLE[f.quelle] || "")}
                  {f.archiviert ? ` · ${tt("archiviert")}` : ""}{liste(f.korrekturen).length ? ` · ${liste(f.korrekturen).length} ${tt("Änderungen")}` : ""}
                </li>
              ))}
            </ul>
          ) : <p className="tb-hinweis">{tt("Keine")}</p>}
          <h4>{tt("Kann nicht vertreten")}</h4>
          {absagen.length ? (
            <ul>
              {absagen.map((x, i) => (
                <li key={i}>{datumText(x.datum)} · {x.funktion || x.funktion_id}{x.archiviert ? ` · ${tt("zurückgenommen")}` : ""}</li>
              ))}
            </ul>
          ) : <p className="tb-hinweis">{tt("Keine")}</p>}
          {raenge.length ? (
            <>
              <h4>{tt("Rang als Vertretung")}</h4>
              <ul>{raenge.map((z, i) => <li key={i}>{z.funktion_id} · {tt("Rang")} {z.rang}</li>)}</ul>
            </>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
