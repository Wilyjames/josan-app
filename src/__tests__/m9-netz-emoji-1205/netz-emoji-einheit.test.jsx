// ============================================================
//  M9 · 05.12.2026 — LOT E (emoji → icônes au trait), banc unitaire de la clé client netz:audit_bild_1205 :
//   ① seul « an » allume (absente, « aus », « AN », carte illisible, sans tagesbericht:netz : AUS) ;
//   ② AUS : netzIc rend l'emoji TEL QUEL (même enfant React, espace compris) — le Cockpit d'hier à l'octet ;
//   ③ AN : chaque emoji affiché par le Netz (champ `ic` des textes de netzCockpit.js, littéraux des quatre composants) a son
//      icône de la maison (aucun ne resterait emoji) ; les textes perdent l'emoji, rien d'autre ;
//   ④ la clé est dans ETAT-CIBLE.md (client seul, aucune ligne JSON) et a sa fiche.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { LINIEN_ICONS } from "../../modules/gemeinsam/LinienIcon.jsx";
import { NETZ_LINIEN_SCHALTER, netzLinienAn, netzIc, ohneEmoji, NETZ_EMOJI_LINIE } from "../../modules/tagesbericht/netzLinien.jsx";
import { STUFEN, WIE_PUNKTE, KNOPF_TEXT, COCKPIT_TEXT } from "../../modules/tagesbericht/netzCockpit.js";
import crypto from "node:crypto";
import { karte, PROD_HEUTE, PROD_1371 } from "./karte.js";

const WURZEL = process.cwd();
const lies = (f) => fs.readFileSync(path.join(WURZEL, f), "utf8");
const DATEIEN = ["src/modules/tagesbericht/components/NetzCockpit.jsx", "src/modules/tagesbericht/netzCockpit.js",
  "src/modules/tagesbericht/components/NetzRegelTest.jsx", "src/modules/tagesbericht/components/NetzPauseFragtKarte.jsx"];
const EMOJI = /\p{Extended_Pictographic}/u;
const nackt = (e) => e.replace(/️/g, "").trim();
afterEach(() => schalterLeserSetzen(null));

