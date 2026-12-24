// ============================================================
//  M3 · 08.12.2026 — LA VUE DU JUMEAU ÉTENDU (zwilling:ma_erweitert_1208), importée STATIQUEMENT (bundle de démarrage,
//  +14 Ko gzip : un chunk de plus dépasserait MAX_ASSETS 140) par ses deux portes ; son import("../../supabase.js")
//  vise un chunk existant :
//   · MeinStand        — le Mitarbeiter lui-même (menu de l'avatar, MaKopfTor) : lecture seule, ses fils seulement ;
//   · ZwillingMaFiche  — Leitung / Dispo / Verwaltung (liste du personnel, tiroir 🔗) : les fils ET les ruptures.
//  Rien n'écrit : chaque « geste » est un LIEN vers l'écran qui le permet (l'adresse ; la coque juge le droit).
//  Styles : une feuille LOCALE (préfixe zwma-), posée au montage, faite des jetons de la maison (--flaeche, --tinte,
//  --linie, --st-*), clair et sombre par les mêmes jetons ; aucune couleur en dur.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { tt } from "../../i18n.js";
import { heuteIso } from "../../lib/dates.js";
import { geheZu } from "./geheZu.js"; import { zwillingNeuAn } from "../zwillingNeu/kern/schalter.js"; import MaSeiteTor from "../zwillingNeu/mein/MaSeiteTor.jsx"; import { beiDirStand } from "./beiDir1222.js";
import { kontenAusCache, kontenMerken } from "../../lib/kontenCache.js";
import { ketteBauen } from "./kette.js";
import { useZwillingQuellen, maAusStamm } from "./quellen.js"; import { maKetteOhneLohnwort } from "./maWortfilter.js"; import { maZwillingSichtbarAn } from "./schalter.js"; import { einStandAn } from "./beiDir1222.js"; import { EinStandKopf, nachRueck } from "./EinStand1222.jsx"; import { maLaedt, maChip } from "../../lib/hotfixChiffresZwilling1215.js"; import { maMindestensAn, maGefallen, mindWert } from "../../lib/hotfixMaMindestens1216.js"; import { ficheUngelesen, nullChip, nullZahl } from "../../lib/fixNullStatt01218.js";   // REPRISE 15.12 hotfix:chiffres_zwilling_1215 (Z-07 ; AUS : les pastilles d'hier)

export const ZWMA_CSS = `
.zwma{color:var(--tinte);min-width:0;max-width:100%;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;overflow-wrap:anywhere}
.zwma *{box-sizing:border-box}
.zwma-kopf h2{margin:0;font-size:var(--fs-2xl);line-height:1.3}
.zwma-kopf p{margin:4px 0 0;color:var(--tx-muted,var(--tinte));font-size:var(--fs-lg);line-height:1.4}
.zwma-chips{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.zwma-chip{font-size:var(--fs-md);line-height:1.2;padding:4px 10px;border-radius:999px;border:1px solid var(--linie);background:var(--flaeche);color:var(--tinte);white-space:nowrap}
.zwma-ton-rot{background:var(--st-gefahr-fl);color:var(--st-gefahr);border-color:var(--st-gefahr)}
.zwma-ton-orange{background:var(--st-warn-fl);color:var(--st-warn);border-color:var(--st-warn)}
.zwma-ton-blau{background:var(--st-info-fl);color:var(--st-info);border-color:var(--st-info)}
.zwma-ton-gruen{background:var(--st-ok-fl);color:var(--st-ok);border-color:var(--st-ok)}
.zwma-ton-grau{background:var(--st-neutral-fl);color:var(--tinte);border-color:var(--linie)}
.zwma-karte{border:1px solid var(--linie);border-radius:12px;background:var(--flaeche);padding:10px 12px;min-width:0}
.zwma-karte h3{margin:0;font-size:var(--fs-lg);display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.zwma-zahl{font-size:var(--fs-sm);font-weight:600;padding:2px 8px;border-radius:999px;background:var(--st-neutral-fl);color:var(--tinte)}
.zwma-leise{color:var(--tx-muted,var(--tinte));font-size:var(--fs-md);margin:6px 0 0;line-height:1.4}
.zwma-nicht{color:var(--st-warn);font-size:var(--fs-md);margin:6px 0 0;font-weight:600}
.zwma-liste{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:8px}
.zwma-faden{border-top:1px solid var(--linie-weich,var(--linie));padding-top:8px;display:flex;flex-direction:column;gap:4px;min-width:0}
.zwma-faden:first-child{border-top:0;padding-top:0}
.zwma-zeile{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;min-width:0}
.zwma-zeile b{font-size:var(--fs-lg);line-height:1.3}
.zwma-zeile small{display:block;color:var(--tx-muted,var(--tinte));font-size:var(--fs-md);line-height:1.3}
.zwma-pill{flex:0 0 auto;max-width:55%;font-size:var(--fs-sm);line-height:1.25;padding:3px 8px;border-radius:8px;border:1px solid var(--linie);text-align:right}
.zwma-wer{font-size:var(--fs-md);line-height:1.35;color:var(--tinte)}
.zwma-wer em{font-style:normal;font-weight:600}
.zwma-grund{font-size:var(--fs-md);line-height:1.35;color:var(--st-gefahr)}
.zwma-geste{align-self:flex-start;font:inherit;font-size:var(--fs-md);font-weight:600;padding:6px 12px;min-height:var(--tap,44px);border-radius:8px;border:1px solid var(--akzent);background:var(--akzent-weich,var(--flaeche));color:var(--akzent-tx,var(--tinte));cursor:pointer}
.zwma-geste:focus-visible{outline:2px solid var(--fokus,var(--akzent));outline-offset:2px}
.zwma-betrag{font-size:var(--fs-md);font-weight:600}
.zwma details{margin-top:8px}
.zwma summary{cursor:pointer;font-size:var(--fs-md);color:var(--tx-muted,var(--tinte))}
.zwma-bruch{display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border-radius:10px;border:1px solid;font-size:var(--fs-md);line-height:1.4}
.zwma-bruch b{flex:0 0 auto;font-size:var(--fs-sm);text-transform:uppercase;letter-spacing:.04em;padding-top:2px}
.zwma-raster{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));align-items:start;gap:10px}
`;
export function zwmaStilEinsetzen(doc = typeof document !== "undefined" ? document : null) { // eslint-disable-line react-refresh/only-export-components
  if (!doc || !doc.head || !doc.createElement) return false;
  if (doc.getElementById && doc.getElementById("zwma-stil")) return false;
  const st = doc.createElement("style");
  st.id = "zwma-stil";
  st.textContent = ZWMA_CSS;
  doc.head.appendChild(st);
  return true;
}

