// ============================================================
//  V10 · LA SEQUENCE FINALE DU BLOC BE : LE PLAN ET SON CONDUCTEUR.
//
//  CE QUI SE JOUE. Wilfrid a leve le 23.09 l ordre du 13.09 (« ne pas
//  effacer les donnees de test ») pour UNE sequence, sur le staging
//  seulement : photo A, gestes irreversibles ou destructeurs, restauration
//  de A. Le plan vit dans docs/AUTOPILOT/VT2609/BE-SCHLUSS.json (le
//  squelette) et dans les fragments BE-SCHLUSS.d/*.json que d autres agents
//  deposent ; scripts/v10/kampagne/be-schluss.mjs le fusionne, le valide et
//  le joue, une ancre par be-lauf.
//
//  CE QUE CE BANC TIENT.
//   ① le plan (squelette et fragments) se lit, et chaque ancre existe dans
//     BE-PLAN.json sous SON profil ;
//   ② le squelette est deja dans l ordre de jeu (la fusion ne le deplace pas) ;
//   ③ les etapes du master viennent dans l ordre impose : photo A, puis les
//     destructeurs dans leur ordre, puis restaurer, restaurer, rueckgaengig,
//     puis le controle final ;
//   ④ tout ce qui arme ou detruit est ENTRE la photo et la restauration, et
//     les relectures apres elle ;
//   ⑤ rien ne cite la production : aucune adresse hors du staging, aucune
//     variable d hote, et le conducteur, be-treiben et _master-gemeinsam
//     nomment le meme staging ;
//   ⑥ jamais la sortie d usine ni le backfill, jamais une variable qui
//     relache une garde ;
//   ⑦ chaque variable qu une etape pose est LUE par le lot qui porte son
//     ancre (une faute de frappe laisserait le geste desarme) ;
//   ⑧ la fusion range un fragment au bon endroit, et refuse ce qui sortirait
//     de la regle ;
//   ⑨ les pieces du conducteur : jugement d une ligne, photo A, filet,
//     sequence restee ouverte, environnement d une etape, commande ;
//   ⑩ LE DEROULE, effets simules : pas de photo A, pas de sequence ; un FAIL
//     arrete la fenetre MAIS la restauration se joue ; les trois issues de
//     la restauration ; l alarme ; un autre jeu d ecran.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  schlussLesen, zusammenfuehren, ordnen, planPruefen, planKontext, klasse, rolleVon, fingerabdruck,
  umgebungFuer, befehlFuer, befehlText, fehlendePupitre, urteil, photoUrteil, filetUrteil, offeneSequenz, carnetPfad,
  fremdeSpiele, sequenzSpielen, bilanCode, nenntProduktion, fremdeHosts,
  PHOTO, ZERSTOERER, RESTAURATION, RESTAURER, RUECKGAENGIG, KONTROLLE, NIE_ANKER, NIE_ENV, PFLICHT_ENV,
  STAGING_URL, STAGING_HOST, SCHLUSS_DATEI, FRAGMENT_ORDNER,
} from "../../scripts/v10/kampagne/be-schluss.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const lies = (...teile) => readFileSync(join(RACINE, ...teile), "utf8");
const KTX = planKontext();
const PLAN = JSON.parse(lies("docs", "AUTOPILOT", "VT2609", "BE-PLAN.json"));
const GELESEN = schlussLesen();
const BASIS = zusammenfuehren(GELESEN.basis, []);
const ALLE = ordnen(zusammenfuehren(GELESEN.basis, GELESEN.fragmente), KTX);
const kurz = (liste) => liste.map((s) => `${s.profil}:${s.anker}:${rolleVon(s)}:${(s.env || {}).JOSAN_V10_SCHLUSSSEQUENZ || ""}`);
const FIX = [PHOTO, ...ZERSTOERER, RESTAURER, RUECKGAENGIG, ...KONTROLLE];
const texteDesPlans = () => [
  { wo: "BE-SCHLUSS.json", text: readFileSync(SCHLUSS_DATEI, "utf8") },
  ...(existsSync(FRAGMENT_ORDNER) ? readdirSync(FRAGMENT_ORDNER).filter((n) => n.endsWith(".json"))
    .map((n) => ({ wo: `BE-SCHLUSS.d/${n}`, text: readFileSync(join(FRAGMENT_ORDNER, n), "utf8") })) : []),
];
/** Une ancre du plan pour un profil donne, qui n est pas une etape fixe. */
const ankerVon = (profil, n = 0) => PLAN.zeilen.filter((z) => z.profil === profil && !FIX.includes(z.anker) && !NIE_ANKER.includes(z.anker))[n].anker;

