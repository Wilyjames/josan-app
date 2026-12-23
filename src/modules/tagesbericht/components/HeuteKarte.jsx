// ============================================================
//  TAGESBERICHT · « Heute » — M8 heute (HOTFIX 27.11.2026, demande de la propriétaire : « la GF ne doit pas trop
//  souffrir pour lire le Bericht du jour »). Sous la clé tagesbericht:design SEULEMENT, en tête du Team-Cockpit, AVANT
//  les Kennzahlen : qui a déjà rempli son Bericht du jour, qui pas encore, avec la date du jour. Un clic sur une
//  personne ouvre son Bericht du jour en lecture (onOeffnen → onglet Lesen, positionné sur aujourd'hui et la personne).
//
//  DONNÉES : SEULEMENT la lecture d'équipe qui existe (useTeam → RPC tagesbericht_team, la GF), sur le seul jour
//  d'aujourd'hui. « Abgegeben » = le jour compte comme saisi (teamTagErfasst : un texte, ou un statut sans rapport —
//  Urlaub, Krank, Frei) : l'app n'a pas d'acte « envoyer », « Tag fertig » enregistre. « Geöffnet » = ouvert dans
//  CETTE session (état d'écran, rien n'est écrit) : l'app ne garde AUCUNE trace serveur de la lecture d'un Bericht
//  par la GF (le « gelesen » du Dialog ne vaut que pour les messages). Aucune migration, aucun droit neuf.
//  Aucune couleur ici : les classes tb-* (feuille, bloc « M8 heute »).
// ============================================================
import { nichtAllesGeladen } from "../../../lib/planUngelesen.js"; import { useId } from "react";
import { tt } from "../../../i18n.js";
import { nameAusEmail, nameSauber } from "../../../lib/roles.js";
import { statusLabel } from "../konstanten.js";
import { farbeFuer } from "../farben.js";
import { teamTagErfasst } from "./TeamCockpit.jsx";

const monogramm = (name) => { const w = String(name || "").trim().split(/[\s.-]+/).filter(Boolean);
  return w.length ? (w.length === 1 ? w[0].slice(0, 2) : w[0][0] + w[w.length - 1][0]).toUpperCase() : "?"; };

