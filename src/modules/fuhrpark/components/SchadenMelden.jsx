// ============================================================
//  SchadenMelden — T02 (12.11.2026). « Schaden / Unfall melden » sur tout
//  véhicule que le MA a utilisé (pool, Fahrgemeinschaft), dans la carte
//  MEIN FAHRZEUG du profil. Rien sans l'interrupteur fuhrpark:schaden_jedes_fahrzeug.
//  La règle vit dans schadenMelden.js ; la porte la rejuge.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useRef, useState } from "react"; import { fz4Toast, fzI } from "../fzIkon.jsx";   // M12 lot 3 · F4 (clé fuhrpark:glocke_lot3_1205 ; AUS : les emoji d'hier) ; lot 4 (clé fuhrpark:emoji_lot4_1205 ; AUS : hier)
import { tt } from "../../../i18n.js"; import DatumZeitFeld from "../../../components/DatumZeitFeld.jsx";   // N4 (13.12, app-B BAS) : plus de datetime-local natif
import { clean } from "../../../lib/format.js";
import { queryClient } from "../../../data/queryClient.js";
import { schadenMeldenOderWarten, schadenWartende, schadenVerwerfen, aufSchadenWarten, SCHADEN_WARTET_TEXT } from "../schadenWarten.js";
import { fotosVorbereiten, fotosAblegen, FZ_FOTO_OHNE_NETZ_TEXT, fotoWartetZusatz } from "../fotoAnhang.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { auditFix1208An } from "../auditFix1208.js";
import { useNotifications } from "../../notifications/hooks.js"; import { berlinDatum } from "../../../lib/dates.js"; import { meineAbzugMeldungen } from "../meineAbzuege.js";   // AUDIT 08.12 (G15)   // AUDIT 08.12 (C3, clé fuhrpark:audit_fix_1208)
import { schadenJedesFahrzeugAn, schadenHandfahrtAn, genutzteFahrzeuge, schadenFehler, SCHADEN_ARTEN, SCHADEN_ART_WORT, SCHADEN_TEXTE, SCHADEN_MAX_TAGE, unfallVerletztHinweis } from "../schadenMelden.js"; import { ARBEITSUNFALL_SCHALTER } from "../../arbeitsunfall/logic.js"; import { schalterAn } from "../../../data/backendFlag.js";   // audit L6 (30.11) · C35 : le blessé est renvoyé au Verbandbuch (AUS fuhrpark:unfall_verletzt_hinweis_1130 : rien)

/** AUDIT 08.12 (G5) : la clef d'UNE déclaration, gardée d'un essai à l'autre. */
function neuerSchadenRuf() { return "fz-schaden-" + ((typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10)); }
const lokal = (d) => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 16); };

