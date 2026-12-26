// BRANCHEMENTS (commit séparé) : tout ce qui suit la copie de MaterialBrut ne touche ni structure ni classes ;
// valeurs réelles (useMaterial, meinMaterial, meinVerlauf) et gestionnaires uniquement. Les dérivations
// reprennent MaterialMaBereich.jsx (mêmes fonctions de logic.js / rueckgabeTuer.js, mêmes gardes).
// Feuilles mtUeb / mtFoto / mtArt / mtScan : pas encore convertibles (option de l'outil commun en attente) —
// en attendant, elles ouvrent l'écran existant MaterialMaBereich (Übergabe, Foto, Rückgabe, QR-Scan).
import { maPlatzAn } from "../../lib/maPlatz1223.js"; import PlatzZu from "../ma-design/PlatzZu.jsx"; import { maWort } from "../../lib/maWorte1225.js";
import { heldSatz } from "../material/heldSatz.js"; import { useMemo, useState } from "react";
import { tt } from "../../i18n.js";
import { useBuero } from "./useBuero.js"; import { kopfDatum, kopfKuerzel, kopfGlocke } from "./kopfWerte.js";
import { useMaterial } from "../material/hooks.js"; import VerlustMaMelden from "../material/components/VerlustMaMelden.jsx"; import { STRICH } from "../ma-design/nichtGeladenStand.js"; import { uebergabeWarten } from "../material/uebergabeWarten.js"; import { useWartende } from "../../lib/wartelisteHook.js"; import UebergabeWartet from "../material/components/UebergabeWartet.jsx"; import UebergabeNichtGezaehlt from "../material/components/UebergabeNichtGezaehlt.jsx";   // MA-3 23.12 : nicht geladen ≠ 0 ; MA-TELEFON 23.12
import { artikelNameOder, mengeOder } from "../material/materialName.js"; import { kartenPuces } from "../material/maKartenPuces.js";
import { artOeffnenId } from "./materialZiel.js";
import { meinMaterialOhneUnterwegs, meinVerlauf, matArtikelCode, matEinheitCode, matKategorieLabel, matQrKennung, uebergabeNochUnterwegs, uebergabeUnterwegsMenge, transferQuelle } from "../material/logic.js";
import { nichtGesendetIds, ohneUngesendete, mitGeparkten, ausstehendeRueckgaben, NICHT_GESENDET_WORT } from "../material/rueckgabeTuer.js";
import { ausstandEintrag } from "../../lib/storage.js";
import { clean } from "../../lib/format.js";
import { berlinZeit } from "../../lib/dates.js";
import { qrSvg, matDeepLink } from "../../lib/qr.js";
import { verlaufImFenster, rueckgabeDoppelt, verlaufEtikett, gegenbuchungAblehnung } from "./verlaufFenster.js";
import Blatt from "./Blatt.jsx";
import MaterialBlattBs from "./MaterialBlattBs.jsx";
import MaterialBlattPr from "./MaterialBlattPr.jsx";
import MaterialBlattFoto from "./MaterialBlattFoto.jsx"; import MaterialBlattUebergabe from "./MaterialBlattUebergabe.jsx"; import { teilMax, stueckEinheit } from "./materialUebergabe.js"; import { useRueckTaste } from "./rueckTaste.js";
import MaterialMaBereich from "../material/components/MaterialMaBereich.jsx"; import MaterialScan from "../material/components/MaterialScan.jsx";
import { quelleNeuLaden } from "../../lib/leseFehlerHook.js"; import { MATERIAL_KEY } from "../material/repository.js";
import "./ma-b3.css";

// « Do., 05.11. 09:10 » (maquette) : jour abrégé + date + heure de Berlin.
const wochenZeit = (iso) => { const d = iso ? new Date(iso) : null; if (!d || isNaN(d.getTime())) return "";
  const o = { timeZone: "Europe/Berlin" }; return d.toLocaleDateString("de-DE", { ...o, weekday: "short" }).replace(/\.?$/, ".") + ", " + d.toLocaleDateString("de-DE", { ...o, day: "2-digit", month: "2-digit" }) + " " + d.toLocaleTimeString("de-DE", { ...o, hour: "2-digit", minute: "2-digit" }); };