export { geheZu };   // eslint-disable-line react-refresh/only-export-components -- déplacé dans geheZu.js (PLAN 22.12), même porte pour les appelants

const datumKurz = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");

function FadenZeile({ f, sicht, onGeste }) {
  const wer = f.am === "ma" ? (sicht === "ma" ? tt("Du bist dran") : `${tt("Am Zug")}: ${tt("Mitarbeiter")}`) : f.wer ? `${tt("Am Zug")}: ${tt(f.wer)}` : null;
  return (
    <li className="zwma-faden" data-faden={f.id} data-am={f.am || ""}>
      <div className="zwma-zeile">
        <span style={{ minWidth: 0 }}><b>{tt(f.titel)}</b>{f.detail ? <small>{f.detail}</small> : null}</span>
        <span className={`zwma-pill zwma-ton-${f.ton}`}>{tt(f.zustand)}</span>
      </div>
      {wer || f.seit ? <span className="zwma-wer">{wer ? <em>{wer}</em> : null}{f.seit ? `${wer ? " · " : ""}${tt("seit")} ${datumKurz(f.seit)}` : ""}</span> : null}
      {f.betrag ? <span className="zwma-betrag">{tt("Einbehalt")}: {f.betrag}</span> : null}
      {f.blockiert || f.grund ? <span className={f.bereich === "lohn" ? "zwma-leise" : "zwma-grund"}>{f.blockiert ? `${tt("Blockiert")}: ` : ""}{tt(f.grund || "")}</span> : null}
      {f.geste && f.geste.ziel ? <button type="button" className="zwma-geste" onClick={() => onGeste(f.geste.ziel)}>{tt(f.geste.text)} →</button> : null}
    </li>
  );
}

function BereichKarte({ b, sicht, onGeste }) {
  const offen = b.faeden.filter((f) => !f.erledigt);
  const zu = b.faeden.filter((f) => f.erledigt);
  return (
    <section className="zwma-karte" data-bereich={b.bereich} data-lesbar={b.lesbar ? "ja" : "nein"} aria-label={tt(b.titel)}>
      <h3>{tt(b.titel)}{b.lesbar ? <span className="zwma-zahl">{b.bereich === "lohn" ? offen.filter((f) => f.am).length : offen.length} {tt("offen")}</span> : null}</h3>
      {!b.lesbar ? <p className="zwma-nicht" role="status">{tt("nicht lesbar")} — {tt(b.grund || "")}</p>
        : !b.faeden.length ? <p className="zwma-leise">{tt("Nichts offen.")}</p> : null}
      {b.teil ? <p className="zwma-nicht">{tt(b.teil)}</p> : null}
      {offen.length ? <ul className="zwma-liste">{offen.map((f) => <FadenZeile key={f.id} f={f} sicht={sicht} onGeste={onGeste} />)}</ul> : null}
      {zu.length ? <details><summary>{tt("Erledigt")} ({zu.length})</summary><ul className="zwma-liste">{zu.map((f) => <FadenZeile key={f.id} f={f} sicht={sicht} onGeste={onGeste} />)}</ul></details> : null}
    </section>
  );
}

