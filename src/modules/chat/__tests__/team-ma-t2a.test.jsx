// ============================================================
//  07.11.2026 · TEAM-CHAT PHASE 2 · T2-a — l'écran Team du Mitarbeiter.
//
//  ① l'onglet du bas s'appelle « Team » (jeton App.jsx L19915, remplacement pur) ;
//  ② « Einreichen » : « Häufig » et « Nach Abteilung », routage v16, rien hors
//     de CHAT_ABTEILUNGEN, ni Kraftstoff-Anfrage ni Material-QR (64mu) ;
//  ③ choisir une entrée ouvre le fil d'Abteilung existant, avec son début de message ;
//  ④ dans un fil, le trombone dit « Anhängen » ; le fil passe en plein écran ;
//  ⑤ lecture seule (viewAs) : « Einreichen » est désarmé ;
//  ⑥ aucun chemin d'écriture neuf : einreichen.js et MaEinreichen.jsx
//     n'importent ni repository, ni stockage, ni RPC.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const KONV = { list: [], laedt: false, fehler: null, refresh: () => {},
  senden: async () => ({}), alsGelesen: async () => {}, bearbeiten: async () => ({}),
  zuruecknehmen: async () => ({}), alsUngelesen: async () => ({}) };

vi.mock("../hooks.js", async () => {
  const echt = await vi.importActual("../logic.js");
  return {
    useKonversation: () => KONV,
    useSchichtUnread: () => ({}),
    useMeineAbteilungsFaeden: () => [],
    useAbteilungPosteingang: () => [],
    useMaBaustellen: (data, name) => echt.maBaustellen(data, name),
    useMaSchichten: (data, name) => echt.maSchichten(data, name),
  };
});

const { EINREICHEN, einreichenHaeufig, einreichenNachAbteilung, einreichenZiel } = await import("../einreichen.js");
const { CHAT_ABTEILUNGEN, abteilungKonvId } = await import("../logic.js");
const { default: MaEinreichen } = await import("../components/MaEinreichen.jsx");
const { default: MaChatSchichten, ChatFil } = await import("../components/MaChatSchichten.jsx");

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const DATA = { weeks: [], stammdaten: { mitarbeiter: [{ id: "ma-x", name: "Testa Muster" }] } };

