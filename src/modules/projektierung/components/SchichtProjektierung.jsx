// ============================================================
//  PROJEKTIERUNG · LA PUCE D'UNE SCHICHT, ET LE RACCORD DANS LA COQUE
//
//  Ordre du propriétaire, 16.11.2026 : « le raccord avec le reste de l'app
//  doit être optimisé ». Deux composants, tous deux ÉTEINTS quand la clé
//  `projektierung:modul` l'est (ils rendent `null` avant tout hook, toute
//  lecture et tout chargement : l'app est celle d'avant) :
//
//    · `SchichtProjektierung` (export par défaut) : dans le détail d'une
//      Schicht, une ligne par numéro de Sicherungsplan cité — l'état de sa
//      Projektierung et le lien qui ouvre le module sur ce dossier (ou sur
//      la lecture du plan quand aucun dossier n'existe) ;
//    · `ProjektierungAnschluss` : invisible, à monter une fois dans la coque
//      de la Disposition. Il ouvre la vue quand un saut est demandé
//      (sprung.js) et tient les Erinnerungen du module dans la cloche
//      (meldungen.js), à la manière des sentinelles de la maison
//      (projekte/components/LvWaechter.jsx).
//
//  Ce fichier reste léger pour la coque : le magasin des dossiers
//  (repository.js, et avec lui les règles de calcul) n'est chargé qu'à la
//  demande, module allumé.
//
//  Calcul : verbindung.js, meldungen.js (bancs à leur nom).
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { berlinTag, dayDate, isoDay, montagVonWeekTag } from "../../../lib/dates.js";
import { ALLE_PROFILE } from "../../../lib/roles.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { waechterTor, sollSignatur, istVerweigerung } from "../../notifications/waechterTor.js";
import { projektierungDarf, projektierungModulAn } from "../schalter.js";
import { STAND_WORT, nummernDerSchicht, nummernImPlan, schichtVerbindung, verbindungLaden } from "../verbindung.js";
import { MELDUNG_PRAEFIX, MELDUNG_TYP, meldungEmpfaenger, projektierungMeldungen } from "../meldungen.js";
import { verbindungText } from "../hinweisTextVerbindung.js";
import { SPRUNG_ANSICHT, sprungAbonnieren, sprungAnfordern, sprungNehmen } from "../sprung.js";

const STAND_CHIP = { fehlt: "kf-chip orange", entwurf: "kf-chip grau", zur_pruefung: "kf-chip orange", geprueft: "kf-chip gruen", abgelaufen: "kf-chip orange" };
const EINE_MINUTE = 60_000;

/** L'index et les validités des numéros demandés, par la porte de lecture du module. */
async function lesen(nummern) {
  const { projektierungRepository } = await import("../repository.js");
  return verbindungLaden(nummern, projektierungRepository);
}

/** Le jour de la Schicht, à partir de la clé de la Baustelle (`<weekTag>|<bi>`) et de l'index du jour. */
function schichtTag(baustelleKey, tag) {
  const weekTag = String(baustelleKey || "").split("|")[0];
  return isoDay(dayDate(montagVonWeekTag(weekTag), tag)) || null;
}

function Zeilen({ z, datum, gehZu }) {
  const nummern = useMemo(() => nummernDerSchicht(z), [z]);
  const q = useQuery({ queryKey: ["projektierung", "verbindung", nummern.join(",")], queryFn: () => lesen(nummern), enabled: nummern.length > 0, staleTime: EINE_MINUTE });
  if (!nummern.length) return null;
  const gelesen = q.isSuccess && q.data && Array.isArray(q.data.eintraege);
  const zeilen = gelesen ? schichtVerbindung(z, q.data.eintraege, { datum, heute: berlinTag(new Date()) }).zeilen : [];
  const springe = (ziel) => (gehZu ? gehZu(ziel) : sprungAnfordern(ziel));
  return (
    <div className="hint no-print" data-anker="schicht-detail.projektierung">
      {!gelesen && <span className="kf-chip grau">{tt("Projektierung")}: {tt(q.isLoading ? "wird gelesen" : "nicht gelesen")}</span>}
      {gelesen && !q.data.frisch && <div className="fns">{tt(verbindungText("verbindung_nicht_frisch"))}</div>}
      {zeilen.map((s) => (
        <div key={s.nummer} data-anker="schicht-detail.projektierung.zeile" data-stand={s.stand}>
          <b className="tnum">{s.nummer}</b>{" "}
          <span className={STAND_CHIP[s.stand] || "kf-chip grau"}>{tt("Projektierung")}: {tt(STAND_WORT[s.stand])}</span>{" "}
          <button type="button" className="linkbtn" onClick={() => springe({ nummer: s.nummer, id: s.id })}>
            {tt(s.id ? "Projektierung öffnen" : "Sicherungsplan lesen")}
          </button>
          {s.hinweise.map((h) => <div key={h.code} className="fns">{tt(verbindungText(h.code))}</div>)}
        </div>
      ))}
    </div>
  );
}

