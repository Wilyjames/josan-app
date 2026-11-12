// ============================================================
//  HOTFIX LN-PAPIER (12.11.2026, propriétaire via M2) — banc.
//  « Le LN vorbereitet seulement sur commande ; sinon le papier fait foi. Le
//  LN-Manager doit pouvoir selbst hochladen le LN reçu par WhatsApp. »
//   ① AUS : planAbleiten rend les LN d'aujourd'hui (rien ne change) ;
//   ② AN, aucun Kasten n'a commandé : aucun LN préparé (« ln_papier »), la Checkliste reste ;
//   ③ AN, un Kasten de la grappe a commandé (block.nachweis.vorbereitet) : les LN d'aujourd'hui ;
//   ④ la commande survit à la porte du Kasten (nachweisNormalisieren, pack/unpack) ; false n'est pas stocké ;
//   ⑤ lnPapierDatei : AUS → null (chemin d'hier) ; AN → une photo devient un PDF (%PDF), un faux PDF est refusé ;
//   ⑥ lnPapierErhaltenDarf : AUS → false.
//  Données : le monde démo. Aucun nom réel.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { demoData } = await import("../../lib/demoData.js");
const { checklisteGrappen, gruppenKaesten } = await import("../../lib/checkliste.js");
const PF = await import("../../lib/dokument/planFolger.js");
const LP = await import("../../lib/lnPapier.js");
const { nachweisNormalisieren } = await import("../../lib/nachweis.js");
const { packWeek, unpackWeek } = await import("../../lib/woche.js");

const data = demoData();
const grappen = checklisteGrappen({ weeks: data.weeks });
const mitLn = grappen.map((gr) => ({ gr, ab: PF.planAbleiten(data, gr) })).filter((x) => x.ab.ln.length);
const PNG_1x1 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

afterEach(() => { LP.lnVorbereitetNurAufWunschSetzen(null); });

/** Une copie du monde où le Kasten `k` de la grappe a commandé le LN. */
function mitBestellung(gr) {
  const weeks = JSON.parse(JSON.stringify(data.weeks));
  const { kasten, week } = gruppenKaesten(weeks, gr)[0];
  const b = week.blocks[Number(kasten.bi)];
  b.nachweis = { ...(b.nachweis || {}), vorbereitet: true };
  return { ...data, weeks };
}

describe("HOTFIX LN-PAPIER · le LN vorbereitet seulement sur commande", () => {
  it("le banc a des grappes qui préparent un LN aujourd'hui", () => {
    expect(mitLn.length).toBeGreaterThan(0);
  });
  it("① AUS : les LN d'aujourd'hui, à l'identique", () => {
    LP.lnVorbereitetNurAufWunschSetzen(false);
    for (const { gr, ab } of mitLn) {
      expect(PF.lnPapierGilt(data.weeks, gr)).toBe(false);
      expect(JSON.stringify(PF.planAbleiten(data, gr).ln)).toBe(JSON.stringify(ab.ln));
    }
  });
  it("② AN sans commande : aucun LN préparé, « ln_papier », la Checkliste reste", () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    for (const { gr, ab } of mitLn) {
      const an = PF.planAbleiten(data, gr);
      expect(an.ln).toEqual([]);
      expect(an.uebersprungen).toContain("ln_papier");
      expect(an.checklisten.length).toBe(ab.checklisten.length);
    }
  });
  it("③ AN, un Kasten de la grappe a commandé : les LN d'aujourd'hui", () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    const { gr, ab } = mitLn[0];
    const welt = mitBestellung(gr);
    expect(PF.lnPapierGilt(welt.weeks, gr)).toBe(false);
    expect(PF.planAbleiten(welt, gr).ln.length).toBe(ab.ln.length);
  });
  it("④ la commande passe la porte du Kasten et le format compact ; false n'est pas stocké", () => {
    expect(nachweisNormalisieren({ vorbereitet: true })).toEqual({ vorbereitet: true });
    expect(nachweisNormalisieren({ vorbereitet: false })).toBe(null);
    expect(nachweisNormalisieren({ kunde: "K", vorbereitet: "ja" })).toEqual({ kunde: "K" });
    const w = JSON.parse(JSON.stringify(data.weeks[0]));
    w.blocks[0].nachweis = { ...(w.blocks[0].nachweis || {}), vorbereitet: true };
    expect(unpackWeek(packWeek(w)).blocks[0].nachweis.vorbereitet).toBe(true);
  });
});

describe("HOTFIX LN-PAPIER · le LN papier reçu (WhatsApp)", () => {
  it("⑤ AUS : lnPapierDatei rend null (l'appelant garde son chemin d'hier)", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(false);
    expect(await LP.lnPapierDatei({ name: "a.jpg", type: "image/jpeg" })).toBe(null);
  });
  it("⑤ une photo devient un PDF d'une page (le magasin reste « que du PDF »)", async () => {
    const pdf = await LP.lnBildAlsPdf({ name: "WhatsApp Image 2026-11-12.jpeg", type: "image/png", data: PNG_1x1 });
    expect(pdf.type).toBe("application/pdf");
    expect(pdf.name).toBe("WhatsApp Image 2026-11-12.pdf");
    expect(pdf.data.startsWith("data:application/pdf;base64,")).toBe(true);
    expect(Buffer.from(pdf.data.split(",")[1], "base64").subarray(0, 5).toString("latin1")).toBe("%PDF-");
  });
  it("⑤ AN : un fichier qui se dit PDF sans l'être est refusé (même autorité qu'avant)", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    const faux = new File([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])], "ln.pdf", { type: "application/pdf" });
    await expect(LP.lnPapierDatei(faux)).rejects.toThrow();
  });
  it("⑥ AUS : le dépôt ne vaut pas « erhalten »", () => {
    LP.lnVorbereitetNurAufWunschSetzen(false);
    expect(LP.lnPapierErhaltenDarf()).toBe(false);
  });
});