describe("① la clé", () => {
  it("seul « an » allume, et seulement avec tagesbericht:netz", () => {
    expect(NETZ_LINIEN_SCHALTER).toBe("netz:audit_bild_1205");
    schalterLeserSetzen(() => karte(true)); expect(netzLinienAn()).toBe(true);
    schalterLeserSetzen(() => karte(false)); expect(netzLinienAn()).toBe(false);
    for (const v of ["aus", "AN", "true", "1", ""]) { schalterLeserSetzen(() => ({ ...PROD_HEUTE, [NETZ_LINIEN_SCHALTER]: v })); expect(netzLinienAn(), v).toBe(false); }
    schalterLeserSetzen(() => ({ ...karte(true), "tagesbericht:netz": "aus" })); expect(netzLinienAn()).toBe(false);
    schalterLeserSetzen(null); expect(netzLinienAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(netzLinienAn()).toBe(false);
  });
  it("la carte du banc est la carte de prod exacte : 0801, plus les quatre clés posées le 05.12 (22f8e8bba995, puis l'allumage de train20)", () => {
    const roh = JSON.parse(lies("src/__tests__/m9-netz-emoji-1205/carte-prod-afd5b1e51c-0801.json"));
    expect(Object.keys(roh)).toHaveLength(1370);
    expect(roh["netz:qe_saisie_1202"]).toBe("an");
    expect(PROD_HEUTE["netz:qe_saisie_1202"]).toBe("aus");
    expect(PROD_HEUTE["netz:zurueck_garde_1205"]).toBe("an");
    expect(PROD_HEUTE[NETZ_LINIEN_SCHALTER]).toBeUndefined();
    // format VAGUES-43 (outils/m4/carte-md5.mjs du bus) : clés triées, une par ligne
    const md5 = (m) => crypto.createHash("md5").update("{\n" + Object.keys(m).sort().map((k) => JSON.stringify(k) + ": " + JSON.stringify(m[k])).join(",\n") + "\n}").digest("hex").slice(0, 12);
    expect([Object.keys(roh).length, md5(roh)]).toEqual([1370, "ef46ff04285f"]);
    expect([Object.keys(PROD_1371).length, md5(PROD_1371)]).toEqual([1371, "22f8e8bba995"]);   // la carte prod relue par M3 (train19, train20)
    expect(PROD_HEUTE["fuhrpark:glocke_lot2_1205"]).toBe("an");
    expect(PROD_HEUTE["ui:ressort_zwilling_1205"]).toBe("an");
    expect([Object.keys(PROD_HEUTE).length, md5(PROD_HEUTE)]).toEqual([1373, "fed99c3e6076"]);   // la carte prod relue par M3 au train21 (12:18Z)
  });
});

describe("② AUS : l'emoji tel quel", () => {
  it("netzIc rend la MÊME chaîne (espace compris), pour tout emoji et tout texte", () => {
    for (const e of ["💡 ", "✅ ", "🎛️", "⏸️", "▶ ", "x", "", null]) expect(netzIc(e, false)).toBe(e);
  });
});

describe("③ AN : chaque emoji affiché a son icône", () => {
  const icFelder = () => [...STUFEN, ...WIE_PUNKTE, ...Object.values(KNOPF_TEXT)].map((x) => x.ic);
  const literale = () => DATEIEN.flatMap((f) => [...lies(f).matchAll(/netzIc\("([^"]+)"/g)].map((m) => m[1]));
  const aktionen = () => [...lies("src/modules/tagesbericht/netzCockpit.js").matchAll(/ic(?:: |\s*=\s*)"([^"]+)"/g)].map((m) => m[1]).filter((e) => EMOJI.test(e));
  it("chaque nom est une icône de la maison", () => {
    for (const [e, n] of Object.entries(NETZ_EMOJI_LINIE)) expect(LINIEN_ICONS, `${e} → ${n}`).toContain(n);
  });
  it("champs `ic` de netzCockpit.js, littéraux des composants : tous ont leur icône (aucun ne resterait emoji)", () => {
    const alle = [...new Set([...icFelder(), ...literale(), ...aktionen()].map(nackt))];
    expect(alle.length).toBeGreaterThan(30);
    expect(alle.filter((e) => !NETZ_EMOJI_LINIE[e])).toEqual([]);
  });
  it("netzIc rend une icône au trait ; l'espace qui suivait l'emoji suit l'icône", () => {
    const h = renderToStaticMarkup(<p>{netzIc("💡 ", true)}Was</p>);
    expect(h).toMatch(/^<p><svg class="linien-icon tb-netz-ic"[^>]*>.*<\/svg> Was<\/p>$/);
    expect(h).not.toMatch(EMOJI);
    expect(renderToStaticMarkup(<span>{netzIc("🎛️", true, { solo: true })}</span>)).toContain('width="22"');
    expect(renderToStaticMarkup(<span>{netzIc("✋", true, { name: "person" })}</span>)).toBe(renderToStaticMarkup(<span>{netzIc("🙋", true)}</span>));
  });
  it("les textes perdent l'emoji, rien d'autre", () => {
    expect(ohneEmoji(COCKPIT_TEXT.leer)).toBe("Alles erledigt");
    expect(ohneEmoji(COCKPIT_TEXT.probleme_leer)).toBe("Nichts hängt.");
    expect(ohneEmoji("Ohne Emoji – „so“ bleibt’s.")).toBe("Ohne Emoji – „so“ bleibt’s.");
  });
});

describe("④ registres", () => {
  it("ETAT-CIBLE.md (client seul, aucune ligne JSON) et la fiche", () => {
    expect(lies("docs/schalter/ETAT-CIBLE.md")).toContain("`netz:audit_bild_1205`");
    expect(lies("docs/schalter/ETAT-CIBLE.json")).not.toContain("netz:audit_bild_1205");
    expect(lies("docs/schalter/netz-audit-bild-1205.md")).toContain("`netz:audit_bild_1205`");
  });
});
