// ============================================================
//  P-INNEN-UNIVERS · 20.12.2026 — LA FICHE D'UN OBJET et LE TON DE SON ÉTAT, repris de InnenAnsicht.jsx SANS la toucher (le banc
//  lib/__tests__/fix-planspiel-laufend-null-1219 y compte les lignes changées). Copie conforme de ObjektKarte, LinkKnopf, Zustand et
//  ZUSTAND_TON ; le banc univers/__tests__/univers-kraftstoff-1220 prouve que la fiche = la carte de la Liste à l'octet, et que le ton
//  = celui de la Liste, pour chaque objet lu. Un changement de la carte d'hier fait rougir ce banc : on recopie alors ici.
// ============================================================
import React from "react";
import { ART_TEXT, WERT_TEXT, LINKS_MAX, label, wertText, zielName, zielDomaene, umlautText } from "../InnenAnsicht.jsx";   import { gruppenName } from "../../../../../../lib/planspielGruppen1222.js";
import { innenTexteAn, zustandKlar } from "../../../../../../lib/fixPlanspielInnenTexte1219.js";

const NG = "nicht gelesen";
const ZUSTAND_TON = [
  [{ test: (z) => { const s = String(z); return /nicht möglich|nicht verfügbar|abgelaufen|verloren|ueberfaellig|überfällig|fehlt|abgelehnt|unfall|storniert|defekt|schaden|gesperrt|fehler/i.test(s) || [...s.matchAll(/gestoppt/gi)].some((m) => !/^teilweise $/i.test(s.slice(Math.max(0, m.index - 10), m.index))); } }, "gefahr"],
  [/bald|offen|niedrig|pruefung|prüfung|leitung|erwartet|wartet|gemeldet|befristet|künftig|unterwegs|werkstatt|bestellt|zu bestätigen|knapp|zugeordnet|nicht geprüft|teilweise gestoppt|nicht belegt|einspruch|fällig|vorschlag/i, "warn"],
  [/gültig|gueltig|bezahlt|erledigt|akzeptiert|vorhanden|vorrätig|laufend|eingereicht|verfuegbar|verfügbar|geliefert|abgelegt|unterschrieben|bereit|frei|\baktiv|läuft|ausgeführt|eingestellt/i, "ok"],
];
/** Le ton d'un état, comme la Liste le calcule : gefahr | warn | ok | neutral. */
export const tonVon = (z) => { for (const [rx, t] of ZUSTAND_TON) if (rx.test(z || "")) return t; return "neutral"; };
const TON_FARBE = Object.freeze({ gefahr: "var(--pi-gefahr)", warn: "var(--pi-warn)", ok: "var(--pi-ok)", neutral: "var(--pi-leise)" });
const TON_ICON = Object.freeze({ gefahr: "!", warn: "◷", ok: "✓", neutral: "·" });
const farbe = (z) => TON_FARBE[tonVon(z)];
const zahlText = (n) => n.toLocaleString("de-DE", { maximumFractionDigits: 2 });
const DOMAENE_TEXT = Object.freeze({ kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", material: "Material", signale: "Signale",
  finanzen: "Finanzen", zwilling: "Zwilling", baustelle: "Baustelle", mitarbeiter: "Mitarbeiter", profil: "Profil", unterkunft: "Unterkunft",
  fahrgemeinschaft: "Fahrgemeinschaft", antraege: "Anträge", wochenplan: "Wochenplan", berichte: "Berichte", projekte: "Projekte",
  qm: "QM", verwaltung: "Verwaltung", kommunikation: "Kommunikation" });

function Zustand({ z, text }) {
  const t = tonVon(z);
  return <span className="pi-zustand" data-ton={t}><span aria-hidden="true">{TON_ICON[t]} </span>{umlautText(zustandKlar(text) || z || NG)}</span>;
}

function LinkKnopf({ innen, nach, art, onZiel, titel }) {
  const name = typeof titel === "string" && titel.trim() ? umlautText(titel) : zielName(innen, nach); if (!name && innenTexteAn()) return null;
  if (typeof onZiel !== "function" || !zielDomaene(nach)) return <span className="pi-link" aria-disabled="true" title="Kein eigenes Inneres">{name}</span>;
  return (
    <button type="button" className="pi-link" onClick={() => onZiel(nach)} title={`${DOMAENE_TEXT[zielDomaene(nach)]} öffnen`} data-art={art}>
      {name}<span aria-hidden="true"> ↗</span>
    </button>
  );
}

const mitInnen = (o, links) => (typeof o.innen === "string" && o.innen ? [{ von: o.id, nach: `innen:${o.innen}`, art: "innen" }, ...links] : links);

/** La carte d'un objet, la même que dans la Liste (ObjektKarte de InnenAnsicht.jsx). */
export function Karte({ innen, o, onZiel, links: roh, treffer }) {
  const links = mitInnen(o, roh);
  const werte = o.werte && typeof o.werte === "object" ? Object.entries(o.werte) : [];
  return (
    <article className={treffer ? "pi-karte pi-treffer" : "pi-karte"} data-treffer={treffer ? "" : undefined} style={{ "--pi-z": farbe(o.zustand) }}>
      {o.art && <span className="pi-art">{gruppenName(o.art) || label(ART_TEXT, o.art)}</span>}
      <h3>{o.titel || o.anzeige || (o.art ? label(ART_TEXT, o.art) : "Objekt")}</h3>
      <Zustand z={o.zustand} text={o.zustandText} />
      {werte.length > 0 && (
        <dl className="pi-werte">
          {werte.flatMap(([k, v]) => [<dt key={`t${k}`}>{label(WERT_TEXT, k)}</dt>, <dd key={`d${k}`}>{wertText(k, v)}</dd>])}
        </dl>
      )}
      {links.length > 0 && (
        <div className="pi-links">
          {links.slice(0, LINKS_MAX).map((l, i) => <LinkKnopf key={`${l.nach}${l.art}${i}`} innen={innen} nach={l.nach} art={l.art} titel={l.titel} onZiel={onZiel} />)}
          {links.length > LINKS_MAX && <span className="pi-k" style={{ alignSelf: "center" }}>+{zahlText(links.length - LINKS_MAX)} weitere</span>}
        </div>
      )}
    </article>
  );
}
