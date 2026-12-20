// PLANSPIEL · PS-C6 · 20.12.2026 — LES LISTES À PLAT des intérieurs Baustelle et Mitarbeiter (clé fix:planspiel_innen_listen_1220, AUS).
// Les lecteurs (lesen/innen/baustelle.js, mitarbeiter.js) rendent déjà ces listes dans leur modèle — Tagesberichte, Leistungsnachweise,
// Tankanfragen — mais aucune vue ne les montrait. Ici : une vue PURE de ce que le lecteur a rendu. Rien n'est lu, rien n'est écrit,
// aucun chiffre n'est inventé : une source absente s'écrit « nicht gelesen » ; une liste lue et vide s'écrit « keine … » (réel).
// Aucune paie, aucun montant, aucun motif d'absence, aucun id technique : seuls la date et un mot de statut sortent.
// Clé AUS (absente, illisible, ≠ « an ») : listenAn() = false, les vues ne montent rien de plus (même balisage, octet pour octet).
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { SPEZIAL_CSS, kwText, gelesen, NICHT_GELESEN } from "./_spezial.js";

export const LISTEN_SCHALTER = "fix:planspiel_innen_listen_1220";
export const listenAn = () => { try { return schalterAn(LISTEN_SCHALTER) === true; } catch { return false; } };

const TAG = /^\d{4}-\d{2}-\d{2}/;
/** « 2026-12-14 » → « 14.12.2026 » ; autre chose → « Datum nicht gelesen ». */
export const datumLang = (d) => {
  const s = typeof d === "string" ? d.trim() : "";
  return TAG.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.${s.slice(0, 4)}` : "Datum nicht gelesen";
};
// Mots de statut connus (jamais un code de machine à l'écran) ; un statut inconnu ne s'écrit pas.
const STATUS_WORT = Object.freeze({
  offen: "offen", angefordert: "angefordert", eingereicht: "eingereicht", abgelehnt: "abgelehnt", geprueft: "geprüft", akzeptiert: "akzeptiert",
  erledigt: "erledigt", entwurf: "Entwurf", fertig: "fertig", vollstaendig: "vollständig", freigegeben: "freigegeben", bestaetigt: "bestätigt",
});
export const statusWort = (s) => {
  const k = typeof s === "string" ? s.trim().toLowerCase() : "";
  return Object.prototype.hasOwnProperty.call(STATUS_WORT, k) ? STATUS_WORT[k] : "";
};

/** Une liste à plat : titre, puis « nicht gelesen » | « keine … » | une ligne par entrée (date TT.MM.JJJJ · statut). */
export function ListenKarte({ titel, wert, leer, teil }) {
  return (
    <div className="p3a-karte" data-teil={teil}>
      <h4>{titel}</h4>
      {!gelesen(wert) || !Array.isArray(wert) ? <span className="p3a-leise">{NICHT_GELESEN}</span>
        : wert.length === 0 ? <span className="p3a-leise">{leer}</span>
        : <ul>{wert.map((z, i) => {
          const st = statusWort(z && z.status);
          return <li key={i}>{datumLang(z && z.datum)}{st ? <> · <span className="p3a-leise">{st}</span></> : null}</li>;
        })}</ul>}
    </div>
  );
}

/** Baustelle : Tagesberichte et Leistungsnachweise de la KW. `innen` = la sortie de lesenInnenBaustelle. */
export function BaustelleListen({ innen }) {
  const o = innen && innen.objekte && !Array.isArray(innen.objekte) ? innen.objekte : {};
  const kw = kwText(innen && innen.kw);
  return (
    <div className="p3a" data-teil="baustelle-listen">
      <style>{SPEZIAL_CSS}</style>
      <h3>{kw} · Berichte</h3>
      <div className="p3a-karten">
        <ListenKarte titel="Tagesberichte" wert={o.tagesberichte} leer={`keine in ${kw}`} teil="tagesberichte" />
        <ListenKarte titel="Leistungsnachweise" wert={o.ln} leer={`keine in ${kw}`} teil="ln" />
      </div>
    </div>
  );
}

/** Mitarbeiter : Tankanfragen, Tagesberichte et Leistungsnachweise de la personne (déjà filtrés par le lecteur : « Du » seulement pour un MA). */
export function MitarbeiterListen({ ma, kw }) {
  const k = kwText(kw);
  return (
    <>
      <ListenKarte titel="Tankanfragen" wert={ma && ma.kraftstoff} leer={`keine in ${k}`} teil="tankanfragen" />
      <ListenKarte titel="Tagesberichte" wert={ma && ma.tagesberichte} leer={`keine in ${k}`} teil="tagesberichte" />
      <ListenKarte titel="Leistungsnachweise" wert={ma && ma.ln} leer={`keine in ${k}`} teil="ln" />
    </>
  );
}
