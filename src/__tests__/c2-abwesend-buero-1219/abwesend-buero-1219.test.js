// I150e · C2-ABWESEND-BUERO (COORDINATION 2, 19.12.2026) — règle du Chef : JAMAIS de motif d'absence à l'écran, seulement
// « abwesend », aucun compteur par motif, pour TOUS les profils. Clé fix:assistent_ma_abwesend_1219 (AUS) — domaines
// « Abwesenheiten » et « Meine Anträge » de src/lib/assistent/wissen/gruppe-betrieb.js (Disposition = einsatzleiter,
// teamleiter ; GF = chefin ; master ; et le compte Mitarbeiter, drole null).
//   AUS (absente, "aus", "AUS", "", false) : chaque réponse = aus-gold.json, relevé sur le code d'AVANT le correctif, à l'octet ;
//   S5, 24.12.2026 : les cinq « Was kannst du? » seuls renouvelés (Wily se présente en une phrase, hilfe1224.js) ; les 97 autres réponses à l'octet ;
//   AN : 0 motif (Urlaub, Krank…, Krankmeldung), « abwesend » dit, les noms restent pour le bureau (il planifie avec) ;
//   le Mitarbeiter ne voit jamais l'absence d'un autre (ni sous AUS, ni sous AN).
//   24.12 : référence accordée — l'assistant se nomme Wily. Seule différence, lue réponse par réponse : « Ich bin Wily. » en tête des 6 réponses d'aide
//   (« Was kannst du? », une par profil) ; les 96 autres à l'octet.
// Monde : ./monde.js (recopié du banc I151c). Aucun fichier de paie n'est lu ni importé ici.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterAll } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { wissenStellen } from "../../lib/assistent/wissen/stellen.js";
import { welt, verstoesse, SELBST } from "./monde.js";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const GOLD = path.join(HIER, "aus-gold.json");
const SCHALTER = "fix:assistent_ma_abwesend_1219";
const JOSAN = ["josan:wissen_voll_1213", "josan:wissen_kette_1213", "josan:katalog_ziel_1214"];
afterAll(() => schalterLeserSetzen(null));
const setzen = (wert) => schalterLeserSetzen(() => ({ ...Object.fromEntries(JOSAN.map((k) => [k, "an"])), ...(wert === undefined ? {} : { [SCHALTER]: wert }) }));
const lesbar = (r) => !r ? "" : [r.refus && r.refus.text, r.antwort && r.antwort.kopf, ...((r.antwort && r.antwort.zeilen) || []).map((z) => z && z.text),
  r.antwort && r.antwort.grenze, r.antwort && r.antwort.quelle].filter(Boolean).join("\n");
export const FRAGEN = Object.freeze(["Wer ist heute abwesend?", "Wer ist abwesend?", "Welche Urlaubsanträge sind offen?", "Wer hat Urlaub?",
  "Wie viele sind krank?", "Wer ist krank?", "Abwesenheiten", "Wer ist nächste Woche abwesend?", "Wann hat jemand Urlaub?", "Wie steht mein Antrag?",
  "Ist mein Urlaub genehmigt?", "Ist meine Krankmeldung angekommen?", "Welche Anträge sind offen?", "Was ist offen?", "Wer arbeitet heute?",
  "Wie sieht der Wochenplan aus?", "Was kannst du?"]);
export const PROFILE = Object.freeze({
  chefin: { drole: "chefin", person: { name: "Gabi Chef" } },
  einsatzleiter: { drole: "einsatzleiter", person: { name: "Dieter Dispo" } },
  teamleiter: { drole: "teamleiter", person: { name: "Tina Team" } },
  master: { drole: "master", person: { name: "Max Admin" } },
  chefin_als_anna: { drole: "chefin", person: { name: SELBST.name, maId: SELBST.id } },
  mitarbeiter: { drole: null, person: { name: SELBST.name, maId: SELBST.id } },
});
export function alleAntworten(wert) {
  setzen(wert);
  const out = {};
  for (const [pn, k] of Object.entries(PROFILE)) for (const f of FRAGEN) out[`${pn} · ${f}`] = lesbar(wissenStellen(f, k, welt()));
  return out;
}
if (process.env.I150E_GOLD === "schreiben") fs.writeFileSync(GOLD, JSON.stringify(alleAntworten(undefined), null, 1) + "\n");

