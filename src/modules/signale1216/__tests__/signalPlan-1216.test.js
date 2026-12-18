// ============================================================
//  SIGNALE 16.12 — banc de la source unique des signaux (concept:signale_v2_1216, livrée AUS).
//  À tourner en TZ=UTC ET en TZ=Europe/Berlin.
//   ① aucune fonction perdue : chaque source d'avant (52 règles + 2 du registre, 34 émetteurs serveur éclatés par famille,
//     les gardiens du navigateur, chaque type de Glocke mesuré en prod sur 30 jours) est reprise ou fondue avec raison,
//     ou gardée telle quelle (paie) ;
//   ② chaque signal appartient à un pas du catalogue tiré du code (Ablauf#Schritt), ou dit pourquoi il n'en a pas ;
//   ③ le destinataire est le PROFIL porteur du pas ; GF/Admin seulement pour leur décision ou au 3e palier ; Lohn jamais ;
//   ④ paliers : Std. pour une Frist en Std., +0/+1/+3 Werktage sinon ; la GF toujours au 3e palier, jamais avant ;
//   ⑤ une seule fois : les 11 familles de doublons finissent chacune dans un type ;
//   ⑥ AUS : chaque lecture rend null (= l'app d'aujourd'hui) ;
//   ⑦ texte : « Std. », « du », ni « h » ni nom de personne.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import KAT from "../../planspiel1215/lesen/ablaeufeV2_1216.gen.json";
import {
  SIGNALE, ALT, PAIE_UNVERAENDERT, FAMILIEN, BUERO, SONDER, KANAELE, SIGNALE_V2_SCHALTER,
  signaleV2An, paliersVon, neuVon, kanalFuer, signaleFuerProfil, empfaengerFuerRegel, planspielPlan, signalVon,
  TROUS_SCHALTER, signalAktiv,
} from "../signalPlan.js";

const MESSUNG = JSON.parse(readFileSync("docs/ablaeufe-1216/messung-prod-1216.json", "utf8"));
const AN = { [SIGNALE_V2_SCHALTER]: "an" };
const schrittVon = (ref) => {
  const [id, nr] = String(ref).split("#");
  const a = KAT.ablaeufe.find((x) => x.id === id);
  return a ? a.schritte.find((s) => s.nr === Number(nr)) || null : null;
};
const alleVorher = SIGNALE.flatMap((s) => s.vorher || []);

describe("① aucune fonction perdue", () => {
  it("chaque source d'avant est reprise/fondue une seule fois, ou gardée (paie)", () => {
    for (const q of ALT) {
      const n = alleVorher.filter((v) => v === q).length + PAIE_UNVERAENDERT.filter((v) => v === q).length;
      expect([q, n]).toEqual([q, 1]);
    }
  });
  it("l'inventaire d'avant a la taille de l'annexe B : 54 règles + émetteurs serveur + navigateur", () => {
    expect(ALT.filter((x) => x.startsWith("regel:")).length).toBe(54);
    // 34 émetteurs (annexe B §B.3) ; trois portent plusieurs familles (waechter-uhr 3, ma-fristen 3, l2-fristen 3), plus
    // les deux escalades nommées ailleurs dans l'annexe (l7 Aufgabe 24 Std., autopilotes verw/res) ; le job lexoffice reste hors signaux
    expect(ALT.filter((x) => x.startsWith("server:")).length).toBeGreaterThanOrEqual(34);
  });
  it("chaque source régle/serveur/navigateur citée est dans l'inventaire", () => {
    for (const v of alleVorher.filter((x) => !x.startsWith("glocke:"))) expect(ALT).toContain(v);
  });
  it("chaque type de Glocke reçu en prod sur 30 jours est repris (ou paie)", () => {
    const typen = [...new Set(MESSUNG.typ_drole.map((r) => r.typ))];
    const fehlt = typen.filter((t) => !alleVorher.some((v) => v === `glocke:${t}` || v.startsWith(`glocke:${t}#`)) && !PAIE_UNVERAENDERT.some((v) => v.startsWith(`glocke:${t}`)));
    expect(fehlt).toEqual([]);
  });
  it("chaque fusion dit pourquoi", () => {
    for (const s of SIGNALE) expect([s.typ, typeof s.grund === "string" && s.grund.length > 5]).toEqual([s.typ, true]);
  });
});

