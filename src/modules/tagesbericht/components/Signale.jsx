// ============================================================
//  TAGESBERICHT · C1-d — LES ÉCRANS « SIGNALE » DE LA GF (clé tagesbericht:signale, avec tagesbericht:modul).
//  Montés SEULEMENT sous la clé (TagesberichteTeam : onglet Stamm et Cockpit) ; AUS : aucun de ces composants n'est
//  rendu, rien n'est lu de plus, rien n'est écrit — le Stamm et le Cockpit d'hier, aux mêmes octets.
//   · <SignaleReferenz heute /> : Stamm › « Signale » — la table signal → fonction → tâche (T2 §4.3, puis les
//     correspondances des fiches C2), une ligne par règle : la proposition, la fonction et la tâche (JosanWahl, jamais
//     de liste native), « aktiv ». Pré-remplie par la proposition ; RIEN n'est écrit sans un clic de la GF :
//     « Übernehmen » / « Speichern » par ligne, ou « Alle Vorschläge übernehmen » (un seul envoi, tout ou rien).
//     L'écriture = l'op « signal » EXISTANTE de tagesbericht_stamm_schreiben (useStamm().schreiben) ; le serveur juge
//     (sans tagesbericht:vorrat il refuse « Signale kommen erst mit Stufe C » : le message s'affiche tel quel).
//   · <SignaleKachel onStamm welt drole /> : Cockpit — « Wochenvorrat je Funktion » (T2 §3, R2 du k97p) : par fonction,
//     les FAITS OUVERTS de la file de la GF (entscheidungenFuer sur le menueWelt de la coque, comme la réserve KW),
//     « unbesetzt », « nicht gemessen » ; jamais par personne.
//  Seulement des classes tb-* existantes (feuille du module inchangée). Aucun lien avec la paie : un code de paie
//  n'est ni proposé ni envoyé (istLohnRegel, la garde du serveur juge de toute façon).
// ============================================================
import { useMemo, useState, useSyncExternalStore } from "react"; import { zustandAbonnieren, zustandVersion } from "../../zwillingZustand/zustand.js";
import { tt } from "../../../i18n.js";
import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";   // Wortlaut 459 : aucune liste native
import { useStamm } from "../hooks.js";
import { tagesberichtVorratAn } from "../schalter.js";
import { tagesberichtDesignAn } from "../schalter.js";   // M9 schrift2 · Signale (capture GF) : sous la clé design seulement
import { aktiveFunktionen, faelleJeFunktion, signalAufgaben, signalGeaendert, signalOp, signaleTabelle, vorschlaegeOps } from "../signale.js";
// R2 du k97p : la tuile compte les FAITS de la file des décisions (la lecture de la réserve KW, WochenVorrat.jsx)
import { heuteIso } from "../../../lib/dates.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { demoAktiv } from "../repository.js";
import { demoVorratWelt, DEMO_VORRAT_PROFIL } from "../vorratDemo.js";
const sicher = (f, ersatz) => { try { const v = f(); return v == null ? ersatz : v; } catch { return ersatz; } };

const WARNUNG = Object.freeze({
  funktion_fehlt: "Regel ohne Funktion — die vorgeschlagene Funktion fehlt im Stamm",
  aufgabe_fehlt: "Aufgabe nicht im Stamm — ohne feste Aufgabe",
  aufgabe_archiviert: "Aufgabe archiviert",
});
const vorratAnSicher = () => { try { return tagesberichtVorratAn() === true; } catch { return false; } };
const designAnSicher = () => { try { return tagesberichtDesignAn() === true; } catch { return false; } };

/** M9 schrift2 · Signale (clé design) : l'avertissement d'une ligne, SOUS le texte, à la ligne, sans chevauchement
 *  (hier : la boîte .tb-fehler posée en ligne débordait sur le libellé et la proposition). Une PROPOSITION dont la
 *  fonction ou la tâche manque au Stamm n'est pas une erreur : une note grise (« Vorschlag nicht im Stamm », le choix
 *  reste « — Funktion wählen — » ; ou « Aufgabe nicht im Stamm »). Une ligne de la GF dont la fonction ou la tâche a
 *  disparu garde l'avertissement rouge. */
function SignalWarnung({ z }) {
  if (!z.warnung) return null;
  if (z.warnung === "funktion_fehlt" && !z.gesetzt) {
    return <span className="tb-hinweis tb-signal-notiz" data-warnung="vorschlag_nicht_im_stamm">{tt("Vorschlag nicht im Stamm")}</span>;
  }
  // M8 (26.11) : une PROPOSITION dont la tâche manque n'est pas une erreur non plus : note grise ; le rouge reste pour une
  // ligne POSÉE dont la tâche a disparu (aufgabe_archiviert).
  if (z.warnung === "aufgabe_fehlt" && !z.gesetzt) {
    return <span className="tb-hinweis tb-signal-notiz" data-warnung="aufgabe_fehlt">{tt("Aufgabe nicht im Stamm — ohne feste Aufgabe")}</span>;
  }
  return <span className="tb-fehler tb-signal-warnung" data-warnung={z.warnung}>{tt(WARNUNG[z.warnung])}</span>;
}
const fehlerText = (r) => fehlerKlartext(String((r && (r.fehler && (r.fehler.message ?? r.fehler))) || tt("Nicht gespeichert — bitte erneut versuchen.")));