// ------------------------------------------------------------
//  PROFIL PAR PROFIL (demande M2 16:33Z) : qui peut choisir le LN d'un Schicht
//  et déposer le LN papier sous AN. OUI : lnb, master, chefin. Tous les autres :
//  refus. Sous AUS : personne (le geste n'existe pas, la prod d'aujourd'hui).
//  Profils : ALLE_PROFILE (lib/roles.js) + mitarbeiter + sans profil.
// ------------------------------------------------------------
const { ALLE_PROFILE } = await import("../../lib/roles.js");
const MR = await import("../../modules/ln/managementRepository.js");
const PROFILE = [...ALLE_PROFILE, "mitarbeiter", ""];
const OUI = new Set(["lnb", "master", "chefin"]);

describe("HOTFIX LN-PAPIER · profil par profil", () => {
  it("la liste couvre les 15 profils + mitarbeiter + sans profil", () => {
    expect(PROFILE.length).toBe(17);
  });
  it("AN : lnPapierDarf = OUI pour lnb, master, chefin ; refus pour les autres", () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    for (const p of PROFILE) expect(LP.lnPapierDarf(p), p || "(sans profil)").toBe(OUI.has(p));
  });
  it("AUS : personne", () => {
    LP.lnVorbereitetNurAufWunschSetzen(false);
    for (const p of PROFILE) expect(LP.lnPapierDarf(p), p || "(sans profil)").toBe(false);
  });
  it("AN : lnArtSetzen écrit pour lnb, master, chefin ; refuse les autres sans rien écrire", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    for (const p of PROFILE) {
      const tag = "09.11-15.11.26", bi = 3;
      const vor = JSON.stringify((await S.sGet("state:ln", {}))[LP.lnArtKey(tag, bi)] || null);
      const art = OUI.has(p) ? (p === "lnb" ? "papier" : p === "master" ? "vorbereitet" : "papier") : "vorbereitet";
      if (OUI.has(p)) {
        const r = await MR.lnArtSetzen({ tag, bi, art, akteur: "Bank " + p, rolle: p });
        expect(r.rec.art, p).toBe(art);
        expect((await S.sGet("state:ln", {}))[LP.lnArtKey(tag, bi)].art).toBe(art);
      } else {
        await expect(MR.lnArtSetzen({ tag, bi, art, akteur: "Bank", rolle: p }), p || "(sans profil)").rejects.toThrow(MR.LN_ART_KEIN_RECHT);
        expect(JSON.stringify((await S.sGet("state:ln", {}))[LP.lnArtKey(tag, bi)] || null)).toBe(vor);
      }
    }
  });
  it("AUS : lnArtSetzen refuse pour tous (le geste n'existe pas)", async () => {
    LP.lnVorbereitetNurAufWunschSetzen(false);
    for (const p of PROFILE) await expect(MR.lnArtSetzen({ tag: "09.11-15.11.26", bi: 1, art: "papier", rolle: p })).rejects.toThrow(MR.LN_ART_AUS);
  });
});

describe("HOTFIX LN-PAPIER · le choix du LN-Manager gouverne la préparation", () => {
  it("AN : « papier » choisi sur un Kasten qui avait commandé → plus de LN préparé ; « vorbereitet » sans commande → LN", () => {
    LP.lnVorbereitetNurAufWunschSetzen(true);
    const { gr, ab } = mitLn[0];
    const welt = mitBestellung(gr);
    const karteAlle = (art) => Object.fromEntries(gruppenKaesten(data.weeks, gr).map(({ kasten, week }) => [`${week.tag}|${Number(kasten.bi)}`, art]));
    expect(PF.planAbleiten({ ...welt, lnArtKarte: karteAlle("papier") }, gr).ln).toEqual([]);
    expect(PF.planAbleiten({ ...data, lnArtKarte: karteAlle("vorbereitet") }, gr).ln.length).toBe(ab.ln.length);
    expect(LP.lnArtKarteAus({ "a|1|lnart": { art: "papier" }, "a|1|box": { typ: "manuell" }, "a|1|0": { st: "hochgeladen" } })).toEqual({ "a|1": "papier" });
  });
  it("les écrans touchés se chargent (syntaxe JSX)", async () => {
    for (const m of ["../../modules/ln/components/LnManagementView.jsx", "../../modules/einsatzsteuerung/components/KastenAuftrag.jsx", "../../modules/dateien/components/BaustellenPostfach.jsx", "../../modules/ln/hooks.js"]) {
      const mod = await import(m);
      expect(mod, m).toBeTruthy();
    }
  }, 60000);
});
