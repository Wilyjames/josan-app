// ============================================================
//  QCM MSK.A (30.10.2026) — DIE SCHLANKE APP ZEIGT « HEUTE » UND DIE
//  NÄCHSTE SCHICHT, UND AUF EINEM GETEILTEN TELEFON NIE DIE DES ANDEREN.
//
//  Frage des Inhabers (QCM-2026-10-30.md, ID MSK.A) : « App allégée :
//  afficher "Aujourd'hui" et la prochaine mission ». Antwort, wörtlich :
//  « a) Oui, après F4 et le correctif "téléphone partagé" ».
//
//  DER BEFUND auf der Basis (3dad955a1 = ext/train-r363.1b) : der schlanke
//  Einstieg zeigte ABSICHTLICH keinen Inhalt — « Inhalte zeigt er KEINE
//  eigenen » (MaSchlank.jsx, Kopf). Der Mitarbeiter sah beim Start die
//  sieben Reiter und seinen Namen, und musste auf die volle App warten, um
//  zu erfahren, ob er heute arbeitet.
//
//  WARUM EINE KARTE. MaSchlank.jsx darf NICHTS aus `src/` importieren außer
//  `./maSchale.js` : jedes weitere Modul zöge den Chunk `geteilt` nach
//  (≈ 1,2 MB gz) und machte F4 zunichte. Die Schale kann also nicht rechnen.
//  Die volle App legt ihm darum eine kleine, fertig lesbare Karte aufs
//  Gerät. Zwei Seiten, zwei Dateien, EIN Schlüssel — und ③ hält die beiden
//  Konstanten aneinander, damit sie nie auseinanderlaufen.
//
//  « CORRECTIF TÉLÉPHONE PARTAGÉ » ist die Hälfte der Antwort und der Grund
//  für die Strenge in ②. Ein Bautelefon geht von Hand zu Hand; das Haus hat
//  die Doktrin schon zweimal geschrieben (`ausstand:fremd`, lib/storage.js
//  R24 · A10⑧ : « un changement de compte ne perd rien et ne mélange rien » ;
//  lib/geraete-konto.js). Hier: die Karte nennt ihr Konto und ihren Tag, und
//  gezeigt wird sie nur, wenn beides passt. Im Zweifel nichts — eine falsche
//  Schicht ist schlimmer als keine.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { heuteKarteBauen, heuteKarteSchreiben, MA_HEUTE_KEY as KEY_SCHREIBEN, MA_HEUTE_FASSUNG as F_SCHREIBEN }
  from "../../modules/einsatzsteuerung/maHeuteKarte.js";
import { heuteKarteLesen, MA_HEUTE_KEY as KEY_LESEN, MA_HEUTE_FASSUNG as F_LESEN }
  from "../../ma/maSchale.js";
import { ERLAUBTE_PREFIXE } from "../../modules/diagnose/sammler.js";

const SCHALE = readFileSync(fileURLToPath(new URL("../../ma/maSchale.js", import.meta.url)), "utf8");
const SCHLANK = readFileSync(fileURLToPath(new URL("../../ma/MaSchlank.jsx", import.meta.url)), "utf8");
const APP = readFileSync(fileURLToPath(new URL("../../legacy/App.jsx", import.meta.url)), "utf8");

const KONTO = "konto-dorian";
const HEUTE = "2026-10-30";
const ZEILEN = [
  { tag: "2026-10-30", ort: "Kaiserslautern Hbf", zeit: "07:00-17:00" },
  { tag: "2026-11-02", ort: "Mannheim Rbf", zeit: "06:00-16:00" },
  { tag: "2026-11-05", ort: "Darmstadt", zeit: "08:00-18:00" },
];

/** Ein Speicher wie der eines Telefons, ohne Browser. */
function speicherMit(wert) {
  const m = new Map();
  if (wert !== undefined) m.set(MA_HEUTE_KEY_ECHT, typeof wert === "string" ? wert : JSON.stringify(wert));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), _m: m };
}
const MA_HEUTE_KEY_ECHT = KEY_SCHREIBEN;

