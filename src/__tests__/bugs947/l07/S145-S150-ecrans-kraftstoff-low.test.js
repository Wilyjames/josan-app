// ============================================================
//  BUGS-947 · L07 — LES ECRANS DU CARBURANT, LE BAS DU LOT.
//
//  Vingt et un defauts sur neuf ecrans, plus le releve `periodenKey` qui
//  arrive par la coordination (lot L06). Aucun ne perd d argent ; tous font
//  mentir un ecran, ou laissent derriere eux un octet que personne ne
//  reclamera plus.
//
//  S145-1  DateiLink avait un `finally` sans `catch` : un magasin qui refuse
//          GELAIT la decision derriere « Beleg zuerst oeffnen ».
//  S145-2  la Schicht du jour etait memorisee sur `[schichten]` seul : apres
//          minuit, l ecran proposait encore celle de la veille.
//  S145-3  la memoire du refus TUEV vivait dans un `useRef` : elle repartait
//          vide a chaque remontage, et la ligne + la cloche repartaient.
//  S145-5  `if (s && …)` laissait passer tout id ABSENT du plan.
//  S145-8  les documents partaient sous un `uid()` neuf a chaque essai.
//  S146-2  le brouillon etait lu sous la clef « ? » quand `me` arrivait tard,
//          puis ECRIT sous la vraie clef : le brouillon de l homme effacé.
//  S146-3  le cache des relances notait l envoi AVANT de l envoyer.
//  S146-8  la carte de l Anfrage ne se remontait jamais.
//  S147-5  le bouton « fehlendes Geld » et la porte du depot portaient
//          chacun leur liste de roles en dur.
//  S147-7  `r.bearbeiter` n existe pas : la trace disait toujours
//          « Kraftstoff », jamais QUI.
//  S147-8  rien ne desarmait les boutons pendant l envoi.
//  S148-5  idem S145-8, sur le Beleg nachgereicht.
//  S148-6  un `onClick` async dont le corps rejette ne disait RIEN.
//  S149-1  idem S145-8, sur le Beleg einreichen.
//  S149-3  « non lu » n existait pas : le point rouge ne s eteignait jamais.
//  S149-5  la clef de la semaine du Mitarbeiter ne portait pas de date.
//  S149-6  les semaines etaient lues de la plus ANCIENNE d abord, et une
//          seule illisible rejetait toute la requete.
//  S149-7  `isError` n etait jamais regarde : l ecran affirmait une ABSENCE
//          la ou il y avait un REFUS.
//  S149-8  meme clef sans date, second site.
//  S150-1  la semaine choisie n etait posee qu a l initialisation.
//  S150-3  meme defaut, second site.
//  periodenKey  lisait l horloge de la MACHINE : sous un fuseau a l ouest de
//          Greenwich, le Bericht du mois se vidait.
//
//  L environnement de test de cette maison est `node`, sans DOM. Ce qui vit
//  dans le rendu d un composant est donc lu dans la SOURCE, comme le fait la
//  maison elle-meme. Ce qui peut etre rejoue l est : `periodenKey`, le
//  predicat de droit et la porte du depot le sont pour de vrai.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { periodenKey, darfFehlendesGeldBuchen } from "../../../modules/kraftstoff/logic.js";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const RACINE = process.cwd();
const lies = (rel) => fs.readFileSync(path.join(RACINE, rel), "utf8");
const K = (n) => lies("src/modules/kraftstoff/components/" + n);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
describe("periodenKey — le Bericht ne change plus de chiffres selon le poste", () => {
  // Ces valeurs sont ABSOLUES : elles ne dependent d aucun fuseau ambiant.
  // C est la preuve meme — le code nomme Europe/Berlin, donc la reponse est
  // la meme a Berlin, a Londres et a Los Angeles.
  it("le mois d un jour du plan est SON mois, pas celui de la veille", () => {
    expect(periodenKey("2026-07-01", "monat"), "le 1er juillet est en juillet").toBe("2026-07");
    expect(periodenKey("2026-01-01", "monat")).toBe("2026-01");
    expect(periodenKey("2026-12-31", "monat")).toBe("2026-12");
  });

  it("la semaine d un lundi est SA semaine, pas la precedente", () => {
    expect(periodenKey("2026-07-13", "woche"), "lundi 13.07.2026 = KW29").toBe("2026-W29");
    expect(periodenKey("2026-07-15", "woche")).toBe("2026-W29");
    expect(periodenKey("2026-07-19", "woche"), "dimanche, meme semaine").toBe("2026-W29");
    expect(periodenKey("2026-07-20", "woche"), "le lundi suivant change de semaine").toBe("2026-W30");
  });

  it("le jour et l annee suivent la meme regle", () => {
    expect(periodenKey("2026-07-01", "tag")).toBe("2026-07-01");
    expect(periodenKey("2026-07-01", "jahr")).toBe("2026");
    expect(periodenKey("2026-01-01", "jahr")).toBe("2026");
  });

  it("un INSTANT, lui, est range au jour de BERLIN", () => {
    // 30.09 22:30 UTC = 01.10 00:30 a Berlin : la piece est d octobre.
    expect(periodenKey("2026-09-30T22:30:00.000Z", "monat")).toBe("2026-10");
    expect(periodenKey("2026-09-30T22:30:00.000Z", "tag")).toBe("2026-10-01");
    // Une heure plus tot, les deux lectures coincident.
    expect(periodenKey("2026-09-30T21:30:00.000Z", "monat")).toBe("2026-09");
  });

  it("les bords ISO de l annee tiennent (la semaine appartient a son jeudi)", () => {
    expect(periodenKey("2026-12-31", "woche"), "jeudi 31.12.2026 = KW53/2026").toBe("2026-W53");
    expect(periodenKey("2027-01-01", "woche"), "vendredi 01.01.2027 = encore KW53/2026").toBe("2026-W53");
    expect(periodenKey("2026-01-01", "woche"), "jeudi 01.01.2026 = KW01/2026").toBe("2026-W01");
  });

  it("ce qui ne se lit pas ne fabrique pas de periode", () => {
    expect(periodenKey("", "monat")).toBe(null);
    expect(periodenKey("pas-une-date", "monat")).toBe(null);
    expect(periodenKey(null, "woche")).toBe(null);
  });

  it("et plus un seul accesseur de l horloge locale ne subsiste", () => {
    const src = lies("src/modules/kraftstoff/logic.js");
    const i = src.indexOf("export function periodenKey");
    const fn = src.slice(i, src.indexOf("/** Libellé humain", i));
    expect(fn).toMatch(/const tag = berlinTag\(iso\);/);
    for (const nackt of ["getFullYear()", "getMonth()", "getDate()", "getDay()", "setHours(", "setDate("])
      expect(fn, `periodenKey lit encore l horloge de la machine : ${nackt}`).not.toContain("." + nackt);
    // Et le module lit ses jours de plan a Berlin, lui aussi.
    const vs = lies("src/modules/kraftstoff/verbrauchSchaetzung.js");
    expect(vs, "les jours du plan sont ceux de Berlin").toMatch(/const datumIso = datum \? berlinTag\(datum\) : "";/);
    // (le NOM subsiste dans la note qui route la racine a la coordination,
    //  mesure comprise ; ce qui ne doit plus subsister, c est l IMPORT — sans
    //  lui, aucun appel n est possible.)
    const importiert = (src) => /^import \{([^}]*)\} from "[^"]*lib\/dates\.js";/m.exec(src);
    for (const [nom, src] of [["verbrauchSchaetzung.js", vs], ["MitAutoRecap.jsx", K("MitAutoRecap.jsx")]]) {
      const m = importiert(src);
      expect(m, `${nom} : l import de dates.js`).toBeTruthy();
      expect(m[1], `${nom} : \`isoDay\` lit l horloge du poste — il n a plus cours ici`)
        .not.toContain("isoDay");
      expect(m[1], `${nom} : le jour de Berlin, nomme`).toContain("berlinTag");
    }
  });
});

