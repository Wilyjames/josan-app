// ============================================================
//  07.11.2026 · MINEURS PAIE — LE VERTRAGVERLAUF DES CONTRATS CHANGÉS AVANT LE CORRECTIF (AUDIT-lohn, réserve 2
//  du rejeu de d8ff85a06). L-B4/L-M9 ont donné une date à la Vertragsart (`ma.vertragVerlauf`, écrit par
//  `vertragWechsel`) ; un contrat changé AVANT n'a pas de Verlauf : ses mois passés se rejouent encore contre le
//  contrat d'aujourd'hui. Mais chaque changement a laissé sa trace au journal : « vertragsart_geaendert »
//  (App.jsx, domaine lohn : ref.mitarbeiter = le nom, vorher → nachher, ts).
//
//  LA RECONSTRUCTION (pure) : pour chaque fiche, ses événements dans l'ordre du temps sont rejoués par le MÊME
//  écrivain (`vertragWechsel`, le jour de l'événement). Elle ne s'écrit que si elle est COHÉRENTE : la chaîne
//  doit finir sur le contrat d'aujourd'hui, et chaque `vorher` doit être le contrat que la chaîne tenait. Sinon
//  la fiche va aux `konflikte` avec sa raison, et rien ne s'écrit pour elle (on n'invente pas un contrat).
//  Une entrée déjà présente dans le Verlauf FAIT FOI (même `bis`) : la reconstruction ne fait qu'ajouter.
//
//  L'APPLICATION passe par la porte de l'app (`stammdatenSchreiben`, sous `sSeriell`), jamais par SQL ; par défaut
//  elle ne fait que CALCULER (`anwenden: false`). La jouer en production est l'affaire de A.
// ============================================================
import { vertragWechsel } from "../../lib/vertrag.js"; import { lohnMineurAn, LOHN_MINEURS } from "../../lib/lohnMineurs.js";
import { gleicherName } from "../../lib/format.js";
import { normSd } from "../../lib/lohn.js";
import { stammGruppeDarf } from "../../lib/roles.js";
import { stammdatenLesen, stammdatenSchreiben } from "../../lib/lohnsaetze.js";
import { sSet, sSeriell } from "../../lib/storage.js";
import { logEreignis, verlaufListe } from "../../lib/verlauf.js";

const AKTION = "vertragsart_geaendert";
const leer = (v) => v == null || v === "" || v === "—";
const id = (v) => (leer(v) ? "" : String(v));
const tagVon = (ts) => { const d = new Date(ts); if (isNaN(d)) return ""; return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const nameVon = (e) => (e && e.ref && typeof e.ref === "object" ? e.ref.mitarbeiter : null) || (e && e.details && e.details.mitarbeiter) || "";
const schluessel = (l) => JSON.stringify((l || []).map((x) => [x.bis, String(x.vertrag || "")]));

export function vertragVerlaufAusJournal(sd, ereignisse = []) {
  const ev = (ereignisse || []).filter((e) => e && e.aktion === AKTION && tagVon(e.ts) && nameVon(e))
    .slice().sort((a, b) => (String(a.ts) < String(b.ts) ? -1 : String(a.ts) > String(b.ts) ? 1 : 0));
  const plan = [], konflikte = [];
  for (const ma of (sd && sd.mitarbeiter) || []) {
    if (!ma || !ma.name) continue;
    const eigene = ev.filter((e) => gleicherName(nameVon(e), ma.name));
    if (!eigene.length) continue;
    if (((sd && sd.mitarbeiter) || []).filter((m) => m && gleicherName(m.name, ma.name)).length > 1) { konflikte.push({ maId: ma.id, name: ma.name, grund: "Zwei Personen tragen diesen Namen, und das Journal nennt nur den Namen" }); continue; }
    let stand = { vertrag: id(eigene[0].vorher) || undefined }, grund = null;
    for (const e of eigene) {
      if (id(e.vorher) !== String(stand.vertrag || "")) { grund = `Journal ${tagVon(e.ts)} : vorher « ${id(e.vorher) || "—"} », die Kette hielt « ${stand.vertrag || "—"} »`; break; }
      stand = { ...stand, ...vertragWechsel(stand, id(e.nachher), tagVon(e.ts)) };
    }
    if (!grund && String(stand.vertrag || "") !== String(ma.vertrag || "")) grund = `Kette endet auf « ${stand.vertrag || "—"} », die Fiche trägt « ${ma.vertrag || "—"} »`;
    if (grund) { konflikte.push({ maId: ma.id, name: ma.name, grund }); continue; }
    const da = Array.isArray(ma.vertragVerlauf) ? ma.vertragVerlauf : [];
    const neu = [...da, ...(stand.vertragVerlauf || []).filter((x) => !da.some((d) => d && d.bis === x.bis))]
      .sort((a, b) => (a.bis < b.bis ? -1 : a.bis > b.bis ? 1 : 0));
    if (schluessel(neu) !== schluessel([...da].sort((a, b) => (a.bis < b.bis ? -1 : 1)))) plan.push({ maId: ma.id, name: ma.name, vorher: da, nachher: neu });
  }
  return { plan, konflikte };
}

export function vertragVerlaufAnwenden(sd, plan = []) {
  const je = new Map((plan || []).map((p) => [p.maId, p.nachher]));
  return { ...sd, mitarbeiter: ((sd && sd.mitarbeiter) || []).map((m) => (m && je.has(m.id) ? { ...m, vertragVerlauf: je.get(m.id) } : m)) };
}

/** Calcule (et, avec `anwenden`, écrit) le Verlauf reconstruit. Retour : { plan, konflikte, geschrieben }. */
export async function vertragVerlaufNachtragen({ akteur = {}, anwenden = false, ereignisse = null, lesen = stammdatenLesen, schreiben = sSet } = {}) {
  const drole = akteur && akteur.drole;
  const journal = ereignisse || (await verlaufListe("lohn"));
  if (anwenden && !lohnMineurAn(LOHN_MINEURS.VERTRAG_VERLAUF)) throw new Error("Nachtrag des Vertragsverlaufs ist ausgeschaltet (lohn:vertrag_verlauf_nachtrag).");   // D1 (13.11) : écrire seulement sous la clé ; lire (plan) reste libre
  if (!anwenden) { const sd = normSd(await lesen()); return { ...vertragVerlaufAusJournal(sd, journal), geschrieben: false }; }
  const r = await sSeriell("app:stammdaten", async () => {
    const frisch = normSd(await lesen());
    if (!stammGruppeDarf("lohn", drole, frisch.schreibrechte || null)) throw new Error("Keine Berechtigung — diese Rolle ändert keine Vertragsart");
    const out = vertragVerlaufAusJournal(frisch, journal);
    if (!out.plan.length) return { ...out, geschrieben: false };
    const ok = await stammdatenSchreiben(vertragVerlaufAnwenden(frisch, out.plan), { schreiben, drole });
    if (ok === false) throw new Error("Stammdaten nicht gespeichert — der Server hat die Änderung abgelehnt.");
    return { ...out, geschrieben: true };
  });
  if (r.geschrieben) for (const p of r.plan) logEreignis({ domaene: "lohn", aktion: "vertragsverlauf_nachgetragen", ref: { mitarbeiter: p.name }, details: { maId: p.maId, quelle: AKTION },
    vorher: JSON.stringify(p.vorher), nachher: JSON.stringify(p.nachher) }).catch(() => {});
  return r;
}