export default function SchadenMelden({ fp = {}, fahrgemeinschaften = [], fahrten = [], me = {}, toast, an, nurLesen = false }) {
  const [offen, setOffen] = useState(false);
  const [fz, setFz] = useState(""), [art, setArt] = useState("schaden"), [zeit, setZeit] = useState(() => lokal(new Date()));
  const [ort, setOrt] = useState(""), [text, setText] = useState(""), [spaet, setSpaet] = useState(""), [foto, setFoto] = useState(null);
  const [fehler, setFehler] = useState(""), [busy, setBusy] = useState(false), [jetzt, setJetzt] = useState(() => Date.now());   // l'horloge lue à l'ouverture, pas au rendu
  // AUDIT 08.12 (G5) : la photo en préparation retient l'envoi ; un envoi à la fois (serrure synchrone) ;
  // un `clientRequestId` gardé d'un essai à l'autre (la porte le connaît : un essai rejoué rend la même Meldung).
  const [fotoPrep, setFotoPrep] = useState(false); const lauf = useRef(false); const rufRef = useRef(null);
  const [quittung, setQuittung] = useState("");   // C3 (clé) : ce qui est parti reste lisible après la fermeture
  // MA-TELEFON 23.12 : ce qui attend le réseau reste écrit ici jusqu'à son arrivée.
  const [wartend, setWartend] = useState([]);
  useEffect(() => { let da = true; const holen = () => { schadenWartende().then((l) => da && setWartend(l)).catch(() => {}); }; holen(); const ab = aufSchadenWarten(holen); return () => { da = false; ab(); }; }, []);
  if (!schadenJedesFahrzeugAn({ an }) || nurLesen) return null;
  const genutzt = genutzteFahrzeuge({ fp, fahrgemeinschaften, fahrten: schadenHandfahrtAn() ? fahrten : [], ma: me });   // NUIT 21.11 (n°178) : sous clé, les Fahrten saisies à la main comptent
  const liste = (fp.fahrzeuge || []).filter((f) => genutzt.includes(f.id));
  const fzId = fz || (liste[0] && liste[0].id) || "";
  const zp = zeit ? new Date(zeit) : new Date(jetzt);
  const alt = jetzt - zp.getTime() > SCHADEN_MAX_TAGE * 86400000;
  const verletztHinweis = unfallVerletztHinweis(art, { arbeitsunfallAn: (() => { try { return schalterAn(ARBEITSUNFALL_SCHALTER) === true; } catch { return false; } })() });   // C35 : null hors Unfall ou AUS
  const warteListe = wartend.map((w) => <p key={w.clientRequestId} className="mx-hint2" role="status" data-anker="fuhrpark-schaden-wartet">⏳ {tt(SCHADEN_ART_WORT[w.art] || "Meldung")} · {[w.kennzeichen, w.zeitpunkt && new Date(w.zeitpunkt).toLocaleString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "short", timeStyle: "short" })].filter(Boolean).join(" · ")} — {w.fehler ? klartextBreit(tt(w.fehler)) : tt("wartet auf Netz")}{w.fehler && <> <button type="button" className="chip-pick" onClick={() => { schadenVerwerfen(w.clientRequestId); }}>{tt("Entfernen")}</button></>}</p>);
  if (!offen) return <>{warteListe}{auditFix1208An() && quittung && <p className="mx-hint2" role="status" data-anker="fuhrpark-schaden-quittung">{quittung}</p>}<button type="button" className="mx-btn line" data-anker="fuhrpark-schaden-melden-ma" onClick={() => { const t = Date.now(); setJetzt(t); setZeit(lokal(new Date(t))); setQuittung(""); setOffen(true); }}>{fzI("⚠")}{tt(SCHADEN_TEXTE.knopf)}</button></>;
  const senden = async () => {
    if (busy || lauf.current) return;
    if (fotoPrep) { setFehler(tt("Foto wird vorbereitet … bitte kurz warten")); return; }
    const f = schadenFehler({ art, beschreibung: text, zeitpunkt: zp.toISOString(), spaetGrund: spaet, fahrzeugId: fzId, genutzt });
    if (f) { setFehler(tt(f)); return; }
    lauf.current = true; if (!rufRef.current) rufRef.current = neuerSchadenRuf();
    setBusy(true); setFehler("");
    try {
      const fa = foto ? await fotosAblegen([foto], `Schaden-${fzId}`) : { ids: [], ohneNetz: false };
      const r = await schadenMeldenOderWarten({ kennzeichen: (liste.find((x) => x.id === fzId) || {}).kennzeichen || null, fahrzeugId: fzId, maId: me.id, maName: me.name, art, beschreibung: text,
        zeitpunkt: zp.toISOString(), ort, spaetGrund: alt ? spaet : null, ...(fa.ids[0] ? { fotoId: fa.ids[0] } : {}), clientRequestId: rufRef.current });
      rufRef.current = null;
      if (r && r.wartet) { toast && toast(tt(SCHADEN_WARTET_TEXT) + (fa.ohneNetz ? " · " + tt(FZ_FOTO_OHNE_NETZ_TEXT) : "") + (verletztHinweis ? " · " + tt(verletztHinweis) : ""), "warn"); setOffen(false); setText(""); setSpaet(""); setOrt(""); setFoto(null); return; }
      queryClient.invalidateQueries({ queryKey: ["fuhrpark"] });
      toast && toast(fz4Toast("✓", tt(`${SCHADEN_ART_WORT[art]} gemeldet — der Fuhrpark wurde benachrichtigt`) + (fa.ohneNetz ? " · " + tt(FZ_FOTO_OHNE_NETZ_TEXT) : "") + (r && r.monatGeschlossen ? " · " + tt(SCHADEN_TEXTE.monatZu) : "") + fotoWartetZusatz(fa, tt) + (verletztHinweis ? " · " + tt(verletztHinweis) : "")), fa.wartend ? "warn" : (fa.ohneNetz || (r && r.monatGeschlossen)) ? "warn" : undefined);   // audit L6 : la photo qui attend le réseau se dit, en warn   // NUIT 21.11 (n°179) : sous clé, le mois clos se dit
      setQuittung(`${tt(SCHADEN_ART_WORT[art])} ${tt("gemeldet")} · ${(liste.find((x) => x.id === fzId) || {}).kennzeichen || ""} · ${zp.toLocaleString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "short", timeStyle: "short" })}` + (r && r.monatGeschlossen ? " · " + tt(SCHADEN_TEXTE.monatZu) : ""));
      setOffen(false); setText(""); setSpaet(""); setOrt(""); setFoto(null);
    } catch (e) { setFehler(klartextBreit(tt(e.message))); }
    finally { lauf.current = false; setBusy(false); }
  };
  return (
    <div className="mx-prof-add" data-anker="fuhrpark-schaden-blatt">
      <b>{tt(SCHADEN_TEXTE.titel)}</b>
      {!liste.length ? <p className="mx-hint2">{tt("Kein Fahrzeug, das du genutzt hast — melde den Schaden beim Fuhrpark.")}</p> : <>
        <label className="mx-fld">{tt("Fahrzeug")}
          <JosanWahl className="mx-inp2" value={fzId} onChange={(e) => setFz(e.target.value)}>
            {liste.map((f) => <option key={f.id} value={f.id}>{[f.kennzeichen, f.name].filter(Boolean).join(" · ") || f.id}</option>)}
          </JosanWahl></label>
        <div className={"mx-fg-a" + (auditFix1208An() ? " fp1208-art" : "")} role="radiogroup" aria-label={tt("Art")}>
          {SCHADEN_ARTEN.map((a) => <button key={a} type="button" className={"mx-btn " + (a === art ? "pri" : "line")} aria-pressed={a === art} onClick={() => setArt(a)}>{tt(SCHADEN_ART_WORT[a])}</button>)}
        </div>
        {verletztHinweis && <p className="mx-hint2" role="note" data-anker="fuhrpark-unfall-verletzt">{tt(verletztHinweis)}</p>}
        <label className="mx-fld">{tt("Wann? (darf in der Vergangenheit liegen)")}
          <DatumZeitFeld feldKlasse="inp mx-q-datum mx-q-zeit" max={lokal(new Date(jetzt))} value={zeit} onChange={(e) => setZeit(e.target.value)} /></label>
        {alt && <label className="mx-fld">{tt("Warum erst jetzt? (Pflicht, älter als 7 Tage)")}<input className="mx-inp2" value={spaet} onChange={(e) => setSpaet(e.target.value)} /></label>}
        <label className="mx-fld">{tt("Wo? (optional)")}<input className="mx-inp2" value={ort} onChange={(e) => setOrt(e.target.value)} /></label>
        <label className="mx-fld">{tt(SCHADEN_TEXTE.beschreibungPflicht)}<textarea className="mx-inp2" rows={3} value={text} onChange={(e) => setText(e.target.value)} /></label>
        <label className="mx-btn line" data-anker="fuhrpark-schaden-foto-ma">{fzI("📷")}{fotoPrep ? tt("Foto wird vorbereitet …") : foto ? tt("Foto gewählt") : tt("Foto")}
          <input type="file" accept="image/*" hidden onChange={async (e) => { const f = (e.target.files || [])[0]; e.target.value = ""; if (!f) return;
            setFotoPrep(true); try { const [v] = await fotosVorbereiten([f]); setFoto(v); } catch (x) { setFehler(klartextBreit(tt(x.message))); } finally { setFotoPrep(false); } }} /></label>
        {fehler && <p className="mx-hint2" role="alert">{fehler}</p>}
      </>}
      <div className="mx-fg-a">
        <button type="button" className="mx-btn line" disabled={busy} onClick={() => setOffen(false)}>{tt("Abbrechen")}</button>
        {liste.length > 0 && <button type="button" className="mx-btn pri" disabled={busy || fotoPrep || !clean(text)} title={fotoPrep ? tt("Foto wird vorbereitet … bitte kurz warten") : undefined} data-anker="fuhrpark-schaden-senden" onClick={senden}>{tt("Melden")}</button>}
      </div>
    </div>);
}

