// ============================================================
//  M3 · 08.12.2026 — app:fix_tranche3_1208 SOUS AN (règle d'allumage du 08.12) :
//  les gestes d'écriture découpés VRAIS dans App.jsx, rejoués clé allumée
//  (et éteinte, pour la différence). Doublures pour le stockage ; aucune paie.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { erstNachAntwort } from "../../modules/ln/erstNachAntwort.js";

const Z = readFileSync("src/legacy/App.jsx", "utf8").split("\n");
function stueck(anfang, ende) {
  const a = Z.findIndex((z) => z.startsWith(anfang));
  expect(a, anfang).toBeGreaterThan(0);
  const b = Z.findIndex((z, i) => i >= a && z.includes(ende));
  expect(b, ende).toBeGreaterThanOrEqual(a);
  return Z.slice(a, b + 1).join("\n");
}
const bauen = (text, name, deps) => new Function(...Object.keys(deps), `${text}\nreturn ${name};`)(...Object.values(deps));

// ------------------------------------------------------------ n°3 / n°4 LohnView
const UP = stueck("  const up=async()=>{", "finally{upLaeuft.current=false;}};");
const DEL = stueck("  const del=async(l)=>{if(lohnWache)", "lohnAbrechnungGlockeAus(notificationsRepository,l);};");
function lohnView({ an, setLohnAntwort = true, setLohnWirft = false }) {
  const log = { entfernt: [], toasts: [], lohn: [] };
  const deps = {
    ft3: () => an, lohnWache: null, upLaeuft: { current: false },
    fRef: { current: { files: [{ type: "application/pdf", name: "b.pdf" }], value: "x" } },
    toast: (t, k) => log.toasts.push([t, k]), tt: (s) => s, sel: "ma-1", wahlIstSichtbar: () => true, mas: [{ id: "ma-1", name: "Testa Muster" }], q: "",
    prepFile: async (f) => ({ name: f.name }), uid: (() => { let n = 0; return () => "id" + (++n); })(),
    saveFile: async () => {}, lohn: [], monat: "2026-11",
    setLohn: async (f) => { if (setLohnWirft) throw new Error("Netz"); log.lohn.push(f([])); return setLohnAntwort; },
    setFname: () => {}, notificationsRepository: { sende: () => Promise.resolve() }, monthLabel: (m) => m,
    dateiEntfernen: async (id) => { log.entfernt.push(id); }, frage: async () => true, lohnAbrechnungGlockeAus: () => {},
  };
  return { up: bauen(UP, "up", deps), del: bauen(DEL, "del", deps), log };
}

describe("n°3 · un bulletin refusé ne laisse pas de fichier orphelin", () => {
  it("AN : setLohn → false, le fichier posé est retiré", async () => {
    const v = lohnView({ an: true, setLohnAntwort: false }); await v.up();
    expect(v.log.entfernt).toEqual(["id1"]);
  });
  it("AN : setLohn qui jette après saveFile, le fichier est retiré et l'erreur dite", async () => {
    const v = lohnView({ an: true, setLohnWirft: true }); await v.up();
    expect(v.log.entfernt).toEqual(["id1"]); expect(v.log.toasts).toEqual([["Netz", "err"]]);
  });
  it("AN : écriture tenue, rien n'est retiré", async () => {
    const v = lohnView({ an: true }); await v.up();
    expect(v.log.entfernt).toEqual([]);
  });
  it("AUS : comme la base, le fichier reste (le défaut)", async () => {
    const v = lohnView({ an: false, setLohnAntwort: false }); await v.up();
    expect(v.log.entfernt).toEqual([]);
  });
});

describe("n°4 · supprimer : l'entrée d'abord, le fichier ensuite", () => {
  it("AN : écriture refusée → le fichier reste", async () => {
    const v = lohnView({ an: true, setLohnAntwort: false }); await v.del({ id: "l1", fileId: "f1", name: "x", monat: "2026-11" });
    expect(v.log.entfernt).toEqual([]);
  });
  it("AN : écriture tenue → le fichier part", async () => {
    const v = lohnView({ an: true }); await v.del({ id: "l1", fileId: "f1", name: "x", monat: "2026-11" });
    expect(v.log.entfernt).toEqual(["f1"]);
  });
  it("AUS : la base efface le fichier même refusé (le défaut)", async () => {
    const v = lohnView({ an: false, setLohnAntwort: false }); await v.del({ id: "l1", fileId: "f1", name: "x", monat: "2026-11" });
    expect(v.log.entfernt).toEqual(["f1"]);
  });
});