describe("② un pas du catalogue tiré du code", () => {
  it("chaque ablauf « id#nr » existe ; sinon une raison", () => {
    for (const s of SIGNALE) {
      if (s.ablauf === null) { expect([s.typ, typeof s.ohneAblauf === "string" && s.ohneAblauf.length > 10]).toEqual([s.typ, true]); continue; }
      if (s.ablauf === "*") continue;
      expect([s.typ, !!schrittVon(s.ablauf)]).toEqual([s.typ, true]);
    }
  });
  it("au moins 90 % des types ont un pas", () => {
    const mit = SIGNALE.filter((s) => s.ablauf).length;
    expect(mit / SIGNALE.length).toBeGreaterThanOrEqual(0.9);
  });
  it("le suivi (nachfasser) est aussi le porteur de son pas", () => {
    for (const s of SIGNALE.filter((x) => x.nachfasser)) expect([s.typ, schrittVon(s.nachfasserAblauf)?.profil]).toEqual([s.typ, s.nachfasser]);
  });
});

describe("③ le profil porteur du pas, jamais une personne", () => {
  // C8 K4 (17.12, Chefin) : « chacun relancé pour SON Tagesbericht » — le pas est porté par tous les profils du bureau qui ont la
  // page (porteur + « auch ») ; les destinataires sont EXACTEMENT ces profils, ni plus ni moins (la cloche va à la personne)
  const EIGENER_BERICHT = ["tagesbericht_erinnerung"];
  it("chaque profil du bureau destinataire porte le pas dans le catalogue", () => {
    for (const s of SIGNALE) {
      const st = s.ablauf && s.ablauf !== "*" ? schrittVon(s.ablauf) : null;
      if (EIGENER_BERICHT.includes(s.typ)) {
        expect(st, s.typ).toBeTruthy();
        expect([s.typ, [...s.an].sort()]).toEqual([s.typ, [st.profil, ...(st.auch || [])].sort()]);
        continue;
      }
      for (const p of s.an.filter((x) => BUERO.includes(x))) {
        if (!st) { expect([s.typ, p, s.eigene === true || s.ablauf === null]).toEqual([s.typ, p, true]); continue; }
        expect([s.typ, p]).toEqual([s.typ, st.profil]);
      }
      for (const p of s.an.filter((x) => !BUERO.includes(x))) expect(SONDER).toContain(p);
      if (s.an.includes("jedes") && st) expect(st.profil).toBe("jedes");
      if (s.an.includes("mitarbeiter") && st && st.profil !== "mitarbeiter") expect([s.typ, s.an.length > 1 || ["unterkunft", "fuhrpark"].includes(st.profil) || st.profil === "jedes"]).toEqual([s.typ, true]);
    }
  });
  it("traeger/auftraggeber disent qui ils sont", () => {
    for (const s of SIGNALE.filter((x) => x.an.includes("traeger") || x.an.includes("auftraggeber") || x.an.includes("jedes"))) {
      if (s.typ === "push_fehlt") continue;
      expect([s.typ, typeof s.traegerGrund === "string"]).toEqual([s.typ, true]);
    }
  });
  it("GF et Admin : seulement leur propre décision au 1er palier", () => {
    for (const s of SIGNALE.filter((x) => x.an.includes("chefin") || x.an.includes("master"))) expect([s.typ, s.eigene]).toEqual([s.typ, true]);
  });
  // décision du 17.12 (C8 K4) : Lohn écrit son Tagesbericht et en est relancé — ce seul signal, rien de la paie
  const LOHN_ERLAUBT = ["tagesbericht_erinnerung"];
  it("Lohn ne reçoit aucun signal, sauf la relance de son propre Tagesbericht", () => {
    for (const s of SIGNALE) { if (!LOHN_ERLAUBT.includes(s.typ)) expect([s.typ, s.an.includes("lohn")]).toEqual([s.typ, false]); expect(s.nachfasser || "").not.toBe("lohn"); }
    expect(signaleFuerProfil("lohn", AN).map((s) => s.typ)).toEqual(LOHN_ERLAUBT);
  });
  it("Kraftstoff, Fuhrpark, Unterkunft, Statistiker reçoivent enfin leurs signaux", () => {
    for (const p of ["kraftstoff", "fuhrpark", "unterkunft", "statistiker", "fahrgemeinschaft"]) expect([p, signaleFuerProfil(p, AN).length > 0]).toEqual([p, true]);
  });
  it("chaque profil du bureau, sauf Lohn, a au moins un signal", () => {
    for (const p of BUERO.filter((x) => x !== "lohn")) expect([p, signaleFuerProfil(p, AN).length > 0]).toEqual([p, true]);
  });
});

