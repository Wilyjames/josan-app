// ============================================================
//  FAHRGEMEINSCHAFT-BEREICH — cahier §9 (Bloc 3.2), l'écran.
//  Jour par jour : les voitures, leurs places, qui monte où — et les
//  PROPOSITIONS de regroupement (la machine propose, l'homme regroupe,
//  Wortlaut 34) + les voitures qui roulent à vide.
// ============================================================
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { fahrgemeinschaftRepository, FAHRG_QK } from "../repository.js";
import { freiePlaetze, zusammenlegungsVorschlaege, leerfahrten, doppelFahrer, planVorschlaege, fahrzeugEinsatzFehler,
  fahrgemeinschaftEmpfehlung, baustellenMitBedarf, sitzplaetze } from "../logic.js";
// Géré à DEUX MAINS avec le Fuhrpark (cahier §9) : les véhicules viennent de lui.
import { useFuhrpark, fahrzeugNutzungssperre } from "../../fuhrpark/index.js";

const heute = () => new Date().toISOString().slice(0, 10);

export default function FahrgemeinschaftBereich({ mitarbeiter = [], baustellen = [], weeks = [], baustellenAdr = {}, toast, akteur = "Einsatzplanung" }) {
  const fpk = useFuhrpark();
  // Stabilisé : sans cela le `|| []` fabrique un tableau neuf à chaque rendu et
  // relance les useMemo qui en dépendent.
  const fahrzeuge = useMemo(() => fpk.fahrzeuge || [], [fpk.fahrzeuge]);
  const [datum, setDatum] = useState(heute());
  const [form, setForm] = useState({ baustelle: "", abfahrtOrt: "", abfahrtZeit: "", zielOrt: "", fahrerId: "", fahrzeugId: "", plaetze: "", mehrfahrzeugGrund: "" });
  const [zustieg, setZustieg] = useState(null); // { fahrtId, maId }

  const q = useQuery({ queryKey: FAHRG_QK, queryFn: () => fahrgemeinschaftRepository.liste() });
  const alle = useMemo(() => q.data || [], [q.data]);
  const fahrten = useMemo(() => alle.filter((f) => f.datum === datum), [alle, datum]);
  const vorschlaege = useMemo(() => zusammenlegungsVorschlaege(alle, datum), [alle, datum]);
  // n°113 : la RECONNAISSANCE — même zone, même/proche chantier, mêmes heures.
  const erkannt = useMemo(() => planVorschlaege({ weeks, datumIso: datum, mitarbeiter,
    fuehrerscheine: fpk.fuehrerscheine || {}, zuordnungen: fpk.zuordnungen || [],
    baustellenAdr, fahrten: alle }),
    [weeks, datum, mitarbeiter, fpk.fuehrerscheine, fpk.zuordnungen, baustellenAdr, alle]);
  const fahrtAusVorschlag = async (v) => {
    try {
      const fahrer = v.fahrerKandidaten[0];
      if (!fahrer) { toast && toast(tt("Kein Fahrer mit Auto — Fahrzeug unten von Hand wählen."), "warn"); return; }
      const neu = await fahrgemeinschaftRepository.anlegen({ datum: v.datum,
        baustelle: v.baustellen[0], abfahrtZeit: v.uhrzeit,
        fahrerId: fahrer.maId, fahrerName: fahrer.name,
        fahrzeugId: fahrer.fahrzeugId, privatAuto: fahrer.art === "privat",
        // JOSAN-P1-043 — les places étaient FABRIQUÉES sur mesure
        // (`mitglieder.length - 1`) : un groupe de 9 donnait une voiture à
        // 8 places passagers. Le Cahier §12 nomme « la CAPACITÉ des véhicules »
        // parmi ce que les deux services gèrent — on lit donc la capacité
        // réelle du véhicule affecté (fiche `sitze`, sinon standard par type).
        plaetze: fahrer.art === "privat" ? sitzplaetze({ typ: "auto" })
          : sitzplaetze(fahrzeuge.find((z) => z.id === fahrer.fahrzeugId) || { typ: "auto" }),
        fahrzeuge }, akteur);
      for (const p of v.mitglieder) {
        if (p.maId === fahrer.maId) continue;
        await fahrgemeinschaftRepository.einsteigen(neu.id, { maId: p.maId, name: p.name }, akteur);
      }
      toast && toast(tt("Fahrgemeinschaft angelegt ✓") + ` — ${v.mitglieder.length} 👥`);
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const leer = useMemo(() => leerfahrten(alle, datum), [alle, datum]);
  const doppel = useMemo(() => doppelFahrer(alle, datum), [alle, datum]);

  // ---- LE CŒUR DU MODULE : une Baustelle → qui peut monter ensemble ----
  const bedarf = useMemo(() => baustellenMitBedarf({ weeks, datumIso: datum }), [weeks, datum]);
  const [zielBs, setZielBs] = useState("");
  const gewaehlt = zielBs || (bedarf[0] && bedarf[0].baustelle) || "";
  const empfehlung = useMemo(() => fahrgemeinschaftEmpfehlung({
    weeks, datumIso: datum, baustelle: gewaehlt, mitarbeiter,
    fuehrerscheine: fpk.fuehrerscheine || {}, zuordnungen: fpk.zuordnungen || [],
    fahrten: alle, fahrzeuge,
  }), [weeks, datum, gewaehlt, mitarbeiter, fpk.fuehrerscheine, fpk.zuordnungen, alle, fahrzeuge]);

  const fahrtAusEmpfehlung = async (v) => {
    try {
      const fahrer = (v.fahrerKandidaten || []).find((f) => !f.gesperrt);
      if (!fahrer) { toast && toast(tt("Kein einsetzbares Auto in dieser Gruppe — Fahrzeug unten von Hand wählen."), "warn"); return; }
      // AUDIT 06.08 (JOSAN-P1-041) — le correctif ④ de P1-011 garde les groupes
      // restants recommandés quand une Fahrt existe déjà… mais `anlegen` exige
      // alors un `mehrfahrzeugGrund` que ce bouton ne passait JAMAIS. La
      // recommandation affichée ne pouvait donc jamais être créée : clic →
      // toast d'erreur, à chaque fois. On fournit le motif — c'est la
      // recommandation elle-même : une autre zone d'habitation.
      const schonDa = alle.some((f) => f.datum === v.datum
        && String(f.baustelle || "").trim().toLowerCase() === String(v.baustelle || "").trim().toLowerCase());
      const neu = await fahrgemeinschaftRepository.anlegen({
        datum: v.datum, baustelle: v.baustelle, zielOrt: v.baustelle,
        abfahrtZeit: v.uhrzeit, fahrerId: fahrer.maId, fahrerName: fahrer.name,
        fahrzeugId: fahrer.fahrzeugId, plaetze: fahrer.plaetze, fahrzeuge,
        mehrfahrzeugGrund: schonDa
          ? `${tt("Empfehlung")}: ${tt("weitere Wohngegend")} ${v.zone && v.zone.label ? v.zone.label : ""}`.trim()
          : "",
      }, akteur);
      // JOSAN-P1-042 — l'embarquement s'arrêtait sur la première erreur
      // (« Auto ist voll ») : la Fahrt restait créée avec une PARTIE des
      // passagers, et le catch annonçait un échec total. On n'embarque que
      // dans la limite des places, et le bilan dit ce qui s'est VRAIMENT passé.
      const passagiere = v.mitglieder.filter((p) => p.maId !== fahrer.maId);
      const passen = passagiere.slice(0, Math.max(0, +fahrer.plaetze || 0));
      const draussen = passagiere.slice(passen.length);
      for (const p of passen)
        await fahrgemeinschaftRepository.einsteigen(neu.id, { maId: p.maId, name: p.name }, akteur);
      toast && toast(tt("Fahrgemeinschaft angelegt ✓") + ` — ${1 + passen.length} 👥`
        + (draussen.length ? ` · ${draussen.length} ${tt("ohne Platz — zweites Auto nötig")}` : ""),
      draussen.length ? "warn" : undefined);
    } catch (e) { toast && toast(e.message, "err"); }
  };

  const maName = (id) => ((mitarbeiter.find((m) => m.id === id) || {}).name) || id || "";

  const anlegen = async () => {
    try {
      await fahrgemeinschaftRepository.anlegen({ ...form, datum,
        fahrerName: maName(form.fahrerId) || form.fahrerId, fahrzeuge }, akteur);
      setForm({ baustelle: "", abfahrtOrt: "", abfahrtZeit: "", zielOrt: "", fahrerId: "", fahrzeugId: "", plaetze: "", mehrfahrzeugGrund: "" });
      toast && toast(tt("Fahrt angelegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  return (
    <div className="kf-lt">
      {/* ---------- Ce qui gaspille, d'abord ---------- */}
      {(vorschlaege.length > 0 || leer.length > 0 || doppel.length > 0) &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">💡</span>
            <span className="sec-t">{tt("VORSCHLÄGE & WARNUNGEN")}</span></div>
          <div className="sec-b">
            {vorschlaege.map((v, i) => (
              <div key={i} className="drow"><span className="wchip blue">{tt("zusammenlegen?")}</span>
                <span className="grow">{v.text} — {tt("Einsparung")}: {v.einsparung} {tt("Auto(s)")}</span></div>))}
            {leer.map((l, i) => (
              <div key={"l" + i} className="drow"><span className="wchip amber">{tt("fährt leer")}</span>
                <span className="grow">{l.text}</span></div>))}
            {doppel.map((d, i) => (
              <div key={"d" + i} className="drow"><span className="wchip red">{tt("doppelt")}</span>
                <span className="grow">{d.name}: {tt("in zwei Autos am selben Tag")} ({d.baustellen.join(" + ")})</span></div>))}
            <div className="hint">{tt("Die App schlägt vor — zusammengelegt wird von Hand (Einsatzplanung oder Fuhrpark). Nichts fährt von allein um.")}</div>
          </div>
        </section>}

      {/* ---------- LE CONCEPT : par BAUSTELLE, qui peut monter ensemble ----------
          « localiser les Mitarbeiter qui peuvent emprunter la même voiture pour
            se rendre au boulot — par rapport à une Baustelle donnée ».
          On choisit un chantier, l'app groupe par LIEU D'HABITATION puis par
          heure de départ, et dit ce que ça économise. */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">🎯</span>
          <span className="sec-t">{tt("WER KANN ZUSAMMEN FAHREN — JE BAUSTELLE")}</span>
          <span className="grow" />
          <select className="inp no-print" value={gewaehlt} onChange={(e) => setZielBs(e.target.value)}>
            {!bedarf.length && <option value="">{tt("— an diesem Tag niemand zu zweit —")}</option>}
            {bedarf.map((b) => (
              <option key={b.baustelle} value={b.baustelle}>{b.baustelle} ({b.anzahl} 👷)</option>))}
          </select>
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Gruppiert nach WOHNGEGEND (PLZ) und Abfahrtszeit — nicht nach Baustelle allein. Zusammen wohnen heißt zusammen fahren; zusammen arbeiten heißt es nicht.")}</div>

          {empfehlung.vorschlaege.map((v, i) => (
            <div key={i} className="uk-karte">
              <div className="uk-kopf">
                <b className="uk-name">🚗 {v.zone.label}</b>
                <span className={"wchip " + (v.zone.stufe === "nah" ? "green" : "blue")}>
                  {v.zone.stufe === "nah" ? tt("gleiche Wohngegend") : tt("gleiche Region")}</span>
                <span className="wchip slate">🕓 {v.uhrzeit || "—"}</span>
                {v.einsparung > 0 && <span className="wchip green">
                  −{v.einsparung} {tt("Auto(s)")}</span>}
              </div>
              <div className="uk-fakten">
                {v.mitglieder.map((p) => (
                  <span key={p.name}>👷 {p.name} · {p.start || tt("ohne Adresse")}</span>))}
              </div>
              <div className="uk-fakten">
                {v.fahrerKandidaten.length
                  ? v.fahrerKandidaten.map((f) => (
                    <span key={f.maId} className={f.gesperrt ? "fns" : ""}>
                      {f.art === "privat" ? "🚙" : "🚐"} {f.name}
                      {f.kennzeichen ? " (" + f.kennzeichen + ")" : " (" + tt("Privatauto") + ")"}
                      {" · " + f.plaetze + " " + tt("Plätze")}
                      {f.gesperrt ? " ⛔ " + tt(f.gesperrt) : ""}
                    </span>))
                  : <span className="fns">⚠ {tt("niemand in dieser Gruppe hat ein Auto — Fahrzeug von Hand zuweisen")}</span>}
              </div>
              {v.hinweis && <div className="warnrow">⚠️ {tt(v.hinweis)}</div>}
              <div className="uk-akt no-print">
                <button className="btn-dark" disabled={!v.fahrerKandidaten.some((f) => !f.gesperrt)}
                  onClick={() => fahrtAusEmpfehlung(v)}>
                  ➕ {tt("Fahrgemeinschaft anlegen")} ({v.mitglieder.length} 👥)</button>
              </div>
            </div>))}

          {!empfehlung.vorschlaege.length && gewaehlt &&
            <div className="drow"><span className="wchip slate">{tt("kein Vorschlag")}</span>
              <span className="grow">{tt("Auf dieser Baustelle wohnt niemand nah genug beieinander mit passender Abfahrtszeit.")}</span></div>}

          {/* Personne n'est escamoté : on dit POURQUOI quelqu'un n'y est pas. */}
          {(empfehlung.alleine.length > 0 || empfehlung.ohneAdresse.length > 0
            || empfehlung.bereitsUnterwegs.length > 0) &&
            <div className="ln-panel">
              <div className="ln-panel-t">{tt("Nicht vorgeschlagen — und warum")}</div>
              {[...empfehlung.bereitsUnterwegs, ...empfehlung.ohneAdresse, ...empfehlung.alleine].map((p, i) => (
                <div key={i} className="drow">
                  <span className="wchip amber">{p.name}</span>
                  <span className="grow">{tt(p.grund)}</span>
                </div>))}
            </div>}
        </div>
      </section>

      {/* n°113 : vue d'ensemble du JOUR, tous chantiers — complément de la
          recommandation ci-dessus, qui répond chantier par chantier. */}
      {erkannt.length > 0 &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">🧠</span>
            <span className="sec-t">{tt("TAGESÜBERBLICK — ALLE BAUSTELLEN")} ({erkannt.length})</span></div>
          <div className="sec-b">
            {erkannt.map((v, i) => (
              <div key={i} className="uk-karte">
                <div className="uk-kopf">
                  <b className="uk-name">🚗 {v.baustellen.join(" + ")}</b>
                  <span className="wchip slate">{v.uhrzeit || "—"}</span>
                  {v.gleicheZone && <span className="wchip green">🏠 {tt("gleiche Zone")}</span>}
                  {v.baustellen.length > 1 && <span className="wchip blue">{tt("nahe Baustellen")}</span>}
                </div>
                <div className="uk-fakten">
                  {v.mitglieder.map((p) => (
                    <span key={p.name}>👷 {p.name}{p.zone === "nah" ? " 🏠" : p.zone === "mittel" ? " 📍" : ""} · {p.von || "?"}</span>))}
                </div>
                <div className="uk-fakten">
                  {v.fahrerKandidaten.length
                    ? v.fahrerKandidaten.map((f) => (
                      <span key={f.maId}>{f.art === "privat" ? "🚙" : "🚐"} {f.name} ({f.art === "privat" ? tt("Privatauto") : tt("Dienstwagen")})</span>))
                    : <span className="fns">⚠ {tt("niemand mit Auto — Fahrzeug unten von Hand wählen")}</span>}
                </div>
                <div className="uk-akt no-print">
                  <button className="btn-dark" onClick={() => fahrtAusVorschlag(v)}>➕ {tt("Fahrt anlegen")} ({v.mitglieder.length} 👥)</button>
                </div>
              </div>))}
            <div className="hint">{tt("Erkannt aus Wohn-Zone (PLZ/Ort der Start-Adresse), Baustellen-Nähe und Uhrzeiten (±60 min). Nichts fährt von allein — DU legst die Fahrt an.")}</div>
          </div>
        </section>}

      <section className="sec">
        <div className="sec-h"><span className="sec-n">🚗</span>
          <span className="sec-t">{tt("FAHRGEMEINSCHAFTEN")} ({fahrten.length})</span>
          <span className="grow" />
          <input className="inp no-print" type="date" value={datum} onChange={(e) => setDatum(e.target.value)} />
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Fahrer, Mitfahrer, Fahrzeug, Plätze, Abfahrt, Ziel — geführt von Einsatzplanung UND Fuhrpark, gegen Doppelfahrten und leere Autos.")}</div>

          {fahrten.map((f) => (
            <div key={f.id} className="uk-karte">
              <div className="uk-kopf"><b className="uk-name">🚗 {f.baustelle}</b>
                <span className="wchip slate">{f.abfahrtZeit || "—"} {f.abfahrtOrt ? `· ${f.abfahrtOrt}` : ""}</span>
                <span className={"wchip " + (freiePlaetze(f) ? "green" : "amber")}>
                  {freiePlaetze(f)} {tt("Platz/Plätze frei")}</span>
                {f.mehrfahrzeugGrund ? <span className="wchip amber"
                  title={tt("Weiteres Fahrzeug — begründet")}>🚗+ {f.mehrfahrzeugGrund}</span> : null}
              </div>
              {/* Bloc 25 + n°93 : les faits en puces — plus de ligne-serpent. */}
              <div className="uk-fakten">
                <span>👤 {tt("Fahrer")}: <b>{f.fahrerName || "—"}</b></span>
                {/* n°113 : voitures personnelles utilisables. */}
                {f.privatAuto || f.fahrzeugId === "privat"
                  ? <span>🚙 {tt("Privatauto")}</span>
                  : f.fahrzeugId ? <span>🚙 {((fahrzeuge.find((x) => x.id === f.fahrzeugId) || {}).kennzeichen) || f.fahrzeugId}</span> : null}
                <span>🧑‍🤝‍🧑 {(f.mitfahrer || []).map((m) => m.name || m.maId).join(", ") || tt("noch niemand")}</span>
                {f.zielOrt && f.zielOrt !== f.baustelle ? <span>🎯 {tt("Ziel")}: {f.zielOrt}</span> : null}
              </div>
              <div className="uk-akt no-print">
                {zustieg && zustieg.fahrtId === f.id
                  ? <>
                    <select className="inp" value={zustieg.maId} onChange={(e) => setZustieg({ ...zustieg, maId: e.target.value })}>
                      <option value="">{tt("— Mitarbeiter —")}</option>
                      {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                    <button className="btn-prim" style={{ width: "auto" }} onClick={async () => {
                      try {
                        await fahrgemeinschaftRepository.einsteigen(f.id, { maId: zustieg.maId, name: maName(zustieg.maId) }, akteur);
                        setZustieg(null); toast && toast(tt("Eingestiegen ✓"));
                      } catch (e) { toast && toast(e.message, "err"); }
                    }}>{tt("Einsteigen")}</button>
                    <button className="btn-ghost sm" onClick={() => setZustieg(null)}>{tt("Abbrechen")}</button>
                  </>
                  : <button className="btn-ghost sm" onClick={() => setZustieg({ fahrtId: f.id, maId: "" })}>+ {tt("Mitfahrer")}</button>}
                {(f.mitfahrer || []).map((m) => (
                  <button key={m.maId || m.name} className="btn-ghost sm" title={tt("aussteigen")}
                    onClick={async () => { await fahrgemeinschaftRepository.aussteigen(f.id, m.maId || m.name, akteur); toast && toast(tt("Ausgestiegen")); }}>
                    ↩ {m.name || m.maId}</button>))}
                <button className="btn-ghost sm" onClick={async () => {
                  const grund = prompt(tt("Grund der Löschung?"));
                  if (grund == null) return;
                  await fahrgemeinschaftRepository.loeschen(f.id, akteur, grund);
                  toast && toast(tt("Fahrt gelöscht — Akt im Verlauf."));
                }}>🗑</button>
              </div>
            </div>))}
          {!fahrten.length && <div className="hint" style={{ marginTop: 8 }}>{tt("Keine Fahrt an diesem Tag.")}</div>}

          {/* ---------- Neue Fahrt ---------- */}
          <div className="uk-karte no-print" style={{ marginTop: 14 }}>
            <div className="uk-kopf"><b className="uk-name">+ {tt("Neue Fahrt")} · {datum}</b></div>
            <div className="fgrid" style={{ marginTop: 8 }}>
              <label className="f2">{tt("Ziel (Baustelle)")}
                <input className="inp" list="fg-baustellen" value={form.baustelle}
                  onChange={(e) => setForm({ ...form, baustelle: e.target.value })} /></label>
              <datalist id="fg-baustellen">{baustellen.map((b) => <option key={b} value={b} />)}</datalist>
              <label>{tt("Fahrer")}
                <select className="inp" value={form.fahrerId} onChange={(e) => setForm({ ...form, fahrerId: e.target.value })}>
                  <option value="">{tt("— Fahrer —")}</option>
                  {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select></label>
              <label>{tt("Fahrzeug")}
                <select className="inp" value={form.fahrzeugId} onChange={(e) => setForm({ ...form, fahrzeugId: e.target.value })}>
                  <option value="">{tt("— Fahrzeug —")}</option>
                  {/* §12 : ne pas proposer une voiture qui ne peut pas rouler.
                      Elle reste VISIBLE — désactivée et motivée — pour que
                      l'on sache pourquoi elle n'est pas là. */}
                  {fahrzeuge.map((z) => {
                    const sperrgrund = fahrzeugEinsatzFehler(z, { sperre: fahrzeugNutzungssperre(z) });
                    return (
                      <option key={z.id} value={z.id} disabled={!!sperrgrund}>
                        {(z.kennzeichen || z.id) + (sperrgrund ? " — " + tt(sperrgrund) : "")}
                      </option>
                    );
                  })}
                </select></label>
              <label>{tt("Plätze")}
                <input className="inp" type="number" value={form.plaetze}
                  onChange={(e) => setForm({ ...form, plaetze: e.target.value })} /></label>
              <label>{tt("Abfahrt")}
                <input className="inp" value={form.abfahrtZeit}
                  onChange={(e) => setForm({ ...form, abfahrtZeit: e.target.value })} /></label>
              <label>{tt("Abfahrtsort")}
                <input className="inp" value={form.abfahrtOrt}
                  onChange={(e) => setForm({ ...form, abfahrtOrt: e.target.value })} /></label>
              {/* Bloc 25 : la DESTINATION est un champ propre (défaut Baustelle). */}
              <label>{tt("Ziel-Adresse (Standard: Baustelle)")}
                <input className="inp" value={form.zielOrt}
                  onChange={(e) => setForm({ ...form, zielOrt: e.target.value })} /></label>
              {/* Bloc 25 : un DEUXIÈME véhicule vers la même Baustelle exige un Grund. */}
              {alle.some((x) => x.datum === datum
                && String(x.baustelle || "").trim().toLowerCase() === String(form.baustelle || "").trim().toLowerCase()
                && String(form.baustelle || "").trim()) &&
                <label className="f2">{tt("Warum ein weiteres Fahrzeug? (Pflicht)")}
                  <input className="inp" value={form.mehrfahrzeugGrund}
                    onChange={(e) => setForm({ ...form, mehrfahrzeugGrund: e.target.value })} /></label>}
              <div className="fakt">
                <button className="btn-prim" style={{ width: "auto" }} onClick={anlegen}>{tt("Anlegen")}</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
