// BANC NAVIGATEUR FAUX VERTS (DOSSIER, 19.12.2026 ; audit §5 : clé basculée = fix:dossier_audit_1219, build factice https://faux.supabase.co) — build local de la prod (boot-bank, aucun serveur réel).
// Pour chaque cas : la même lecture coupée (réponse 500) sous la clé AUS puis AN ; texte réel relevé, noms masqués.
//   PAIE_GARDE_MODUS=laden node --import paie-garde.wache.mjs fv-faelle.mjs <dist> [cas…]
import { banc, warten } from "./fv-bank-lib.mjs";

const KLAR = "fix:dossier_audit_1219";
const ZUSATZ = { "fix:kein_falsches_gruen_1219": "an", "fix:kein_falscher_null_1213": "an", "hotfix:lesbar_1215": "an", "zwilling:modul_verhalten_1213": "an", "zwilling:plan_wirkung_1213": "an", "fuhrpark:fahrzeug_akte": "an", "fuhrpark:akte_journal_1124": "an", "fuhrpark:akte_unterkunft_1124": "an", "fuhrpark:akte_wochenplan_1124": "an" };   // valeurs prod (relevé 06.02)
const WORT = new Set(["Keine", "Kein", "Woche", "Dieser", "Bereich", "Noch", "Nachrichten", "Durchführung", "Journal", "Offener", "Fall", "Plan", "Check", "Abweichung", "Leistungsnachweis", "Freigabe", "Ist", "Zeit", "Zeiten", "Rückzahlungsfälle", "Kraftstoff", "Neu", "Team", "Nachrichten"]);
const maske = (t) => String(t || "").replace(/([A-ZÄÖÜ][a-zäöüß]+) ([A-ZÄÖÜ][a-zäöüß]+)(?: \(erfunden\))?/g, (m, a, b) => (WORT.has(a) || WORT.has(b) ? m : "‹Name›")).replace(/\s+/g, " ").trim();

