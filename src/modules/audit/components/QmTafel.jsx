// A2-TERRAIN · 23.12.2026 (ordre du Chef de 18:59) — « Läuft alles so, wie es soll? » : la QM-Übersicht et « Mein digitaler Zwilling » du Quality Manager.
// Le calcul est `qmLeitwerk`, celui de la ville ; la liste est celle que la ville reçoit (teileAusApp → FILES.qm). Une ligne par cas, la feuille dit le reste. Rien n'est écrit ici.
// Clé `qm:lage_zuerst_1223`, éteinte (docs/schalter/qm-lage-zuerst-1223.md).
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { isoDay } from "../../../lib/dates.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { teileAusApp } from "../../zwillingNeu/kern/teile.js";
import { Zn, ZnAbschnitt, ZnListe, ZnTitel } from "../../zwillingNeu/kern/Karten.jsx";
import { gesteOeffnen } from "../../planspielFassung/direkt/gesten/anschluss.js";
import { gemesseneRegeln, zustandAbonnieren, zustandAn, zustandStand, zustandVersion } from "../../zwillingZustand/zustand.js";
import { useAbweichungenWelt } from "../hooks.js";
import { qmLeitwerk } from "../qmLeitwerk.js";
import { vorlageLegen } from "../abweichungVorlage.js";
import { zeileVon } from "../qmTafel.js";

const WARTEN_MS = 20 * 1000;

/** Pur (bancs, scènes) : `leitwerk` = ce que rend qmLeitwerk. `laedt` : d'autres cas arrivent encore ; avant la fin, ni réponse ni « rien », et un nombre dit « bisher ». */
export function QmTafelSicht({ leitwerk: q, heute, profil = "qm", laedt = false, teilweise = false, meldung = "", oeffnen }) {
  const hin = (ziel, x) => { if (x && x.vorlage) vorlageLegen(x.vorlage); return oeffnen(ziel, x); };
  return (
    <Zn data-schirm="qm" data-anker="qm.tafel" data-lage={q.lage}>
      <ZnTitel>{tt("Läuft alles so, wie es soll?")}</ZnTitel>
      <p className="zn-satz" role="status" data-anker="qm.antwort"><b>{tt(laedt ? "Wird noch gelesen …" : q.satz)}</b></p>
      {teilweise && !laedt && q.n !== null ? <p className="zn-hinweis" data-anker="qm.teilweise">{tt("Nicht alles ist gelesen. Es können mehr Fälle sein.")}</p> : null}
      {meldung ? <p className="zn-hinweis" role="alert">{tt(meldung)}</p> : null}
      {q.teile.map((t) => <ZnAbschnitt key={t.teil} data-anker={`qm.teil.${t.teil}`} titel={tt(t.name)} neben={t.zahl ? `${laedt ? `${tt("bisher")} ` : ""}${t.zahl} ${tt(t.zahl === 1 ? "Fall" : "Fälle")}${t.ue ? `, ${t.ue} ${tt("überfällig")}` : ""}` : null}>
        {!t.gelesen || (laedt && !t.zahl) ? <p className="zn-hinweis">{tt(laedt ? "Wird noch gelesen …" : "Nicht gelesen")}</p>
          : t.zahl ? <ZnListe eintraege={t.faelle.map((f) => zeileVon(f, heute, profil))} vorn={t.teil === 1 ? 5 : 3} oeffnen={hin} />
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
  const { file, laedt, teilweise } = useMemo(() => {
    if (!zustandStand()) return { file: welt ? entscheidungenFuer(profil, welt) : null, laedt: zustandAn() || !welt, teilweise: zustandAn() };
    const f = teileAusApp(profil).FILES[profil]; return { file: f.faelle, laedt: f.faelle === null || f.abgleicht || gemesseneRegeln() === null, teilweise: !f.abgeglichen };
  }, [version, welt, profil]);
  // une lecture qui ne revient pas ne reste pas « en cours » : après cette attente, l'écran montre ce qu'il a et dit que ce n'est pas tout
  const [zuLange, setZuLange] = useState(false);
  useEffect(() => { const t = setTimeout(() => setZuLange(true), WARTEN_MS); return () => clearTimeout(t); }, []);
  const q = useMemo(() => qmLeitwerk(file, { heute, abweichungen }), [file, heute, abweichungen]);
  return <QmTafelSicht leitwerk={q} heute={heute} profil={profil} laedt={laedt && !zuLange} teilweise={teilweise} meldung={meldung} oeffnen={oeffnen} />;
}