describe("MSK.A ① die Karte wird gebaut: heute, und die nächste", () => {
  it("heute ist heute, und die nächste ist die nächste — nicht die übernächste", () => {
    const k = heuteKarteBauen({ zeilen: ZEILEN, konto: KONTO, heute: HEUTE });
    expect(k.heute).toEqual({ ort: "Kaiserslautern Hbf", zeit: "07:00-17:00" });
    expect(k.naechste).toEqual({ tag: "2026-11-02", ort: "Mannheim Rbf", zeit: "06:00-16:00" });
  });

  it("ohne Einsatz heute bleibt die nächste trotzdem da", () => {
    const k = heuteKarteBauen({ zeilen: ZEILEN.slice(1), konto: KONTO, heute: HEUTE });
    expect(k.heute).toBe(null);
    expect(k.naechste.ort).toBe("Mannheim Rbf");
  });

  it("die Reihenfolge der Eingabe ist gleichgültig — der Tag entscheidet", () => {
    const k = heuteKarteBauen({ zeilen: [...ZEILEN].reverse(), konto: KONTO, heute: HEUTE });
    expect(k.naechste.tag).toBe("2026-11-02");
  });

  it("die Karte trägt Konto, Tag und Fassung — das ist der Stempel", () => {
    const k = heuteKarteBauen({ zeilen: ZEILEN, konto: KONTO, heute: HEUTE });
    expect(k).toMatchObject({ v: F_SCHREIBEN, konto: KONTO, tag: HEUTE });
  });

  it("OHNE Konto gibt es KEINE Karte — eine Karte ohne Konto gehörte auf einem geteilten Telefon dem Falschen", () => {
    expect(heuteKarteBauen({ zeilen: ZEILEN, konto: "", heute: HEUTE })).toBe(null);
    expect(heuteKarteBauen({ zeilen: ZEILEN, konto: null, heute: HEUTE })).toBe(null);
    expect(heuteKarteBauen({ zeilen: ZEILEN, konto: KONTO, heute: "" })).toBe(null);
    expect(heuteKarteBauen()).toBe(null);
  });

  it("in der Karte steht NUR Ort und Zeit — kein Kollege, kein Kunde, kein Lohn", () => {
    const k = heuteKarteBauen({ zeilen: [{ tag: HEUTE, ort: "Kaiserslautern Hbf", zeit: "07:00-17:00",
      kollege: "Arvid Brachfeld", kunde: "InfraGo", lohn: 2400, bemerkung: "intern" }], konto: KONTO, heute: HEUTE });
    const text = JSON.stringify(k);
    for (const g of ["Fabian", "InfraGo", "2400", "intern"]) expect(text, g).not.toContain(g);
  });
});

describe("MSK.A ② « téléphone partagé » — gezeigt wird nur, was diesem Menschen HEUTE gehört", () => {
  const karte = heuteKarteBauen({ zeilen: ZEILEN, konto: KONTO, heute: HEUTE });

  it("dem Besitzer wird sie gezeigt", () => {
    const g = heuteKarteLesen({ konto: KONTO, heute: HEUTE, speicher: speicherMit(karte) });
    expect(g.heute.ort).toBe("Kaiserslautern Hbf");
    expect(g.naechste.tag).toBe("2026-11-02");
  });

  it("DEM NÄCHSTEN AM TELEFON NICHT — nie die Schicht des Vorgängers", () => {
    expect(heuteKarteLesen({ konto: "konto-erika", heute: HEUTE, speicher: speicherMit(karte) })).toBe(null);
  });

  it("und nicht die von GESTERN", () => {
    expect(heuteKarteLesen({ konto: KONTO, heute: "2026-10-31", speicher: speicherMit(karte) })).toBe(null);
  });

  it("eine Karte aus einer anderen Fassung wird nicht geraten", () => {
    expect(heuteKarteLesen({ konto: KONTO, heute: HEUTE,
      speicher: speicherMit({ ...karte, v: 99 }) })).toBe(null);
  });

  it("nichts, Unsinn und ein gesperrter Speicher kosten nichts", () => {
    expect(heuteKarteLesen({ konto: KONTO, heute: HEUTE, speicher: speicherMit(undefined) })).toBe(null);
    expect(heuteKarteLesen({ konto: KONTO, heute: HEUTE, speicher: speicherMit("{kein json") })).toBe(null);
    expect(heuteKarteLesen({ konto: KONTO, heute: HEUTE, speicher: speicherMit("[]") })).toBe(null);
    expect(heuteKarteLesen({ konto: KONTO, heute: HEUTE,
      speicher: { getItem: () => { throw new Error("gesperrt"); } } })).toBe(null);
    expect(heuteKarteLesen({ konto: KONTO, heute: HEUTE, speicher: null })).toBe(null);
    expect(heuteKarteLesen()).toBe(null);
  });

  it("eine Karte ohne Inhalt ist keine Karte — die Schale zeigt dann nichts", () => {
    const leer = heuteKarteBauen({ zeilen: [], konto: KONTO, heute: HEUTE });
    expect(heuteKarteLesen({ konto: KONTO, heute: HEUTE, speicher: speicherMit(leer) })).toBe(null);
  });

  it("der Weg hin und zurück trägt dasselbe", () => {
    const sp = speicherMit(undefined);
    // L'interrupteur `ma:heute_karte` est ÉTEINT : sans lui, RIEN n'est posé.
    expect(heuteKarteSchreiben(karte, sp)).toBe(false);
    expect(heuteKarteSchreiben(karte, sp, { schalter: true })).toBe(true);
    expect(heuteKarteLesen({ konto: KONTO, heute: HEUTE, speicher: sp }).heute.ort).toBe("Kaiserslautern Hbf");
  });
});

