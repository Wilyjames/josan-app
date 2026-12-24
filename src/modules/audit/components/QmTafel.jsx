// A2-TERRAIN · 23.12.2026 (ordre du Chef de 18:59) — « Läuft alles so, wie es soll? » : la QM-Übersicht et « Mein digitaler Zwilling » du Quality Manager.
// Le calcul est `qmLeitwerk`, celui de la ville ; la liste est celle que la ville reçoit (teileAusApp → FILES.qm). Une ligne par cas, la feuille dit le reste. Rien n'est écrit ici.
// Clé `qm:lage_zuerst_1223`, éteinte (docs/schalter/qm-lage-zuerst-1223.md).
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { isoDay } from "../../../lib/dates.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { teileAusApp } from "../../zwillingNeu/kern/teile.js";
import GanzUnten from "../../gemeinsam/GanzUnten.jsx";   // Chef, 23.12, 23:05 : tout en bas de la page, fermée sur une ligne
import { Zn, ZnAbschnitt, ZnBlatt, ZnKnopf, ZnListe } from "../../zwillingNeu/kern/Karten.jsx";
import { gesteOeffnen } from "../../planspielFassung/direkt/gesten/anschluss.js";
import { Reihe } from "../../zwillingNeu/mein/Reihe.jsx";
import "../../zwillingNeu/mein/mein.css";
import { gemesseneRegeln, zustandAbonnieren, zustandAn, zustandStand, zustandVersion } from "../../zwillingZustand/zustand.js";
import { useAbweichungenWelt } from "../hooks.js";
import { qmLeitwerk } from "../qmLeitwerk.js";
import { mappeQuellenLaden } from "../mappeQuellen.js";
import { qmAudit, qmKontrollen, qmWoche } from "../qmTeile2.js";
import { qmVergleich, vergleichSumme, vergleichText, darfQmWoche } from "../qmVergleich.js"; import { meineProfile } from "../../v2/ansicht/pilot/meineProfileRein.js";
import { qmStundenOhneLn } from "../qmStunden.js";
import { berichtSehen, berichtWeg, nachfassSehen, nachfassWeg, vorlageLegen } from "../abweichungVorlage.js";
import { berichtBlatt, qmBericht } from "../qmBericht.js";
import QmNachfassen from "./QmNachfassen.jsx";
import { kannNachfassen, zeilenVon } from "../qmTafel.js";
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";

const WARTEN_MS = 20 * 1000;
/** « Stunden ohne Leistungsnachweis » vient des mêmes sources que les parties 4 et 6 ; la même règle et la même ligne que la ville (qmZwei.js). */
const mitStunden = (w, quellen, heute) => { if (!quellen) return w; const st = qmStundenOhneLn({ ...quellen, heute }); return { ...w, gelesen: w.gelesen || st.wert !== null, zahlen: [...(w.zahlen || [{ name: "Abweichungen", wert: null, einheit: "", vorwoche: null, leer: "nicht gelesen" }]), st] }; };

/** Pur (bancs, scènes) : `leitwerk` = ce que rend qmLeitwerk. `laedt` : d'autres cas arrivent encore ; avant la fin, ni « rien » ni « Ja », et un nombre dit « bisher » ; un « Nein » trouvé reste vrai, il se dit tout de suite.
 *  Premier écran court (Chef, 19:40) : la réponse et les cinq premières lignes de la première partie qui a des cas ; les autres parties sont fermées dessous, avec leur nombre. */
