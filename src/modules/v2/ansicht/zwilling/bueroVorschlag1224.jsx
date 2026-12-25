// ============================================================
//  JUMEAU-3 (24.12.2026) · zwilling:buero_vertretung_ja_1224 — « Wer fehlt im Büro? » NE DISAIT QUE CE QUI RESTE EN PLAN.
//  Le moteur du chapitre 11 (kontenAbwesend, risikoFrist) trouvait les points sans destinataire et s'arrêtait là.
//  Ici le Zwilling propose : quel profil remplacerait, pourquoi, ce que ça change ; « Ja » le règle, « Rückgängig » remet l'état d'avant.
//  La paire vient de la liste de la maison (zwillingRegler/vertretungVorschlag.js), l'écriture passe par la porte de l'écran Verteilung
//  (zwillingRegler/laden.js → zwilling_vertretung_setzen ; le serveur juge). Une Vertretung déjà réglée n'est jamais remplacée.
//  Clé éteinte : rien n'est rendu. Lohn n'est jamais dans cette lecture.
// ============================================================
import { useState } from "react";
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";
import { tt } from "../../../../i18n.js";
import { vorschlagFuer, VERTRETUNG_VORSCHLAG } from "../../../zwillingRegler/vertretungVorschlag.js"; import { bueroZeitBis, eigenePunkte, zeitText } from "./bueroKapazitaet1224.js";

export const BUERO_JA_SCHALTER = "zwilling:buero_vertretung_ja_1224";
export const bueroJaAn = (an = schalterAn) => { try { return an(BUERO_JA_SCHALTER) === true; } catch { return false; } };

const liste = (v) => (Array.isArray(v) ? v : []);
/** Celui qui règle les Vertretungen : Geschäftsführung ou Administrator (même règle que le serveur, zwilling_darf_regeln). */
export function darfVertretung(a = verlaufAkteur()) { const l = liste(a && a.droles).length ? a.droles : [a && a.drole]; return l.includes("chefin") || l.includes("master"); }

/** → [{ profil, vorschlag, durch: [nom], punkte, frist }] : un profil touché, sans Vertretung, dont le voisin est là. Pur. */
export function bueroVorschlaege(antwort, bild, zeit = null) {
  const weg = new Set(liste(bild && bild.weg)), profile = new Map(liste(antwort && antwort.profile).map((p) => [p.profil, p]));
  return [...profile.values()].map((p) => {
    const v = vorschlagFuer(p), da = v ? liste((profile.get(v) || {}).konten).filter((k) => !weg.has(k.id)) : [];
    const punkte = liste(bild && bild.ohneEmpfaenger).filter((x) => liste(x.profile).includes(p.profil));
    if (!da.length || !punkte.length) return null;
    const frist = punkte.map((x) => x.frist).filter(Boolean).sort()[0] || null, min = bueroZeitBis(antwort, v, frist, zeit, [...weg]);
    return { profil: p.profil, vorschlag: v, durch: da.map((k) => k.name).filter((n) => n && n !== "—"), punkte: punkte.length, frist, ...(!min ? {} : { zeit: min, eigene: eigenePunkte(antwort, v) }) };
  }).concat(bueroStatt(antwort, bild, zeit, profile, weg)).filter(Boolean);
}
/** La Vertretung réglée est là, mais il ne lui reste aucune Bürozeit jusqu'à l'échéance : le voisin de la maison, sinon la Geschäftsführung, s'il en a. */
function bueroStatt(antwort, bild, zeit, profile, weg) {
  if (!zeit) return [];
  return [...profile.values()].map((p) => {
    const alt = p.vertretung, punkte = liste(bild && bild.kapazitaet).filter((x) => x.anProfil === alt && liste(x.profile).includes(p.profil)); if (!alt || !punkte.length) return null;
    const frist = punkte.map((x) => x.frist).filter(Boolean).sort()[0] || null, min = (v) => (bueroZeitBis(antwort, v, frist, zeit, [...weg]) || {}).minuten; if (min(alt) !== 0) return null;
    const v = [VERTRETUNG_VORSCHLAG[p.profil], "chefin"].find((x) => x && x !== alt && x !== p.profil && min(x) > 0); if (!v) return null;
    return { profil: p.profil, vorschlag: v, statt: alt, durch: liste(profile.get(v).konten).filter((k) => !weg.has(k.id)).map((k) => k.name).filter((n) => n && n !== "—"), punkte: punkte.length, frist, zeit: bueroZeitBis(antwort, v, frist, zeit, [...weg]), eigene: eigenePunkte(antwort, v) };
  });
}