describe("① le plan se lit, et chaque ancre existe dans BE-PLAN.json sous son profil", () => {
  it("squelette et fragments se lisent sans faute, et le conducteur les jouerait", () => {
    expect(GELESEN.fehler).toEqual([]);
    expect(GELESEN.basis.length).toBeGreaterThan(10);
    expect(planPruefen(ALLE, KTX)).toEqual([]);
  });

  it("chaque ancre existe dans BE-PLAN.json, sous SON profil", () => {
    const fautes = [];
    for (const s of ALLE) {
      if (!KTX.profilVon.has(s.anker)) fautes.push(`${s.profil}:${s.anker} (${s.quelle}) : ancre inconnue`);
      else if (KTX.profilVon.get(s.anker) !== s.profil) fautes.push(`${s.profil}:${s.anker} : appartient a ${KTX.profilVon.get(s.anker)}`);
    }
    expect(fautes).toEqual([]);
  });

  it("chaque etape dit pourquoi, ce qu elle ecrit, et de quel cote de la restauration elle se joue", () => {
    for (const s of ALLE) {
      expect(String(s.warum || "").length, `${s.anker} : warum`).toBeGreaterThan(40);
      expect(["magasin", "hors", "rien"], `${s.anker} : schreibt`).toContain(klasse(s.schreibt));
      expect(["restauration", "nachlesen"], `${s.anker} : vor`).toContain(s.vor);
    }
  });
});

describe("② le squelette est deja dans l ordre de jeu", () => {
  it("la fusion ne deplace aucune etape de BE-SCHLUSS.json", () => {
    expect(kurz(ordnen(BASIS, KTX))).toEqual(kurz(BASIS));
  });
});

/** Les deux ordres : celui que le conducteur JOUE (fusion comprise), et
 *  celui qui est ECRIT dans BE-SCHLUSS.json. Les deux doivent tenir. */
const ORDRES = [["ordre joue", ALLE], ["ordre ecrit dans BE-SCHLUSS.json", BASIS]];

describe("③ les etapes du master viennent dans l ordre impose", () => {
  for (const [wie, liste] of ORDRES) {
    it(`${wie} : photo A, destructeurs, restaurer, restaurer, rueckgaengig, controle`, () => {
      const fixe = liste.filter((s) => FIX.includes(s.anker)).map((s) => s.anker);
      expect(fixe).toEqual([PHOTO, ...ZERSTOERER, ...RESTAURATION, ...KONTROLLE]);
    });
    it(`${wie} : la photo est la premiere etape et le controle la derniere`, () => {
      expect(liste[0].anker).toBe(PHOTO);
      expect(liste[liste.length - 1].anker).toBe(KONTROLLE[KONTROLLE.length - 1]);
    });
  }
  it("les destructeurs sont ceux que le plan de fin de campagne nomme, rouvrir septembre avant son retour, le Verlauf en dernier", () => {
    expect(ZERSTOERER.indexOf("master-mois-reouvrir")).toBeLessThan(ZERSTOERER.indexOf("master-backup-mois-reouvert"));
    expect(ZERSTOERER[ZERSTOERER.length - 1]).toBe("master-protokolle-leeren");
    for (const a of ["master-speicher-freigeben", "master-dashboards-zuruecksetzen", "master-protokolle-leeren"]) expect(ZERSTOERER).toContain(a);
    expect(RESTAURATION).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
  });
  it("chaque etape fixe porte exactement son armement", () => {
    for (const s of ALLE.filter((x) => FIX.includes(x.anker))) expect(s.env || {}, s.anker).toEqual(PFLICHT_ENV[s.anker]);
  });
});

describe("④ ce qui arme ou detruit est entre la photo et la restauration", () => {
  for (const [wie, liste] of ORDRES) {
    const photo = liste.findIndex((s) => s.anker === PHOTO);
    const ersteRest = liste.findIndex((s) => s.anker === RESTAURER);
    const letzteRest = liste.map((s) => s.anker).lastIndexOf(RUECKGAENGIG);
    it(`${wie} : chaque geste et chaque destructeur`, () => {
      liste.forEach((s, i) => {
        if (!["geste", "zerstoerer"].includes(rolleVon(s))) return;
        expect(i > photo && i < ersteRest, `${i + 1}. ${s.anker}`).toBe(true);
      });
    });
    it(`${wie} : chaque variable qui arme (JOSAN_BE_*=1 hors restauration, ou SCHLUSSSEQUENZ=spielen)`, () => {
      liste.forEach((s, i) => {
        const env = s.env || {};
        const arme = env.JOSAN_V10_SCHLUSSSEQUENZ === "spielen"
          || Object.entries(env).some(([k, v]) => /^JOSAN_BE_/.test(k) && v === "1" && rolleVon(s) !== "restauration");
        if (arme) expect(i > photo && i < ersteRest, `${i + 1}. ${s.anker} ${JSON.stringify(env)}`).toBe(true);
      });
    });
    it(`${wie} : chaque relecture vient apres le retour, et relit un premier temps joue plus haut`, () => {
      liste.forEach((s, i) => {
        if (rolleVon(s) !== "nachlesen") return;
        expect(i, s.anker).toBeGreaterThan(letzteRest);
        const partner = liste.findIndex((t) => rolleVon(t) === "geste" && t.anker === s.anker && t.profil === s.profil
          && (t.env || {}).JOSAN_V10_SCHLUSSSEQUENZ === "spielen");
        expect(partner, s.anker).toBeGreaterThan(photo);
        expect(partner, s.anker).toBeLessThan(ersteRest);
      });
    });
    it(`${wie} : les gestes qui n ecrivent que dans le magasin passent avant ceux qui ecrivent au dehors`, () => {
      const k = liste.filter((s) => rolleVon(s) === "geste").map((s) => klasse(s.schreibt));
      const ersterHors = k.indexOf("hors");
      if (ersterHors >= 0) expect(k.slice(ersterHors).every((x) => x === "hors")).toBe(true);
    });
  }
});

