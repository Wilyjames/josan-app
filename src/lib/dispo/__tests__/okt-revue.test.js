// OKT-REVUE (06.11.2026, étape 5) — ce que l'essai à blanc d'octobre laissait
// « à revoir à la main ». Données INVENTÉES : aucun nom réel, aucun message réel.
import { describe, it, expect } from "vitest";
import { seitenUmschluesseln, umschluesselnZuLesen, umschluesselnZuSchreiben, wocheZurueckspielen, wertZurueckspielen } from "../wocheUmschluesseln.js";
import { baustelleKonvId } from "../../../modules/chat/logic.js";

const TAG = "28.09-04.10.26";
const SLUG = "28-09-04-10-26";
const ANNA = "Anna Beispiel", BERT = "Bert Muster", CORA = "Cora Probe";
const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const zelle = (n) => ({ funktion: n ? "SAS" : "", gemeldet: n || "", abgerechnet: "", auto: "" });
function kasten(titel, tage, zeilen = []) {
  return { addr: "", rechnr: "", titles: Array.from({ length: 7 }, (_, d) => (d === 0 ? titel : "")),
    days: Array.from({ length: 7 }, (_, d) => (tage[d] ? { ...leer(), kunde: "K", ...tage[d] } : leer())),
    pers: zeilen.map((z) => ({ perDay: Array.from({ length: 7 }, (_, d) => zelle(z[d])) })), mat: [] };
}
const woche = (...blocks) => ({ tag: TAG, monday: "2026-09-28", blocks });
const S = (d, sid, uhrzeit = "07:00-15:00", anr = "A-1") => ({ [d]: { uhrzeit, anr, sid } });
const fam = (plan, key) => plan.familien.find((f) => f.key === key);
const konv = (id) => `chat:konv:${id}`;
const msg = (id, text = "x") => ({ id, text, ts: `2026-09-28T0${id.length % 9}:00:00Z` });