/** Une ligne de la table : la proposition, les choix, le geste. */
function SignalZeile({ z, stamm, heute, wahl, onWahl, onSenden, laeuft }) {
  const funktionen = aktiveFunktionen(stamm);
  const aufgaben = wahl.funktion_id ? signalAufgaben(stamm, wahl.funktion_id, heute) : [];
  const op = signalOp({ typ: z.typ, ...wahl });
  const geaendert = signalGeaendert(z, wahl);
  const vorschlag = z.vorschlag ? `${tt("Vorschlag")}: ${z.vorschlag.funktion_id} · ${z.vorschlag.aufgabe == null ? tt("ohne feste Aufgabe") : z.vorschlag.aufgabe}` : tt("von der GF gesetzt");
  return (
    <li className="tb-stamm-zeile" data-signal={z.typ} data-stand={z.gesetzt ? "gesetzt" : "vorschlag"}>
      <span><code>{z.typ}</code> <span className="tb-hinweis">{vorschlag}</span>
        {z.gesetzt ? <span className="tb-gespeichert">{` · ${tt("gesetzt")}`}{z.gesetzt.aktiv ? "" : ` (${tt("aus")})`}</span> : null}
        {designAnSicher() ? <SignalWarnung z={z} />
          : z.warnung ? <span className="tb-fehler" data-warnung={z.warnung}>{` · ${tt(WARNUNG[z.warnung])}`}</span> : null}</span>
      <JosanWahl aria-label={`${tt("Funktion")} · ${z.typ}`} value={wahl.funktion_id || ""}
        onChange={(e) => onWahl({ ...wahl, funktion_id: e.target.value, thema_id: null })}>
        <option value="">{tt("— Funktion wählen —")}</option>
        {funktionen.map((f) => <option key={f.id} value={f.id}>{f.name || f.id}</option>)}
      </JosanWahl>
      <JosanWahl aria-label={`${tt("Aufgabe")} · ${z.typ}`} value={wahl.thema_id || ""}
        onChange={(e) => onWahl({ ...wahl, thema_id: e.target.value || null })}>
        <option value="">{tt("Ohne feste Aufgabe")}</option>
        {aufgaben.map((t) => <option key={t.id} value={t.id}>{t.titel}</option>)}
      </JosanWahl>
      <label className="tb-vertr-check">
        <input type="checkbox" checked={wahl.aktiv !== false} onChange={(e) => onWahl({ ...wahl, aktiv: !!e.target.checked })} />
        <span>{tt("aktiv")}</span>
      </label>
      <button type="button" data-geste="signal-senden" className={z.gesetzt ? "tb-knopf" : "tb-knopf tb-knopf-prim"} disabled={laeuft || !op || !geaendert}
        title={!op ? tt("Zuerst eine Funktion wählen") : !geaendert ? tt("Keine Änderung") : undefined}
        onClick={() => { if (op) onSenden([op]); }}>{z.gesetzt ? tt("Speichern") : tt("Übernehmen")}</button>
    </li>
  );
}