// ------------------------------------------------------------ n°9 / n°10 LN
const SETREC = stueck("  const setRec=(bi,d,rec)=>{", "setLnState({...lnState,[lnKey(week.tag,bi,d)]:rec});};");
const ZAEHLEN = stueck("  const lnAblehnungZaehlen=(r,motiv)=>{", "return anzahl;") + "\n  };";
const ABLEHNEN = stueck("  const ablehnen=async(r)=>{", 'erstNachAntwort(an,toast,tt("Abgelehnt — Uploader informiert"));else toast(tt("Abgelehnt"));};');   // 23.12 (882971286e2) : « informiert » seulement après la réponse du serveur
function ln({ an, antwort = true, nachricht = true }) {
  const spur = [], gesagt = [];
  const deps = {
    ft3: () => an, lnMonatStop: () => false, nurLesenStop: () => false, lnMustRead: () => false,
    lnState: { alt: { st: "x" } }, week: { tag: "KW49" }, lnKey: (t, b, d) => `${t}|${b}|${d}`,
    setLnState: (v) => { spur.push(["schreiben", typeof v === "function" ? v({ fremd: 1 }) : v]); return Promise.resolve(antwort); },
    LN_ESKALATION_SCHWELLE: 2, notificationsRepository: { sende: () => { spur.push(["teamleiter"]); return Promise.resolve(); } },
    lnAblehnungEskalieren: () => { spur.push(["koordination"]); return Promise.resolve(); }, lnAkteur: () => "LN", dateLabel: (d) => String(d),
    frage: async () => ({ ok: true, text: "unleserlich" }), tt: (s) => s, toast: (t) => gesagt.push(t), erstNachAntwort, erstNachAntwort: () => {},
    updateWeek: () => spur.push(["plan"]), weekTag: "KW49", lnNotify: () => { spur.push(["notify"]); return Promise.resolve(nachricht); }, lnLog: () => {},
  };
  const f = new Function(...Object.keys(deps), `${SETREC}\n${ZAEHLEN}\n${ABLEHNEN}\nreturn ablehnen;`)(...Object.values(deps));
  return { ablehnen: f, spur, gesagt };
}
const R = { bi: 0, d: 1, title: "Bau", rec: { st: "hochgeladen", wer: "Testa", anzahlAblehnungen: 1 } };

describe("n°9 / n°10 · LN abgelehnt", () => {
  it("AN : écriture fonctionnelle (ce qu'un autre poste a écrit reste), puis escalade", async () => {
    const v = ln({ an: true }); await v.ablehnen(R);
    expect(v.spur[0][0]).toBe("schreiben");
    expect(v.spur[0][1].fremd).toBe(1);
    expect(v.spur.map((x) => x[0]).slice(1, 3)).toEqual(["teamleiter", "koordination"]);
  });
  it("AN : écriture refusée → aucune escalade, aucun message", async () => {
    const v = ln({ an: true, antwort: false }); await v.ablehnen(R);
    expect(v.spur.map((x) => x[0])).toEqual(["schreiben"]);
    expect(v.gesagt).toEqual([]);
  });
  it("« Uploader informiert » seulement quand la Nachricht est partie, rien quand elle est refusée", async () => {
    const warte = () => new Promise((r) => setTimeout(r, 20));
    const gut = ln({ an: true }); await gut.ablehnen(R); await warte();
    expect(gut.gesagt).toEqual(["Abgelehnt — Uploader informiert"]);
    const nein = ln({ an: true, nachricht: false }); await nein.ablehnen(R); await warte();
    expect(nein.gesagt).toEqual([]);
  });
  it("AUS : la base escalade AVANT d'écrire (le défaut)", async () => {
    const v = ln({ an: false, antwort: false }); await v.ablehnen(R);
    expect(v.spur.map((x) => x[0]).slice(0, 3)).toEqual(["teamleiter", "koordination", "schreiben"]);
  });
});

