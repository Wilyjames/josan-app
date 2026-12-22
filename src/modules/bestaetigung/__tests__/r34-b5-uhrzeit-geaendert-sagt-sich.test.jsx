// ============================================================
//  R34 · B5 — test d'écran Staging 03.11 (ECRAN-TEST, Andrei Popescu) :
//  l'Einsatzleiter change l'heure d'une Schicht confirmée (07:00-15:30 →
//  07:00-16:00). Réponse du propriétaire (27.10) : l'ordre du 22.10 TIENT —
//  l'heure ne périme pas la confirmation — ET le Mitarbeiter est informé.
//   ① heure seule → reste « bestätigt », porte l'heure confirmée ;
//   ② date / lieu / fonction → « geändert / neu bestätigen », comme avant ;
//   ③ exactement UNE cloche « Uhrzeit geändert » au MA par changement, sans
//     geste à signer, identifiant déterministe (Schicht + nouvelle heure) ;
//     la garde « une par session » ne retient pas le second changement ;
//   ④ la marque se voit : carte du MA et Wochenboard ;
//   ⑤ woche.js:110 / versionierung.js:45 inchangés.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor } from "../../../lib/woche.js";
import { bestaetigungRepository } from "../repository.js";
import { sKey, schnappschuss, wochenStatus, alleSchichtenVon, uhrzeitMarke } from "../logic.js";
import { schichtAenderungNotif } from "../../notifications/ereignisse.js";
import { uhrzeitAenderungNotif } from "../../notifications/uhrzeitGlocke.js";
import { schichtAenderungsPlan } from "../../verlauf/schichtZeit.js";
import SchichtBestaetigung from "../components/SchichtBestaetigung.jsx";

const NAME = "Andrei Popescu";
function woche(u = "07:00-15:30") {
  const b = emptyBlock();
  b.titles[1] = "ECRAN-TEST";
  b.days[1] = { ...b.days[1], uhrzeit: u, kunde: "InfraGo" };
  b.pers.push({ perDay: Array(7).fill(null).map((_, d) => d === 1
    ? { funktion: "150 SA", gemeldet: NAME, abgerechnet: "", auto: "" }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }) });
  return { tag: "02.11-08.11.26", monday: new Date(2026, 10, 2).toISOString(), blocks: [b] };
}
const eins = (w) => weekEinsaetze(w).find((x) => x.name === NAME);

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; setBestaetigungsTor(null); });

async function bestaetigt() {
  const w = woche();
  const e = eins(w);
  await bestaetigungRepository.antwort({ tag: w.tag, name: NAME, schichtKey: sKey(e), status: "bestaetigt",
    snap: schnappschuss(e, w.monday), alleSchichten: alleSchichtenVon(w, NAME) });
  return { w, ...(await bestaetigungRepository.list(w.tag)) };
}
const stVon = (w, conf, conf2) => wochenStatus(w, conf, conf2).get(eins(w).id);

