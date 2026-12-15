// ============================================================
//  Z1 · HOTFIX 4 (13.12.2026) — la « Lage » d'un écran du Zwilling, bâtie sur le kit commun de D1 (Teile.jsx, feuille zp-) :
//  un seul langage visuel pour les trois modules (Digitaler Zwilling, Mein digitaler Zwilling, Regler).
//   · <ZwLage>   en-tête : sur-titre, UN titre qui dit le fait, une phrase, un statut (forme + couleur), les chiffres clés
//                (4 au plus), UNE action principale ;
//   · <ZwStatus> ok ● · orange ▲ · rot ■ · info · grau ○ (pointillés : nicht gemessen) — ZpStatus de D1 ;
//   · <ZwZahl>   ZpZahl : `wert` null/undefined ou `gemessen: false` → « nicht gemessen », jamais 0 ;
//   · <ZwRuhig>  le repli « n … · anzeigen » (contrôlé : `start` ouvre au premier rendu) ;
//   · <ZwLeer>, <ZwFehler> : états vide et échec sobres.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { Zp, ZpKarte, ZpKopf, ZpZahlen, ZpZahl, ZpStatus, ZpAktion } from "./Teile.jsx";
import { STAND, ZAHLEN_MAX } from "./ton.js";

const t = (s) => (typeof s === "string" ? tt(s) : s);

export function ZwStatus({ ton = "grau", text }) {
  const stand = STAND[ton] || "ungemessen";
  return <span role="status" data-status={STAND[ton] ? ton : "grau"}><ZpStatus stand={stand}>{t(text)}</ZpStatus></span>;
}

export function ZwZahl({ wert, label, ton = null, gemessen = true, anker, ziel = undefined }) {
  const da = gemessen !== false && wert !== null && wert !== undefined && wert !== "";
  return <ZpZahl label={t(label)} wert={da ? wert : null} ton={da && STAND[ton] ? STAND[ton] : undefined} anker={anker} ziel={ziel} />;
}

export function ZwKnopf({ label, onClick, haupt = false, anker, disabled = false }) {
  return (
    <ZpAktion art={haupt ? "prim" : "sek"} data-anker={anker || undefined} disabled={disabled || typeof onClick !== "function"} onClick={onClick}>
      {t(label)}
    </ZpAktion>
  );
}

/** `stil` reste accepté (compatibilité) : la feuille zp- est posée une fois par <Zp>. */
export function ZwLage({ anker, ueber, titel, satz, status = null, zahlen = [], haupt = null, neben = [], children = null }) {
  const ton = status && status.ton === "rot" ? "gefahr" : status && status.ton === "ok" ? "ok" : undefined;
  return (
    <Zp data-zw-lage="">
      <ZpKarte held ton={ton} anker={anker} label={typeof titel === "string" ? tt(titel) : undefined}>
        <ZpKopf marke={ueber ? t(ueber) : ""} titel={t(titel)} satz={satz ? t(satz) : ""}
          rechts={haupt ? <ZwKnopf haupt label={haupt.label} onClick={haupt.onClick} anker={haupt.anker} /> : null} />
        {status ? <div><ZwStatus ton={status.ton} text={status.text} /></div> : null}
        {zahlen.length ? (
          <ZpZahlen label={tt("Kennzahlen")}>
            {zahlen.slice(0, ZAHLEN_MAX).map(({ key, ...z }) => <ZwZahl key={key || z.label} {...z} />)}
          </ZpZahlen>
        ) : null}
        {neben.filter(Boolean).length ? (
          <div className="zp-kopf">{neben.filter(Boolean).map((n) => <ZwKnopf key={n.label} label={n.label} onClick={n.onClick} anker={n.anker} />)}</div>
        ) : null}
        {children}
      </ZpKarte>
    </Zp>
  );
}

/** Le repli : `n` éléments sans Befund derrière un bouton. `label` remplace « n <einheit> <text> » ; `start` : ouvert d'office. */
export function ZwRuhig({ n, einheit = ["Bereich", "Bereiche"], text = "ohne Aktivität", label = null, start = false, anker, children }) {
  const [offen, setOffen] = useState(!!start);
  if (!n) return null;
  const wort = n === 1 ? einheit[0] : einheit[1];
  return (
    <>
      <Zp>
        <div>
          <ZpAktion art="leise" data-anker={anker || undefined} data-zw-ruhig={offen ? "offen" : "zu"} aria-expanded={offen} onClick={() => setOffen((o) => !o)}>
            {offen ? tt("Einklappen") : label ? `${tt(label)} · ${tt("anzeigen")}` : `${n} ${tt(wort)} ${tt(text)} · ${tt("anzeigen")}`}
          </ZpAktion>
        </div>
      </Zp>
      {offen ? children : null}
    </>
  );
}

export function ZwLeer({ titel, satz, aktion = null, anker }) {
  return <ZwLage anker={anker} titel={titel} satz={satz} status={{ ton: "grau", text: "Noch nichts da" }} haupt={aktion} />;
}

export function ZwFehler({ text, onErneut = null, anker }) {
  return (
    <ZwLage anker={anker} titel="Konnte nicht geladen werden" satz={text || "Die Daten sind gerade nicht erreichbar. Nichts wurde verändert."}
      status={{ ton: "rot", text: "Nicht geladen" }} haupt={onErneut ? { label: "Erneut versuchen", onClick: onErneut } : null} />
  );
}