describe("MSK.A ③ die zwei Seiten laufen nicht auseinander", () => {
  it("Schlüssel und Fassung sind auf beiden Seiten dieselben", () => {
    expect(KEY_LESEN).toBe(KEY_SCHREIBEN);
    expect(F_LESEN).toBe(F_SCHREIBEN);
  });

  it("der Schlüssel hat ein erlaubtes Präfix — die Diagnose denunziert ihn nicht", () => {
    expect(ERLAUBTE_PREFIXE.some((p) => KEY_SCHREIBEN.startsWith(p))).toBe(true);
  });

  it("F4 bleibt heil: `maSchale.js` importiert NICHTS", () => {
    expect(SCHALE).not.toMatch(/^\s*import\s/m);
  });

  it("und MaSchlank.jsx holt sich nichts Neues aus `src/`", () => {
    const erlaubt = [/^react$/, /^\.\.\/i18n\.js$/, /^\.\.\/components\/FaulerBildschirm\.jsx$/,
      /^\.\.\/styles\/tokens\.js$/, /^\.\/maSchale\.js$/, /^\.\.\/legacy\/App\.jsx$/];
    // Z4 (23.12, perf:ma_heute_sofort_1223) : la carte demandée au serveur vit dans SON fichier, chargé seulement par import() et seulement sous la clé —
    // la coque elle-même ne tire toujours rien de plus.
    expect(SCHLANK).not.toMatch(/from\s+"\.\/heuteSofort\.js"/); expect(SCHLANK).toMatch(/if \(!fragt\) return undefined;[\s\S]{0,160}import\("\.\/heuteSofort\.js"\)/);
    erlaubt.push(/^\.\/heuteSofort\.js$/);
    const quellen = [...SCHLANK.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1])
      .concat([...SCHLANK.matchAll(/import\("([^"]+)"\)/g)].map((m) => m[1]));
    for (const q of quellen)
      expect(erlaubt.some((r) => r.test(q)), `neue Quelle in MaSchlank.jsx: ${q}`).toBe(true);
  });
});

describe("MSK.A ④ die Schale zeigt sie, die App schreibt sie", () => {
  // V2-MZ (19.12, MSK.A LIVRÉ, ordre COORD 06:13Z) — le bloc « Heute / Nächste Schicht » est posé dans MaSchlank.jsx derrière
  // la clé ma:heute_block_1219 (AUS). La coque la lit dans la mémoire de l'appareil (backendFlag GEMERKTE_SCHALTER) : elle ne
  // peut pas lire la carte du serveur (F4). Sous AUS : mes deux tests du 19.12 (aucune carte lue, la coque d'hier À L'OCTET).
  // Sous AN : les clauses de f7c48f8e4c reviennent, avec le rendu réel (téléphone partagé, « nicht gelesen »).
  const MaSchlankLaden = async () => (await import("../../ma/MaSchlank.jsx")).default;
  const KONTO_A = { id: "konto-1", role: "mitarbeiter", name: "Erika Beispiel" };
  const EMPREINTE_GESTERN = "4c26393ecd2a9584";   // sha256 (16) de la coque d'hier (d24d0bda6f) pour KONTO_A, mesurée le 19.12
  const telefon = (gemerkt, karte) => { const m = new Map(); const gelesen = [];
    if (gemerkt !== undefined) m.set("v2:schalter_gemerkt", typeof gemerkt === "string" ? gemerkt : JSON.stringify(gemerkt));
    if (karte !== undefined) m.set(KEY_LESEN, JSON.stringify(karte));
    return { getItem: (k) => { gelesen.push(k); return m.has(k) ? m.get(k) : null; }, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), gelesen }; };
  const rendern = async (tel, account = KONTO_A) => {
    const { createElement } = await import("react"); const { renderToStaticMarkup } = await import("react-dom/server");
    const alt = globalThis.localStorage; globalThis.localStorage = tel;
    try { return renderToStaticMarkup(createElement(await MaSchlankLaden(), { account })); } finally { globalThis.localStorage = alt; }
  };
  const KARTE_A = (tag = HEUTE, konto = "konto-1") => ({ v: F_LESEN, konto, tag, heute: { ort: "Kaiserslautern Hbf", zeit: "07:00-17:00" }, naechste: { tag: "2026-11-02", ort: "Mannheim Rbf", zeit: "06:00-16:00" } });
  const hash = async (t) => (await import("node:crypto")).createHash("sha256").update(t).digest("hex").slice(0, 16);

  it("AUS : die Schale liest KEINE Karte — und ist die von gestern, aufs Byte (absent, « aus », « AN », kaputt)", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(`${HEUTE}T09:00:00`));
    try {
      for (const g of [undefined, { "ma:heute_block_1219": "aus" }, { "ma:heute_block_1219": "AN" }, "kaputt"]) {
        const tel = telefon(g, KARTE_A());
        const html = await rendern(tel);
        expect(tel.gelesen, "AUS liest die Karte nicht").not.toContain(KEY_LESEN);
        expect(html).not.toContain("ma-schlank-heute");
        expect(await hash(html), JSON.stringify(g)).toBe(EMPREINTE_GESTERN);
      }
    } finally { vi.useRealTimers(); }
  });

  it("AUS : die Schale trägt genau die drei `data-anker` von EXT-52, im Rendu kein data-testid", async () => {
    const anker = [...SCHLANK.matchAll(/data-anker=(?:"([^"]+)"|\{"([^"]+)"\s*\+)/g)].map((m) => m[1] || `${m[2]}<id>`).sort();
    expect([...new Set(anker)]).toEqual(["ma-schlank", "ma-tab-<id>", "ma-tabbar"]);   // 25.12 : le dessin de perf:ma_erstes_bild_1225 porte les mêmes trois, aucun de plus
    expect(await rendern(telefon(undefined, KARTE_A()))).not.toContain("data-testid");
    for (const a of ['data-anker="ma-schlank"', 'data-anker="ma-tabbar"']) expect(SCHLANK, a).toContain(a);
  });

  it("AN (f7c48f8e4c) : die Schale liest die Karte und zeigt « Heute » und die nächste Schicht", () => {
    expect(SCHLANK).toContain("heuteKarteLesen({ konto: account && account.id");
    expect(SCHLANK).toContain('data-testid="ma-schlank-heute"');
    expect(SCHLANK).toContain('tt("Heute")');
    expect(SCHLANK).toContain('tt("Nächste Schicht")');
    expect(SCHLANK).toContain('tt("Heute kein Einsatz.")');
    expect(SCHLANK).toContain("heuteBlockAn() ?");   // derrière la clé, et seulement là
  });

  it("AN (f7c48f8e4c) : der NEUE Block nimmt `data-testid`, keinen neuen `data-anker`", () => {
    // Le bloc vit dans sa propre fonction (HeuteBlock) : on pèse elle seule (avant : « du bloc à la fin du fichier »).
    const i = SCHLANK.indexOf("function HeuteBlock(");
    expect(i, "der neue Block muss auffindbar sein").toBeGreaterThan(0);
    const block = SCHLANK.slice(i, SCHLANK.indexOf("\n}\n", i));
    expect(block).toContain('data-testid="ma-schlank-heute"');
    expect(block).not.toContain("data-anker");
    expect(block).toContain('data-testid="ma-schlank-naechste"');
    for (const a of ['data-anker="ma-schlank"', 'data-anker="ma-tabbar"']) expect(SCHLANK, a).toContain(a);
  });

  it("AN, gerendert : SEINE Schicht heute und die nächste ; fremdes Konto, gestern, keine Karte → « nicht gelesen », nie ein Name", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date(`${HEUTE}T09:00:00`));
    try {
      const AN = { "ma:heute_block_1219": "an" };
      const ja = await rendern(telefon(AN, KARTE_A()));
      for (const w of ["Heute", "Kaiserslautern Hbf", "07:00-17:00", "Nächste Schicht", "Mannheim Rbf", "Mo 02.11. · 06:00-16:00", 'data-testid="ma-schlank-naechste"']) expect(ja).toContain(w);
      expect(ja.replace(/<[^>]+>/g, " ")).not.toMatch(/\b0\b|undefined|null|konto-/);
      for (const [warum, tel] of [["fremdes Konto (geteiltes Telefon)", telefon(AN, KARTE_A(HEUTE, "konto-2"))], ["gestern", telefon(AN, KARTE_A("2026-10-29"))], ["keine Karte (ma:heute_karte AUS)", telefon(AN)]]) {
        const h = await rendern(tel);
        expect(h, warum).toContain('data-testid="ma-schlank-heute"');
        expect(h, warum).toContain("nicht gelesen");
        expect(h, warum).not.toContain("Kaiserslautern");
        expect(h, warum).not.toContain("Mannheim");
      }
      const ohne = await rendern(telefon(AN, { ...KARTE_A(), heute: null }));
      const block = (h) => (/<section[^>]*data-testid="ma-schlank-heute"[\s\S]*?<\/section>/.exec(h) || [""])[0];
      expect(block(ohne)).toContain("Heute kein Einsatz.");
      for (const h of [ja, ohne]) expect(block(h)).not.toContain("Erika");   // aucun nom dans le bloc ; l'en-tête d'hier porte le nom du compte, hors bloc
    } finally { vi.useRealTimers(); }
  });

  it("die Schale und backendFlag nennen dieselbe Merk-Ablage, und der Schalter steht in GEMERKTE_SCHALTER", async () => {
    const B = await import("../../data/backendFlag.js"); const M = await import("../../ma/maSchale.js");
    expect(B.GEMERKTE_SCHALTER).toContain(M.MA_HEUTE_BLOCK_SCHALTER);
    expect(readFileSync(fileURLToPath(new URL("../../data/backendFlag.js", import.meta.url)), "utf8")).toContain(`const GEMERKT_KEY = "${M.SCHALTER_GEMERKT_KEY}";`);
  });

  // ASSEMBLAGE (M3.ma-a, 14.11). Ma ligne d'App.jsx de P59 vit dans travail/M4/lignes/T41/P59.txt
  // depuis l'ordre « fini les jetons » (10:52Z) : c'est M4 qui la pose au gel. Les deux clauses
  // ci-dessous jugent donc un App.jsx qui ne l'a pas ENCORE. Elles s'allument toutes seules dès
  // la pose et deviennent le contrôle d'assemblage de M4 — comme les deux clauses d'écran
  // ci-dessus, qui attendent MaSchlank.jsx (travail/M4/lignes/T41/MaSchlank-ma-a.txt).

  it("App.jsx schreibt die Karte — und NIE unter geliehener Ansicht (s'allume quand M4 a posé la ligne)", () => {
    const zeile = APP.split("\n").find((l) => l.includes("heuteKarteSchreiben(heuteKarteBauen("));
    expect(zeile, "die Schreibzeile in MaPlan").toBeTruthy();
    // RÉÉCRIT sur le gel 39 : `upcoming` n'existe plus, et la carte ne part
    // qu'avec l'interrupteur `ma:heute_karte` (AUS par défaut).
    expect(zeile).toContain("const maHeuteKonto=(nurLesen||viewAs)?null:kontoAktuell()");
    expect(zeile).toContain("if(!maHeuteKonto||!maHeuteAn)return");
    // T44 · kastenKarte (16.11, DIAG) : `kastenKarte(HEUTE_KARTE_SCHALTER)==="an"` était TOUJOURS faux
    // (kastenKarte = readFromKarte, sans argument). La lecture vraie : schalterAn + clé de lecture AUS.
    expect(zeile).toContain("heuteKarteSchalterLesen(schalterAn)");
    expect(zeile).not.toContain("kastenKarte(HEUTE_KARTE_SCHALTER)");
  });

  it("das Konto der Karte ist das ANGEMELDETE, aus der einen Quelle (s'allume quand M4 a posé la ligne)", () => {
    const zeile = APP.split("\n").find((l) => l.includes("heuteKarteSchreiben(heuteKarteBauen("));
    expect(zeile).toContain("konto:maHeuteKonto");
    expect(zeile).not.toMatch(/konto:\s*me\.id|konto:\s*name/);
  });
});
