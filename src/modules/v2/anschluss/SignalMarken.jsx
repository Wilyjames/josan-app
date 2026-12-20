// ============================================================
//  V2 · ANSCHLUSS · SignalMarken.jsx (plan 1217, V2-RACCORD R4) — LES QUATRE GESTES D'UN SIGNAL V2, DANS SON DOSSIER.
//  Concept 12.3 : « L'accusé de lecture, la prise en charge, l'action exécutée et le résultat vérifié sont quatre états
//  distincts » ; la notification « renvoie au dossier autorisé ». Le dossier d'un signal « Schicht ohne Besetzung » est le
//  verdict de la Schicht dans le Wochenplan V2 (EchtAnsicht.jsx, bloc ouvert) : ce composant y montre l'état du signal
//  adressé à MON profil et les quatre gestes. « Meine Signale » (MeinZwilling.jsx, fichier épinglé) dit l'état en texte.
//  Clé concept:v2_signal_zustaende_1218 AUS : rien (le bloc d'hier, à l'octet). Monté seulement sous le droit « plan »
//  (EchtAnsicht passe par sicht.js). La base est chargée à la demande (client du dépôt) ; une erreur = « nicht gespeichert ».
// ============================================================
import { useEffect, useMemo, useState, useSyncExternalStore } from "react"; import { lernenDazu } from "./LernenKarte.jsx";   /* K-LERNEN-ECRAN (concept:v2_lernen_ecran_1219 ; AUS : null, le dossier d'avant) */
import { tt } from "../../../i18n.js";
import { v2SignalZustaendeAn } from "./schalter.js";
import { MARKEN, ZUSTAND_WORT, markenStand, markenAbonnieren, markenTorSetzen, markenTorDa, markenLaden, markeSetzen } from "./marken.js";
import { v2Signale, glockeZuordnen, dossierAkteAn, akteZeilen } from "./signale.js";
import { v2Glocke } from "./signaleTor.js"; import { appSupabase } from "../kern/appTor.js"; import { versionFuerEngagement } from "../quellen/bestaetigungVersion.js"; import { readFromKarte as bvKarte } from "../../../lib/schalterKarte.js";   // A15 (QUELLEN) : « Version der Bestätigung », clé fix:bestaetigung_version_1219 AUS = rien
import { zuordnungBestaetigenAn } from "../propagation/dossier.js"; import { zuordnungFuer } from "../propagation/sichtbarkeit.js";   // 12.2 / 16.5 (concept:v2_zuordnung_bestaetigen_1220, AUS = rien)
import { tagVon } from "../kern/zeit.js"; import { lauf } from "./echt.js"; import { aktuellerLeser, leserAus, textFuer } from "./sicht.js";   /* 12.2 l. 908 (concept:v2_dossier_akte_1220, AUS = rien) : la fiche du dossier, lisible */ import { v2SignalKreislaufAn, KREISLAUF_SPALTEN, kreislaufMerken, kreislaufStand, kreislaufSelbst, kreislaufSelbstSetzen, kreislaufSchritte, kreislaufKonten, kreislaufKontenSetzen, NICHT_GELESEN } from "./kreislauf.js"; import { namenTafel, BUERO } from "./namenSicht.js";   /* K-R4 (concept:v2_signal_kreislauf_1219, AUS = rien) */ /** K-R4 : les noms des comptes du bureau (comptes sans fiche Mitarbeiter), par la RPC déjà lue par Team (team_namen_lesen *  'dispo_gruppe'), appelée sur le client de la PORTE V2 (kern/appTor.js, A61) : aucun import de dispoteam/komm/teamNamen.js *  (qui tire supabase.js → la paie ; keine-paie). Une fois, au bureau seulement. Refus, porte vide ou migration absente : *  rien → « eine Person ». Seules les chaînes non vides sont gardées (même rangement que namenAus). */ function kontenAus(m) { const o = {}; if (m && typeof m === "object") for (const k of Object.keys(m)) { const v = m[k]; if (k && typeof v === "string" && v.trim() && !v.includes("@")) o[k] = v.trim(); } return o; } async function kontenLesen(profil, supabase) { try { if (kreislaufKonten() || !BUERO.includes(profil) || !supabase || typeof supabase.rpc !== "function") return; const { data, error } = await supabase.rpc("team_namen_lesen", { p_quelle: "dispo_gruppe", p_gruppe: null }); if (error || !data || !data.mitglieder) return; kreislaufKontenSetzen(kontenAus(data.mitglieder)); } catch { /* « eine Person » */ } } /** K-R4 : le compte connecté (pour « Du »), lu une fois. */ async function selbstLesen(supabase) { try { if (kreislaufSelbst() || !supabase.auth || typeof supabase.auth.getUser !== "function") return; const r = await supabase.auth.getUser(); kreislaufSelbstSetzen(r && r.data && r.data.user ? r.data.user.id : null); } catch { /* « eine Person » */ } }

