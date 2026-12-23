// ============================================================
//  V2 · ENTSCHEIDUNG ANLEGEN (plan 1217, correction A2, 19.12.2026) · EntscheidungAnlegen.jsx — L'ÉCRAN QUI CRÉE, PRÉ-VÉRIFIE
//  ET DÉCIDE UN DOSSIER STOCKÉ (concept 14.1, 14.2 ; R6 dossier/speicher.js).
//  Clé concept:v2_entscheidung_anlegen_1219 (+ concept:v2_dossier_1218) ; droit role_permissions « ansicht.entscheidungen »
//  (lib/rechte.js hatRecht : table vivante, puis le standard du code). Clé AUS ou droit absent : entscheidungDazu() rend null —
//  l'hôte (MeinZwillingD1, voisin de « Aufträge des Zwillings ») est identique, rien n'est lu ni appelé.
//  · « Neues Dossier » : l'objet, puis 1 à 6 options, chacune avec un geste de la Vernetzung choisi par boutons (aucune liste
//    déroulante ; « Nur lesen » = sans geste). L'état de départ vient de la lecture réelle partagée (echtLesen(appStand())).
//    → dossierSpeichern.
//  · « Offene Dossiers » : « Quellen neu prüfen » (vorpruefen, G7, si sa clé est an) ; « Option wählen » (entscheiden) —
//    l'option passe par la MAIN de la Vernetzung (stufeHandeln, l'exécuteur unique), le retrait d'un ordre refusé par
//    neinSagen (deux onglets). L'exécution (Ja, délai, Rückgängig) reste dans « Ausführung der Entscheidungen » (Lot E).
//  Textes allemands, aucun montant, aucun motif d'absence, aucun nom de personne ; rem seulement.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../../../../i18n.js";
import { ZpKarte, ZpKopf, ZpListe, ZpZeile, ZpAktion, ZpLeer, ZpFehler, ZpMeldung, ZpStatus, ZpAbschnitt } from "../../../zwillingRegler/premium/Teile.jsx";
import { appSupabase, appTorTeil, appHatRecht } from "../../kern/appTor.js";   // A61 (DOSSIER) : la base, le droit et les gestes par la porte commune (plus supabase.js, rechte.js ni ausfuehren.js)
import { zwillingBuero } from "../../../zwillingRegler/freigabe1216.js"; import { BUERO_PROFILE } from "../../../zwillingRegler/stand.js";   // A44 : la garde du RPC frère (profil du bureau, jamais un MA) ; A63 : la liste du bureau, injectée dans speicher.js (pur)
import { gestenAlle } from "../../../../lib/vernetzung/gesten.js"; import { naturAn, mitNatur } from "../../dossier/gestenNatur1220.js"; import { NaturWaehlen } from "./GestenNatur1220.jsx";   /* C3 20.12 : concept:v2_gesten_natur_1220 (AUS : rien) */
const torGesten = () => appTorTeil("vernetzungGesten");   // déposés par lib/vernetzung/ausfuehren.js (chargé par l'hôte MeinZwillingD1 → ZwillingAuftraege) ; porte vide → { lief: false }
import { dossierSpeichern, dossierLesen, entscheiden, vorpruefen, vorpruefungAn, neuPruefenText } from "../../dossier/speicher.js";
import { anlegenAn, ANLEGEN_RECHT } from "./schalter.js";
import { dossierBauen, gestenWahl, versionenAus, grundText, WIRKUNG_TEXT, MAX_OPTIONEN } from "./modell.js";
import { dossierVerlauf } from "./dossierVerlauf.js"; import { wirkungAn } from "./wirkungFelder1220.js"; import { WirkungEingabe, WirkungAnzeige } from "./WirkungFelder1220.jsx";   // I120b n° 03 (14-13, 14-18) : versions et conflit, lecture seule, clé concept:v2_audit_14_15_1219 · C3 20.12 : concept:v2_dossier_wirkung_felder_1220 (AUS : rien)
import { abweichungMehr } from "./abweichung1220.jsx"; import { statistikAn, bezuegeLesen } from "../../dossier/speicher.js"; import { KetteAbschnitt } from "./StatistikKette1220.jsx";   /* LOT 12 (concept:v2_dossier_statistik_1220, §16.2) : AUS = rien lu, rien monté */   // LOT concept:v2_vorpruefung_abweichung_1220 : AUS = l'élément d'avant, tel quel
import { zwillingNeuAn } from "../../../zwillingNeu/kern/schalter.js"; import { verlaufAkteur } from "../../../../lib/akteurKarte.js";
import { faul } from "../../../../components/FaulerBildschirm.jsx";

