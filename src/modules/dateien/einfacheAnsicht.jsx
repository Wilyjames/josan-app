// MA-2 · 23.12.2026 — die einfache Dokumentansicht des Mitarbeiters : was nur das Büro braucht (Lage, Zusammenfassung, Umlauf, offene
// Felder, Versionen, Verlauf, Versandstand), ist zu, bis er « Mehr zum Dokument » antippt. Auch « Bauüberwacher unterschreiben lassen », wenn das
// Dokument keinen Platz für ihn hat (Wortlaut 513 : der Knopf bleibt, nur nicht vorn). Nichts fehlt ; Formular und Unterschriften bleiben offen.
const EINFACH_ZU = ["dimensionen", "synthese", "umlauf", "offen", "versionen", "verlauf"];
const ZU = '.dka[data-einfach="zu"]';
const STIL = [...EINFACH_ZU.map((k) => `${ZU}>[data-anker="dokument.${k}"]`), `${ZU} .dka-meta`, `${ZU} [data-anker="ln.versand-badge"]`,
  `${ZU} [data-stand="keine-zone"]`, `${ZU} [data-stand="keine-zone"]~[data-anker$="bauueberwacher-grund"]`].join(",") + "{display:none!important}";
export default function MehrZumDokument({ einfach, mehr, setMehr, tt }) {
  if (!einfach) return null;
  return <><style>{STIL}</style><button type="button" className="btn-ghost sm" aria-expanded={mehr} data-anker="dokument.mehr" onClick={() => setMehr((x) => !x)}>
    {tt(mehr ? "Weniger anzeigen" : "Mehr zum Dokument")}</button></>;
}
