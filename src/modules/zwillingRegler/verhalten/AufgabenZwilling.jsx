// ============================================================
//  Z1 · F5b (13.12.2026) — AUFGABEN à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien calculé,
//  RIEN LU). Règles : aufgabenZwilling.js. Chaque panneau externe teste la clé et rend null ; le panneau interne fait
//  les lectures (hooks existants des modules) seulement allumé.
//   · MeineAufgabenZwilling (todos, AufgabeSchirm) : la Koordination déjà lue par l'écran (`ko`) + le registre des
//     écarts (la même requête NK_QK que le registre) pour mesurer les faits des tâches.
//   · AnfrageAufgabenZwilling (msgs, MsgsView) : un bouton « Als Aufgabe anlegen » par anfrage ouverte ; écrit par la
//     porte EXISTANTE `koordinationRepository.todoSpeichern` (torWache « koordination », journal aufgabe_angelegt),
//     via useKoordination — seulement sur le clic.
//   · TagesberichtVorschlag : TagesberichtZwilling.jsx (fichier à part : il lit le contexte du coin todo).
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { heuteIso } from "../../../lib/dates.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { NK_QK, nkOffeneSchritte } from "../../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../../lib/audit/nkGelesen1226.js";
import { entscheidungenFuerOhneVeroeffentlichung, entscheidungAbgleich, ENTSCHEIDUNG_REF_TABELLE } from "../../../lib/entscheidungen.js";
import { useKoordination } from "../../koordination/hooks.js";
import { KOORD_ROLLEN, istUeberfaellig, massgeblicheFrist } from "../../koordination/logic.js";
import { weltFuerKoordination } from "../../koordination/sichten.js";
import { modulVerhaltenAn } from "./schalter.js";
import { eigeneAufgaben, meineAufgabenBefund, anfrageAufgabenBefund } from "./aufgabenZwilling.js";
import ZwillingBefund, { ZVH_RUHIG_CSS } from "./ZwillingBefund.jsx";
import { ZVH_CSS } from "./stil.js";

const selbst = (b) => b;
const ein = (an) => (an === undefined ? modulVerhaltenAn() : !!an);

// ------------------------------------------------------------------------------------------------
//  todos
// ------------------------------------------------------------------------------------------------
function MeineAufgabenInnen({ ko, drole, kontoId }) {
  const nkQ = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() });
  const nks = nkQ.data !== undefined && !nkQ.isError && Array.isArray(nkQ.data) ? nkQ.data : null;
  const gelesen = !!(ko && ko.gelesen);
  const alle = gelesen ? ko.todos : null;
  const akten = gelesen ? ko.entscheidungen : undefined;
  const daten = useMemo(() => {
    const todos = eigeneAufgaben(alle, { rolle: drole, id: kontoId });
    if (!todos) return { todos: null };
    const nkOffen = nks ? nkOffeneSchritte(nks, { jetzt: new Date().toISOString() }) : null;
    // le monde que CET écran a mesuré, et rien d'autre (une source absente reste « nicht gemessen »)
    const welt = weltFuerKoordination({
      jetzt: new Date().toISOString(), akten,
      todosUeberfaellig: alle.filter((t) => istUeberfaellig(t)).length,
      todosBlockiert: alle.filter((t) => t && t.status === "blockiert").map((t) => ({ id: t.id, titel: t.titel, frist: massgeblicheFrist(t) })),
      nkWirksamkeitOffen: nkOffen ? nkOffen.wirksamkeitOffen : undefined,
      nkFristUeberschritten: nkOffen ? nkOffen.fristUeberschritten : undefined,
      nkBewertungOffen: nkOffen ? nkOffen.bewertungOffen : undefined, nkMassnahmeFehlt: nkOffen ? nkOffen.massnahmeFehlt : undefined,
    });
    let faelle, abgleich;
    try { faelle = entscheidungenFuerOhneVeroeffentlichung(drole, welt); } catch { faelle = null; }
    try { abgleich = entscheidungAbgleich(todos.filter((t) => t && t.refTabelle === ENTSCHEIDUNG_REF_TABELLE).map((t) => t.refId).filter(Boolean), welt); } catch { abgleich = null; }
    return { todos, faelle, abgleich };
  }, [alle, akten, nks, drole, kontoId]);
  return <ZwillingBefund an rechne={meineAufgabenBefund} daten={daten} ueber="Zwilling · Meine Aufgaben nach Wirkung" anker="zwilling.meine-aufgaben" />;
}
/** todos (AufgabeSchirm) : `ko` = la Koordination que l'écran a déjà lue. */
export default function MeineAufgabenZwilling({ ko, drole = "", kontoId = "", an = undefined }) {
  if (!ein(an)) return null;
  return <MeineAufgabenInnen ko={ko} drole={drole} kontoId={kontoId} />;
}

