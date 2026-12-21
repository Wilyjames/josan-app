import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { quelle } from "./_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();
const CSS = readFileSync(new URL("../styles.js", import.meta.url), "utf8");
const OFFLINE = readFileSync(new URL("../components/OfflineLeiste.jsx", import.meta.url), "utf8");

describe("Stammdaten autosave et pied de menu", () => {
  it("fait passer les Stammdaten par une file latest-wins", () => {
    expect(APP).toContain("letzteSchreibfolge");
    expect(APP).toContain("stammdatenFolge.plane(geordnet)");
  });

  it("contient chaque avis de la file dans la largeur du menu", () => {
    expect(CSS).toMatch(/\.side-foot>\.fuss-warte[\s\S]*grid-column:1\/-1/);
    expect(CSS).toMatch(/\.side-foot\{[^}]*min-width:0;max-width:100%/);
  });

  it("réessaie automatiquement les écritures réseau et n'affiche plus Jetzt senden", () => {
    expect(OFFLINE).toContain("const autoTimer = setInterval");
    expect(OFFLINE).not.toContain('tt("Jetzt senden")');
  });

  it("rejoue les mutations Mitarbeiter sur une lecture fraîche et par identifiant", () => {
    expect(APP).toContain('sSeriell("app:stammdaten",async()=>');
    expect(APP).toContain("const frisch=normSd(await stammdatenLesen())");
    expect(APP).toContain('x&&x.id===id?{...x,[f]:wert}:x');
    expect(APP).toContain("await mitarbeiterSchreiben(frisch=>");
  });

  it("formate le téléphone sans enregistrer chaque caractère", () => {
    expect(APP).toContain("anzeigen={formatTel} normalisieren={normTel}");
    expect(APP).toContain("onBlur={speichern}");
    expect(APP).toContain('onSpeichern={v=>upd(m.id,"tel",v)}');
  });
});