export function QmTafelSicht({ leitwerk: q, heute, profil = "qm", laedt = false, teilweise = false, spaeter = null, meldung = null, nachfassen = null, bericht = null, vergleich = null, blatt = null, auf = false, oeffnen }) {
  const hin = (ziel, x) => { if (x && x.vorlage) vorlageLegen(x.vorlage); return oeffnen(ziel, x); };
  const teile = [...q.teile, ...(spaeter ? spaeter.teile : [])].sort((a, b) => (a.teil || 9) - (b.teil || 9)), vorn = teile.find((t) => t.zahl) || teile[0];
  const teil = (t) => t.teil === 7 ? <Zahlen key={7} t={t} bericht={bericht} /> : <Teil key={t.teil} t={t} auf={t === vorn} heute={heute} profil={profil} laedt={t.teil === 4 || t.teil === 6 ? spaeter.laedt : laedt} nachfassen={nachfassen} oeffnen={hin} />;
  return (
    <GanzUnten anker="qm.ganz-unten" titel="Läuft alles so, wie es soll?" satz={laedt && q.lage !== "rot" ? "Wird noch gelesen …" : q.satz} auf={auf} zahl={q.n || 0} zuerst={vorn && vorn.zahl ? zeilenVon(vorn.faelle, heute, profil, nachfassen)[0].was : ""}><Zn data-schirm="qm" data-anker="qm.tafel" data-lage={q.lage}>
      <p className="zn-satz" role="status" data-anker="qm.antwort"><b>{tt(laedt && q.lage !== "rot" ? "Wird noch gelesen …" : q.satz)}</b>{laedt && q.lage === "rot" ? ` ${tt("Weitere Fälle werden noch gelesen …")}` : ""}</p>
      {teilweise && !laedt && q.n !== null ? <p className="zn-hinweis" data-anker="qm.teilweise">{tt("Nicht alles ist gelesen. Es können mehr Fälle sein.")}</p> : null}
      {meldung ? <p className="zn-hinweis" style={{ position: "sticky", top: "4.5rem", zIndex: 2, background: "var(--zn-flaeche)" }} role={meldung.ok ? "status" : "alert"} data-anker="qm.meldung">{tt(meldung.text)}</p> : null}
      {vorn ? teil(vorn) : null}
      <div className="zn-fach">{teile.filter((t) => t !== vorn).map(teil)}{vergleich ? <Vergleich v={vergleich} /> : null}</div>
      {blatt /* dans .zn : la feuille y prend ses couleurs */}
    </Zn></GanzUnten>
  );
}
function Teil({ t, auf, heute, profil, laedt, nachfassen, oeffnen }) {
  const neben = t.zahl ? `${laedt ? `${tt("bisher")} ` : ""}${t.zahl} ${tt(t.zahl === 1 ? "Fall" : "Fälle")}${t.ue ? `, ${t.ue} ${tt("überfällig")}` : ""}` : laedt ? tt("wird gelesen") : t.gelesen ? tt("nichts offen") : tt("nicht gelesen");
  const inhalt = !t.gelesen || (laedt && !t.zahl) ? <p className="zn-hinweis">{tt(laedt ? "Wird noch gelesen …" : "Nicht gelesen")}</p>
    : t.zahl ? <ZnListe eintraege={zeilenVon(t.faelle, heute, profil, nachfassen)} oeffnen={oeffnen} /> : <p className="zn-satz">{tt(t.leer)}</p>;
  return auf ? <ZnAbschnitt data-anker={`qm.teil.${t.teil}`} titel={tt(t.name)} neben={neben}>{inhalt}</ZnAbschnitt> : <Zu nr={t.teil} name={t.name} neben={neben}>{inhalt}</Zu>;
}
const Zu = ({ nr, name, neben, children }) => <details className="zn-mehr zn-zu" data-anker={`qm.teil.${nr}`}><summary><span>{tt(name)}</span>{neben ? <small>{neben}</small> : null}</summary><div>{children}</div></details>;
/** « Wo wird vom Ablauf abgewichen? », la semaine d'avant à côté : les points faibles d'abord, cinq puis tout. Les deux semaines s'arrêtent au même moment. */
function Vergleich({ v }) {
  const [alle, setAlle] = useState(false), l = alle ? v.zeilen : v.zeilen.slice(0, 5);
  return <Zu nr="woche" name="Diese und letzte Woche" neben={vergleichSumme(v)}>
    <p className="zn-hinweis">{tt(v.davorDa ? "Die letzte Woche zählt bis zum selben Tag und zur selben Uhrzeit. Verpasst: Der Fall war vor seiner Frist bekannt und wurde nicht rechtzeitig erledigt." : "Die letzte Woche wurde noch nicht ganz gemessen.")}</p>
    <ul className="zn-reihen">{l.map((z) => <Reihe key={z.regel} was={tt(z.name)} unter={vergleichText(z, v.davorDa)} />)}</ul>
    {v.zeilen.length > l.length ? <ZnKnopf onClick={() => setAlle(true)}>{tt("Alle zeigen")} ({v.zeilen.length})</ZnKnopf> : null}
  </Zu>;
}
/** « Diese Woche in Zahlen » : chaque nombre avec son unité et la semaine d'avant ; rien à mesurer se dit en phrase. */
function Zahlen({ t, bericht = null }) {
  return <Zu nr={7} name={t.name} neben={t.gelesen ? "" : tt("nicht gelesen")}>
    {!t.gelesen ? <p className="zn-hinweis">{tt("Nicht gelesen")}</p> : <ul className="zn-reihen">{t.zahlen.map((z) => <Reihe key={z.name} was={tt(z.name)} unter={z.wert === null ? tt(z.leer) : `${z.wert.toLocaleString("de-DE")} ${tt(z.einheit)}${z.vorwoche === null ? "" : ` · ${tt("letzte Woche")} ${z.vorwoche.toLocaleString("de-DE")}`}`} />)}</ul>}
    {bericht ? <ZnKnopf data-geste="qm-wochenbericht" onClick={bericht}>{tt("Wochenbericht erstellen")}</ZnKnopf> : null}
  </Zu>;
}