/**
 * La puce du détail d'une Schicht.
 * @param {object} p
 * @param {object} p.z              le Zusatz de la cellule de jour
 * @param {string} [p.baustelleKey] `<weekTag>|<bi>` (donne le jour de la Schicht, avec `tag`)
 * @param {number} [p.tag]          index du jour dans la semaine
 * @param {string} [p.datum]        le jour de la Schicht en ISO, s'il est déjà connu de l'appelant
 * @param {string} [p.drole]        profil courant
 * @param {Function} [p.gehZu]      reçoit `{ nummer, id }` ; sans elle, le saut est demandé à `ProjektierungAnschluss`
 */
export default function SchichtProjektierung({ z, baustelleKey = "", tag = 0, datum = null, drole = null, gehZu = null }) {
  if (!projektierungModulAn() || !projektierungDarf(drole)) return null;
  return <Zeilen z={z} datum={datum || schichtTag(baustelleKey, tag)} gehZu={gehZu} />;
}

function Anschluss({ weeks, oeffneZiel }) {
  // ① Le saut : la puce dépose sa cible (sprung.js), la coque ouvre la vue ;
  //    refusée, la cible est retirée pour ne pas ouvrir un dossier plus tard.
  useEffect(() => sprungAbonnieren(() => {
    if (typeof oeffneZiel !== "function" || oeffneZiel({ view: SPRUNG_ANSICHT }) === false) sprungNehmen();
  }), [oeffneZiel]);

  // ② Les Erinnerungen. Le jour est un état : il réveille le calcul tous les quarts d'heure.
  const [heute, setHeute] = useState(() => berlinTag(new Date()));
  useEffect(() => {
    const id = setInterval(() => setHeute(berlinTag(new Date())), 15 * EINE_MINUTE);
    return () => clearInterval(id);
  }, []);
  const nummern = useMemo(() => nummernImPlan(weeks), [weeks]);
  const q = useQuery({ queryKey: ["projektierung", "verbindung", nummern.join(",")], queryFn: () => lesen(nummern), staleTime: EINE_MINUTE });
  const [tor] = useState(() => waechterTor());
  useEffect(() => {
    // Jamais sur une source vide ou non lue (n°266) : un plan pas encore chargé
    // ou un index lu dans le miroir ressemblerait à « plus rien à signaler ».
    if (!Array.isArray(weeks) || !weeks.length || !q.isSuccess || !q.data || !Array.isArray(q.data.eintraege) || !q.data.frisch) return;
    const empfaenger = meldungEmpfaenger(ALLE_PROFILE, projektierungDarf);
    const { meldungen, soll } = projektierungMeldungen({ weeks, eintraege: q.data.eintraege, heute, empfaenger });
    if (!empfaenger.length) return;
    tor.lauf(sollSignatur(meldungen.map((m) => [m.id, m.titel, m.text])), async () => {
      if (meldungen.length) await notificationsRepository.sendeAlle(meldungen);
      await notificationsRepository.raeumeAuf({ praefix: MELDUNG_PRAEFIX, typen: [MELDUNG_TYP], sollIds: soll });
    }).catch((e) => { if (!istVerweigerung(e)) console.warn("[projektierung] Erinnerungen", e); });
  }, [weeks, heute, q.isSuccess, q.data, tor]);
  return null;
}

/**
 * Le raccord invisible, à monter une fois dans la coque de la Disposition.
 * @param {object} p
 * @param {Array} p.weeks          `data.weeks`
 * @param {string} p.drole         profil courant
 * @param {Function} p.oeffneZiel  la porte de navigation de la coque
 */
export function ProjektierungAnschluss({ weeks, drole, oeffneZiel }) {
  if (!projektierungModulAn() || !projektierungDarf(drole)) return null;
  return <Anschluss weeks={weeks} oeffneZiel={oeffneZiel} />;
}
