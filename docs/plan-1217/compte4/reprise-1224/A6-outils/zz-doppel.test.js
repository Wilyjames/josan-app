import { readFileSync } from "node:fs"; import { it } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js"; import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js"; import { setSchreibRechteAktuell } from "../../../lib/roles.js"; import { normSd } from "../../../lib/lohn.js"; import { emptyBlock } from "../../../lib/woche.js";
import { _resetDemo } from "../../notifications/repository.js"; import { lohnKetteLesen } from "../kette1223/lesen.js"; import { zeitbefundRepository as rep } from "../../zeitbefund/repository.js";
const prod = Object.fromEntries(readFileSync(process.env.P7_CLES, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")));
const TAG = "07.12-13.12.26", MO = "2026-12-07";
it("doppel", async () => {
  const aus = [];
  for (const [kn, extra] of [["aus", {}], ["an", { "zeitbefund:abrechnung_trotz_abwesenheit_1224": "an", "zeitbefund:abrechnung_folgt_schicht_1224": "an" }], ["an+krank", { "zeitbefund:abrechnung_trotz_abwesenheit_1224": "an", "zeitbefund:abrechnung_folgt_schicht_1224": "an", "lohn:krank_tag_antwort_1224": "an" }]])
    for (const min of [360, 600]) for (const [fall, art, zurueck, dec] of [["Schicht allein", null, 0, 0], ["Dekompte allein", null, 0, 1], ["Absence reprise", "krank", 1, 1], ["Krank en cours", "krank", 0, 1], ["Urlaub en cours", "urlaub", 0, 1], ["Krank, sans décompte", "krank", 0, 0], ["Urlaub, sans décompte", "urlaub", 0, 0]]) {
      _readFromFuerBank({ ...prod, ...extra }); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); setSchreibRechteAktuell(null); _resetDemo(); setVerlaufAkteur({ name: "Lohn Erfunden", drole: "lohn" });
      const A = { id: "ma-ada", name: "Ada Erfunden", vertrag: "vollzeit_168", eintritt: "2024-01-01", urlaubTage: 24 }, sd = normSd({ mitarbeiter: [A], loehne: { "ma-ada": { std: 20 } } });
      const b = emptyBlock(); b.titles[0] = "X"; b.days[0] = { ...b.days[0], uhrzeit: "07:00-16:30", kunde: "K", status: "bestätigt", sid: "sid-x" };
      b.pers = [{ perDay: Array(7).fill(null).map((_, d) => (d ? { funktion: "", gemeldet: "", abgerechnet: "", auto: "" } : { funktion: "100 SI", gemeldet: A.name, abgerechnet: "", auto: "", maId: A.id })) }];
      const w = { tag: TAG, monday: new Date(2026, 11, 7).toISOString(), blocks: [b] };
      await sSet("app:stammdaten", sd); await sSet("plan:index", [TAG]); await sSet("plan:week:" + TAG, w); await sSet("state:lohnkonfig", { nurBestaetigt: false }); await sSet("state:ist", {}); await sSet("state:antraege", []); await sSet("state:conf2", {}); await sSet("state:durchfuehrung", {});
      const P = { name: A.name, maId: A.id };
      if (dec) await rep.abrechnungSetzen({ sid: "sid-x", tag: MO, person: P, ort: { weekTag: TAG, bi: 0, d: 0, pi: 0 }, minuten: min, kategorie: "schicht_vor_ort_geaendert", text: "x", funktion: "100 SI", akteur: "Lohn Erfunden", rolle: "lohn" });
      let err = ""; if (art) try { const a = await rep.abwesenheitEintragen({ person: P, maId: A.id, von: MO, bis: MO, art, akteur: "Lohn Erfunden", rolle: "lohn", kanal: "lohn" }); if (zurueck) await rep.abwesenheitZuruecknehmen({ antragId: a.id, akteur: "Lohn Erfunden", rolle: "lohn", grund: "x" }); } catch (e) { err = e.message.slice(0, 120); }
      const D = await lohnKetteLesen({ monat: "2026-12", profil: "master", heute: "2027-01-10", welt: { weeks: [w], stammdaten: sd }, jetztMs: Date.parse("2027-01-10T12:00:00Z") });
      const r = D.res && D.res.rows[0]; const an = (D.anomalien || []).map((x) => x.titel || x.text || x.art || x.typ).slice(0, 4);
      aus.push([kn, min, fall, r ? Object.fromEntries(Object.entries(r).filter(([k, v]) => typeof v === "number" && v && /brutto|std|stunden|krank|urlaub|net/i.test(k))) : JSON.stringify(Object.keys(D)).slice(0, 80), an.length ? JSON.stringify(D.anomalien.map((x) => x)).slice(0, 260) : "-", err]);
    }
  for (const z of aus) console.log(z[0], z[1], z[2], JSON.stringify(z[3]).slice(0, 330), z[4], z[5]);
}, 300000);