describe("⑤ rien ne cite la production", () => {
  it("ni le squelette ni un fragment ne nomme un hote autre que le staging", () => {
    for (const { wo, text } of texteDesPlans()) {
      expect(nenntProduktion(text), `${wo} : ${fremdeHosts(text).join(", ")}`).toBe(false);
      expect(/josan-cockpit\.de(?![a-z0-9-])/i.test(text), wo).toBe(false);
    }
  });
  it("aucune etape ne pose l hote, et le conducteur le force au staging", () => {
    for (const s of ALLE) expect(Object.keys(s.env || {}), s.anker).not.toContain("JOSAN_V10_URL");
    const env = umgebungFuer(ALLE[0], { JOSAN_V10_URL: "https://ailleurs.example" });
    expect(env.JOSAN_V10_URL).toBe(STAGING_URL);
  });
  it("le conducteur, be-treiben et _master-gemeinsam nomment le MEME staging, et le conducteur aucune autre adresse", () => {
    const quelle = lies("scripts", "v10", "kampagne", "be-schluss.mjs");
    expect(fremdeHosts(quelle)).toEqual([]);
    const treiben = /const URL = "([^"]+)"/.exec(lies("scripts", "v10", "kampagne", "be-treiben.mjs"));
    expect(treiben && treiben[1]).toBe(STAGING_URL);
    const gemeinsam = /export const STAGING_HOST = "([^"]+)"/.exec(lies("scripts", "v10", "schirm", "proben", "be", "_master-gemeinsam.mjs"));
    expect(gemeinsam && gemeinsam[1]).toBe(STAGING_HOST);
  });
});

describe("⑥ jamais la sortie d usine ni le backfill, jamais une garde relachee", () => {
  it("master-werksreset et master-backfill-tables ne sont nulle part", () => {
    for (const s of ALLE) expect(NIE_ANKER, s.anker).not.toContain(s.anker);
  });
  it("aucune variable interdite, aucune adresse dans le depot", () => {
    for (const s of ALLE) {
      for (const k of Object.keys(s.env || {})) {
        expect(NIE_ENV, `${s.anker} : ${k}`).not.toContain(k);
        expect(/_EMAIL$/.test(k), `${s.anker} : ${k}`).toBe(false);
      }
    }
  });
});

describe("⑦ chaque variable posee est lue par le lot qui porte l ancre", () => {
  const lotText = (datei) => {
    const haupt = readFileSync(join(RACINE, datei), "utf8");
    const dazu = [...haupt.matchAll(/from\s+"(\.\.?\/[^"]+\.mjs)"/g)].map((m) => {
      const p = join(RACINE, dirname(datei), m[1]);
      return existsSync(p) ? readFileSync(p, "utf8") : "";
    });
    return [haupt, ...dazu].join("\n");
  };
  it("les variables de l etape et celles du pupitre", () => {
    const fautes = [];
    for (const s of ALLE) {
      const datei = KTX.lotDatei.get(s.anker);
      if (!datei) { fautes.push(`${s.anker} : aucun lot dans BE-LOSE.json`); continue; }
      const text = lotText(datei);
      for (const k of [...Object.keys(s.env || {}), ...(s.pupitre || []), ...(s.pupitre_optional || [])]) {
        if (!text.includes(k)) fautes.push(`${s.anker} (${datei}) ne lit pas ${k}`);
      }
    }
    expect(fautes).toEqual([]);
  });
});

