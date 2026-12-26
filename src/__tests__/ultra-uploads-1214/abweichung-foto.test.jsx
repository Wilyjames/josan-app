// ============================================================
//  ULTRA (14.12.2026) · clé zwilling:uploads_verbunden_1214 — LA PHOTO DU SIGNALEMENT D'ÉCART DU MITARBEITER.
//  MaAbweichungMelden portait un champ photo qui ne s'affichait JAMAIS (aucun hôte ne passe `onFoto` : App.jsx:19991,
//  ma-design/MaHeute.jsx:518). Ici, sous la clé seulement :
//   ① AUS : le formulaire d'aujourd'hui, sans champ photo ; aucun lien dans le registre
//   ② AN : le champ « Foto (freiwillig) » paraît ; la photo est rangée par le magasin existant (prepFile + saveFile),
//     identifiant « nkf-… », et voyage dans herkunftRef (la référence que la porte porte déjà)
//   ③ le même fait signalé par deux MA reste UN dossier (R3.3, décision de la propriétaire) même avec deux photos :
//     la seconde va dans l'Ergänzung (son champ ref existe déjà) ; AUS : rien ne change
//   ④ le registre QM montre « Foto ansehen » (lecteur existant useDateiAnsicht → DateiVorschau), clé AN seulement
//  DONNÉES INVENTÉES (erfunden).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { _resetDemo } from "../../modules/notifications/repository.js";
import { nichtkonformitaetenRepository as REGISTER } from "../../lib/audit/nichtkonformitaeten.js";
import MaAbweichungMelden from "../../modules/audit/components/MaAbweichungMelden.jsx";
import NkFoto1214 from "../../modules/audit/components/NkFoto1214.jsx";
import { abweichungFotoAblegen, NK_FOTO_PRAEFIX, istNkFoto } from "../../modules/zwillingZustand/uploadsVerbunden1214.js";

const AN = { "zwilling:uploads_verbunden_1214": "an", "zwilling:ein_zustand_1213": "an" };
const MOI = "MA eins (erfunden)";
const AUTRE = "MA zwei (erfunden)";
const ORT = "Baustelle (erfunden)";
const formular = () => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(MaAbweichungMelden, { me: { name: MOI, id: "ma-erfunden-1" }, weeks: [], palette: true })));
const melden = (von, ref) => REGISTER.erfassen({ herkunft: "meldung", herkunftRef: ref, ziel: { art: "baustelle", id: ORT, bezeichnung: ORT },
  titel: "Absperrung fehlt (erfunden)", beschreibung: `gesehen von ${von}`, von, drole: "mitarbeiter" });

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  setVerlaufAkteur({ name: MOI, drole: "mitarbeiter" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); _readFromFuerBank(null); });

describe("ULTRA · photo du signalement d'écart", () => {
  it("① AUS : formulaire d'aujourd'hui, sans champ photo ; aucun lien au registre", () => {
    _readFromFuerBank({});
    expect(formular()).not.toMatch(/ma\.abweichung\.foto/);
    _readFromFuerBank({ "zwilling:uploads_verbunden_1214": "an" });
    expect(formular(), "sans l'état unique : rien").not.toMatch(/ma\.abweichung\.foto/);
    _readFromFuerBank({});
    expect(renderToStaticMarkup(createElement(NkFoto1214, { fileId: "nkf-erfunden-1" }))).toBe("");
  });

  it("② AN : le champ paraît ; la photo est rangée par le magasin existant, id « nkf-… »", async () => {
    _readFromFuerBank(AN);
    const html = formular();
    expect(html).toMatch(/data-anker="ma\.abweichung\.foto"/);
    expect(html).toMatch(/Foto \(freiwillig\)/);
    const prep = vi.fn(async (f) => ({ name: f.name, type: f.type, data: "data:image/png;base64,AAAA" }));
    const save = vi.fn(async (id) => id);
    const id = await abweichungFotoAblegen({ name: "foto.png", type: "image/png" }, { prep, save });
    expect(id.startsWith(NK_FOTO_PRAEFIX)).toBe(true);
    expect(istNkFoto(id)).toBe(true);
    expect(prep).toHaveBeenCalledWith({ name: "foto.png", type: "image/png" }, 1600, { erlaubt: ["image/"] });
    expect(save.mock.calls[0][0]).toBe(id);
    expect(istNkFoto("audit:mappe-1")).toBe(false);
  });

  it("③ deux MA, deux photos, le même fait : UN dossier, la seconde photo dans l'Ergänzung", async () => {
    _readFromFuerBank(AN);
    const r1 = await melden(MOI, "nkf-erfunden-1");
    setVerlaufAkteur({ name: AUTRE, drole: "mitarbeiter" });
    const r2 = await melden(AUTRE, "nkf-erfunden-2");
    expect(r2.art).toBe("ergaenzt");
    const liste = await REGISTER.liste();
    expect(liste.length).toBe(1);
    expect(liste[0].herkunft.ref).toBe("nkf-erfunden-1");
    expect(liste[0].ergaenzungen.map((e) => e.ref)).toEqual(["nkf-erfunden-2"]);
    expect(r1.art).not.toBe("ergaenzt");
  });

  it("③ AUS : la règle d'aujourd'hui, à l'identique (sans photo : un dossier complété)", async () => {
    _readFromFuerBank({});
    await melden(MOI, null);
    setVerlaufAkteur({ name: AUTRE, drole: "mitarbeiter" });
    const r2 = await melden(AUTRE, null);
    expect(r2.art).toBe("ergaenzt");
    expect((await REGISTER.liste()).length).toBe(1);
  });

  it("④ le registre QM : « Foto ansehen » clé AN, seulement pour une photo ; NkRegister l'appelle aux deux endroits", () => {
    _readFromFuerBank(AN);
    const html = renderToStaticMarkup(createElement(NkFoto1214, { fileId: "nkf-erfunden-1" }));
    expect(html).toMatch(/data-anker="nk\.meldung\.foto"/);
    expect(html).toMatch(/Foto ansehen/);
    expect(html).toMatch(/class="linkbtn"/);
    expect(renderToStaticMarkup(createElement(NkFoto1214, { fileId: "audit:mappe-1" })), "une autre référence : rien").toBe("");
    expect(renderToStaticMarkup(createElement(NkFoto1214, { fileId: null }))).toBe("");
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/audit/components/NkRegister.jsx"), "utf8");
    expect(src).toMatch(/\{n\.herkunft && n\.herkunft\.art === "meldung" \? <NkFoto1214 fileId=\{n\.herkunft\.ref\} \/> : null\}/);
    expect(src).toMatch(/\{e\.ref \? <NkFoto1214 fileId=\{e\.ref\} \/> : null\}/);
    expect(fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8")).not.toMatch(/NkFoto1214|abweichungFotoAblegen/);
    // les hôtes gardent leur nombre de lignes (gardes f5b-qm et j1 : ajouts collés à une ligne d'hier) ; nichtkonformitaeten.js : + 35 lignes EN FIN de fichier, le résultat par mesure (N6, 24.12) et + 32 : la Frist d'une mesure (24.12) ; + 13 : warum eine Maßnahme fehlt (nkMassnahmeLuecke, 26.12)
    for (const [f, n] of [["src/modules/audit/components/NkRegister.jsx", 942], ["src/modules/audit/components/MaAbweichungMelden.jsx", 259], ["src/lib/audit/nichtkonformitaeten.js", 1336]])
      expect(fs.readFileSync(path.join(process.cwd(), f), "utf8").split("\n").length, f).toBe(n);
  });
});