describe("state:lnklaerung : lue, et recalée par la même règle", () => {
  it("l'outil la lit", () => {
    expect(umschluesselnZuLesen(TAG)).toContain("state:lnklaerung");
    expect(umschluesselnZuLesen(TAG)).toContain("state:chatindex");
  });
  it("une référence complète de Kasten ou de cellule suit sa Schicht", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Sued", S(0, "s"), [{ 0: BERT }]));
    const neu = woche(kasten("Sued", S(0, "s"), [{ 0: BERT }]), kasten("Nord", S(0, "n"), [{ 0: ANNA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:lnklaerung": [{ id: "k1", ref: { baustelleKey: `${TAG}|0|0` } }] } });
    expect(fam(p, "state:lnklaerung").neu).toEqual([{ id: "k1", ref: { baustelleKey: `${TAG}|1|0` } }]);
  });
});

describe("les fils de chat b_<slug>_b<bi> : rangés par index de Kasten", () => {
  const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Sued", S(0, "s"), [{ 0: BERT }]), kasten("Ost", S(0, "o"), [{ 0: CORA }]));
  const neu = woche(kasten("Sued", S(0, "s"), [{ 0: BERT }]), kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Ost", S(0, "o"), [{ 0: CORA }]));
  const ids = [`b_${SLUG}_b0`, `b_${SLUG}_b1`, `b_${SLUG}_b2`, `d_b_${SLUG}_b0_anna-beispiel__bert-muster`, "b_05-10-11-10-26_b0"];
  const werte = {
    "state:chatindex": ids,
    [konv(ids[0])]: { messages: [msg("n1"), msg("n2")] },
    [konv(ids[1])]: { messages: [msg("s1")] },
    [konv(ids[2])]: { messages: [msg("o1")] },
    [konv(ids[3])]: { messages: [msg("d1")] },
    //  Lu, et absent de la base : le fil privé n'a encore rien sous son futur id.
    [konv(`d_b_${SLUG}_b1_anna-beispiel__bert-muster`)]: null,
  };
  it("l'id est bien celui de chat/logic.js", () => {
    expect(baustelleKonvId(TAG, 0)).toBe(ids[0]);
  });
  it("Kästen permutés : chaque fil suit son chantier, le fil privé aussi ; l'autre semaine ne bouge pas", () => {
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte });
    expect(fam(p, "state:chatindex").neu).toEqual([`b_${SLUG}_b1`, `b_${SLUG}_b0`, `b_${SLUG}_b2`, `d_b_${SLUG}_b1_anna-beispiel__bert-muster`, "b_05-10-11-10-26_b0"]);
    const s = Object.fromEntries(umschluesselnZuSchreiben(p).map((x) => [x.key, x.neu]));
    expect(s[konv(`b_${SLUG}_b1`)].messages.map((m) => m.id)).toEqual(["n1", "n2"]);
    expect(s[konv(`b_${SLUG}_b0`)].messages.map((m) => m.id)).toEqual(["s1"]);
    expect(s[konv(`d_b_${SLUG}_b1_anna-beispiel__bert-muster`)].messages.map((m) => m.id)).toEqual(["d1"]);
    //  Le fil privé quitte son ancien id : l'ancien magasin est vidé, son contenu est dans la photo.
    expect(s[konv(ids[3])]).toEqual({ messages: [] });
    expect(s[konv(ids[2])]).toBeUndefined();
    expect(p.unbehandelt).toEqual([]);
  });
  it("rien ne se perd : chaque message d'avant est dans un magasin final, une fois", () => {
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte });
    const s = Object.fromEntries(umschluesselnZuSchreiben(p).map((x) => [x.key, x.neu]));
    const final = (k) => (k in s ? s[k] : werte[k]);
    const alle = fam(p, "state:chatindex").neu.flatMap((id) => ((final(konv(id)) || {}).messages || []).map((m) => m.id));
    expect(alle.sort()).toEqual(["d1", "n1", "n2", "o1", "s1"]);
  });
  it("un chantier qui garde son index ne bouge pas ; un fragment rejoint le fil canonique de son chantier", () => {
    const a2 = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Ost", S(0, "o"), [{ 0: CORA }]), kasten("Nord", S(0, "m", "14:00-22:00"), [{ 0: BERT }]));
    const n2 = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Sued", S(0, "s"), [{ 0: CORA }]), kasten("Ost", S(0, "o"), [{ 0: BERT }]));
    const w2 = { "state:chatindex": [`b_${SLUG}_b0`, `b_${SLUG}_b1`, `b_${SLUG}_b2`],
      [konv(`b_${SLUG}_b0`)]: { messages: [msg("n1")] }, [konv(`b_${SLUG}_b1`)]: { messages: [msg("o1")] }, [konv(`b_${SLUG}_b2`)]: { messages: [msg("n9"), msg("n1")] } };
    const p = seitenUmschluesseln({ tag: TAG, alt: a2, neu: n2, werte: w2 });
    const s = Object.fromEntries(umschluesselnZuSchreiben(p).map((x) => [x.key, x.neu]));
    //  Nord (0 et 2) → Nord 0 ; Ost 1 → Ost 2 ; le message en double n'est gardé qu'une fois.
    expect(s[konv(`b_${SLUG}_b0`)].messages.map((m) => m.id)).toEqual(["n1", "n9"]);
    expect(s[konv(`b_${SLUG}_b2`)].messages.map((m) => m.id)).toEqual(["o1"]);
    expect(s[konv(`b_${SLUG}_b1`)]).toEqual({ messages: [] });
    expect(fam(p, "state:chatindex").neu).toEqual([`b_${SLUG}_b0`, `b_${SLUG}_b2`]);
  });
  it("un chantier absent de la semaine finale : le fil va dans la sauvegarde, rien n'est perdu", () => {
    const n3 = woche(kasten("Sued", S(0, "s"), [{ 0: BERT }]), kasten("Ost", S(0, "o"), [{ 0: CORA }]));
    const p = seitenUmschluesseln({ tag: TAG, alt, neu: n3, werte });
    const s = Object.fromEntries(umschluesselnZuSchreiben(p).map((x) => [x.key, x.neu]));
    //  L'index 0 reçoit le fil de Sued ; celui de Nord est gardé dans la sauvegarde.
    expect(s[konv(ids[0])].messages.map((m) => m.id)).toEqual(["s1"]);
    expect(p.beiseiteNeu.eintraege).toEqual(expect.arrayContaining([expect.objectContaining({ key: konv(ids[0]), wert: { messages: [msg("n1"), msg("n2")] } })]));
    expect(fam(p, "state:chatindex").beiseite.map((b) => b.von)).toEqual(expect.arrayContaining([ids[0]]));
  });
  it("idempotence : rejouer sur le résultat ne bouge plus rien", () => {
    const p1 = seitenUmschluesseln({ tag: TAG, alt, neu, werte });
    const w2 = { ...werte }; for (const x of umschluesselnZuSchreiben(p1)) w2[x.key] = x.neu;
    const p2 = seitenUmschluesseln({ tag: TAG, alt: p1.woche, neu, werte: w2 });
    expect(umschluesselnZuSchreiben(p2)).toEqual([]);
  });
  it("le magasin d'un fil à déplacer doit avoir été LU : sinon le plan le dit", () => {
    const w3 = { "state:chatindex": [ids[0]] };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: w3 });
    expect(p.chatZuLesen).toEqual(expect.arrayContaining([konv(ids[0]), konv(`b_${SLUG}_b1`)]));
  });
});