// ============================================================
//  AUDIT 08.12.2026 (G15) — LA RETENUE FUHRPARK, LUE PAR LE MA LUI-MÊME.
//  Les cloches « Lohnabzug » (Bußgeld, Selbstbeteiligung) visaient l'onglet
//  Anträge, où rien ne les montre. Le MA ne lit ni l'Ereignis (il n'en est
//  pas le déclarant) ni la clé de paie (lohn.select seul) : ce qu'il lit, ce
//  sont SES avis — un par retenue (même id d'avis du « vorgeschlagen » à la
//  décision), qui portent le statut et le montant. On les montre ici, en
//  lecture seule, dans la carte « Mein Fahrzeug ». Sous la clé
//  fuhrpark:audit_fix_1208 (ProfilMaquette ne monte ce bloc qu'allumée).
// ============================================================
export function MeineAbzuege({ maId }) {
  const g = useNotifications({ art: "ma", id: maId || null });
  const liste = meineAbzugMeldungen(g.list);
  if (!maId || !liste.length) return null;
  return (
    <div className="mx-prof-meld" data-anker="fuhrpark-meine-abzuege-ma">
      <div className="lbl">{tt("Lohnabzüge aus dem Fuhrpark")}</div>
      {liste.map((x) => <div key={x.id} className="hint" data-id={x.id}><b>{tt(x.titel)}</b>{x.text ? " · " + x.text : ""}{x.zeit ? " · " + berlinDatum(x.zeit) : ""}</div>)}
    </div>
  );
}