// ------------------------------------------------------------------------------------------------
//  msgs
// ------------------------------------------------------------------------------------------------
function AnlegenKnopf({ z, anlegen }) {
  const [laeuft, setLaeuft] = useState(false);
  const grund = laeuft ? "Läuft gerade." : !z.frei || typeof anlegen !== "function" ? z.grund || "Auf diesem Schirm nicht verfügbar." : "";
  const los = async () => { if (grund) return; setLaeuft(true); try { await anlegen(z.aufgabe); } catch { /* la porte dit elle-même son refus */ } finally { setLaeuft(false); } };
  return <button type="button" className="zvh-k zvh-mehr" data-anker="zwilling.anfrage-als-aufgabe" disabled={!!grund} title={tt(grund)} onClick={los}>{tt("Als Aufgabe anlegen")}</button>;
}

/** La vue (sans lecture) : la liste des anfragen, chacune avec son geste. Exportée pour les scènes. */
export function AnfrageAufgabenAnsicht({ befund: b, anlegen = null, anker = "zwilling.anfrage-aufgaben" }) {
  const [alle, setAlle] = useState(false);
  if (!b) return null;
  const ueber = "Zwilling · Nachricht wird Aufgabe";
  if (b.ruhig) return <ZwillingBefund an rechne={selbst} daten={b} ueber={ueber} anker={anker} />;   // l'état calme : celui du panneau commun
  const sicht = alle ? b.zeilen : b.zeilen.slice(0, 6);
  return (
    <section className="zvh no-print" data-anker={anker} aria-label={tt(ueber)}>
      <style>{ZVH_CSS + ZVH_RUHIG_CSS}</style>
      <div className="zvh-kopf"><div className="zvh-kopf-t">
        <span className="zvh-ueber">{tt(ueber)}</span>
        <h3 className="zvh-titel">{tt(b.titel)}</h3>
        <p className="zvh-sub">{tt(b.sub)}</p>
      </div></div>
      <ul className="zvh-zahlen" aria-label={tt("Kennzahlen")}>
        {b.zahlen.map((z, i) => <li key={i} className="zvh-zahl" data-ton={z.ton}><b>{z.n}</b><span>{tt(z.text)}</span></li>)}
      </ul>
      <ul className="zvh-liste" aria-label={tt(b.listeLabel)}>
        {sicht.map((z) => (
          <li key={z.key} className="zvh-z" data-ton={z.ton} data-anker="zwilling.befund-zeile">
            <span className="zvh-tag">{tt(String(z.tag || ""))}{z.klein ? <small>{tt(String(z.klein))}</small> : null}</span>
            <span className="zvh-was"><b>{z.wer}</b>{z.was ? ` · ${tt(z.was)}` : ""}</span>
            <span className="zvh-grund">{z.angelegt || !z.frei ? tt(z.grund) : tt(z.grundAnfrage)}{z.frei ? <><br /><AnlegenKnopf z={z} anlegen={anlegen} /></> : null}</span>
          </li>
        ))}
      </ul>
      {b.zeilen.length > 6 ? <button type="button" className="zvh-k zvh-mehr" onClick={() => setAlle(!alle)}>{tt(alle ? "Weniger zeigen" : "Alle zeigen")}{alle ? "" : ` (${b.zeilen.length})`}</button> : null}
    </section>
  );
}

function AnfrageAufgabenInnen({ msgs, mitarbeiter, weeks, sichtbar, drole, schreibRechte, heute, jetzt, toast }) {
  const ko = useKoordination({ drole, schreibRechte });
  const [offen] = useState(() => Date.now());   // l'instant de l'ouverture : le rendu reste pur
  const todos = ko && ko.gelesen ? ko.todos : null;
  const befund = useMemo(() => {
    try {
      return anfrageAufgabenBefund({ msgs, mitarbeiter, weeks, sichtbar: typeof sichtbar === "function" ? sichtbar : () => true, heute: heute || heuteIso(), jetzt: jetzt ?? offen, todos, drole,
        darf: (() => { try { return darfSchreiben("koordination", drole, schreibRechte); } catch { return false; } })(), rolleOk: KOORD_ROLLEN.includes(drole) });
    } catch { return null; }
  }, [msgs, mitarbeiter, weeks, sichtbar, heute, jetzt, offen, todos, drole, schreibRechte]);
  const anlegen = async (aufgabe) => {
    try { await ko.todoSpeichern(aufgabe); if (toast) toast("✓ " + tt("Aufgabe angelegt")); }
    catch (e) { if (toast) toast(tt((e && e.message) || "Aufgabe nicht angelegt"), "err"); throw e; }
  };
  if (!befund) return null;
  return <AnfrageAufgabenAnsicht befund={befund} anlegen={anlegen} />;
}
/** msgs (MsgsView) : les messages, le registre, le plan et la règle de visibilité de l'écran ; `drole` = le profil principal. */
export function AnfrageAufgabenZwilling({ msgs, mitarbeiter, weeks, sichtbar, drole = "", schreibRechte = null, toast = null, an = undefined, heute = undefined, jetzt = undefined }) {
  if (!ein(an) || !Array.isArray(msgs)) return null;
  return <AnfrageAufgabenInnen msgs={msgs} mitarbeiter={mitarbeiter} weeks={weeks} sichtbar={sichtbar} drole={drole} schreibRechte={schreibRechte} heute={heute} jetzt={jetzt} toast={toast} />;
}
