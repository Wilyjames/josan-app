// ============================================================
//  BUGS-947 · L01 · S026-7 — addWeek ne recalait pas sur le lundi
//
//  Les deux appelants passent la date brute du champ, et le seul garde-fou
//  etait un texte d'aide disant d'entrer le lundi. Un mercredi saisi
//  stockait donc `monday` = mercredi sous un `tag` calcule comme lundi : les
//  decalages de jour (`dayDate(monday,d)`) et le tri partaient de travers,
//  sans aucune erreur.
// ============================================================
import { describe, expect, it } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive (_fenster.js porte la loi)
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S026-7 · addWeek ne recalait pas sur le lundi", () => {
  it("addWeek recule jusqu au lundi de la semaine saisie", () => {
    expect(APP).not.toContain("  const addWeek=(mondayStr)=>{const m=new Date(mondayStr);m.setHours(0,0,0,0);\n    if(isNaN(m))return");
    expect(APP).toContain("  const addWeek=(mondayStr)=>{const m=new Date(mondayStr);m.setHours(0,0,0,0);if(!isNaN(m))m.setDate(m.getDate()-((m.getDay()+6)%7));");
  });

  it("une date illisible n est pas recalee, elle est refusee comme avant", () => {
    const i=APP.indexOf("const addWeek=(mondayStr)=>{");
    const corps=koerperAb(APP,i);
    expect(corps).toContain("if(!isNaN(m))m.setDate(");
    expect(corps).toContain('if(isNaN(m))return "ungueltig";');
  });

  it("LA REGLE, rejouee sur les sept jours d une semaine", () => {
    // Le jour LOCAL, jamais toISOString() : sous TZ=Europe/Berlin un minuit
    // local devient la veille en UTC — c est le piege meme de cette campagne.
    const jourLocal=(d)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
    const lundiDe=(iso)=>{const m=new Date(iso+"T00:00:00");m.setHours(0,0,0,0);m.setDate(m.getDate()-((m.getDay()+6)%7));return jourLocal(m);};
    // la semaine du lundi 23.03.2026 : les sept jours rendent le 23
    for(const j of ["23","24","25","26","27","28","29"])expect(lundiDe("2026-03-"+j)).toBe("2026-03-23");
    // et le lundi suivant rend bien le 30, pas le 23
    expect(lundiDe("2026-03-30")).toBe("2026-03-30");
  });
});
