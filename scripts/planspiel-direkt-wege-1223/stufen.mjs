// C4-ABNAHME-3 · 23.12.2026 — chaque cas de la ville et ses étapes (davor, jetzt, offen). KARTE=<clés.tsv> node …/stufen.mjs <dist>
import { appStarten, inDerApp, sichtbareStadt } from "./in-der-app.mjs";
const bank = await appStarten(process.argv[2], process.env.KARTE), A = await inDerApp(bank, 1440, "chefin"), p = A.s.page; console.log("voll nach", A.voll);
const l = await (await sichtbareStadt(p)).evaluate(() => REST.f.map((x) => ({ n: x.n, ti: x.ti, sig: x.sig, wer: x.wer, z: x.z, ab: x.ab ?? x.abl ?? null, keys: Object.keys(x).join(",") }))); console.log(l[0] && l[0].keys); for (const x of l) console.log(JSON.stringify({ ...x, keys: undefined }).slice(0, 900));
await A.s.zu(); await bank.zu(); process.exit(0);