describe("I150e · assistant — clé AUS : les réponses d'avant, à l'octet", () => {
  const gold = JSON.parse(fs.readFileSync(GOLD, "utf8"));
  for (const [name, wert] of [["absente", undefined], ['"aus"', "aus"], ['"AUS"', "AUS"], ['""', ""], ["false", false]]) {
    it(`clé ${name} : ${Object.keys(gold).length} réponses = aus-gold.json`, () => expect(alleAntworten(wert)).toEqual(gold));
  }
  it("contre-épreuve : sous AUS, le détecteur mord (le bureau lit Urlaub / krank / Krankmeldungen)", () => {
    const m = Object.values(JSON.parse(fs.readFileSync(GOLD, "utf8"))).map((t) => verstoesse(t).motif).filter(Boolean).flat();
    expect(m.some((x) => /^Urlaub/.test(x))).toBe(true);
    expect(m.some((x) => /^[Kk]rank/.test(x))).toBe(true);
  });
});

describe("I150e · assistant — clé AN : « abwesend » seulement, aucun compteur par motif", () => {
  it("0 motif, pour chaque profil et chaque question", () => {
    const an = alleAntworten("an");
    const fehler = Object.entries(an).filter(([, t]) => verstoesse(t).motif).map(([k, t]) => `${k} → ${verstoesse(t).motif.join(",")}`);
    expect(fehler).toEqual([]);
  });
  it("le bureau voit qui est absent, et quand — dit « abwesend »", () => {
    const an = alleAntworten("an");
    for (const pn of ["chefin", "einsatzleiter"]) {
      expect(an[`${pn} · Wer ist heute abwesend?`]).toBe("Mittwoch, 16.12.: 2 Personen abwesend.\nBruno Fremd: abwesend 16.12.–18.12.\nAnna Selbst: abwesend 16.12.\nAbwesenheiten nenne ich ohne Grund.\nAnträge (Abwesenheiten)");
      expect(an[`${pn} · Abwesenheiten`]).toMatch(/^Abwesenheiten: 1 Antrag offen\.\nAbwesend: Anna Selbst, 21\.12\.–22\.12\. \(/);
    }
  });
  it("aucun compteur par motif : ni « Krankmeldungen: n », ni « n Urlaub, n Krankmeldung », ni « Weitere Abwesenheiten »", () => {
    const t = Object.values(alleAntworten("an")).join("\n");
    expect(t).not.toMatch(/Krankmeldung|Urlaub|krank|Weitere Abwesenheiten/i);
  });
});

describe("I150e · le Mitarbeiter ne voit jamais l'absence des autres", () => {
  for (const [name, wert] of [["AUS", undefined], ["AN", "an"]]) {
    it(`clé ${name} : 0 autre personne dans les ${FRAGEN.length} réponses du compte Mitarbeiter`, () => {
      const r = alleAntworten(wert);
      const fehler = FRAGEN.map((f) => [f, r[`mitarbeiter · ${f}`]]).filter(([, t]) => verstoesse(t).autre).map(([f, t]) => `${f} → ${verstoesse(t).autre.join(",")}`);
      expect(fehler).toEqual([]);
    });
  }
  it("sous AN, sa propre absence se dit « Abwesend », sans motif ni compteur", () => {
    const t = alleAntworten("an")["mitarbeiter · Wie steht mein Antrag?"];
    expect(t).toMatch(/Abwesend 21\.12\.–22\.12\./);
    expect(verstoesse(t).motif).toBeUndefined();
  });
});