/** Le rendu, à partir d'une chaîne déjà assemblée (bancs : sans lecture). */
export function ZwillingMaDarstellung({ kette: roh, sicht = "ma", titel, satz, onGeste = geheZu, einStand = null }) { const kette = maKetteOhneLohnwort(roh, { an: maZwillingSichtbarAn(), sicht });   // ma:mein_zwilling_sichtbar_1214 : chez le MA, ni mot de paie ni « nicht lesbar » (AUS : la chaîne telle quelle)
  useEffect(() => { zwmaStilEinsetzen(); }, []);
  const z = kette.zusammenfassung;
  return (
    <div className="zwma" data-anker={sicht === "ma" ? "zwilling-ma.mein-stand" : "zwilling-ma.fiche"} data-sicht={sicht}>
      <header className="zwma-kopf">
        {titel ? <h2>{titel}</h2> : null}
        {satz ? <p>{tt(satz)}</p> : null}
      </header>
      {einStand}
      <ul className="zwma-chips" aria-label={tt("Überblick")}>
        {einStand ? null : <li className={`zwma-chip ${z.beiDir ? "zwma-ton-orange" : ""}`}>{maMindestensAn() && sicht === "ma" && kette !== roh && !maLaedt(roh) && maGefallen(roh) > 0 ? <>{mindWert(z.beiDir, true)} {tt("bei dir")}</> : nullChip(maChip(<>{z.beiDir} {tt(sicht === "ma" ? "bei dir" : "beim Mitarbeiter")}</>, tt(sicht === "ma" ? "bei dir" : "beim Mitarbeiter"), sicht === "ma" && kette !== roh ? maLaedt(roh) : 0), tt(sicht === "ma" ? "bei dir" : "beim Mitarbeiter"), sicht === "buero" ? ficheUngelesen(roh) : 0)}</li>}
        <li className="zwma-chip">{maMindestensAn() && sicht === "ma" && kette !== roh && !maLaedt(roh) && maGefallen(roh) > 0 ? <>{mindWert(z.beimBuero, true)} {tt("beim Büro")}</> : nullChip(maChip(<>{z.beimBuero} {tt("beim Büro")}</>, tt("beim Büro"), sicht === "ma" && kette !== roh ? maLaedt(roh) : 0), tt("beim Büro"), sicht === "buero" ? ficheUngelesen(roh) : 0)}</li>
        {z.blockiert ? <li className="zwma-chip zwma-ton-rot">{z.blockiert} {tt("blockiert")}</li> : null}
        {z.nichtLesbar.length ? <li className="zwma-chip zwma-ton-grau">{z.nichtLesbar.length} {tt("nicht lesbar")}</li> : null}
        {sicht === "buero" ? <li className={`zwma-chip ${z.rot ? "zwma-ton-rot" : z.orange ? "zwma-ton-orange" : "zwma-ton-gruen"}`}>{nullChip(<>{z.rot + z.orange} {tt("Kettenbrüche")}</>, tt("Kettenbrüche"), ficheUngelesen(roh))}</li> : null}
      </ul>
      {sicht === "buero" ? (
        <section className="zwma-karte" data-bereich="brueche" aria-label={tt("Kettenbrüche")}>
          <h3>{tt("Kettenbrüche")}<span className="zwma-zahl">{nullZahl(kette.brueche.length, ficheUngelesen(roh))}</span></h3>
          {!kette.brueche.length ? <p className="zwma-leise">{tt("Kein Kettenbruch in den lesbaren Quellen.")}</p> : (
            <ul className="zwma-liste">{kette.brueche.map((b) => (
              <li key={b.id} className={`zwma-bruch zwma-ton-${b.stufe}`} data-bruch={b.id} data-stufe={b.stufe}><b>{b.stufe === "rot" ? tt("Rot") : tt("Orange")}</b><span>{b.satz}</span></li>
            ))}</ul>)}
        </section>) : null}
      <div className="zwma-raster">
        {kette.bereiche.map((b) => <BereichKarte key={b.bereich} b={b} sicht={sicht} onGeste={onGeste} />)}
      </div>
    </div>
  );
}