describe("④ canaux, moments et paliers", () => {
  it("canal connu ; types uniques", () => {
    for (const s of SIGNALE) expect(KANAELE).toContain(s.kanal);
    expect(new Set(SIGNALE.map((s) => s.typ)).size).toBe(SIGNALE.length);
  });
  it("Frist en Std. → paliers en Std. ; sinon +0/+1/+3 Werktage", () => {
    for (const s of SIGNALE) {
      const p = paliersVon(s);
      if (s.frist && s.frist.std != null) expect([s.typ, p.einheit]).toEqual([s.typ, "Std."]);
      else if (!s.stufen) expect([s.typ, p.einheit, p.stufen.map((x) => x.nach)]).toEqual([s.typ, "Werktage", [0, 1, 3]]);
    }
  });
  it("la GF n'arrive qu'au 3e palier, et en 8 Std. au plus pour un pas urgent (sauf BG : 48 Std., Frist légale 72 Std.)", () => {
    for (const s of SIGNALE) {
      const p = paliersVon(s);
      expect(p.stufen.findIndex((x) => x.an === "chefin")).toBe(2);
      if (p.einheit === "Std." && s.typ !== "bg_anzeige_frist") expect(p.stufen[2].nach).toBeLessThanOrEqual(8);
    }
    expect(paliersVon(signalVon("bg_anzeige_frist")).stufen[2].nach).toBeLessThan(72);
  });
  it("les moments corrigés : avant l'échéance, ou une fois la donnée là", () => {
    expect(signalVon("einweisung_fehlt").moment).toEqual({ art: "vor_frist", werktage: 1 });
    expect(signalVon("fuehrerschein_laeuft_ab").moment.art).toBe("vor_frist");
    expect(signalVon("dokument_ablauf").moment.art).toBe("vor_frist");
    expect(signalVon("nk_frist").moment.art).toBe("vor_frist");
    expect(signalVon("schicht_ohne_ersatz").moment).toEqual({ art: "vor_frist", werktage: 2 });
    expect(signalVon("rechnung_fehlt").moment.art).toBe("nach_ereignis");
    expect(signalVon("tankbeleg_mahnung").frist).toEqual({ wt: 2 });
    expect(signalVon("material_rueckgabe_faellig").moment).toEqual({ art: "nach_frist", werktage: 1 });
  });
});