/** Stamm › « Signale » (GF). */
export function SignaleReferenz({ heute = "" }) {
  const { stamm, laedt, fehler, schreiben, laeuft } = useStamm();
  const zeilen = useMemo(() => (stamm ? signaleTabelle(stamm, heute) : []), [stamm, heute]);
  const [eigene, setEigene] = useState({});   // la saisie de la GF, par typ ; sinon le pré-remplissage
  const [meldung, setMeldung] = useState(null);
  const senden = async (ops) => {
    if (!ops.length) return;
    setMeldung(null);
    const r = await schreiben(ops);
    if (r && r.fehler) { setMeldung({ fehler: true, text: fehlerText(r) }); return; }
    setEigene((alt) => { const neu = { ...alt }; for (const o of ops) delete neu[o.typ]; return neu; });
    setMeldung({ fehler: false, text: ops.length === 1 ? tt("Gespeichert.") : `${ops.length} ${tt("Signale gespeichert.")}` });
  };
  const alle = vorschlaegeOps(zeilen);
  return (
    <section className="tb-funktion" aria-label={tt("Signale")} data-anker="tagesbericht.signale">
      <header className="tb-funktion-kopf">
        <h3>{tt("Signale")}</h3>
        <span className="tb-hinweis">{tt("Welcher Hinweis aus dem Cockpit gehört zu welcher Funktion und Aufgabe (Wochenvorrat).")}</span>
      </header>
      {!vorratAnSicher() ? <p className="tb-hinweis">{tt("Der Wochenvorrat ist ausgeschaltet: der Server nimmt Signale erst an, wenn er eingeschaltet ist.")}</p> : null}
      {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
      {laedt && !stamm ? <p className="tb-hinweis" role="status">{tt("Lädt …")}</p> : null}
      {stamm ? (
        <>
          <p className="tb-hinweis">{tt("Die Vorschläge sind vorausgefüllt. Nichts wird gespeichert, bevor Sie übernehmen.")}</p>
          <div className="tb-werkzeug">
            <button type="button" data-geste="signale-alle" className="tb-knopf tb-knopf-prim" disabled={laeuft || !alle.length}
              title={!alle.length ? tt("Kein offener Vorschlag mit vorhandener Funktion") : undefined}
              onClick={() => senden(alle)}>{`${tt("Alle Vorschläge übernehmen")} (${alle.length})`}</button>
          </div>
          <ul className="tb-stamm-liste">
            {zeilen.map((z) => (
              <SignalZeile key={z.typ} z={z} stamm={stamm} heute={heute} wahl={eigene[z.typ] || z.wahl} laeuft={laeuft}
                onWahl={(w) => setEigene((alt) => ({ ...alt, [z.typ]: w }))} onSenden={senden} />
            ))}
          </ul>
        </>
      ) : null}
      {meldung ? <p className={meldung.fehler ? "tb-fehler" : "tb-gespeichert"} role={meldung.fehler ? "alert" : "status"}>{meldung.text}</p> : null}
    </section>
  );
}

/** Cockpit : « Wochenvorrat je Funktion » (T2 §3, R2 du k97p) — par fonction, les FAITS OUVERTS de la file de la GF ;
 *  « unbesetzt », « nicht gemessen » ; jamais par personne. `welt` = le menueWelt de la coque (SIGNALE-APP-PATCH.md),
 *  `drole` = le profil de la GF ; sans eux : en démo, le petit monde de vorratDemo.js ; sinon « nicht gemessen ». */
export function SignaleKachel({ onStamm, welt = null, drole = "", heute: heuteProp }) {
  const heute = /^\d{4}-\d{2}-\d{2}$/.test(String(heuteProp || "")) ? heuteProp : heuteIso();
  const { stamm, fehler } = useStamm();
  const demo = !welt && sicher(() => demoAktiv(), false);
  const profil = demo ? DEMO_VORRAT_PROFIL : drole;
  const quelle = welt || (demo ? demoVorratWelt(heute) : null);
  const stand = useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion);   // la file du serveur change sans que le monde change
  const file = useMemo(() => (quelle && profil ? sicher(() => entscheidungenFuer(profil, quelle), null) : null), [quelle, profil, stand]);   // eslint-disable-line react-hooks/exhaustive-deps
  const je = useMemo(() => (stamm ? faelleJeFunktion({ stamm, file, heute }) : null), [stamm, file, heute]);
  return (
    <section className="tb-funktion" aria-label={tt("Wochenvorrat je Funktion")} data-anker="tagesbericht.signale.kachel">
      <header className="tb-funktion-kopf">
        <h3>{tt("Wochenvorrat je Funktion")}</h3>
        <span className="tb-hinweis">{tt("Offene Fälle aus dem Cockpit, je Funktion")}</span>
      </header>
      {fehler ? <p className="tb-fehler" role="alert">{fehler.fehler}</p> : null}
      {je ? (
        <div className="tb-kachel-reihe" role="group" aria-label={tt("Wochenvorrat je Funktion")}>
          {je.funktionen.map((f) => (
            <div key={f.funktion_id} className="tb-kachel" data-funktion={f.funktion_id} data-gemessen={je.gemessen ? "ja" : "nein"}>
              <span className="tb-kachel-wert">{je.gemessen ? f.anzahl : "—"}</span>
              <span className="tb-kachel-label">{f.name}</span>
              {!je.gemessen ? <span className="tb-hinweis">{tt("nicht gemessen")}</span>
                : f.nichtGemessen ? <span className="tb-hinweis">{`${f.nichtGemessen} ${tt("Quelle stumm — nicht gemessen")}`}</span> : null}
              {!f.besetzt ? <span className="tb-fehler">{tt("Funktion unbesetzt")}</span> : null}
            </div>
          ))}
        </div>
      ) : null}
      {onStamm ? <div className="tb-werkzeug"><button type="button" className="tb-knopf" onClick={onStamm}>{tt("Signale im Stamm bearbeiten")}</button></div> : null}
    </section>
  );
}

/** Le défaut du fichier (banc maison audit-schirm-rendu : un écran par fichier) : la section « Signale » du Stamm. */
export default SignaleReferenz;