/** Porte 1 : le Mitarbeiter (son app ; jamais en vue empruntée — l'hôte ne monte pas la ligne sous nurLesen). */
export function MeinStand({ daten, meId, name, onZu = null, quellenOverride = null, jetzt = null, titel = null }) {   // titel : null dans la feuille (elle porte déjà « Mein Stand »)
  const ma = useMemo(() => ({ id: meId, name }), [meId, name]);
  const gelesen = useZwillingQuellen({ sicht: "ma", ma, daten, jetzt, mitLohn: zwillingNeuAn() });
  const quellen = quellenOverride || gelesen;
  const kette = useMemo(() => ketteBauen({ ma, heute: heuteIso(), sicht: "ma", quellen }), [ma, quellen]);
  // PLAN 22.12 (AU-4.2c) : une cloche non lue n'est pas une tâche (sa pastille la compte) : jamais « Du bist dran » hors du compte commun
  const ein = einStandAn(), sicht = useMemo(() => (ein ? { ...kette, bereiche: kette.bereiche.map((b) => (b.bereich === "glocken" ? { ...b, faeden: b.faeden.map((f) => ({ ...f, am: null, wer: null })) } : b)) } : kette), [ein, kette]);
  const gestern = <ZwillingMaDarstellung kette={sicht} sicht="ma" titel={titel} einStand={ein ? <EinStandKopf meId={meId} onZu={onZu} /> : null}
    satz="Alles, was gerade über dich läuft: wer dran ist, seit wann, und der nächste Schritt."
    onGeste={(z) => { const { stand: st, person, aktiv } = beiDirStand(), da = z && aktiv && person === meId && st ? st : null, auf = da && z.schicht && da.schicht ? () => da.schicht(z.schicht) : da && z.profil && da.profil ? () => da.profil(z.profil) : null; if (onZu) onZu(); if (auf) nachRueck(auf); else geheZu(z); }} />;   // 23.12 : « Ist-Zeit eintragen » ouvre CETTE Schicht, comme la page neuve ; sans la porte de Heute, le Plan comme avant
  // Z1 (23.12, clé zwilling:nach_planspiel_1223) : d'abord ce qui l'attend ; la vue d'hier reste un clic plus loin. AUS, ou sans la liste commune de Heute : elle seule.
  return ein && zwillingNeuAn() ? <MaSeiteTor kette={sicht} daten={daten} meId={meId} name={name} onZu={onZu} jetzt={jetzt} weiteres={() => gestern} /> : gestern;
}

/** La liste des comptes : celle que l'écran des Stammdaten a déjà lue (60 s), sinon la porte existante admin-accounts. */
function useKonten(drole, aktiv = true) {
  const schl = `${drole || ""}|live`;
  const [konten, setKonten] = useState(() => kontenAusCache(schl));
  useEffect(() => {
    if (konten || !aktiv) return undefined;
    let lebt = true;
    (async () => {
      try {
        const { supabase } = await import("../../supabase.js");
        if (!supabase || !supabase.functions) throw new Error("Kein Konten-Server");
        const { data, error } = await (await import("../../lib/kontenListe1223.js")).kontenListeRufen(supabase);
        if (!lebt) return;
        if (error || !data || !Array.isArray(data.profiles)) setKonten({ fehler: "Kontenliste für dieses Profil nicht lesbar" });
        else setKonten(kontenMerken(schl, data.profiles));
      } catch { if (lebt) setKonten({ fehler: "Kontenliste für dieses Profil nicht lesbar" }); }
    })();
    return () => { lebt = false; };
  }, [schl, aktiv]); // eslint-disable-line react-hooks/exhaustive-deps
  return konten;
}

/** Porte 2 : le bureau (Leitung, Dispo, Verwaltung), depuis la liste du personnel. */
export function ZwillingMaFiche({ maId, welt, profil = "", quellenOverride = null, kontenOverride = undefined, jetzt = null }) {
  const daten = useMemo(() => ({ weeks: welt && welt.weeks, stammdaten: welt && welt.stammdaten }), [welt]);
  const fiche = maAusStamm(daten.stammdaten, maId);
  const ma = useMemo(() => ({ id: maId, name: (fiche && fiche.name) || "", email: (fiche && fiche.email) || "" }), [maId, fiche]);
  const gelesenKonten = useKonten(profil, kontenOverride === undefined);
  const konten = kontenOverride !== undefined ? kontenOverride : gelesenKonten;
  const gelesen = useZwillingQuellen({ sicht: "buero", ma, daten, konten, jetzt });
  const quellen = quellenOverride || gelesen;
  const kette = useMemo(() => ketteBauen({ ma, heute: heuteIso(), sicht: "buero", quellen }), [ma, quellen]);
  return <ZwillingMaDarstellung kette={kette} sicht="buero" titel={`${tt("Zwilling")} · ${ma.name || tt("Mitarbeiter")}`}
    satz="Die ganze Kette Modul → Mitarbeiter: wer handeln muss, seit wann, was blockiert — und wo die Kette bricht." />;
}

export default MeinStand;
