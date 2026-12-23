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
const { EINREICHEN_ZIEL, TEAM_DISPOSITION } = await import("../einreichenZiel.js");
const { default: MaEinreichen, EinreichenBlatt } = await import("../components/MaEinreichen.jsx");
const { default: MaChatSchichten, ChatFil } = await import("../components/MaChatSchichten.jsx");

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const DATA = { weeks: [], stammdaten: { mitarbeiter: [{ id: "ma-x", name: "Testa Muster" }] } };

describe("T2-a · écran Team MA", () => {
  it("① v20 : la barre est Heute · Plan · Stunden · Team · Tank · Material (J1, App.jsx L19917 : MaNav, et son repli)", async () => {
    const zeilen = lies("../../../legacy/App.jsx").split("\n");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const SOLL = ["heute:Heute", "plan:Plan", "stunden:Stunden", "chat:Team", "tank:Tank", "material:Material"];
    // 08.11 (A 08:33Z, point 5) : la barre est MaNav (MA-DESIGN, B2) ; l'ancienne <nav className="tabbar"> reste le repli.
    const z = zeilen[19916];
    expect(z).toMatch(/return MA_NAV_NEU\?<MaNav tab=\{tab\} setTab=\{\(t\)=>\{setAntrOeffne\(null\);setTab\(t\);\}\} /);   // MA-3 23.12 : la barre ferme aussi un formulaire resté ouvert dans Team
    const { MA_NAV_NEU, MA_NAV_TABS } = await import("../../maTabbar/maNavLogik.js");
    expect(MA_NAV_NEU).toBe(true);
    // l'id reste « chat » : ancres ma-tab-chat et data-ma-tab inchangées
    expect(MA_NAV_TABS.map(([id, l]) => id + ":" + l)).toEqual(SOLL);
    expect(lies("../../maTabbar/MaNav.jsx")).toMatch(/MA_NAV_TABS\.map\(\(\[id, l\]\) => knopf\(id, l, false\)\)/);
    // le repli dit la même barre, au mot près
    const repli = z.slice(z.indexOf(':<nav className="tabbar"'));
    expect([...repli.matchAll(/\["([a-z]+)",tt\("([^"]+)"\)/g)].map((m) => m[1] + ":" + m[2])).toEqual(SOLL);
  });

  it("① v20 : aucune route ne disparaît ; Profil sur l'avatar, Tank = KraftstoffBereich (J2-J9)", async () => {
    const z = lies("../../../legacy/App.jsx").split("\n");
    expect(z[19795]).toContain('data-anker="ma-avatar"');
    expect(z[19795]).toContain('onClick={()=>setTab("profil")}');
    expect(z[20004]).toContain('onBeleg={()=>{setTab("tank");}}');
    // MJ-A2 : « Meine Anträge » ({tab:"antr"}) marche aussi en vue empruntée ; les dépôts, non.
    expect(z[20011]).toContain('einreichen={(z)=>{if(!z)return;if(z.tab)return setTab(z.tab);if(nurLesen)return;if(z.modal)return setModal(z.modal);');
    expect(z[20011]).toContain('setTab("antr");setAntrOeffne({bereich:z.bereich,t:Date.now()})');
    // DÉCISION B3 (08.11.2026, jeton de A L20023/L21467/L21494) : MaAntraege reçoit onTeam (Tank → Team) ; le bench reste un bench de ligne exacte : ROUGE sur l'ancienne ligne, VERT sur la nouvelle.
    // APRÈS-A 09.11 (parité 2, jeton de A « modifie la ligne SUR PLACE ») : onTeam={zuTeam} — Tank → Team reste (zuTeam fait setTab("chat")) et ouvre en plus le fil du service.
    expect(z[20022]).toContain('{(tab==="antr"||tab==="tank")&&<MaAntraege onTeam={zuTeam} key={tab} nur={tab==="tank"?"kraftstoff":null}');
    expect(z[19607]).toContain('const zuTeam=(a)=>{setTeamZiel(teamAbteilungZiel(a));setTab("chat");};');
    // mutant : un zuTeam qui n'irait plus à Team → ROUGE
    expect('const zuTeam=(a)=>{setTeamZiel(teamAbteilungZiel(a));};').not.toContain('setTab("chat")');
    expect(z[20022]).toContain('oeffne={tab==="tank"?null:antrOeffne}');
    expect(z.some((l) => l.includes('{tab==="profil"&&<MaProfil'))).toBe(true);
    expect(z[20038]).toContain('{tab==="antr"&&<MaStellungnahme');
    // TRAIN 41, 14.11.2026 (P3 P55, posé par d9c0e7cda9 depuis le fichier de lignes T41/P55.txt,
    // repère « 02-M2 : la signature du fil ») : la signature de MaChat reçoit UN paramètre de plus,
    // `start=null`, lu par sa ligne sœur `useEffect(…start.seg==="dispo"…)`. Rien d'autre ne bouge :
    // einreichen, viewAs et nurLesen sont toujours là, dans cet ordre, et la ligne finit pareil.
    // Ancienne épingle, avant le 41 : "einreichen=null,viewAs,nurLesen=false}){".
    // La garde d'abord : si une insertion faisait glisser les lignes, l'épingle ci-dessous tomberait
    // sur une ligne étrangère sans qu'on sache pourquoi. On vérifie donc d'abord QUI est là.
    expect(z[21384], "l.21385 n'est plus la signature de MaChat — l'ancrage de ce banc a glissé")
      .toMatch(/^function MaChat\(/);
    expect(z[21384]).toContain("einreichen=null,start=null,viewAs,nurLesen=false}){");
    // E2 : « disposition » ouvre le segment Disposition de MaChat, avec son topic
    expect(z[21431]).toContain('einreichen={(z)=>{if(z&&z.seg==="fd"){setSeg("fd");return;}if(z&&z.faden==="disposition"){setSeg("dispo");if(z.topic)setDtopic(z.topic);return;}if(einreichen)einreichen(z);}}/>');
    expect(z[21466]).toContain("function MaAntraege({onTeam,antraege,"); // B3 : + onTeam en tête (montage Tank)
    // TRAIN 41, 14.11.2026 (dépôt T41/P55.txt, « LIGNE 21467 COMBINÉE P55+P56 », même commit d9c0e7cda9) :
    // la signature de MaAntraege reçoit `setAntraege=null,zumChat=null` — P55 02-M2 « la liste reçoit le saut
    // vers le fil » et P56 dans la même ligne. zurSchicht, nur et nurLesen restent là, dans cet ordre.
    // Ancienne épingle, avant le 41 : "zurSchicht,nur=null,nurLesen=false}){".
    expect(z[21466]).toContain("zurSchicht,nur=null,setAntraege=null,zumChat=null,nurLesen=false}){");
    expect(z[21473]).toContain("const[bereich,setBereichRoh]=useState(nur);const setBereich=(b)=>setBereichRoh(nur||b);");
    const { MA_ADRESS_TABS, maAdresseLesen } = await import("../../../lib/navigation/adresse.js");
    expect([...MA_ADRESS_TABS]).toEqual(["heute", "plan", "stunden", "chat", "tank", "material", "antr", "profil"]);
    expect(maAdresseLesen("/ma/tank")).toBe("tank");
    expect(maAdresseLesen("/ma/antr")).toBe("antr");
  });

  it("② MJ-D1 : une seule table — EINREICHEN croise EINREICHEN_ZIEL clé par clé, dans les deux sens", () => {
    expect(EINREICHEN.map((e) => e.id).sort()).toEqual(Object.keys(EINREICHEN_ZIEL).sort());
    const ids = new Set([TEAM_DISPOSITION, ...CHAT_ABTEILUNGEN.map((a) => a.id)]);
    for (const e of EINREICHEN) {
      expect(e.abteilung, e.id).toBeUndefined();   // aucune copie locale de la cible
      expect(einreichenZiel(e).id, e.id).toBe(EINREICHEN_ZIEL[e.id]);
      expect(ids.has(einreichenZiel(e).id), e.id).toBe(true);
    }
    expect(einreichenZiel(EINREICHEN.find((e) => e.id === "problem")).label).toBe("Disposition");
    expect(einreichenZiel(EINREICHEN.find((e) => e.id === "schicht_tausch")).id).toBe(TEAM_DISPOSITION);
    // 64mu : ni Kraftstoff-Anfrage ni Material-QR dans Team
    const texte = EINREICHEN.map((e) => e.id + " " + e.label).join(" ");
    expect(texte).not.toMatch(/anfrage|qr|ausgabe|rueckgabe|rückgabe/i);
    // E1 : Häufig dans l'ordre v6 ; Nach Abteilung couvre tout, Disposition d'abord
    expect(einreichenHaeufig().map((e) => e.id)).toEqual(["ln", "tankbeleg", "krank", "urlaub"]);
    const gruppen = einreichenNachAbteilung();
    expect(gruppen[0].abteilung.id).toBe(TEAM_DISPOSITION);
    expect(gruppen.flatMap((g) => g.eintraege.map((e) => e.id)).sort()).toEqual(EINREICHEN.map((e) => e.id).sort());
  });

  it("② l'écran Team montre « Einreichen » ; la feuille a « Häufig » et « Nach Abteilung »", () => {
    const liste = renderToStaticMarkup(<MaChatSchichten data={DATA} name="Testa Muster" me={{ id: "ma-x" }} />);
    expect(liste).toContain('data-anker="ma-einreichen"');
    expect(liste).toContain("Einreichen");
    // 07.11 étape 3 (recalage nommé, Proprietaire v29/v30, B 7z9i b) : la feuille a deux groupes au lieu des pages Häufig / Nach Abteilung.
    const blatt = renderToStaticMarkup(<MaEinreichen offenAnfang onWahl={() => {}} />);
    // MA-C2 (8 nov.) : la feuille est celle de la maquette (team.html#ma, conversion automatique) : Häufig + deux groupes.
    expect(blatt).toContain('data-anker="ma-einreichen.blatt"');
    expect(blatt).toContain("Häufig");
    expect(blatt).toContain('data-a="w-form" data-v="krank"');
    expect(blatt).toContain('data-a="w-form" data-v="sonst"');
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
    // règle viewAs de A (08.11) : sous nurLesen, « ＋ Einreichen » est ABSENT (plus de bouton désarmé), la feuille aussi
    expect(html).not.toMatch(/data-anker="ma-einreichen"/);
    expect(renderToStaticMarkup(<MaEinreichen offenAnfang onWahl={() => {}} />)).toMatch(/data-anker="ma-einreichen"/);   // mutant : sans nurLesen, il est là
    expect(renderToStaticMarkup(<EinreichenBlatt nurLesen onWahl={() => {}} />)).not.toMatch(/chat-abt-karte/);   // EinreichenBlatt : aucune carte sous nurLesen
    expect(html).not.toMatch(/data-v="krank"/);   // règle viewAs de A (08.11) : sous nurLesen, l'action est ABSENTE de la feuille
  });

  it("⑦ v20 : les demandes ouvrent le formulaire actuel quand App.jsx le confie", () => {
    const f = (id) => EINREICHEN.find((e) => e.id === id).formular;
    expect(f("urlaub")).toEqual({ modal: "urlaub" });
    expect(f("krank")).toEqual({ modal: "krank" });
    expect(f("gespraech")).toEqual({ modal: "gespraech" });
    expect(f("sonstiges")).toEqual({ modal: "sonstige" });
    expect(f("schicht_tausch")).toEqual({ bereich: "tausch" });
    expect(f("vorschuss")).toEqual({ bereich: "vorschuss" });
    expect(f("ln")).toEqual({ bereich: "ln" });
    // le Tankbeleg et le reste vont au fil (Anfrage existante, 64mu)
    expect(f("tankbeleg")).toBeUndefined();
    expect(f("problem")).toEqual({ faden: TEAM_DISPOSITION, topic: "problem" });   // E2
    const src = lies("../components/MaChatSchichten.jsx");
    expect(src).toContain("if (einreichen && eintrag && eintrag.formular) { einreichen(eintrag.formular); return; }");
  });

  it("⑧ MJ-A2 + E4 : l'en-tête de Team porte « Meine Anträge » et ＋ Einreichen", () => {
    const seen = [];
    const html = renderToStaticMarkup(<MaChatSchichten data={DATA} name="Testa Muster" me={{ id: "ma-x" }} einreichen={(z) => seen.push(z)} />);
    expect(html).toContain('data-anker="ma-team.kopf"');
    expect(html).toContain('data-anker="ma-meine-antraege"');
    expect(html).toContain("Meine Anträge");
    expect(html.indexOf('data-anker="ma-team.kopf"')).toBeLessThan(html.indexOf('data-anker="ma-einreichen"'));
    // en vue empruntée aussi : lire ses Anträge reste permis
    const vue = renderToStaticMarkup(<MaChatSchichten data={DATA} name="Testa Muster" me={{ id: "ma-x" }} nurLesen einreichen={() => {}} />);
    expect(vue).toMatch(/data-anker="ma-meine-antraege"(?![^>]*disabled)/);
    const src = lies("../components/MaChatSchichten.jsx");
    expect(src).toContain('onMeineAntraege={einreichen ? () => einreichen({ tab: "antr" }) : null}');
  });

  it("⑨ E3 : le trombone propose Dokument, Kamera, Galerie (fermé au départ)", () => {
    const aktiv = { art: "abteilung", konvId: "a_lohn_testa-muster", abteilung: CHAT_ABTEILUNGEN[1], archiviert: false };
    const html = renderToStaticMarkup(<ChatFil aktiv={aktiv} data={DATA} name="Testa Muster" michId="ma-x" tt={(s) => s} onZurueck={() => {}} onDirekt={() => {}} />);
    expect(html).toMatch(/data-anker="ma-chat.anhaengen"[^>]*aria-expanded="false"/);
    // 07.11 étape 3 (recalage nommé, B 7z9i c) : 📷 est un bouton direct à côté de 📎 ; 📎 garde Dokument et Galerie.
    expect(html).toContain('data-anker="ma-chat.anhaengen.kamera"');
    expect(html).not.toContain("ma-chat.anhaengen.galerie");
    const src = lies("../components/MaChatSchichten.jsx");
    for (const a of ["dokument", "kamera", "galerie"]) expect(src).toContain(`data-anker="ma-chat.anhaengen.${a}"`);
    expect(src).toContain('el.accept = art === "dokument" ? "application/pdf" : "image/*";');
    expect(src).toContain('if (art === "kamera") el.setAttribute("capture", "environment"); else el.removeAttribute("capture");');
  });

  it("⑥ aucun chemin d'écriture neuf", () => {
    for (const f of ["../einreichen.js", "../einreichenZiel.js", "../components/MaEinreichen.jsx"]) {
      const src = lies(f);
      expect(src, f).not.toMatch(/repository|supabase|sSet|sGet|localStorage|\.rpc\(|fetch\(/);
    }
  });
});
