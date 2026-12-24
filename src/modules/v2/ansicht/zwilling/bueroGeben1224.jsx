// ============================================================
//  JUMEAU-3 (24.12.2026 ; Chef, 23:08) · zwilling:loest_alles_1224 — « Wer fehlt im Büro? » : les points « Ohne Empfänger » avec leurs boutons.
//  La première solution reste « Mein Vorschlag » (la Vertretung, bueroVorschlag1224.jsx) ; ici les autres chemins : donner ces points à un service qui est là,
//  tous d'un appui ou un par un, ou choisir. Même registre et même porte que dans la ville (lib/zwilling/loesen, « niemand ») : une tâche, avec « Rückgängig ».
//  Jamais à un profil dont tout le monde manque ; jamais au Lohn. Clé éteinte : rien n'est rendu.
// ============================================================
import { useState } from "react";
import { tt } from "../../../../i18n.js"; import { schalterAn } from "../../../../lib/schalterKarte.js";
import { VERTRETUNG_VORSCHLAG } from "../../../zwillingRegler/vertretungVorschlag.js"; import JosanWahl from "../../../gemeinsam/JosanWahl.jsx"; import { titelKlar } from "./bueroBuendel1224.js";

const L = (v) => (Array.isArray(v) ? v : []);
export const bueroGebenAn = (an = schalterAn) => { try { return an("zwilling:loest_alles_1224") === true; } catch { return false; } };
/** Les profils où quelqu'un est là, les plus proches d'abord : le voisin de la maison, la Teamleitung, la Geschäftsführung, puis les autres. Pur. */
export function werDa(antwort, bild) {
  const weg = new Set(L(bild && bild.weg)), profile = L(antwort && antwort.profile), da = new Set(profile.filter((p) => p.profil !== "lohn" && L(p.konten).some((k) => !weg.has(k.id))).map((p) => p.profil));
  const betroffen = [...new Set(L(bild && bild.ohneEmpfaenger).flatMap((z) => L(z.profile)))]; return [...new Set([...betroffen.map((p) => VERTRETUNG_VORSCHLAG[p]), "teamleiter", "chefin", ...profile.map((p) => p.profil)])].filter((p) => p && p !== "master" && da.has(p));
}
/** Was gerade gegeben ist, steht unter « Übernommen », und die Zahlen sagen dasselbe. Pur. */
export function bildMitGegeben(b, getan) {
  const je = new Map(L(getan).flatMap((g) => g.getan.map((id) => [id, g]))), neu = b.ohneEmpfaenger.filter((z) => je.has(z.id)); if (!neu.length) return b;
  const ohneEmpfaenger = b.ohneEmpfaenger.filter((z) => !je.has(z.id)), uebernommen = [...neu.map((z) => { const { grund: _g, ...r } = z, g = je.get(z.id); return { ...r, anProfil: g.an, durch: g.namen, gegeben: g.text }; }), ...b.uebernommen];
  return { ...b, ohneEmpfaenger, uebernommen, ersteFrist: ohneEmpfaenger.map((z) => z.frist).filter(Boolean).sort()[0] || null, text: `${b.faellig.length} fällig · ${uebernommen.length} übernommen · ${b.kapazitaet.length} Kapazität offen · ${ohneEmpfaenger.length} ohne Empfänger.` };
}
export const dingVon = (z) => ({ id: z.id, name: titelKlar(z.titel) });
const PORTEN = { tun: async (dinge, an) => (await import("../../../../lib/zwilling/loesen/ausfuehren.js")).ausfuehren({ ursache: "niemand", loesung: "niemand-wahl", dinge, eingabe: an }), zurueck: async (z, getan) => (await import("../../../../lib/zwilling/loesen/ausfuehren.js")).zuruecknehmen(z, getan) };

