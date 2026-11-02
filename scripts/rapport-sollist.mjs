// ============================================================
//  RAPPORT SOLL / IST — un tableau par scénario.
//  Sortie : docs/RAPPORT-SOLLIST.md + affichage console.
//  Chaque ligne = un module, sa valeur attendue, sa valeur mesurée,
//  et le verdict. C'est la preuve, pas le résumé.
// ============================================================
import { MEM, setDemo } from "../src/lib/storage.js";
import { setBestaetigungsTor } from "../src/lib/woche.js";
import { radiographie, bauWoche, vergleiche, MONTAG } from "../src/__tests__/_radiographie.js";
import { _resetDemo } from "../src/modules/notifications/repository.js";

const reset = () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setBestaetigungsTor(null);
  _resetDemo && _resetDemo();
};

const MODULE_LABEL = {
  einsatzplanung: "Einsatzplanung", verwaltung: "Verwaltung",
  bestaetigung: "Bestätigung", durchfuehrung: "Durchführung", lohn: "Lohn",
  ln: "LN", rechnung: "Rechnung", projekte: "Projekte", abschluss: "Abschluss",
  material: "Material", fahrgemeinschaft: "Fahrgemeinschaft", chat: "Chat",
  sync: "Synchronisation",
};

const V = (x) => JSON.stringify(x);

/** Un scénario : { id, titel, akt, week, ctx, soll } */
export async function rapport(sz) {
  reset();
  const ist = await radiographie(sz.week, sz.ctx || {});
  const ecarts = vergleiche(sz.soll, ist);
  const zeilen = [];
  for (const [modul, felder] of Object.entries(sz.soll)) {
    for (const [feld, sollWert] of Object.entries(felder)) {
      const istWert = ((ist || {})[modul] || {})[feld];
      const ok = V(sollWert) === V(istWert);
      zeilen.push({ modul: MODULE_LABEL[modul] || modul, feld,
        soll: V(sollWert), ist: V(istWert), ok });
    }
  }
  return { ...sz, zeilen, ecarts, ist };
}

export function alsMarkdown(r) {
  const out = [];
  out.push(`### ${r.id} — ${r.titel}`);
  out.push("");
  out.push(`**Acte :** ${r.akt}`);
  out.push("");
  out.push("| Module | Ce qui est mesuré | SOLL | IST | |");
  out.push("|---|---|---|---|---|");
  for (const z of r.zeilen)
    out.push(`| ${z.modul} | ${z.feld} | \`${z.soll}\` | \`${z.ist}\` | ${z.ok ? "✅" : "❌"} |`);
  out.push("");
  out.push(r.ecarts.length
    ? `**ÉCART :** ${r.ecarts.join(" · ")}`
    : `**Verdict : PASS** — ${r.zeilen.length} points contrôlés, aucun écart.`);
  out.push("");
  return out.join("\n");
}

export function alsKonsole(r) {
  const L = (s, n) => String(s).padEnd(n).slice(0, n);
  const out = [`\n${r.id} — ${r.titel}`, `   Acte : ${r.akt}`,
    `   ${L("MODULE", 17)}${L("MESURE", 16)}${L("SOLL", 22)}${L("IST", 22)}`];
  for (const z of r.zeilen)
    out.push(`   ${L(z.modul, 17)}${L(z.feld, 16)}${L(z.soll, 22)}${L(z.ist, 22)}${z.ok ? "OK" : "<<< ECART"}`);
  out.push(r.ecarts.length ? `   >>> ECART : ${r.ecarts.join(" | ")}`
    : `   VERDICT : PASS (${r.zeilen.length} points)`);
  return out.join("\n");
}

export { bauWoche, MONTAG };