describe("⑤ une seule fois : les 11 familles", () => {
  const ein = (qs, typ) => { for (const q of qs) expect([q, neuVon(q)?.typ]).toEqual([q, typ]); };
  it("chaque famille existe", () => {
    for (const f of Object.keys(FAMILIEN)) expect([f, SIGNALE.some((s) => s.familie === f)]).toEqual([f, true]);
  });
  it("TÜV 4 voies → 1", () => ein(["regel:fahrzeug_tuev_laeuft_ab", "server:fuhrpark-glocken", "server:fuhrpark-tuev-60", "browser:FuhrparkWaechter", "glocke:fahrzeug_tuev"], "fz_tuev"));
  it("Führerschein → 1", () => ein(["regel:fuehrerschein_laeuft_ab", "server:fuhrpark-fristen", "server:fuhrpark-fs-60", "browser:FuehrerscheinWaechter"], "fuehrerschein_laeuft_ab"));
  it("Bestand → 1", () => ein(["regel:bestand_niedrig", "server:material-bestand", "glocke:material_bestand_niedrig"], "bestand_niedrig"));
  it("Miete → 1", () => ein(["server:material-miete-ende", "server:l2-fristen-glocken#miete", "regel:miete_ende"], "miete_ende"));
  it("LN de la semaine 3 voies → 1", () => ein(["regel:ln_fehlt", "server:ln-offenbach-ln-fehlt", "server:n3-ln-kw-fehlt-alle", "regel:anforderung_ueberfaellig_ln"], "ln_fehlt"));
  it("LV → 1", () => ein(["regel:lv_alarm", "server:n3-lv-verbrauch", "browser:lv-alarm"], "lv_alarm"));
  it("Bestätigung → 1", () => ein(["regel:schicht_unbestaetigt", "server:bestaetigung-ep-erinnern", "regel:anforderung_ueberfaellig_bestaetigung", "glocke:bestaetigung_offen"], "bestaetigung_offen"));
  it("Kraftstoff/Beleg : la mahnung en une voie, l'ergänzt sans son", () => {
    ein(["regel:beleg_fehlt", "glocke:tankbeleg_mahnung", "glocke:tankbeleg_fehlt", "server:waechter-uhr#ks_beleg"], "tankbeleg_mahnung");
    expect(signalVon("tankbeleg_ergaenzt").kanal).toBe("still");
  });
  it("Aufgabe 4 voies → 1", () => ein(["regel:aufgabe_ueberfaellig", "server:notify-auto-taeglich", "server:l7-aufgabe-eskalation", "glocke:aufgabe_eskaliert", "glocke:aufgabe_erinnerung"], "aufgabe_faellig"));
  it("Problème sur le chantier 5 départs → 1", () => ein(["regel:schicht_problem", "regel:problem_gemeldet", "glocke:ma_problem"], "problem_gemeldet"));
  it("Nachweis : l'échéance en une voie, le blocage en une voie ; BG en une voie", () => {
    ein(["regel:nachweis_laeuft_ab", "server:dokumente-ablauf", "server:ma-fristen-glocken#dok", "glocke:dokument_ablauf"], "dokument_ablauf");
    ein(["regel:pflicht_vor_einsatz", "regel:ma_nicht_planbar"], "nachweis_blockiert_einsatz");
    ein(["regel:bg_anzeige_frist", "server:n3-bg-frist"], "bg_anzeige_frist");
  });
});

describe("⑥ AUS = l'app d'aujourd'hui", () => {
  const AUS = [null, undefined, {}, { [SIGNALE_V2_SCHALTER]: "aus" }, { [SIGNALE_V2_SCHALTER]: "ein" }, { [SIGNALE_V2_SCHALTER]: true }];
  it("seul « an » allume", () => {
    for (const k of AUS) expect(signaleV2An(k)).toBe(false);
    expect(signaleV2An(AN)).toBe(true);
  });
  it("AUS : toutes les lectures rendent null", () => {
    for (const k of AUS) {
      expect(kanalFuer("zuweisung_status", k)).toBeNull();
      expect(signaleFuerProfil("kraftstoff", k)).toBeNull();
      expect(empfaengerFuerRegel("kraftstoff_offen", k)).toBeNull();
    }
  });
  it("AN : type inconnu ou paie → null (inchangé)", () => {
    expect(kanalFuer("ma_ist_lohn_korrigiert", AN)).toBeNull();
    expect(kanalFuer("ein_unbekannter_typ", AN)).toBeNull();
    expect(empfaengerFuerRegel("lohn_ist_abweichung", AN)).toBeNull();
    expect(kanalFuer("zuweisung_status", AN)).toBe("digest");
    expect(empfaengerFuerRegel("kraftstoff_offen", AN)).toEqual(["kraftstoff"]);
  });
  it("la forme du Planspiel", () => {
    const p = planspielPlan();
    expect(p.length).toBe(SIGNALE.filter((s) => !s.schalter).length);   // C8 K7 : sans carte, les signaux sous clé de plus restent dehors
    for (const z of p) expect(Object.keys(z).sort()).toEqual(["ablauf", "kanal", "name", "profile", "typ", "wann"]);
  });
});