const EntscheidungenNeu = faul(() => import("../../../zwillingNeu/entscheidung/Anschluss.jsx"));

// La feuille de l'écran, posée en <style> avec lui seulement (clé AUS : rien de plus dans le DOM). rem seulement.
const CSS = ".v2a-form{display:flex;flex-direction:column;gap:.5rem;min-width:0}.v2a-form label{display:flex;flex-direction:column;gap:.25rem;min-width:0}"
  + ".v2a-form input{min-width:0;width:100%;box-sizing:border-box;padding:.5rem .75rem;border:1px solid var(--linie);border-radius:.5rem;background:var(--flaeche);color:var(--tinte);font:inherit}"
  + ".v2a-option{display:flex;flex-direction:column;gap:.375rem;padding:.5rem 0;border-top:1px solid var(--linie);min-width:0}"
  + ".v2a-gesten{display:flex;flex-wrap:wrap;gap:.375rem;min-width:0}.v2a-gesten button{max-width:100%;overflow-wrap:anywhere;white-space:normal}"
  + ".v2a-gesten button[aria-pressed=true]{outline:.125rem solid var(--akzent);outline-offset:1px}.v2a-knoepfe{display:flex;flex-wrap:wrap;gap:.5rem}";

/** Le client serveur de l'app, chargé au premier appel (comme SelbstFaelle.jsx). */
async function echtesRpc(name, args) {
  try {
    const supabase = appSupabase();
    const { data, error } = supabase ? await supabase.rpc(name, args) : { data: null, error: { code: "" } };
    if (error) return { fehler: true, code: String(error.code || "") };
    return data == null ? { fehler: true, code: "" } : data;
  } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}
/** La lecture réelle partagée (un calcul par état et par jour), chargée au premier appel : null = rien lu. */
async function echteLesung() {
  try {
    const [{ appStand }, { echtLesen }] = await Promise.all([import("../../anschluss/appStand.js"), import("../../anschluss/echt.js")]);
    const s = appStand();
    if (!s) return null;
    const r = echtLesen(s);
    return r && r.a ? r.a : null;
  } catch { return null; }
}

/** Les services de l'écran ; les bancs passent les leurs (même forme). */
export const ECHTE_DIENSTE = Object.freeze({
  rpc: echtesRpc,
  gesten: () => gestenAlle(),
  handeln: async (a) => { const g = torGesten(); return g ? g.stufeHandeln(a) : { lief: false }; },
  nein: async (a, grund) => { const g = torGesten(); return g ? g.neinSagen(a, grund) : { lief: false }; },
  lesung: echteLesung,
  jetzt: () => Date.now(),
  buero: zwillingBuero, bueroProfile: BUERO_PROFILE,
});

/** Le branchement de l'hôte : rien quand la clé est AUS, que le profil n'a pas le droit « ansicht.entscheidungen », ou
 *  (A44) que le compte n'a pas de profil du bureau (Mitarbeiter, profil absent ou inconnu : la garde du serveur). */
export function entscheidungDazu(karte = undefined, recht = appHatRecht, buero = zwillingBuero) {
  const neu = zwillingNeuAn();
  if (!neu && !anlegenAn(karte)) return null;
  let darf = false;
  // sans profil nommé, hatRecht répond toujours non dans l'app (setRechteProfil n'est appelé nulle part) : la nouvelle porte nomme ceux de la session
  try { const a = neu ? verlaufAkteur() : null; darf = (neu ? recht(ANLEGEN_RECHT, a ? [a.drole, ...(a.droles || [])].filter(Boolean) : []) : recht(ANLEGEN_RECHT)) === true && buero() === true; } catch { darf = false; }
  // zwilling:nach_planspiel_1223 : les décisions du Planspiel d'abord ; l'écran d'hier, s'il est allumé, un clic plus loin
  if (neu) return darf ? <EntscheidungenNeu weiteres={anlegenAn(karte) ? () => <EntscheidungAnlegen karte={karte} /> : null} /> : null;
  return darf ? <EntscheidungAnlegen karte={karte} /> : null;
}

/** I120b n° 03 : le bloc de lecture d'un dossier (versions, conflit) ; clé AUS → null (la ligne est identique). */
function verlaufBlock(d, pruefung, karte) {
  const v = dossierVerlauf(d, pruefung, karte);
  if (!v) return null;
  const zeilen = [...(v.varianten ? v.varianten.map((x) => x.text) : [v.variantenText]), v.konflikt.text,
    ...v.konflikt.zeilen.map((k) => `${k.text} ${tt("Alternative")}: ${k.alternative}`)];
  return <div data-v2a="verlauf">{zeilen.map((t, i) => <p key={i} className="zp-zeile-meta">{t}</p>)}</div>;
}