describe("le retour : chatindex et familles de valeurs, sans écraser ce qui a été écrit depuis", () => {
  it("chatindex : les ids de la semaine reviennent à la photo, les autres restent", () => {
    const photo = [`b_${SLUG}_b0`, `d_b_${SLUG}_b0_a__b`, "b_05-10-11-10-26_b0"];
    const jetzt = [`b_${SLUG}_b1`, `d_b_${SLUG}_b1_a__b`, "b_05-10-11-10-26_b0", "b_12-10-18-10-26_b3"];
    expect(wocheZurueckspielen({ tag: TAG, key: "state:chatindex", jetzt, photo }))
      .toEqual(["b_05-10-11-10-26_b0", "b_12-10-18-10-26_b3", `b_${SLUG}_b0`, `d_b_${SLUG}_b0_a__b`]);
  });
  it("famille de valeurs : seules les chaînes recalées reviennent, là où elles sont encore", () => {
    const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Sued", S(0, "s"), [{ 0: BERT }]));
    const neu = woche(kasten("Sued", S(0, "s"), [{ 0: BERT }]), kasten("Nord", S(0, "n"), [{ 0: ANNA }]));
    const werte = { "state:koordination": [{ id: "t1", ref: { baustelleKey: `${TAG}|0|0` } }] };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte });
    const f = fam(p, "state:koordination");
    expect(f.ersetzungen).toEqual([{ pfad: [0, "ref", "baustelleKey"], von: `${TAG}|0|0`, nach: `${TAG}|1|0` }]);
    //  Depuis, l'app a ajouté une tâche : elle reste.
    const jetzt = [...f.neu, { id: "t9", ref: { baustelleKey: "x|0" } }];
    expect(wertZurueckspielen(jetzt, f.ersetzungen)).toEqual([...werte["state:koordination"], { id: "t9", ref: { baustelleKey: "x|0" } }]);
    //  Une chaîne changée depuis par l'app n'est pas écrasée.
    const geaendert = [{ id: "t1", ref: { baustelleKey: "y|2" } }];
    expect(wertZurueckspielen(geaendert, f.ersetzungen)).toEqual(geaendert);
  });
});