describe("⑦ texte", () => {
  it("« Std. », jamais « h » ; aucun nom de personne", () => {
    for (const s of SIGNALE) {
      const t = `${s.name} ${s.wann} ${s.grund} ${s.ohneAblauf || ""}`;
      expect([s.typ, /\b\d+\s?h\b/.test(t)]).toEqual([s.typ, false]);
      expect([s.typ, /\b(Sie|Ihr|Ihnen)\b/.test(`${s.name} ${s.wann}`)]).toEqual([s.typ, false]);
    }
  });
  it("le module n'importe rien (aucune lecture, aucune paie)", () => {
    const src = readFileSync("src/modules/signale1216/signalPlan.js", "utf8");
    expect(/^\s*import\s/m.test(src)).toBe(false);
  });
});

describe("⑧ le Planspiel lit la source sous la clé, AUS à l'octet", async () => {
  const H = await import("../../planspiel1215/host/quellenLeser.js");
  const { lesenSignale } = await import("../../planspiel1215/lesen/signale.js");
  const q = { schalter: {}, dossiers: null, modelle: null };
  const norm = (o) => JSON.stringify(o, (k, v) => (k === SIGNALE_V2_SCHALTER ? undefined : typeof v === "function" ? `fn:${v.name}` : v instanceof Map ? [...v] : v));
  const basis = { "concept:planspiel_1215": "an" };
  it("clé absente, « aus » ou autre : sortie identique, aucun plan de signaux", () => {
    for (const abl of [{}, { "concept:ablaeufe_v2_1216": "an" }]) {
      const ohne = norm(H.quellenFuer(q, { heute: "2026-12-16", karte: { ...basis, ...abl }, profil: "kraftstoff" }));
      for (const v of ["aus", "AN", "ein"]) expect(norm(H.quellenFuer(q, { heute: "2026-12-16", karte: { ...basis, ...abl, [SIGNALE_V2_SCHALTER]: v }, profil: "kraftstoff" }))).toBe(ohne);
    }
  });
  it("« an » : le lecteur des signaux lit la source, chaque profil voit les siens", () => {
    const karte = { ...basis, "concept:ablaeufe_v2_1216": "an", [SIGNALE_V2_SCHALTER]: "an" };
    const r = H.quellenFuer(q, { heute: "2026-12-16", karte, profil: "kraftstoff" });
    expect(r.signale.signalPlan.length).toBe(SIGNALE.filter((s) => signalAktiv(s, karte)).length);   // C8 K7
    const l = lesenSignale(r.signale, { profil: "kraftstoff", heute: "2026-12-16" });
    const meine = l.eintraege.filter((e) => e.art === "signal" && e.fuerMich).map((e) => e.id).sort();
    expect(meine).toEqual(signaleFuerProfil("kraftstoff", karte).map((s) => s.typ).sort());
    const lohn = lesenSignale(r.signale, { profil: "lohn", heute: "2026-12-16" });
    expect(lohn.eintraege.filter((e) => e.art === "signal" && e.fuerMich).map((e) => e.id)).toEqual(["tagesbericht_erinnerung"]);   // C8 K4 : sa seule relance
  });
  it("aucune lecture de plus (la source est un module statique)", () => {
    expect(Object.keys(H.LESER_PLUS).sort()).toEqual(["draehte", "ereignisStarts", "eskalation", "katalog", "leitstand", "netzVerlauf", "verteilung", "verteilungLesung"]);
  });
});

