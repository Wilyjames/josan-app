import { beforeEach, describe, expect, it } from "vitest";
import { MEM, sGet, sSet, setDemo } from "../storage.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen, verwaisteBaustellendatenBereinigen } from "../baustelleCascade.js";

const block = (titel) => ({ titles: [titel,"","","","","",""], days: [{ anr: "A-1" }], pers: [], mat: [] });

describe("Baustelle cascade", () => {
  beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k)=>delete MEM[k]); });

  it("supprime toutes les occurrences nommees et reindexe les Kasten restants", () => {
    const weeks = [
      { tag:"KW1", blocks:[block("Nord"),block("Ziel"),block("Sued")] },
      { tag:"KW2", blocks:[block("Ziel"),block("West")] },
    ];
    const plan = baustellenLoeschplan(weeks,{weekTag:"KW1",bi:1,baustelle:"Ziel"});
    expect(plan.refs).toHaveLength(2);
    expect(plan.weeks[0].blocks.map((b)=>b.titles[0])).toEqual(["Nord","Sued"]);
    expect(plan.weeks[1].blocks.map((b)=>b.titles[0])).toEqual(["West"]);
  });

  it("construit une purge globale pour Einsatzplanung entfernen", () => {
    const weeks = [
      { tag:"KW1", blocks:[block("Nord"),block("Sued")] },
      { tag:"KW2", blocks:[block("West")] },
    ];
    const plan = baustellenLoeschplan(weeks,{alles:true});
    expect(plan.alles).toBe(true);
    expect(plan.refs).toHaveLength(3);
    expect(plan.baustellen).toEqual(["Nord","Sued","West"]);
    expect(plan.weeks.every((w)=>w.blocks.length===0)).toBe(true);
  });

  it("purge Material/QR/notifs/fichiers et conserve les donnees reindexees", async () => {
    const weeks = [{ tag:"KW1", blocks:[block("Nord"),block("Ziel"),block("Sued")] }];
    const plan = baustellenLoeschplan(weeks,{weekTag:"KW1",bi:1,baustelle:"Ziel"});
    await sSet("state:material",{inventar:[{id:"a"}],bewegungen:[
      {id:"m1",artikelId:"a",baustelle:"Ziel",fotoId:"f1"},{id:"m2",artikelId:"a",baustelle:"Sued"}],
      rueckgaben:[{id:"r1",baustelle:"Ziel"}],vorschlagEntscheidungen:{"ausgabe|a|ziel":{}},
      audit:[{id:"a1",aktion:"rueckgabe_akzeptiert",baustelle:"Ziel"},{id:"a2",aktion:"bestand",baustelle:"Sued"}]});
    await sSet("state:ln",{"KW1|1|0":{fileId:"ln1"},"KW1|2|0":{st:"ok"}});
    await sSet("state:baustellenfotos",{"KW1|1":[{fotoId:"bf1"}],"KW1|2":[{id:"keep"}]});
    await sSet("state:ist",{"KW1_1_0_0":{von:"07:00"},"KW1_2_0_0":{von:"08:00"}});
    await sSet("state:anwesen",{"KW1_1_0_0":{st:"vorort"},"KW1_2_0_0":{st:"spaet"}});
    await sSet("state:psaq",{"KW1_1_0_0":{name:"Max"},"KW1_2_0_0":{name:"Eva"}});
    await sSet("state:wa",{"KW1_Max":"2026-07-20"});
    await sSet("state:erinner",{"KW1_Max":["2026-07-20"]});
    await sSet("state:warueck",[{id:"wr1",tag:"KW1",name:"Max"},{id:"wr2",tag:"KW9",name:"Eva"}]);
    await sSet("state:finanzen",{rechnungen:[{id:"fr1",baustelle:"Ziel"},{id:"fr2",baustelle:"Sued"}],ausgaben:[{id:"fa1",notiz:"allgemein"}]});
    await sSet("state:verwaltung",{kostenPositionen:[
      {id:"vk1",kategorie:"verpflegung",baustelle:"Ziel",betrag:90},
      {id:"vk2",kategorie:"verpflegung",baustelle:"Sued",betrag:70}],dokumentTypen:[]});
    await sSet("state:statistik",{eigeneKosten:[
      {id:"sk1",baustelle:"Ziel",betrag:20},{id:"sk2",baustelle:"Sued",betrag:30}],
      zuordnungen:{vk1:{status:"manuell",baustelle:"Ziel"},vk2:{status:"manuell",baustelle:"Sued"}}});
    await sSet("state:notation",{stellungnahmen:[
      {id:"st1",baustelle:"Ziel"},{id:"st2",baustelle:"Sued"}],
      bewertungEreignisse:[{id:"be1",refId:"st1"},{id:"be2",refId:"st2"}]});
    await sSet("state:fuhrpark",{fahrzeuge:[{id:"f1"}],einstellungen:{verbrauchAuto:7},
      zuordnungen:[],ereignisse:[{id:"fe1",baustelle:"Ziel"},{id:"fe2",baustelle:"Sued"}],
      kfzKosten:[{id:"fk1",bauvorhaben:"Ziel"},{id:"fk2",bauvorhaben:"Sued"}]});
    await sSet("app:stammdaten",{mitarbeiter:[{id:"m"}],baustellenAdr:{Ziel:"Alt",Sued:"Neu"}});
    await sSet("state:notifv2",[
      {id:"n1",text:"Ziel wurde geaendert",ziel:{weekTag:"KW1",bi:1}},
      {id:"n2",text:"Sued",ziel:{weekTag:"KW1",bi:2}},
    ]);
    await sSet("state:notifstatus",{n1:{g:"x"},n2:{g:"y"}});
    await baustelleSidecarsLoeschen(plan,{wer:"Admin",grund:"Test"});
    const mat = await sGet("state:material",{});
    expect(mat.bewegungen.map((b)=>b.id)).toEqual(["m2"]);
    expect(mat.rueckgaben).toEqual([]);
    expect(mat.audit.map((a)=>a.id)).toEqual(["a2"]);
    expect(await sGet("state:ln",{})).toEqual({"KW1|1|0":{st:"ok"}});
    expect(await sGet("state:baustellenfotos",{})).toEqual({"KW1|1":[{id:"keep"}]});
    expect(await sGet("state:ist",{})).toEqual({"KW1_1_0_0":{von:"08:00"}});
    expect(await sGet("state:anwesen",{})).toEqual({"KW1_1_0_0":{st:"spaet"}});
    expect(await sGet("state:psaq",{})).toEqual({"KW1_1_0_0":{name:"Eva"}});
    expect(await sGet("state:wa",{})).toEqual({"KW1_Max":"2026-07-20"});   // 07.11 (le propriétaire) : la cascade ne retire plus l'envoi
    expect(await sGet("state:erinner",{})).toEqual({});
    expect(await sGet("state:warueck",[])).toEqual([{id:"wr2",tag:"KW9",name:"Eva"}]);
    expect(await sGet("state:finanzen",{})).toEqual({rechnungen:[{id:"fr2",baustelle:"Sued"}],ausgaben:[{id:"fa1",notiz:"allgemein"}]});
    expect(await sGet("state:verwaltung",{})).toEqual({kostenPositionen:[
      {id:"vk2",kategorie:"verpflegung",baustelle:"Sued",betrag:70}],dokumentTypen:[]});
    expect(await sGet("state:statistik",{})).toEqual({eigeneKosten:[{id:"sk2",baustelle:"Sued",betrag:30}],
      zuordnungen:{vk2:{status:"manuell",baustelle:"Sued"}}});
    expect(await sGet("state:notation",{})).toEqual({stellungnahmen:[{id:"st2",baustelle:"Sued"}],
      bewertungEreignisse:[{id:"be2",refId:"st2"}]});
    expect(await sGet("state:fuhrpark",{})).toEqual({fahrzeuge:[{id:"f1"}],einstellungen:{verbrauchAuto:7},
      zuordnungen:[],ereignisse:[{id:"fe2",baustelle:"Sued"}],kfzKosten:[{id:"fk2",bauvorhaben:"Sued"}]});
    expect(await sGet("app:stammdaten",{})).toEqual({mitarbeiter:[{id:"m"}],baustellenAdr:{Sued:"Neu"}});
    expect((await sGet("state:notifv2",[])).map((n)=>n.id)).toEqual(["n2"]);
    expect(await sGet("state:notifstatus",{})).toEqual({n2:{g:"y"}});
    expect(await sGet("file:f1","missing")).toBe("missing");
    expect(await sGet("file:ln1","missing")).toBe("missing");
  });

  it("nettoie manuellement les références orphelines et sauvegarde avant suppression", async () => {
    const actif=block("Hamburg");
    const fantome={titles:["Ancien","","","","","",""],days:Array(7).fill(null).map(()=>({})),pers:[],mat:[{name:"GMSR",menge:2}]};
    const weeks=[{tag:"KW1",monday:"2026-07-20T00:00:00.000Z",blocks:[actif,fantome]}];
    await sSet("plan:index",["KW1"]);await sSet("plan:week:KW1",weeks[0]);
    await sSet("state:verwaltung",{kostenPositionen:[{id:"k1",baustelle:"Ancien"}]});
    await sSet("state:fuelreq",{anfragen:[{id:"a1",schichtInfo:{baustelle:"Ancien"}}],transaktionen:[]});
    const r=await verwaisteBaustellendatenBereinigen(weeks,{wer:"Admin"});
    expect(r.namen).toContain("Ancien");
    expect((await sGet("plan:week:KW1",{})).blocks.map((b)=>b.t[0])).toEqual(["Hamburg"]);
    expect((await sGet("state:verwaltung",{})).kostenPositionen).toEqual([]);
    expect((await sGet("state:fuelreq",{})).anfragen).toEqual([]);
    expect((await sGet("backup:admin_reset:latest",null)).keys["state:verwaltung"].kostenPositionen).toHaveLength(1);
  });
});

