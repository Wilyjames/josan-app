// ============================================================
//  Z1 · LE LANGAGE VISUEL COMMUN DU ZWILLING (HOTFIX 4, 13.12.2026) — repris par D1 et les autres écrans du Zwilling.
//  Fait UNIQUEMENT des classes zvh-* existantes (zwillingRegler/verhalten/stil.js, jetons de l'app, clair et sombre,
//  390 à 1440 px) : aucune règle de style neuve.
//   · <ZwLage>   l'en-tête d'un écran : un sur-titre, UN titre qui dit le fait, une phrase, un statut (forme + couleur),
//                les chiffres clés en tuiles, UNE action principale (et au plus deux secondaires) ;
//   · <ZwZahl>   une tuile : `wert` null/undefined ou `gemessen: false` → « — » et « nicht gemessen » (jamais 0) ;
//   · <ZwStatus> la forme dit le ton sans la couleur : ● in Ordnung · ▲ Achtung · ■ Handeln · ○ nicht gemessen ;
//   · <ZwRuhig>  le repli « n ohne Aktivität » : les cartes sans rien à dire, sous un seul bouton ;
//   · <ZwLeer>, <ZwFehler> : l'état vide et l'état d'échec, sobres, avec leur geste.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { ZVH_CSS } from "../verhalten/stil.js";
import { FORM, ZAHLEN_MAX } from "./ton.js";

const TONE = new Set(["ok", "orange", "rot", "info"]);
const t = (s) => (typeof s === "string" ? tt(s) : s);

export function ZwStatus({ ton = "grau", text }) {
  const k = FORM[ton] ? ton : "grau";
  return (
    <span className="zvh-pille" data-ton={k === "grau" ? undefined : k} data-status={k} role="status"
      style={k === "grau" ? { background: "var(--grund)", color: "var(--tx-muted)" } : undefined}>
      <span aria-hidden="true">{FORM[k]}</span>&nbsp;{t(text)}
    </span>
  );
}

export function ZwZahl({ wert, label, ton = null, gemessen = true, anker }) {
  const da = gemessen !== false && wert !== null && wert !== undefined && wert !== "";
  return (
    <li className="zvh-zahl" data-ton={da && TONE.has(ton) ? ton : undefined} data-gemessen={da ? "ja" : "nein"} data-anker={anker || undefined}>
      <b>{da ? wert : "—"}</b>
      <span>{t(label)}{da ? null : <> · {tt("nicht gemessen")}</>}</span>
    </li>
  );
}

export function ZwKnopf({ label, onClick, haupt = false, anker, disabled = false }) {
  return (
    <button type="button" className="zvh-k" data-haupt={haupt ? "" : undefined} data-anker={anker || undefined}
      disabled={disabled || typeof onClick !== "function"} onClick={onClick}>{t(label)}</button>
  );
}

/** La grille des tuiles : 4 au plus. 4 → une rangée au bureau, 2 × 2 au téléphone ; 1 à 3 → une rangée partout.
 *  Style en ligne (aucune classe neuve) : il passe devant la rangée unique imposée par zvh sous 640 px. */
function rasterStil(n) {
  return { gridAutoFlow: "row", gridTemplateColumns: n >= 4 ? "repeat(auto-fit,minmax(9rem,1fr))" : `repeat(${Math.max(1, n)},minmax(0,1fr))` };
}

/** `stil` : la feuille zvh n'est posée qu'une fois par arbre (le premier <ZwLage> de l'écran) ; les suivants passent false. */
export function ZwLage({ anker, ueber, titel, satz, status = null, zahlen = [], haupt = null, neben = [], stil = true, children = null }) {
  return (
    <section className="zvh" data-anker={anker || undefined} data-zw-lage="" aria-label={typeof titel === "string" ? tt(titel) : undefined}>
      {stil ? <style>{ZVH_CSS}</style> : null}
      <div className="zvh-kopf">
        <div className="zvh-kopf-t">
          {ueber ? <span className="zvh-ueber">{t(ueber)}</span> : null}
          <h2 className="zvh-titel">{t(titel)}</h2>
          {satz ? <p className="zvh-sub">{t(satz)}</p> : null}
          {status ? <span><ZwStatus ton={status.ton} text={status.text} /></span> : null}
        </div>
        {haupt ? <ZwKnopf haupt label={haupt.label} onClick={haupt.onClick} anker={haupt.anker} /> : null}
      </div>
      {zahlen.length ? (
        <ul className="zvh-zahlen" aria-label={tt("Kennzahlen")} style={rasterStil(Math.min(zahlen.length, ZAHLEN_MAX))}>
          {zahlen.slice(0, ZAHLEN_MAX).map(({ key, ...z }) => <ZwZahl key={key || z.label} {...z} />)}
        </ul>
      ) : null}
      {neben.filter(Boolean).length ? (
        <div className="zvh-kopf">{neben.filter(Boolean).map((n) => <ZwKnopf key={n.label} label={n.label} onClick={n.onClick} anker={n.anker} />)}</div>
      ) : null}
      {children}
    </section>
  );
}

/** Le repli : `n` éléments sans activité, cachés derrière un bouton ; ouverts, ils s'affichent tels quels. */
/** `label` remplace « n <einheit> <text> » ; `start` : ouvert au premier rendu. */
export function ZwRuhig({ n, einheit = ["Bereich", "Bereiche"], text = "ohne Aktivität", label = null, start = false, anker, children }) {
  const [offen, setOffen] = useState(!!start);
  if (!n) return null;
  const wort = n === 1 ? einheit[0] : einheit[1];
  return (
    <>
      <button type="button" className="zvh-k zvh-mehr" data-anker={anker || undefined} data-zw-ruhig={offen ? "offen" : "zu"} aria-expanded={offen} onClick={() => setOffen((o) => !o)}>
        {offen ? tt("Einklappen") : label ? `${tt(label)} · ${tt("anzeigen")}` : `${n} ${tt(wort)} ${tt(text)} · ${tt("anzeigen")}`}
      </button>
      {offen ? children : null}
    </>
  );
}

export function ZwLeer({ titel, satz, aktion = null, anker }) {
  return (
    <ZwLage anker={anker} titel={titel} satz={satz} status={{ ton: "grau", text: "Noch nichts da" }}
      haupt={aktion} />
  );
}

export function ZwFehler({ text, onErneut = null, anker }) {
  return (
    <ZwLage anker={anker} titel="Konnte nicht geladen werden" satz={text || "Die Daten sind gerade nicht erreichbar. Nichts wurde verändert."}
      status={{ ton: "rot", text: "Nicht geladen" }} haupt={onErneut ? { label: "Erneut versuchen", onClick: onErneut } : null} />
  );
}
