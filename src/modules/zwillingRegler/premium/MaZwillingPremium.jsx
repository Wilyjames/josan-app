// ============================================================
//  Z1 · D1 (13.12.2026) — LA BANDE ET LE TIROIR « MEIN ZWILLING » DU MITARBEITER, EN PREMIUM
//  (clé zwilling:premium_ueberall_1213 ; AUS : MaZwillingDarstellung d'hier). Mêmes données (maStand), aucune écriture,
//  aucun montant. Ce qui change : la prochaine Schicht en chiffre fort, deux compteurs lisibles d'un coup d'œil, UNE action
//  principale, des statuts par forme et couleur, plus de doublon (la tâche de la Schicht n'est plus répétée dans « Meine
//  Aufgaben »), ce qui n'a pas pu être lu dit en clair, sans mot technique.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js"; import { maOffen, NICHT_GELESEN, MA_OFFEN_SATZ } from "../../../lib/lesbarErledigt1215.js";
import { Zp, ZpKarte, ZpKopf, ZpZahlen, ZpZahl, ZpErst, ZpAktion, ZpListe, ZpZeile, ZpStatus, ZpLeer, ZpAbschnitt, ZpFuss } from "./Teile.jsx"; import { hfTexteAn } from "../../../lib/hotfixTexte1214.js"; import { maZiel } from "./kachelKnopf1214.jsx";

import { useMaJumeau, MaJumeauTeile } from "../raccord7/MaJumeauTeil.jsx";   // ADAPT-JUMEAU-2 lot 6 (concept:jumeau_ablaeufe_1216 ; AUS : rien)
const TON = { rot: "gefahr", orange: "warn", blau: "info", gruen: "ok", grau: "offen" };
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const tagDe = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  if (!m) return "";
  return `${tt(WT[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12)).getUTCDay()])} ${m[3]}.${m[2]}.`;
};
const seitDe = (s) => (s ? `${tt("seit")} ${s.slice(8, 10)}.${s.slice(5, 7)}.` : "");

function Faden({ f }) {
  const wer = f.am === "ma" ? tt("Du bist dran") : f.wer ? `${tt("Am Zug")}: ${tt(f.wer)}` : "";
  return (
    <ZpZeile titel={tt(f.titel)} meta={[f.detail, wer, seitDe(f.seit), f.blockiert && f.grund ? `${tt("Blockiert")}: ${tt(f.grund)}` : ""].filter(Boolean).join(" · ")}
      rechts={<ZpStatus stand={TON[f.ton] || "info"}>{tt(f.zustand)}</ZpStatus>} data-faden={f.id} data-am={f.am || ""} />
  );
}

function SchichtHeld({ naechste }) {
  if (!naechste) return <div className="zp-schicht"><small>{tt("Nächste Schicht")}</small><b>{tt("Keine im Plan")}</b><span>{tt("Sobald du eingeplant bist, steht sie hier.")}</span></div>;
  return (
    <div className="zp-schicht" data-anker="zwilling.ma.schicht">
      <small>{tt("Nächste Schicht")}</small>
      <b>{tagDe(naechste.datum)}</b>
      <span>{[naechste.baustelle, naechste.uhrzeit ? naechste.uhrzeit.replace("-", "–") : ""].filter(Boolean).join(" · ")}</span>
    </div>
  );
}