/** Ce qui est donné, gardé tant que l'écran est ouvert. → { offen, getan, tun, zurueck, laeuft, nein, an, wahl } */
export function useBueroGeben(antwort, bild, porten = PORTEN) {
  const [getan, setGetan] = useState([]), [laeuft, setLaeuft] = useState(null), [nein, setNein] = useState(null); if (!bueroGebenAn()) return null;
  const fertig = new Set(getan.flatMap((g) => g.getan)), alle = L(bild && bild.ohneEmpfaenger), offen = alle.filter((z) => !fertig.has(z.id));
  const lauf = async (k, f) => { if (laeuft) return; setLaeuft(k); setNein(null); try { await f(); } catch { setNein("Keine Verbindung. Es wurde nichts geändert."); } setLaeuft(null); };
  return { offen, getan, laeuft, nein, wahl: werDa(antwort, bild),
    tun: (k, zeilen, an) => lauf(k, async () => { const r = await porten.tun(zeilen.map(dingVon), an); if (!r.ok) return setNein(r.text); setGetan([...getan, { nr: `${k}|${getan.length}`, an, ...r }]); if (r.nicht.length) setNein(r.nicht[0][1]); }),
    zurueck: (g) => lauf(g.nr, async () => { const r = await porten.zurueck(g.zurueck, g.getan.map((id) => ({ id }))); if (r.ok) setGetan(getan.filter((x) => x !== g)); if (!r.ok || r.nicht.length) setNein(r.text); }) };
}
/** Sous « Mein Vorschlag » : les autres chemins pour tous ces points, puis ce qui est fait. `haupt` : rien n'est proposé au-dessus, le premier devient le plein. */
export function BueroGeben1224({ g, profilName, haupt = false }) {
  if (!g || (!g.offen.length && !g.getan.length && !g.nein)) return null; const n = g.offen.length, [a, b, ...rest] = g.wahl;
  const wort = (p) => (n === 1 ? `An ${profilName(p)} geben` : `Alle ${n} an ${profilName(p)} geben`);
  return (
    <div className="bn-geben" data-buero-geben="">
      {n && a ? <><p className="bn-wer">{tt(haupt ? "Als Aufgabe geben, mit Frist morgen:" : n === 1 ? "Oder nur diesen Punkt als Aufgabe geben, mit Frist morgen:" : "Oder nur diese Punkte als Aufgabe geben, mit Frist morgen:")}</p>
        <div className="bn-wege">{[a, b].filter(Boolean).map((p, i) => <button key={p} type="button" className="v2e-knopf" data-haupt={haupt && !i ? "" : undefined} data-geste="v2-buero-geben" data-an={p} disabled={!!g.laeuft} onClick={() => g.tun(`alle|${p}`, g.offen, p)}>{tt(g.laeuft === `alle|${p}` ? "Wird gespeichert …" : wort(p))}</button>)}
          {rest.length ? <JosanWahl className="inp" aria-label={tt("Andere Abteilung")} value="" data-geste="v2-buero-geben-wahl" onChange={(e) => e.target.value && g.tun("wahl", g.offen, e.target.value)}><option value="">{tt("Andere wählen …")}</option>{rest.map((p) => <option key={p} value={p}>{tt(profilName(p))}</option>)}</JosanWahl> : null}</div></> : null}
      {g.getan.map((x) => <div key={x.nr} className="bn-v" data-gegeben={x.an} role="status"><p><b>{x.text}</b><span className="bn-wer">{x.getan.length === 1 ? tt("1 Punkt") : `${x.getan.length} ${tt("Punkte")}`}{x.namen.length ? ` · ${x.namen.slice(0, 3).join(", ")}` : ""}</span></p>{x.zurueck ? <button type="button" className="v2e-knopf" data-geste="v2-buero-geben-zurueck" disabled={!!g.laeuft} onClick={() => g.zurueck(x)}>{tt("Rückgängig")}</button> : null}</div>)}
      {g.nein ? <p role="alert">{tt(g.nein)}</p> : null}
    </div>
  );
}
/** Sur une ligne « Ohne Empfänger » : son propre bouton. */
export function BueroPunktKnopf({ g, zeilen, profilName }) {
  if (!g || !g.wahl.length) return null; const ids = new Set(zeilen.map((z) => z.id)), offen = g.offen.filter((z) => ids.has(z.id)), an = g.wahl[0], k = `punkt|${zeilen[0].id}`; if (!offen.length) return null;
  return <button type="button" className="v2e-knopf bn-klein" data-geste="v2-buero-punkt-geben" disabled={!!g.laeuft} onClick={() => g.tun(k, offen, an)}>{tt(g.laeuft === k ? "Wird gespeichert …" : `An ${profilName(an)} geben`)}</button>;
}
const A = ".v2e [data-buero-neu]";
export const BUERO_GEBEN_CSS = `
${A} .bn-geben{display:grid;gap:.5rem;padding-block:.75rem;font-size:var(--fs-md);line-height:1.3125rem;min-width:0;border-bottom:1px solid var(--linie-weich)}
${A} .bn-geben p{margin:0;overflow-wrap:anywhere}
${A} .bn-wege{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}
${A} :is(.bn-geben .v2e-knopf,.bn-klein){min-height:2.25rem;border-radius:.5rem;font-size:var(--fs-md);font-weight:600}
${A} .bn-geben .v2e-knopf[data-haupt]{background:var(--tinte);border-color:var(--tinte);color:var(--flaeche)}
${A} .bn-wege .jw.jw.jw.jw{flex:none;width:13.75rem;min-height:2.25rem;height:2.25rem;padding-block:0;border-radius:.5rem;font-size:var(--fs-md)}
${A} .bn-wege .jw.jw.jw>.jw-knopf{min-height:0;height:100%;padding-block:0}
${A} .bn-geben .bn-v{display:flex;align-items:center;justify-content:space-between;gap:1rem}
${A} .bn-geben .bn-v .v2e-knopf{flex:none;white-space:nowrap;hyphens:manual}
${A} .bn-klein{margin-top:.375rem}
${A} [data-anker="v2.buero.unterschied"]{border:0;border-top:1px solid var(--linie-weich);border-radius:0;background:none;box-shadow:none;padding:.75rem 0 0}
${A} [data-buero-text]{hyphens:manual;-webkit-hyphens:manual}
@container v2e (max-width:33.99rem){${A} .bn-wege{flex-direction:column;align-items:stretch}${A} .bn-wege .jw.jw.jw.jw{width:100%;height:auto;min-height:2.75rem;padding-block:0}${A} .bn-wege .jw.jw.jw>.jw-knopf{height:auto;min-height:2.75rem}${A} .bn-geben .bn-v{flex-direction:column;align-items:stretch;gap:.625rem}${A} :is(.bn-geben .v2e-knopf,.bn-klein){height:auto;min-height:2.75rem;padding-block:.5rem}
${A} .bn-konten{display:grid}${A} .bn-konten button{display:flex;align-items:center;justify-content:space-between;gap:.75rem;height:auto;min-height:2.75rem;padding-block:.5rem;text-align:left}}
`;