// Régression sur-suppression : supprimer UNE Baustelle dans UNE semaine ne doit
// PAS vider les confirmations/WhatsApp/rappels/retours des AUTRES semaines.
describe("Baustelle cascade — les semaines non affectées survivent", () => {
  beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k)=>delete MEM[k]); });

  it("conf/wa/erinner/warueck d'une autre semaine restent intacts", async () => {
    const weeks = [
      { tag:"KW1", blocks:[block("Nord"),block("Ziel")] },
      { tag:"KW2", blocks:[block("West")] }, // pas touchée
    ];
    const plan = baustellenLoeschplan(weeks,{weekTag:"KW1",bi:1,baustelle:"Ziel"});
    await sSet("state:conf",{"KW1_Max":"ok","KW2_Eva":"ok"});
    await sSet("state:wa",{"KW1_Max":"2026-07-20","KW2_Eva":"2026-07-21"});
    await sSet("state:erinner",{"KW1_Max":1,"KW2_Eva":2});
    await sSet("state:warueck",[{id:"w1",tag:"KW1",name:"Max"},{id:"w2",tag:"KW2",name:"Eva"}]);
    const r = await baustelleSidecarsLoeschen(plan,{wer:"Test"});
    // KW1 (affectée) purgée, KW2 intacte.
    expect(await sGet("state:conf",{})).toEqual({"KW2_Eva":"ok"});
    expect(await sGet("state:wa",{})).toEqual({"KW1_Max":"2026-07-20","KW2_Eva":"2026-07-21"});   // 07.11 : envoi gardé
    expect(await sGet("state:erinner",{})).toEqual({"KW2_Eva":2});
    expect((await sGet("state:warueck",[])).map((x)=>x.id)).toEqual(["w2"]);
    expect(r.bereiche).toBeGreaterThan(10); // compteur honnête, plus de 25 en dur
  });

  it("la Durchführung suit la réindexation — un « nicht durchgeführt » ne glisse JAMAIS sur un autre chantier", async () => {
    // AUDIT 04.08 (Wortlaut 40) : les constats portent b<bi>:t<d>:p<p> comme
    // conf2. Sans réindexation, supprimer b1 faisait glisser le constat de b2
    // (devenu b1) sous la clé d'un AUTRE chantier — paie coupée au mauvais
    // homme, sans que personne ne le voie.
    const weeks = [{ tag:"KW1", blocks:[block("Nord"),block("Ziel"),block("Sued")] }];
    const plan = baustellenLoeschplan(weeks,{weekTag:"KW1",bi:1,baustelle:"Ziel"});
    await sSet("state:durchfuehrung",{
      "KW1_Max":{schichten:{
        "b0:t0:p0":{st:"durchgefuehrt"},        // Nord : reste b0
        "b1:t0:p0":{st:"nicht_durchgefuehrt"},  // Ziel : part avec le chantier
        "b2:t0:p0":{st:"nicht_durchgefuehrt"}}},// Sued : devient b1
      "KW9_Eva":{schichten:{"b1:t2:p0":{st:"durchgefuehrt"}}}, // autre semaine : intacte
    });
    await baustelleSidecarsLoeschen(plan,{wer:"Test"});
    const d = await sGet("state:durchfuehrung",{});
    expect(Object.keys(d["KW1_Max"].schichten).sort()).toEqual(["b0:t0:p0","b1:t0:p0"]);
    expect(d["KW1_Max"].schichten["b0:t0:p0"].st, "Nord garde son constat").toBe("durchgefuehrt");
    expect(d["KW1_Max"].schichten["b1:t0:p0"].st, "…et Sued garde le SIEN sous sa nouvelle clé").toBe("nicht_durchgefuehrt");
    expect(d["KW9_Eva"], "l'autre semaine ne bouge pas").toEqual({schichten:{"b1:t2:p0":{st:"durchgefuehrt"}}});
  });

  it("une correction de paie qui NOMME le chantier supprimé part avec lui", async () => {
    const weeks = [{ tag:"KW1", blocks:[block("Nord"),block("Ziel")] }];
    const plan = baustellenLoeschplan(weeks,{weekTag:"KW1",bi:1,baustelle:"Ziel"});
    await sSet("state:lohn",[
      {id:"l1",name:"Max",baustelle:"Ziel",betrag:120},
      {id:"l2",name:"Eva",baustelle:"Nord",betrag:80},
      {id:"l3",name:"Ida",betrag:50}, // sans chantier : intacte
    ]);
    await baustelleSidecarsLoeschen(plan,{wer:"Test"});
    expect((await sGet("state:lohn",[])).map((x)=>x.id)).toEqual(["l2","l3"]);
  });

  it("un nom court/commun ne supprime plus par sous-chaîne (adresse MA, chats)", async () => {
    const weeks = [{ tag:"KW1", blocks:[block("Nord"),block("Mainz")] }];
    const plan = baustellenLoeschplan(weeks,{weekTag:"KW1",bi:1,baustelle:"Mainz"});
    await sSet("state:msgs",[
      {id:"m1",text:"Treffpunkt Mainzer Landstrasse 393",name:"Max"},  // mention en texte → reste
      {id:"m2",baustelle:"Mainz",text:"materiel pour le chantier"},     // champ métier → purgé
    ]);
    await sSet("state:antraege",[{id:"a1",name:"Eva",detail:"Urlaub"}]);
    await baustelleSidecarsLoeschen(plan,{wer:"Test"});
    expect((await sGet("state:msgs",[])).map((x)=>x.id)).toEqual(["m1"]);
    expect((await sGet("state:antraege",[])).map((x)=>x.id)).toEqual(["a1"]);
  });
});