describe("⑨ C8 K7 : les trous de K6 sous hotfix:signal_trous_1217 (AUS par défaut)", () => {
  const MIT = { ...AN, [TROUS_SCHALTER]: "an" };
  it("seul assistent_relais porte la clé ; le pas d4 existe ; aucune source d'avant reprise (la cloche reste telle quelle)", () => {
    expect(SIGNALE.filter((s) => s.schalter && !(s.typ in C2_SCHALTER)).map((s) => [s.typ, s.schalter])).toEqual([["assistent_relais", TROUS_SCHALTER], ["entscheidung_auftrag", "concept:v2_ausfuehrung_1218"], ...C2_BESOINS.filter(([t]) => !(t in C2_SCHALTER)).map(([t, k]) => [t, k])]);   // + R4 (18.12) : voir ⑩ ; + BESOINS C2 : voir ⑪ ; fusion pose n : les signaux C2-BESOINS (c2-montages) vérifiés par leur bloc
    const s = signalVon("assistent_relais");
    expect([s.ablauf, s.an, s.kanal, s.vorher]).toEqual(["d4_smart_relais_antwort#1", ["traeger"], "sofort", undefined]);
    expect(schrittVon(s.ablauf).profil).toBe("teamleiter");
  });
  it("clé AUS (absente, « aus », « AN ») : chaque lecture rend ce qu'elle rendait sans le signal", () => {
    for (const v of [undefined, "aus", "AN", "ein"]) {
      const k = v === undefined ? AN : { ...AN, [TROUS_SCHALTER]: v };
      expect(kanalFuer("assistent_relais", k)).toBeNull();
      expect(planspielPlan(k).map((z) => z.typ)).not.toContain("assistent_relais");
      for (const p of BUERO) expect(signaleFuerProfil(p, k).map((x) => x.typ)).not.toContain("assistent_relais");
    }
  });
  it("clé AN : la cloche du relais est « sofort », rattachée au pas d4 ; aucun profil du bureau imposé (le porteur)", () => {
    expect(kanalFuer("assistent_relais", MIT)).toBe("sofort");
    expect(planspielPlan(MIT).find((z) => z.typ === "assistent_relais")).toEqual({ typ: "assistent_relais", name: "Weitergegebene Frage", profile: ["traeger"], kanal: "sofort", wann: signalVon("assistent_relais").wann, ablauf: "d4_smart_relais_antwort#1" });
    for (const p of BUERO) expect(signaleFuerProfil(p, MIT).map((x) => x.typ)).not.toContain("assistent_relais");
    expect(kanalFuer("assistent_relais", { [TROUS_SCHALTER]: "an" })).toBeNull();   // sans concept:signale_v2_1216 : rien
  });
  it("aucune ligne au serveur : le plan 20261216300000 ne nomme pas assistent_relais (master garde ses questions)", () => {
    expect(readFileSync("supabase/migrations/20261216300000_signale_v2.sql", "utf8")).not.toContain("assistent_relais");
  });
});

