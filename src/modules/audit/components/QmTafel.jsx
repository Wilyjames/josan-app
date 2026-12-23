// A2-TERRAIN · 23.12.2026 (ordre du Chef de 18:59) — « Läuft alles so, wie es soll? » : la QM-Übersicht et « Mein digitaler Zwilling » du Quality Manager.
// Le calcul est `qmLeitwerk`, celui de la ville ; la liste est celle que la ville reçoit (teileAusApp → FILES.qm). Une ligne par cas, la feuille dit le reste. Rien n'est écrit ici.
// Clé `qm:lage_zuerst_1223`, éteinte (docs/schalter/qm-lage-zuerst-1223.md).
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { isoDay } from "../../../lib/dates.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { teileAusApp } from "../../zwillingNeu/kern/teile.js";
import { Zn, ZnAbschnitt, ZnListe, ZnTitel } from "../../zwillingNeu/kern/Karten.jsx";
import { gesteOeffnen } from "../../planspielFassung/direkt/gesten/anschluss.js";
import { Reihe } from "../../zwillingNeu/mein/Reihe.jsx";
import { gemesseneRegeln, zustandAbonnieren, zustandAn, zustandStand, zustandVersion } from "../../zwillingZustand/zustand.js";
import { useAbweichungenWelt } from "../hooks.js";
import { qmLeitwerk } from "../qmLeitwerk.js";
import { mappeQuellenLaden } from "../mappeQuellen.js";
import { qmAudit, qmKontrollen, qmWoche } from "../qmTeile2.js";
import { nachfassSehen, nachfassWeg, vorlageLegen } from "../abweichungVorlage.js";
import QmNachfassen from "./QmNachfassen.jsx";
import { kannNachfassen, zeileVon } from "../qmTafel.js";
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";

const WARTEN_MS = 20 * 1000;

/** Pur (bancs, scènes) : `leitwerk` = ce que rend qmLeitwerk. `laedt` : d'autres cas arrivent encore ; avant la fin, ni réponse ni « rien », et un nombre dit « bisher ». */
export function QmTafelSicht({ leitwerk: q, heute, profil = "qm", laedt = false, teilweise = false, spaeter = null, meldung = null, nachfassen = null, oeffnen }) {
  const hin = (ziel, x) => { if (x && x.vorlage) vorlageLegen(x.vorlage); return oeffnen(ziel, x); };
  return (
    <Zn data-schirm="qm" data-anker="qm.tafel" data-lage={q.lage}>
      <ZnTitel>{tt("Läuft alles so, wie es soll?")}</ZnTitel>
      <p className="zn-satz" role="status" data-anker="qm.antwort"><b>{tt(laedt ? "Wird noch gelesen …" : q.satz)}</b></p>
      {teilweise && !laedt && q.n !== null ? <p className="zn-hinweis" data-anker="qm.teilweise">{tt("Nicht alles ist gelesen. Es können mehr Fälle sein.")}</p> : null}
      {meldung ? <p className="zn-hinweis" style={{ position: "sticky", top: "4.5rem", zIndex: 2, background: "var(--zn-flaeche)" }} role={meldung.ok ? "status" : "alert"} data-anker="qm.meldung">{tt(meldung.text)}</p> : null}
      {[...q.teile, ...(spaeter ? spaeter.teile : [])].sort((a, b) => (a.teil || 9) - (b.teil || 9)).map((t) => t.teil === 7 ? <Zahlen key={7} t={t} /> : <Teil key={t.teil} t={t} heute={heute} profil={profil} laedt={t.teil === 4 || t.teil === 6 ? spaeter.laedt : laedt} nachfassen={nachfassen} oeffnen={hin} />)}
    </Zn>
  );
}
function Teil({ t, heute, profil, laedt, nachfassen, oeffnen }) {
  return <ZnAbschnitt data-anker={`qm.teil.${t.teil}`} titel={tt(t.name)} neben={t.zahl ? `${laedt ? `${tt("bisher")} ` : ""}${t.zahl} ${tt(t.zahl === 1 ? "Fall" : "Fälle")}${t.ue ? `, ${t.ue} ${tt("überfällig")}` : ""}` : null}>
        {!t.gelesen || (laedt && !t.zahl) ? <p className="zn-hinweis">{tt(laedt ? "Wird noch gelesen …" : "Nicht gelesen")}</p>
          : t.zahl ? <ZnListe eintraege={t.faelle.map((f) => zeileVon(f, heute, profil, nachfassen))} vorn={t.teil === 1 ? 5 : 3} oeffnen={oeffnen} />
            : <p className="zn-satz">{tt(t.leer)}</p>}
      </ZnAbschnitt>;
}
/** « Diese Woche in Zahlen » : chaque nombre avec son unité et la semaine d'avant ; rien à mesurer se dit en phrase. */
function Zahlen({ t }) {
  return <ZnAbschnitt data-anker="qm.teil.7" titel={tt(t.name)}>
    {!t.gelesen ? <p className="zn-hinweis">{tt("Nicht gelesen")}</p> : <ul className="zn-reihen">{t.zahlen.map((z) => <Reihe key={z.name} was={tt(z.name)} unter={z.wert === null ? tt(z.leer) : `${z.wert.toLocaleString("de-DE")} ${tt(z.einheit)}${z.vorwoche === null ? "" : ` · ${tt("letzte Woche")} ${z.vorwoche}`}`} />)}</ul>}
  </ZnAbschnitt>;
}

