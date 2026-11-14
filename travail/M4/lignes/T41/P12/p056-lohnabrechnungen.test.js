// u-app1-d (11.11) — repris de l'ancienne a/u-app1-1111 @6fd4ad3817 (non fondu). Rouge sur la prod c074bf6fbd.
// 056-1 / P098-3 — « Abgelegte Abrechnungen » titrait le groupe par la clé interne (maId) et la recherche par nom
//   vidait la liste. Attendu : le nom des Stammdaten en titre, trouvé par nom complet ou fragment.
// 056-3 — double tap sur « Hochladen » : 2 fichiers, 2 cloches, 1 entrée (la 2ᵉ écriture partait de la liste du rendu).
//   Attendu : un geste en cours bloque le second ; l'écriture part de la valeur fraîche.
// 056-4 / P098-2 — un .txt / .exe était rangé comme bulletin. Attendu : refus « Bitte Datei wählen (PDF oder Foto) ».
// 056-5 — la question de suppression disait « 2026-11 ». Attendu : « November 2026 ».
import { describe, it, expect } from "vitest";
import { block, zeile, ausfuehren, klammerAb } from "../lot-c-app-1111/_app.js";
import { lohnabrechnungenGruppen } from "../../modules/lohn/lohnabrechnungen.js";   // P12 (train 41)

const upCode = block("const up=async()=>{const f=fRef.current?.files?.[0];", 'catch(err){toast(err.message,"err");}');
function welt({ type = "application/pdf", lohn = [], langsam = false } = {}) {
  const w = { toasts: [], glocken: [], dateien: [], schreibungen: [], frisch: lohn, upLaeuft: { current: false } };
  let nr = 0;
  w.namen = {
    fRef: { current: { files: [{ name: "x", type }], value: "x" } }, lohnWache: "", toast: (t, a) => { w.toasts.push([t, a]); }, tt: (x) => x,
    sel: "m1", wahlIstSichtbar: () => true, mas: [{ id: "m1", name: "Anna Beispiel" }], q: "", upLaeuft: w.upLaeuft,
    prepFile: async (f) => { if (langsam) await new Promise((r) => setTimeout(r, 5)); return { name: f.name }; },
    uid: () => "u" + ++nr, saveFile: async (id) => { w.dateien.push(id); }, lohn, monat: "2026-11",
    setLohn: async (v) => { w.frisch = typeof v === "function" ? v(w.frisch) : v; w.schreibungen.push(w.frisch); return true; },
    setFname: () => {}, notificationsRepository: { sende: (n) => { w.glocken.push(n); return Promise.resolve(); } }, monthLabel: (m) => "Monat " + m, console,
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
    const delCode = block("const del=async(l)=>{", "await dateiEntfernen(l.fileId);};");
    let frisch = [{ id: "a" }, { id: "b" }, { id: "neu" }]; const fragen = [];
    const del = ausfuehren(`${delCode}\nreturn del;`, { lohnWache: "", toast: () => {}, tt: (x) => x, frage: async (o) => { fragen.push(o); return true; }, monthLabel: (m) => (m === "2026-11" ? "November 2026" : m),
      lohn: [{ id: "a" }, { id: "b" }], setLohn: (v) => { frisch = typeof v === "function" ? v(frisch) : v; }, dateiEntfernen: async () => {} });
    await del({ id: "a", name: "Anna Beispiel", monat: "2026-11", fileId: "f" });
    expect(frisch.map((x) => x.id)).toEqual(["b", "neu"]);
    expect(fragen[0].text).toBe("Anna Beispiel · November 2026");   // 056-5
  });
});
describe("u-app1-d · 056-1 / P098-3 — le groupe porte le nom, la recherche le trouve", () => {
  // P12 (train 41) : RÉÉCRIT, déclaré. Le groupement est sorti d'App.jsx dans modules/lohn/lohnabrechnungen.js ;
  // l'écran l'APPELLE (ligne lue ci-dessous). Mêmes fixtures, mêmes attentes, 3 → 3 tests, 5 → 6 expect.
  const zl = zeile("{lohn.length?lohnabrechnungenGruppen(lohn,mas,q).map(");
  const kopf = zeile("const kopfName=(k,list)=>");
  const lohn = [{ maId: "id-aa1", name: "Zora Zimmer" }, { maId: "id-zz9", name: "Bertil B. (alt)" }, { name: "Ohne Akte" }];
  const mas = [{ id: "id-zz9", name: "Bertil Bornemann" }, { id: "id-aa1", name: "Zora Zimmer" }];
  const liste = (q) => ausfuehren(`return lohnabrechnungenGruppen(lohn,mas,q).map((g)=>g.titel);`, { lohnabrechnungenGruppen, lohn, mas, q });
  it("l'écran appelle la fonction, et l'en-tête garde kopfName (même règle de titre)", () => {
    expect(zl).toContain("lohnabrechnungenGruppen(lohn,mas,q).map(({key:name,liste:list})=>(");
    expect(kopf).toContain("const kopfName=(k,list)=>(mas.find(m=>m.id===k)||{}).name||(list[0]&&list[0].name)||k;");
  });
  it("titres = noms des Stammdaten (repli : le nom du bulletin), triés par nom", () => {
    expect(liste("")).toEqual(["Bertil Bornemann", "Ohne Akte", "Zora Zimmer"]);
  });
  it("« Bertil Bornemann » retrouve ses bulletins (la liste se vidait)", () => {
    expect(liste("Bertil Bornemann")).toEqual(["Bertil Bornemann"]);
    expect(liste("zimm")).toEqual(["Zora Zimmer"]);
  });
  it("l'en-tête affiche le nom, pas la clé", () => {
    expect(zeile('<div key={name} className="dayblk">')).toContain('<div className="dayname">{kopfName(name,list)}</div>');
  });
});
