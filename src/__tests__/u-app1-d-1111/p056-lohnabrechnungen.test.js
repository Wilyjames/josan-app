// u-app1-d (11.11) — repris de l'ancienne a/u-app1-1111 @6fd4ad3817 (non fondu). Rouge sur la prod c074bf6fbd.
// 056-1 / P098-3 — « Abgelegte Abrechnungen » titrait le groupe par la clé interne (maId) et la recherche par nom
//   vidait la liste. Attendu : le nom des Stammdaten en titre, trouvé par nom complet ou fragment.
// 056-3 — double tap sur « Hochladen » : 2 fichiers, 2 cloches, 1 entrée (la 2ᵉ écriture partait de la liste du rendu).
//   Attendu : un geste en cours bloque le second ; l'écriture part de la valeur fraîche.
// 056-4 / P098-2 — un .txt / .exe était rangé comme bulletin. Attendu : refus « Bitte Datei wählen (PDF oder Foto) ».
// 056-5 — la question de suppression disait « 2026-11 ». Attendu : « November 2026 ».
import { describe, it, expect, afterEach } from "vitest";
import { block, zeile, ausfuehren, klammerAb } from "../lot-c-app-1111/_app.js";
import { lohnabrechnungenGruppen } from "../../modules/lohn/lohnabrechnungen.js";   // P12 (train 41)
import { abrechnungenGruppenAn, abrechnungenGruppenSetzen } from "../../modules/lohn/abrechnungenGruppenSchalter.js";   // T44 P12 : la cle lohn:abrechnungen_gruppen, AUS

