// ============================================================
//  30.10.2026 · K3-ZUSCHLAG-SAETZE — DER SCHIRM DES LOHNMANAGERS : ZUSCHLÄGE,
//  ÜZ MIT TAGESREFERENZ UND VERPFLEGUNG « AB DATUM », MIT HISTORIE.
//  (Inhaber Nr. 9, Koordinator #20 6521778616 / 6521783276 ; Logik und Tür :
//  ../zuschlagSaetze.js)
//
//  Ohne das Recht `lohn.zuschlaege_bearbeiten` : nur lesen — Übersicht und
//  Historie ohne Eingabe (Rechte-Regel 6491613069 ②, K3-PRÜFER-G 6522716428) ;
//  der Server (trg_12) verweigert ohnehin.
// ============================================================
import { FolgenLohnTor } from "../../zwillingFolgen/FolgenTor.jsx"; import { regelUnterschied } from "../../zwillingFolgen/regelFragen.jsx"; import { satzAbDatum } from "../zuschlagSaetze.js";
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx";   // audit2 restes R1 : « 2,5 » ne devient plus « 25 »
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { geschlosseneMonate } from "../../abschluss/logic.js";
import { darfZuschlaegeBearbeiten, ZS_NUR_LESEN, saetzeUebersicht, eingabePruefen, zuschlagSatzEintragen, nochNichtInKraft, datumDe,
  ART_UEZ, ART_VMA, EINHEIT_PROZ, EINHEIT_EUR } from "../zuschlagSaetze.js"; import { zsSperre } from "./zuschlagSaetzeSchirm.js";   // 11.11 · revue lohn2 Z-1..Z-3

const komma = (x) => (x == null || Number.isNaN(x) ? "—" : String(x).replace(".", ","));

