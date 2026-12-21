// J2 (Z1, 13.12.2026) — clé `josan:wissen_kette_1213` : « Frage an Josan » répond avec la chaîne de l'heure du Zwilling,
// Mein Regelkreis, tous les Regelkreise et « Warum ist X rot? ». Données inventées (j2-welten.js), vrais menus (roles.js).
//   ① AUS : exactement hier (mêmes domaines, mêmes réponses, « nicht erkannt » inchangé)
//   ② AN : chaque domaine se reconnaît (de, fr), lit les chiffres de la chaîne mesurée (pas un texte fixe)
//   ③ « nicht gelesen » quand la source manque ; « nicht eingeschaltet » quand la boucle du profil est éteinte
//   ④ droits : la chaîne pour la vue gfcockpit seulement ; Mein Regelkreis pour chaque profil (vue lage) ; pas le Mitarbeiter
//   ⑤ faits protégés : jamais recopiés ; non comptés dans la vue de tous les profils
//   ⑥ les questions courantes des 15 profils (concept ch. 11) ne tombent plus sur « nicht erkannt »
import { describe, it, expect, vi, beforeEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import { zwillingWelt } from "./j2-welten.js";

let karte = {};
vi.mock("../../../schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
vi.mock("../../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));

const { wissenStellen, ALLE_DOMAENEN, KETTE_DOMAENEN, aktiveDomaenen, domainErkennen, domaenenFuer } = await import("../stellen.js");
const { DOMAENEN, KETTE_SCHALTER, zielErkennen, ZIEL_WORTE, gliedErkennen } = await import("../gruppe-zwilling-kette.js");
const { frageStellen, ansichtFuerFrage } = await import("../../faktenraum.js");
const { DISPO_ALLOW, ansichtenVon } = await import("../../../roles.js");
const { PROFIL_REGELKREISE } = await import("../../../../modules/zwillingRegler/etape4/profilRegelkreis.js");

const ZWILLING = ["zwilling:stundenkette_1213", "zwilling:regler_1213", "zwilling:profil_regelkreis_1213"];
const VOLL = "josan:wissen_voll_1213";
const an = (...k) => { karte = Object.fromEntries([VOLL, ...ZWILLING, ...k].map((x) => [x, "an"])); };
beforeEach(() => an(KETTE_SCHALTER));

const CHEFIN = { drole: "chefin" };
const texte = (a) => [a.kopf, a.grenze || "", ...(a.zeilen || []).map((z) => z.text)].join("\n");
const frag = (text, k = CHEFIN, w = zwillingWelt()) => wissenStellen(text, k, w);

describe("① AUS : exactement hier", () => {
  beforeEach(() => an());
  it("les 66 domaines d'hier, rien d'autre", () => {
    expect(aktiveDomaenen()).toBe(ALLE_DOMAENEN);
    expect(ALLE_DOMAENEN.length).toBe(66);
    expect(domaenenFuer(CHEFIN).some((d) => KETTE_DOMAENEN.includes(d))).toBe(false);
  });
  it("les questions de la chaîne gardent la réponse d'hier", () => {
    expect(frag("Was ist der Engpass?").frage).toBe("wissen:ueberblick");
    expect(frag("Welche Bedingungen blockieren Stunden?").frage).toBe("wissen:zeitbefund");
    expect(frageStellen("Wie steht mein Regelkreis?", CHEFIN, zwillingWelt()).refus.code).toBe("nicht_erkannt");
    expect(frageStellen("Warum ist Nachgewiesen rot?", CHEFIN, zwillingWelt()).refus.code).toBe("nicht_erkannt");
    expect(frageStellen("Hat jeder eine Fahrt?", { drole: "fahrgemeinschaft" }, zwillingWelt()).refus.code).toBe("nicht_erkannt");
  });
});

describe("② la forme du groupe", () => {
  it("ids uniques avec les 66, vues réelles, six langues, l'exemple mène à son domaine", () => {
    const ids = [...ALLE_DOMAENEN, ...KETTE_DOMAENEN].map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    const vues = new Set(Object.values(DISPO_ALLOW).flat());
    for (const d of DOMAENEN) {
      for (const v of [].concat(d.ansicht)) expect(vues.has(v), `${d.id} ${v}`).toBe(true);
      expect(Object.keys(d.objekte).sort()).toEqual(["de", "en", "fr", "pl", "ro", "tr"]);
      expect(frag(d.beispiel).frage, d.id).toBe(`wissen:${d.id}`);
    }
  });
  it("le Relais d'un domaine de la chaîne va au porteur de sa vue", () => {
    expect(ansichtFuerFrage("wissen:kette_engpass")).toBe("gfcockpit");
    expect(ansichtFuerFrage("wissen:mein_regelkreis")).toBe("lage");
  });
  it("chaque objectif de départ du ch. 11 a des mots, et chaque profil a sa boucle", () => {
    for (const [p, def] of Object.entries(PROFIL_REGELKREISE)) {
      const mitWorten = Object.keys(ZIEL_WORTE[p] || {});
      for (const id of mitWorten) expect(def.ziele.some((z) => z.id === id), `${p}/${id}`).toBe(true);
      expect(mitWorten.length, p).toBeGreaterThan(0);
    }
  });
});

describe("② la chaîne de l'heure, lue sur le plan et les LN", () => {
  it("« Was ist der Engpass? » : le maillon, ses heures, son Soll, sa Baustelle, les conditions", () => {
    const a = frag("Was ist der Engpass?").antwort;
    expect(a.gemessen).toBe(true);
    expect(a.kopf).toBe("Engpass: 5. Nachgewiesen — 30 Std. von 30 Std. Lücke (diese und letzte Woche).");
    expect(a.zeilen.map((z) => z.text)).toEqual([
      "Rot · 5. Nachgewiesen: Ist 105 Std. (77,8 %) · Soll 90 % = 121,5 Std. · 30 Std. verloren · zuständig: LN-Management",
      "Was dieses Glied freimacht, geht bei allen Profilen vor.",
      "Baustelle Muster: 30 Std. verloren an Nachgewiesen",
      "Bedingung Fahrt: 15 Std. blockiert · zuständig: Fahrgemeinschaft",
      "Bedingung Person in Regel: 1 Fall · zuständig: Verwaltung",
    ]);
    expect(a.grenze).toBe("Stand der Messung: vor 1 Std.");
    expect(frag("Quel est le goulot ?").frage).toBe("wissen:kette_engpass");
    expect(frag("Welches Glied ist am schwächsten?").frage).toBe("wissen:kette_engpass");
  });
  it("lit vraiment : tous les LN prouvés → plus de goulot ; Soll de la Leitung absent → Startwert dit", () => {
    const w = zwillingWelt();
    for (const k of Object.keys(w.lnState)) w.lnState[k] = { st: "akzeptiert" };
    w.lnState["KW50-erfunden|0|2"] = { st: "akzeptiert" }; w.lnState["KW50-erfunden|0|3"] = { st: "akzeptiert" };
    expect(frag("Was ist der Engpass?", CHEFIN, w).antwort.kopf).toMatch(/kein Glied verliert Stunden \(135 Std\. beauftragt/);
    const o = zwillingWelt(); o.wissen.zwillingSoll = { soll: null, stand: "2026-12-10T09:00:00Z" };
    const a = frag("Soll und Ist der Kette?", CHEFIN, o).antwort;
    expect(a.zeilen.find((z) => /5\. Nachgewiesen/.test(z.text)).text).toMatch(/Soll 95 % = 128,3 Std\./);
    expect(a.grenze).toMatch(/es gelten die Startwerte/);
  });
  it("« Soll und Ist der Kette? » : les sept maillons, mesurés ou « nicht gemessen »", () => {
    const a = frag("Soll und Ist der Kette?").antwort;
    expect(a.kopf).toBe("Soll und Ist der Kette (diese und letzte Woche): 135 Std. beauftragt, 30 Std. verloren, 1 Glied unter Soll.");
    expect(a.zeilen).toHaveLength(5);   // 4 maillons mesurés, puis UNE ligne pour les non mesurés (pas de répétition creuse)
    expect(a.zeilen[4].text).toBe("Nicht gemessen: 4. Durchgeführt, 6. Freigegeben, 7. Bilanz");
    expect(frag("Wie steht der Maillon Prouvée ?").antwort.kopf).toBe("5. Nachgewiesen: unter Soll (diese und letzte Woche, 135 Std. beauftragt).");
  });
  it("« Welche Bedingungen blockieren Stunden? » : en heures du plan quand le fait touche une Schicht, sinon en Fälle", () => {
    const a = frag("Welche Bedingungen blockieren Stunden?").antwort;
    expect(a.kopf).toBe("Bedingungen der Kette: 2 Bedingungen sind rot, 15 Std. geplante Stunden blockiert.");
    expect(a.zeilen[0].text).toBe("Rot · Fahrt: 15 Std. blockiert (1 Fall) · zuständig: Fahrgemeinschaft");
    expect(a.zeilen[1].text).toBe("Rot · Person in Regel: 1 Fall · zuständig: Verwaltung");
    expect(a.zeilen[2].text).toBe("Grün: Person eingewiesen, Fahrzeug und Fahrer, Unterkunft, Material, Kraftstoff, System");
    expect(a.zeilen).toHaveLength(3);
    expect(a.grenze).toMatch(/Ohne solche Schicht steht der Fall in Fällen, nicht in Stunden\./);
    expect(frag("Wie viele Stunden sind blockiert?").frage).toBe("wissen:kette_bedingungen");
  });
});

describe("② « Warum ist X rot? »", () => {
  it("un maillon : la perte au passage, le Soll, la Baustelle", () => {
    const a = frag("Warum ist Nachgewiesen rot?").antwort;
    expect(a.kopf).toBe("5. Nachgewiesen ist rot, weil 30 Std. beim Übergang verloren gehen (Ist 105 Std., Soll 121,5 Std.). Zuständig: LN-Management.");
    expect(texte(a)).toMatch(/Vom vorigen Glied \(Bestätigt, 135 Std\.\) kommen 105 Std\. hier an\./);
    expect(frag("Pourquoi le maillon Prouvée est rouge ?").antwort.kopf).toMatch(/^5\. Nachgewiesen ist rot/);
    expect(frag("Warum ist Geplant rot?").antwort.kopf).toBe("2. Geplant ist nicht rot: Ist 135 Std., Soll 135 Std.");
  });
  it("une condition, un objectif du Regler, rien de reconnu", () => {
    expect(frag("Warum ist die Fahrt rot?").antwort.kopf).toBe("Fahrt ist rot: 15 Std. geplante Stunden blockiert (1 Fall). Zuständig: Fahrgemeinschaft.");
    expect(frag("Warum ist Ersatz-Ablauf rot?").antwort.kopf).toBe("Ersatz-Ablauf ist rot: Ist 70 % pünktliche Schritte, Soll 90 % (abgeleitet).");
    expect(frag("Warum ist Baustellenende rot?").antwort.kopf).toBe("Baustellenende ist nicht rot: Ist 96 %, Soll 90 %.");
    expect(frag("Warum ist das rot?").antwort.kopf).toBe("Warum rot: ich habe nicht erkannt, was du meinst. Engpass: Nachgewiesen (30 Std. verloren).");
  });
  it("l'Einsatzleitung et SON maillon : sa boucle répond ; un maillon d'un autre : pas son domaine", () => {
    const el = { drole: "einsatzleiter" };
    expect(frag("Warum ist Bestätigt rot?", el).antwort.kopf).toMatch(/^Bestätigt ist dein Glied: \d von 4 Zielen rot/);
    expect(frag("Warum ist Nachgewiesen rot?", el).antwort.kopf).toBe("Die Kette der Stunde (Nachgewiesen) gehört nicht zu deinem Bereich.");
  });
});

describe("② Mein Regelkreis et tous les Regelkreise", () => {
  it("« Wie steht mein Regelkreis? » : objectifs, file, trois actions par heures, poids", () => {
    const a = frag("Wie steht mein Regelkreis?").antwort;
    expect(a.kopf).toBe("Mein Regelkreis: 0 von 3 Zielen rot; deine Liste: 5 Fälle, ≈ 32 Std. (geschätzt) blockiert.");
    expect(a.zeilen[0].text).toBe("Geschäftsführung · Regler des Gesamtziels");
    expect(a.zeilen.map((z) => z.text)).toContain("Im Soll · LV-Hüllen im Takt des Baufortschritts verbraucht");
    expect(a.zeilen.map((z) => z.text)).toContain("Gewicht in der Gesamtschleife: 100 % der blockierten Stunden");
    expect(a.zeilen.filter((z) => /^Als Nächstes /.test(z.text))).toHaveLength(3);
  });
  it("chaque objectif du ch. 11 par ses mots : la Fahrgemeinschaft, rouge, le fait nommé", () => {
    const fg = { drole: "fahrgemeinschaft" };
    const e = frageStellen("Hat jeder eine Fahrt?", fg, zwillingWelt());
    expect(e.frage).toBe("wissen:mein_regelkreis");
    expect(e.antwort.kopf).toBe("Jede geplante Person mit bestätigter Fahrt, keine Gruppe ohne Fahrer: rot, 1 Fall.");
    expect(e.antwort.zeilen[1].text).toBe("1. Fahrgemeinschaft nach Planänderung prüfen");
    // lit vraiment : sans le fait, l'objectif est au Soll
    const w = zwillingWelt(); w.file.fahrtNachPlanaenderung = [];
    expect(frag("Hat jeder eine Fahrt?", fg, w).antwort.kopf).toBe("Jede geplante Person mit bestätigter Fahrt, keine Gruppe ohne Fahrer: im Soll.");
    // une source muette : « nicht gemessen », jamais « im Soll »
    const m = zwillingWelt(); delete m.file.fahrtNachPlanaenderung;
    expect(frag("Hat jeder eine Fahrt?", fg, m).antwort.kopf).toBe("Jede geplante Person mit bestätigter Fahrt, keine Gruppe ohne Fahrer: nicht gemessen.");
    // sans règle : « noch nicht messbar »
    expect(frag("Wie ist die Wirtschaftlichkeit der Baustellen?", { drole: "statistiker" }).antwort.kopf).toBe("Wirtschaftlichkeit jeder aktiven Baustelle aktuell: noch nicht messbar.");
  });
  it("un domaine refusé au profil, quand la phrase nomme SON objectif : sa boucle répond", () => {
    const e = frag("Gibt es Stunden außerhalb des LV?", { drole: "projektmanager" });
    expect(e.frage).toBe("wissen:mein_regelkreis");
    expect(e.refus).toBeNull();
    expect(e.antwort.kopf).toBe("Keine Stunde außerhalb des LV ohne Nachtrag: noch nicht messbar.");
  });
  it("« Was soll ich zuerst tun? » : les actions triées par heures libérées", () => {
    const a = frag("Was soll ich zuerst tun?").antwort;
    expect(a.kopf).toBe("Zuerst, nach freigemachten Stunden: 3 Aktionen.");
    expect(a.zeilen[0].text).toMatch(/^1\. .* · macht ≈ 8 Std\. frei$/);
  });
  it("« Sind alle Regelkreise grün? » (Leitung) : les 15 profils, sans fait protégé", () => {
    const a = frag("Sind alle Regelkreise grün?").antwort;
    expect(a.kopf).toBe("Alle Regelkreise: 1 von 15 Profilen haben ein rotes Ziel.");
    expect(a.zeilen[0].text).toBe("Rot · Fahrgemeinschaft (Bedingung: Fahrt): 1 Ziel rot · ≈ 16 Std. blockiert");
    const voll = wissenStellen("Sind alle Regelkreise grün?", CHEFIN, zwillingWelt());
    expect(JSON.stringify(voll)).not.toMatch(/GEHEIM|Muster B/);
    // le Lohn : son objectif protégé n'est ni compté ni dit vert sans réserve
    const d = DOMAENEN.find((x) => x.id === "mein_regelkreis");
    const alle = d.leser({ text: "Sind alle Regelkreise grün?", absichten: ["liste"], drole: "chefin" }, zwillingWelt());
    const gruen = alle.zeilen.filter((z) => /^Grün/.test(z.text));
    expect(gruen).toHaveLength(1);   // UNE ligne pour les profils au vert, pas quatorze
    expect(gruen[0].text).toMatch(/^Grün: Geschäftsführung, Teamleiter, .*Lohnbuchhaltung/);
    expect(alle.grenze).toMatch(/Punkte zu Lohn und Abwesenheit zählen hier nicht/);
  });
  it("⑤ le Lohn lit SA boucle : le fait protégé est compté, son texte ne sort pas", () => {
    const a = frag("Wie steht mein Regelkreis?", { drole: "lohn" }).antwort;
    expect(a.kopf).toBe("Mein Regelkreis: 1 von 4 Zielen rot; deine Liste: 2 Fälle, ≈ 8 Std. (geschätzt) blockiert.");
    expect(texte(a)).toMatch(/Ein geschützter Punkt \(Lohn oder Abwesenheit\): Einzelheiten nur auf seinem eigenen Bildschirm\./);
    expect(JSON.stringify(a)).not.toMatch(/GEHEIM|Muster B|90/);
  });
});

describe("③ « nicht gelesen » et « nicht eingeschaltet »", () => {
  it("sans le Soll lu ou sans plan : la chaîne n'est pas mesurée", () => {
    const w = zwillingWelt(); delete w.wissen.zwillingSoll;
    for (const q of ["Was ist der Engpass?", "Soll und Ist der Kette?", "Welche Bedingungen blockieren Stunden?", "Warum ist Nachgewiesen rot?"]) {
      const a = frag(q, CHEFIN, w).antwort;
      expect(a.gemessen, q).toBe(false);
      expect(a.kopf, q).toMatch(/noch nicht gelesen/);
    }
    const p = zwillingWelt(); delete p.data;
    expect(frag("Was ist der Engpass?", CHEFIN, p).antwort.grenze).toMatch(/Wochenplan ist auf diesem Gerät noch nicht gelesen/);
    karte["zwilling:stundenkette_1213"] = "aus";
    expect(frag("Was ist der Engpass?").antwort.gemessen).toBe(false);
  });
  it("sans la file : Mein Regelkreis n'invente aucun « im Soll »", () => {
    const w = zwillingWelt(); delete w.file;
    const a = frag("Wie steht mein Regelkreis?", CHEFIN, w).antwort;
    expect(a.gemessen).toBe(false);
    expect(a.grenze).toMatch(/kein Ziel als erreicht/);
    expect(frag("Sind alle Regelkreise grün?", CHEFIN, w).antwort.gemessen).toBe(false);
  });
  it("Mein Regelkreis éteint (ni étape 4 ni raccord 7) : dit, sans chiffre", () => {
    karte["zwilling:profil_regelkreis_1213"] = "aus";
    const a = frag("Wie steht mein Regelkreis?").antwort;
    expect(a.gemessen).toBe(false);
    expect(a.grenze).toBe("„Mein Regelkreis“ ist in dieser App noch nicht eingeschaltet.");
    karte["zwilling:raccord_7_1213"] = "an";
    expect(frag("Wie steht mein Regelkreis?").antwort.gemessen).toBe(true);
  });
});

describe("④ les droits, avec les vrais menus", () => {
  const PROFILE = Object.keys(DISPO_ALLOW);
  for (const drole of PROFILE) {
    it(`${drole}`, () => {
      const hatCockpit = (ansichtenVon(drole) || []).includes("gfcockpit");
      for (const q of ["Was ist der Engpass?", "Soll und Ist der Kette?", "Welche Bedingungen blockieren Stunden?"]) {
        const e = frag(q, { drole });
        if (hatCockpit) expect(e.antwort && e.antwort.gemessen, `${drole} ${q}`).toBe(true);
        else { expect(e.refus && e.refus.code, `${drole} ${q}`).toBe("kein_recht"); expect(e.antwort).toBeUndefined(); }
      }
      const k = frag("Wie steht mein Regelkreis?", { drole });
      expect(k.antwort.gemessen, drole).toBe(true);
      expect(k.antwort.kopf).toMatch(/^Mein Regelkreis: /);
    });
  }
  it("le Mitarbeiter (drole null) : aucun domaine de la chaîne", () => {
    const ma = { drole: null, person: { name: "Muster A" } };
    for (const q of ["Was ist der Engpass?", "Wie steht mein Regelkreis?", "Warum ist Nachgewiesen rot?"]) {
      const e = frag(q, ma);
      expect(e.refus && e.refus.code, q).toBe("kein_recht");
    }
    expect(zielErkennen("Hat jeder eine Fahrt?", null)).toBeNull();
  });
});

describe("⑥ les questions courantes des profils (ch. 11) : plus de « nicht erkannt »", () => {
  const FRAGEN = {
    chefin: ["Wo verlieren wir Stunden?", "Was ist der Engpass?", "Wie steht mein Regelkreis?", "Warum ist Nachgewiesen rot?", "Wie werden die LV-Hüllen verbraucht?", "Sind alle Regelkreise grün?", "Welche Bedingungen blockieren Stunden?", "Was sind meine Ziele?", "Was soll ich zuerst tun?", "Wie ist die Lage?", "Soll und Ist der Kette?", "Welches Glied ist am schwächsten?", "Où perdons-nous des heures ?", "Quel est le goulot ?", "Pourquoi le maillon Prouvée est rouge ?"],
    teamleiter: ["Welche Ablaufschritte sind verspätet?", "Welche Aufgaben sind blockiert?", "Sind die Wochenziele abgeschlossen?", "Wie steht mein Regelkreis?"],
    master: ["Gibt es Konten ohne Personalakte?", "Gibt es Dubletten?", "Hat jeder Schalter eine Fiche?"],
    einsatzleiter: ["Welche Schichten sind unbesetzt?", "Ist der Plan bestätigt?", "Welche Abwesenheiten sind offen?", "Wie steht mein Regelkreis?", "Warum ist Bestätigt rot?"],
    lohn: ["Welche Ist-Zeiten warten auf Freigabe?", "Welche Vorschüsse sind offen?", "Wie steht mein Regelkreis?"],
    verwaltung: ["Welche Nachweise laufen vor einer Schicht ab?", "Wer ist nicht planbar?", "Sind die Stammdaten vollständig?", "Wie steht mein Regelkreis?"],
    lnb: ["Welche LN der Woche sind nicht versendet?", "Welche Rückläufe sind zu prüfen?", "Wie steht mein Regelkreis?"],
    projektmanager: ["Wie ist der Verbrauch der LV-Hüllen?", "Welche Nachträge sind offen?", "Gibt es Stunden außerhalb des LV?", "Wie steht mein Regelkreis?"],
    kraftstoff: ["Welche Tankbelege sind ungeprüft?", "Welche Belege sind nicht an Lexoffice gesendet?", "Welche Anfragen sind blockiert?", "Wie steht mein Regelkreis?"],
    fuhrpark: ["Welche Fahrzeuge haben TÜV abgelaufen?", "Welche Fahrer haben keinen gültigen Führerschein?", "Welche Schäden sind offen?", "Wie steht mein Regelkreis?"],
    material: ["Ist das Material bereit?", "Welche Rückgaben sind überfällig?", "Welches Mietmaterial ist verspätet?", "Wie steht mein Regelkreis?"],
    unterkunft: ["Welche Schichten haben keine Unterkunft?", "Sind die Buchungen angepasst?", "Welche Unterkünfte sind leer?", "Wie steht mein Regelkreis?"],
    fahrgemeinschaft: ["Hat jeder eine Fahrt?", "Welche Gruppe hat keinen Fahrer?", "Wie steht mein Regelkreis?"],
    qm: ["Welche Wirksamkeit ist zu prüfen?", "Wie steht mein Regelkreis?"],
    statistiker: ["Wie ist die Wirtschaftlichkeit der Baustellen?", "Welche Befunde sind offen?", "Wie steht mein Regelkreis?"],
  };
  it("couvre les 15 profils", () => { expect(Object.keys(FRAGEN).sort()).toEqual(Object.keys(DISPO_ALLOW).sort()); });
  for (const [drole, fragen] of Object.entries(FRAGEN)) {
    it(drole, () => {
      const faux = fragen.filter((q) => { const e = frageStellen(q, { drole, person: { name: "Muster" } }, zwillingWelt()); return e.refus && e.refus.code === "nicht_erkannt"; });
      expect(faux).toEqual([]);
    });
  }
  it("les mots d'un maillon (six langues) et « LN » seul", () => {
    expect(gliedErkennen("Wie steht die Preuve? maillon prouvée").nr).toBe(5);
    expect(gliedErkennen("LN").nr).toBe(5);
    expect(gliedErkennen("planned hours").nr).toBe(2);
    expect(domainErkennen("Engpass")).toBe(KETTE_DOMAENEN[0]);
  });
});