// ============================================================
//  MJ-C (dispoteam-modern, reprise 3) — state:dispomsgs est gardée par
//  150400 : seule la voie master écrit la ligne entière. La cascade d'un
//  autre rôle ne la touche donc plus (sinon refus serveur et cascade
//  partielle) ; celle du master la purge toujours.
// ============================================================
describe("cascade — state:dispomsgs suit la garde 150400 (MJ-C)", () => {
  beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k)=>delete MEM[k]); });
  const msgs = [{ id:"d1", baustelle:"Mainz", text:"Material Mainz" }, { id:"d2", text:"Tor 3" }];
  const lauf = async (drole) => {
    const weeks = [{ tag:"KW1", blocks:[block("Nord"),block("Mainz")] }];
    const plan = baustellenLoeschplan(weeks,{weekTag:"KW1",bi:1,baustelle:"Mainz"});
    await sSet("state:dispomsgs", msgs);
    await sSet("state:msgs",[{ id:"m2", baustelle:"Mainz" }]);
    await baustelleSidecarsLoeschen(plan,{ wer:"Test", drole });
    return { dispo: (await sGet("state:dispomsgs",[])).map((x)=>x.id), msgs: (await sGet("state:msgs",[])).map((x)=>x.id) };
  };
  it("le master purge les messages Dispo du chantier", async () => {
    expect(await lauf("master")).toEqual({ dispo:["d2"], msgs:[] });
  });
  it("un autre rôle (chefin) : la cascade passe, state:dispomsgs n'est pas écrite", async () => {
    expect(await lauf("chefin")).toEqual({ dispo:["d1","d2"], msgs:[] });
  });
});