describe("⑩ R4 (18.12) : le signal d'un dossier de décision, sous concept:v2_ausfuehrung_1218 (AUS par défaut)", () => {
  const K = "concept:v2_ausfuehrung_1218";
  const MIT = { ...AN, [K]: "an" };
  it("le pas existe (Einsatzleitung : stopper un pas automatique) ; lien ?v2dossier= ; aucune source d'avant ; 24 Std.", () => {
    const s = signalVon("entscheidung_auftrag");
    expect([s.ablauf, s.an, s.kanal, s.vorher, s.frist, s.link]).toEqual(["d1_ma_heute_autopilot_einspruch#1", ["traeger"], "sofort", undefined, { std: 24 }, "?v2dossier=<ent-…>"]);
    expect(schrittVon(s.ablauf).profil).toBe("einsatzleiter");
  });
  it("clé AUS (absente, « aus », « AN ») : chaque lecture rend ce qu'elle rendait sans le signal", () => {
    for (const v of [undefined, "aus", "AN", "ein"]) {
      const k = v === undefined ? AN : { ...AN, [K]: v };
      expect(kanalFuer("entscheidung_auftrag", k)).toBeNull();
      expect(planspielPlan(k).map((z) => z.typ)).not.toContain("entscheidung_auftrag");
      for (const p of BUERO) expect(signaleFuerProfil(p, k).map((x) => x.typ)).not.toContain("entscheidung_auftrag");
    }
  });
  it("clé AN : « sofort », au porteur du pas ; sans concept:signale_v2_1216 : rien", () => {
    expect(kanalFuer("entscheidung_auftrag", MIT)).toBe("sofort");
    expect(planspielPlan(MIT).find((z) => z.typ === "entscheidung_auftrag")).toMatchObject({ profile: ["traeger"], kanal: "sofort", ablauf: "d1_ma_heute_autopilot_einspruch#1" });
    expect(kanalFuer("entscheidung_auftrag", { [K]: "an" })).toBeNull();
  });
  it("aucune ligne au serveur : le plan 20261216300000 ne nomme pas entscheidung_auftrag", () => {
    expect(readFileSync("supabase/migrations/20261216300000_signale_v2.sql", "utf8")).not.toContain("entscheidung_auftrag");
  });
});

// ⑪ BESOINS du compte 2 (fenêtre DOSSIER, 18.12) : une entrée par besoin, chacune sous SA clé C2 (absente de read_from = AUS)
const C2_BESOINS = [
  ["v2_pilot_anhalten", "concept:v2_pilot_1219", ["chefin"], "sofort"],   // B2
  ["v2_vergleich_abweichung", "concept:v2_vergleich_1219", ["einsatzleiter"], "digest"],   // B3
  ["v2_freigabe_neu_pruefen", "concept:v2_neuberechnen_1219", ["chefin", "einsatzleiter"], "sofort"],   // B4
  ["ressource_zurueck", "concept:v2_ressource_rueckkehr_1219", ["einsatzleiter", "fuhrpark"], "digest"],   // B5
];
describe("⑪ BESOINS C2 : chaque signal sous sa clé C2, AUS = plan identique", () => {
  const C2_TYPEN = C2_BESOINS.map(([t]) => t);
  it("forme : clé, destinataires, canal ; aucun pas (raison donnée) ; aucune source d'avant ; GF seulement sa propre décision", () => {
    for (const [t, k, an, kanal] of C2_BESOINS) {
      const s = signalVon(t);
      expect([t, s.schalter, s.an, s.kanal, s.ablauf, s.vorher]).toEqual([t, k, an, kanal, null, undefined]);
      expect(s.ohneAblauf.length).toBeGreaterThan(10);
      if (an.includes("chefin")) expect(s.eigene).toBe(true);
    }
  });
  it("clés AUS (absentes, « aus », « AN », « ein ») : aucune lecture ne voit ces signaux", () => {
    for (const v of [undefined, "aus", "AN", "ein"]) {
      const k = v === undefined ? AN : { ...AN, ...Object.fromEntries(C2_BESOINS.map(([, key]) => [key, v])) };
      for (const t of C2_TYPEN) expect([t, kanalFuer(t, k)]).toEqual([t, null]);
      expect(planspielPlan(k).map((z) => z.typ).filter((t) => C2_TYPEN.includes(t))).toEqual([]);
      for (const p of BUERO) expect(signaleFuerProfil(p, k).map((x) => x.typ).filter((t) => C2_TYPEN.includes(t))).toEqual([]);
    }
    expect(JSON.stringify(planspielPlan(AN))).toBe(JSON.stringify(planspielPlan({ ...AN, ...Object.fromEntries(C2_BESOINS.map(([, key]) => [key, "aus"])) })));
  });
  it("clé AN : le canal, chez chaque profil du bureau destinataire ; sans concept:signale_v2_1216 : rien", () => {
    for (const [t, k, an, kanal] of C2_BESOINS) {
      const MIT = { ...AN, [k]: "an" };
      expect([t, kanalFuer(t, MIT)]).toEqual([t, kanal]);
      for (const p of an.filter((x) => BUERO.includes(x))) expect([t, p, signaleFuerProfil(p, MIT).map((x) => x.typ).includes(t)]).toEqual([t, p, true]);
      expect([t, kanalFuer(t, { [k]: "an" })]).toEqual([t, null]);
    }
  });
  it("aucune ligne au serveur : le plan 20261216300000 ne nomme aucun de ces signaux", () => {
    const sql = readFileSync("supabase/migrations/20261216300000_signale_v2.sql", "utf8");
    for (const t of C2_TYPEN) expect([t, sql.includes(t)]).toEqual([t, false]);
  });
});