export default function ZuschlagSaetze({ sd, setStammdaten, drole, journal = null, toast = null, geschlossen: geschlossenProp = null }) {
  const darf = darfZuschlaegeBearbeiten(drole);
  const heute = heuteIso();
  const [wahl, setWahl] = useState("");
  const [wert, setWert] = useState("");
  const [referenz, setReferenz] = useState("");
  const [einheit, setEinheit] = useState(EINHEIT_PROZ);   // K1-LOHN-ZUSCHLAG : % vom Grundlohn oder € pro Stunde (Inhaber 30.10. 20:30Z)
  const [ab, setAb] = useState(heute);
  const [fehler, setFehler] = useState([]); const [lesbar, setLesbar] = useState({}); const [laeuft, setLaeuft] = useState(false);   // Z-1 : ZahlFeld dit si la frappe est lisible · Z-3 : une écriture à la fois
  const [geschlossenGeladen, setGeschlossen] = useState(null);   // Z-2 : null = pas encore lus, "fehler" = lecture tombée — jamais [] par défaut
  useEffect(() => {
    if (!darf || geschlossenProp) return undefined;
    let aus = false;
    Promise.resolve(abschlussRepository.list()).then((alle) => { if (!aus) setGeschlossen(geschlosseneMonate(alle)); }).catch(() => { if (!aus) setGeschlossen("fehler"); });
    return () => { aus = true; };
  }, [darf, geschlossenProp]);
  const geschlossen = geschlossenProp || geschlossenGeladen;
  const zeilen = saetzeUebersicht(sd, heute);
  const gewaehlt = zeilen.find((z) => `${z.art}|${z.name}` === wahl) || null;
  const mitEinheit = !!gewaehlt && gewaehlt.art !== ART_VMA; const sperre = zsSperre({ gewaehlt, lesbar: !Object.values(lesbar).includes(false), geschlossen, laeuft });
  const eingabe = gewaehlt ? { art: gewaehlt.art, name: gewaehlt.name, wert, gueltigAb: ab, ...(mitEinheit && einheit === EINHEIT_EUR ? { einheit: EINHEIT_EUR } : {}),
    ...(gewaehlt.art === ART_UEZ ? { referenz } : {}), ...(gewaehlt.art === ART_VMA ? { schwelle: referenz } : {}) } : { art: "" };
  const vorschau = darf && gewaehlt && !sperre && wert !== "" && !eingabePruefen(eingabe, { sd, geschlossen }).length ? regelUnterschied(sd, satzAbDatum(sd, eingabe).sd) : null;   // 25.12 (A6) : was der Satz mit dem Lohn macht, vor « Übernehmen »
  const uebernehmen = async () => { if (sperre) return;
    const f = eingabePruefen(eingabe, { sd, geschlossen });
    setFehler(f);
    if (f.length) return;
    setLaeuft(true); try {
      await zuschlagSatzEintragen({ sd, eingabe, drole, geschlossen, schreiben: setStammdaten, journal });
      setWert(""); setReferenz("");
      toast && toast(tt("Satz gespeichert"));
    } catch (e) {
      setFehler([klartextBreit(String((e && e.message) || e))]);
    } finally { setLaeuft(false); }
  };
  return (
    <section className="sec" data-testid="zuschlag-saetze">
      <div className="sec-h"><span className="sec-n">%</span>
        <span className="sec-t">{tt("Zuschlagssätze ab Datum — Nacht · Sonntag · Feiertag · ÜZ · Verpflegung")}</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Jeder Zuschlag in % vom Grundlohn (ab 01.11.2026; davor vom Stundensatz mit Funktionszusatz) oder in € pro Stunde. Ein neuer Satz gilt ab seinem Datum. Abrechnungen davor bleiben unverändert; ein geschlossener Monat wird nie geändert. ÜZ = Netto-Stunden EINES Einsatzes über der Tagesreferenz (Standard 8 h); zwei Einsätze am selben Tag werden nicht zusammengezählt (Inhaber-Entscheid: je Einsatz). Die Tagesreferenz gilt für alle, auch in Teilzeit. Kein Samstagszuschlag.")}</div>
        {!darf && <div className="hint" data-testid="zs-nur-lesen">{tt(ZS_NUR_LESEN)}</div>}
        {darf && <div className="kf-lt-akt no-print">
          <JosanWahl className="inp w-text" value={wahl} aria-label={tt("Art")} data-testid="zs-art"
            onChange={(e) => { setWahl(e.target.value); setFehler([]); setLesbar((x) => ({ ...x, referenz: true })); }}>
            <option value="">{tt("— Art wählen —")}</option>
            {zeilen.filter((z) => !z.gesperrt).map((z) => <option key={`${z.art}|${z.name}`} value={`${z.art}|${z.name}`}>{z.name}</option>)}
          </JosanWahl>
          <label className="fns">{tt("Satz")}{" "}
            <ZahlFeld className="inp w-menge" punktIstDezimal
              value={wert} aria-label={tt("Satz")} data-testid="zs-wert" onGueltig={(g) => setLesbar((x) => ({ ...x, wert: g }))} onChange={(e) => setWert(e.target.value)} />
            {" "}{gewaehlt && !mitEinheit ? gewaehlt.einheit : ""}
          </label>
          {mitEinheit && (
            <JosanWahl className="inp" value={einheit} aria-label={tt("Einheit")} data-testid="zs-einheit" onChange={(e) => setEinheit(e.target.value === EINHEIT_EUR ? EINHEIT_EUR : EINHEIT_PROZ)}>
              <option value={EINHEIT_PROZ}>{tt("% vom Grundlohn")}</option>
              <option value={EINHEIT_EUR}>{tt("€ pro Stunde")}</option>
            </JosanWahl>)}
          {gewaehlt && gewaehlt.art === ART_UEZ && (
            <label className="fns">{tt("Tagesreferenz")}{" "}
              <ZahlFeld className="inp w-menge" punktIstDezimal placeholder="8"
                value={referenz} aria-label={tt("Tagesreferenz")} data-testid="zs-referenz" onGueltig={(g) => setLesbar((x) => ({ ...x, referenz: g }))} onChange={(e) => setReferenz(e.target.value)} /> h
            </label>)}
          {gewaehlt && gewaehlt.art === ART_VMA && (
            <label className="fns">{tt("Schwelle")}{" "}
              <ZahlFeld className="inp w-menge" punktIstDezimal placeholder={komma(gewaehlt.schwelle)}
                value={referenz} aria-label={tt("Schwelle")} onGueltig={(g) => setLesbar((x) => ({ ...x, referenz: g }))} onChange={(e) => setReferenz(e.target.value)} /> h
            </label>)}
          <label className="fns">{tt("gültig ab")}{" "}
            <DatumFeld className="inp w-datum" value={ab} onChange={(e) => setAb(clean(e.target.value))} />
          </label>
          <button className="btn sm" data-testid="zs-uebernehmen" onClick={uebernehmen} disabled={!gewaehlt} title={!gewaehlt ? tt("Zuerst eine Zuschlagsart wählen") : ""} {...(gewaehlt && sperre ? { disabled: true, title: tt(sperre) } : {})}>{tt("Übernehmen")}</button>
        </div>}
        {vorschau && <FolgenLohnTor geste="satz" drole={drole} daten={{ ab, regel: vorschau }} />}
        {fehler.length > 0 && <div className="hint rot" role="alert" data-testid="zs-fehler">{fehler.map((f) => tt(f)).join(" · ")}</div>}{/* M9 (30.11) : hint rot, l'erreur de la maison (hier : hint err, sans règle) */}
        <div className="table-scroll"><table className="tbl tbl-karten">
          <thead><tr><th>{tt("Art")}</th><th className="r">{tt("Heute")}</th><th>{tt("Verlauf (gültig ab)")}</th></tr></thead>
          <tbody>{zeilen.map((z) => (
            <tr key={`${z.art}|${z.name}`}>
              <td className="b" data-lbl={tt("Art")}>{z.name}</td>
              <td className="r mono" data-lbl={tt("Heute")}>{z.jetzt == null ? tt("kein Satz") : `${komma(z.jetzt)} ${z.einheit}`}
                {z.art === ART_UEZ && z.referenz != null ? ` · ${komma(z.referenz)} h/${tt("Tag")}` : ""}
                {z.art === ART_VMA ? ` · ${tt("ab")} ${komma(z.schwelle)} h` : ""}</td>
              <td data-lbl={tt("Verlauf (gültig ab)")}>{z.versionen.length ? z.versionen.map((v) => (
                <span key={v.ab || "immer"} className={`wchip${v.aktiv ? "" : " grau"}`}>
                  {komma(v.wert)} {v.einheit || z.einheit}{v.referenz != null ? ` / ${komma(v.referenz)} h` : ""} {v.ab ? `${tt("ab")} ${datumDe(v.ab)}` : tt("seit jeher")}
                  {!v.aktiv ? ` (${tt("aus")})` : ""}{nochNichtInKraft(v.ab, heute) ? ` · ${tt("noch nicht in Kraft")}` : ""}</span>
              )) : <span className="fns">—</span>}</td>
            </tr>
          ))}</tbody>
        </table></div>
      </div>
    </section>
  );
}
