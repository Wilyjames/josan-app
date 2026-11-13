// A3-app-T4-02 (audit métier, 13.11) — UNE HEURE CHANGÉE AU KASTEN PUIS QUITTÉE (Tab / clic
// ailleurs) NE PRÉVIENT PERSONNE ET NE LAISSE AUCUNE LIGNE AU VERLAUF.
// Wochenplan › Kasten › jour › champ « Uhrzeit » (GeduldigesFeld ankerName="kasten-uhrzeit") :
// « 06:00-14:00 » → « 13:00-23:00 », puis on quitte le champ sans Entrée.
// GeduldigesFeld, au blur, appelle onCommit (setDay → mut → setData, rendu plus tard) PUIS onBlur
// dans le MÊME évènement (GeduldigesFeld.jsx, handlers.onBlur). onBlur = zeitSitzt, qui relit
// l'heure dans `week` de la fermeture du rendu : c'est encore l'ANCIENNE. zeitWaechter compare
// ancienne/ancienne → null → ni cloche « Uhrzeit geändert » aux confirmés, ni ligne
// « schicht_geaendert » au Verlauf. (Avec Entrée puis blur, le rendu a eu lieu : ça marche.)
// Même câblage sur « Treffpunkt » (kasten-treffpunkt). Rouge sur ee18 ; vert quand l'annonce
// part de la valeur ÉCRITE (onCommit) et non de la semaine du rendu précédent.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { quelle } from "../../_quelle.js";
import { zeitWaechter } from "../../../modules/verlauf/schichtZeit.js";
import { wocheAendern } from "../../../lib/wocheEntwurf.js";

describe("A3-app-T4-02 · Uhrzeit quittée par Tab : le fait doit être annoncé", () => {
  it("témoin : le champ écrit PUIS appelle onBlur dans le même évènement", () => {
    const gf = readFileSync(new URL("../../../components/GeduldigesFeld.jsx", import.meta.url), "utf8");
    const blur = gf.slice(gf.indexOf("onBlur: (e) => {"), gf.indexOf("return (", gf.indexOf("onBlur: (e) => {")));
    expect(blur).toContain('schritt({ art: "verlassen" })');   // schritt → onCommit(wert)
    expect(blur).toMatch(/if \(onBlur && \(angenommen/);       // puis onBlur, même tour
  });

  it("témoin : relire la semaine de la fermeture après l'écriture rend l'ancienne heure → aucun fait", () => {
    const week0 = { tag: "KW-T", blocks: [{ days: [{ uhrzeit: "06:00-14:00" }] }] };
    let store = week0;                                  // le magasin (setData)
    const wache = zeitWaechter();
    const k = "KW-T:0:0:uhrzeit";
    wache.fokus(k, "06:00-14:00");                      // zeitFokus
    store = wocheAendern(store, (w) => { w.blocks[0].days[0].uhrzeit = "13:00-23:00"; }); // onCommit → setDay → mut
    const fakt = wache.blur(k, week0.blocks[0].days[0].uhrzeit, "uhrzeit"); // zeitSitzt lit `week` du rendu
    expect(store.blocks[0].days[0].uhrzeit).toBe("13:00-23:00");
    expect(fakt).toBe(null);                            // le changement est perdu pour la cloche et le Verlauf
  });

  it("App.jsx : l'annonce ne doit pas relire l'heure dans la semaine du rendu précédent", () => {
    const src = quelle();
    const a = src.indexOf("const zeitSitzt=(bi,d,f)=>{");
    expect(a).toBeGreaterThan(0);
    const corps = src.slice(a, src.indexOf("};", a) + 2);
    const relitLaFermeture = corps.includes("const D=week.blocks[bi]&&week.blocks[bi].days[d];")
      && corps.includes("zeitWache.current.blur(schluessel,clean(D[f]),f)");
    const feld = src.slice(src.lastIndexOf("<GeduldigesFeld", src.indexOf('ankerName="kasten-uhrzeit"')), src.indexOf("/>", src.indexOf('ankerName="kasten-uhrzeit"')));
    const memeBlurQueLeCommit = feld.includes('onBlur={()=>zeitSitzt(bi,d,"uhrzeit")}') && feld.includes('onCommit={(v)=>setDay(bi,d,"uhrzeit",v)}');
    expect(relitLaFermeture && memeBlurQueLeCommit,
      "zeitSitzt relit D.uhrzeit dans `week` (rendu d'avant l'écriture) alors que le champ écrit au même blur : le fait est toujours null").toBe(false);
  });
});
