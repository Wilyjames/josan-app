// ============================================================
//  WORTLAUT 523 ① (09.10.2026) — LE DOSSIER KRAFTSTOFF PAR MITARBEITER, À
//  L'ÉCRAN. M2.reste-non-fait, 12.11.2026.
//  « pour le krafstoß il doit avoir un dossier pour les mitarbeiter qui
//  archive leurr consomation de carburant par semaine avec leur estimation »
//
//  Deux pièces, une seule règle (wochenArchiv.js) :
//   . `KraftstoffDossier`     : chez la Kraftstoff-Leitung (onglet Verbrauch,
//                               sous la table de la semaine) — un Mitarbeiter
//                               choisi, une ligne par KW, la plus récente
//                               d'abord ; le geste « Abgelaufene Wochen
//                               archivieren » fige les semaines passées ;
//   . `MeineKraftstoffWochen` : chez le Mitarbeiter, SES semaines archivées
//                               (le serveur ne lui rend que les siennes).
//  Interrupteur AUS read_from["kraftstoff:wochen_archiv"] = "an" : éteint,
//  aucune des deux pièces ne paraît (l'écran d'aujourd'hui, à l'identique).
// ============================================================
import { useLeseFehler } from "../../../lib/leseFehlerHook.js"; import { leerSatz, QUELLE } from "../../../lib/planUngelesen.js"; import { useMemo, useState } from "react";   // useLeseFehler : ungelesen ≠ leer (MA-3)
import { useQuery } from "@tanstack/react-query";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { euro } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { readFromKarte } from "../../../data/backendFlag.js";
import { queryClient } from "../../../data/queryClient.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js"; import { useGeldAutopilot } from "../geldAutopilotLauf1214.js"; import { sgetGefallen } from "../../../lib/sgetEhrlich1219.js";   // fix:sget_ehrlich_1219 (AUS : rien)
import { useVerbrauchsWochen } from "../hooks.js";
import { FAHRT_MOTIVE, wochenTage } from "../verbrauchSchaetzung.js";
import { kwLabel } from "../meineWoche.js"; import { instantTag } from "../belegStellvertretend.js";   // M3 c3ox (29.11) : le jour de Berlin de eingefrorenAm (l.46)
import {
  wochenArchivAn, dossierDesMitarbeiters, dossierPersonen, zuArchivieren,
  ARCHIV_STAND, ARCHIV_STAND_WORT, WOCHEN_ARCHIV_QK,
} from "../wochenArchiv.js";


const zahl = (x) => (x == null ? "" : String(Math.round(x * 10) / 10).replace(".", ","));
const kw = (tag) => kwLabel(tag) || String(tag || "");
const sortiert = (weeks) => [...(weeks || [])].filter((w) => w && wochenTage(w).length)
  .sort((a, b) => wochenTage(a)[0].localeCompare(wochenTage(b)[0]));

function StandZelle({ r }) {
  const z = r.zeile;
  if (r.stand === ARCHIV_STAND.ARCHIVIERT) {
    const am = z.eingefrorenAm ? (instantTag(z.eingefrorenAm) || "").split("-").reverse().join(".") : "";   // M3 c3ox (29.11) : le JOUR DE BERLIN de l'archivage (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00 — archivée lundi 00:30, « dimanche »)
    return <span data-anker="kraftstoff.dossier-stand" data-stand={r.stand}>
      🔒 {tt(ARCHIV_STAND_WORT.archiviert)}{am ? ` · ${am}` : ""}{z.eingefrorenVon ? ` · ${z.eingefrorenVon}` : ""}</span>;
  }
  return <span className="kfv-offen" data-anker="kraftstoff.dossier-stand" data-stand={r.stand}>
    {tt(r.kommt ? "noch nicht begonnen" : ARCHIV_STAND_WORT[r.stand])}</span>;
}

function SchaetzZelle({ s }) {
  if (!s || !s.fahrten) return <span className="kfv-leer">{tt(leerSatz("keine Fahrt im Plan", QUELLE.kraftstoff))}</span>;
  if (!s.vollstaendig && s.offen >= s.fahrten) return <span className="kfv-offen">{`${s.offen} × ${tt("nicht berechnet")}`}</span>;
  return <span><b className="tnum">{euro(s.eur)}</b>{!s.vollstaendig && <span className="kfv-offen">{`${s.offen} × ${tt("nicht berechnet")}`}</span>}</span>;
}

