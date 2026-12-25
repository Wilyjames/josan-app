// ============================================================
//  09.11 · MA-DESIGN-2c (A 00:35Z, AUDIT DE PARITÉ, bloquant) — Heute palette (MaHeuteTor) lisait les props de
//  sakraEl sans le rendre : UnterwegsLeiste, la SEULE à lancer la file hors ligne (unterwegs-sync au montage, à
//  `online`, « Jetzt übertragen »), n'était plus montée. Les signatures prises hors ligne ne repartaient plus.
//   ① MaHeuteTor passe à MaHeute une UnterwegsLeiste (mêmes props que dans SakraMappe), `still`, habit palette ;
//      MaHeute la place sur les deux mises en page ; le repli « alt » reste celui d'avant ;
//   ② `still` : muette en ligne sans geste (images palette inchangées), parle hors ligne ; sans `still`, la bande
//      d'avant ne bouge pas ;
//   ③ sonde navigateur (scripts/css-mobil/ma-heute-unterwegs.mjs, MA-13/MA-2, 390/1440, clair/sombre) : module de
//      synchro chargé, écouteur `online` qui relance la synchro, geste en file montré et rejugé au montage : 0 ;
//   ④ mutants : la bande retirée de la porte → rouge ; relevé du mutant (synchro bloquée) rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaHeuteTor from "../../ma-design/MaHeuteTor.jsx";
import UnterwegsLeiste from "../../../components/UnterwegsLeiste.jsx";

const TOR = readFileSync(new URL("../../ma-design/MaHeuteTor.jsx", import.meta.url), "utf8");
const HEUTE = readFileSync(new URL("../../ma-design/MaHeute.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const Sakra = () => null;
const SAKRA = createElement(Sakra, { name: "MA-13", mappe: { gemessen: true }, unterwegs: { quelle: "live", dokumente: [] }, maId: "ma-13", person: { name: "MA-13" }, onDokument: () => {} });
const LAGE = createElement("div", null, createElement("i", { name: "MA-13" }));
const bande = (el) => { const kind = el && el.props && el.props.children; return kind && kind.props ? kind.props.unterwegs : undefined; };
const tor = (src) => src.includes('unterwegs={sakraEl ? <UnterwegsLeiste unterwegs={S.unterwegs || null} mappe={S.mappe || null} name={S.name || ""} maId={S.maId || null}')
  && src.includes('person={S.person || null} onDokument={S.onDokument || null} still klasse="mx-card mx-q-uw" /> : null}');
const heute = (src) => src.includes("{held}{unterwegs}{aushaenge}{aufgaben}{leise}{josan}") && src.includes("{held}{unterwegs}{alles}{weitere}{woche}{aushaenge}{aufgaben}{zu}{lageKarte}{leise}{josan}");

describe("MA-DESIGN-2c · Heute remonte la bande Unterwegs (file hors ligne)", () => {
  it("① la porte la passe, MaHeute la place, le repli ne bouge pas", () => {
    const b = bande(MaHeuteTor({ lageEl: LAGE, sakraEl: SAKRA, alt: false }));
    expect(b && b.type).toBe(UnterwegsLeiste);
    expect(b.props).toMatchObject({ still: true, klasse: "mx-card mx-q-uw", maId: "ma-13", unterwegs: { quelle: "live" }, mappe: { gemessen: true } });
    expect(tor(TOR)).toBe(true); expect(heute(HEUTE)).toBe(true);
    const alt = MaHeuteTor({ lageEl: LAGE, sakraEl: SAKRA, alt: true });
    expect(alt.props.children).toEqual([LAGE, SAKRA]);
  });
  it("② still : muette en ligne sans geste ; hors ligne elle parle ; sans still, la bande d'avant", () => {
    const r = (p) => renderToStaticMarkup(createElement(UnterwegsLeiste, { name: "MA-13", maId: "ma-13", ...p }));
    expect(r({ unterwegs: { quelle: "live", dokumente: [] }, still: true, klasse: "mx-card mx-q-uw" })).toBe("");
    expect(r({ unterwegs: { quelle: "keine", grund: "keine" }, still: true, klasse: "mx-card mx-q-uw" })).toContain('<section class="mx-card mx-q-uw" data-anker="ln-unterwegs"');
    expect(r({ unterwegs: { quelle: "live", dokumente: [] } })).toContain('<section class="sm-abs uw" data-anker="ln-unterwegs" data-quelle="live"');
  });
  it("③ sonde navigateur : 0", () => {
    const j = json("ma-heute-unterwegs.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0); expect(Object.keys(j.faelle).length).toBe(16);
    for (const [k, f] of Object.entries(j.faelle)) {
      expect(f.syncGeladen && f.onlineSync).toBe(true);
      expect(f.karte).toBe(k.includes("-geste-"));
      if (f.karte) expect([f.palette, f.geste, f.knopf, f.gelaufen]).toEqual([true, true, true, true]);
    }
  });
  it("④ mutants → rouge", () => {
    const ohne = TOR.replace(/\n {6}\/\/ Audit de parité[\s\S]*? : null}/, "");
    expect(tor(ohne)).toBe(false);
    expect(heute(HEUTE.replaceAll("{held}{unterwegs}", "{held}"))).toBe(false);
    const mu = json("ma-heute-unterwegs-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
    expect(mu.faelle["ma-13-geste-390-hell"].fehler).toEqual(expect.arrayContaining(["module de synchro non chargé", "aucun écouteur online qui relance la synchro", "geste en file invisible"]));
  });
});