describe("⑧ la fusion range un fragment, et refuse ce qui sort de la regle", () => {
  const lohnA = ankerVon("lohn", 0), lohnB = ankerVon("lohn", 1), gfA = ankerVon("gf", 0);
  const frag = (schritte) => ordnen(zusammenfuehren(GELESEN.basis, [{ name: "zz-essai.json", schritte }]), KTX);
  const geste = (profil, anker, extra = {}) => ({ profil, anker, env: { JOSAN_V10_SCHLUSSSEQUENZ: "spielen" }, vor: "restauration",
    warum: "geste d essai du banc, arme par la phase spielen de la sequence finale", schreibt: ["magasin: state:essai"], ...extra });
  const relecture = (profil, anker) => ({ profil, anker, env: { JOSAN_V10_SCHLUSSSEQUENZ: "nachlesen" }, vor: "nachlesen",
    warum: "relecture d essai du banc, apres la restauration de la photo A", schreibt: ["rien"] });

  it("un fragment valide : gestes dans la fenetre, magasin avant dehors, relecture apres le retour", () => {
    const plan = frag([
      geste("lohn", lohnB, { schreibt: ["hors-magasin: un e-mail d essai"] }),
      geste("lohn", lohnA),
      relecture("lohn", lohnA),
      geste("gf", gfA),
    ]);
    expect(planPruefen(plan, KTX)).toEqual([]);
    const pos = (a, r = "geste") => plan.findIndex((s) => s.anker === a && rolleVon(s) === r);
    const reouvrir = pos("master-mois-reouvrir", "zerstoerer");
    expect(pos(lohnA)).toBeGreaterThan(0);
    expect(pos(lohnA)).toBeLessThan(pos(lohnB));
    expect(pos(gfA)).toBeLessThan(pos(lohnB));
    expect(pos(lohnB)).toBeLessThan(reouvrir);
    expect(pos("master-einladen")).toBeLessThan(reouvrir);
    expect(pos(lohnA, "nachlesen")).toBeGreaterThan(plan.map((s) => s.anker).lastIndexOf(RUECKGAENGIG));
    expect(plan[plan.length - 1].anker).toBe(KONTROLLE[0]);
    expect(fingerabdruck(plan)).not.toBe(fingerabdruck(ALLE));
  });

  const refus = [
    ["la sortie d usine", { ...geste("master", "master-werksreset"), env: { JOSAN_BE_WERKSRESET: "1" } }, /JAMAIS|interdite/],
    ["un destructeur apporte par un fragment", { ...geste("lohn", lohnA), rolle: "zerstoerer" }, /reserve aux etapes fixes/],
    ["une troisieme restauration", { ...geste("master", RESTAURER), env: { JOSAN_BE_BACKUP_WIEDERHERSTELLEN: "1" } }, /etape fixe|restauration est exactement/],
    ["une seconde photo", { ...geste("master", PHOTO), env: {} }, /PREMIERE etape|etape fixe/],
    ["l hote", { ...geste("lohn", lohnA), env: { JOSAN_V10_SCHLUSSSEQUENZ: "spielen", JOSAN_V10_URL: STAGING_URL } }, /interdite/],
    ["une garde relachee", { ...geste("lohn", lohnA), env: { JOSAN_V10_SCHLUSSSEQUENZ: "spielen", JOSAN_BE_SICHERUNG_MAX_STUNDEN: "99" } }, /interdite/],
    ["une adresse dans le depot", { ...geste("lohn", lohnA), env: { JOSAN_V10_SCHLUSSSEQUENZ: "spielen", JOSAN_BE_X_EMAIL: "a@b.c" } }, /adresse/],
    ["la production dans un motif", { ...geste("lohn", lohnA), warum: "voir https://josan-cockpit.de/ pour le geste d essai du banc" }, /pas le staging/],
    ["une ancre inconnue", geste("lohn", "lohn-ancre-qui-n-existe-pas"), /inconnue/],
    ["le mauvais profil", geste("gf", lohnA), /appartient au profil/],
    ["un « schreibt » non classe", { ...geste("lohn", lohnA), schreibt: ["des choses"] }, /schreibt/],
    ["un geste qui n arme rien", { ...geste("lohn", lohnA), env: {} }, /n arme rien/],
    ["une relecture sans premier temps", relecture("lohn", lohnB), /premier temps/],
    ["une phase inconnue", { ...geste("lohn", lohnA), env: { JOSAN_V10_SCHLUSSSEQUENZ: "vielleicht" } }, /spielen/],
  ];
  for (const [was, schritt, motif] of refus) {
    it(`refuse ${was}`, () => {
      const fautes = planPruefen(frag([schritt]), KTX);
      expect(fautes.length, was).toBeGreaterThan(0);
      expect(fautes.join(" | ")).toMatch(motif);
    });
  }
});