/** « Freitag, 27.11.2026 » (jour de Berlin donné, seule la date compte). */
export function heuteText(heute) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(heute || ""))) return "";   // jour absent ou illisible : rien plutôt qu'« Invalid Date »
  try {
    return new Date(`${heute}T12:00:00Z`).toLocaleDateString("de-DE",
      { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
  } catch { return String(heute || ""); }
}

/**
 * La liste du jour, dans l'ordre de la lecture d'équipe : [{ profil_id, name, farbe, tag, abgegeben }].
 * `team` = le résultat de tagesbericht_team sur [heute, heute] ; une personne sans jour = pas encore.
 */
export function heuteListe(team, heute, namen = null) {
  const personen = team && Array.isArray(team.personen) ? team.personen : [];
  return personen.filter((p) => p && p.profil_id).map((p) => {
    const tag = (Array.isArray(p.tage) ? p.tage : []).find((t) => t && t.datum === heute) || null;
    const email = String(p.email || "").trim();
    const name = nameSauber((namen || {})[p.profil_id]) || nameAusEmail(email) || email || tt("Person");
    return { profil_id: p.profil_id, name, farbe: (p.person && p.person.farbe) || null, tag, abgegeben: teamTagErfasst(tag) };
  });
}

/** Les ids de ceux qui ont rempli le jour, dans l'ordre de la carte (« Weiter » suit cet ordre). */
export const abgegebenIds = (liste) => (Array.isArray(liste) ? liste : []).filter((p) => p && p.abgegeben).map((p) => p.profil_id);

/** Le premier Bericht du jour pas encore ouvert dans cette session (sinon le premier) ; personne : null. */
export function ersterUngelesen(liste, gesehen) {
  const ids = abgegebenIds(liste);
  return ids.find((id) => !(gesehen && gesehen.has(id))) || ids[0] || null;
}

/** Le suivant après `profil` dans l'ordre de la carte ; au bout : null. */
export function naechsterNach(liste, profil) {
  const ids = abgegebenIds(liste);
  const i = ids.indexOf(profil);
  return i < 0 ? ids[0] || null : ids[i + 1] || null;
}

function zeileText(tag) {
  if (!tag) return "";
  const s = tag.status ? tt(statusLabel(tag.status)) : "";
  const z = tag.von && tag.bis ? `${tag.von}–${tag.bis}` : "";
  return [s, z].filter(Boolean).join(" · ");
}

/**
 * @param {{ heute: string, liste: Array, laedt?: boolean, fehler?: string|null, gesehen?: Set<string>,
 *           onOeffnen: (profil_id: string) => void }} props
 */
export default function HeuteKarte({ heute, liste = [], laedt = false, fehler = null, gesehen = null, onOeffnen }) {
  const id = useId();
  const da = liste.filter((p) => p.abgegeben);
  const offen = liste.filter((p) => !p.abgegeben);
  const farbe = (p) => `tb-farbe-${farbeFuer(p.profil_id, p.farbe)}`;
  return (
    <section className="tb-heute" data-anker="tagesbericht.heute" aria-labelledby={id + "-titel"}>
      <header className="tb-heute-kopf">
        <h3 className="tb-heute-titel" id={id + "-titel"}>{tt("Heute")}</h3>
        <span className="tb-heute-datum">{heuteText(heute)}</span>
        {liste.length ? (
          <span className="tb-heute-zahl" data-anker="tagesbericht.heute.zahl">
            <strong>{!da.length && nichtAllesGeladen() ? "–" : da.length}</strong> {tt("von")} {liste.length} {tt("abgegeben")}
          </span>
        ) : null}
      </header>
      {fehler ? <p className="tb-fehler" role="alert">{fehler}</p>
        : laedt && !liste.length ? <p className="tb-heute-leer" aria-busy="true">{tt("Lade Tagesberichte …")}</p>
        : !liste.length ? <p className="tb-heute-leer">{tt("Heute ist niemand für einen Tagesbericht eingeteilt.")}</p>
        : (
          <div className="tb-heute-spalten">
            <div className="tb-heute-gruppe" data-gruppe="abgegeben">
              <h4 className="tb-heute-ueber">{tt("Abgegeben")} · {da.length}</h4>
              {da.length ? (
                <ul className="tb-heute-liste">
                  {da.map((p) => {
                    const z = zeileText(p.tag);
                    const auf = !!(gesehen && gesehen.has(p.profil_id));
                    return (
                      <li key={p.profil_id}>
                        <button type="button" className="tb-heute-person" data-profil={p.profil_id} data-geoeffnet={auf ? "ja" : undefined}
                          title={p.name} aria-label={`${p.name} — ${tt("Bericht von heute lesen")}`} onClick={() => onOeffnen(p.profil_id)}>
                          <span className={`tb-monogramm tb-heute-mono ${farbe(p)}`} aria-hidden="true">{monogramm(p.name)}</span>
                          <span className="tb-heute-text">
                            <span className="tb-heute-name">{p.name}</span>
                            {z ? <span className="tb-heute-unter">{z}</span> : null}
                          </span>
                          {auf ? <span className="tb-heute-marke">{tt("geöffnet")}</span> : null}
                          <span className="tb-heute-pfeil" aria-hidden="true">›</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : <p className="tb-heute-leer">{tt("Noch niemand.")}</p>}
            </div>
            <div className="tb-heute-gruppe" data-gruppe="offen">
              <h4 className="tb-heute-ueber">{tt("Noch nicht abgegeben")} · {offen.length}</h4>
              {offen.length ? (
                <ul className="tb-heute-liste">
                  {offen.map((p) => (
                    <li key={p.profil_id} className="tb-heute-person tb-heute-person--offen" data-profil={p.profil_id} title={p.name}>
                      <span className={`tb-monogramm tb-heute-mono ${farbe(p)}`} aria-hidden="true">{monogramm(p.name)}</span>
                      <span className="tb-heute-text">
                        <span className="tb-heute-name">{p.name}</span>
                        <span className="tb-heute-unter">{p.tag && p.tag.status ? tt(statusLabel(p.tag.status)) : tt(nichtAllesGeladen() ? "nicht gelesen" : "noch nichts eingetragen")}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : <p className="tb-heute-leer">{tt("Alle haben abgegeben.")}</p>}
            </div>
          </div>
        )}
    </section>
  );
}
