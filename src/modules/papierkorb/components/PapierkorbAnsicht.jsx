// ============================================================
//  EXT-21 · 28.10.2026 — HOTFIX 3.5.2 · LA VUE « Papierkorb » (schlicht).
//
//  Inhaber 12:16Z : « c'est un hotfix » — une liste : was, wer, wann, Grund ;
//  un bouton « Wiederherstellen » pour Admin/GF. Rien d'autre (pas de filtre,
//  pas de vidage : endgültig leeren reste au serveur, master ou 30 jours).
//  Sans droit de lecture : rien n'est rendu. Le refus de la porte revient
//  tel quel dans le toast.
// ============================================================
import { useRef, useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js"; import LinienIcon from "../../gemeinsam/LinienIcon.jsx";
import { berlinZeit } from "../../../lib/dates.js"; import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";
import { darfPapierkorbLesen, darfPapierkorbWiederherstellen, darfPapierkorbEndgueltigLoeschen, papierkorbZeile, papierkorbZielQk, PAPIERKORB_GRUND as GRUND, papierkorbBueroGesperrt, papierkorbBueroVerweigert, PAPIERKORB_BUERO_PROJEKT_SATZ } from "../logic.js"; import { frage } from "../../../lib/frage.js";   // QCM K12.8b : das Wort LÖSCHEN vor der endgültigen Löschung (Imports auf bestehenden Zeilen — die Signatur unten behält ihre Zeile, der Registre LAUF 4 ankert die Lesung dort)
import { DOKUMENTE_QK } from "../../../lib/dokument/ablage.js"; import { papierkorbGanzZurueck } from "../ganz.js";
import { papierkorbLesen, papierkorbWiederherstellen, papierkorbVerlaufNachziehen, papierkorbEndgueltigLoeschen, papierkorbEndgueltigNachziehenWennNoetig, PAPIERKORB_QK, PAPIERKORB_LIMIT } from "../repository.js";

// 3.5.5 (EXT-21) : les phrases des refus du serveur (GRUND) vivent dans
// logic.js (PAPIERKORB_GRUND) — un composant n'exporte que des composants
// (react-refresh), et le banc ext21/papierkorb-ansicht-plan les lit là.
// Domaine « plan » (Wochenplan) : kasten / tag / person, avec les refus
// woche_fehlt, monat_geschlossen, sid_vorhanden, schicht_fehlt, tag_belegt,
// kasten_zuerst. La signature du composant garde sa ligne : le registre
// LAUF 4 (LIENS-LAUF-4.json) ancre la lecture du Papierkorb à cette ligne.

const wannText = (iso) => (iso ? berlinZeit(iso) : "—");

export default function PapierkorbAnsicht({ drole = "", toast = () => {}, lesen = papierkorbLesen, wiederherstellen = papierkorbWiederherstellen, endgueltig = papierkorbEndgueltigLoeschen, fragen = frage }) {
  const darfLesen = darfPapierkorbLesen(drole);
  const darfZurueck = darfPapierkorbWiederherstellen(drole); const darfEndgueltig = darfPapierkorbEndgueltigLoeschen(drole);   // QCM K12.8b (Inhaber 30.10.2026) : « bouton « Supprimer définitivement » réservé à l'administrateur », Spiegel der Porte papierkorb_leeren. Auf der bestehenden Zeile, weil LIENS-LAUF-4 vier liens an Zeile 46 dieser Datei ankert (die Verlaufszeile in `zurueck`) — diese Datei bleibt oberhalb davon zeilenneutral
  const qc = useQueryClient();
  const [grenze, setGrenze] = useState(PAPIERKORB_LIMIT); const papierkorbQk = [...PAPIERKORB_QK, ...(grenze === PAPIERKORB_LIMIT ? [] : [grenze])]; const q = useQuery({ queryKey: papierkorbQk, queryFn: () => lesen(grenze), enabled: darfLesen, placeholderData: keepPreviousData });   // AUDIT 11.11 ④ : die Liste endete stumm bei 200 — die Tiefe wächst auf Wunsch (derselbe Schlüssel-Anfang : invalidateQueries trifft beide)
  const [laeuft, setLaeuft] = useState(() => new Set()); const imFlug = useRef(new Set()); const sperren = (id) => { if (imFlug.current.has(id)) return false; imFlug.current.add(id); setLaeuft(new Set(imFlug.current)); return true; }; const frei = (id) => { imFlug.current.delete(id); setLaeuft(new Set(imFlug.current)); };   // AUDIT 11.11 ①② : JE ZEILE gesperrt (ein einziger Wert gab A frei, sobald B gedrückt war)
  const zeilen = q.data ? q.data.map(papierkorbZeile) : (q.isError ? [] : null); const gekuerzt = !!q.data && (q.isPlaceholderData || q.data.length >= grenze);   // REVUE R2 : pendant la lecture plus profonde, l'indication reste (le bouton grisé dit « ça charge »)
  const fehler = q.isError ? fehlerKlartext(q.error) : "";   // AUDIT 11.11 ③ : ein deutscher Satz, kein « Failed to fetch »

  if (!darfLesen) return null;

  async function zurueck(z) {
    if (papierkorbBueroGesperrt((q.data || []).find((x) => x.id === z.id), drole)) { toast(tt(PAPIERKORB_BUERO_PROJEKT_SATZ), "err"); return; } if (!sperren(z.id)) return;   // M9 (03.12) OF-1 : un Büro-Projekt revient par la Leitung seule (garde trg_18d), refusé avant l'appel
    try {
      const r = await wiederherstellen(z.id);
      if (r && r.ok) {
        toast(tt("Wiederhergestellt") + `: ${z.was}`);
        // RETEST-355 R5 : la ligne « wiederhergestellt » doit se lire dans le Verlauf de ce poste.
        try { await papierkorbVerlaufNachziehen((q.data || []).find((x) => x.id === z.id), z.was); } catch { /* journal */ }
        const g = await papierkorbGanzZurueck({ roh: (q.data || []).find((x) => x.id === z.id), zeilen: q.data || [], wiederherstellen, nachziehen: papierkorbVerlaufNachziehen }); if (g.satz) toast(tt(g.satz), g.art); }   // AUDIT 11.11 : « l'objet entier » — les Nachträge partis avec le Projekt reviennent avec lui (ganz.js)
      else toast(tt(GRUND[r && r.grund] || "Wiederherstellen nicht möglich."), "err");
      await qc.invalidateQueries({ queryKey: PAPIERKORB_QK });
      if (r && r.ok) [DOKUMENTE_QK, ...papierkorbZielQk(((q.data || []).find((x) => x.id === z.id) || {}).domaene)].forEach((k) => qc.invalidateQueries({ queryKey: k }));   // la fiche revenue dans la liste des Ausgangsdokumente — REVUE R3 : et dans la liste de SON domaine (Projekte, LN, Akten …)
    } catch (e) {
      toast(papierkorbBueroVerweigert(e) ? tt(PAPIERKORB_BUERO_PROJEKT_SATZ) : String((e && e.message) || e), "err");   // M9 (03.12) OF-1 : le refus de la garde trg_18d en clair ; tout autre refus tel quel
    } finally { frei(z.id); }
  }

  // ============================================================
  //  QCM K12.8b — DIE ENDGÜLTIGE LÖSCHUNG, EINE ZEILE, MIT DEM WORT.
  //
  //  Sie ist nicht rückgängig zu machen: die Zeile verlässt den Papierkorb
  //  und wandert NICHT in die Sicherung der täglichen Purge (die gilt der
  //  Frist, nicht dem Griff — `papierkorb_leeren` löscht, Migration
  //  20261030270000). Darum verlangt die Box das getippte Wort LÖSCHEN und
  //  nicht nur einen Druck: `frage({ wort })` ist für genau diesen Fall
  //  gebaut (lib/frage.js: « taper « LÖSCHEN » est un acte volontaire,
  //  toucher un bouton ne l'est pas toujours »).
  //
  //  Das Urteil fällt am Server. Der Knopf ist der Spiegel — er erspart dem
  //  Administrator den Weg zu einem Refus, er ERSETZT ihn nicht.
  // ============================================================
  async function endgueltigLoeschen(z) {
    if (!sperren(z.id)) return; const ja = await Promise.resolve().then(() => fragen({   // REVUE R1 : une boîte qui échoue ne laisse pas la ligne verrouillée pour toujours
      titel: tt("Endgültig löschen?"),
      gefahr: true,
      text: z.was,
      details: tt("Dieser Eintrag verlässt den Papierkorb sofort und für immer. Er kommt nicht in die Sicherung der täglichen Purge — die gilt nur für Einträge, die 30 Tage alt geworden sind. Es gibt keinen Weg zurück."),
      wort: "LÖSCHEN",
      okLabel: tt("Endgültig löschen"),
    })).catch(() => false); if (!ja) frei(z.id);   // AUDIT 11.11 ② : die Zeile ist gesperrt, solange ihre Frage offen ist (zwei Drücke = zwei Fragen)
    if (!ja) return;
    // (die Sperre steht seit dem Druck, s. oben)
    try {
      const roh = (q.data || []).find((x) => x.id === z.id);
      const r = await endgueltig(z.id);
      if (r && r.ok) {
        toast(tt("Endgültig gelöscht") + `: ${z.was}`);
        try { await papierkorbEndgueltigNachziehenWennNoetig(r, roh, z.was); } catch { /* journal */ }   // audit ba-16 MA-06 : la garde PK-12 — pas de 2e ligne si la porte neuve l'a écrite là où le poste lit
      } else {
        // `papierkorb_leeren` gibt `found` zurück: false heißt, die Zeile war
        // schon fort (ein zweiter Klick, ein anderer Posten, die Purge).
        toast(tt("Der Eintrag war schon fort — nichts gelöscht."), "err");
      }
      await qc.invalidateQueries({ queryKey: PAPIERKORB_QK });
    } catch (e) {
      toast(String((e && e.message) || e), "err");
    } finally { frei(z.id); }
  }

  return (
    <section className="card" data-testid="papierkorb">
      <h3 className="pk-titel"><LinienIcon name="box" size={20} />{tt("Papierkorb")}</h3>
      {/* QCM K12.8b : der Satz sagt jetzt auch, dass die Frist-Purge täglich
          läuft und eine Sicherung schreibt — und dass der ausdrückliche Griff
          des Administrators das NICHT tut. Beides gehört zur Zusage. */}
      <p className="muted">{tt("Gelöschte Einträge liegen hier zuerst. Nach 30 Tagen holt sie ein täglicher Lauf heraus und legt sie vorher in eine Sicherung. Der Administrator kann einen Eintrag ausdrücklich endgültig löschen — dieser Griff schreibt keine Sicherung.")}</p>
      {fehler && <div className="hint orange" role="alert" data-testid="papierkorb-fehler">{fehler} <button type="button" className="btn-ghost sm" data-testid="papierkorb-erneut" disabled={q.isFetching} title={q.isFetching ? tt("Lädt …") : ""} onClick={() => q.refetch()}>{tt("Erneut laden")}</button></div>}
      {zeilen === null ? <div className="muted">{tt("Lädt …")}</div>
        : zeilen.length === 0 ? (fehler ? null : <div className="muted" data-testid="papierkorb-leer">{tt("Der Papierkorb ist leer.")}</div>)
        : (
          <div className="pk-rahmen"><table className="tbl tbl-karten pk-tbl"><thead><tr>
            <th>{tt("Domäne")}</th><th>{tt("Was")}</th><th>{tt("Wer")}</th><th>{tt("Wann")}</th><th>{tt("Grund")}</th><th></th>
          </tr></thead><tbody>
            {zeilen.map((z) => (
              <tr key={z.id} data-testid="papierkorb-zeile" data-id={z.eintragId}>
                <td data-testid="papierkorb-domaene" data-lbl={tt("Domäne")}>{tt(z.domaene)}{z.teil && <div className="muted">{z.teil}</div>}</td>
                <td data-lbl={tt("Was")}>{z.was}{z.art && <div className="muted">{tt(z.art)}</div>}</td>
                <td data-lbl={tt("Wer")}>{z.wer === "System" ? tt("System") : z.wer}</td>
                <td data-lbl={tt("Wann")}>{wannText(z.wann)}</td>
                <td data-lbl={tt("Grund")}>{z.grund || <span className="muted">—</span>}</td>
                <td className="pk-akt-zelle"><div className="pk-akt">
                  {z.zurueck ? <span className="muted" data-testid="papierkorb-zurueck">{tt("wiederhergestellt")} {wannText(z.zurueck)}</span>
                    : darfZurueck && (
                      <button type="button" className="btn-ghost sm" data-testid="papierkorb-wiederherstellen"
                        disabled={laeuft.has(z.id)} title={laeuft.has(z.id) ? tt("Wird gespeichert …") : ""} onClick={() => zurueck(z)}><LinienIcon name="zurueck" size={15} />{tt("Wiederherstellen")}</button>)}
                  {/* QCM K12.8b : auch neben einer schon wiederhergestellten
                      Zeile — sie liegt weiter im Papierkorb und zählt für die
                      Frist. Nur der Administrator sieht den Knopf. */}
                  {darfEndgueltig && (
                    <button type="button" className="btn-danger sm" data-testid="papierkorb-endgueltig"
                      disabled={laeuft.has(z.id)} title={laeuft.has(z.id) ? tt("Wird gespeichert …") : ""} onClick={() => endgueltigLoeschen(z)}><LinienIcon name="kreuz" size={15} />{tt("Endgültig löschen")}</button>)}
                </div></td>
              </tr>))}
          </tbody></table></div>)}{gekuerzt && zeilen.length > 0 && <div className="hint" role="status" data-testid="papierkorb-mehr">{tt("Es werden die")} {zeilen.length} {tt("neuesten Einträge gezeigt — ältere liegen noch im Papierkorb.")} <button type="button" className="btn-ghost sm" data-testid="papierkorb-aeltere" disabled={q.isFetching} title={q.isFetching ? tt("Lädt …") : ""} onClick={() => setGrenze((g) => g + PAPIERKORB_LIMIT)}>{tt("Ältere Einträge laden")}</button></div>}
    </section>
  );
}