export function MaTiroirPremium({ s, naechste, onZu }) {
  const kopf = useRef(null);
  const jumeau = useMaJumeau();
  useEffect(() => { if (kopf.current && kopf.current.focus) kopf.current.focus(); }, []);
  const schichtIds = new Set(s ? s.schicht.map((f) => f.id) : []);
  const aufgaben = s ? s.aufgaben.filter((f) => !schichtIds.has(f.id)) : [];
  return (
    <>
      <div className="zp-schleier" aria-hidden="true" onClick={onZu} />
      <aside className="zp-tiroir" role="dialog" aria-modal="true" aria-labelledby="zp-ma-t" data-anker="zwilling.ma-tiroir" onKeyDown={(e) => { if (e.key === "Escape") onZu(); }}>
        <div className="zp-tiroir-kopf">
          <div><p className="zp-marke">{tt("Mein Zwilling")}</p><h2 className="zp-titel" id="zp-ma-t" tabIndex={-1} ref={kopf}>{tt("Alles, was über dich läuft")}</h2></div>
          <ZpAktion art="sek" data-anker="zwilling.ma-tiroir.zu" onClick={onZu}>{tt("Schließen")}</ZpAktion>
        </div>
        <ZpKarte held anker="zwilling.ma-tiroir.schicht" label={tt("Meine Schicht")}>
          <SchichtHeld naechste={naechste} />
          {s && s.schicht.length ? <ZpListe>{s.schicht.map((f) => <Faden key={f.id} f={f} />)}</ZpListe> : null}
        </ZpKarte>
        {!s ? <ZpLeer neutral titel={tt("Wird geladen …")} /> : (
          <>
            <ZpAbschnitt titel={tt("Bei dir")} zahl={aufgaben.length || null} anker="zwilling.ma-tiroir.aufgaben">
              {aufgaben.length ? <ZpListe>{aufgaben.map((f) => <Faden key={f.id} f={f} />)}</ZpListe> : <ZpLeer {...(maOffen(s) ? { ungemessen: true } : {})} titel={tt(maOffen(s) ? NICHT_GELESEN : "Bei dir liegt nichts weiter.")} />}
            </ZpAbschnitt>
            <ZpAbschnitt titel={tt("Beim Büro, zu dir")} zahl={s.betrifft.length || null} anker="zwilling.ma-tiroir.betrifft">
              {s.betrifft.length ? <ZpListe>{s.betrifft.map((f) => <Faden key={f.id} f={f} />)}</ZpListe> : <ZpLeer {...(maOffen(s) ? { ungemessen: true } : {})} titel={tt(maOffen(s) ? NICHT_GELESEN : "Beim Büro wartet nichts zu dir.")} />}
            </ZpAbschnitt>
            {s.laedt ? <ZpFuss>{tt("Einige Bereiche werden noch gelesen.")}</ZpFuss> : null}
            {s.nichtLesbar.length ? (
              <ZpLeer ungemessen anker="zwilling.ma-tiroir.nicht-lesbar" titel={`${s.nichtLesbar.map((t) => tt(t)).join(", ")}: ${tt("gerade nicht lesbar")}`} text={tt("Dort kann noch etwas für dich liegen. Schau später noch einmal hinein.")} />
            ) : null}
          </>
        )}
        <MaJumeauTeile k={jumeau} premium />
        <ZpFuss>{tt("Nur zum Lesen. Handeln kannst du wie immer in den Reitern unten. Beträge stehen hier nie.")}</ZpFuss>
      </aside>
    </>
  );
}

export default function MaZwillingPremium({ s = null, naechste = null, offen: offenStart = false }) {
  const [offen, setOffen] = useState(!!offenStart);
  const n = s ? s.aufgaben.length : null, b = s ? s.betrifft.length : null;
  return (
    <section className="no-print" data-anker="zwilling.ma-band" aria-label={tt("Mein Zwilling")} style={{ margin: "0 0 14px" }}>
      <Zp>
        <ZpKarte held>
          <ZpKopf marke={tt("Mein Zwilling")} />
          <SchichtHeld naechste={naechste} />
          <ZpZahlen label={tt("Überblick")}>
            <ZpZahl label={tt(hfTexteAn() ? "Liegt bei dir" : "Bei dir")} ziel={hfTexteAn() ? maZiel("bei-dir", n, () => setOffen(true)) : undefined} wert={!n && maOffen(s) ? null : n} ton={n ? "warn" : "ok"} fuss={n == null ? "" : n ? tt(n === 1 ? "Aufgabe offen" : "Aufgaben offen") : tt(maOffen(s) ? "noch nicht alles gelesen" : "nichts offen")} anker="zwilling.ma.bei-dir" />
            <ZpZahl label={tt(hfTexteAn() ? "Liegt beim Büro" : "Beim Büro")} ziel={hfTexteAn() ? maZiel("beim-buero", b, () => setOffen(true)) : undefined} wert={!b && maOffen(s) ? null : b} ton={b ? "akzent" : "ok"} fuss={b == null ? "" : b ? tt("in Bearbeitung") : tt(maOffen(s) ? "noch nicht alles gelesen" : "nichts offen")} anker="zwilling.ma.beim-buero" />
          </ZpZahlen>
          {s && s.naechste ? (
            <ZpErst titel={tt(s.naechste.titel)} grund={[s.naechste.detail, tt(s.naechste.zustand)].filter(Boolean).join(" · ")}
              knopf={<ZpAktion data-geste="ma-naechste" onClick={() => setOffen(true)}>{tt("Ansehen")}</ZpAktion>} anker="zwilling.ma.zuerst" />
          ) : s ? (maOffen(s) ? <ZpLeer ungemessen anker="zwilling.ma.nicht-gelesen" titel={tt(NICHT_GELESEN)} text={tt(MA_OFFEN_SATZ)} /> : <ZpLeer titel={tt("Bei dir ist alles erledigt.")} />) : null}
          <ZpAktion art="sek" breit data-geste="ma-tiroir" aria-expanded={offen} onClick={() => setOffen(true)}>{tt("Mein Zwilling öffnen")}</ZpAktion>
        </ZpKarte>
      </Zp>
      {offen ? <MaTiroirPremium s={s} naechste={naechste} onZu={() => setOffen(false)} /> : null}
    </section>
  );
}