describe("étape 5 : les formes réelles de la revue d'octobre (anonymisées)", () => {
  const alt = woche(kasten("Nord", S(0, "n"), [{ 0: ANNA }]), kasten("Sued", { ...S(0, "s"), ...S(1, "s1") }, [{ 0: BERT, 1: BERT }]));
  const neu = woche(kasten("Sued", { ...S(0, "s"), ...S(1, "s1") }, [{ 0: BERT, 1: BERT }]), kasten("Nord", S(0, "n"), [{ 0: ANNA }]));
  it("state:msgs : un message envoyé est une trace ; il ne bouge pas et n'entre pas dans la revue", () => {
    const msgs = [{ id: "g1", maId: "f1", text: `*Einsatzplan KW 40* ${TAG}\nNord Mo 07:00`, ts: "t" }];
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:msgs": msgs } });
    expect(umschluesselnZuSchreiben(p).map((x) => x.key)).not.toContain("state:msgs");
    expect(p.unbehandelt).toEqual([]);
  });
  it("koordination : vorschlagKey et clientRequestId « auto:ln:<cellule> » suivent leur cellule", () => {
    const k = { todos: [{ id: "t1", vorschlagKey: `auto:ln:${TAG}|0|0`, clientRequestId: `auto:ln:${TAG}|0|0` }] };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:koordination": k } });
    expect(fam(p, "state:koordination").neu).toEqual({ todos: [{ id: "t1", vorschlagKey: `auto:ln:${TAG}|1|0`, clientRequestId: `auto:ln:${TAG}|1|0` }] });
    expect(p.unbehandelt).toEqual([]);
  });
  it("tankbeleg : une clé de Kasten dont les Schichten se partagent suit son chantier par le nom", () => {
    //  Semaine partielle (mardi→dimanche) : Nord n'avait que mardi, il sort de la part d'avant ;
    //  Sued garde lundi (index 0) et reçoit mardi du classeur (index 2). L'index 1 est Nord.
    const a2 = woche(kasten("Nord", S(1, "n1"), [{ 1: ANNA }]), kasten("Sued", { ...S(0, "s"), ...S(1, "s1") }, [{ 0: BERT, 1: BERT }]));
    const n2 = woche(kasten("Nord", S(1, "n1"), [{ 1: ANNA }]), kasten("Sued", S(1, "s1", "08:00-16:00"), [{ 1: BERT }]));
    const p = seitenUmschluesseln({ tag: TAG, alt: a2, neu: n2, werte: { "state:tankbelegzuordnung": { "be-1": { baustelleKey: `${TAG}|1` } } }, tage: [1, 2, 3, 4, 5, 6] });
    const ziel = fam(p, "state:tankbelegzuordnung").neu["be-1"].baustelleKey;
    const bi = Number(ziel.split("|")[1]);
    expect(p.woche.blocks[bi].titles.find(Boolean)).toBe("Sued");
    expect(fam(p, "state:tankbelegzuordnung").verschoben[0].repli).toMatch(/chantier/);
  });
  it("une référence sans correspondance, dont la position désigne maintenant AUTRE CHOSE : le lien est coupé, gardé dans la sauvegarde", () => {
    //  La Schicht de Nord le lundi disparaît ; à l'index 0 se trouve désormais Sued.
    const n2 = woche(kasten("Sued", { ...S(0, "s"), ...S(1, "s1") }, [{ 0: BERT, 1: BERT }]));
    const f = { anfragen: [{ id: "a1", schichtId: `${TAG}_0_0_0`, baustellen: [{ schichtId: `${TAG}_0_0_0` }], freigegebenFuer: [`${TAG}_0_0_0`] }] };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu: n2, werte: { "state:fuelreq": f } });
    const a = fam(p, "state:fuelreq").neu.anfragen[0];
    expect(a.schichtId).toBe(`beiseite:${TAG}_0_0_0`);
    expect(a.baustellen[0].schichtId).toBe(`beiseite:${TAG}_0_0_0`);
    expect(a.freigegebenFuer).toEqual([`beiseite:${TAG}_0_0_0`]);
    expect(p.beiseiteNeu.eintraege.filter((e) => e.key === "state:fuelreq").map((e) => e.von)).toEqual(["anfragen[0].schichtId", "anfragen[0].baustellen[0].schichtId", "anfragen[0].freigegebenFuer[0]"]);
    //  La coupure se défait au retour (--wiederherstellen), chaîne par chaîne.
    expect(wertZurueckspielen(fam(p, "state:fuelreq").neu, fam(p, "state:fuelreq").ersetzungen)).toEqual(f);
    expect(p.unbehandelt).toEqual([]);
  });
  it("une référence dont la position n'existe plus : elle ne désigne plus personne, elle reste, listée et justifiée", () => {
    const f = { anfragen: [{ id: "a2", schichtId: `${TAG}_7_2_9` }] };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu, werte: { "state:fuelreq": f } });
    expect(fam(p, "state:fuelreq").neu).toBeUndefined();
    expect(p.unbehandelt).toEqual([{ key: "state:fuelreq", eintraege: [expect.objectContaining({ pfad: "anfragen[0].schichtId", ref: `${TAG}_7_2_9`, justifiee: true })] }]);
  });
  it("check-in : la personne n'est plus dans la Schicht, et la Schicht est la même : la référence reste, elle ne vise personne d'autre", () => {
    const c = { antraege: [], checkins: [{ id: "c1", zuweisungRef: `${TAG}:0:0:f-absent` }] };
    const p = seitenUmschluesseln({ tag: TAG, alt, neu: alt, werte: { "state:sonstige_antraege": c } });
    const e = p.unbehandelt.flatMap((u) => u.eintraege);
    expect(e).toEqual([expect.objectContaining({ ref: `${TAG}:0:0:f-absent`, justifiee: true })]);
  });
});