/** « Zuordnung bestätigen » (12.2, 16.5) : le geste reste LOCAL (ce navigateur), lu et écrit comme une marque : { "<profil>|<clé>": ISO }. Aucune base. */
const ZUORDNUNG_LS = "josan:v2:zuordnung-bestaetigt-1220";
let ZSTAND = null; const ZHOERER = new Set();
const zLesen = () => { if (ZSTAND) return ZSTAND; let o = {}; try { const r = JSON.parse(globalThis.localStorage.getItem(ZUORDNUNG_LS) || "{}"); if (r && typeof r === "object" && !Array.isArray(r)) o = r; } catch { /* leer */ } ZSTAND = Object.freeze(o); return ZSTAND; };
const zAbonnieren = (f) => { ZHOERER.add(f); return () => ZHOERER.delete(f); };
export function zuordnungBestaetigen(profil, schluessel, jetztIso) {
  const k = `${profil}|${schluessel}`; const alt = zLesen(); if (alt[k]) return false;
  ZSTAND = Object.freeze({ ...alt, [k]: jetztIso }); try { globalThis.localStorage.setItem(ZUORDNUNG_LS, JSON.stringify(ZSTAND)); } catch { /* nur im Speicher */ }
  ZHOERER.forEach((f) => { try { f(); } catch { /* ein Abonnent */ } }); return true;
}
export const zuordnungStandZuruecksetzen = () => { ZSTAND = null; ZHOERER.forEach((f) => { try { f(); } catch { /* */ } }); };

const SPALTEN = "dossier_id,profil,gelesen_am,uebernommen_am,ausgefuehrt_am,ergebnis_geprueft_am,version";
/** La porte de la base, chargée à la demande (aucun import statique du client dans la V2). */
function torLaden() {
  if (markenTorDa()) return Promise.resolve(true);
  return Promise.resolve(appSupabase()).then((supabase) => { if (!supabase) return false;   // A61 : le client par la porte (kern/appTor.js), plus d'import de supabase.js
    markenTorSetzen({
      lesen: async (profil) => { const kl = v2SignalKreislaufAn(); if (kl) { await selbstLesen(supabase); await kontenLesen(profil, supabase); } let { data, error } = await supabase.from("v2_signal_marken").select(kl ? KREISLAUF_SPALTEN : SPALTEN).eq("profil", profil); if (kl && error) ({ data, error } = await supabase.from("v2_signal_marken").select(SPALTEN).eq("profil", profil)); if (error) throw error; if (kl) kreislaufMerken(profil, data || []); return data || []; },   // K-R4 : sous la clé, + qui par état (migration 20261219681900 ; non posée → les colonnes de R4, « wer » = « nicht gelesen », rien d'inventé)
      schreiben: async (zeile) => { const { error } = await supabase.from("v2_signal_marken").upsert(zeile, { onConflict: "dossier_id,profil" }); if (error) throw error; return true; },
    });
    return true;
  }).catch(() => false);
}