/** La table du dossier (partagée Leitung / Mitarbeiter). */
export function DossierTabelle({ zeilen }) {
  return (
    <div className="kfv-rahmen" data-anker="kraftstoff.dossier-tabelle">
      <table className="kfv-tab">
        <thead>
          <tr>
            <th scope="col">{tt("Woche")}</th>
            <th scope="col">{tt("Stand")}</th>
            <th scope="col">{tt("Schätzung")}</th>
            <th scope="col">{tt("Ausgezahlt (Schicht)")}</th>
            <th scope="col">{tt("Ausgezahlt (ohne Auto)")}</th>
            <th scope="col">{tt("Schätzung − Ausgezahlt")}</th>
            <th scope="col">{tt("Rest")}</th>
            <th scope="col">{tt("Abweichung")}</th>
            {FAHRT_MOTIVE.map((m) => <th key={m.id} scope="col" className="kfv-aus">{tt(m.wort)}</th>)}
          </tr>
        </thead>
        <tbody>
          {zeilen.map((r) => {
            const z = r.zeile;
            return (
              <tr key={r.weekTag} data-anker="kraftstoff.dossier-zeile" data-stand={r.stand}
                className={z.ueberSchwelle ? "kfv-ueber" : undefined}>
                <th scope="row">{kw(r.weekTag)}<span className="kfv-klein">{` ${r.weekTag}`}</span></th>
                <td><StandZelle r={r} /></td>
                <td><SchaetzZelle s={z.schaetzung} /></td>
                <td className="tnum">{euro(z.ausgezahlt)}</td>
                <td className="kfv-aus tnum">{z.ohneAuto ? euro(z.ohneAuto) : ""}</td>
                <td className="tnum">{z.restSchaetzung == null ? "—" : <b className={z.restSchaetzung < 0 ? "kfv-neg" : undefined}>{euro(z.restSchaetzung)}</b>}</td>
                <td className="tnum">{z.rest == null ? "—" : <b className={z.rest < 0 ? "kfv-neg" : undefined}>{euro(z.rest)}</b>}
                  {z.restOhneBeleg > 0 && <span className="kfv-offen">{`${z.restOhneBeleg} × ${tt("Tankbeleg fehlt")}`}</span>}</td>
                <td className="tnum">{z.abweichungPz == null ? "—" : `${z.abweichungPz > 0 ? "+" : ""}${zahl(z.abweichungPz)} %`}
                  {z.ueberSchwelle && <span className="kfv-warn">⚠ {tt("über der Schwelle")}</span>}</td>
                {FAHRT_MOTIVE.map((m) => <td key={m.id} className="kfv-aus tnum">{z.ausserhalb && z.ausserhalb[m.id] ? euro(z.ausserhalb[m.id]) : ""}</td>)}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ------------------------------------------------------------
//  LA KRAFTSTOFF-LEITUNG
// ------------------------------------------------------------
export default function KraftstoffDossier({ lt, weeks = [], mitarbeiter = [], preisEurL = null,
  drole = null, schreibRechte = null, wer = null, toast = null, an = wochenArchivAn(readFromKarte()) }) {
  if (!an) return null;
  return <DossierInnen lt={lt} weeks={weeks} mitarbeiter={mitarbeiter} preisEurL={preisEurL}
    drole={drole} schreibRechte={schreibRechte} wer={wer} toast={toast} />;
}

function DossierInnen({ lt, weeks, mitarbeiter, preisEurL, drole, schreibRechte, wer, toast }) {
  const alle = useMemo(() => sortiert(weeks), [weeks]);
  const archivQ = useQuery({ queryKey: WOCHEN_ARCHIV_QK, queryFn: () => kraftstoffRepository.wochenArchiv() });
  const { wochen, laedt, fehler } = useVerbrauchsWochen({ weeks: alle, mitarbeiter, preisEurL,
    anfragen: lt ? lt.anfragen : null });
  const archiv = useMemo(() => archivQ.data || [], [archivQ.data]);
  const heute = heuteIso();
  const personen = useMemo(() => dossierPersonen({ archiv, live: wochen || [] }), [archiv, wochen]);
  const [wahl, setWahl] = useState("");
  const person = personen.find((p) => p.key === wahl) || personen[0] || null;
  const zeilen = useMemo(() => (person && wochen ? dossierDesMitarbeiters({ maId: person.maId, name: person.name,
    weeks: alle, live: wochen, archiv, heuteIso: heute }) : []), [person, wochen, alle, archiv, heute]);
  const archivGefallen = !!archivQ.isSuccess && sgetGefallen(FUELREQ_KEY); const offen = useMemo(() => (archivQ.isSuccess && !archivGefallen ? zuArchivieren(alle, archiv, heute) : []), [archivQ.isSuccess, archivGefallen, alle, archiv, heute]);   // fix:sget_ehrlich_1219 : archive tombée (repli vide) ≠ « tout à archiver »
  const darf = darfSchreiben("kraftstoff", drole, schreibRechte);
  const [laeuft, setLaeuft] = useState(false); useGeldAutopilot({ art: "woche_archiviert", bereit: darf && !!wochen && !laedt && !fehler && archivQ.isSuccess && !archivGefallen && !laeuft, kandidaten: offen.map((week) => ({ ref: String(week.tag), week, woche: (wochen || []).find((w) => w && w.weekTag === week.tag) })).filter((k) => k.woche), ausfuehren: ({ week, woche }) => kraftstoffRepository.wocheArchivieren({ week, woche, heuteIso: heute, akteur: wer, rolle: drole, schreibRechte }), fertig: (n) => { queryClient.invalidateQueries({ queryKey: WOCHEN_ARCHIV_QK }); if (toast) toast(`${n} ${tt(n === 1 ? "Woche archiviert" : "Wochen archiviert")}`); } });   /* AUTO-GELD lot 2 (14.12) : sous autopilot:geld_1214 + zwilling:autopilot_1214, les semaines closes s'archivent seules (réservées au serveur, 20261214160100) ; AUS : rien */

  const archivieren = async () => {
    if (!wochen || laeuft) return;
    setLaeuft(true);
    let n = 0; const fehlerListe = [];
    try {
      for (const week of offen) {
        const woche = wochen.find((w) => w && w.weekTag === week.tag);
        try {
          await kraftstoffRepository.wocheArchivieren({ week, woche, heuteIso: heute, akteur: wer, rolle: drole, schreibRechte });
          n++;
        } catch (e) { fehlerListe.push(`${kw(week.tag)}: ${tt((e && e.message) || "Fehler")}`); }
      }
    } finally {
      setLaeuft(false);
      queryClient.invalidateQueries({ queryKey: WOCHEN_ARCHIV_QK });
    }
    if (toast) {
      if (n) toast(`${n} ${tt(n === 1 ? "Woche archiviert" : "Wochen archiviert")}`);
      if (fehlerListe.length) toast(fehlerListe.join(" · "), "err");
    }
  };

  return (
    <section className="sec kfv" data-anker="kraftstoff.dossier">
      <div className="sec-h"><span className="sec-n">{secIkone("🗂")}</span>
        <span className="sec-t">{tt("Kraftstoff-Dossier je Mitarbeiter — Wochenarchiv")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Jede abgelaufene Woche wird mit ihrer Schätzung, der Auszahlung, dem Rest, der Abweichung und den Fahrten außerhalb des Plans festgeschrieben. Eine archivierte Woche wird nicht mehr neu berechnet; die laufende Woche lebt.")}</div>
        {(archivQ.isError || archivGefallen) && <div className="kfv-leer">{tt("Das Wochenarchiv konnte nicht gelesen werden.")}</div>}
        {fehler && <div className="kfv-leer">{tt("Die Schätzung konnte nicht gelesen werden.")}</div>}
        {!fehler && (laedt || archivQ.isLoading) && <div className="kfv-leer">{tt("Wird geladen …")}</div>}
        {archivQ.isSuccess && offen.length > 0 && (
          <div className="kfv-wahl no-print" data-anker="kraftstoff.dossier-offen">
            <span className="kfv-offen">{`${offen.length} ${tt(offen.length === 1 ? "abgelaufene Woche noch nicht archiviert" : "abgelaufene Wochen noch nicht archiviert")}`}</span>
            {darf
              ? <button type="button" className="btn-ghost sm" data-anker="kraftstoff.dossier-archivieren"
                  disabled={laeuft || !wochen} title={!wochen ? tt("Die Schätzung ist noch nicht gelesen.") : ""} onClick={archivieren}>🔒 {tt("Abgelaufene Wochen archivieren")}</button>
              : <span className="kfv-klein">{tt("Archivieren: nur mit Schreibrecht „Kraftstoff“")}</span>}
          </div>
        )}
        {wochen && !personen.length && <div className="kfv-leer">{tt(leerSatz("Noch kein Mitarbeiter mit Fahrten oder Auszahlungen.", QUELLE.kraftstoff))}</div>}
        {personen.length > 0 && (
          <div className="kfv-wahl no-print" data-anker="kraftstoff.dossier-wahl">
            <JosanWahl className="inp" value={person ? person.key : ""} aria-label={tt("Mitarbeiter")}
              onChange={(e) => setWahl(e.target.value)}>
              {personen.map((p) => <option key={p.key} value={p.key}>{p.name || p.maId}</option>)}
            </JosanWahl>
          </div>
        )}
        {person && wochen && !zeilen.length && <div className="kfv-leer">{tt(leerSatz("Keine Woche im Dossier.", QUELLE.kraftstoff))}</div>}
        {zeilen.length > 0 && <DossierTabelle zeilen={zeilen} />}
      </div>
    </section>
  );
}

// ------------------------------------------------------------
//  LE MITARBEITER : ses semaines archivées (la semaine en cours est
//  au-dessus, « Meine Woche »). Le serveur ne lui rend que ses lignes.
// ------------------------------------------------------------
export function MeineKraftstoffWochen({ me, name, karte = false, leerZeile = false, an = wochenArchivAn(readFromKarte()) }) {   // leerZeile : HOTFIX 14.12 hotfix:tank_ma_premium_1214 (vide → une ligne, même texte)
  if (!an) return null;
  return <MeineInnen me={me} name={name} karte={karte} leerZeile={leerZeile} />;
}

function MeineInnen({ me, name, karte, leerZeile = false }) {
  const maId = (me && me.id) || "";
  const nom = name || (me && me.name) || "";
  const archivQ = useQuery({ queryKey: [...WOCHEN_ARCHIV_QK, "meine", maId], queryFn: () => kraftstoffRepository.wochenArchiv() });
  const zeilen = useMemo(() => dossierDesMitarbeiters({ maId, name: nom, weeks: [], live: [], archiv: archivQ.data || [] }),
    [archivQ.data, maId, nom]);
  if (useLeseFehler("state:fuelwk") && !zeilen.length) return null;   // MA-3 23.12 : ungelesen ≠ « Noch keine archivierte Woche » · `karte` : le téléphone du Mitarbeiter (TankMa, maquette v22) — la même table dans une carte mx.
  if (karte && leerZeile && archivQ.isSuccess && !zeilen.length) return <p className="tkp-zeile" data-anker="kraftstoff.meine-wochen"><b>{tt("Meine Wochen · Kraftstoff (Archiv)")}</b><span>{tt("Noch keine archivierte Woche.")}</span></p>; if (karte) return (
    <section className="mx-card" data-anker="kraftstoff.meine-wochen">
      <div className="mx-sec-h"><h3>{tt("Meine Wochen · Kraftstoff (Archiv)")}</h3></div>
      {archivQ.isError && <p className="mx-lead">{tt("Dieser Bereich konnte nicht geladen werden.")}</p>}
      {archivQ.isLoading && <p className="mx-lead">{tt("Wird geladen …")}</p>}
      {archivQ.isSuccess && !zeilen.length && <p className="mx-lead">{tt("Noch keine archivierte Woche.")}</p>}
      {zeilen.length > 0 && <DossierTabelle zeilen={zeilen} />}
    </section>
  );
  return (
    <section className="sec kfv kfv-mein" data-anker="kraftstoff.meine-wochen">
      <div className="sec-h"><span className="sec-n">{secIkone("🗂")}</span>
        <span className="sec-t">{tt("MEINE WOCHEN — KRAFTSTOFF (ARCHIV)")}</span></div>
      <div className="sec-b">
        {archivQ.isError && <div className="kfv-leer">{tt("Dieser Bereich konnte nicht geladen werden.")}</div>}
        {archivQ.isLoading && <div className="kfv-leer">{tt("Wird geladen …")}</div>}
        {archivQ.isSuccess && !zeilen.length && <div className="kfv-leer">{tt("Noch keine archivierte Woche.")}</div>}
        {zeilen.length > 0 && <DossierTabelle zeilen={zeilen} />}
      </div>
    </section>
  );
}