/** `welt` : seulement pour l'écran qui n'a pas encore la file du serveur ; sinon la même file que la ville. */
export default function QmTafel({ welt = null, profil = "qm", jetzt = Date.now }) {
  const [meldung, setMeldung] = useState(null), [frage, setFrage] = useState(null);
  const oeffnen = (ziel) => { const g = gesteOeffnen({ pfad: ziel.pfad, unteransicht: ziel.unteransicht || null }, window); setMeldung(!g ? null : { ok: false, text: g === "nicht_offen" ? "Dieser Bildschirm ist für dein Profil nicht offen." : "Der Bildschirm ließ sich nicht öffnen." }); return g; };
  const version = useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion), abweichungen = useAbweichungenWelt(), heute = isoDay(new Date(jetzt()));
  const { file, laedt, teilweise } = useMemo(() => {
    if (!zustandStand()) return { file: welt ? entscheidungenFuer(profil, welt) : null, laedt: zustandAn() || !welt, teilweise: zustandAn() };
    const f = teileAusApp(profil).FILES[profil]; return { file: f.faelle, laedt: f.faelle === null || f.abgleicht || gemesseneRegeln() === null, teilweise: !f.abgeglichen };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `version` : la file du serveur a changé
  }, [version, welt, profil]);
  // une lecture qui ne revient pas ne reste pas « en cours » : après cette attente, l'écran montre ce qu'il a et dit que ce n'est pas tout
  const [zuLange, setZuLange] = useState(false);
  useEffect(() => { const t = setTimeout(() => setZuLange(true), WARTEN_MS); return () => clearTimeout(t); }, []);
  const q = useMemo(() => qmLeitwerk(file, { heute, abweichungen }), [file, heute, abweichungen]);
  // parties 4 et 6 : les semaines, les Kontrollen et les Nachweise que la Audit-Mappe lit déjà (même mémoire) ; seulement quand la première liste est là, elle passe avant
  const mappe = useQuery({ queryKey: ["audit", "mappe-quellen"], queryFn: mappeQuellenLaden, enabled: !laedt || zuLange, staleTime: 10 * 60 * 1000 }), quellen = mappe.data || null;
  const spaeter = useMemo(() => ({ laedt: !quellen && !mappe.isError, teile: [qmKontrollen({ ...(quellen || {}), heute }), qmAudit({ quellen, heute }), qmWoche({ abweichungen, heute })] }), [quellen, mappe.isError, abweichungen, heute]);
  const darf = darfSchreiben("nachfassen", profil, schreibRechteAktuell()), fertig = !laedt || zuLange;
  // la ville a demandé « Nachfassen » pour un cas : on le cherche dans cette liste, une fois qu'elle est là
  useEffect(() => {
    const id = nachfassSehen(); if (!id || !fertig) return; nachfassWeg();
    const f = q.teile.flatMap((t) => t.faelle || []).find((x) => x.id.toLowerCase() === id.toLowerCase());
    // eslint-disable-next-line react-hooks/set-state-in-effect -- une boîte lue une fois, quand la liste est arrivée
    if (f && darf && kannNachfassen(f, profil)) setFrage(f); else setMeldung({ ok: false, text: !f ? "Dieser Fall steht nicht mehr in deiner Liste." : !darf ? "Keine Berechtigung zum Nachfassen." : "Für diesen Fall gibt es kein anderes Profil zum Erinnern." });
  }, [fertig, q, darf, profil]);
  return <><QmTafelSicht nachfassen={darf ? setFrage : null} spaeter={spaeter} leitwerk={q} heute={heute} profil={profil} laedt={laedt && !zuLange} teilweise={teilweise} meldung={meldung} oeffnen={oeffnen} />{frage ? <QmNachfassen fall={frage} onZu={() => setFrage(null)} onSatz={setMeldung} /> : null}</>;
}
