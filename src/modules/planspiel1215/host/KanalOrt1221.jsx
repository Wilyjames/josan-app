// ============================================================
//  PLANSPIEL · L8 P-V2-KANAL-ORT (compte 3, 21.12.2026, ordre n°138) — la section « Tausch und Erinnerungen » sous l'intérieur du lieu
//  « Kommunikation ». Chargée à la demande par le pied host/pied1221/kanalOrt.js, SEULEMENT clé planspiel:v2_kanal_ort_1221 AN.
//  MONTE v2/ansicht/tausch/TauschVerlauf.jsx sans le réécrire : ses données sont celles qu'il lit déjà (vraies demandes, appStand ;
//  clés concept:v2_tausch_verlauf_1220, concept:v2_tausch_echt_1219, concept:v2_echte_daten_1217), son droit celui de l'écran
//  (profil de la ville). Une étape non lue : « nicht gelesen ». Les relances retirées : règle du serveur, son état seulement ; la liste
//  des relances retirées n'a aucune lecture dans l'app → « nicht gelesen ». Aucun nom, aucun motif. Lecture seule.
//  REPRISE (21.12, V2_HOSTS gelé n°146) : ce fichier n'importe plus la V2. TauschVerlauf.jsx / tauschVerlaufEcht.js n'ont aucun
//  hôte inscrit qui les donne (PlanungsPanel.jsx garde tauschVerlaufDazu pour lui) → §4.1 Tausch BLOQUÉ : « nicht verfügbar ».
//  Les Erinnerungen (règle du serveur, clé lue par lib/schalterKarte.js) restent.
//  HÔTES (21.12, autorisation du Chef, LISTE-BLOQUE-HOTES-1221) : ce fichier est inscrit dans V2_HOSTS → tausch/TauschVerlauf.jsx et
//  tausch/tauschVerlaufEcht.js. Clé fix:planspiel_l8_ecrans_v2_1221 (livrée AUS, pas de ligne dans plan.js) : AUS = la section
//  ci-dessus à l'octet, aucun module V2 chargé (import() dynamique, jamais exécuté) ; AN = §4.1 le Verlauf des Tausche réel (ses
//  clés, son droit). La liste des relances retirées : clé AUS → inchangée (« nicht gelesen ») ; clé AN → ci-dessous.
//  RAPPELS ANNULÉS (21.12, autorisation du Chef 21.12, L8 §4.1, totaux seulement) : sous la même clé AN, la liste se lit par la
//  fonction serveur v2_erinnerungen_zurueckgezogen(p_von, p_bis) (7 jours de Berlin). Gardé : le jour et le nombre, rien d'autre
//  (jamais une identité, jamais un id). Fonction absente, erreur ou rendu illisible → « nicht gelesen ». Clé AUS : rien appelé.
// ============================================================
import React, { useEffect, useState } from "react";
import { schalterAn } from "../../../lib/schalterKarte.js"; import { vorabRpc, REGEL } from "../../../lib/refusVorab1218.js";
import { erinnerungSofortZustand } from "./kanalOrt1221.js";

export const KANAL_ORT_CSS = `
.ps1215 .pli-v2kanal{margin:.75rem 0 0;padding:.75rem;border:1px solid var(--ps-rand,#1D3549);border-radius:1rem;background:var(--ps-kn,#13283A);color:var(--tx-body,#B9CEDC);line-height:1.45;font-size:var(--fs-md)}
.ps1215 .pli-v2kanal h2{margin:0 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-lg,0.9375rem)}
.ps1215 .pli-v2kanal h3{margin:.75rem 0 .25rem;color:var(--tinte,#F2F7FA);font-size:var(--fs-md)}
.ps1215 .pli-v2kanal p{margin:.25rem 0}
`;