/** Steht oben ein Vorschlag mit Knopf ? */
export const vertretungOffen = (antwort, bild, zeit) => bueroJaAn() && darfVertretung() && bueroVorschlaege(antwort, bild, zeit).length > 0;

const porten1224 = { setzen: async (x) => (await import("../../../zwillingRegler/laden.js")).vertretungSetzen(x), refus: async (r) => (await import("../../../zwillingRegler/laden.js")).refusText(r) };

const NICHT = "Nicht gespeichert — bitte erneut versuchen.";
/** Le « Ja » → { getan: { profil, vorschlag, vorher } } ou { nein: phrase }. */
export async function vertretungJa(v, porten = porten1224) {
  try { const r = await porten.setzen({ profil: v.profil, vertretung: v.vorschlag }); return r.fehler ? { nein: await porten.refus(r) } : { getan: { profil: v.profil, vorschlag: v.vorschlag, vorher: r.vorher || null } }; } catch { return { nein: NICHT }; }
}
/** « Rückgängig » : relit d'abord ; changée entre-temps par quelqu'un, elle reste. → { weg: la ligne disparaît, nein: phrase }. */
export async function vertretungZurueck(g, { lesen, porten = porten1224, profilName = (p) => p }) {
  try {
    const jetzt = await lesen(); if (!jetzt || jetzt.fehler) return { nein: "Gerade nicht gelesen, nichts geändert. Bitte noch einmal." };
    const p = liste(jetzt.profile).find((x) => x.profil === g.profil); if (!p || (p.vertretung || null) !== g.vorschlag) return { weg: true, nein: `${profilName(g.profil)}: Die Vertretung wurde inzwischen geändert, sie bleibt so.` };
    const r = await porten.setzen({ profil: g.profil, vertretung: g.vorher }); return r.fehler ? { nein: await porten.refus(r) } : { weg: true };
  } catch { return { nein: NICHT }; }
}

