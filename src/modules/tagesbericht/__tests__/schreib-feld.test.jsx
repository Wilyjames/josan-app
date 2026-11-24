// TAGESBERICHT · A11 — SchreibFeld, TextAnzeige et ThemaKarte intégrée (24.11.2026). MONDE INVENTÉ (phrases de
// démo, aucune personne, aucune donnée du classeur).
//  ① rendu RÉEL (react-dom/server) : la grande zone, la barre (aria-label allemands, 44 px par classe), le compteur,
//     la Vorschau d'elle-même dès qu'une forme existe, nurLesen = lecture seule ; TextAnzeige : chaque forme, un texte
//     ancien comme avant, un <script> tapé reste du texte ; ThemaKarte : trois SchreibFeld, lecture formatée.
//  ② COMPORTEMENT (moteur miniHooks du dépôt, sans navigateur) : boutons et bascule (aria-pressed), Ctrl/Cmd+B/I/U,
//     Ctrl+S qui remonte, Textmarker (palette maison), listes et Entrée, Absatz, collage nu, limite, « Groß schreiben »
//     (<dialog>, Fertig, Échap), Vorschau, un seul arrêt de Tab dans la barre, disabled, onBlur ; ThemaKarte → onAendern.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { TEXT_MAX } from "../konstanten.js";

const quelle = (f) => readFileSync(fileURLToPath(new URL("../" + f, import.meta.url)), "utf8");
const LABELS = ["Fett", "Kursiv", "Unterstrichen", "Textmarker", "Aufzählung", "Nummerierung", "Checkliste", "Absatz", "Vorschau", "Groß schreiben"];