export const TEXT = Object.freeze({
  titel: "Tausch und Erinnerungen",
  intro: "Wie ein Tausch läuft und was mit den Erinnerungen geschieht, wenn jemand antwortet. Nur lesen: hier wird nichts geändert.",
  tausch: "Tausch · vier Stände",
  tauschGesperrt: "Verlauf der Tausche: nicht verfügbar.",
  tauschAus: "Verlauf der Tausche: ausgeschaltet, nicht gezeigt.",
  tauschRecht: "Verlauf der Tausche: dein Profil darf ihn nicht sehen.",
  laedt: "Verlauf der Tausche: wird geladen …",
  erinnerung: "Erinnerungen nach einer Antwort",
  sofortAn: "Regel des Servers: eine Antwort zieht die offenen Erinnerungen sofort zurück. Eingeschaltet.",
  sofortAus: "Regel des Servers: ausgeschaltet. Offene Erinnerungen werden erst beim täglichen Lauf zurückgezogen.",
  liste: "Welche Erinnerungen zurückgezogen wurden: nicht gelesen (die App hat dafür keine Lesung).",
  listeLaedt: "Welche Erinnerungen zurückgezogen wurden: wird gelesen …",
  listeNicht: "Welche Erinnerungen zurückgezogen wurden: nicht gelesen (die Lesung des Servers antwortet nicht).",
  listeKopf: "Zurückgezogene Erinnerungen der letzten 7 Tage, nur Summen:",
  listeLeer: "Zurückgezogene Erinnerungen der letzten 7 Tage: keine.",
});

/** HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : la clé des écrans V2 de la section. AUS = rien chargé. */
export const ECRANS_V2_SCHALTER = "fix:planspiel_l8_ecrans_v2_1221";
export function ecransV2An(an = schalterAn) {
  try { return an(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
let ecransV2 = null, ecransV2P = null;
/** Charge les écrans V2 (import() dynamique : appelé seulement sous la clé AN). */
export function ecransV2Laden() {
  if (!ecransV2P) {
    ecransV2P = Promise.all([import("../../v2/ansicht/tausch/TauschVerlauf.jsx"), import("../../v2/ansicht/tausch/tauschVerlaufEcht.js")])
      .then(([t, e]) => (ecransV2 = { TauschVerlauf: t.TauschVerlauf, tauschVerlaufLesen: e.tauschVerlaufLesen, profilAusAkteur: e.profilAusAkteur }));
    ecransV2P.catch(() => { ecransV2P = null; });
  }
  return ecransV2P;
}
/** Les écrans déjà chargés (null tant que rien n'est chargé — clé AUS : toujours null). */
export const ecransV2Stand = () => ecransV2;
function useEcransV2(an) {
  const [m, setM] = useState(null);
  useEffect(() => {
    if (!an || ecransV2) return undefined;
    let lebt = true;
    ecransV2Laden().then((x) => { if (lebt) setM(x); }, () => {});
    return () => { lebt = false; };
  }, [an]);
  return an ? (m || ecransV2) : null;
}

const JETZT = () => Date.now();
/** RAPPELS ANNULÉS (autorisation du Chef 21.12, L8 §4.1, totaux seulement) : la fonction serveur, son nom littéral (garde H4 ③). */
export const RUECKZUG_FUNKTION = "v2_erinnerungen_zurueckgezogen";
const berlinTag = (ms) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
/** Les 7 jours de Berlin qui finissent aujourd'hui → { von, bis } en JJJJ-MM-TT. */
export function rueckzugZeitraum(jetztMs = Date.now()) {
  const bis = berlinTag(jetztMs);
  const t = new Date(`${bis}T12:00:00Z`); t.setUTCDate(t.getUTCDate() - 6);
  return { von: t.toISOString().slice(0, 10), bis };
}
const ttmmjjjj = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
/** Le rendu du serveur → { gelesen: true, zeilen: [{ tag: "TT.MM.JJJJ", anzahl }] } (jour et nombre SEULEMENT) | { gelesen: false }. */
export function rueckzugBereinigen(data) {
  if (!Array.isArray(data)) return { gelesen: false };
  const summe = new Map();
  for (const z of data) {
    const tag = z && typeof z.tag === "string" ? z.tag.slice(0, 10) : "";
    const n = z ? Number(z.anzahl) : NaN;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(tag) || !Number.isInteger(n) || n < 0) return { gelesen: false };
    summe.set(tag, summe.has(tag) ? summe.get(tag) + n : n);
  }
  return { gelesen: true, zeilen: [...summe.keys()].sort().map((t) => ({ tag: ttmmjjjj(t), anzahl: summe.get(t) })) };
}
/** La lecture (clé AN seulement) : client injecté par les bancs ; sinon le client de l'app, chargé à la demande. */
export async function rueckzugLesen({ von, bis, client = null } = {}) {
  try {
    const sb = client || (await import("../../../supabase.js")).supabase;
    const { data, error } = await vorabRpc(RUECKZUG_FUNKTION, REGEL.LEITUNG, () => sb.rpc(RUECKZUG_FUNKTION, { p_von: von, p_bis: bis }));   // zwilling_regler_leitung : un autre profil n'est pas demandé (fix:refus_vorab_1218)
    return error ? { gelesen: false } : rueckzugBereinigen(data);
  } catch { return { gelesen: false }; }
}
/** Ce que fait la section au montage : clé AUS → null, rien appelé ; AN → la lecture des 7 jours, tout échec = { gelesen: false }. */
export function rueckzugHolen(an, lesen = rueckzugLesen, jetzt = JETZT) {
  if (!an) return null;
  return Promise.resolve().then(() => lesen(rueckzugZeitraum(jetzt()))).then((x) => (x && x.gelesen === true ? x : { gelesen: false }), () => ({ gelesen: false }));
}
function useRueckzug(an, lesen, jetzt) {
  const [r, setR] = useState(null);
  useEffect(() => {
    const p = rueckzugHolen(an, lesen, jetzt);
    if (!p) return undefined;
    let lebt = true;
    p.then((x) => { if (lebt) setR(x); });
    return () => { lebt = false; };
  }, [an, lesen, jetzt]);
  return r;
}
/** Clé AN : la liste des rappels annulés. `r` : null (lecture en cours) | { gelesen: false } | { gelesen: true, zeilen }. */
export function RueckzugTeil({ r }) {
  if (!r) return <p data-v2kanal-liste="laedt" data-v2-laedt="">{TEXT.listeLaedt}</p>;
  if (r.gelesen !== true) return <p data-v2kanal-liste="nicht-gelesen">{TEXT.listeNicht}</p>;
  if (!r.zeilen.length) return <p data-v2kanal-liste="leer">{TEXT.listeLeer}</p>;
  return (
    <div data-v2kanal-liste="gelesen">
      <p>{TEXT.listeKopf}</p>
      <ul>{r.zeilen.map((z) => <li key={z.tag} data-v2kanal-rueckzug={z.tag}>{`am ${z.tag}: ${z.anzahl} ${z.anzahl === 1 ? "Erinnerung" : "Erinnerungen"} zurückgezogen`}</li>)}</ul>
    </div>
  );
}
/** Clé AN : §4.1, le Verlauf réel (même lecture et même droit que l'écran de PlanungsPanel). */
export function TauschTeil({ profil = null, m, lesen = m.tauschVerlaufLesen }) {
  let r = null;
  try { r = lesen({ profil: m.profilAusAkteur(profil ? { drole: profil } : null) }); } catch { r = { aus: true }; }
  return (
    <div data-teil-block="4.1" data-v2kanal-tausch={!r || r.aus ? "aus" : !r.recht ? "recht" : r.gelesen ? "gelesen" : "nicht"}>
      {!r || r.aus ? <p>{TEXT.tauschAus}</p> : !r.recht ? <p>{TEXT.tauschRecht}</p> : <m.TauschVerlauf r={r} />}
    </div>
  );
}

/** La section. `profil` : le profil de la ville ; `zustand` : porte des bancs. */
export function KanalOrt({ profil = null, zustand = erinnerungSofortZustand, lesen = undefined, rueckzug = rueckzugLesen, jetzt = JETZT }) {
  const v2an = ecransV2An();
  const m = useEcransV2(v2an);
  const rz = useRueckzug(v2an, rueckzug, jetzt);
  const sofort = (() => { try { return zustand(); } catch { return "aus"; } })();
  return (
    <section className="pli-v2kanal" aria-label={TEXT.titel} data-v2kanal="an">
      <style>{KANAL_ORT_CSS}</style>
      <h2>{TEXT.titel}</h2>
      <p>{TEXT.intro}</p>
      <h3 data-teil-titel="4.1">{TEXT.tausch}</h3>
      {!v2an ? <div data-teil-block="4.1" data-v2kanal-tausch="nicht-verfuegbar"><p data-nicht-verfuegbar="">{TEXT.tauschGesperrt}</p></div>
        : !m ? <div data-teil-block="4.1" data-v2kanal-tausch="laedt"><p data-v2-laedt="">{TEXT.laedt}</p></div>
        : <TauschTeil profil={profil} m={m} lesen={lesen} />}
      <h3 data-teil-titel="4.1-erinnerung">{TEXT.erinnerung}</h3>
      <p data-v2kanal-sofort={sofort}>{sofort === "an" ? TEXT.sofortAn : TEXT.sofortAus}</p>
      {!v2an ? <p data-v2kanal-liste="nicht">{TEXT.liste}</p> : <RueckzugTeil r={rz} />}
    </section>
  );
}
export default KanalOrt;