// 10.12 : bd391de374 (app:fix_tranche3_1208 n°3) — le catch retire le fichier orphelin sous ft3 : la fin du bloc est la ligne du catch,
// et ft3/dateiEntfernen sont injectés (ft3 → false : le chemin AUS, celui d'avant).
const upCode = block("const up=async()=>{const f=fRef.current?.files?.[0];", 'catch(err){if(ft3()&&fid3)Promise.resolve(dateiEntfernen(fid3))');
function welt({ type = "application/pdf", lohn = [], langsam = false } = {}) {
  const w = { toasts: [], glocken: [], dateien: [], schreibungen: [], frisch: lohn, upLaeuft: { current: false } };
  let nr = 0;
  w.namen = {
    fRef: { current: { files: [{ name: "x", type }], value: "x" } }, lohnWache: "", toast: (t, a) => { w.toasts.push([t, a]); }, tt: (x) => x,
    sel: "m1", wahlIstSichtbar: () => true, mas: [{ id: "m1", name: "Anna Beispiel" }], q: "", upLaeuft: w.upLaeuft,
    prepFile: async (f) => { if (langsam) await new Promise((r) => setTimeout(r, 5)); return { name: f.name }; },
    uid: () => "u" + ++nr, saveFile: async (id) => { w.dateien.push(id); }, lohn, monat: "2026-11",
    setLohn: async (v) => { w.frisch = typeof v === "function" ? v(w.frisch) : v; w.schreibungen.push(w.frisch); return true; },
    setFname: () => {}, ft3: () => false, dateiEntfernen: async () => {}, notificationsRepository: { sende: (n) => { w.glocken.push(n); return Promise.resolve(); } }, monthLabel: (m) => "Monat " + m, console,
  };
  w.up = ausfuehren(`${upCode}\nreturn up;`, w.namen);
  return w;
}
describe("u-app1-d · 056-4 / P098-2 — seulement PDF ou photo", () => {
  for (const type of ["text/plain", "application/x-msdownload", "", "application/pdfx"]) {
    it(`« ${type} » : refusé, rien n'est rangé, aucune cloche`, async () => {
      const w = welt({ type });
      await w.up();
      expect(w.toasts).toEqual([["Bitte Datei wählen (PDF oder Foto)", "warn"]]);
      expect(w.dateien).toEqual([]); expect(w.glocken).toEqual([]); expect(w.schreibungen).toEqual([]);
    });
  }
  for (const type of ["application/pdf", "image/jpeg", "image/png"]) {
    it(`« ${type} » : rangé, une cloche`, async () => {
      const w = welt({ type });
      await w.up();
      expect(w.dateien.length).toBe(1); expect(w.glocken.length).toBe(1); expect(w.frisch.length).toBe(1);
    });
  }
});
describe("u-app1-d · 056-3 — un geste = un bulletin = une cloche", () => {
  it("double tap : le second ne fait rien", async () => {
    const w = welt({ langsam: true });
    await Promise.all([w.up(), w.up()]);
    expect(w.dateien.length).toBe(1); expect(w.glocken.length).toBe(1); expect(w.frisch.length).toBe(1);
    expect(w.upLaeuft.current).toBe(false);
  });
  it("après un dépôt fini (ou raté), le suivant passe", async () => {
    const w = welt();
    await w.up(); await w.up();
    expect(w.frisch.length).toBe(2);
    const k = welt(); k.namen.prepFile = async () => { throw new Error("kaputt"); };
    k.up = ausfuehren(`${upCode}\nreturn up;`, k.namen);
    await k.up();
    expect(k.toasts).toEqual([["kaputt", "err"]]); expect(k.upLaeuft.current).toBe(false);
  });
  it("l'écriture part de la valeur fraîche, pas de la liste du rendu", async () => {
    const w = welt({ lohn: [] });
    w.frisch = [{ id: "inzwischen" }];   // arrivé entre le rendu et le geste
    await w.up();
    expect(w.frisch.map((x) => x.id)).toEqual(["inzwischen", "u2"]);
  });
  it("supprimer aussi : sur la valeur fraîche", async () => {
    const delCode = block("const del=async(l)=>{", "lohnAbrechnungGlockeAus(notificationsRepository,l);};");   // 10.12 : bd391de374 (n°4) glisse un commentaire entre les deux appels
    let frisch = [{ id: "a" }, { id: "b" }, { id: "neu" }]; const fragen = [];
    const del = ausfuehren(`${delCode}\nreturn del;`, { lohnWache: "", toast: () => {}, tt: (x) => x, frage: async (o) => { fragen.push(o); return true; }, monthLabel: (m) => (m === "2026-11" ? "November 2026" : m),
      lohn: [{ id: "a" }, { id: "b" }], setLohn: (v) => { frisch = typeof v === "function" ? v(frisch) : v; }, dateiEntfernen: async () => {},
      notificationsRepository: {}, lohnAbrechnungGlockeAus: () => {}, ft3: () => false });   // 9b07c78f48 : la cloche suit la suppression (clé AUS)
    await del({ id: "a", name: "Anna Beispiel", monat: "2026-11", fileId: "f" });
    expect(frisch.map((x) => x.id)).toEqual(["b", "neu"]);
    expect(fragen[0].text).toBe("Anna Beispiel · November 2026");   // 056-5
  });
});
describe("u-app1-d · 056-1 / P098-3 — le groupe porte le nom, la recherche le trouve", () => {
  // P12 (train 41) : RÉÉCRIT, déclaré. Le groupement est sorti d'App.jsx dans modules/lohn/lohnabrechnungen.js ;
  // l'écran l'APPELLE (ligne lue ci-dessous). Mêmes fixtures, mêmes attentes, 3 → 3 tests, 5 → 6 expect.
  const zl = zeile("{abrGruppen.length?abrGruppen.map(");
  const kopf = zeile("const kopfName=(k,list)=>");
  const lohn = [{ maId: "id-aa1", name: "Zora Zimmer" }, { maId: "id-zz9", name: "Bertil B. (alt)" }, { name: "Ohne Akte" }];
  const mas = [{ id: "id-zz9", name: "Joris Fernbach" }, { id: "id-aa1", name: "Zora Zimmer" }];
  const liste = (q) => ausfuehren(`return lohnabrechnungenGruppen(lohn,mas,q).map((g)=>g.titel);`, { lohnabrechnungenGruppen, lohn, mas, q });
  it("l'écran appelle la fonction, et l'en-tête garde kopfName (même règle de titre)", () => {
    expect(zl).toContain("{abrGruppen.length?abrGruppen.map(([name,list])=>(");
    expect(zeile("const passt=(n)=>"), "le fabricant est appele, derriere sa cle").toContain("abrechnungenGruppenAn()?lohnabrechnungenGruppen(lohn,mas,q)");
    expect(kopf).toContain("const kopfName=(k,list)=>(mas.find(m=>m.id===k)||{}).name||(list[0]&&list[0].name)||k;");
  });
  it("titres = noms des Stammdaten (repli : le nom du bulletin), triés par nom", () => {
    expect(liste("")).toEqual(["Joris Fernbach", "Ohne Akte", "Zora Zimmer"]);
  });
  it("« Joris Fernbach » retrouve ses bulletins (la liste se vidait)", () => {
    expect(liste("Joris Fernbach")).toEqual(["Joris Fernbach"]);
    expect(liste("zimm")).toEqual(["Zora Zimmer"]);
  });
  it("l'en-tête affiche le nom, pas la clé", () => {
    expect(zeile('<div key={name} className="dayblk">')).toContain('<div className="dayname">{kopfName(name,list)}</div>');
  });
});

