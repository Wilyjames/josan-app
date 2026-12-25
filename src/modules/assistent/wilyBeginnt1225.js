// WILY FÄNGT AN (S5, 25.12.2026 ; DOSSIER-SMART-1225.md, V8 ; Schlüssel `zwilling:dossier_1225`) : welche Zeilen der Lage fertig vorbereitet sind, gelesen aus der Liste, die die App schon hält. Keine Lesung, nichts wird geschrieben außer « Später, heute nicht noch einmal ».
import { berlinTag } from "../../lib/dates.js"; import { ansichtenVon } from "../../lib/roles.js"; import { machbarLesen, werJetzt, wissenLesen } from "../../lib/zwilling/loesen/ausfuehren.js";
import { lageListe, lageStart, orteText } from "../smart/lageListe.js"; import { geraeteSpeicher } from "../smart/speicher.js";
import { loesenVon } from "../zwillingNeu/kern/loesen1225.js"; import { kurzTitel } from "../zwillingNeu/kern/zeile.js";
import { fertige, wilyBeginnt } from "./dossierGespraech1225.js";

const FACH = (drole) => `wily_beginnt_1225:${drole}`;
export function heuteNichtMehr(drole, { jetzt = new Date(), speicher = geraeteSpeicher() } = {}) { try { speicher.setItem(FACH(drole), berlinTag(jetzt)); } catch { /* der Speicher ist zu : dann fragt Wily beim nächsten Öffnen wieder */ } }
/** → { f } · { warten: true } : die Lage ist noch nicht gelesen, oder (noch) nichts ist fertig · null : heute schon verschoben. Vor dem Satz wird gelesen, was wirklich geht (ausfuehren.js#machbarLesen) : « fertig » heißt, der Druck gelingt. */
export async function beginnt(drole, { jetzt = new Date(), speicher = geraeteSpeicher(), wer = werJetzt(), liste = null, loesen = loesenVon, lesen = { wissen: wissenLesen, machbar: machbarLesen } } = {}) {
  if (!drole || drole === "mitarbeiter" || (wer.drole && wer.drole !== drole)) return null; try { if (speicher.getItem(FACH(drole)) === berlinTag(jetzt)) return null; } catch { /* s. o. */ }
  const l = liste || lageListe({ drole, jetzt: jetzt.getTime(), speicher }); if (!l || !l.gelesen) return { warten: true };
  const reihe = lageStart(l, jetzt.getTime()).flatMap((g) => g.ursachen), eigen = (u) => u.eintraege.every((e) => e.meins !== false), ganzOben = /^(?:master|chefin)$/u.test(drole), rang = (u) => (eigen(u) ? 0 : 2) + (u.vorn ? 0 : 1);   // zuerst, was bei der Person selbst liegt ; die Geschäftsführung darf auch das der anderen lösen
  const zeilen = reihe.filter((u) => ganzOben || eigen(u)).sort((a, b) => rang(a) - rang(b)).slice(0, 20).map((u) => {
    const x = loesen(u.eintraege, wer); if (!x || !x.eigen) return null; const ort = orteText(u.eintraege), t = kurzTitel(u.eintraege[0]); return { titel: ort && !t.includes(ort) ? `${t} · ${ort}` : t, ort, ursache: x.ursache, dinge: x.dinge };
  }).filter((z) => z && fertige([z], wer).length);
  const da = [];
  for (const z of zeilen) { if (da.length >= 3) break; let geht = null; try { await lesen.wissen({ ursache: z.ursache, dinge: z.dinge, wer }); geht = await lesen.machbar({ ursache: z.ursache, dinge: z.dinge, wer }); } catch { continue; } const neu = fertige([...da.map((x) => x.z), { ...z, geht }], wer); if (neu.length > da.length) da.push({ z: { ...z, geht } }); }
  const f = wilyBeginnt(fertige(da.map((x) => x.z), wer)); if (!f) return { warten: true }; const plan = (ansichtenVon(drole) || []).includes("plan");
  return { f: plan ? { ...f, vorschlaege: [...f.vorschlaege, { text: "Wer ist heute im Einsatz?", frage: "Wer ist heute im Einsatz?" }] } : f };
}