/** `lesen` : la lecture de l'écran Büro (relue avant un retour) ; `neu` : l'écran relit sans se vider. */
export function BueroVorschlag1224({ antwort, bild, profilName, fristText, lesen, neu, porten = porten1224, zeit = null }) {
  const [getan, setGetan] = useState([]), [nein, setNein] = useState(null), [laeuft, setLaeuft] = useState(null);
  if (!bueroJaAn()) return null;
  const offen = bueroVorschlaege(antwort, bild, zeit), darf = darfVertretung();
  if (!offen.length && !getan.length && !nein) return null;
  const tun = async (id, f) => { if (laeuft) return; setLaeuft(id); setNein(null); const r = await f(); if (r.nein) setNein(r.nein); if (r.liste) setGetan(r.liste); setLaeuft(null); neu(); };
  const ja = (v) => tun(v.profil, async () => { const r = await vertretungJa(v, porten); return r.nein ? r : { liste: [...getan, r.getan] }; });
  const zurueck = (g) => tun(g.profil, async () => { const r = await vertretungZurueck(g, { lesen, porten, profilName }); return { nein: r.nein, liste: r.weg ? getan.filter((x) => x !== g) : null }; });
  return (
    <div className="bn-vorschlag" data-buero-vorschlag="">
      {offen.length ? <h3>{tt(offen.length === 1 ? "Mein Vorschlag" : "Meine Vorschläge")}</h3> : null}
      {offen.map((v) => (
        <div key={v.profil} className="bn-v" data-vorschlag={v.profil}>
          <div><p><b>{tt(profilName(v.vorschlag))}</b> {tt("vertritt")} <b>{tt(profilName(v.profil))}</b>, {tt(v.statt ? `statt ${profilName(v.statt)}, wenn dort niemand da ist.` : "wenn dort niemand da ist.")}</p>
            <p className="bn-wer">{tt("Warum")}: {v.statt ? <>{tt(profilName(v.statt))} {tt("hat bis dahin keine Bürozeit mehr")}: {v.punkte} {tt(v.punkte === 1 ? "offener Punkt wartet" : "offene Punkte warten")}</> : tt(v.punkte === 1 ? "1 offener Punkt hat sonst keinen Empfänger" : `${v.punkte} offene Punkte haben sonst keinen Empfänger`)}{v.frist ? <>, {tt(v.punkte === 1 ? "fällig" : "der erste fällig")} <span className="bn-nowrap">{tt(fristText(v.frist)).replace(/\.$/, "")}</span></> : null}.</p>
            <p className="bn-wer">{tt("Was sich ändert")}: {tt("Fehlen dort alle, gehen die Aufgaben an")} {v.durch.length ? v.durch.slice(0, 3).join(", ") : tt(profilName(v.vorschlag))}{v.durch.length > 3 ? ` ${tt("und")} ${v.durch.length - 3} ${tt("weitere")}` : ""}. {tt("Ist wieder jemand da, endet es von selbst.")}</p>
            {!v.zeit ? null : <p className="bn-wer" data-kapazitaet="">{tt("Zeit dafür")}: {tt(zeitText(v.zeit, fristText))}, {tt("bei")} {v.eigene} {tt(v.eigene === 1 ? "eigenen offenen Punkt" : "eigenen offenen Punkten")}. {tt("Urlaub ist nicht abgezogen.")}</p>}</div>
          {darf ? <button type="button" className="v2e-knopf" data-haupt="" data-geste="v2-buero-vertretung-ja" disabled={!!laeuft} onClick={() => ja(v)}>{tt(laeuft === v.profil ? "Wird gespeichert …" : "Ja, so einstellen")}</button> : null}
        </div>
      ))}
      {offen.length && !darf ? <p className="bn-wer">{tt("Einstellen kann das die Geschäftsführung oder der Administrator.")}</p> : null}
      {getan.map((g) => (
        <div key={g.profil} className="bn-v" data-getan={g.profil} role="status">
          <p>{tt("Eingestellt")}: <b>{tt(profilName(g.vorschlag))}</b> {tt("vertritt")} <b>{tt(profilName(g.profil))}</b>.</p>
          <button type="button" className="v2e-knopf" data-geste="v2-buero-vertretung-zurueck" disabled={!!laeuft} onClick={() => zurueck(g)}>{tt("Rückgängig")}</button>
        </div>
      ))}
      {nein ? <p role="alert">{tt(nein)}</p> : null}
    </div>
  );
}

const A = '.v2e [data-buero-neu] .bn-vorschlag';
export const BUERO_JA_CSS = `
${A}{border-block:1px solid var(--linie-weich);padding-block:.75rem .25rem;font-size:var(--fs-md);line-height:1.3125rem;min-width:0}
${A} h3{margin:0 0 .25rem;font-size:var(--fs-sm);line-height:1.125rem;font-weight:600;color:var(--tx-muted)}
${A} p{margin:0;overflow-wrap:anywhere}
${A} .bn-nowrap{white-space:nowrap}
${A} .bn-v{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.5rem 0}
${A} .bn-v+.bn-v{border-top:1px solid var(--linie-weich)}
${A} .bn-v .v2e-knopf{flex:none;border-radius:.5rem;min-height:2.25rem;font-size:var(--fs-md);font-weight:600}
${A} .bn-v .v2e-knopf[data-haupt]{background:var(--tinte);border-color:var(--tinte);color:var(--flaeche)}
.v2e [data-buero-neu] .bn-mehr{appearance:none;background:none;border:0;padding:0;margin:0;min-height:2.75rem;font:inherit;font-size:var(--fs-sm);color:inherit;text-decoration:underline;text-underline-offset:.1875rem;cursor:pointer;box-shadow:none}
@container v2e (max-width:33.99rem){${A} .bn-v{flex-direction:column;align-items:stretch;gap:.625rem}${A} .bn-v .v2e-knopf{min-height:2.75rem}}
`;