//  T44 · P1 P12, second geste (verdict M6 20261116T154953Z-M6-M3_ma-b-xzpv,
//  point 5) : « tout changement de comportement est livré éteint », même quand
//  on le croit identique. Les quatre cas ci-dessus valent clé ALLUMÉE — ils ne
//  perdent pas une assertion, ils disent sous quelle clé. Les trois témoins qui
//  suivent disent l autre moitié : AUS = l écran d avant, octet pour octet.
describe("u-app1-d · T44 P12 · la clé lohn:abrechnungen_gruppen", () => {
  const LOHN = [{ id: "1", maId: "id-aa1", name: "Zora Zimmer" }, { id: "2", maId: "id-zz9", name: "Berta B. (alt)" },
    { id: "3", name: "Ohne Akte" }, { id: "4", maId: "id-aa1", name: "Zora Zimmer" }];
  const MAS = [{ id: "id-zz9", name: "Berta Blume" }, { id: "id-aa1", name: "Zora Zimmer" }];
  const kopfName = (k, list) => (MAS.find((m) => m.id === k) || {}).name || (list[0] && list[0].name) || k;
  //  La VRAIE ligne d App.jsx, exécutée telle quelle : le banc ne réécrit pas le geste.
  const gruppen = (q, an) => ausfuehren(`${zeile("const passt=(n)=>")}
return abrGruppen;`,
    { q, lohn: LOHN, mas: MAS, kopfName, lohnabrechnungenGruppen, abrechnungenGruppenAn: () => an });
  //  Le groupement d avant, recopié du gel 8b2c35a640 : c est LUI que AUS doit rendre.
  const alt = (q) => { const g = {}; LOHN.forEach((l) => { const k = l.maId || l.name; (g[k] = g[k] || []).push(l); });
    const passt = (n) => !q || String(n || "").toLowerCase().includes(q.toLowerCase());
    return Object.entries(g).filter(([k, list]) => passt(kopfName(k, list)))
      .sort(([a, la], [b, lb]) => kopfName(a, la).localeCompare(kopfName(b, lb))); };

  afterEach(() => abrechnungenGruppenSetzen(null));

  it("AUS par défaut : sans clé posée, la garde est fermée", () => {
    abrechnungenGruppenSetzen(null);
    expect(abrechnungenGruppenAn()).toBe(false);
  });

  it("AUS : exactement le groupement d avant — mêmes clés, mêmes listes, même ordre, recherche comprise", () => {
    for (const q of ["", "zimm", "Berta Blume", "Ohne", "xxx"]) {
      const a = gruppen(q, false), b = alt(q);
      expect(a.map(([k]) => k), `AUS, recherche « ${q} »`).toEqual(b.map(([k]) => k));
      expect(a.map(([, l]) => l.map((x) => x.id))).toEqual(b.map(([, l]) => l.map((x) => x.id)));
    }
  });

  it("AN : le fabricant unique commande, et il donne la même forme [clé, liste]", () => {
    const a = gruppen("", true);
    expect(a.map(([k]) => kopfName(k, a.find(([x]) => x === k)[1])))
      .toEqual(["Berta Blume", "Ohne Akte", "Zora Zimmer"]);
    for (const [, l] of a) expect(Array.isArray(l)).toBe(true);
    expect(gruppen("zimm", true).map(([, l]) => l.map((x) => x.id))).toEqual([["1", "4"]]);
  });
});
