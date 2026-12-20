// ============================================================
//  BUGS-947 · L01 · S022-1 — une ecriture refusee ne laisse plus de traces d un changement qui n a pas eu lieu
//
//  `upd` posait l'ecriture en fire-and-forget, avec un simple `.catch` qui
//  montre un toast. La suite — l'invalidation des distances depuis l'ANCIEN
//  domicile, et la ligne de Verlauf `mitarbeiter_geaendert` — courait de
//  toute facon. Une ecriture refusee effacait donc des trajets calcules et
//  inscrivait au journal une modification que personne n'a enregistree.
// ============================================================
import { describe, expect, it } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive (_fenster.js porte la loi)
import { readFileSync } from "node:fs";
import { quelle } from "../../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();

describe("S022-1 · une ecriture refusee ne laisse plus de traces d un changement qui n a pas eu lieu", () => {
  it("upd attend son ecriture", () => {
    expect(APP).not.toContain("  const upd=(id,f,v)=>{const aktuell=sd.mitarbeiter.find");
    // 29.10.2026 · K3-FIX-BEISEITE (Koordinator #36 6493588078) : `upd` prüft vorher, ob der Server dieses Feld annimmt
    //  (fix/beiseite-verweigert, stammGruppeDarf : maDarf / emailDarf) — sonst landete die Schreibung als « verweigert » beiseite.
    expect(APP).toContain('  const upd=async(id,f,v)=>{if(!(f==="email"?emailDarf:maDarf))return;const aktuell=sd.mitarbeiter.find');
  });

  it("elle est gardee, et le refus SORT avant la suite", () => {
    expect(APP).toContain("    try{await mitarbeiterSchreiben(fr=>({...fr,mitarbeiter:(fr.mitarbeiter||[]).map(x=>");
    // 10.12 — 1304bed6b9 (gros-1, 08.12) : le refus rend `false` (l'appelant sait que rien n'est écrit) ; il SORT toujours.
    expect(APP).toContain("      x&&x.id===id?{...x,[f]:wert}:x)}));}catch(e){toast(tt(schreibFehlerText(e)),\"err\");return false;}");
    // Le meme patron survit a un AUTRE site (l ajout d un Mitarbeiter,
    // l. 18493) : la mesure se borne donc au corps de `upd`.
    const i=APP.indexOf("const upd=async(id,f,v)=>{");
    expect(koerperAb(APP,i)).not.toContain(".catch(e=>toast(tt(schreibFehlerText(e)),\"err\"));");
  });

  it("les distances et le journal viennent APRES la garde", () => {
    const i=APP.indexOf("const upd=async(id,f,v)=>{");
    const corps=koerperAb(APP,i);
    const garde=corps.indexOf("\"err\");return false;}"); // 1304bed6b9 : la sortie du refus rend false
    expect(garde).toBeGreaterThan(-1);
    const dist=corps.indexOf("adresseAktualisieren");
    if(dist>-1)expect(dist).toBeGreaterThan(garde);
  });
});