/** `welt` : seulement pour l'écran qui n'a pas encore la file du serveur ; sinon la même file que la ville. */
export default function QmTafel({ welt = null, profil = "qm", jetzt = Date.now }) {
  const [meldung, setMeldung] = useState(null), [frage, setFrage] = useState(null), [bericht, setBericht] = useState(false);
  const oeffnen = (ziel) => { const g = gesteOeffnen({ pfad: ziel.pfad, unteransicht: ziel.unteransicht || null, qm: ziel.kontrolle ? { tun: "kontrolle", ...ziel.kontrolle } : null }, window); setMeldung(!g ? null : { ok: false, text: g === "nicht_offen" ? "Dieser Bildschirm ist für dein Profil nicht offen." : "Der Bildschirm ließ sich nicht öffnen." }); return g; };
  const version = useSyncExternalStore(zustandAbonnieren, zustandVersion, zustandVersion), abweichungen = useAbweichungenWelt(), heute = isoDay(new Date(jetzt()));
  const { file, laedt, teilweise } = useMemo(() => {
    if (!zustandStand()) return { file: welt ? entscheidungenFuer(profil, welt) : null, laedt: zustandAn() || !welt, teilweise: zustandAn() };
    const f = teileAusApp(profil).FILES[profil]; return { file: f.faelle, laedt: f.faelle === null || f.abgleicht || gemesseneRegeln() === null, teilweise: !f.abgeglichen };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `version` : la file du serveur a changé
  }, [version, welt, profil]);
  // une lecture qui ne revient pas ne reste pas « en cours » : après cette attente, l'écran montre ce qu'il a et dit que ce n'est pas tout
  const [zuLange, setZuLange] = useState(false);
  useEffect(() => { const t = setTimeout(() => setZuLange(true), WARTEN_MS); return () => clearTimeout(t); }, []);
  const q = useMemo(() => qmLeitwerk(file, { heute, abweichungen, profil }), [file, heute, abweichungen, profil]);
  // parties 4 et 6 : les semaines, les Kontrollen et les Nachweise que la Audit-Mappe lit déjà (même mémoire) ; seulement quand la première liste est là, elle passe avant
  const mappe = useQuery({ queryKey: ["audit", "mappe-quellen"], queryFn: mappeQuellenLaden, enabled: !laedt || zuLange, staleTime: 10 * 60 * 1000 }), quellen = mappe.data || null;
  const spaeter = useMemo(() => ({ laedt: !quellen && !mappe.isError, teile: [qmKontrollen({ ...(quellen || {}), heute }), qmAudit({ quellen, heute }), mitStunden(qmWoche({ abweichungen, heute }), quellen, heute)] }), [quellen, mappe.isError, abweichungen, heute]);
  const woche = useQuery({ queryKey: ["audit", "qm-woche"], queryFn: async () => { const { supabase } = await import("../../../supabase.js"); if (!supabase) return null; const { data, error } = await supabase.rpc("planspiel_qm_woche_lesen", {}); return error ? null : qmVergleich(data); }, enabled: (!laedt || zuLange) && darfQmWoche(meineProfile()), retry: false, staleTime: 5 * 60 * 1000 }), vergleich = woche.data || null;
  const darf = darfSchreiben("nachfassen", profil, schreibRechteAktuell()), fertig = !laedt || zuLange;
  // la ville a demandé « Nachfassen » pour un cas : on le cherche dans cette liste, une fois qu'elle est là
  useEffect(() => {
    const id = nachfassSehen(); if (!id || !fertig) return; nachfassWeg();
    const f = q.teile.flatMap((t) => t.faelle || []).find((x) => x.id.toLowerCase() === id.toLowerCase());
    // eslint-disable-next-line react-hooks/set-state-in-effect -- une boîte lue une fois, quand la liste est arrivée
    if (f && darf && kannNachfassen(f, profil)) setFrage(f); else setMeldung({ ok: false, text: !f ? "Dieser Fall steht nicht mehr in deiner Liste." : !darf ? "Keine Berechtigung zum Nachfassen." : "Für diesen Fall gibt es kein anderes Profil zum Erinnern." });
  }, [fertig, q, darf, profil]);
  // « Wochenbericht erstellen », ici ou depuis la ville : d'abord la feuille, le PDF après le Ja. Il attend aussi les parties 4, 6 et 7 ; une lecture tombée s'écrit « nicht gelesen ».
  const bereit = fertig && (!spaeter.laedt || zuLange);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- une boîte lue une fois, quand les nombres sont là
  useEffect(() => { if (!bereit || !berichtSehen()) return; berichtWeg(); setBericht(true); }, [bereit]);
  const laden = async () => {
    try { const { erzeugePremiumPdf } = await import("../../../lib/export/pdf.js"); await erzeugePremiumPdf(qmBericht({ leitwerk: q, weitere: spaeter.teile, vergleich, heute, stand: new Date(jetzt()).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" }), laedt: laedt || teilweise || spaeter.laedt })); setMeldung({ ok: true, text: "Der Wochenbericht ist erstellt." }); }
    catch { setMeldung({ ok: false, text: "Der Wochenbericht ließ sich nicht erstellen." }); }
  };
  return <QmTafelSicht vergleich={vergleich} bericht={bereit ? () => setBericht(true) : null} auf={!!frage || !!meldung || bericht} nachfassen={darf ? setFrage : null} spaeter={spaeter} leitwerk={q} heute={heute} profil={profil} laedt={laedt && !zuLange} teilweise={teilweise} meldung={meldung} blatt={bericht ? <ZnBlatt eintrag={berichtBlatt({ leitwerk: q, heute, laedt: laedt || teilweise || spaeter.laedt })} tun={laden} onZu={() => setBericht(false)} /> : <QmNachfassen fall={frage} onZu={() => setFrage(null)} onSatz={setMeldung} />} oeffnen={oeffnen} />;
}