const leer = () => ({ objekt: "", optionen: [{ name: "", geste: null }, { name: "", geste: null }] });

export function EntscheidungAnlegen({ dienste = ECHTE_DIENSTE, karte = undefined }) {
  const [form, setForm] = useState(leer);
  const [liste, setListe] = useState(null);
  const [meldung, setMeldung] = useState(null);
  const [pruefung, setPruefung] = useState({});   // id → phrase de la pré-vérification
  const [laeuft, setLaeuft] = useState(false);
  const [befund, setBefund] = useState({}); const [kette, setKette] = useState(null);   /* LOT 12 (concept:v2_dossier_statistik_1220) : AUS = reste null, rien rendu */   // id → rendu brut de la pré-vérification (I120b, lu seulement par verlaufBlock)
  const wahl = gestenWahl(dienste.gesten());
  const g7 = vorpruefungAn(karte);
  const lesen = async () => {
    const r = await dossierLesen(null, { rpc: dienste.rpc, karte, buero: dienste.buero, bueroProfile: dienste.bueroProfile });
    setListe(r.lief ? r.dossiers.filter((d) => d && d.phase === "gespeichert") : { fehler: true }); if (statistikAn(karte)) { const ent = r.lief ? r.dossiers.filter((d) => d && d.phase === "entschieden").slice(0, 20) : []; setKette({ dossiers: ent, bezuege: await bezuegeLesen(ent.map((d) => d.id), { rpc: dienste.rpc, karte, buero: dienste.buero, bueroProfile: dienste.bueroProfile }) }); }   // LOT 12
  };
  useEffect(() => { lesen(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const tun = async (f) => { setLaeuft(true); try { await f(); } finally { setLaeuft(false); } };
  const option = (i, teil) => setForm((f) => ({ ...f, optionen: f.optionen.map((o, j) => (j === i ? { ...o, ...teil } : o)) }));

  const speichern = () => tun(async () => {
    const anschluss = await dienste.lesung();
    const b = dossierBauen(form, { stichtag: Math.floor(dienste.jetzt() / 60000), verantwortlich: "Büro", anschluss, erlaubt: wahl.map((g) => g.id), wirkung: wirkungAn(karte) });
    if (!b.ok) { setMeldung({ fehler: true, text: b.fehler }); return; }
    const r = await dossierSpeichern(b.dossier, { gesten: b.gesten, rpc: dienste.rpc, karte, buero: dienste.buero, bueroProfile: dienste.bueroProfile });
    if (!r.lief) { setMeldung({ fehler: true, text: grundText(r) }); return; }
    setMeldung({ fehler: false, text: "Dossier gespeichert." });
    setForm(leer());
    await lesen();
  });
  const relesen = async () => versionenAus(await dienste.lesung());
  const neuPruefen = (d) => tun(async () => {
    const v = await vorpruefen(d, { relesen, rpc: dienste.rpc, karte, buero: dienste.buero, bueroProfile: dienste.bueroProfile });
    setPruefung((p) => ({ ...p, [d.id]: v.lief && v.gueltig ? "Quellen unverändert." : neuPruefenText(v) }));
    setBefund((b) => ({ ...b, [d.id]: v }));
  });
  const waehlen = (d, o) => tun(async () => {
    const r = await entscheiden(d, o.id, { handeln: dienste.handeln, rpc: dienste.rpc, karte, relesen, nein: dienste.nein, buero: dienste.buero, bueroProfile: dienste.bueroProfile });
    if (r.lief) setMeldung({ fehler: false, text: WIRKUNG_TEXT[r.wirkung] || "Entschieden." });
    else if (r.grund === "neu_pruefen") setMeldung({ fehler: true, text: neuPruefenText(r.vorpruefung) });
    else setMeldung({ fehler: true, text: grundText(r) });
    await lesen();
  });

  const titel = tt("Entscheidung anlegen");
  const gesteText = (id) => { const g = wahl.find((x) => x.id === id); return naturAn(karte) && id ? mitNatur(g ? g.text : tt("Unbekannter Schritt"), id, dienste.gesten()) : g ? g.text : tt("Nur lesen"); };
  return (
    <ZpKarte anker="v2-entscheidung-anlegen" label={titel}>
      <style>{CSS}</style>
      <ZpKopf titel={titel} satz={tt("Dossier mit Optionen speichern, Quellen neu prüfen, eine Option wählen. Ausgeführt wird über die Vernetzung.")} />
      {meldung ? <ZpMeldung fehler={meldung.fehler}>{tt(meldung.text)}</ZpMeldung> : null}
      <ZpAbschnitt titel={tt("Neues Dossier")}>
        <div className="v2a-form" data-v2a="form">
          <label>{tt("Objekt")}<input type="text" value={form.objekt} maxLength={300} data-feld="objekt" onChange={(e) => setForm((f) => ({ ...f, objekt: e.target.value }))} /></label>
          {form.optionen.map((o, i) => (
            <div key={i} className="v2a-option" data-option={i}>
              <label>{`${tt("Option")} ${i + 1}`}<input type="text" value={o.name} maxLength={120} data-feld={`option-${i}`} onChange={(e) => option(i, { name: e.target.value })} /></label>{wirkungAn(karte) ? <WirkungEingabe o={o} i={i} option={option} /> : null}
              <div className="v2a-gesten" role="group" aria-label={`${tt("Geste für Option")} ${i + 1}`}>
                <button type="button" className="v2e-knopf" aria-pressed={o.geste == null} data-geste-wahl="" onClick={() => option(i, { geste: null })}>{tt("Nur lesen")}</button>
                {wahl.map((g) => (
                  <button key={g.id} type="button" className="v2e-knopf" aria-pressed={o.geste === g.id} data-geste-wahl={g.id} onClick={() => option(i, { geste: g.id })}>{naturAn(karte) ? mitNatur(tt(g.text), g.id, dienste.gesten()) : tt(g.text)}</button>
                ))}
              </div>
            </div>
          ))}
          <div className="v2a-knoepfe">
            {form.optionen.length < MAX_OPTIONEN ? <ZpAktion art="sek" disabled={laeuft} onClick={() => setForm((f) => ({ ...f, optionen: [...f.optionen, { name: "", geste: null }] }))}>{tt("Option hinzufügen")}</ZpAktion> : null}
            <ZpAktion disabled={laeuft} data-v2a="speichern" onClick={speichern}>{tt("Dossier speichern")}</ZpAktion>
          </div>
        </div>
      </ZpAbschnitt>
      <ZpAbschnitt titel={tt("Offene Dossiers")} zahl={Array.isArray(liste) ? liste.length : null}>
        {!liste ? <ZpLeer titel={tt("Wird geladen …")} neutral /> : liste.fehler ? <ZpFehler titel={tt("Dossiers nicht gelesen")} onErneut={lesen} /> : !liste.length ? <ZpLeer titel={tt("Kein offenes Dossier")} neutral /> : (
          <ZpListe>
            {liste.map((d) => (
              <ZpZeile key={d.id} titel={d.objekt} data-dossier={d.id} mehr={abweichungMehr(d, befund[d.id], karte, wirkungAn(karte) ? <>{verlaufBlock(d, befund[d.id], karte)}<WirkungAnzeige d={d} /></> : verlaufBlock(d, befund[d.id], karte), { erlaubt: wahl.map((g) => g.id), laeuft, uebernehmen: (f) => { setForm(f); setMeldung({ fehler: false, text: "Optionen übernommen. Bitte prüfen und speichern." }); } })}
                meta={[pruefung[d.id] ? tt(pruefung[d.id]) : "", ...(d.optionen || []).map((o) => `${o.name} (${gesteText(o.geste)})`)].filter(Boolean).join(" · ")}
                rechts={(
                  <>
                    <ZpStatus stand="ungemessen">{tt("Offen")}</ZpStatus>
                    {g7 ? <ZpAktion art="sek" disabled={laeuft} data-v2a="pruefen" onClick={() => neuPruefen(d)}>{tt("Quellen neu prüfen")}</ZpAktion> : null}
                    {(d.optionen || []).filter((o) => o && o.geste).map((o) => (
                      naturAn(karte) ? <NaturWaehlen key={o.id} d={d} o={o} laeuft={laeuft} gesten={dienste.gesten} waehlen={waehlen} /> : <ZpAktion key={o.id} disabled={laeuft} data-v2a="waehlen" data-option-id={o.id} onClick={() => waehlen(d, o)}>{`${tt("Wählen")}: ${o.name}`}</ZpAktion>
                    ))}
                  </>
                )} />
            ))}
          </ZpListe>
        )}
      </ZpAbschnitt>{kette ? <KetteAbschnitt dossiers={kette.dossiers} bezuege={kette.bezuege} /> : null}
    </ZpKarte>
  );
}