describe("R34 · B5 — l'heure changée se dit, elle ne se re-signe pas", () => {
  it("① 07:00-15:30 → 07:00-16:00 → 07:00-15:00 : reste bestätigt, avec l'heure confirmée", async () => {
    const { w, conf, conf2 } = await bestaetigt();
    for (const u of ["07:00-16:00", "07:00-15:00"]) {
      w.blocks[0].days[1].uhrzeit = u;
      const s = stVon(w, conf, conf2);
      expect(s.st).toBe("bestaetigt");
      expect(s.uhrzeitAlt).toBe("07:00-15:30");
      expect(uhrzeitMarke(s, eins(w)).text).toBe(`Uhrzeit geändert: 07:00-15:30 → ${u}`);
    }
    w.blocks[0].days[1].uhrzeit = "7:00 - 15:30";      // même heure, autre écriture
    expect(uhrzeitMarke(stVon(w, conf, conf2), eins(w))).toBeNull();
  });

  it("② lieu, fonction, date → geändert / neu bestätigen, comme avant", async () => {
    const { w, conf, conf2 } = await bestaetigt();
    w.blocks[0].titles[1] = "ANDERE-BAUSTELLE";
    expect(stVon(w, conf, conf2).st).toBe("geaendert");
    w.blocks[0].titles[1] = "ECRAN-TEST";
    w.blocks[0].pers[0].perDay[1].funktion = "100 SI";
    expect(stVon(w, conf, conf2).st).toBe("geaendert");
    w.blocks[0].pers[0].perDay[1].funktion = "150 SA";
    expect(stVon(w, conf, conf2).st).toBe("bestaetigt");
    const w2 = { ...w, monday: new Date(2026, 10, 9).toISOString() };   // la même Schicht, une semaine plus tard
    expect(stVon(w2, conf, conf2).st).toBe("geaendert");
  });

  it("③ une cloche « Uhrzeit geändert » par changement, sans geste à signer", () => {
    const ziel = { wi: 0, weekTag: "02.11-08.11.26", block: 0, tag: 1 };
    const a = uhrzeitAenderungNotif("p-vt2609-m06", "ECRAN-TEST", ziel,
      { feld: "uhrzeit", alt: "07:00-15:30", neu: "07:00-16:00" }, { tagText: "Dienstag 03.11.2026" });
    expect(a.an).toBe("ma:p-vt2609-m06");
    expect(a.typ).toBe("schicht_uhrzeit_geaendert");
    expect(a.text).toBe("Uhrzeit geändert: Dienstag 03.11.2026 07:00-15:30 → 07:00-16:00 (ECRAN-TEST)");
    expect(a.titel).not.toMatch(/bestätigen/);
    const nochmal = uhrzeitAenderungNotif("p-vt2609-m06", "ECRAN-TEST", ziel, { feld: "uhrzeit", alt: "07:00-15:30", neu: "07:00 - 16:00" });
    expect(nochmal.id).toBe(a.id);                                   // le même fait, la même cloche
    const zweite = uhrzeitAenderungNotif("p-vt2609-m06", "ECRAN-TEST", ziel, { feld: "uhrzeit", alt: "07:00-16:00", neu: "07:00-15:00" });
    expect(zweite.id).not.toBe(a.id);                                // un second changement sonne
    // la garde de session ne retient plus le second changement d'heure…
    expect(schichtAenderungsPlan({ fakt: { feld: "uhrzeit" }, bestaetigte: 1, schonGeglockt: true }).glocke).toBe(true);
    // …ni une Schicht sans confirmé ne sonne ; les autres champs gardent leur garde.
    expect(schichtAenderungsPlan({ fakt: { feld: "uhrzeit" }, bestaetigte: 0, schonGeglockt: false }).glocke).toBe(false);
    expect(schichtAenderungsPlan({ fakt: { feld: "tp" }, bestaetigte: 1, schonGeglockt: true }).glocke).toBe(false);
    // le Treffpunkt garde la cloche « neu bestätigen »
    expect(schichtAenderungNotif("m", "B", ziel, { feld: "tp", alt: "a", neu: "b" }).typ).toBe("schicht_aenderung");
  });

  it("③ le geste de l'Einsatzleiter choisit la cloche par le champ (App.jsx, meldeAenderung)", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const m = app.slice(app.indexOf("const meldeAenderung="), app.indexOf("if(!verlauf)return;", app.indexOf("const meldeAenderung=")));
    expect(m).toContain('aenderung&&aenderung.feld==="uhrzeit"?uhrzeitAenderungNotif(id,baustelle,');
    expect((m.match(/melde\(/g) || []).length).toBe(1);              // une cloche par homme et par geste
  });

  it("④ la marque se voit — carte du MA et Wochenboard", async () => {
    const { w, conf, conf2 } = await bestaetigt();
    w.blocks[0].days[1].uhrzeit = "07:00-16:00";
    const e = eins(w);
    const html = renderToStaticMarkup(<SchichtBestaetigung e={{ ...e, wirk: { zaehlt: true } }} status={stVon(w, conf, conf2)} onAntwort={() => {}} busy={false} />);
    expect(html).toContain('data-anker="bestaetigung.uhrzeit-geaendert"');
    expect(html).toContain("<s>07:00-15:30</s>");
    expect(html).not.toContain("Neu bestätigen");
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app).toContain('data-anker="kasten.uhrzeit-geaendert"');
    expect(app).toMatch(/const uzM=uhrzeitMarke\(best\.statusVon\(/);
  });

  it("⑤ l'ordre du 22.10 reste écrit où il vit", () => {
    // L9b (21.12) : gleicherFingerprint vivait MOT POUR MOT dans lib/schichtKern.js ; C2-ROUGES p10 (22.12) : MOT POUR MOT dans
    // lib/schichtNorm.js (la feuille qui casse le cycle schichtKern ↔ versionierung). schichtKern.js puis woche.js le réexportent (vérifié ici).
    const woche = readFileSync(new URL("../../../lib/schichtNorm.js", import.meta.url), "utf8");
    const kern = readFileSync(new URL("../../../lib/schichtKern.js", import.meta.url), "utf8");
    expect(kern).toMatch(/import \{[^}]*\bgleicherFingerprint\b[^}]*\} from "\.\/schichtNorm\.js"; export \{[^}]*\bgleicherFingerprint\b/);
    const wocheAlt = readFileSync(new URL("../../../lib/woche.js", import.meta.url), "utf8");
    expect(wocheAlt).toMatch(/import \{[^}]*\bgleicherFingerprint\b[^}]*\} from "\.\/schichtKern\.js"; export \{[^}]*\bgleicherFingerprint\b/);
    expect(woche).toContain("if(!(gleich(0,\"d\")&&gleich(2,\"b\")&&gleich(3,\"t\")))return false;");
    const vers = readFileSync(new URL("../versionierung.js", import.meta.url), "utf8");
    expect(vers).toContain('if (feld === "u" || normFeld(feld, a) === normFeld(feld, n)) { unwesentlich.push(FELD_WORT[feld]); continue; }');
  });
});