// ① ------------------------------------------------------------------------------------------------
describe("① rendu réel (react-dom/server)", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: SchreibFeld } = await import("../components/SchreibFeld.jsx");
  const { default: TextAnzeige } = await import("../components/TextAnzeige.jsx");
  const { default: ThemaKarte } = await import("../components/ThemaKarte.jsx");
  const feld = (props) => renderToStaticMarkup(<SchreibFeld id="f1" value="" onChange={() => {}} {...props} />);
  const anzeige = (text) => renderToStaticMarkup(<TextAnzeige text={text} />);

  it("la grande zone : un textarea à l'id donné, ≥ 8 lignes, limite TEXT_MAX, aria transmis, compteur", () => {
    const h = feld({ value: "Karten geprüft", "aria-describedby": "h1 z1", "aria-invalid": "true", zaehlerId: "z1" });
    expect((h.match(/<textarea/g) || []).length).toBe(1);
    expect(h).toMatch(/<textarea[^>]*id="f1"/);
    expect(h).toMatch(/<textarea[^>]*class="tb-schreib-text"/);
    expect(Number(/rows="(\d+)"/.exec(h)[1])).toBeGreaterThanOrEqual(8);
    expect(h).toContain(`maxLength="${TEXT_MAX}"`);
    expect(h).toMatch(/aria-describedby="h1 z1"/);
    expect(h).toMatch(/aria-invalid="true"/);
    expect(h).toMatch(new RegExp(`<span id="z1" class="tb-hinweis tb-schreib-zaehler">14 / ${TEXT_MAX}</span>`));
    // les lignes suivent le texte au-delà de 8
    expect(Number(/rows="(\d+)"/.exec(feld({ value: "x\n".repeat(20) }))[1])).toBe(22);
  });

  it("la barre : role=toolbar, les dix boutons aux aria-label allemands, type=button, un seul arrêt de Tab", () => {
    const h = feld({ value: "Text" });
    expect(h).toMatch(/<div class="tb-werkzeugleiste" role="toolbar" aria-label="Textformat" aria-controls="f1">/);
    const knoepfe = [...h.matchAll(/<button([^>]*)>/g)].map((m) => m[1]);
    expect(knoepfe.map((k) => /aria-label="([^"]+)"/.exec(k)[1])).toEqual(LABELS);
    expect(knoepfe.every((k) => /type="button"/.test(k) && /class="tb-schreib-knopf/.test(k))).toBe(true);
    expect(knoepfe.filter((k) => /tabindex="0"/i.test(k))).toHaveLength(1);
    expect(knoepfe.filter((k) => /aria-pressed="false"/.test(k)).length).toBe(7);   // F K U, 3 listes, Vorschau
    expect(h).toMatch(/aria-label="Fett"[^>]*aria-keyshortcuts="Control\+B Meta\+B"/);
    expect(h).toMatch(/aria-label="Textmarker"[^>]*aria-expanded="false"/);
    expect(h).not.toContain("<select");                                    // Wortlaut 459 : jamais de liste native
  });

  it("la Vorschau s'ouvre d'elle-même dès qu'une forme existe ; un texte nu n'en a pas", () => {
    expect(feld({ value: "nur Text" })).not.toContain("tb-schreib-vorschau");
    const h = feld({ value: "ein **Wort**" });
    expect(h).toContain('class="tb-schreib-vorschau"');
    expect(h).toContain("<strong>Wort</strong>");
    expect(h).toMatch(/aria-label="Vorschau"[^>]*aria-pressed="true"/);
  });

  it("le compteur se signale à l'approche de la limite (≥ 90 %)", () => {
    expect(feld({ value: "x".repeat(Math.floor(TEXT_MAX * 0.89)) })).not.toContain("tb-schreib-zaehler--nah");
    expect(feld({ value: "x".repeat(Math.floor(TEXT_MAX * 0.9)) })).toContain("tb-schreib-zaehler--nah");
  });

  it("nurLesen : la lecture formatée seule, ni champ ni barre", () => {
    const h = feld({ value: "**fett**", nurLesen: true });
    expect(h).not.toMatch(/<(textarea|button|input|select)\b/);
    expect(h).toContain("<strong>fett</strong>");
    const leer = feld({ value: "", nurLesen: true });
    expect(leer).toContain("tb-schreib-anzeige--leer");
    expect(leer).toContain("—");
  });

  it("TextAnzeige : paragraphes, sauts, gras, italique, souligné, quatre feutres, listes, cases", () => {
    const h = anzeige("A **F** //K// __U__ ==G== =g=N=g= =b=B=b= =r=R=r=\nzwei\n\n- p\n- q\n\n3. drei\n4. vier\n\n[ ] offen\n[x] fertig");
    expect(h).toContain('<div class="tb-schreib-anzeige"><p>A <strong>F</strong> <em>K</em> <u>U</u> <mark class="tb-marker-gelb">G</mark> <mark class="tb-marker-gruen">N</mark> <mark class="tb-marker-blau">B</mark> <mark class="tb-marker-rosa">R</mark><br/>zwei</p>');
    expect(h).toContain('<ul class="tb-schreib-liste"><li>p</li><li>q</li></ul>');
    expect(h).toContain('<ol class="tb-schreib-liste"><li value="3">drei</li><li value="4">vier</li></ol>');
    expect(h).toContain('<li data-erledigt="nein"><span class="tb-schreib-haken" role="img" aria-label="offen">☐</span> offen</li>');
    expect(h).toContain('<li data-erledigt="ja"><span class="tb-schreib-haken" role="img" aria-label="erledigt">☑</span> fertig</li>');
  });

  it("TEXTE ANCIEN : un texte nu s'affiche comme avant — ses signes, ses sauts, ses paragraphes", () => {
    expect(anzeige("Karten geprüft")).toBe('<div class="tb-schreib-anzeige"><p>Karten geprüft</p></div>');
    expect(anzeige("Zeile eins\nZeile zwei\n\nNeuer Absatz")).toBe('<div class="tb-schreib-anzeige"><p>Zeile eins<br/>Zeile zwei</p><p>Neuer Absatz</p></div>');
    expect(anzeige("5 * 3 = 15, a == b, rechnung__v2, *wichtig*")).toBe('<div class="tb-schreib-anzeige"><p>5 * 3 = 15, a == b, rechnung__v2, *wichtig*</p></div>');
  });

  it("AUCUN HTML : un <script> tapé, des balises, des entités restent du texte échappé", () => {
    const h = anzeige('<script>alert(1)</script> **<img src=x onerror="alert(1)">** &amp;');
    expect(h).not.toContain("<script");
    expect(h).not.toContain("<img");
    expect(h).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(h).toContain("<strong>&lt;img src=x onerror=&quot;alert(1)&quot;&gt;</strong>");
    expect(h).toContain("&amp;amp;");
  });

  it("source : ni dangerouslySetInnerHTML ni innerHTML, ni couleur ni style en ligne, classes tb-* seulement, textes par tt()", () => {
    for (const f of ["components/SchreibFeld.jsx", "components/TextAnzeige.jsx", "components/ThemaKarte.jsx", "textFormat.js"]) {
      const q = quelle(f);
      expect(q, f).not.toMatch(/dangerouslySetInnerHTML|innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment/);
      expect(q, f).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
      expect(q, f).not.toMatch(/style=\{/);
      expect(q, f).not.toMatch(/from\s+["'][^"']*(lohn|abwesenheit|zeitbefund|stundenzettel)/i);
      for (const k of q.matchAll(/className=["{]"?([^"}]+)/g)) for (const c of k[1].split(/\s+/).filter((c) => /^[a-z]/.test(c))) expect(c, f).toMatch(/^tb-/);
    }
    expect(quelle("textFormat.js")).not.toMatch(/from\s+["']react/);
    for (const f of ["components/SchreibFeld.jsx", "components/TextAnzeige.jsx"]) expect(quelle(f)).toContain("tt(");
  });

  it("ThemaKarte : trois SchreibFeld (labels liés, hinweis, compteur), lecture formatée en nurLesen", () => {
    const thema = { id: "t1", titel: "Belege abgleichen" };
    const eintrag = { erledigt: "**Belege** 1–12 abgeglichen", geplant: "- Rest morgen", zielbezug: null };
    const h = renderToStaticMarkup(<ThemaKarte thema={thema} nr={1} eintrag={eintrag} idPraefix="tk" onAendern={() => {}} />);
    expect((h.match(/<textarea[^>]*class="tb-schreib-text"/g) || []).length).toBe(3);
    expect((h.match(/role="toolbar"/g) || []).length).toBe(3);
    for (const m of h.matchAll(/<label class="tb-feld-label" for="([^"]+)"/g)) expect(h).toMatch(new RegExp(`<textarea[^>]*id="${m[1]}"`));
    expect(h).toMatch(/aria-describedby="tk-t1-erledigt-hinweis tk-t1-erledigt-zaehler"/);
    expect(h).toContain(`<span id="tk-t1-erledigt-zaehler" class="tb-hinweis tb-schreib-zaehler">27 / ${TEXT_MAX}</span>`);
    expect(h).toContain("Pro Thema konkret, mit Bezug und Ergebnis");
    const l = renderToStaticMarkup(<ThemaKarte thema={thema} nr={1} eintrag={eintrag} idPraefix="tk" nurLesen />);
    expect(l).not.toMatch(/<(textarea|button)\b/);
    expect(l).toContain("<strong>Belege</strong> 1–12 abgeglichen");
    expect(l).toContain('<ul class="tb-schreib-liste"><li>Rest morgen</li></ul>');
    expect(l).toMatch(/role="group" aria-labelledby="tk-t1-erledigt-label"/);
    expect(l).toContain("—");                                              // le champ vide
  });

  it("ThemaKarte : la saisie non enregistrée (EingabeRest) se montre formatée, avec Übernehmen / Verwerfen", () => {
    const h = renderToStaticMarkup(<ThemaKarte thema={{ id: "t1", titel: "X" }} nr={1} eintrag={{ erledigt: "Server" }} idPraefix="tk"
      rest={{ erledigt: "Meine **Fassung**" }} onRest={() => {}} onAendern={() => {}} />);
    expect(h).toMatch(/data-anker="tagesbericht\.rest\.t1:erledigt"[^>]*>.*Deine nicht gespeicherte Eingabe.*<strong>Fassung<\/strong>.*Übernehmen.*Verwerfen/s);
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("② comportement (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: SchreibFeld } = await import("../components/SchreibFeld.jsx");
  const { default: ThemaKarte } = await import("../components/ThemaKarte.jsx");

  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const knopf = (b, label) => { const k = alle(b, (n) => n.type === "button" && n.props["aria-label"] === label); expect(k.length, label).toBe(1); return k[0]; };
  const feldIn = (b) => { const f = alle(b, (n) => n.type === "textarea"); expect(f).toHaveLength(1); return f[0]; };
  const waehlen = (b, a, e = a) => feldIn(b).props.onSelect({ target: { selectionStart: a, selectionEnd: e } });
  const druck = (b, label) => knopf(b, label).props["aria-pressed"];

  // une scène qui tient la valeur, comme ThemaKarte/TagEditor : onChange(text) → value
  let aenderungen;
  function Buehne({ start = "", ...rest }) {
    const [v, setV] = R.useState(start);
    return <SchreibFeld id="f1" value={v} onChange={(t) => { aenderungen.push(t); setV(t); }} {...rest} />;
  }
  const wert = () => aenderungen.at(-1);
  beforeEach(() => { zuruecksetzen(); aenderungen = []; });

  it("Fett : la sélection s'entoure, aria-pressed le dit, re-cliquer retire", async () => {
    const e = <Buehne start="Hallo Welt" />;
    let b = await rendern(e, R);
    waehlen(b, 6, 10); b = await rendern(e, R, 1);
    expect(druck(b, "Fett")).toBe("false");
    knopf(b, "Fett").props.onClick(); b = await rendern(e, R, 1);
    expect(wert()).toBe("Hallo **Welt**");
    expect(druck(b, "Fett")).toBe("true");
    expect(feldIn(b).props.value).toBe("Hallo **Welt**");
    knopf(b, "Fett").props.onClick(); b = await rendern(e, R, 1);
    expect(wert()).toBe("Hallo Welt");
    expect(druck(b, "Fett")).toBe("false");
  });

  it("Kursiv et Unterstrichen se cumulent ; chaque bouton dit son état", async () => {
    const e = <Buehne start="ein Wort" />;
    let b = await rendern(e, R);
    waehlen(b, 4, 8); b = await rendern(e, R, 1);
    knopf(b, "Kursiv").props.onClick(); b = await rendern(e, R, 1);
    knopf(b, "Unterstrichen").props.onClick(); b = await rendern(e, R, 1);
    expect(wert()).toBe("ein //__Wort__//");
    expect([druck(b, "Fett"), druck(b, "Kursiv"), druck(b, "Unterstrichen")]).toEqual(["false", "true", "true"]);
  });

  it("raccourcis Ctrl+B, Cmd+I, Ctrl+U ; Ctrl+S n'est pas pris (TagEditor l'écoute) ; Alt+Ctrl+B non plus", async () => {
    const e = <Buehne start="eins zwei" />;
    let b = await rendern(e, R);
    const taste = (key, mod) => { const ev = { key, ...mod, target: { selectionStart: 0, selectionEnd: 4 }, preventDefault: vi.fn() }; feldIn(b).props.onKeyDown(ev); return ev; };
    let ev = taste("b", { ctrlKey: true }); b = await rendern(e, R, 1);
    expect(ev.preventDefault).toHaveBeenCalled();
    expect(wert()).toBe("**eins** zwei");
    ev = taste("s", { ctrlKey: true });
    expect(ev.preventDefault).not.toHaveBeenCalled();
    ev = taste("B", { ctrlKey: true, altKey: true });
    expect(ev.preventDefault).not.toHaveBeenCalled();
    expect(aenderungen).toHaveLength(1);
    b = await rendern(e, R, 1);
    feldIn(b).props.onKeyDown({ key: "i", metaKey: true, target: { selectionStart: 9, selectionEnd: 13 }, preventDefault() {} }); b = await rendern(e, R, 1);
    expect(wert()).toBe("**eins** //zwei//");
    feldIn(b).props.onKeyDown({ key: "u", ctrlKey: true, target: { selectionStart: 11, selectionEnd: 15 }, preventDefault() {} }); b = await rendern(e, R, 1);
    expect(wert()).toBe("**eins** //__zwei__//");
  });

  it("Textmarker : une palette maison (4 teintes, aria-pressed), une teinte remplace l'autre, re-cliquer retire", async () => {
    const e = <Buehne start="x Wort y" />;
    let b = await rendern(e, R);
    expect(alle(b, (n) => n.type === "button" && /^Textmarker /.test(n.props["aria-label"] || ""))).toHaveLength(0);
    waehlen(b, 2, 6);
    knopf(b, "Textmarker").props.onClick(); b = await rendern(e, R, 1);
    expect(knopf(b, "Textmarker").props["aria-expanded"]).toBe("true");
    const farben = alle(b, (n) => n.type === "button" && /^Textmarker /.test(n.props["aria-label"] || ""));
    expect(farben.map((k) => k.props["aria-label"])).toEqual(["Textmarker Gelb", "Textmarker Grün", "Textmarker Blau", "Textmarker Rosa"]);
    expect(farben.every((k) => k.props.className.includes("tb-schreib-farbe"))).toBe(true);
    expect(alle(b, (n) => n.type === "select")).toHaveLength(0);
    knopf(b, "Textmarker Grün").props.onClick(); b = await rendern(e, R, 1);
    expect(wert()).toBe("x =g=Wort=g= y");
    expect(knopf(b, "Textmarker").props["aria-expanded"]).toBe("false");    // la palette se referme
    knopf(b, "Textmarker").props.onClick(); b = await rendern(e, R, 1);
    expect(druck(b, "Textmarker Grün")).toBe("true");
    knopf(b, "Textmarker Rosa").props.onClick(); b = await rendern(e, R, 1);
    expect(wert()).toBe("x =r=Wort=r= y");
    knopf(b, "Textmarker").props.onClick(); b = await rendern(e, R, 1);
    knopf(b, "Textmarker Rosa").props.onClick(); await rendern(e, R, 1);
    expect(wert()).toBe("x Wort y");
  });

  it("listes : Aufzählung, Nummerierung, Checkliste (bascule) ; Entrée continue la liste, Entrée sur un point vide la finit", async () => {
    const e = <Buehne start="eins" />;
    let b = await rendern(e, R);
    waehlen(b, 4);
    knopf(b, "Aufzählung").props.onClick(); b = await rendern(e, R, 1);
    expect(wert()).toBe("- eins");
    expect(druck(b, "Aufzählung")).toBe("true");
    const enter = (pos) => { const ev = { key: "Enter", target: { selectionStart: pos, selectionEnd: pos }, preventDefault: vi.fn() }; feldIn(b).props.onKeyDown(ev); return ev; };
    let ev = enter(6); b = await rendern(e, R, 1);
    expect(ev.preventDefault).toHaveBeenCalled();
    expect(wert()).toBe("- eins\n- ");
    enter(9); b = await rendern(e, R, 1);
    expect(wert()).toBe("- eins\n");
    waehlen(b, 0, 6);
    knopf(b, "Nummerierung").props.onClick(); b = await rendern(e, R, 1);
    expect(wert()).toBe("1. eins\n");
    knopf(b, "Checkliste").props.onClick(); b = await rendern(e, R, 1);
    expect(wert()).toBe("[ ] eins\n");
    knopf(b, "Checkliste").props.onClick(); b = await rendern(e, R, 1);
    expect(wert()).toBe("eins\n");
    // hors liste, Entrée reste au navigateur
    ev = enter(2);
    expect(ev.preventDefault).not.toHaveBeenCalled();
  });

  it("Absatz : un paragraphe neuf au curseur (une ligne vide)", async () => {
    const e = <Buehne start="Erster Satz. Zweiter Satz." />;
    let b = await rendern(e, R);
    waehlen(b, 12, 13);
    knopf(b, "Absatz").props.onClick(); await rendern(e, R, 1);
    expect(wert()).toBe("Erster Satz.\n\nZweiter Satz.");
  });

  it("coller : seulement le texte nu (jamais le HTML du presse-papier), paragraphes gardés, coupé à la limite", async () => {
    const e = <Buehne start="AB" max={12} />;
    let b = await rendern(e, R);
    const getData = vi.fn((typ) => (typ === "text/plain" ? "eins\r\n\r\n\r\nzwei drei vier" : "<b onclick=x>eins</b>"));
    const ev = { clipboardData: { getData }, target: { selectionStart: 1, selectionEnd: 1 }, preventDefault: vi.fn() };
    feldIn(b).props.onPaste(ev); await rendern(e, R, 1);
    expect(ev.preventDefault).toHaveBeenCalled();
    expect(getData.mock.calls.map((c) => c[0])).toEqual(["text/plain"]);
    expect(wert()).toBe("Aeins\n\nzweiB");
    expect(wert().length).toBe(12);
  });

  it("la limite : une forme qui dépasserait max ne change rien", async () => {
    const e = <Buehne start="xxxxxxxxxx" max={12} />;
    let b = await rendern(e, R);
    waehlen(b, 0, 10);
    knopf(b, "Fett").props.onClick(); b = await rendern(e, R, 1);
    expect(aenderungen).toHaveLength(0);
    expect(feldIn(b).props.maxLength).toBe(12);
  });

  it("Groß schreiben : une feuille <dialog> avec la même barre, le même champ (même id), Fertig et Échap la ferment", async () => {
    const e = <Buehne start="Langer **Text**" titel="Erledigt — was genau? Ergebnis?" />;
    let b = await rendern(e, R);
    expect(alle(b, (n) => n.type === "dialog")).toHaveLength(0);
    knopf(b, "Groß schreiben").props.onClick(); b = await rendern(e, R, 1);
    const dlg = alle(b, (n) => n.type === "dialog");
    expect(dlg).toHaveLength(1);
    expect(dlg[0].props.className).toBe("tb-schreib-blatt");
    expect(typeof dlg[0].props.ref).toBe("function");                  // ouverte en modale par showModal()
    const titelId = dlg[0].props["aria-labelledby"];
    expect(text(alle(dlg[0], (n) => n.props && n.props.id === titelId)[0])).toBe("Erledigt — was genau? Ergebnis?");
    expect(alle(dlg[0], (n) => n.type === "textarea")).toHaveLength(1);
    expect(feldIn(b).props.id).toBe("f1");
    expect(alle(dlg[0], (n) => n.props && n.props.role === "toolbar")).toHaveLength(1);
    expect(alle(b, (n) => n.props && n.props.role === "toolbar")).toHaveLength(1);
    expect(alle(b, (n) => n.props && n.props["aria-label"] === "Groß schreiben")).toHaveLength(0);
    // à la place du champ : la lecture formatée
    expect(alle(b, (n) => n.type === "strong").length).toBeGreaterThan(0);
    // on écrit dans la feuille comme dans le champ
    feldIn(b).props.onChange({ target: { value: "Langer **Text**, mehr" } }); b = await rendern(e, R, 1);
    expect(wert()).toBe("Langer **Text**, mehr");
    const fertig = alle(b, (n) => n.type === "button" && n.props["data-knopf"] === "fertig");
    expect(fertig).toHaveLength(1);
    expect(text(fertig[0])).toBe("Fertig");
    fertig[0].props.onClick(); b = await rendern(e, R, 1);
    expect(alle(b, (n) => n.type === "dialog")).toHaveLength(0);
    expect(feldIn(b).props.value).toBe("Langer **Text**, mehr");
    // Échap : l'événement cancel du dialog ferme la feuille (et ne remonte pas aux fenêtres de la maison)
    knopf(b, "Groß schreiben").props.onClick(); b = await rendern(e, R, 1);
    const d2 = alle(b, (n) => n.type === "dialog")[0];
    const stop = vi.fn();
    d2.props.onKeyDown({ key: "Escape", stopPropagation: stop });
    expect(stop).toHaveBeenCalled();
    const cancel = { preventDefault: vi.fn() };
    d2.props.onCancel(cancel); b = await rendern(e, R, 1);
    expect(cancel.preventDefault).toHaveBeenCalled();
    expect(alle(b, (n) => n.type === "dialog")).toHaveLength(0);
  });

  it("le ref de la feuille l'ouvre en modale (showModal) et la referme au démontage", async () => {
    const e = <Buehne start="x" />;
    let b = await rendern(e, R);
    knopf(b, "Groß schreiben").props.onClick(); b = await rendern(e, R, 1);
    const ref = alle(b, (n) => n.type === "dialog")[0].props.ref;
    const n = { open: false, showModal: vi.fn(function () { this.open = true; }), close: vi.fn(function () { this.open = false; }) };
    const aufraeumen = ref(n);
    expect(n.showModal).toHaveBeenCalledTimes(1);
    aufraeumen();
    expect(n.close).toHaveBeenCalledTimes(1);
    expect(ref(null)).toBeUndefined();
  });

  it("Vorschau : d'elle-même avec une forme, se ferme et se rouvre d'un geste", async () => {
    const e = <Buehne start="**fett**" />;
    let b = await rendern(e, R);
    expect(finden(b, "className", "tb-schreib-vorschau")).toHaveLength(1);
    knopf(b, "Vorschau").props.onClick(); b = await rendern(e, R, 1);
    expect(finden(b, "className", "tb-schreib-vorschau")).toHaveLength(0);
    expect(druck(b, "Vorschau")).toBe("false");
    knopf(b, "Vorschau").props.onClick(); b = await rendern(e, R, 1);
    expect(finden(b, "className", "tb-schreib-vorschau")).toHaveLength(1);
  });

  it("la barre n'a qu'un arrêt de Tab : les flèches, Début et Fin le déplacent", async () => {
    const e = <Buehne start="x" />;
    let b = await rendern(e, R);
    const leiste = () => alle(b, (n) => n.props && n.props.role === "toolbar")[0];
    const null0 = () => alle(leiste(), (n) => n.type === "button").map((k) => k.props.tabIndex);
    expect(null0()).toEqual([0, -1, -1, -1, -1, -1, -1, -1, -1, -1]);
    leiste().props.onKeyDown({ key: "ArrowRight", preventDefault() {}, currentTarget: null }); b = await rendern(e, R, 1);
    expect(null0().indexOf(0)).toBe(1);
    leiste().props.onKeyDown({ key: "ArrowLeft", preventDefault() {}, currentTarget: null }); b = await rendern(e, R, 1);
    leiste().props.onKeyDown({ key: "ArrowLeft", preventDefault() {}, currentTarget: null }); b = await rendern(e, R, 1);
    expect(null0().indexOf(0)).toBe(9);
    leiste().props.onKeyDown({ key: "Home", preventDefault() {}, currentTarget: null }); b = await rendern(e, R, 1);
    expect(null0().indexOf(0)).toBe(0);
    leiste().props.onKeyDown({ key: "End", preventDefault() {}, currentTarget: null }); b = await rendern(e, R, 1);
    expect(null0().indexOf(0)).toBe(9);
  });

  it("un bouton de la barre ne prend pas le focus du champ (mousedown retenu) ; onBlur est transmis", async () => {
    const blur = vi.fn();
    const e = <Buehne start="x" onBlur={blur} />;
    const b = await rendern(e, R);
    const md = { preventDefault: vi.fn() };
    knopf(b, "Fett").props.onMouseDown(md);
    expect(md.preventDefault).toHaveBeenCalled();
    feldIn(b).props.onBlur({ target: { selectionStart: 1, selectionEnd: 1 } });
    expect(blur).toHaveBeenCalledTimes(1);
  });

  it("disabled : champ et barre inertes, aucun changement", async () => {
    const e = <Buehne start="Text" disabled />;
    const b = await rendern(e, R);
    expect(feldIn(b).props.disabled).toBe(true);
    expect(alle(b, (n) => n.type === "button").every((k) => k.props.disabled === true)).toBe(true);
    waehlen(b, 0, 4);
    knopf(b, "Fett").props.onClick();
    feldIn(b).props.onPaste({ clipboardData: { getData: () => "x" }, preventDefault() {}, target: { selectionStart: 0, selectionEnd: 0 } });
    expect(aenderungen).toHaveLength(0);
  });

  it("ThemaKarte intégrée : la barre d'un champ écrit par onAendern(feld, texte), comme la frappe", async () => {
    const onAendern = vi.fn();
    const e = <ThemaKarte thema={{ id: "t1", titel: "Post verteilen" }} nr={1} idPraefix="tk" eintrag={{ erledigt: "Post verteilt", geplant: "", zielbezug: "" }} onAendern={onAendern} />;
    const b = await rendern(e, R);
    const felder = alle(b, (n) => n.type === "textarea");
    expect(felder.map((f) => f.props.id)).toEqual(["tk-t1-erledigt", "tk-t1-geplant", "tk-t1-zielbezug"]);
    felder[0].props.onSelect({ target: { selectionStart: 0, selectionEnd: 4 } });
    const leiste = alle(b, (n) => n.props && n.props.role === "toolbar")[0];
    expect(leiste.props["aria-controls"]).toBe("tk-t1-erledigt");
    alle(leiste, (n) => n.type === "button" && n.props["aria-label"] === "Unterstrichen")[0].props.onClick();
    expect(onAendern).toHaveBeenLastCalledWith("erledigt", "__Post__ verteilt");
    felder[1].props.onChange({ target: { value: "Morgen Rest" } });
    expect(onAendern).toHaveBeenLastCalledWith("geplant", "Morgen Rest");
  });
});
