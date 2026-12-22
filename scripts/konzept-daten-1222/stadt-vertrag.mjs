// ============================================================
//  I.15c (C2-PS-KONZEPT-ENTSCHEIDUNG-2, 22.12.2026) — le contrat DANS LA VILLE, dans l'app montée (banc C2-PLAN-ABNAHME : base et
//  semaine INVENTÉES), de vrais clics :
//   Geschäftsführung 1440 : Baustellen › projet › « Vertrag » : vide → Priorität 1 (liste, Ja), relue ; Rückgängig ; de nouveau 1, feste
//     Bestellung ; Stand du Los L2 ; puis « Wenn? » : des personnes manquent, la carte nomme le contrat de ce qui reste ungedeckt.
//   Geschäftsführung 390 : les mêmes valeurs, relues de la base. Teamleiter : voit, ne règle pas. Clé AUS : rien, aucune requête.
//   Gedächtnis (AU-6.8) : deux refus avec motif, retrouvés dans une session neuve. --nur aus|auftrag|klein|gedaechtnis : une partie.
//   Neuer Auftrag 1440 et 390 (AU-6.20) : les deux sens sur la même commande, sans aucune écriture.
//  node scripts/konzept-daten-1222/stadt-vertrag.mjs <CLES-PROD….tsv> <dossier> [--dist <build>] [--skala 2]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";

const arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; };
const [karte, aus] = process.argv.slice(2).map((x) => path.resolve(x)); fs.mkdirSync(aus, { recursive: true });
const K = "planspiel:konzept_auftrag_daten_1222", AN = ["planspiel:plan_konzept_1222", "planspiel:wenn_simulation_1221", "planspiel:wenn_eins_1222", "planspiel:wenn_eins_optionen_1222", "planspiel:ville_entscheidungen_1222"];
const bank = await bankStarten({ karte, an: [...AN, K], dist: arg("dist") && path.resolve(arg("dist")) });
const ZEILEN = []; let rot = 0;
const sagt = (wo, name, gut, text = "") => { if (!gut) rot += 1; ZEILEN.push(`${gut ? "ok   " : "ROUGE"} ${wo} · ${name}${text ? ` : ${String(text).replace(/\s+/g, " ").slice(0, 300)}` : ""}`); console.log(ZEILEN.at(-1)); };
const unsere = (s) => s.rufe.filter(([, p]) => /projekt_auftrag|v2_los_stand|konzept_auftrag_je_projekt/.test(p)), schreib = (s) => unsere(s).filter(([m, p]) => m !== "GET" && !/\/rpc\//.test(p));

async function lauf(wo, o, was) {
  const s = await bank.sitzung({ skala: Number(arg("skala") || 1), ...o }), p = s.page; p.setDefaultTimeout(120000);   // machine chargée : la ville entière se calcule
  s.b = (n) => s.bild(path.join(aus, `vertrag-${n}-${o.breite}.png`));
  s.t = async (sel) => { const e = p.locator(sel).first(); return (await e.count()) ? (await e.innerText()).replace(/\s+/g, " ") : ""; };
  s.projekt = async (name = "Projekt Übung Eins") => { await p.evaluate(() => window.PL_SEITE.frage("baustellen", true)); await p.waitForSelector("[data-p22-dinge] .pdg-name", { timeout: 180000 }); await p.locator("[data-p22-dinge] .pdg-name").filter({ hasText: name }).first().click(); await p.waitForSelector("[data-p22-dinge] .pdg-kette", { timeout: 90000 }); await s.ruhig(); await p.waitForTimeout(300); };
  s.ja = async (wo2 = "[data-vertrag]") => { await p.waitForSelector(`${wo2} [data-hand="liste"]`, { timeout: 90000 }); await p.waitForTimeout(200); const satz = await s.t(`${wo2} [data-hand-pas]`); await p.click(`${wo2} [data-hand-ja]`); await p.waitForSelector(`${wo2} :is([data-hand="ganz"], [data-hand="nichts"], [data-hand="teilweise"])`, { timeout: 90000 }); await s.ruhig(); return satz; };
  s.da = (sel) => p.waitForSelector(sel, { timeout: 60000 }).then(() => true, () => false);   // la fiche relit la base après chaque geste
  try { if (s.griff) throw new Error(s.griff); await was(s, p); } catch (e) { sagt(wo, "interrompu", false, e && e.stack); await s.b(`abbruch-${o.drole}`).catch(() => {}); }
  const fehler = s.konsole.filter((x) => /pageerror/.test(x)); sagt(wo, "aucune erreur de page", !fehler.length, fehler.join(" | "));
  const breit = await p.evaluate(() => [...document.querySelectorAll("[data-p22-dinge]")].map((e) => e.scrollWidth - e.clientWidth)).catch(() => []); sagt(wo, "rien ne déborde", breit.every((x) => x <= 1), breit.join());
  await s.zu();
}

const nur = arg("nur") || "";
if (!nur || nur === "aus") {
  await bank.kartePosen(AN, [K]);
  await lauf("Clé AUS", { drole: "chefin", breite: 1440 }, async (s, p) => { await s.projekt(); sagt("Clé AUS", "aucun bloc, aucune requête", !(await p.locator("[data-vertrag], [data-lose]").count()) && !unsere(s).length, unsere(s).join(" ")); });
  await bank.kartePosen([...AN, K], []);
}
if (!["auftrag", "klein", "gedaechtnis"].includes(nur)) await lauf("Geschäftsführung 1440", { drole: "chefin", breite: 1440 }, async (s, p) => {
  const W = "Geschäftsführung 1440"; await s.projekt();
  await p.waitForSelector('[data-vertrag="gelesen"]', { timeout: 90000 });
  sagt(W, "vide au départ : « nicht hinterlegt »", /Art des Auftrags nicht hinterlegt/.test(await s.t("[data-vertrag]")) && /Vertragspriorität nicht hinterlegt/.test(await s.t("[data-vertrag]")), await s.t("[data-vertrag]"));
  await p.click('[data-prio-wahl="1"]'); await p.waitForSelector('[data-hand="liste"]'); await p.waitForTimeout(300);
  sagt(W, "avant le Ja, rien n'est écrit", schreib(s).length === 0); await p.locator("[data-vertrag]").scrollIntoViewIfNeeded(); await s.b("1-liste");
  const satz = await s.ja(); sagt(W, "le Ja écrit une fois, la fiche relit", schreib(s).length === 1 && (await s.da('[data-vertrag-prioritaet="1"]')), satz); await s.b("2-erledigt");
  await p.getByRole("button", { name: "Rückgängig", exact: true }).click(); sagt(W, "Rückgängig rend l'état d'avant", await s.da('[data-vertrag-prioritaet=""]'));
  await p.locator("[data-vertrag]").getByRole("button", { name: "Schließen" }).last().click().catch(() => {});
  await p.click('[data-prio-wahl="1"]'); await s.ja(); await s.da('[data-vertrag-prioritaet="1"]'); await p.click('[data-art-wahl="fest"]'); await s.ja(); await s.da('[data-vertrag-art="fest"]');
  sagt(W, "les deux valeurs tiennent ensemble", /feste Bestellung.*Priorität 1/.test(await s.t("[data-vertrag]")));
  await p.locator("[data-lose] summary").click(); await p.click('[data-los-zeile="L2"]'); await p.click('[data-los-wahl="in_arbeit"]'); const l = await s.ja("[data-lose]");
  sagt(W, "Stand du Los L2 réglé et relu", await s.da('[data-los-zeile="L2"][data-los-stand="in_arbeit"]'), l); await p.locator("[data-lose]").scrollIntoViewIfNeeded(); await s.b("3-lose");
  const db = (await bank.db.query("select a.projekt_kv_id, a.auftragsart, a.vertragsprioritaet, (select stand from public.v2_los_stand where los = 'L2') los from public.projekt_auftrag a")).rows; sagt(W, "la base", JSON.stringify(db) === JSON.stringify([{ projekt_kv_id: "pa-pj-1", auftragsart: "fest", vertragsprioritaet: 1, los: "in_arbeit" }]), JSON.stringify(db));
  // « Wenn? » : des personnes manquent jusqu'à ce qu'une Schicht reste ouverte et que la ville offre un choix
  await p.click('[data-frage="wenn"]'); await p.waitForSelector('[data-we-frage="person"]', { timeout: 40000 }); await p.click('[data-we-frage="person"]'); await p.waitForSelector("[data-we-wahl] .we-z");
  let karteText = "", n = 0; const zahl = await p.locator("[data-we-wahl] .we-z").count();
  for (let i = 0; i < Math.min(zahl, 14) && !/feste Bestellung, Priorität 1/.test(karteText); i += 1) {
    await p.locator("[data-we-wahl] .we-z").nth(i).click(); n += 1; await p.waitForSelector("[data-wo]", { timeout: 60000 });
    await p.waitForFunction(() => { const e = document.querySelector("[data-wo]"); return e && !/werden durchgerechnet/.test(e.innerText); }, null, { timeout: 60000 }); await p.waitForTimeout(200);
    karteText = (await p.locator("[data-wo-vertrag]").allInnerTexts()).join(" | ");
  }
  sagt(W, `« Wenn? » (${n} personnes) : la carte nomme le contrat touché, la règle est dite`, /feste Bestellung, Priorität 1/.test(karteText) && /schützt der Zwilling den wichtigeren Vertrag/.test(await s.t("[data-wo]")), karteText || (await s.t("[data-wo]")));
  await p.evaluate(() => { const e = document.querySelector("[data-wo]"); if (e) e.scrollIntoView({ block: "start" }); }); await p.waitForTimeout(300); await s.b("4-wenn");
  sagt(W, "« Wenn? » n'écrit rien", schreib(s).length === 5, schreib(s).map((x) => x.slice(0, 2).join(" ")).join(", "));
});
if (!nur || nur === "klein") {
  await lauf("Geschäftsführung 390", { drole: "chefin", breite: 390 }, async (s, p) => { await s.projekt(); await p.waitForSelector('[data-vertrag="gelesen"]', { timeout: 180000 }); sagt("Geschäftsführung 390", "relu de la base", /feste Bestellung.*Priorität 1/.test(await s.t("[data-vertrag]")), await s.t("[data-vertrag]")); await p.locator("[data-vertrag]").scrollIntoViewIfNeeded(); await s.b("5-fiche"); });
  await lauf("Teamleiter 1440", { drole: "teamleiter", breite: 1440 }, async (s, p) => { await s.projekt("Beispielhausen Bf"); await p.waitForSelector('[data-vertrag="gelesen"]', { timeout: 180000 }); sagt("Teamleiter 1440", "voit, sans bouton ni Lose", /feste Bestellung/.test(await s.t("[data-vertrag]")) && !(await p.locator("[data-vertrag] button, [data-lose]").count()), await s.t("[data-vertrag]")); });
}
// AU-6.20 (audit du Chef) : la même commande dans les deux sens, dans l'app montée ; aucune écriture du début à la fin (AU-6.11)
async function auftrag(breite) {
  const W = `Neuer Auftrag ${breite}`;
  await lauf(W, { drole: "chefin", breite }, async (s, p) => {
    // l'app écrit d'elle-même ses propres traces (lecture des comptes, présence, réglages d'écran) : chaque écriture pendant l'exercice est nommée
    // écriture = toute requête hors GET sur une table, ou une porte /rpc/ dont le nom écrit ; le pouls du Kompass (l'app l'envoie toute seule, exercice ou non) est nommé à part
    const POULS = /\/rpc\/(zwilling_fakten_melden|zwilling_messung_[a-z_]+)$/, SCHREIBT = /\/rpc\/[a-z0-9_]*(setzen|schreiben|speichern|anhaengen|anlegen|aendern|loeschen|entfernen|senden|buchen|melden|merken|uebernehmen|entscheiden|erledigen|zuordnen|belegen|freigeben|stornieren)/;
    const LESEN = (x) => POULS.test(x.pfad) || (/admin-accounts/.test(x.pfad) && /"action":"list"/.test(x.body)) || (/\/rpc\//.test(x.pfad) && !SCHREIBT.test(x.pfad));
    await p.waitForTimeout(30000); await s.ruhig(20000);   // les automates de l'app au démarrage (ex. Mahnung d'un Tankbeleg) finissent d'abord
    const nah = () => s.schreiben.filter((x) => !LESEN(x)), vorher = nah().length;
    await p.evaluate(() => window.PL_SEITE.frage("ueberblick", true)); const auf = (k) => p.evaluate((x) => { const d = document.querySelector(`[data-k10-auf="${x}"]`); if (d && !d.open) d.open = true; }, k);
    await p.waitForSelector('[data-k10-auf="e:auftrag"]'); await auf("e:auftrag"); await p.waitForSelector('[data-k10-tat="a:rechnen"]');
    const mehr = p.locator('[data-k10-tat^="a:mehr:"]').first(); for (let i = 0; i < 4; i += 1) await mehr.click();   // plus de monde que l'entreprise n'en a de libre ce jour-là
    const tag = p.locator('[data-k10-tat^="a:fest:2"]').first(); const wann = (await tag.innerText()).trim(); await tag.click(); await p.click('[data-k10-tat="a:art:angefragt"]'); await p.click('[data-k10-tat="a:prio:2"]'); await p.click('[data-k10-tat="a:rechnen"]');
    await p.waitForSelector('[data-k10-weg="b"]', { timeout: 240000 }); const a = await s.t('[data-k10-weg="a"]'), b = await s.t('[data-k10-weg="b"]');
    sagt(W, `le ${wann} : A garde l'équipe, B garde la date`, /Team behalten/.test(a) && /Termin behalten/.test(b)); sagt(W, "A", /Kleinste Änderung/.test(a), a); sagt(W, "B : première contrainte et plus petit changement", /Kleinste Änderung/.test(b), b);
    sagt(W, "Art et Priorität dites, rien d'enregistré", /Art: angefragt\. Priorität 2.*nichts wird gespeichert/.test(await s.t("[data-k10]")));
    await p.evaluate(() => document.querySelector('[data-k10-weg="a"]').scrollIntoView({ block: "start" })); await p.waitForTimeout(300); await s.b("5-zwei-wege"); await p.locator('[data-k10-weg="a"]').first().screenshot({ path: path.join(aus, `weg-a-${breite}.png`) }).catch(() => {}); await p.locator('[data-k10-weg="b"]').first().screenshot({ path: path.join(aus, `weg-b-${breite}.png`) }).catch(() => {});
    const breit = await p.evaluate(() => [...document.querySelectorAll("[data-k10]")].map((e) => e.scrollWidth - e.clientWidth)); sagt(W, "le bloc ne déborde pas", breit.every((x) => x <= 1), breit.join());
    const neu = nah().slice(vorher); sagt(W, "aucune écriture pendant l'exercice", !neu.length, neu.map((x) => `${x.methode} ${x.pfad} ${x.body.slice(0, 160)}`).join(" | "));
  });
}
// AU-6.8 : la même possibilité refusée deux fois avec un motif ; la troisième fois, dans une session neuve, la ville le dit avec la situation d'alors
const wennErster = async (s, p) => {
  await p.click('[data-frage="wenn"]'); await p.waitForSelector('[data-we-frage="person"]'); await p.click('[data-we-frage="person"]'); await p.waitForSelector("[data-we-wahl] .we-z"); await p.locator("[data-we-wahl] .we-z").first().click();
  await p.waitForSelector("[data-wh-gedaechtnis]:not([data-wh-gedaechtnis=liest])"); await p.waitForFunction(() => !/werden durchgerechnet/.test((document.querySelector("[data-wo]") || {}).innerText || ""));
};
const nein = async (s, p, grund) => { await p.click("[data-wh-nein]"); await p.click(`[data-wh-grund-wahl="${grund}"]`); await p.click("[data-wh-nein-ja]"); return s.da("[data-wh-abgelehnt]"); };
if (!nur || nur === "gedaechtnis") {
  for (const [i, grund] of ["weg", "kunde"].entries()) await lauf(`Ablehnen ${i + 1}`, { drole: "chefin", breite: 1440 }, async (s, p) => { await wennErster(s, p); sagt(`Ablehnen ${i + 1}`, "avec un motif, noté au Verlauf", await nein(s, p, grund), await s.t("[data-wh-gedaechtnis]")); await p.waitForTimeout(3000); });
  for (const breite of [1440, 390]) await lauf(`Gedächtnis ${breite}`, { drole: "chefin", breite }, async (s, p) => { await wennErster(s, p); await p.locator("[data-wh-gedaechtnis] summary").first().click().catch(() => {}); const t = await s.t("[data-wh-gedaechtnis]");
    sagt(`Gedächtnis ${breite}`, "deux refus retrouvés, motifs et situation d'alors, aucune règle", /schon 2-mal abgelehnt/.test(t) && /Weg ist zu weit/.test(t) && /Der Kunde will das nicht/.test(t) && /Damals .* ungedeckt/.test(t) && /Von selbst ändert sich nichts/.test(t), t); await p.evaluate(() => document.querySelector("[data-wh-gedaechtnis]").scrollIntoView({ block: "start" })); await p.waitForTimeout(300); await s.b("6-gedaechtnis"); });
}
if (!nur || nur === "auftrag") { await auftrag(1440); await auftrag(390); }
await bank.zu(); fs.writeFileSync(path.join(aus, "stadt-vertrag.txt"), ZEILEN.join("\n") + "\n"); console.log(rot ? `ROUGE : ${rot}` : "VERT"); process.exit(rot ? 1 : 0);