// C2-BESOINS (compte 2, docs/plan-1217/compte2/besoins/BESOINS.md) : les signaux des branches C2, chacun sous SA clé
// (AUS par défaut). Liste fermée : un signal sous une autre clé fait rougir ⑨ ; ici, chaque type présent porte la sienne.
const C2_SCHALTER = Object.freeze({
  lektion_revision: "concept:v2_signal_eintraege_1219", v2_falsch_bereit: "concept:v2_signal_eintraege_1219",
  v2_nachweis_neu_pruefen: "concept:v2_signal_eintraege_1219", team_posten_ohne_loesung: "concept:v2_signal_eintraege_1219",
  v2_pilot_anhalten: "concept:v2_pilot_1219", v2_vergleich_abweichung: "concept:v2_vergleich_1219",
  rechnung_offen: "concept:v2_events_factures_1219", auftrag_geaendert: "concept:v2_events_factures_1219",
  chat_problem: "zwilling:chat_ereignis_1219", stammdaten_unvollstaendig: "concept:v2_stammqualitaet_1219",
  quelle_veraltet: "concept:v2_maxalter_1219",
});

describe("⑩ C2-BESOINS : chaque signal C2 sous sa clé, AUS à l'octet", () => {
  const c2 = SIGNALE.filter((s) => s.typ in C2_SCHALTER);
  it("chaque signal C2 présent porte exactement sa clé ; aucun ne reprend une source d'avant", () => {
    for (const s of c2) expect([s.typ, s.schalter, (s.vorher || []).length]).toEqual([s.typ, C2_SCHALTER[s.typ], 0]);
  });
  it("clé C2 absente, « aus » ou autre : aucune lecture ne le voit (signale_v2 AN ou non)", () => {
    for (const v of [undefined, "aus", "AN", "ein"]) {
      for (const s of c2) {
        const k = v === undefined ? AN : { ...AN, [s.schalter]: v };
        expect(kanalFuer(s.typ, k)).toBeNull();
        expect(planspielPlan(k).map((z) => z.typ)).not.toContain(s.typ);
        for (const p of BUERO) expect(signaleFuerProfil(p, k).map((x) => x.typ)).not.toContain(s.typ);
      }
    }
    expect(planspielPlan().map((z) => z.typ).filter((t) => t in C2_SCHALTER)).toEqual([]);
  });
  it("clé C2 « an » (et signale_v2 « an ») : le signal arrive au porteur, jamais à Lohn", () => {
    for (const s of c2) {
      const k = { ...AN, [s.schalter]: "an" };
      expect(kanalFuer(s.typ, k)).toBe(s.kanal);
      for (const p of s.an.filter((x) => BUERO.includes(x))) expect(signaleFuerProfil(p, k).map((x) => x.typ)).toContain(s.typ);
      expect(signaleFuerProfil("lohn", k).map((x) => x.typ)).not.toContain(s.typ);
    }
  });
});