// ------------------------------------------------------------ inventaire AN
describe("inventaire : chaque correctif de la fiche a sa branche AN dans la tranche", () => {
  const T = Z.join("\n");
  const SITES = {
    "B2 menu par id": "value={ft3An?m.id:m.name}", "B2 bulletin": "befund,selFiche3?selFiche3.id:null",
    "n°5": 'sGet("state:lohnabschluss",null)', "n°6": "(ft3()||!abM[id])&&!darfLohn", "n°7": "ft3()&&v.maId&&maVonId(sd,v.maId)",
    "n°8": "ft3()?((props.data.stammdaten||{}).schreibrechte||null):null", "n°11": '"opt:"+week.tag', "n°12": "ft3()?maEindeutig(data.stammdaten,n2)",
    "n°14": "const id3=clean(x.abgerechnet)?(x.abMaId||null)", "n°15": "ft3()&&z.e&&z.e.maId", "n°16": "if(ft3()){try{best.refresh();}",
    "n°17": "Sendezeit nicht gespeichert — dein Profil", "n°18": "value={ft3()?m.id:m.name}", "n°19": "if(status===\"abgelehnt\"&&a){const m=maVonAntrag(a,data&&data.stammdaten);",   // rot-i 11.12 : f62359f0df (ma-audit-fix-1208 G4) — par maId d'abord SANS clé (maVonAntrag, wirkung.js), plus seulement sous ft3 ; testé plus bas
   
    "n°20": "Nachricht an den Antragsteller nicht gespeichert", "n°21": 'r.grund!=="kein_text"', "n°22": "Erfasst — Folgeschritte nicht vollständig",
    "n°24": 'key={ft3()?"zn3|"+r.name:undefined}', "n°25": 'if(ft3()&&ok!==false)journal("steuerklasse_geaendert"', "n°26": "ft3()?geplanteSchicht(x):x.wirk.zaehlt",
    "n°27": "if(ft3()&&!doppelklick.frei(dk3))", "n°28": "Baustellen-Adressen nicht gespeichert — Monat gesperrt", "n°29": "ft3Heute(ft3())",
    "n°30": "disabled={nurLesen||(ft3()&&!lnDarf)}", "n°33": "var(--st-warn)", "n°35": 'if(ft3()&&!add.length)toast(tt("Kein Mitarbeiter gefunden")',
    "n°36": "ft3()?(+sd.verbrauch||8):sd.verbrauch", "n°37": "Zuerst mindestens eine Schicht wählen.", "n°38": "(ft3()?bi:anzeigeIndex)+1",
    "n°39": "ft3()?berlinDatum(r.rec.ts)", "n°40": "Feiertag nicht gespeichert", "n°41": "p3.catch(", "n°42": "Zwilling verwerfen?", "n°43": "Zwilling ersetzen?",
    "n°44": 'console.warn("[plan] Kunde",e);if(ft3()', "n°45": "(ft3()?[...v.rows]:v.rows).sort(", "n°46": 'v==="hochgeladen"&&!(r.rec&&',
  };
  for (const [n, s] of Object.entries(SITES)) it(n, () => { expect(T.includes(s), s).toBe(true); });
  it("n°19 : la fiche du refus se trouve par maId d'abord (homonymes), le nom en repli", async () => {
    const { maVonAntrag } = await import("../../modules/abwesenheit/wirkung.js");
    const sd = { mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Anna Muster" }, { id: "m3", name: "Bert Beispiel" }] };
    expect(maVonAntrag({ maId: "m2", name: "Anna Muster" }, sd).id).toBe("m2");
    expect(maVonAntrag({ name: "Bert Beispiel" }, sd).id).toBe("m3");
  });
  it("n°29 : plus aucun « aujourd'hui » de l'appareil aux sites cités", () => {
    expect(T.split("ft3Heute(ft3())").length - 1).toBeGreaterThanOrEqual(15);
    expect(T.split("ft3Monat(ft3())").length - 1).toBe(4);
  });
});