// ============================================================
//  04.08 (question de le propriétaire : « si on loeschen manuellement un baustelle
//  ques ce qui se passe? tout doit etre exclu ») — deux magasins nés APRÈS
//  la cascade y échappaient : Klärungen (glissement d'index !) et
//  Fahrgemeinschaft (trajets vers le chantier supprimé).
// ============================================================
describe("cascade — Klärungen et Fahrgemeinschaft suivent la suppression", () => {
  const bloc = (titel) => ({ titles: [titel, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });

  it("la Klärung du chantier supprimé part ; celle du bloc suivant est RÉINDEXÉE", async () => {
    const weeks = [{ tag: "KW1", blocks: [bloc("Ziel"), bloc("Nord")] }];
    await sSet("state:lnklaerung", [
      { id: "k1", ref: { weekTag: "KW1", bi: 0, tag: 2 }, baustelle: "Ziel", frage: "LN fehlt?" },
      { id: "k2", ref: { weekTag: "KW1", bi: 1, tag: 3 }, baustelle: "Nord", frage: "Ersatz ok?" },
    ]);
    await baustelleSidecarsLoeschen(
      baustellenLoeschplan(weeks, { weekTag: "KW1", bi: 0, baustelle: "Ziel" }),
      { wer: "Dispo", grund: "Storno" });
    const nach = await sGet("state:lnklaerung", []);
    expect(nach.map((k) => k.id), "① la Klärung de Ziel est partie").toEqual(["k2"]);
    expect(nach[0].ref.bi, "② Nord était b1, devient b0 — la Klärung SUIT (pas de glissement)").toBe(0);
  });

  it("les trajets Fahrgemeinschaft du chantier supprimé disparaissent, les autres restent", async () => {
    const weeks = [{ tag: "KW1", blocks: [bloc("Ziel"), bloc("Nord")] }];
    await sSet("state:fahrgemeinschaft", { fahrten: [
      { id: "f1", datum: "2026-08-10", baustelle: "Ziel", fahrerName: "Ben", mitfahrer: [] },
      { id: "f2", datum: "2026-08-10", baustelle: "Nord", fahrerName: "Anna", mitfahrer: [] },
    ] });
    await baustelleSidecarsLoeschen(
      baustellenLoeschplan(weeks, { weekTag: "KW1", bi: 0, baustelle: "Ziel" }),
      { wer: "Dispo", grund: "Storno" });
    const nach = await sGet("state:fahrgemeinschaft", {});
    expect((nach.fahrten || []).map((f) => f.id)).toEqual(["f2"]);
  });
});
