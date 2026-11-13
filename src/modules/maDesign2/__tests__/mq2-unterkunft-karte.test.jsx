// ============================================================
//  08.11 · MA-DESIGN-2c — la nuit à l'Unterkunft dans la colonne détail du Plan (semis MA-C1 : MA-13 loge à la
//  « Pension Musterstadt (Test) » du 02.11 au 20.12) : la ligne héritée (🏠 … · 📍 … · ☎ …, sans carte, collée au
//  bord de la colonne, dk-plan) devient une section de la palette, comme « Meine Fahrgemeinschaft » :
//   ① forme palette : section mx-sd-sec, titre « Unterkunft » à l'icône au trait, rangées mx-kv2 (Haus, Adresse,
//      Kontakt en lien tel:), émoticône 📍 dans la boîte Emo, aucune émoticône brute ;
//   ② le Plan palette (App.jsx, slot) la demande ; l'ancienne forme (Plan hérité) ne bouge pas ; rien sans nuit ;
//   ③ mutants : slot sans `palette`, forme palette rendant la ligne brute → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MQ2_CSS } from "../stil.js";
import { SchichtUnterkunftAnzeige } from "../../unterkunft/components/MaUnterkunftKommend.jsx";
import { quelle } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = quelle();
const SLOT = 'unterkunft:(e,iso)=><SchichtUnterkunft maId={me?.id||""} name={name} datum={iso} palette/>';
const LIEN = ".maapp .mx-q-uk .mx-kv2 a{color:inherit;";
const HAUS = { id: "u1", name: "Pension Musterstadt (Test)", adresse: "Musterweg 5, 00000 Musterstadt", kontakt: "+490000000099",
  belegungen: [{ id: "b1", maId: "ma-13", name: "MA-13", von: "2026-11-02", bis: "2026-12-20" }] };
const r = (p) => renderToStaticMarkup(<SchichtUnterkunftAnzeige unterkuenfte={[HAUS]} maId="ma-13" name="MA-13" datum="2026-11-11" {...p} />);
const palette = (html) => /^<div class="mx-sd-sec mx-q-uk" data-anker="ma-schicht-unterkunft"><h4><svg class="mx-i"[^>]*>[\s\S]*?<\/svg>Unterkunft<\/h4><div class="mx-kv2">/.test(html)
  && html.includes("<b>Pension Musterstadt (Test)</b>") && html.includes('<span class="mx-emo" aria-hidden="true">📍</span>')
  && html.includes('<a href="tel:+490000000099">+490000000099</a>') && !/🏠|☎/.test(html);

describe("MA-DESIGN-2c · Unterkunft dans le Plan palette", () => {
  it("① forme palette", () => { expect(palette(r({ palette: true }))).toBe(true); });
  it("② le Plan palette la demande ; forme héritée inchangée ; rien sans nuit", () => {
    expect(APP).toContain(SLOT);
    expect(r({})).toBe('<div class="mc-line" data-anker="ma-schicht-unterkunft">🏠 <b>Pension Musterstadt (Test)</b> · 📍 Musterweg 5, 00000 Musterstadt · ☎ +490000000099</div>');
    expect(r({ palette: true, datum: "2026-12-21" })).toBe("");
  });
  it("④ le numéro garde l'encre du texte (jamais le bleu du navigateur)", () => {
    expect(MQ2_CSS).toContain(LIEN);
    expect(MQ2_CSS.replace(LIEN, "")).not.toContain(LIEN);   // mutant
  });
  it("③ mutants → rouge", () => {
    expect(APP.replace(SLOT, SLOT.replace(" palette/>", "/>"))).not.toContain(SLOT);
    expect(palette(r({}))).toBe(false);
  });
});
