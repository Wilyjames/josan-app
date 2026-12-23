// A2-TERRAIN · 23.12.2026 (ordre du Chef de 18:59) — « Läuft alles so, wie es soll? » : la QM-Übersicht et « Mein digitaler Zwilling » du Quality Manager.
// Le calcul est `qmLeitwerk`, celui de la ville ; la liste est celle que la ville reçoit (teileAusApp → FILES.qm). Une ligne par cas, la feuille dit le reste. Rien n'est écrit ici.
// Clé `qm:lage_zuerst_1223`, éteinte (docs/schalter/qm-lage-zuerst-1223.md).
import { useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { isoDay } from "../../../lib/dates.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { teileAusApp } from "../../zwillingNeu/kern/teile.js";
import { Zn, ZnAbschnitt, ZnListe, ZnTitel } from "../../zwillingNeu/kern/Karten.jsx";
import { gesteOeffnen } from "../../planspielFassung/direkt/gesten/anschluss.js";
import { zustandAbonnieren, zustandStand, zustandVersion } from "../../zwillingZustand/zustand.js";
import { useAbweichungenWelt } from "../hooks.js";
import { qmLeitwerk } from "../qmLeitwerk.js";
import { vorlageLegen } from "../abweichungVorlage.js";
import { zeileVon } from "../qmTafel.js";

/** Pur (bancs, scènes) : `leitwerk` = ce que rend qmLeitwerk ; null = pas encore lu. */
export function QmTafelSicht({ leitwerk: q, heute, laedt = false, meldung = "", oeffnen }) {
  const hin = (ziel, x) => { if (x && x.vorlage) vorlageLegen(x.vorlage); return oeffnen(ziel, x); };
  return (
    <Zn data-schirm="qm" data-anker="qm.tafel" data-lage={q.lage}>
      <ZnTitel>{tt("Läuft alles so, wie es soll?")}</ZnTitel>
      <p className="zn-satz" role="status" data-anker="qm.antwort"><b>{tt(q.n === null && laedt ? "Wird gelesen …" : q.satz)}</b></p>
      {meldung ? <p className="zn-hinweis" role="alert">{tt(meldung)}</p> : null}
      {q.teile.map((t) => <ZnAbschnitt key={t.teil} data-anker={`qm.teil.${t.teil}`} titel={tt(t.name)} neben={t.zahl ? `${t.zahl} ${tt(t.zahl === 1 ? "Fall" : "Fälle")}${t.ue ? `, ${t.ue} ${tt("überfällig")}` : ""}` : null}>
        {!t.gelesen ? <p className="zn-hinweis">{tt(laedt ? "Wird gelesen …" : "Nicht gelesen")}</p>
          : t.zahl ? <ZnListe eintraege={t.faelle.map((f) => zeileVon(f, heute))} vorn={t.teil === 1 ? 5 : 3} oeffnen={hin} />
            : <p className="zn-satz">{tt(t.leer)}</p>}
      </ZnAbschnitt>)}
    </Zn>
  );
}

/** `welt` : seulement pour l'écran qui n'a pas encore la file du serveur ; sinon la même file que la ville. */
export default function QmTafel({ welt = null, profil = "qm", jetzt = Date.now }) {
  const [meldung, setMeldung] = useState("");
  const oeffnen = (ziel) => { const g = gesteOeffnen({ pfad: ziel.pfad, unteransicht: ziel.unteransicht || null }, window); setMeldung(!g ? "" : g === "nicht_offen" ? "Dieser Bildschirm ist für dein Profil nicht offen." : "Der Bildschirm ließ sich nicht öffnen."); return g; };
  const version = useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion), abweichungen = useAbweichungenWelt(), heute = isoDay(new Date(jetzt()));
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `version` : la file du serveur a changé
  const file = useMemo(() => (zustandStand() ? teileAusApp(profil).FILES[profil].faelle : welt ? entscheidungenFuer(profil, welt) : null), [version, welt, profil]);
  const q = useMemo(() => qmLeitwerk(file, { heute, abweichungen }), [file, heute, abweichungen]);
  return <QmTafelSicht leitwerk={q} heute={heute} laedt={file === null} meldung={meldung} oeffnen={oeffnen} />;
}