describe("⑨ les pieces du conducteur", () => {
  it("klasse : magasin, dehors, rien, et le reste est inconnu", () => {
    expect(klasse(["magasin: x", "state:y"])).toBe("magasin");
    expect(klasse(["magasin: x", "hors-magasin: y"])).toBe("hors");
    expect(klasse("rien")).toBe("rien");
    expect(klasse(["un peu de tout"])).toBe("inconnu");
    expect(klasse([])).toBe("inconnu");
  });

  it("urteil : FAIL, OHNE et l absence de ligne arretent ; PASS et BLOCKED non", () => {
    expect(urteil({ statut: "PASS" }).halt).toBe(false);
    expect(urteil({ statut: "BLOCKED", grund: "x" }).halt).toBe(false);
    expect(urteil({ statut: "FAIL", grund: "x" }).halt).toBe(true);
    expect(urteil({ statut: "OHNE" }).halt).toBe(true);
    expect(urteil(null)).toMatchObject({ statut: "AUCUNE LIGNE", halt: true });
  });

  const photoZeile = (p = {}) => ({ statut: "PASS", ref: { anker: PHOTO },
    lu: { photo_a: { datei: "C:/t/josan-backup_a.json", sha256: "a".repeat(64), sequenz_bereit: true, stand_geschrieben: true, ...p } } });
  const stand = (s = {}) => ({ datei: "C:/t/josan-backup_a.json", sha256: "a".repeat(64), bereit: true, host: STAGING_HOST, ...s });
  it("photoUrteil : les trois temoins doivent dire oui", () => {
    expect(photoUrteil(photoZeile(), stand(), { ok: true }).ok).toBe(true);
    expect(photoUrteil(photoZeile({ sequenz_bereit: false, sequenz_bereit_grund: "2026-09 n est pas clos" }), stand(), { ok: true }))
      .toMatchObject({ ok: false, grund: expect.stringMatching(/sequenz_bereit/) });
    expect(photoUrteil(photoZeile(), stand({ sha256: "b".repeat(64) }), { ok: true }).ok).toBe(false);
    expect(photoUrteil(photoZeile(), stand({ host: "ailleurs" }), { ok: true }).ok).toBe(false);
    expect(photoUrteil(photoZeile(), stand(), { ok: false, grund: "trop vieille" }).ok).toBe(false);
    expect(photoUrteil({ statut: "BLOCKED", grund: "session absente" }, stand(), { ok: true }).ok).toBe(false);
  });

  it("filetUrteil : on ne restaure que LA photo A de la sequence", () => {
    const st = stand({ schluss: { photo_sha: "a".repeat(64) } });
    expect(filetUrteil(st, { ok: true }).ok).toBe(true);
    expect(filetUrteil({ ...st, sha256: "c".repeat(64) }, { ok: true }).ok).toBe(false);
    expect(filetUrteil(stand(), { ok: true }).ok).toBe(false);
  });

  it("offeneSequenz : une fenetre qui a ecrit sans etre rendue bloque la sequence complete", () => {
    expect(offeneSequenz(null)).toBeNull();
    expect(offeneSequenz({ schluss: { beruehrt: false } })).toBeNull();
    expect(offeneSequenz({ schluss: { beruehrt: true, restauriert: true } })).toBeNull();
    expect(offeneSequenz({ schluss: { beruehrt: true, restauriert: false, lauf: "L1" } })).toMatch(/--nur-restauration/);
  });

  it("umgebungFuer : un armement du shell n atteint pas l etape d a cote, l hote est force", () => {
    const shell = { PATH: "/bin", JOSAN_BE_SPERRREGEL: "1", JOSAN_BE_SICHERUNG_MAX_STUNDEN: "999", JOSAN_BE_BACKUP_ORDNER: "D:/ab",
      JOSAN_V10_SCHLUSSSEQUENZ: "spielen", JOSAN_V10_URL: "https://ailleurs.example", JOSAN_BE_EINLADEN_EMAIL: "x@y.z" };
    const photo = umgebungFuer(ALLE[0], shell);
    expect(photo.JOSAN_BE_SPERRREGEL).toBeUndefined();
    expect(photo.JOSAN_BE_SICHERUNG_MAX_STUNDEN).toBeUndefined();
    expect(photo.JOSAN_V10_SCHLUSSSEQUENZ).toBeUndefined();
    expect(photo.JOSAN_BE_EINLADEN_EMAIL).toBeUndefined();
    expect(photo.JOSAN_BE_BACKUP_ORDNER).toBe("D:/ab");
    expect(photo.JOSAN_V10_URL).toBe(STAGING_URL);
    expect(photo.PATH).toBe("/bin");
    const einladen = ALLE.find((s) => (s.pupitre || []).includes("JOSAN_BE_EINLADEN_EMAIL"));
    if (einladen) {
      expect(umgebungFuer(einladen, shell).JOSAN_BE_EINLADEN_EMAIL).toBe("x@y.z");
      expect(fehlendePupitre(einladen, {})).toEqual(["JOSAN_BE_EINLADEN_EMAIL"]);
      expect(befehlText(einladen, befehlFuer(einladen, "o.json"))).not.toContain("x@y.z");
    }
  });

  it("befehlFuer : une ancre, --register-nur PASS,FAIL, --ausgabe, et seulement des drapeaux de be-lauf", () => {
    const beLauf = lies("scripts", "v10", "kampagne", "be-lauf.mjs");
    for (const s of ALLE) {
      const a = befehlFuer({ ...s, spieler: "m02", uhr: "2026-10-08T10:00:00+02:00", tag: "2026-10-08" }, "out.json");
      expect(a.slice(1, 9)).toEqual(["--profil", s.profil, "--anker", s.anker, "--register-nur", "PASS,FAIL", "--ausgabe", "out.json"]);
      expect(a).not.toContain("--ohne-vorspiel");
      expect(a).not.toContain("--nur-offen");
      for (const d of a.filter((x) => String(x).startsWith("--"))) expect(beLauf, d).toMatch(new RegExp(`(arg|drapeau)\\("${d.slice(2)}"`));
    }
  });

  it("fremdeSpiele : be-treiben, be-lauf, schirm, spielen, un autre be-schluss ; jamais soi-meme", () => {
    const p = [
      { pid: 1, cmd: "node C:/r/scripts/v10/kampagne/be-lauf.mjs --profil master" },
      { pid: 2, cmd: "\"C:\\node.exe\" C:\\r\\scripts\\v10\\schirm\\schirm.mjs --url x" },
      { pid: 3, cmd: "node scripts/v10/kampagne/be-treiben.mjs" },
      { pid: 4, cmd: "node C:/r/scripts/v10/kampagne/be-schluss.mjs --ja-ich-will x" },
      { pid: 5, cmd: "node C:/r/node_modules/vitest/vitest.mjs run" },
      { pid: 6, cmd: "node C:/r/scripts/v10/kampagne/tag.mjs --tag 2026-10-01" },
      { pid: 7, cmd: "node C:/r/scripts/v10/kampagne/be-lauf-alt.mjs" },
    ];
    expect(fremdeSpiele(p, [4]).map((x) => x.pid)).toEqual([1, 2, 3, 6]);
  });

  it("carnetPfad : la regle de nom de _verwaltung-gemeinsam", () => {
    expect(carnetPfad("verwaltung-urlaub-vorlage", "R")).toMatch(/scripts[\\/]v10[\\/]tmp[\\/]schluss-verwaltung-urlaub-vorlage\.json$/);
    expect(lies("scripts", "v10", "schirm", "proben", "be", "_verwaltung-gemeinsam.mjs")).toContain("`schluss-${String(anker).replace(/[^a-z0-9-]/gi, \"_\")}.json`");
  });
});

