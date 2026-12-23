// ============================================================
//  S7 · « MACHBARKEIT PRÜFEN » DANS LA FICHE DU PROJET
//  (Wortlaut 268, Wortlaut 274 ; concept concret v1 §1, entreprise vivante
//  v1 §8).
//
//  L'APP NE DÉCIDE PAS. Le panneau rend le tableau du §1, les options A, B, C
//  et leur prix ; un humain choisit et enregistre une VARIANTE, tracée au
//  Verlauf (qui, quand, pourquoi). L'acceptation sous conditions est un
//  second geste, réservé à qui peut trancher. Le plan réel ne change
//  qu'ensuite, par la porte du planning (`planung.writeWeek`) : rien ici ne
//  l'appelle.
//
//  TROIS ÉTATS. Une source pas encore lue entre à `null` dans la simulation,
//  qui le DIT (« nicht beurteilbar », « à confirmer ») au lieu de rendre
//  « faisable ». Les lectures lourdes (dossiers, matériel, logements) ne
//  partent qu'au clic : un projet qu'on ne simule pas ne coûte rien.
// ============================================================
import { useMemo, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import { PjPlus } from "../projektDetailStil.js";   /* M12 hotfix 04.12 : icône au trait */
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { euro, tsLabel } from "../../../lib/format.js";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";
import { darfSchreiben as rolleDarf, schreibRechteAktuell } from "../../../lib/roles.js";
import { frage } from "../../../lib/frage.js";
import {
  machbarkeit, anfrageSchnappschuss, MACHBARKEIT_TEXT, AUSNAHME_TEXT, QUELLEN,
  varianteFehler, annahmeFehler, varianteText,
} from "../../../lib/zwilling/machbarkeit.js";
import { MACHBARKEIT_WIRT_ANKER } from "../../../lib/zwilling/anker.js"; import LehrenNebenan from "../../zwillingRegler/r36/LehrenNebenan.jsx"; import { simulierenQ6, simKopie } from "../../zwillingRegler/leitstand/simulator.js"; import { q6An } from "../../zwillingRegler/q6/schalter.js";   // Z1 raccordement 6 (13.12) : clé zwilling:raccord_36_1213 (AUS : rien) · Q6 l.136 : le simulateur commun
import { useVerwaltung } from "../../verwaltung/hooks.js";
import { useMaterial } from "../../material/hooks.js"; import { paarAn } from "../../../lib/zwilling/paar1215.js"; import { MaterialDoppelt1215, UkNaechte1215 } from "../machbarkeitPaar1215.jsx";
import { unterkunftEntscheidungRepository, unterkunftEntscheidungRegelnRepository } from "../../unterkunft/repository.js";
import { projekteRepository } from "../repository.js"; import { sollMaterialAusText, sollMaterialText } from "../eingabe.js";   // audit 11.11
import DatumFeld from "../../../components/DatumFeld.jsx";
import ZahlFeld from "../../../components/ZahlFeld.jsx"; /* AUD-D10-301 (04.11.2026) : un champ numérique avalait la virgule (« 7,5 » → 75) */ 
export { MACHBARKEIT_WIRT_ANKER };

/** La phrase du panneau quand la fiche du projet n'est pas lue. */
export const PROJEKT_UNGELESEN_TEXT = "Projekt nicht gelesen: die Machbarkeit lässt sich nicht prüfen";

const CHIP = { gedeckt: "gruen", zu_bestaetigen: "orange", luecke: "rot", nicht_beurteilbar: "grau", kein: "grau" };
const STAND_WORT = {
  gedeckt: "Gedeckt", zu_bestaetigen: "Zu bestätigen", luecke: "Lücke",
  nicht_beurteilbar: "Nicht beurteilbar", kein: "Nichts angefragt",
};
const ZEILEN_TITEL = { material: "Material", unterkunft: "Unterkunft", wirtschaft: "Wirtschaft" };
const VARIANTE_WORT = { erfasst: "Erfasst", angenommen: "Angenommen", verworfen: "Verworfen" };
/** Les champs du comparatif, en mots — jamais le code que l'écran composerait. */
const FELD_WORT = { erloes: "Erlös", kosten: "Kosten ohne Mobilität", fahrten: "Fahrten", uebernachtung: "Übernachtung" };
const PREIS_QUELLE = { angebot: "aus dem Angebot", angegeben: "von Hand angegeben", erfahrung: "aus früheren Einsätzen" };
const WOCHENTAG = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

/** « Di 13.10. » — un affichage, jamais l'ISO. */
const nachtKurz = (iso) => {
  const [, m, d] = String(iso).split("-");
  const t = new Date(Number(String(iso).slice(0, 4)), Number(m) - 1, Number(d));
  return `${tt(WOCHENTAG[(t.getDay() + 6) % 7])} ${d}.${m}.`;
};
const zahl = (v) => (v === "" || v == null || !Number.isFinite(Number(v)) ? null : Number(v));
const betrag = (p) => (p && p.zustand === "real" ? euro(p.wert) : "—");

/** Le formulaire de l'Anfrage, prérempli depuis le projet. Les champs vides
 *  restent vides : aucun coût n'est deviné. */
function anfrageAus(projekt) {
  const z = projekt && projekt.zeitraum ? projekt.zeitraum : null;
  const bst = projekt && Array.isArray(projekt.baustellen) && projekt.baustellen.length ? projekt.baustellen[0] : "";
  return {
    baustelle: bst, von: z && z.von ? z.von : "", bis: z && z.bis ? z.bis : "", uhrzeit: "",
    funktionen: [{ code: "", anzahl: "1" }],
    material: (projekt && Array.isArray(projekt.sollMaterial) ? projekt.sollMaterial : [])
      .filter((m) => m && m.name).map((m) => ({ name: String(m.name), menge: m.menge == null ? "" : String(m.menge) })),
    fremdPreise: {}, entfernungKm: "", kostenOhneMobilitaetEuro: "", preisProNachtEuro: "",
  };
}

/** Le formulaire devient l'Auftrag de la simulation (codes du catalogue). */
function auftragAus(projekt, f) {
  return {
    projektId: projekt.id, titel: projekt.titel || projekt.pnr || "", baustelle: f.baustelle,
    kunde: projekt.kunde || "", von: f.von, bis: f.bis, uhrzeit: f.uhrzeit,
    funktionen: f.funktionen.filter((x) => x.code).map((x) => ({ code: x.code, anzahl: zahl(x.anzahl) })),
    material: f.material.filter((m) => m.name).map((m) => ({ name: m.name, menge: zahl(m.menge) })),
    fremdPreise: Object.fromEntries(Object.entries(f.fremdPreise).filter(([, v]) => zahl(v) != null).map(([k, v]) => [k, zahl(v)])),
    wirtschaft: { entfernungKm: zahl(f.entfernungKm), kostenOhneMobilitaetEuro: zahl(f.kostenOhneMobilitaetEuro),
      preisProNachtEuro: zahl(f.preisProNachtEuro) },
  };
}

export default function MachbarkeitPanel({
  projekt, weeks = null, sd = null, verf = null, antraege = null, qualis = null,
  katalogKunde = null, drole = null, akteur = null, toast,
}) {
  const [form, setForm] = useState(() => anfrageAus(projekt));
  const [lauf, setLauf] = useState(null); // { auftrag, jetzt } — l'Anfrage figée au clic
  const darfSpeichern = rolleDarf("projekte", drole, schreibRechteAktuell());
  const darfAnnehmen = rolleDarf("nachtrag_entscheiden", drole, schreibRechteAktuell());
  // 01.10.2026 · audit de rendu : sans fiche de projet lue, le panneau tombait
  // (« reading 'varianten' »). Il DIT qu'il n'a pas de projet au lieu de
  // simuler sur un objet vide : aucune Anfrage, aucune variante devinée.
  if (!projekt || typeof projekt !== "object" || Array.isArray(projekt)) {
    return (
      <section className="sec" data-anker="machbarkeit.panel">
        <div className="sec-h"><span className="sec-n">{secIkone("🧭")}</span>
          <span className="sec-t">{tt("MACHBARKEIT PRÜFEN")}</span></div>
        <div className="sec-b">
          <div className="hint" data-anker="machbarkeit.projekt-ungelesen">{tt(PROJEKT_UNGELESEN_TEXT)}</div>
        </div>
      </section>
    );
  }
  const varianten = Array.isArray(projekt.varianten) ? projekt.varianten : [];
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const codes = form.funktionen.map((x) => x.code).filter(Boolean);

  const pruefen = () => setLauf({ auftrag: auftragAus(projekt, form), jetzt: new Date().toISOString() });

  // Clause 311 : l'explication du panneau quitte la vue (une ⓘ à côté du
  // titre) ; les étiquettes longues gardent leur phrase entière en infobulle
  // et se réduisent à leur nom ; un seul geste plein à la fois — « prüfen »
  // avant la simulation, « Variante speichern » après.
  const intro = tt("Simulation vor der Annahme eines Auftrags: Wochenplan, Funktionen und Nachweise, Abwesenheiten, Material, Unterkünfte und die erfassten Kosten. Josan schlägt Optionen vor — entscheiden und annehmen tut ein Mensch.");
  return (
    <section className="sec mbk" data-anker="machbarkeit.panel">
      <div className="sec-h"><span className="sec-n">{secIkone("🧭")}</span>
        <span className="sec-t">{tt("MACHBARKEIT PRÜFEN")}</span>
        <span className="kauf-info mbk-info" tabIndex={0} title={intro} aria-label={intro}>ⓘ</span></div>
      <div className="sec-b">
        <div className="fgrid mbk-anfrage no-print" data-anker="machbarkeit.anfrage">
          <label>{tt("Baustelle")}
            <input className="inp" value={form.baustelle} onChange={(e) => set({ baustelle: e.target.value })} /></label>
          <label title={tt("Uhrzeit (z. B. 22:00-06:00)")}>{tt("Uhrzeit")}
            <input className="inp" value={form.uhrzeit} placeholder="22:00-06:00"
              onChange={(e) => set({ uhrzeit: e.target.value })} /></label>
          <label>{tt("von")}
            <DatumFeld className="inp" value={form.von} onChange={(e) => set({ von: e.target.value })} /></label>
          <label>{tt("bis")}
            <DatumFeld className="inp" value={form.bis} onChange={(e) => set({ bis: e.target.value })} /></label>
          <div className="mbk-funktionen">{/* M12 hotfix 04.12 : une grille ; « + Funktion » sur la ligne des champs */}{form.funktionen.map((x, i) => (
            <label key={"f" + i} className="mbk-funktion">{tt("Funktion je Schicht")}
              <span className="kf-lt-akt">
                <JosanWahl className="inp" data-anker={`machbarkeit.funktion-${i}`} value={x.code} onChange={(e) => set({ funktionen: form.funktionen.map((y, j) => j === i ? { ...y, code: e.target.value } : y) })}>
                  <option value="">{tt("— wählen —")}</option>
                  {FUNKTIONS_KATALOG.map((f) => <option key={f.code} value={f.code}>{f.code} {f.kuerzel}</option>)}
                </JosanWahl>
                <input className="inp w-kurz" type="number" min="1" value={x.anzahl} title={tt("Anzahl")}
                  onChange={(e) => set({ funktionen: form.funktionen.map((y, j) => j === i ? { ...y, anzahl: e.target.value } : y) })} />
              </span></label>))}
          <div className="fakt mbk-plus" style={{ "--mbk-zeile": form.funktionen.length || 1 }}>
            <button className="btn-ghost sm" onClick={() => set({ funktionen: [...form.funktionen, { code: "", anzahl: "1" }] })}><PjPlus />{tt("Funktion")}</button>
          </div></div>
          <label title={tt("Material (Name: Menge, Komma)")}>{tt("Material")}
            <input className="inp" placeholder="ATWS: 1" defaultValue={sollMaterialText(form.material)} key={paarAn() ? sollMaterialText(form.material) : undefined}
              /* audit 11.11 : « Kabel: 1,5 » — la virgule décimale n'est pas un séparateur (eingabe.js) ; la Menge reste un texte, vide = non dite */
              onBlur={(e) => set({ material: sollMaterialAusText(e.target.value)
                .map((m) => ({ name: m.name, menge: m.menge == null ? "" : String(m.menge) })) })} /></label>{paarAn() ? <MaterialDoppelt1215 material={form.material} onZusammen={(material) => set({ material })} /> : null}
          {codes.map((c) => (
            <label key={"fp" + c}>{tt("Fremdleistung €/Schicht")} · {c}
              <ZahlFeld className="inp" geld value={form.fremdPreise[c] ?? ""} placeholder={tt("Preis fehlt")}
                onChange={(e) => set({ fremdPreise: { ...form.fremdPreise, [c]: e.target.value } })} /></label>))}
          <label>{tt("Entfernung (km, einfach)")}
            <ZahlFeld className="inp" value={form.entfernungKm} onChange={(e) => set({ entfernungKm: e.target.value })} /></label>
          <label>{tt("Kosten ohne Mobilität (€)")}
            <ZahlFeld className="inp" geld value={form.kostenOhneMobilitaetEuro} onChange={(e) => set({ kostenOhneMobilitaetEuro: e.target.value })} /></label>
          <label title={tt("Unterkunft €/Nacht (leer = aus dem Angebot)")}>{tt("Unterkunft €/Nacht")}
            <ZahlFeld className="inp" geld value={form.preisProNachtEuro} placeholder={tt("aus dem Angebot")}
              onChange={(e) => set({ preisProNachtEuro: e.target.value })} /></label>
          <div className="fakt mbk-tat">
            <button className={lauf ? "btn-ghost mbk-pruefen" : "btn-prim mbk-pruefen"} data-anker="machbarkeit.pruefen" onClick={pruefen}>
              {secIkone("🧭")}{lauf ? tt("Erneut prüfen") : tt("Machbarkeit prüfen")}</button>
          </div>
        </div>

        {lauf && <MachbarkeitSimulation key={lauf.jetzt} lauf={lauf} projekt={projekt} weeks={weeks} sd={sd}
          verf={verf} antraege={antraege} qualis={qualis} katalogKunde={katalogKunde}
          darfSpeichern={darfSpeichern} akteur={akteur} toast={toast} />}

        <VariantenListe projekt={projekt} varianten={varianten} darfSpeichern={darfSpeichern}
          darfAnnehmen={darfAnnehmen} drole={drole} akteur={akteur} toast={toast} />
      </div>
    </section>
  );
}

/** La simulation : montée au clic seulement, elle lit alors ses sources. */
export function MachbarkeitSimulation({ lauf, projekt, weeks, sd, verf, antraege, qualis, katalogKunde,
  darfSpeichern, akteur, toast }) {
  const vw = useVerwaltung();
  const mat = useMaterial();
  const qE = useQuery({ queryKey: ["unterkunft", "entscheidungen"], queryFn: () => unterkunftEntscheidungRepository.liste() });
  const qP = useQuery({ queryKey: ["unterkunft", "entscheidung-regeln"], queryFn: () => unterkunftEntscheidungRegelnRepository.lesen() });
  const ergebnis = useMemo(() => (q6An() ? (q) => simulierenQ6("machbarkeit", { auftrag: q.auftrag }, simKopie(q)).roh : machbarkeit)({   // Z1 Q6 l.136 : le simulateur commun
    auftrag: lauf.auftrag,
    weeks: Array.isArray(weeks) ? weeks : null,
    sd: sd && Array.isArray(sd.mitarbeiter) ? sd : null,
    verf: verf && typeof verf === "object" ? verf : null,
    antraege: Array.isArray(antraege) ? antraege : null,
    dokumente: {
      maDokumente: vw.laedt ? null : vw.maDokumente, dokumentTypen: vw.laedt ? null : vw.dokumentTypen,
      schulungen: vw.laedt ? null : vw.schulungen, qualis: Array.isArray(qualis) ? qualis : null, maFunktionen: vw.laedt ? null : vw.maFunktionen,
    },
    material: mat.laedt ? null : { inventar: mat.inventar, bewegungen: mat.bewegungen },
    unterkuenfte: {
      entscheidungen: qE.isSuccess && Array.isArray(qE.data) ? qE.data : null,
      regeln: qP.isSuccess ? qP.data : null,
      kraftstoff: sd ? { verbrauchL100: zahl(sd.verbrauch), preisEurL: zahl(sd.preis) } : null,
      baustellenAdr: sd && sd.baustellenAdr && typeof sd.baustellenAdr === "object" ? sd.baustellenAdr : null,
    },
    preise: { projekt, katalogKunde: katalogKunde && typeof katalogKunde === "object" ? katalogKunde : null },
    jetzt: lauf.jetzt,
  }), [lauf, projekt, weeks, sd, verf, antraege, qualis, katalogKunde, vw, mat, qE.isSuccess, qE.data, qP.isSuccess, qP.data]);

  const [option, setOption] = useState("");
  const [grund, setGrund] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const verfuegbar = ["plan", ...(ergebnis.optionen && ergebnis.optionen.luecken.length ? ["A", "B", "C"] : [])];
  const speichern = async () => {
    const f = varianteFehler({ option, grund });
    if (f) { toast && toast(tt(f), "err"); return; }
    setLaeuft(true);
    try {
      await projekteRepository.varianteSpeichern(projekt.id,
        { option, grund, ergebnis, anfrage: anfrageSchnappschuss(lauf.auftrag) }, akteur);
      setGrund(""); setOption("");
      toast && toast(tt("Variante gespeichert ✓") + " · " + tt(MACHBARKEIT_TEXT.PLAN_UNVERAENDERT));
    } catch (e) { toast && toast(e.message, "err"); }
    setLaeuft(false);
  };

  const st = ergebnis.stand;
  return (
    <div className="pj-abstand" data-anker="machbarkeit.simulation">
      <div className="kf-item-z" data-anker="machbarkeit.stand">
        <span className="kf-chip grau">{tt(ergebnis.hinweis)}</span>
        {st.gelesenAm && <span className="fns">{tt("Gelesen am")}: {tsLabel(st.gelesenAm)}</span>}
        {st.zeitraum && <span className="fns">{nachtKurz(st.zeitraum.von)} → {nachtKurz(st.zeitraum.bis)}</span>}
        {st.fehlendeQuellen.map((q) => <span key={q} className="kf-chip orange">{tt("Nicht gelesen")}: {tt(QUELLEN[q] || q)}</span>)}
        {st.unlesbareNaechte.length > 0 && <span className="kf-chip rot">{tt("Unlesbare Daten")}: {st.unlesbareNaechte.join(", ")}</span>}
      </div>
      {st.grenzen.length > 0 && <ul className="mbk-grenzen">{st.grenzen.map((g) => <li key={g} className="fns">{tt(g)}</li>)}</ul>}<LehrenNebenan ort="machbarkeit" baustelle={lauf.auftrag.baustelle} kunde={lauf.auftrag.kunde} funktion={(lauf.auftrag.funktionen || []).map((f) => f.code)} wochen={weeks} />

      {ergebnis.zeilen === null
        ? <div className="hint">{tt("Kein Ergebnis: Zeitraum, Funktionen, Wochenplan oder Stammdaten fehlen — ohne sie lässt sich nichts gegenüberstellen.")}</div>
        : <>
          <div className="table-scroll pj-abstand" data-anker="machbarkeit.tabelle">
            <table className="tbl mbk-tabelle"><thead><tr>
              <th>{tt("Geprüfter Punkt")}</th><th>{tt("Ergebnis")}</th><th>{tt("Je Nacht")}</th>
            </tr></thead><tbody>
              {ergebnis.zeilen.map((z, i) => (
                <tr key={i} data-anker={`machbarkeit.zeile-${i}`}>
                  <td data-label={tt("Geprüfter Punkt")}><b>{z.art === "funktion" ? z.label : tt(ZEILEN_TITEL[z.art])}</b>
                    {z.art === "funktion" && <span className="fns">{" " + tt("×") + " " + z.anzahl}</span>}</td>
                  <td data-label={tt("Ergebnis")}><span className={"kf-chip " + CHIP[z.status]}>{tt(STAND_WORT[z.status])}</span>{" "}{tt(z.text)}
                    {Array.isArray(z.vorbehalt) && z.vorbehalt.length > 0 &&
                      <div className="fns">{tt("Nicht gelesen")}: {z.vorbehalt.map((q) => tt(QUELLEN[q] || q)).join(", ")}</div>}</td>
                  <td data-label={tt("Je Nacht")}><ZeileDetail z={z} /></td>
                </tr>))}
            </tbody></table>
          </div>
          <Optionen ergebnis={ergebnis} />
          <Wirtschaft w={ergebnis.wirtschaft} />
          {darfSpeichern && <div className="fgrid no-print pj-abstand mbk-karte mbk-variante" data-anker="machbarkeit.variante">
            <label>{tt("Variante")}
              <JosanWahl className="inp" value={option} onChange={(e) => setOption(e.target.value)}>
                <option value="">{tt("— wählen —")}</option>
                {verfuegbar.map((o) => <option key={o} value={o}>{tt(varianteText({ option: o }))}</option>)}
              </JosanWahl></label>
            <label>{tt("Grund (Pflicht)")}
              <input className="inp" value={grund} onChange={(e) => setGrund(e.target.value)} /></label>
            <div className="fakt">
              {/* 01.10.2026 · audit S38 : le bouton refuse pour trois raisons ;
                  l'infobulle nomme celle qui le retient, dans l'ordre où elles jouent. */}
              <button className="btn-prim mbk-speichern" data-anker="machbarkeit.variante.speichern" disabled={laeuft || !option || !grund.trim()}
                title={laeuft ? tt("Wird gespeichert …") : !option ? tt("Erst eine Variante wählen") : !grund.trim() ? tt("Grund ist Pflicht") : ""}
                onClick={speichern}>{tt("Variante speichern")}</button>
            </div>
            <div className="fns">{tt(MACHBARKEIT_TEXT.PLAN_UNVERAENDERT)}</div>
          </div>}
        </>}
    </div>
  );
}

function ZeileDetail({ z }) {
  if (z.art === "funktion") return (
    <div className="kf-liste">
      {z.naechte.map((n) => (
        <div key={n.iso} className="fns">
          <b>{nachtKurz(n.iso)}</b>{" "}
          {n.fehlt > 0 ? <span className="kf-chip rot">{tt("fehlt")} {n.fehlt}</span> : "✓"}{" "}
          {n.sicher.join(", ")}
          {n.zuBestaetigen.map((x) => <span key={x.name}> · {x.name} ({tt(AUSNAHME_TEXT[x.grund] || x.grund)})</span>)}
          {n.mobilisierbar.filter((x) => !n.sicher.includes(x)).length > 0 &&
            <div>{tt("Auch mobilisierbar")}: {n.mobilisierbar.filter((x) => !n.sicher.includes(x)).join(", ")}</div>}
          {n.unsicher.filter((x) => !n.zuBestaetigen.some((y) => y.name === x.name)).length > 0 &&
            <div>{tt("Verfügbarkeit offen")}: {n.unsicher.filter((x) => !n.zuBestaetigen.some((y) => y.name === x.name))
              .map((x) => `${x.name} (${tt(AUSNAHME_TEXT[x.grund] || x.grund)})`).join(", ")}</div>}
          {n.ausgeschlossen.length > 0 && <details><summary>{tt("Ausgeschlossen")} ({n.ausgeschlossen.length})</summary>
            {n.ausgeschlossen.map((x) => <div key={x.name}>{x.name}: {tt(AUSNAHME_TEXT[x.grund] || x.grund)}
              {x.einsaetze ? " · " + x.einsaetze.map((e) => e.baustelle).join(", ") : ""}</div>)}
          </details>}
        </div>))}
    </div>);
  if (z.art === "material") return (
    <div className="kf-liste">
      {z.positionen.map((p) => (
        <div key={p.name} className="fns"><b>{p.name}</b>{p.menge != null ? ` × ${p.menge}` : ""}{p.zusammengefasst ? <> · {tt("aus")} {p.zusammengefasst} {tt("Zeilen zusammengefasst")}</> : null}
          {p.text ? <> · {tt(p.text)}</> : null}
          {p.naechte.filter((n) => !n.reicht).map((n) => <div key={n.iso}>{nachtKurz(n.iso)}: {tt("frei")} {n.frei}{n.fehlt != null ? <> · {tt("fehlen")} {n.fehlt}</> : null}
            {n.anderswo.length ? " · " + n.anderswo.map((a) => a.baustelle).join(", ") : ""}</div>)}
        </div>))}
    </div>);
  if (z.art === "unterkunft") return z.angebot
    ? <div className="fns"><b>{z.angebot.name}</b>{z.angebot.preisProNacht != null ? ` · ${euro(z.angebot.preisProNacht)} / ${tt("Nacht")}` : ""}
      {" · "}{z.angebot.gebucht ? tt("gebucht") : tt("nicht gebucht")}{z.naechte1215 ? <UkNaechte1215 z={z} /> : null}</div>
    : null;
  if (z.art === "wirtschaft" && z.fehlt.length) return <div className="fns">{tt("Es fehlt")}: {z.fehlt.map((f) => tt(FELD_WORT[f] || f)).join(", ")}</div>;
  return null;
}

function Optionen({ ergebnis }) {
  const o = ergebnis.optionen;
  if (!o || !o.luecken.length) return null;
  return (
    <div className="kf-liste pj-abstand mbk-karte" data-anker="machbarkeit.optionen">
      <b className="kf-item-t">{tt("Optionen für die offenen Nächte")}</b>
      <div data-anker="machbarkeit.option-A">
        <b>{tt("Option A")}</b> — {tt(MACHBARKEIT_TEXT.OPTION_A)}
        {o.A.map((l) => (
          <div key={l.iso + l.code} className="fns">{nachtKurz(l.iso)} · {l.label}: {l.kandidaten.length === 0 ? tt(l.text) : null}
            {l.kandidaten.map((k) => (
              <div key={k.name}>{k.name}
                {k.ursprung.map((u) => <span key={u.einsatzId}> — {tt("dort aufgedeckt")}: {u.baustelle} · {u.funktion}
                  {" · "}<span className={"kf-chip " + (u.ersatzAmUrsprung.sicher + u.ersatzAmUrsprung.zuBestaetigen ? "orange" : "rot")}>{tt(u.text)}</span></span>)}
                {" · "}{tt(k.arbzgText)}
              </div>))}
          </div>))}
      </div>
      <div data-anker="machbarkeit.option-B">
        <b>{tt("Option B")}</b> — {tt(MACHBARKEIT_TEXT.OPTION_B)}
        {o.B.map((b) => <div key={b.code} className="fns">{b.label} · {b.schichten} {tt("Schichten")}:{" "}
          {b.kosten == null ? <span className="kf-chip orange">{tt(b.preisText)}</span> : <>{euro(b.kosten)} ({b.formel})</>}</div>)}
      </div>
      <div data-anker="machbarkeit.option-C">
        <b>{tt("Option C")}</b> — {tt(o.C.text)}
        {o.C.naechte.length > 0 && <div className="fns">{o.C.naechte.map(nachtKurz).join(", ")}
          {" · "}{tt("Erlös")}: {betrag(o.C.erloes)}{o.C.erloes.zustand !== "real" && o.C.erloes.grund ? ` (${tt(o.C.erloes.grund)})` : ""}
          {o.C.zuBestaetigen.length > 0 && <> · {tt("zu bestätigen")}: {o.C.zuBestaetigen.map(nachtKurz).join(", ")}</>}</div>}
      </div>
    </div>
  );
}

function Wirtschaft({ w }) {
  if (!w) return null;
  const felder = ["erloes", "kosten", "fahrten", "uebernachtung"];
  const zeile = (spalte, feld) => w.spalten[spalte].zeilen.find((z) => z.feld === feld);
  return (
    <div className="pj-abstand mbk-karte" data-anker="machbarkeit.wirtschaft">
      <b className="kf-item-t">{tt("Wirtschaft: Pendeln oder Unterkunft")}</b>
      <div className="table-scroll">
        <table className="tbl"><thead><tr>
          <th>{tt("Erfasste Annahmen")}</th><th className="r">{tt("Tägliche Fahrten")}</th><th className="r">{tt("Unterkunft")}</th>
        </tr></thead><tbody>
          {felder.map((f) => (
            <tr key={f}><td>{tt(zeile("pendeln", f).posten.label)}</td>
              {["pendeln", "unterkunft"].map((s) => {
                const z = zeile(s, f);
                return <td key={s} className="r" title={z.formel || (z.posten.grund ? tt(z.posten.grund) : "")}>{betrag(z.posten)}</td>;
              })}</tr>))}
          <tr><td><b>{tt("Ergebnis")}</b></td>
            {["pendeln", "unterkunft"].map((s) => <td key={s} className="r"><b>{w.spalten[s].ergebnis == null ? "—" : euro(w.spalten[s].ergebnis)}</b></td>)}</tr>
        </tbody></table>
      </div>
      <div className="fns">{tt("Nächte je Person")}: {w.naechteJeKopf == null ? "—" : w.naechteJeKopf} ({w.naechteFormel})
        {" · "}{tt("Unterkunft €/Nacht")}: {w.preisProNacht == null ? "—" : euro(w.preisProNacht)}{w.preisQuelle ? ` (${tt(PREIS_QUELLE[w.preisQuelle] || w.preisQuelle)})` : ""}
        {w.vergleich && w.vergleich.formel ? <> · {w.vergleich.formel}</> : null}</div>
      {w.vorbehalte.map((v) => <div key={v} className="fns">⚠ {tt(v)}</div>)}
    </div>
  );
}

/** Les variantes enregistrées au projet, avec QUI, QUAND et POURQUOI. */
function VariantenListe({ projekt, varianten, darfSpeichern, darfAnnehmen, drole, akteur, toast }) {
  const [bed, setBed] = useState({});
  const [grund, setGrund] = useState({});
  if (!varianten.length) return null;
  const annehmen = async (v) => {
    const bedingungen = String(bed[v.id] || "").split("\n").map((s) => s.trim()).filter(Boolean);
    const f = annahmeFehler({ bedingungen, grund: grund[v.id] });
    if (f) { toast && toast(tt(f), "err"); return; }
    try {
      await projekteRepository.varianteAnnehmen(projekt.id, v.id, { bedingungen, grund: grund[v.id] }, akteur, { drole });
      toast && toast(tt("Auftrag unter Bedingungen angenommen ✓") + " · " + tt(MACHBARKEIT_TEXT.PLAN_UNVERAENDERT));
    } catch (e) { toast && toast(e.message, "err"); }
  };
  const verwerfen = async (v) => {
    const a = await frage({ titel: tt("Variante verwerfen?"), text: tt(varianteText(v)),
      details: tt("Die Variante bleibt lesbar und wird als verworfen markiert. Der Schritt wird im Verlauf protokolliert."),
      okLabel: tt("Verwerfen"), eingabe: { label: tt("Grund (Pflicht)"), pflicht: true } });
    if (!a || !a.ok) return;
    try { await projekteRepository.varianteVerwerfen(projekt.id, v.id, a.text, akteur, { drole }); toast && toast(tt("Variante verworfen ✓")); }
    catch (e) { toast && toast(e.message, "err"); }
  };
  return (
    <div className="kf-liste pj-abstand" data-anker="machbarkeit.varianten">
      <b className="kf-item-t">{tt("Gespeicherte Varianten")}</b>
      {varianten.map((v, i) => (
        <div key={v.id} className="kf-item">
          <div className="kf-item-z">
            <b>{tt(varianteText(v))}</b>
            <span className={"kf-chip " + (v.status === "angenommen" ? "gruen" : v.status === "verworfen" ? "grau" : "orange")}>{tt(VARIANTE_WORT[v.status] || v.status)}</span>
            <span className="fns">{v.erfasstVon || tt("ohne Namen")} · {tsLabel(v.erfasstAm)}</span>
          </div>
          <div className="fns">{tt("Grund")}: {v.grund}</div>
          {v.status === "angenommen" && <div className="fns">{tt("Angenommen von")} {v.angenommenVon || tt("ohne Namen")} · {tsLabel(v.angenommenAm)}
            {" · "}{tt("Bedingungen")}: {v.bedingungen.join(" · ")} · {tt("Grund")}: {v.annahmeGrund}</div>}
          {v.status === "verworfen" && <div className="fns">{tt("Verworfen von")} {v.verworfenVon || tt("ohne Namen")} · {tsLabel(v.verworfenAm)} · {tt("Grund")}: {v.verwerfGrund}</div>}
          {v.status === "erfasst" && darfAnnehmen && <div className="fgrid no-print">
            <label>{tt("Bedingungen (eine je Zeile)")}
              <textarea className="inp" rows={2} value={bed[v.id] || ""} onChange={(e) => setBed({ ...bed, [v.id]: e.target.value })} /></label>
            <label>{tt("Grund (Pflicht)")}
              <input className="inp" value={grund[v.id] || ""} onChange={(e) => setGrund({ ...grund, [v.id]: e.target.value })} /></label>
            <div className="fakt">
              <button className="btn-dark" data-anker={`machbarkeit.annehmen-${i}`} onClick={() => annehmen(v)}>{tt("Unter Bedingungen annehmen")}</button>
            </div>
          </div>}
          {v.status !== "verworfen" && (v.status === "angenommen" ? darfAnnehmen : darfSpeichern) &&
            <button className="btn-ghost sm no-print" data-anker={`machbarkeit.verwerfen-${i}`} onClick={() => verwerfen(v)}>{tt("Verwerfen")}</button>}
        </div>))}
    </div>
  );
}