// ------------------------------------------------------------
describe("S147-5 — qui bouche « fehlendes Geld », et qui le decide", () => {
  it("sans surcharge, le Wortlaut 34 tient mot pour mot", () => {
    expect(darfFehlendesGeldBuchen("kraftstoff"), "le Tank-Manager").toBe(true);
    expect(darfFehlendesGeldBuchen("master"), "et l administrateur").toBe(true);
    expect(darfFehlendesGeldBuchen("chefin"),
      "la liste STANDARD du domaine l admet — ce n est pas a ce releve d ouvrir cette porte").toBe(false);
    expect(darfFehlendesGeldBuchen("lohn")).toBe(false);
    expect(darfFehlendesGeldBuchen(null)).toBe(false);
  });

  it("avec une surcharge qui NOMME un role, la decision de la maison est suivie", () => {
    const uebersteuert = { kraftstoff: ["kraftstoff", "chefin"] };
    expect(darfFehlendesGeldBuchen("chefin", uebersteuert)).toBe(true);
    expect(darfFehlendesGeldBuchen("kraftstoff", uebersteuert)).toBe(true);
    expect(darfFehlendesGeldBuchen("lohn", uebersteuert), "qui n y est pas n entre pas").toBe(false);
  });

  it("une surcharge qui n est pas une decision ne rouvre rien", () => {
    for (const nichts of [{ kraftstoff: [] }, { kraftstoff: ["quatsch"] }, { kraftstoff: "chefin" }, {}, null])
      expect(darfFehlendesGeldBuchen("chefin", nichts),
        `surcharge inexploitable : ${JSON.stringify(nichts)}`).toBe(false);
  });

  it("et la PORTE du depot dit la meme chose que l ecran", async () => {
    const a = await kraftstoffRepository.einreichen({ maId: "ma-a", name: "Anna",
      zielAdresse: "Ziel", betragVorschlag: 40 });
    const r = await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 40,
      notiz: "ok", bearbeiter: "X", rolle: "kraftstoff" });
    await expect(kraftstoffRepository.vorschussFehlend(
      { transaktionId: r.transaktionId, grund: "nicht erfolgt" }, "X", "chefin"))
      .rejects.toThrow(/NUR der Kraftstoff-Manager/);
    // La MEME appelante, avec la surcharge de la maison : elle passe.
    const bw = await kraftstoffRepository.vorschussFehlend(
      { transaktionId: r.transaktionId, grund: "nicht erfolgt",
        schreibRechte: { kraftstoff: ["kraftstoff", "chefin"] } }, "X", "chefin");
    expect(bw, "la porte s est ouverte sur la decision ecrite").toBeTruthy();
  });

  it("l ecran et la porte citent LE MEME predicat — plus deux listes en dur", () => {
    const ecran = K("LeitstandRueckzahlungen.jsx");
    expect(ecran, "la liste recopiee a l ecran")
      .not.toMatch(/\{\(drole === "kraftstoff" \|\| drole === "master"\) &&/);
    expect(ecran).toMatch(/\{darfFehlendesGeldBuchen\(drole, schreibRechte\) &&/);
    const depot = lies("src/modules/kraftstoff/repository.js");
    expect(depot, "la liste recopiee dans la porte")
      .not.toMatch(/if \(rolle !== "kraftstoff" && rolle !== "master"\)\s*\n\s*throw new Error\("Fehlendes Geld/);
    expect(depot).toMatch(/if \(!darfFehlendesGeldBuchen\(rolle, schreibRechte\)\)/);
  });
});

// ------------------------------------------------------------
describe("S147-7 / S147-8 — la trace nomme l homme, et le bouton se desarme", () => {
  const SRC = K("LeitstandRueckzahlungen.jsx");

  it("S147-7 : `r.bearbeiter` n existe pas sur une Rueckzahlung", () => {
    expect(SRC, "il retombait TOUJOURS sur la chaine « Kraftstoff »")
      .not.toMatch(/akteur: r\.bearbeiter \|\| "Kraftstoff"/);
    expect(SRC, "l ecran passe l homme courant, comme `LeitstandBelege`")
      .toMatch(/akteur: wer \|\| r\.wer \|\| "Kraftstoff"/);
    expect(SRC, "et il le recoit en prop").toMatch(/wer = "", schreibRechte = null/);
    expect(lies("src/modules/kraftstoff/components/KraftstoffLeitstand.jsx"),
      "le parent le lui donne").toMatch(/wer=\{wer\} schreibRechte=\{schreibRechte\}/);
  });

  // 16.10.2026, SECOND TOUR — cette clause ne demandait la garde d entree qu a
  // DEUX portes sur trois, et acceptait une liberation nue `setBusy(null)`.
  // C est precisement par la que passait le defaut : `alsFehlend` partait sans
  // garde et son `finally` liberait le verrou d une AUTRE porte. La clause est
  // donc RESSERREE — les TROIS portes, et une liberation qui ne rend que ce
  // qu elle a pris. Le detail se mesure dans L07-VERROUS-second-tour.
  it("S147-8 : les trois portes de cet ecran se desarment pendant l envoi", () => {
    expect(SRC).toMatch(/const \[busy, setBusy\] = useState\(null\);/);
    for (const fn of ["alsFehlend", "anfordern", "erledigen"])
      expect(SRC, `${fn} doit refuser un second appel concurrent`)
        .toMatch(new RegExp("const " + fn + " = async \\([^)]*\\) => \\{\\s*\\n\\s*if \\(busy\\) return;"));
    const knoepfe = SRC.match(/disabled=\{!!busy\}/g) || [];
    expect(knoepfe.length, "anfordern, zurueckgezahlt, aufgerechnet, fehlendes Geld")
      .toBeGreaterThanOrEqual(4);
    // Et l etat retombe TOUJOURS, succes comme refus — par `gib`, qui ne rend
    // que SA serrure, jamais celle que la porte voisine tient encore.
    expect((SRC.match(/finally \{ gib\([^)]*\); \}/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

// ------------------------------------------------------------
describe("S145 / S146 — le Stepper de la demande", () => {
  const SRC = K("KraftstoffAnfrage.jsx");

  it("S145-2 : la Schicht du jour se relit apres minuit", () => {
    expect(SRC, "un memo sur [schichten] seul ne relit jamais le jour")
      .not.toMatch(/useMemo\(\(\) => schichtDesTages\(schichten, heuteIso\(\)\), \[schichten\]\)/);
    expect(SRC).toMatch(/const heuteSchicht = schichtDesTages\(schichten, heuteIso\(\)\);/);
  });

  it("S145-3 : « une fois par vehicule et par date » survit au remontage", () => {
    expect(SRC, "la marque vit dans le brouillon — donc dans localStorage")
      .toMatch(/if \(entwurf\.tuevGemeldet === schluessel\) return;/);
    expect(SRC).toMatch(/setEntwurf\(\(e\) => \(\{ \.\.\.e, tuevGemeldet: schluessel \}\)\);/);
    expect(SRC, "et elle retombe si la ligne n a pas pu partir")
      .toMatch(/e\.tuevGemeldet === schluessel \? \{ \.\.\.e, tuevGemeldet: null \} : e/);
    expect(SRC, "le brouillon vide la declare").toMatch(/\n {2}tuevGemeldet: null,\n\};/);
  });

  it("S145-5 : une Schicht ABSENTE du plan ne passe plus la porte du Bloc 17", () => {
    expect(SRC, "`if (s && …)` laissait passer tout id introuvable")
      .not.toMatch(/if \(s && bestaetigungFehlt\(s\)\) \{ setSchritt\(1\); return; \}/);
    expect(SRC, "ce qu on ne retrouve pas renvoie au choix")
      .toMatch(/if \(!s\) \{[\s\S]{0,320}?setSchritt\(1\);\s*\n\s*return;\s*\n\s*\}/);
    // 16.10, troisieme tour : cette clause gelait la CHAINE que j avais
    // ecrite, et la chaine n existait dans aucun catalogue — elle se lisait
    // en allemand dans les cinq langues (voir S147-3 ter). Elle mesure
    // maintenant la PROPRIETE : l ecran DIT que la Schicht a disparu, et il
    // le dit par une clef TRADUITE, sans quoi le remede d une langue serait
    // le defaut des quatre autres.
    expect(SRC, "et il le DIT — une Schicht disparue n est pas une Schicht non confirmee")
      .toMatch(/setFehler\(tt\("Diese Schicht steht nicht mehr im Plan\."\)\);/);
    expect(SRC, "et le toast dit la MEME chose, par la MEME clef")
      .toMatch(/toast\(tt\("Diese Schicht steht nicht mehr im Plan\."\), "warn"\)/);
    expect(SRC, "la garde de confirmation reste, juste apres")
      .toMatch(/if \(bestaetigungFehlt\(s\)\) \{ setSchritt\(1\); return; \}/);
  });

  it("S145-8 : les documents se rejouent au lieu de s accumuler", () => {
    expect(SRC, "un `uid()` neuf par document et par essai laissait des orphelins")
      .not.toMatch(/for \(const d of dateien\) \{ const id = uid\(\);/);
    expect(SRC, "les ids derivent de la clef du brouillon, qui survit au F5")
      .toMatch(/const ruf = entwurf\.clientRequestId \|\| uid\(\);/);
    expect(SRC).toMatch(/const dateiIds = dateien\.map\(\(_, i\) => `file-\$\{ruf\}-\$\{i\}`\);/);
    // La forme est deterministe : deux lectures de la meme clef, les memes ids.
    const ids = (ruf, n) => Array.from({ length: n }, (_, i) => `file-${ruf}-${i}`);
    expect(ids("r-abc", 3)).toEqual(ids("r-abc", 3));
    expect(ids("r-abc", 3)).not.toEqual(ids("r-xyz", 3));
  });

  it("S146-2 : le brouillon suit l identite, il ne s ecrase pas sous la clef « ? »", () => {
    expect(SRC).toMatch(/const \[fuerMaId, setFuerMaId\] = useState\(maId \|\| ""\);/);
    expect(SRC, "la lecture se refait quand l identite arrive")
      .toMatch(/if \(\(maId \|\| ""\) !== fuerMaId\) \{[\s\S]{0,260}?ladeEntwurf\(maId\)/);
    expect(SRC, "l etape repart du brouillon relu, pas de l ancien")
      .toMatch(/setSchritt\(Math\.min\(4, ersteOffeneStufe\(frisch\)\)\);/);
  });
});

// ------------------------------------------------------------
describe("S145-1 / S148-6 — un octet qu on ne peut pas lire se DIT", () => {
  it("S145-1 : DateiLink ne gele plus la decision", () => {
    const SRC = K("DateiLink.jsx");
    expect(SRC, "il y avait un `finally`, pas de `catch`").toMatch(/\} catch \(e\) \{/);
    expect(SRC, "un refus de lecture debloque la decision, comme un fichier absent")
      .toMatch(/catch \(e\) \{[\s\S]{0,700}?onOpened && onOpened\(null\);[\s\S]{0,120}?setBild\(\{ fehlt: true/);
    expect(SRC, "et l attente s eteint toujours").toMatch(/\} finally \{ setLaedt\(false\); \}/);
  });

  // 23.10.2026 — LA PAROLE DE CE CLIC A DEMENAGE, ELLE NE S EST PAS PERDUE.
  //
  //  Ce point tenait la forme EXACTE du correctif de S148-6 : un `onClick`
  //  async avec son `try` et son `catch (e) { toast(...) }` ECRITS SUR PLACE.
  //  La forme etait le remede d alors ; la REGLE, elle, est « un clic qui lit
  //  un octet dit son refus ».
  //
  //  Le Wortlaut du 23.10 (« tout ce qui est upload dans l app doit pouvoir
  //  etre visible etreouvrable..lorsquon clik dessus ») a fait sortir ce geste
  //  de l ecran : il passe par l autorite d ouverture de la maison
  //  (`components/dateiAnsicht.js`), qui porte le `try`/`catch`, le toast et
  //  la main rendue a l ecran UNE fois pour tous ses appelants. Et cette
  //  autorite est JOUEE — pas lue : son banc lui donne un magasin qui LEVE et
  //  mesure que le refus sort bien
  //  (`components/__tests__/wortlaut-ein-klick-der-oeffnet-lud-still-herunter`,
  //  clause « un magasin qui REFUSE se dit aussi »).
  //
  //  Un point qui aurait garde la forme d avant rougirait donc sur un ecran
  //  DEVENU PLUS SUR, et un lecteur presse l aurait « repare » en remettant le
  //  `try` sur place — c est-a-dire en reposant la quatrieme copie que ce lot
  //  venait de supprimer. Ce qui est tenu est la REGLE, a l endroit ou elle
  //  vit maintenant.
  it("S148-6 : le clic qui lit l octet du Beleg dit toujours son refus", () => {
    const SRC = K("MeineAnfragen.jsx");
    expect(SRC, "S148-6 : plus aucun octet lu a la main dans cet ecran")
      .not.toMatch(/await getFile\(/);
    expect(SRC, "S148-6 : l ecran lit par l autorite, qui porte la bouche")
      .toContain('useDateiAnsicht } from "../../../components/dateiAnsicht.js"');
    const i = SRC.indexOf("📎 {i + 1}</button>");
    expect(i, "S148-6 : le clic sur la piece du Beleg existe toujours").toBeGreaterThan(0);
    const h = SRC.slice(SRC.lastIndexOf("<button", i), i);
    expect(h, "S148-6 : et c est bien l autorite qu il appelle").toContain("ansicht.oeffnen(");
    // L autre moitie de la regle, chez l autorite elle-meme : le `toast` lui
    // est bien passe, sinon le refus se dirait a personne.
    expect(SRC, "S148-6 : le crieur de l ecran est donne a l autorite")
      .toMatch(/useDateiAnsicht\(\{ toast \}\)/);
  });
});

// ------------------------------------------------------------
describe("S148-5 / S149-1 — les octets du Beleg se rejouent", () => {
  const SRC = K("MeineAnfragen.jsx");

  it("les DEUX formulaires gardent leurs ids tant que l envoi n a pas abouti", () => {
    expect(SRC, "un `uid()` neuf par essai laissait une serie orpheline")
      .not.toMatch(/for \(const f of fotos\) \{ const id = uid\(\); await saveFile\(id, f\); ids\.push\(id\); \}/);
    expect((SRC.match(/const dateiIdsRef = useRef\(null\);/g) || []).length,
      "BelegUpload et BelegNachreichen").toBe(2);
    expect((SRC.match(/const ids = dateiIds\(fotos\.length\);/g) || []).length).toBe(2);
    expect((SRC.match(/for \(let i = 0; i < fotos\.length; i\+\+\) await saveFile\(ids\[i\], fotos\[i\]\);/g) || []).length).toBe(2);
  });

  it("l id ne se reutilise QUE pour le meme nombre de pieces", () => {
    expect(SRC).toMatch(/if \(g && g\.length === anzahl\) return g;/);
    // d autres fichiers sont un autre envoi
    expect((SRC.match(/dateiIdsRef\.current = null;/g) || []).length,
      "a l ajout de fichiers (x2), au succes, et a la remise a zero").toBeGreaterThanOrEqual(4);
  });
});

// ------------------------------------------------------------
describe("S149-3 — « non lu » existe enfin", () => {
  const SRC = K("TransaktionsChat.jsx");

  it("le point rouge ne compte que ce qui est PLUS RECENT que la derniere lecture", () => {
    expect(SRC, "il comptait tous les messages de l autre camp")
      .not.toMatch(/const vomAnderen = faden\.filter\(\(c\) => c\.von !== von\)\.length;/);
    expect(SRC).toMatch(/const neu = faden\.filter\(\(c\) => c\.von !== von\s*\n\s*&& String\(c\.createdAt \|\| ""\) > String\(gelesenBis \|\| ""\)\);/);
  });

  it("ouvrir le fil, c est le lire — et la marque est PAR VISITEUR et par fil", () => {
    expect(SRC).toMatch(/const gelesenKey = \(von, transaktionId\) =>/);
    expect(SRC, "elle vit dans localStorage, comme le brouillon du Stepper")
      .toMatch(/localStorage\.setItem\(gelesenKey\(von, transaktionId\)/);
    expect(SRC, "sans localStorage, le composant ne tombe pas").toMatch(/catch \{ return ""; \}/);
    expect(SRC).toMatch(/gelesenSchreiben\(von, transaktionId, letzter\);/);
  });

  it("et `offenStandard` ne rouvre plus un fil deja lu", () => {
    expect(SRC, "il ouvrait des que l autre camp avait ecrit UNE fois")
      .not.toMatch(/useState\(offenStandard\);/);
    expect(SRC).toMatch(/useState\(\(\) => !!offenStandard && vomAnderen > 0\);/);
  });
});

// ------------------------------------------------------------
describe("S149-5 … S150-3 — les deux volets du Verbrauch", () => {
  const MEIN = K("VerbrauchMeineWoche.jsx");
  const WOCHE = K("VerbrauchWoche.jsx");

  it("S149-5 / S149-8 : la clef de la semaine porte le jour", () => {
    expect(MEIN, "sans date, un onglet ouvert gardait la semaine d avant")
      .not.toMatch(/queryKey: \["kraftstoff", "meine-woche"\]/);
    expect(MEIN).toMatch(/queryKey: \["kraftstoff", "meine-woche", heute\]/);
    expect(MEIN).toMatch(/const heute = heuteIso\(\);/);
  });

  it("S149-6 : les semaines sont lues de la plus RECENTE d abord, chacune gardee", () => {
    expect(MEIN).toMatch(/const tags = nachKw\(\(await planungRepository\.listWeeks\(\)\) \|\| \[\]\);/);
    expect(MEIN, "une semaine illisible est sautee, pas fatale")
      .toMatch(/catch \(e\) \{ console\.warn\("\[kraftstoff\] Woche nicht lesbar: " \+ tag, e\); continue; \}/);
    // Le tri, rejoue depuis la source : l etiquette du plan est « KW41-2026 ».
    const m = /function nachKw\(tags\) \{[\s\S]*?\n\}/.exec(MEIN);
    expect(m, "le trieur existe").toBeTruthy();
    const nachKw = new Function("return " + m[0].replace("function nachKw", "function") + "; ")();
    expect(nachKw(["KW01-2026", "KW41-2026", "KW52-2025", "KW41-2025"]))
      .toEqual(["KW41-2026", "KW01-2026", "KW52-2025", "KW41-2025"]);
    expect(nachKw(["bizarre", "KW03-2026", "KW02-2026"]),
      "ce qui ne se lit pas garde sa place, a la fin").toEqual(["KW03-2026", "KW02-2026", "bizarre"]);
    expect(nachKw([])).toEqual([]);
  });

  it("S149-7 : un REFUS ne se dit plus « Keine Woche im Plan »", () => {
    expect(MEIN).toMatch(/const \{ wochen, laedt, fehler \} = useVerbrauchsWochen/);
    expect(MEIN, "ce qui n a pas pu etre lu se dit, et se dit en PREMIER")
      .toMatch(/\{\(weeksQ\.isError \|\| fehler\) && <div className="kfv-leer">/);
    expect(MEIN, "et l absence ne s affirme que si rien n a echoue")
      .toMatch(/\{!weeksQ\.isError && !fehler && !weeksQ\.data && <div className="kfv-leer">\{tt\("Keine Woche im Plan\."\)\}/);
  });

  it("S150-1 / S150-3 : la semaine se choisit meme si le plan arrive apres", () => {
    expect(WOCHE, "l initialisateur ne passe qu une fois")
      .toMatch(/if \(wahl == null && sortiert\.length\) \{/);
    expect(WOCHE, "et la regle est la MEME que celle de l initialisateur")
      .toMatch(/if \(wahl == null && sortiert\.length\) \{\s*\n\s*const j = aktuelleWoche\(sortiert, heuteIso\(\)\) \|\| sortiert\[sortiert\.length - 1\];\s*\n\s*if \(j\) setWahl\(j\.tag\);/);
    expect(WOCHE, "ce n est pas un effet — la maison l interdit ici")
      .not.toMatch(/useEffect\(\(\) => \{[\s\S]{0,200}?setWahl\(/);
  });
});

// ------------------------------------------------------------
describe("S146-3 / S146-8 — la cloche et la carte", () => {
  it("S146-3 : le cache note ce qui est VRAIMENT parti", () => {
    const SRC = K("KraftstoffWaechter.jsx");
    expect(SRC, "l id entrait dans le cache au moment du TRI")
      .not.toMatch(/if \(gesendet\.current\.has\(m\.id\)\) return false;\s*\n\s*gesendet\.current\.add\(m\.id\);/);
    expect(SRC).toMatch(/const lot = meldungen\.filter\(\(m\) => !gesendet\.current\.has\(m\.id\)\);/);
    expect(SRC, "le cache se remplit APRES que la file a accepte")
      .toMatch(/await notificationsRepository\.sendeAlle\(lot\);\s*\n\s*for \(const m of lot\) gesendet\.current\.add\(m\.id\);/);
  });

  it("S146-8 : la carte decidee se remonte avec les valeurs de la decision", () => {
    const SRC = K("LeitstandAnfragen.jsx");
    expect(SRC, "`a.id` seul ne remonte jamais la carte").not.toMatch(/<AnfrageKarte key=\{a\.id\}/);
    expect(SRC).toMatch(/<AnfrageKarte key=\{`\$\{a\.id\}:\$\{a\.status\}:\$\{a\.betragFreigegeben == null \? "-" : a\.betragFreigegeben\}`\}/);
  });
});

// ------------------------------------------------------------
//  S147-3 bis — LE DROIT QUE J AI POSE DOIT SE DIRE.
//
//  Trouve par le lot L09 en balayant son rayon de consequences, et mesure
//  par moi aux deux bouts : `src/__tests__/audit-knopf-ohne-grund.test.js`
//  rend 3/3 VERT sur la base `c3462c6ea` et 2/3 ROUGE sur ma tete — « 5
//  bouton(s) refusent sans motif ». C est donc MA regression, et les cinq.
//
//  La cause est exacte et elle est dans mon correctif du relais du droit.
//  Sur la base ces boutons portaient `disabled={busy}` — un etat PASSAGER,
//  que l etalon S38 tolere sans infobulle (une ecriture en vol se voit).
//  J y ai ajoute `|| !darf`, qui est une REGLE : le bouton refuse parce que
//  l homme n a pas le droit d ecrire, et il ne le lui dit pas. La grammaire
//  du banc est nette — avec `||`, CHAQUE terme doit etre passager — donc un
//  droit dans la chaine exige un motif.
//
//  Le remede suit l idiome que mon propre module portait deja, a
//  `VerbrauchWoche.jsx:98` : `title={!darf ? tt("Keine Berechtigung") : ""}`.
//  La clef vit dans `src/i18n.auto.js` dans les cinq langues — AUCUNE clef
//  nouvelle dans `src/i18n.js`, qui n appartient qu au lot L02.
//
//  Et la lecon de methode, qui est contre moi : ce banc ne nomme aucun de mes
//  modules et n en importe aucun. Il parcourt `src/**/*.jsx` par
//  `readdirSync`. NI le grep par imports NI le grep par symboles ne pouvait
//  le trouver — mon rayon de 160 etait clos sur deux criteres et il manquait
//  le troisieme : LES BANCS QUI SE DONNENT LEUR POPULATION EN PARCOURANT
//  L ARBRE.
// ------------------------------------------------------------
describe("S147-3 bis — un bouton qui refuse pour un DROIT dit pourquoi", () => {
  const BELEGE = K("LeitstandBelege.jsx");

  it("les quatre boutons de la carte Beleg portent le motif du droit", () => {
    const sansCommentaire = BELEGE.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    const portes = sansCommentaire.match(/disabled=\{busy \|\| !darf[^}]*\}[^>]*?title=\{!darf \? tt\("Keine Berechtigung"\) : ""\}/g) || [];
    expect(portes.length, "les quatre `busy || !darf` doivent nommer le droit").toBe(4);
    expect(sansCommentaire, "aucun `busy || !darf` ne reste muet")
      .not.toMatch(/disabled=\{busy \|\| !darf[^}]*\}(?![^>]*title=)/);
  });

  it("la commande Lohnabzug aussi — son verrou est passager, son droit ne l est pas", () => {
    expect(BELEGE).toMatch(/disabled=\{!darfRevidieren \|\| lohnLaeuft\(s\.maId\)\}\s*\n\s*title=\{!darfRevidieren \? tt\("Keine Berechtigung"\) : ""\}/);
  });

  it("et la clef vient de i18n.auto.js, pas de i18n.js — ce dernier n est pas a moi", () => {
    const AUTO = lies("src/i18n.auto.js");
    expect(AUTO, "la clef doit preexister").toContain("Keine Berechtigung");
    const I18N = lies("src/i18n.js");
    expect(I18N.includes("Keine Berechtigung"), "je n ajoute aucune clef a i18n.js").toBe(false);
  });
});

// ------------------------------------------------------------
//  S147-3 ter — TOUTE CLEF `tt()` DE MES TROIS MODULES EST TRADUITE.
//
//  Second defaut trouve par le meme angle mort que le precedent, et plus
//  grave : `src/__tests__/i18n.coverage.test.js` rend 10/10 VERT sur la base
//  `c3462c6ea` et 5/10 ROUGE sur ma tete. CINQ clefs que j avais ecrites
//  n existaient dans AUCUN des deux catalogues — donc un ouvrier polonais,
//  turc, roumain, anglais ou francais lisait ces cinq phrases EN ALLEMAND.
//  C est exactement le defaut que cette campagne repare ailleurs.
//
//  LE REMEDE, ET CE QU IL COUTE. `src/i18n.auto.js` est GENERE par
//  `scripts/complete-i18n.cjs`, qui REECRIT les sources JSX de tout le depot
//  pour y envelopper les litteraux : le lancer n est pas de mon ressort. Et
//  `src/i18n.js` n appartient qu au lot L02. J ai donc echange mes cinq
//  inventions contre des clefs qui EXISTENT dans les cinq langues :
//
//    « Diese Schicht ist nicht mehr im Plan — bitte neu wählen. »  et
//    « Schicht nicht mehr im Plan »        -> « Diese Schicht steht nicht mehr im Plan. »
//    « Mindestens eine Baustelle wählen »  -> « Aufteilung: mindestens eine Baustelle wählen »
//    « Daten konnten nicht geladen werden. » -> « Dieser Bereich konnte nicht geladen werden. »
//    « Unbekannter Fahrer — Name aus der Stammliste wählen » -> « Kein Mitarbeiter gefunden »
//
//  Les trois premieres gardent le sens entier. Les deux dernieres perdent une
//  INSTRUCTION (« bitte neu wählen », « Name aus der Stammliste wählen ») et
//  gardent le FAIT. C est un echange assume : cinq phrases justes dans cinq
//  langues valent mieux que cinq phrases completes dans une seule. Les clefs
//  idéales sont routees au lot qui tient les catalogues.
//
//  LA CLAUSE EST DE POPULATION, PAS DE CHAINE : elle compare les clefs
//  EXACTES, parce que mon premier scanner acceptait une clef trouvee a
//  l INTERIEUR d une clef plus longue et m en avait cache une des cinq.
// ------------------------------------------------------------
//  TROISIEME ETAT DE CETTE CLAUSE : CINQ ENSEMBLES, PAS UN.
//
//  La forme precedente versait les cinq langues dans UN SEUL ensemble. Une
//  clef presente dans le seul bloc `fr` y passait donc pour traduite cinq
//  fois. Ce n etait pas une inquietude theorique : les cinq blocs n ont PAS
//  la meme population — fr 13350, en 13350, tr 13216, pl 13215, ro 13377 — et
//  294 clefs du catalogue n existent que dans certaines langues. Un seul
//  ensemble pouvait donc cacher exactement le trou que cette clause cherche.
//  La clause lit maintenant chaque bloc de langue separement et exige la clef
//  dans LES CINQ. Mesure a l ecriture : 1295 appels `tt()` dans mes trois
//  modules, zero manque.
//
//  ET CE QU ELLE NE MESURE PAS, qu il faut dire : l APPARTENANCE se mesure
//  par un ensemble, la JUSTESSE ne se mesure qu en lisant la cellule. Cette
//  clause aurait laisse passer la cellule francaise de
//  « Diese Schicht steht nicht mehr im Plan. » — presente dans les cinq
//  langues, fausse dans une. C est le lot L02 qui l a lue. Voir le rapport.
// ------------------------------------------------------------
describe("S147-3 ter — aucune clef tt() de mes modules n est sans traduction", () => {
  const LANGS = ["fr", "en", "tr", "pl", "ro"];

  // Les deux catalogues ne declarent pas leurs langues de la meme facon.
  const blocsDe = (txt, marqueur) => {
    const pos = LANGS.map((l) => [l, txt.indexOf(marqueur(l))])
      .filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1]);
    const out = {};
    for (let k = 0; k < pos.length; k++) {
      const fin = k + 1 < pos.length ? pos[k + 1][1] : txt.length;
      out[pos[k][0]] = txt.slice(pos[k][1], fin);
    }
    return out;
  };
  const SOURCES = [
    ["src/i18n.auto.js", (l) => `  "${l}": {`],
    ["src/i18n.js", (l) => `I18N.${l}={`],
  ];
  // Pas d ancrage en debut de ligne : `src/i18n.js` met plusieurs clefs sur
  // une meme ligne, et `^` en cachait toutes sauf la premiere.
  const parLangue = () => {
    const par = {};
    for (const l of LANGS) par[l] = new Set();
    for (const [f, m] of SOURCES) {
      const b = blocsDe(lies(f), m);
      for (const l of LANGS) {
        expect(b[l], `${f} doit declarer le bloc ${l}`).toBeTruthy();
        for (const g of b[l].matchAll(/"((?:[^"\\\n]|\\.)*)"\s*:/g)) par[l].add(g[1]);
      }
    }
    return par;
  };

  it("les cinq langues ont chaque clef que mes trois modules demandent", () => {
    const par = parLangue();
    for (const l of LANGS) {
      expect(par[l].size, `le bloc ${l} doit etre lu`).toBeGreaterThan(10000);
    }

    const parcours = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) return e.name === "__tests__" ? [] : parcours(p);
      return /\.(js|jsx)$/.test(e.name) ? [p] : [];
    });

    const orphelines = [];
    let appels = 0;
    for (const modul of ["kraftstoff", "fuhrpark", "fahrgemeinschaft"]) {
      for (const f of parcours(path.join(RACINE, "src/modules", modul))) {
        const src = fs.readFileSync(f, "utf8");
        for (const g of src.matchAll(/\btt\(\s*"((?:[^"\\]|\\.)*)"/g)) {
          appels++;
          const absentes = LANGS.filter((l) => !par[l].has(g[1]));
          if (absentes.length) {
            orphelines.push(path.relative(RACINE, f) + " :: " + g[1]
              + " :: manque dans " + absentes.join(","));
          }
        }
      }
    }
    expect(appels, "la population mesuree doit etre celle de mes trois modules")
      .toBeGreaterThan(1200);
    expect(orphelines, "une clef absente d une langue se lit en allemand dans cette langue :\n  "
      + orphelines.join("\n  ")).toEqual([]);
  });

  it("et UN SEUL ensemble n aurait pas suffi : les cinq blocs n ont pas la meme population", () => {
    const par = parLangue();
    const toutes = new Set();
    for (const l of LANGS) for (const k of par[l]) toutes.add(k);
    const partielles = [...toutes].filter((k) => !LANGS.includes(k)
      && LANGS.some((l) => !par[l].has(k)));
    // C est la raison d etre de la forme a cinq ensembles : si le catalogue
    // etait uniforme, un seul ensemble aurait dit la meme chose. Il ne l est
    // pas. (Ces 294 clefs sont hors de mon perimetre — elles sont routees au
    // lot L02, qui tient les catalogues.)
    expect(partielles.length, "des clefs n existent que dans certaines langues")
      .toBeGreaterThan(100);
    // Et aucune d elles n est a moi : c est ce que la clause precedente prouve.
  });
});