const kurz = (iso) => { const d = iso ? new Date(iso) : null; return d && !isNaN(d.getTime()) ? d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit" }) : ""; };
// « M-2R8T5Z-007 » : Einheitsnummer in eigener Zeile (Kachel 76 px) ; ohne Nummer bleibt der Code ganz.
const codeMitBruch = (c) => { const m = /^(.*)(-\d{3})$/.exec(c); return m ? <>{m[1]}<span>{m[2]}</span></> : c; };
const grossAnfang = (t) => (t ? String(t).charAt(0).toUpperCase() + String(t).slice(1) : "");
const springe = (id) => { const el = typeof document !== "undefined" ? document.getElementById(id) : null; if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" }); };

export default function MaterialMa({ maName, maId, weeks = [], toast, nurLesen = false, updateWeek, onTeam, mitKopf = false, onGlocke, onProfil, glockeZahl = 0 }) {
  const mat = useMaterial(); const zahl = (n) => ((mat.gelesen === false || fehlt) && !n ? STRICH : n);
  const buero = useBuero(), platz = !buero && maPlatzAn();   // ma:platz_1223
  const [blatt, setBlatt] = useState(null);   // "bs" | "pr" | { art: "voll" | "teil" | "ab", id } (FIX-TANK : les trois issues d'une Übergabe en un clic)
  const [fotoGesehen, setFotoGesehen] = useState({});   // Übergabe-Id → true : n°310 ⑨ — « Foto zuerst öffnen », bevor die drei Issues freigegeben sind
  const [alt, setAlt] = useState(null); const [scan, setScan] = useState(false); const altZu = useRueckTaste(!!alt, () => setAlt(null)); const scanZu = useRueckTaste(scan && !nurLesen, () => setScan(false));   // PR-ma-f-03 : le Retour ferme aussi le scanner   // { id } : l'écran existant ; scan : le scanner au premier tap (P004-06) ; retour du navigateur = « ‹ Material » (P004-08)
  const antwortWartet = useWartende(uebergabeWarten, mat.refresh); const inventar = useMemo(() => mat.inventar || [], [mat.inventar]);
  const bewegungen = useMemo(() => mat.bewegungen || [], [mat.bewegungen]);
  const geparkt = useMemo(() => ausstandEintrag("state:material"), [mat.rueckgaben]); // eslint-disable-line react-hooks/exhaustive-deps -- comme MaterialMaBereich : la file se relit avec le magasin
  const wartend = () => { try { return ausstehendeRueckgaben().map((r) => r.id); } catch { return []; } };
  const rueckgaben = useMemo(() => mitGeparkten(mat.rueckgaben || [], geparkt), [mat.rueckgaben, geparkt]);
  const ungesendet = useMemo(() => new Set([...nichtGesendetIds(geparkt), ...wartend()]), [geparkt, mat.rueckgaben]); // eslint-disable-line react-hooks/exhaustive-deps
/* AUDIT2-1113 A2-ma-02 : une Rückgabe qui n'est que sur ce téléphone (garée ou en file) ne se dit jamais « Rückgabe in Prüfung » dans */ /* « Mein Verlauf » — elle porte le mot de la porte (NICHT_GESENDET_WORT), comme le compteur « in Prüfung » qui l'exclut déjà. */ const nieGesendet = (x) => !!x && x.typ === "pruefung" && ungesendet.has(String(x.id || "").replace(/^pruefung:/, ""));   const mirZugeordnet = useMemo(() => {
    const id = clean(maId); const name = clean(maName).toLowerCase();
    return (zeileId, zeileName) => (!!id && clean(zeileId) === id) || (!!name && clean(zeileName).toLowerCase() === name);
  }, [maId, maName]);
  const meinRoh = useMemo(() => meinMaterialOhneUnterwegs(inventar, bewegungen, maName, maId), [inventar, bewegungen, maName, maId]);   // P004-06 : LA règle unique (material/logic.js, Correctifs G3), arrondie
  // Maquette v22 : « Noch bei mir » ne compte PAS une remise au Lager pas encore confirmée (elle a sa propre carte Übergabe).
  const mein = useMemo(() => meinRoh.map((m) => {
    // rev-mab3 : la remise en route est déjà retranchée par meinMaterialOhneUnterwegs (plus de seconde copie de la règle ici) ;
    // seules la date de retour et l'ordre de la Zuordnung restent propres à cet écran.
    // MT-04 (côté MA) : la date de retour et la demande d'enlèvement, posées sur la sortie par la Materialwirtschaft, se LISENT ici.
    const frist = [...bewegungen].reverse().find((b) => b.typ === "ausgabe" && b.artikelId === m.artikelId && (clean(b.baustelle) || "—") === m.baustelle
      && (b.rueckgabeBis || b.abholungAngefragt) && clean(b.empfaenger).toLowerCase() === clean(maName).toLowerCase());
    const plus = frist ? { rueckgabeBis: frist.rueckgabeBis, abholungAngefragt: frist.abholungAngefragt === true } : {};
    return { ...m, ...plus };
  }).filter((m) => m.menge > 0).map((m) => ({ ...m, _ord: bewegungen.findIndex((b) => b.typ === "ausgabe" && b.artikelId === m.artikelId && (clean(b.baustelle) || "—") === m.baustelle) }))
    // Reihenfolge der Zuordnung (material.png : Handlampe, Signalhorn, Funkgerät, Absperrgitter), nicht nach dem Artikelcode
    .sort((x, y) => x._ord - y._ord), [meinRoh, bewegungen, maName]);
  /* AUDIT2-1113 A2-ma-08 : « Teile bei dir » compte des PIÈCES — une position en Stück compte ses pièces (arrondies), */ /* une position en m / kg / l… compte pour UNE (25 m de câble = 1 Teil) ; jamais « 2.3000000000000003 ». */ const gesamt = useMemo(() => mein.reduce((sum, m) => { const e = String(((inventar.find((x) => x.id === m.artikelId) || {}).einheit) || "Stück").trim(); return sum + (/^(st(ü|ue)ck|stk\.?)$/i.test(e) ? Math.round(Number(m.menge) || 0) : 1); }, 0), [mein, inventar]);
  const baustellenAnzahl = useMemo(() => new Set(mein.map((m) => m.baustelle)).size, [mein]);
  const pruefung = useMemo(() => ohneUngesendete(rueckgaben, ungesendet).filter((r) => r.status === "pruefung" && mirZugeordnet(r.maId, r.maName)), [rueckgaben, ungesendet, mirZugeordnet]);
  const uebergaben = useMemo(() => bewegungen.filter((b) => uebergabeNochUnterwegs(b, bewegungen) && mirZugeordnet(b.empfaengerId, b.empfaenger)), [bewegungen, mirZugeordnet]);
  // Maquette v22 : une Übergabe pas encore confirmée a sa carte, elle n'est pas (encore) une ligne du Verlauf.
  const verlauf = useMemo(() => meinVerlauf(bewegungen, rueckgaben, { maId, maName }).filter((x) => !uebergaben.some((u) => u.id === x.id) && !gegenbuchungAblehnung(x))
    // une Rückgabe acceptée apparaît déjà comme ligne « Rückgabe akzeptiert » : sa ligne « zurückgebracht » (même article, même chantier) double l'événement
    .filter((x, _i, liste) => !rueckgabeDoppelt(x, liste))
    // Prüfergebnisse (Rückgabe akzeptiert / abgelehnt) zuerst, dann die Bewegungen — jeweils neueste zuerst (material.png)
    .map((x, i) => [x, i]).sort(([a, i], [b, j]) => (b.typ === "pruefung") - (a.typ === "pruefung") || i - j).map(([x]) => x)
    // Fenster der Anzeige (material.png) : nur die Bewegungen der letzten 7 Tage (Berliner Kalendertag ≥ heute − 7). Reine ANSICHT : meinMaterial / die Daten bleiben ganz,
    // « Noch bei mir » behält sein « seit 28.10. ».
    .filter((x) => verlaufImFenster(x.ts)), [bewegungen, rueckgaben, maId, maName, uebergaben]);
  // Einzel-QR : hält die Person genau EINE nummerierte Einheit dieser Position, trägt die Karte « M-XXXXXX-007 » (matEinheitCode, Autorität des Etiketts).
  const einheitVon = (m) => { const nrn = new Set(bewegungen.filter((b) => b.typ === "ausgabe" && b.einheitNr != null && b.artikelId === m.artikelId && (clean(b.baustelle) || "—") === m.baustelle
    && clean(b.empfaenger).toLowerCase() === clean(maName).toLowerCase()).map((b) => Number(b.einheitNr))); return nrn.size === 1 ? [...nrn][0] : null; };
  const fehlt = !!mat.gefallen && !bewegungen.length;   // MA-3 23.12
  const artikelVon = (id) => inventar.find((x) => x.id === id) || null;
  if (alt) return (
    <div>
      <button type="button" className="linkbtn" onClick={altZu}>‹ Material</button>
      <MaterialMaBereich maName={maName} maId={maId} weeks={weeks} toast={toast} nurLesen={nurLesen} updateWeek={updateWeek}
        openId={alt.id || undefined} openEinheit={alt.einheit ?? null} onOpenConsumed={() => setAlt({ id: null })} />
    </div>
  );
  const hero = (
        <section className="mx-hero mx-mth">
          <div className="mx-k">
            {"Mein Material"}
          </div>
          <h2>
            {maWort("Alles im Blick.", "Material bei dir.")}<br />
            {heldSatz({ gelesen: mat.gelesen, bei: mein.length, unterwegs: uebergaben.length, pruefung: pruefung.length })}
          </h2>
          {platz ? null : <p className="mx-hp">
            {"Scanne den QR-Code beim Mitnehmen und beim Zurückbringen. So weißt du jederzeit, was noch bei dir ist."}
          </p>}
          {!nurLesen && <button className="mx-btn gold mx-mt-scan" data-anker="ma-material-scan" data-a="mtScan" onClick={() => setScan(true)}>
            <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7.5h3l1.5-2.5h7L17 7.5h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18V9A1.5 1.5 0 0 1 4 7.5z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
            <span>
              <b>
                {"QR-Code scannen"}
              </b>
              <small>
                {"Mitnehmen oder zurückbringen"}
              </small>
            </span>
          </button>}
          <div className="mx-hst c4" data-anker="ma-material-stand">
            <button data-a="mtJump" data-v="bei" onClick={() => springe("mt-bei")}>
              <b>
                {zahl(mein.length)}
              </b>
              <small>
                {mein.length === 1 ? "offene Position" : "offene Positionen"}
              </small>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button data-a="mtJump" data-v="bei" onClick={() => springe("mt-bei")}>
              <b>
                {zahl(gesamt)}
              </b>
              <small>
                {gesamt === 1 ? "Teil bei dir" : "Teile bei dir"}
              </small>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button data-a="mtBs" data-v="bs" onClick={() => setBlatt("bs")}>
              <b>
                {zahl(baustellenAnzahl)}
              </b>
              <small>
                {baustellenAnzahl === 1 ? "Baustelle" : "Baustellen"}
              </small>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
            <button data-a="mtPr" data-v="pr" onClick={() => setBlatt("pr")}>
              <b>
                {zahl(pruefung.length)}
              </b>
              <small>
                {"in Prüfung"}
              </small>
              <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </section>
  );
  const zuSpaet = <UebergabeNichtGezaehlt warten={antwortWartet} offen={uebergaben} bewegungen={bewegungen} artikelVon={artikelVon} knopf="mx-btn line" />;
  const ueb = uebergaben.length > 0 && (
        <section className="mx-card mx-mtu" id="mt-ueb">
          <div className="mx-sec-h mx-wrap">
            <h3>
              {"Übergabe am Einsatzort bestätigen (" + uebergaben.length + ")"}
            </h3>
          </div>
          <p className="mx-lead">
            {"Das Lager hat dir Material hingelegt. Prüfe es und bestätige die Übernahme."}
          </p>
          {uebergaben.map((b) => { const a = artikelVon(b.artikelId); const draussen = uebergabeUnterwegsMenge(b, bewegungen); const w = antwortWartet.find((x) => x.id === b.id); return (
              <div key={b.id} className="mx-mtu-c">
                <div className="mx-mtu-h">
                  <span className="mx-ri">
                    <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
                      <path d="M3 8l9 5 9-5M12 13v8" />
                    </svg>
                  </span>
                  <span className="mx-tx">
                    <b>
                      {artikelNameOder(a, b.artikelId) + " · " + draussen + " " + ((a && a.einheit) || "Stück")}
                    </b>
                    <small>
                      {(b.baustelle || "—") + " · Vom Lager übermittelt" + (b.wer ? ": " + b.wer : "")}
                    </small>
                  </span>
                </div>
                <div className="mx-mtu-g">
                  <button data-a="mtFoto" data-v={b.id} onClick={() => { if (b.fotoId) setBlatt({ art: "foto", id: b.id }); else setAlt({ id: null }); }}>
                    <small>
                      {"Zustand bei Ausgabe"}
                    </small>
                    <b>
                      {grossAnfang(b.zustand || "einsatzbereit")}
                    </b>
                    {b.fotoId && <span>
                      <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                        <rect x="3" y="3" width="18" height="18" rx="3" />
                        <circle cx="8.5" cy="8.5" r="1.8" />
                        <path d="m21 15-5-5L5 21" />
                      </svg>
                      {"Foto ansehen"}
                    </span>}
                  </button>
                  <button data-a="chatOpen" data-v="mat" onClick={() => onTeam && onTeam("mat")}>
                    <small>
                      {"Nachricht vom Lager"}
                    </small>
                    <b>
                      {b.notiz || "Keine Nachricht"}
                    </b>
                    <span>
                      <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M20.5 11.5a8.4 8.4 0 0 1-12.3 7.5L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.6z" />
                        <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" />
                      </svg>
                      {"Antworten in Team"}
                    </span>
                  </button>
                </div>
                {b.fotoId ? <button className="mx-mtu-f" data-a="mtFoto" data-v={b.id} onClick={() => setBlatt({ art: "foto", id: b.id })}>
                  <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="3" />
                    <circle cx="8.5" cy="8.5" r="1.8" />
                    <path d="m21 15-5-5L5 21" />
                  </svg>
                  <span>
                    {"Foto des Ablageorts ansehen (zuerst öffnen)"}
                  </span>
                </button> : <div className="hint">
                  {"Prüfe Foto, Material und Nachricht. Bestätige den Empfang erst danach."}
                </div>}
                {w ? <UebergabeWartet e={w} knopf="mx-btn line" /> : <div className="mx-mtu-a">
                  {!nurLesen && <button className="mx-btn gold" data-a="mtUeb" data-v={b.id + "|all"} disabled={!!b.fotoId && !fotoGesehen[b.id]} title={(!!b.fotoId && !fotoGesehen[b.id]) ? tt("Öffne zuerst das Foto des Ablageorts.") : ""} onClick={() => setBlatt({ art: "voll", id: b.id })}>
                    {"✓ Alles annehmen"}
                  </button>}
                  {!nurLesen && (stueckEinheit((artikelVon(b.artikelId) || {}).einheit) ? teilMax(Number(b.menge) || 0, draussen) >= 1 : teilMax(Number(b.menge) || 0, draussen, (artikelVon(b.artikelId) || {}).einheit) > 0) && <button className="mx-btn line" data-a="mtUeb" data-v={b.id + "|teil"} disabled={!!b.fotoId && !fotoGesehen[b.id]} title={(!!b.fotoId && !fotoGesehen[b.id]) ? tt("Öffne zuerst das Foto des Ablageorts.") : ""} onClick={() => setBlatt({ art: "teil", id: b.id })}>
                    {"◐ Nur teilweise …"}
                  </button>}
                  {!nurLesen && <button className="mx-btn line mx-no" data-a="mtUeb" data-v={b.id + "|ab"} disabled={!!b.fotoId && !fotoGesehen[b.id]} title={(!!b.fotoId && !fotoGesehen[b.id]) ? tt("Öffne zuerst das Foto des Ablageorts.") : ""} onClick={() => setBlatt({ art: "ab", id: b.id })}>
                    {"✗ Ablehnen"}
                  </button>}
                </div>}
              </div>
          ); })}
        </section>
  );
  const ungelesen = mat.gelesen === false || fehlt;   // A4 (23.12) : noch nicht oder nicht gelesen ≠ « kein Material bei dir »
  const bei = (
        <section className="mx-card" id="mt-bei" data-anker="ma-material-bei-mir">
          <div className="mx-sec-h">
            <h3>
              {ungelesen && !mein.length ? "Noch bei mir" : "Noch bei mir (" + mein.length + ")"}
            </h3>
            {/* MA-2 (23.12.2026) : « Verlust melden » war in Prod an (material.ma_verlust_melden), stand aber nur im alten Schirm. Schlüssel aus oder Nur-Ansicht : nichts. */}
            <VerlustMaMelden maName={maName} maId={maId} weeks={weeks} toast={toast} nurLesen={nurLesen} />
          </div>
          {/* 09.11 MA-DESIGN-2c (Proprietaire en prod : « carte creuse ») : rien chez le MA → un état vide soigné, pas une carte creuse. */}
          {!mein.length ? (
            <div className="mxb3-leer" data-anker="ma-material-leer">
              <span className="mx-tic" aria-hidden="true">
                <svg className="mx-i" viewBox="0 0 24 24"><path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" /><path d="m3 8 9 5 9-5M12 13v8" /></svg>
              </span>
              <span className="mxb3-leer-t">
                <b>{!ungelesen ? "Gerade ist kein Material bei dir." : mat.fehler || fehlt ? "Dein Material konnte gerade nicht geladen werden." : "Wird geladen …"}</b>
                {!ungelesen ? <small>{"Nimmst du etwas mit, scanne den QR-Code — es steht dann hier, mit Baustelle und Datum."}</small>
                  : (mat.fehler || fehlt) && <><small>{"Es kann also noch etwas bei dir sein."}</small><button className="mx-btn line" data-anker="ma-material-erneut" onClick={() => { quelleNeuLaden(MATERIAL_KEY); mat.refresh && mat.refresh(); }}>{"Erneut laden"}</button></>}
              </span>
            </div>
          ) : platz ? null : (
          <p className="mx-lead">
            {"Diese Positionen wurden dir zugeordnet. Wähle eine Karte, wenn du Material ins Lager zurückbringst."}
          </p>
          )}
          {mein.length > 0 && <div className="mx-mtl">
            {mein.map((m) => { const a = artikelVon(m.artikelId); return (
                <button key={m.artikelId + "|" + m.baustelle} className="mx-mtc" data-a="mtArt" data-v={(a ? matArtikelCode(a) : m.artikelId) + "|" + m.baustelle} onClick={() => setAlt({ id: artOeffnenId(m.artikelId, a) })}>
                  <span className="mx-mtc-q">
                    <span className="mx-qr" aria-hidden="true" dangerouslySetInnerHTML={{ __html: a ? qrSvg(matDeepLink(a.id, undefined, null, matQrKennung(a)), { size: 56 }) : "" }} />
                    <small>
                      {a ? codeMitBruch(matEinheitCode(a, einheitVon(m))) : ""}
                    </small>
                  </span>
                  <span className="mx-tx">
                    <b>
                      {m.name}
                    </b>
                    <small>
                      {((a && a.gruppe) || matKategorieLabel(m.kategorie)) + " · " + m.menge + " " + ((a && a.einheit) || "Stück")}
                    </small>
                    <span className="mx-mtc-m">
                      <i>
                        <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M3 21h18M5 21V8.5l7-4.5 7 4.5V21" />
                          <path d="M9.5 21v-5h5v5M9 11h.01M15 11h.01" />
                        </svg>
                        {m.baustelle}
                      </i>
                      <i>
                        <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                          <circle cx="12" cy="12" r="9.5" />
                          <path d="M12 6.5V12l3.5 2" />
                        </svg>
                        {"seit " + kurz(m.seit)}
                      </i>
                      {kartenPuces(m).map((pz) => <i key={pz.art} className={"mx-due " + (pz.art === "frist" ? "" : "abh")}>
                        <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15 6 8.5" />
                          <path d="M10.3 20.5a1.9 1.9 0 0 0 3.4 0" />
                        </svg>
                        {pz.text}
                      </i>)}
                    </span>
                    <span className="mx-mtc-b">
                      {"↩ Ins Lager zurückbringen"}
                    </span>
                  </span>
                </button>
            ); })}
          </div>}
        </section>
  );
  const verl = verlauf.length > 0 && (
        <section className="mx-card" id="mt-verl">
          <div className="mx-sec-h">
            <h3>
              {"Mein Verlauf (" + verlauf.length + ")"}
            </h3>
          </div>
          <div className="mx-rows">
            {verlauf.map((x) => { const a = artikelVon(x.artikelId); return (
                <button key={x.id} className="mx-row" data-a="mtArt" data-v={a ? matArtikelCode(a) : x.artikelId} onClick={() => setAlt({ id: artOeffnenId(x.artikelId, a) })}>
                  <span className={"mx-ri " + (x.typ === "ausgabe" ? "b" : x.status === "abgelehnt" || x.typ === "verlust" || x.typ === "schaden" ? "r" : "g")}>
                    {x.typ === "ausgabe" ? <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M21 3 10.5 13.5" />
                      <path d="M21 3l-6.5 18-4-7.5L3 9.5z" />
                    </svg> : <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
                      <rect x="3" y="4" width="18" height="4.5" rx="1" />
                      <path d="M5 8.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V8.5M10 12.5h4" />
                    </svg>}
                  </span>
                  <span className="mx-tx">
                    <b>
                      {artikelNameOder(a, x.artikelId) + " · " + mengeOder(x.menge, a && a.einheit)}
                    </b>
                    <small>
                      {wochenZeit(x.ts) + " · " + (x.baustelle || "—") + (x.pruefer ? " · Prüfer: " + x.pruefer : "") + (x.pruefNotiz ? " · " + x.pruefNotiz : "")}
                    </small>
                  </span>
                  <span className={"mx-mst " + (nieGesendet(x) ? "r" : x.typ === "pruefung" ? (x.status === "akzeptiert" ? "g" : x.status === "abgelehnt" ? "r" : "o") : x.typ === "rueckgabe" ? (x.quelle === "teilannahme" ? "o" : "g") : x.annahme === "abgelehnt" || x.typ === "verlust" || x.typ === "schaden" ? "r" : "")}>
                    {nieGesendet(x) ? NICHT_GESENDET_WORT : verlaufEtikett(x)}
                  </span>
                </button>
            ); })}
          </div>
        </section>
  );
  return (
    <div>
      {mitKopf && (
      <header className="mx-top">
        <span className="mx-hi">
          <small>
            {kopfDatum()}
          </small>
          <b>
            {"Material"}
          </b>
        </span>
        <button className="mx-ib" data-a="open" data-v="bell" aria-label="Benachrichtigungen" onClick={() => onGlocke && onGlocke()}>
          <svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.5 8.5 2.5 8.5h-17S6 15 6 8.5" />
            <path d="M10.3 20.5a1.9 1.9 0 0 0 3.4 0" />
          </svg>
          {kopfGlocke(glockeZahl) && <i className="mx-dotn">
            {kopfGlocke(glockeZahl)}
          </i>}
        </button>
        <button className="mx-avb" data-a="tab" data-v="profil" aria-label="Profil" onClick={() => onProfil && onProfil()}>
          <span className="mx-av">
            {kopfKuerzel(maName)}
          </span>
        </button>
      </header>
      )}
      <div className="mx-page">
        {buero ? (
          <>
            <div className="mx-col">
              {hero}
              {zuSpaet}{ueb}
              {bei}
            </div>
            <div className="mx-col">
              {verl}
            </div>
          </>
        ) : (
          <>
            {hero}
            {zuSpaet}{ueb}
            {bei}
            {verl}
            {platz ? <PlatzZu titel="So geht es" offen anker="ma-material-so-gehts" text="Scanne den QR-Code beim Mitnehmen und beim Zurückbringen. So weißt du jederzeit, was noch bei dir ist. Unter „Noch bei mir“ stehen die Positionen, die dir zugeordnet sind. Wähle eine Karte, wenn du Material ins Lager zurückbringst." /> : null}
          </>
        )}
      </div>
      {blatt && (
        <Blatt onClose={() => setBlatt(null)}>
          {blatt === "bs" && <MaterialBlattBs mein={mein} artikelVon={artikelVon} onClose={() => setBlatt(null)}
            onArt={(id) => { setBlatt(null); setAlt({ id: artOeffnenId(id, artikelVon(id)) }); }} onScan={nurLesen ? null : () => { setBlatt(null); setScan(true); }} />}
          {blatt === "pr" && <MaterialBlattPr offen={pruefung.map((r) => ({ id: r.id, artikelId: r.artikelId, menge: r.menge, baustelle: r.baustelle, ts: r.ts || r.createdAt }))}
            entschieden={verlauf.filter((x) => x.typ === "pruefung" && x.status !== "pruefung").slice(0, 5)} artikelVon={artikelVon} berlinZeit={berlinZeit}
            onClose={() => setBlatt(null)} onArt={(id) => { setBlatt(null); setAlt({ id: artOeffnenId(id, artikelVon(id)) }); }} onJump={() => { setBlatt(null); springe("mt-bei"); }} />}
{blatt && blatt.art === "foto" && (() => { const b = bewegungen.find((x) => x.id === blatt.id); return b ? (   /* AUDIT2-1113 A2-ma-07 : la photo, vraiment */ <MaterialBlattFoto key={"foto|" + b.id} fotoId={b.fotoId} name={b.fotoName} onClose={() => setBlatt(null)} onGesehen={() => setFotoGesehen((x) => (x[b.id] ? x : { ...x, [b.id]: true }))} />) : null; })()}           {blatt && ["voll", "teil", "ab"].includes(blatt.art) && (() => { const b = bewegungen.find((x) => x.id === blatt.id); return b ? (
            <MaterialBlattUebergabe key={blatt.art + "|" + b.id} art={blatt.art} b={b} artikel={artikelVon(b.artikelId)} draussen={uebergabeUnterwegsMenge(b, bewegungen)} strittigAuf={transferQuelle(b, bewegungen)}
              maName={maName} onBestaetigen={mat.uebergabeBestaetigen} toast={toast} onClose={() => setBlatt(null)}
              // V-17 (ba-01) : après la confirmation, la page ne saute plus tout en haut — elle va où l'Übergabe a mené
              // (une autre Übergabe attend : la carte Übergabe ; sinon « bei mir », où l'article vient d'arriver).
              onFertig={() => setTimeout(() => springe(uebergaben.length > 1 ? "mt-ueb" : "mt-bei"), 60)} />) : null; })()}
        </Blatt>
      )}{scan && !nurLesen && <MaterialScan einfach inventar={inventar} toast={toast} onClose={scanZu} onErkannt={(id, einheit) => { setScan(false); setAlt({ id, einheit }); }} onBaustelle={(token) => { setScan(false); setAlt({ id: "bs." + token }); }} />}
    </div>
  );
}