describe("T2-a · écran Team MA", () => {
  it("① v20 : la barre est Heute · Plan · Stunden · Team · Tank · Material (J1, App.jsx L19915)", () => {
    const zeilen = lies("../../../legacy/App.jsx").split("\n");
    expect(zeilen).toHaveLength(22521);
    // l'id reste « chat » : ancres ma-tab-chat et data-ma-tab inchangées
    const ids = [...zeilen[19914].matchAll(/\["([a-z]+)",tt\("([^"]+)"\)/g)].map((m) => m[1] + ":" + m[2]);
    expect(ids).toEqual(["heute:Heute", "plan:Plan", "stunden:Stunden", "chat:Team", "tank:Tank", "material:Material"]);
  });

  it("① v20 : aucune route ne disparaît ; Profil sur l'avatar, Tank = KraftstoffBereich (J2-J9)", async () => {
    const z = lies("../../../legacy/App.jsx").split("\n");
    expect(z[19795]).toContain('data-anker="ma-avatar"');
    expect(z[19795]).toContain('onClick={()=>setTab("profil")}');
    expect(z[20004]).toContain('onBeleg={()=>{setTab("tank");}}');
    expect(z[20011]).toContain("einreichen={nurLesen?null:(z)=>{if(!z)return;if(z.modal)return setModal(z.modal);");
    expect(z[20011]).toContain('setTab("antr");setAntrOeffne({bereich:z.bereich,t:Date.now()})');
    expect(z[20022]).toContain('{(tab==="antr"||tab==="tank")&&<MaAntraege key={tab} nur={tab==="tank"?"kraftstoff":null}');
    expect(z[20022]).toContain('oeffne={tab==="tank"?null:antrOeffne}');
    expect(z.some((l) => l.includes('{tab==="profil"&&<MaProfil'))).toBe(true);
    expect(z[20038]).toContain('{tab==="antr"&&<MaStellungnahme');
    expect(z[21384]).toContain("einreichen=null,viewAs,nurLesen=false}){");
    expect(z[21431]).toContain("einreichen={einreichen}/>");
    expect(z[21466]).toContain("zurSchicht,nur=null,nurLesen=false}){");
    expect(z[21473]).toContain("const[bereich,setBereichRoh]=useState(nur);const setBereich=(b)=>setBereichRoh(nur||b);");
    const { MA_ADRESS_TABS, maAdresseLesen } = await import("../../../lib/navigation/adresse.js");
    expect([...MA_ADRESS_TABS]).toEqual(["heute", "plan", "stunden", "chat", "tank", "material", "antr", "profil"]);
    expect(maAdresseLesen("/ma/tank")).toBe("tank");
    expect(maAdresseLesen("/ma/antr")).toBe("antr");
  });

  it("② routage v16 : chaque entrée va à une Abteilung existante", () => {
    const ids = new Set(CHAT_ABTEILUNGEN.map((a) => a.id));
    for (const e of EINREICHEN) expect(ids.has(e.abteilung), e.id).toBe(true);
    const ziel = (id) => einreichenZiel(EINREICHEN.find((e) => e.id === id)).id;
    expect(["urlaub", "krank", "gespraech", "sonstiges"].map(ziel)).toEqual(Array(4).fill("verwaltung"));
    expect(ziel("vorschuss")).toBe("lohn");
    expect(ziel("material")).toBe("material");
    expect(ziel("problem")).toBe("einsatzleitung");
    expect(ziel("tausch")).toBe("einsatzleitung");
    expect(ziel("ln")).toBe("ln");
    expect(ziel("tankbeleg")).toBe("kraftstoff");
    expect(einreichenZiel(EINREICHEN.find((e) => e.id === "problem")).label).toBe("Disposition");
    // 64mu : ni Kraftstoff-Anfrage ni Material-QR dans Team
    const texte = EINREICHEN.map((e) => e.id + " " + e.label).join(" ");
    expect(texte).not.toMatch(/anfrage|qr|ausgabe|rueckgabe|rückgabe/i);
    // Häufig ⊂ EINREICHEN, Nach Abteilung couvre toutes les entrées une fois
    expect(einreichenHaeufig().length).toBeGreaterThan(3);
    const alle = einreichenNachAbteilung().flatMap((g) => g.eintraege.map((e) => e.id));
    expect(alle.sort()).toEqual(EINREICHEN.map((e) => e.id).sort());
  });

  it("② l'écran Team montre « Einreichen » ; la feuille a « Häufig » et « Nach Abteilung »", () => {
    const liste = renderToStaticMarkup(<MaChatSchichten data={DATA} name="Testa Muster" me={{ id: "ma-x" }} />);
    expect(liste).toContain('data-anker="ma-einreichen"');
    expect(liste).toContain("Einreichen");
    const blatt = renderToStaticMarkup(<MaEinreichen offenAnfang onWahl={() => {}} />);
    expect(blatt).toContain('data-anker="ma-einreichen.haeufig"');
    expect(blatt).toContain('data-anker="ma-einreichen.nach-abteilung"');
    expect(blatt).toContain('data-anker="ma-einreichen.krank"');
    expect(blatt).toContain("→ Verwaltung");
  });

  it("③ le fil ouvert par Einreichen est celui de l'Abteilung, avec son début de message", () => {
    const e = EINREICHEN.find((x) => x.id === "krank");
    const ziel = einreichenZiel(e);
    const aktiv = { art: "abteilung", konvId: abteilungKonvId(ziel.id, "Testa Muster"), abteilung: ziel, archiviert: false, vorlage: e.vorlage };
    expect(aktiv.konvId).toBe("a_verwaltung_testa-muster");
    const html = renderToStaticMarkup(<ChatFil aktiv={aktiv} data={DATA} name="Testa Muster" michId="ma-x" tt={(s) => s} onZurueck={() => {}} onDirekt={() => {}} />);
    expect(html).toContain("Krankmeldung: </textarea>");
  });

  it("④ dans un fil : trombone « Anhängen », bouton plein écran", () => {
    const aktiv = { art: "abteilung", konvId: "a_lohn_testa-muster", abteilung: CHAT_ABTEILUNGEN[1], archiviert: false };
    const html = renderToStaticMarkup(<ChatFil aktiv={aktiv} data={DATA} name="Testa Muster" michId="ma-x" tt={(s) => s} onZurueck={() => {}} onDirekt={() => {}} />);
    expect(html).toContain('data-anker="ma-chat.anhaengen"');
    expect(html).toContain("Anhängen");
    expect(html).toContain('data-anker="ma-chat.vollbild"');
    expect(html).not.toContain("chat-vollbild");   // fermé au départ
    expect(lies("../../../styles/maPremium.js")).toMatch(/\.chat-vollbild\{position:fixed;inset:0/);
  });

  it("⑤ lecture seule : « Einreichen » est désarmé", () => {
    const html = renderToStaticMarkup(<MaEinreichen nurLesen offenAnfang onWahl={() => {}} />);
    expect(html).toMatch(/data-anker="ma-einreichen"[^>]*disabled=""/);
    expect(html).toMatch(/data-anker="ma-einreichen.krank"[^>]*disabled=""/);
  });

  it("⑦ v20 : les demandes ouvrent le formulaire actuel quand App.jsx le confie", () => {
    const f = (id) => EINREICHEN.find((e) => e.id === id).formular;
    expect(f("urlaub")).toEqual({ modal: "urlaub" });
    expect(f("krank")).toEqual({ modal: "krank" });
    expect(f("gespraech")).toEqual({ modal: "gespraech" });
    expect(f("sonstiges")).toEqual({ modal: "sonstige" });
    expect(f("tausch")).toEqual({ bereich: "tausch" });
    expect(f("vorschuss")).toEqual({ bereich: "vorschuss" });
    expect(f("ln")).toEqual({ bereich: "ln" });
    // le Tankbeleg et le reste vont au fil (Anfrage existante, 64mu)
    expect(f("tankbeleg")).toBeUndefined();
    expect(f("problem")).toBeUndefined();
    const src = lies("../components/MaChatSchichten.jsx");
    expect(src).toContain("if (einreichen && eintrag && eintrag.formular) { einreichen(eintrag.formular); return; }");
  });

  it("⑥ aucun chemin d'écriture neuf", () => {
    for (const f of ["../einreichen.js", "../components/MaEinreichen.jsx"]) {
      const src = lies(f);
      expect(src, f).not.toMatch(/repository|supabase|sSet|sGet|localStorage|\.rpc\(|fetch\(/);
    }
  });
});