/** L'état et les gestes du signal V2 de MON profil pour cette Schicht (`engagementId`). Rien si aucun signal. */
export function SignalMarken({ stand, engagementId, profil }) {
  const an = v2SignalZustaendeAn();
  const marken = useSyncExternalStore(markenAbonnieren, markenStand, markenStand);
  const [jetzt] = useState(() => Math.floor(Date.now() / 60000));
  const zAn = zuordnungBestaetigenAn(); const zStand = useSyncExternalStore(zAbonnieren, zLesen, zLesen);
  const [fehler, setFehler] = useState("");
  const [laeuft, setLaeuft] = useState("");
  useEffect(() => { if (an && profil) torLaden().then((ok) => (ok ? markenLaden(profil) : null)); }, [an, profil]);
  const sig = useMemo(() => {
    if (!an || !stand || !profil) return null;
    try {
      const { signale, dossiers } = v2Signale(stand, { jetzt, heute: tagVon(jetzt), marken });
      const d = new Map(dossiers.map((x) => [x.id, x]));
      return signale.find((s) => s.an.profil === profil && (d.get(s.dossierId) || { engagements: [] }).engagements.includes(engagementId)) || null;
    } catch { return null; }
  }, [an, stand, profil, engagementId, jetzt, marken]);
  if (!sig) return null;
  const m = marken[`${sig.dossierId}|${profil}`] || {};
  const zu = glockeZuordnen(v2Glocke());   // 12.2 : rattachement par identifiant seulement ; Glocke non lue → rien affirmé
  const v1 = zu.jeEngagement[engagementId] || []; const kl = v2SignalKreislaufAn(); /* K-R4 */ const akte = (() => { try { const k = bvKarte(); if (!dossierAkteAn(k)) return null; const L = ((x) => (x && x.profil === profil ? x : leserAus({ profil })))(aktuellerLeser()); if (!(L && L.darf.plan)) return null; const { a } = lauf(stand, { heute: tagVon(jetzt) }); const d = v2Signale(stand, { jetzt, heute: tagVon(jetzt), marken }).dossiers.find((x) => x.id === sig.dossierId); const det = kreislaufStand() ? kreislaufStand()[`${sig.dossierId}|${profil}`] : null; const zeilen = d ? akteZeilen(d, { beginnVon: Object.fromEntries(a.eingabe.bedarfe.map((b) => [b.engagementId, b.segment.von])), aktionen: marken[`${sig.dossierId}|${profil}`] ? MARKEN.filter((x) => m[x.art]).map((x) => { const am = det && det[x.art] ? Date.parse(det[x.art].am) : NaN; return { dossierId: sig.dossierId, geste: x.wort, profil, zeit: Number.isFinite(am) ? Math.floor(am / 60000) : null }; }) : null, bestaetigung: (e) => { const bv = versionFuerEngagement(e, { readFrom: k }); return bv ? bv.text : null; } }) : null; return zeilen ? zeilen.map((z) => ({ ...z, text: textFuer(z.text, L) })).filter((z) => z.text != null) : null; } catch { return null; } })();   // 12.2 l. 908 (concept:v2_dossier_akte_1220) : AUS → null, rien de rendu ; c3/v2-akte-sicht-1220 : lauf lu SOUS darf.plan du profil qui lit (sicht.js), chaque ligne par textFuer
  const zeilenZ = !zAn ? [] : (() => { try { const d = v2Signale(stand, { jetzt, heute: tagVon(jetzt), marken }).dossiers.find((x) => x.id === sig.dossierId); return zuordnungFuer(d && d.zuBestaetigen, profil); } catch { return []; } })();
  const zuordnungBlock = zeilenZ.length ? <div className="v2e-stapel" data-v2-zuordnung="" style={{ gap: ".25rem" }}>{zeilenZ.map((z) => { const ja = !!zStand[`${profil}|${z.schluessel}`]; return (
    <div key={z.schluessel} className="v2e-quellen" data-v2-zuordnung-zeile={ja ? "bestaetigt" : "zu_bestaetigen"}>
      <p className="v2e-leise">{tt(ja ? "Zuordnung bestätigt (nur bei dir gemerkt)." : z.grund)}</p>
      <button type="button" className="v2e-knopf" data-v2-zuordnung-knopf="" disabled={ja} aria-pressed={ja} onClick={() => zuordnungBestaetigen(profil, z.schluessel, new Date().toISOString())}>{tt(ja ? "Zuordnung bestätigt ✓" : "Zuordnung bestätigen")}</button>
    </div>); })}</div> : null;
  const setzen = (art) => {
    setLaeuft(art); setFehler("");
    markeSetzen(sig.dossierId, profil, art, { jetztIso: new Date().toISOString() })
      .then((r) => { if (!r.ok) setFehler(r.grund === "aus" ? "" : `nicht gespeichert: ${r.grund}`); })
      .finally(() => setLaeuft(""));
  };
  return (
    <div className="v2e-stapel" data-v2-signal={sig.dossierId} data-zustand={sig.zustand} style={{ gap: ".25rem" }}>
      <p className="v2e-leise"><b>{tt("Signal an dich")}</b> · {tt(kl && sig.zustand === "neu" ? NICHT_GELESEN : ZUSTAND_WORT[sig.zustand] || sig.zustand)}{sig.hinweis ? ` · ${tt(sig.hinweis)}` : ""}{(() => { try { const bv = versionFuerEngagement(engagementId, { readFrom: bvKarte() }); return bv ? <span data-v2-bestaetigung-version={bv.stand}>{` · ${tt(bv.text)}`}</span> : null; } catch { return null; } })()}</p>{akte ? <ul className="v2e-stapel" data-v2-akte="" aria-label={tt("Akte des Dossiers")} style={{ gap: ".125rem", margin: 0, paddingLeft: "1rem" }}>{akte.map((z, i) => <li key={i} className="v2e-leise" data-v2-akte-zeile={z.art}>{tt(z.text)}</li>)}</ul> : null}
      <div className="v2e-quellen" aria-label={tt("Stand des Signals")}>
        {MARKEN.map((x) => (
          <button key={x.art} type="button" className="v2e-knopf" data-v2-marke={x.art} data-gesetzt={m[x.art] ? "ja" : "nein"}
            disabled={!!m[x.art] || !!laeuft} title={m[x.art] ? tt("Schon gesetzt.") : laeuft ? tt("Wird gerade gespeichert.") : undefined} aria-pressed={!!m[x.art]} onClick={() => setzen(x.art)}>{tt(m[x.art] ? `${x.wort} ✓` : x.wort)}</button>
        ))}
      </div>{kl ? <ul className="v2e-stapel" data-v2-kreislauf="" aria-label={tt("Verlauf des Signals")} style={{ gap: ".125rem", margin: 0, paddingLeft: "1rem" }}>{kreislaufSchritte(kreislaufStand()[`${sig.dossierId}|${profil}`], m, { profil, selbstUid: kreislaufSelbst(), tafel: (() => { try { return namenTafel(stand); } catch { return null; } })(), konten: kreislaufKonten(), glockeIds: v1, glocke: v2Glocke() }).map((s) => <li key={s.art} className="v2e-leise" data-v2-schritt={s.art} data-gesetzt={s.gesetzt ? "ja" : "nein"}>{tt(s.text)}</li>)}</ul> : null}
      {zuordnungBlock}
      {v1.length ? <p className="v2e-leise" data-v2-glocke="zugeordnet">{tt("Dieselbe Meldung wie in der Glocke (gleiche Schicht-Kennung).")}</p> : null}
      {zu.ohneKennung ? <p className="v2e-leise" data-v2-glocke="ohne-kennung">{tt(`Glocke: ${zu.ohneKennung} ältere Meldung(en) „Abwesenheit trifft eine Schicht“ ohne Schicht-Kennung — nicht zugeordnet.`)}</p> : null}
      {fehler ? <p className="v2e-leise" role="status" data-v2-marke-fehler="">{tt(fehler)}</p> : null}{lernenDazu({ stand, dossierId: sig.dossierId, engagementId, profil, jetzt })}
    </div>
  );
}