// ------------------------------------------------------------
//  ⑩ LE DEROULE, EFFETS SIMULES
// ------------------------------------------------------------
/** Joue le plan ALLE (ou un autre) contre des effets simules. `verdikt(s,
 *  n)` rend le statut de la n-ieme fois que l ancre est jouee (defaut PASS).
 *  Rend { aus, gespielt, logs, stand }. */
function simuliere({ plan = ALLE, verdikt = () => "PASS", fremde = () => [], ruhe = () => [], build = () => true,
  photo = {}, filet = () => ({ ok: true }), pupitre = true, schonPass = () => false, weiter = false, modus = "voll", stand0 = null } = {}) {
  const gespielt = [], logs = [], zaehler = new Map();
  const stand = stand0 || { datei: "C:/t/a.json", sha256: "a".repeat(64), bereit: true, host: STAGING_HOST, schluss: {} };
  const io = {
    spiele: (s, { zusatz }) => {
      const n = (zaehler.get(s.anker) || 0) + 1;
      zaehler.set(s.anker, n);
      gespielt.push(`${s.anker}${zusatz ? ` (${zusatz})` : ""}${(s.env || {}).JOSAN_V10_SCHLUSSSEQUENZ ? ` [${s.env.JOSAN_V10_SCHLUSSSEQUENZ}]` : ""}`);
      const statut = verdikt(s, n);
      if (statut === null) return { zeile: null, befehl: "x" };
      const lu = s.anker === PHOTO ? { photo_a: { datei: "C:/t/a.json", sha256: "a".repeat(64), sequenz_bereit: true, stand_geschrieben: true, ...photo } } : {};
      return { zeile: { statut, grund: statut === "PASS" ? "" : `motif ${statut}`, ref: { anker: s.anker }, lu }, befehl: "x", exit: statut === "PASS" ? 0 : 1 };
    },
    fremde, warteAufRuhe: ruhe, buildGleich: build,
    standLesen: () => stand,
    photoFilet: filet,
    standSchluss: (patch, { neu = false } = {}) => { stand.schluss = { ...(neu ? {} : stand.schluss), ...patch }; },
    schonPass,
    pupitreFehlt: (s) => (pupitre ? [] : (s.pupitre || [])),
    log: (e) => logs.push(e),
  };
  const aus = sequenzSpielen(plan, io, { weiter, modus, lauf: "banc" });
  return { aus, gespielt, logs, stand };
}
const anker = (liste) => liste.map((x) => x.replace(/ \(.*\)$/, "").replace(/ \[.*\]$/, ""));
const zweizeitig = new Set(ALLE.filter((s) => rolleVon(s) === "nachlesen").map((s) => s.anker));

