// C2-PLAN-QUELLEN 1222 — dans l'app montée (base inventée) : combien de signaux et d'Abläufe ont leur fiche dans la ville, et ce qu'un mot du code y montre encore.
//   node scripts/c2-plan-heute/app-zaehlen.mjs --karte <tsv> --dist <dir> [--an k,…] [--bild <png>]      code 1 si une fiche manque
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, v = null) => { const i = process.argv.indexOf("--" + n); return i < 0 ? v : process.argv[i + 1]; };
const b = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: (arg("an") || "").split(",").filter(Boolean), ohne: [], bauen: false });
const s = await b.sitzung({ breite: 1440 }); await s.page.waitForTimeout(4000);
const r = await s.page.evaluate(() => { const H = window.PL_APP && window.PL_APP.heute, A = window.PlanspielAdapter, Z = window.ZS; if (!H) return { aus: true };
  const ids = [...A.signale().map((x) => `sig.${x.typ}`), ...A.ablaeufe().map((x) => `abl.${x.id}`), ...H.lohn.map((x) => `abl.${x.id}`)];
  const info = (id) => { for (const l of Z.SCHICHTEN) { const i = l.info && l.info(id); if (i) return i; } return null; };
  return { signale: A.signale().length, ablaeufe: A.ablaeufe().length + H.lohn.length, ohneFiche: ids.filter((x) => !(info(x) || {}).name), mitarbeiter: H.vonProfil("mitarbeiter").length, signaleMitarbeiter: H.signaleFuer("mitarbeiter").length, tuev: (A.ablaeufe().find((x) => x.id === "D5.fuhrpark.tuevFrist") || { schritte: [] }).schritte.map((x) => x.titel) }; });
console.log(JSON.stringify(r)); if (arg("bild")) await s.page.screenshot({ path: arg("bild") });
console.log("Seitenfehler:", s.konsole.filter((x) => /pageerror/.test(x)).length); await s.zu(); process.exit(r.aus || (r.ohneFiche || []).length ? 1 : 0);