/** carte read_from servie : celle du monde, + valeurs prod des écrans, + la clé (AN) ou rien (AUS). */
const karteUmschreiben = (an) => (kurz, body) => {
  if (!/app_config\?select=key,value&key=in\.\(read_from/.test(kurz)) return body;
  try {
    const rows = JSON.parse(body);
    const z = rows.find((x) => x && x.key === "read_from");
    let v = z ? (typeof z.value === "string" ? JSON.parse(z.value) : z.value) || {} : {};
    v = { ...v, ...ZUSATZ }; delete v[KLAR]; if (an) v[KLAR] = "an";
    if (z) z.value = typeof z.value === "string" ? JSON.stringify(v) : v; else rows.push({ key: "read_from", value: v });
    return JSON.stringify(rows);
  } catch { return body; }
};
const klick = (s, t) => s.page.evaluate((t) => { const b = [...document.querySelectorAll("button, [role=tab], a, [data-anker]")].find((x) => (x.textContent || "").trim().startsWith(t) && x.offsetParent !== null); if (b) b.click(); return !!b; }, t);
const klickAnker = (s, a) => s.page.evaluate((a) => { const b = document.querySelector(`[data-anker="${a}"], [data-testid="${a}"]`); if (b) b.click(); return !!b; }, a);
const text = (s) => s.page.evaluate(() => document.body.innerText || "");

const FAELLE = {
  rueck: { rolle: "chefin", view: "fuel", schnitt: /state:durchfuehrung/, wege: [["anker", "kraftstoff.bereich-belege"], ["anker", "kraftstoff.reiter-rueck"]],
    gruen: [/alles sauber/], ehrlich: [/Durchführung nicht gelesen/] },
  bedarf: { rolle: "chefin", view: "fzzuord", schnitt: /state:fuelreq/, wege: [["text", "Wochenrückblick"]], bereich: "fzbedarf-rueckblick",
    gruen: [/Kraftstoff\s*0,00\s*€/i], ehrlich: [/Kraftstoff\s*nicht gelesen/i] },
  akte: { rolle: "chefin", view: "fzliste", welt: async (db) => {
      const fz = { fahrzeuge: [{ id: "fz-banc-1219", kennzeichen: "B-FV 1219", marke: "Banc", modell: "Erfunden", typ: "Bus", sitze: 8, aktiv: true }] };
      await db.query("insert into public.app_state (key, value, updated_at, version) values ($1, $2, now(), 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", ["state:fuhrpark", JSON.stringify(fz)]);
    }, view2: "fzprotokoll", schnitt: /eventlog|verlauf/, wege: [["anker", "fp.akte-verlauf"], ["anker", "fp.akte-reiter-journal"]], nachlauf: 8000,
    gruen: [/Journal \(0\)/i, /^Keine Einträge$/m], ehrlich: [/Journal \(—\)/i, /Journal \(mind\./i] },
  woche: { rolle: "mitarbeiter", view: "-", schnitt: /plan_woche_lesen/, wege: [["anker", "ma-tab-tank"]], nachlauf: 15000,
    gruen: [/Keine Woche im Plan/], ehrlich: [/Dieser Bereich konnte nicht geladen werden/] },
  neu: { rolle: "mitarbeiter", mobil: false, view: "-", schnitt: /chat:konv:b_/, wege: [["anker", "ma-tab-heute"]], nachlauf: 15000, bereich: "heute.neu-in-team",
    gruen: [/Noch keine Nachrichten/], ehrlich: [/Nachrichten nicht gelesen/] },
  zeitbefund: { rolle: "chefin", view: "durchfuehrung", schnitt: /sonstige_antraege/, wege: [["text", "🕐 Zeiterfassung"]], nachlauf: 12000,
    gruen: [/Keine Abweichung zwischen Plan, Präsenz und Ist-Zeit/, /✓ \d+ Ist-Zeit/], ehrlich: [/Check-in oder Leistungsnachweis nicht gelesen/] },
};

const b = await banc({ dist: process.argv[2] });
const wahl = process.argv.slice(3);
let rot = 0;
try {
  for (const [name, f] of Object.entries(FAELLE)) {
    if (wahl.length && !wahl.includes(name)) continue;
    if (f.welt) await f.welt(b.db);
    for (const an of [false, true]) {
      const s = await b.sitzung(f.rolle, { schneiden: (k, body) => f.schnitt.test(k) || f.schnitt.test(body), umschreiben: karteUmschreiben(an), mobil: f.mobil != null ? f.mobil : f.rolle === "mitarbeiter" });
      if (f.view !== "-") await s.oeffnen(f.view2 || f.view);
      await warten(4000);
      const weg = [];
      for (const [art, z] of f.wege) { weg.push(`${z}:${art === "text" ? await klick(s, z) : await klickAnker(s, z)}`); await warten(3000); }
      if (f.nachlauf) await warten(f.nachlauf);
      const t = f.bereich ? await s.page.evaluate((a) => [...document.querySelectorAll(`[data-anker="${a}"]`)].map((e) => e.innerText).join("\n") || "(bereich absent)", f.bereich) : await text(s);
      const g = f.gruen.filter((r) => r.test(t)).map(String), e = f.ehrlich.filter((r) => r.test(t)).map(String);
      const zeilen = t.split("\n").filter((l) => [...f.gruen, ...f.ehrlich].some((r) => r.test(l))).map(maske).slice(0, 4);
      console.log(`${name} · ${f.rolle} · clé ${an ? "AN " : "AUS"} · coupé ${s.geschnitten.length} · chemin ${weg.join(" ")} · vert ${g.length ? g.join(",") : "—"} · honnête ${e.length ? e.join(",") : "—"} · « ${zeilen.join(" ‖ ")} »`);
      if (process.env.FV_DEBUG) console.log("   knöpfe : " + (await s.page.evaluate(() => [...document.querySelectorAll("button, [role=tab], [data-anker]")].filter((x) => x.offsetParent !== null).map((x) => (x.getAttribute("data-anker") || "") + "=" + (x.textContent || "").trim().slice(0, 25)).filter((x) => /rueck|Rück|bereich|seg|Bedarf|akte|Journal|reiter/i.test(x)).slice(0, 30).join(" | "))));
      if (process.env.FV_DEBUG && f.bereich) console.log("   bereich : " + maske(t).slice(0, 700));
      if (process.env.FV_DEBUG && !f.bereich) console.log("   écran : " + maske(t.split("\n").filter((l) => /gelesen|Kraftstoff|Rückzahl|Journal|Bedarf|Fehler|nicht|FAHRZEUGE|€/i.test(l)).slice(0, 12).join(" ‖ ")).slice(0, 900));
      if (an && g.length) rot++;
      await s.zu();
    }
  }
} finally { await b.zu(); }
console.log(rot ? `ROUGE : ${rot} cas montre encore un vert sous la clé AN` : "fin");
process.exit(rot ? 1 : 0);