describe("⑩ le deroule", () => {
  it("tout PASS : chaque etape jouee une fois, dans l ordre du plan, code 0", () => {
    const { aus, gespielt, stand } = simuliere({ verdikt: (s) => (rolleVon(s) === "geste" && zweizeitig.has(s.anker) ? "BLOCKED" : "PASS") });
    expect(anker(gespielt)).toEqual(ALLE.map((s) => s.anker));
    expect(aus.code).toBe(0);
    expect(aus.restauriert).toBe(true);
    expect(stand.schluss).toMatchObject({ beruehrt: true, restauriert: true, photo_sha: "a".repeat(64) });
  });

  it("PAS DE PHOTO A, PAS DE SEQUENCE : sequenz_bereit faux arrete tout, rien d autre n est joue, code 4", () => {
    const { aus, gespielt } = simuliere({ photo: { sequenz_bereit: false, sequenz_bereit_grund: "2026-09 ouvert" } });
    expect(gespielt).toEqual([PHOTO]);
    expect(aus.code).toBe(4);
    expect(aus.beruehrt).toBe(false);
  });

  it("une photo BLOCKED (session absente) n ouvre pas la fenetre non plus", () => {
    const { aus, gespielt } = simuliere({ verdikt: (s) => (s.anker === PHOTO ? "BLOCKED" : "PASS") });
    expect(gespielt).toEqual([PHOTO]);
    expect(aus.code).toBe(4);
  });

  it("un FAIL dans la fenetre arrete la fenetre, MAIS la restauration se joue, et le journal le dit ; code 4", () => {
    const fautif = "master-speicher-freigeben";
    const { aus, gespielt, logs } = simuliere({ verdikt: (s) => (s.anker === fautif ? "FAIL" : "PASS") });
    const a = anker(gespielt);
    expect(a).toContain(fautif);
    expect(a).not.toContain("master-dashboards-zuruecksetzen");
    expect(a).not.toContain("master-protokolle-leeren");
    expect(a.slice(a.indexOf(fautif) + 1)).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
    expect(aus.code).toBe(4);
    expect(aus.restauriert).toBe(true);
    expect(logs.some((l) => l.art === "restauration" && /MALGRE/.test(l.grund))).toBe(true);
    expect(a).not.toContain(KONTROLLE[0]);
  });

  it("une coupure (aucune ligne) apres un geste qui ecrit se traite comme un FAIL : restauration", () => {
    const erster = ALLE.find((s) => rolleVon(s) === "geste").anker;
    const { aus, gespielt } = simuliere({ verdikt: (s) => (s.anker === erster ? null : "PASS") });
    expect(anker(gespielt).slice(-3)).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
    expect(aus.code).toBe(4);
  });

  it("--weiter : un FAIL ne coupe pas la fenetre ; la sequence finit, code 1", () => {
    const fautif = "master-dashboards-zuruecksetzen";
    const { aus, gespielt } = simuliere({ weiter: true, verdikt: (s) => (s.anker === fautif ? "FAIL" : (rolleVon(s) === "geste" && zweizeitig.has(s.anker) ? "BLOCKED" : "PASS")) });
    expect(anker(gespielt)).toEqual(ALLE.map((s) => s.anker));
    expect(aus.code).toBe(1);
  });

  it("premier passage rate, second PASS : la maison est rendue, le retour N EST PAS joue", () => {
    const { aus, gespielt } = simuliere({ verdikt: (s, n) => (s.anker === RESTAURER && n === 1 ? "FAIL" : "PASS") });
    const a = anker(gespielt);
    expect(a.filter((x) => x === RESTAURER).length).toBe(2);
    expect(a).not.toContain(RUECKGAENGIG);
    expect(aus.restauriert).toBe(true);
    expect(aus.code).toBe(1);
    expect(aus.bilan.find((e) => e.schritt === `master:${RUECKGAENGIG}`).statut).toBe("SAUTE");
  });

  it("le retour rate : une restauration de A de plus repare avant toute relecture", () => {
    const { aus, gespielt } = simuliere({ verdikt: (s) => (s.anker === RUECKGAENGIG ? "FAIL" : "PASS") });
    const a = anker(gespielt);
    const i = a.indexOf(RUECKGAENGIG);
    expect(a[i + 1]).toBe(RESTAURER);
    expect(gespielt[i + 1]).toMatch(/reparation/);
    expect(aus.restauriert).toBe(true);
    expect(aus.code).toBe(1);
  });

  it("aucune restauration ne rend PASS : ALARME, code 5, aucune relecture", () => {
    const { aus, gespielt } = simuliere({ verdikt: (s) => (s.anker === RESTAURER ? "FAIL" : "PASS") });
    expect(anker(gespielt).filter((x) => x === RESTAURER).length).toBe(3);
    expect(aus.code).toBe(5);
    expect(aus.restauriert).toBe(false);
    expect(anker(gespielt)).not.toContain(KONTROLLE[0]);
  });

  it("la photo du fichier d etat n est plus A : ALARME sans cliquer une restauration", () => {
    const { aus, gespielt } = simuliere({ filet: (o) => (o && o.fuerZerstoerung ? { ok: true } : { ok: false, grund: "empreinte changee" }) });
    expect(anker(gespielt)).not.toContain(RESTAURER);
    expect(aus.code).toBe(5);
  });

  it("un autre jeu d ecran AVANT la photo : refus, rien n est joue, code 3", () => {
    const { aus, gespielt } = simuliere({ fremde: () => [{ pid: 9, was: "be-lauf.mjs" }] });
    expect(gespielt).toEqual([]);
    expect(aus.code).toBe(3);
  });

  it("on ne sait pas lire les processus : refus, code 3", () => {
    const { aus, gespielt } = simuliere({ fremde: () => null });
    expect(gespielt).toEqual([]);
    expect(aus.code).toBe(3);
  });

  it("un autre jeu d ecran APRES un geste qui ecrit : on attend, puis on arrete la fenetre et on RESTAURE quand meme", () => {
    let n = 0;
    const { aus, gespielt, logs } = simuliere({ fremde: () => (++n > 3 ? [{ pid: 9, was: "schirm.mjs" }] : []), ruhe: () => [{ pid: 9, was: "schirm.mjs" }] });
    expect(anker(gespielt).slice(-3)).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
    expect(logs.some((l) => l.art === "warnung")).toBe(true);
    expect(aus.code).toBe(4);
  });

  it("le build change avant le premier geste qui ecrit : refus, code 3, rien de detruit", () => {
    const { aus, gespielt } = simuliere({ build: () => false });
    expect(gespielt).toEqual([PHOTO]);
    expect(aus.code).toBe(3);
    expect(aus.beruehrt).toBe(false);
  });

  it("variable du pupitre absente : l etape est sautee et le dit, jamais jouee ; code 1", () => {
    const { aus, gespielt } = simuliere({ pupitre: false, verdikt: (s) => (rolleVon(s) === "geste" && zweizeitig.has(s.anker) ? "BLOCKED" : "PASS") });
    for (const s of ALLE.filter((x) => (x.pupitre || []).length)) {
      expect(anker(gespielt), s.anker).not.toContain(s.anker);
      expect(aus.bilan.find((e) => e.schritt === `${s.profil}:${s.anker}`).statut).toBe("SAUTE");
    }
    expect(aus.code).toBe(ALLE.some((x) => (x.pupitre || []).length) ? 1 : 0);
  });

  it("une relecture dont le premier temps n a pas ete joue dans ce lauf est sautee", () => {
    const zwei = ALLE.find((s) => rolleVon(s) === "nachlesen");
    if (!zwei) return;
    // Le premier temps est saute (variable du pupitre absente) : le second ne doit pas relire un carnet d avant.
    const plan = ALLE.map((s) => (s.anker === zwei.anker && rolleVon(s) === "geste" ? { ...s, pupitre: ["JOSAN_BE_ESSAI"] } : s));
    const { gespielt, aus } = simuliere({ plan, pupitre: false });
    expect(gespielt.filter((x) => x.startsWith(zwei.anker)).length).toBe(0);
    const zeilen = aus.bilan.filter((e) => e.schritt === `${zwei.profil}:${zwei.anker}`);
    expect(zeilen.length).toBe(2);
    expect(zeilen.every((e) => e.statut === "SAUTE")).toBe(true);
  });

  it("--nur-restauration : rien d autre que la restauration ; --nur-nachlesen : rien d autre que les relectures", () => {
    const r = simuliere({ modus: "restauration", stand0: { sha256: "a".repeat(64), schluss: { photo_sha: "a".repeat(64), beruehrt: true } } });
    expect(anker(r.gespielt)).toEqual([RESTAURER, RESTAURER, RUECKGAENGIG]);
    expect(r.aus.restauriert).toBe(true);
    const n = simuliere({ modus: "nachlesen" });
    expect(anker(n.gespielt)).toEqual(ALLE.filter((s) => ["nachlesen", "kontrolle"].includes(rolleVon(s))).map((s) => s.anker));
  });

  it("bilanCode : un premier temps BLOCKED compte quand son second temps est PASS, pas autrement", () => {
    const zwei = ALLE.find((s) => rolleVon(s) === "nachlesen");
    if (!zwei) return;
    const k = `${zwei.profil}:${zwei.anker}`;
    expect(bilanCode([{ rolle: "geste", schritt: k, statut: "BLOCKED" }, { rolle: "nachlesen", schritt: k, statut: "PASS" }], ALLE)).toBe(0);
    expect(bilanCode([{ rolle: "geste", schritt: k, statut: "BLOCKED" }, { rolle: "nachlesen", schritt: k, statut: "FAIL" }], ALLE)).toBe(1);
    expect(bilanCode([{ rolle: "geste", schritt: "master:master-sperrregel", statut: "BLOCKED" }], ALLE)).toBe(1);
  });
});
