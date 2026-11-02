// ============================================================
//  SZENARIO TERRAIN S62 — « ERINNERN » N ATTEIGNAIT PAS LE BUREAU.
//
//  LA DECISION QUI OUVRE CE CHANTIER. docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-
//  2026-09-05.md, derniere ligne du fichier, parmi les quatre chantiers
//  « sans decision a prendre » : « S62 (“Erinnern” vers le bureau — une
//  signature de bureau se range sous `d:<slug>`, pas `ma:<id>`) ».
//
//  LE TORT, MESURE AU CODE. Un Aushang `zielgruppe: alle` vise DEUX
//  populations : `anschlagEmpfaenger` rend `ma:<id>` pour les ouvriers et
//  `dispo:<role>` pour les profils de bureau. C est CETTE liste qui remplit
//  le denominateur affiche a l ecran. Mais :
//    · `offeneLeser` (logic.js) jetait tout ce qui ne commencait pas par
//      `ma:` — le bureau n etait donc jamais NOMME ;
//    · le geste ③ des hooks recollait « ma: » devant l id de chaque personne
//      ouverte — meme si l adresse d origine etait `dispo:<role>`.
//  Resultat : les quatorze profils de bureau comptaient dans le rapport et ne
//  recevaient JAMAIS la relance. Un chiffre qui monte sans que personne ne
//  soit appele, c est le n°52 a l envers.
//
//  CE QUI NE CHANGE PAS, ET C EST L ESSENTIEL. La regle du QUI EST VISE reste
//  `sichtbarFuer` + `leserTokens` (via `anschlagEmpfaenger`) : ce banc verifie
//  qu aucune relance ne part vers un profil que l avis ne vise pas. Ce qui
//  change est la TRADUCTION d une adresse en cles de signature — une seule
//  fonction, `leserAdresse`, appelee par les deux gestes.
//
//  Portes jouees sur le magasin en memoire ; ecran rendu par react-dom/server.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { anschlaegeRepository, LESUNGEN_KEY } from "../repository.js";
import { leserAdresse, offeneLeser, anschlagEmpfaenger, lesungenBilanz } from "../logic.js";
import { erinnerungNotifs } from "../hooks.js";
import SchwarzesBrett from "../components/SchwarzesBrett.jsx";

// L ecran est monte avec un hook pilote (le vrai tire TanStack Query) ; le
// RESTE du module reste le vrai — `erinnerungNotifs` en particulier, qui est
// la fonction mesuree plus bas.
const stand = { liste: [], offen: [] };
vi.mock("../hooks.js", async (importOriginal) => {
  const echt = await importOriginal();
  return { ...echt,
    useAnschlaege: () => ({
      laedt: false, liste: stand.liste, lesungen: {}, ungelesen: 0,
      leserId: "d:nina", hatGelesen: () => false,
      bilanz: () => ({ gelesen: 0, gesamt: 6, dispo: 0, alle: 0, veraltet: 0 }),
      offeneLeser: () => stand.offen,
      anschlagVon: () => null,
      erstellen: async () => {}, loeschen: async () => {}, alsGelesen: async () => {},
      aendern: async () => {}, lesungZuruecknehmen: async () => {}, erinnern: async () => {},
    }) };
});

//  SIX OUVRIERS ET DEUX PROFILS DE BUREAU — le compte du chantier.
const MA = [
  { id: "p-s62-ayse", name: "Ayse Demir" },
  { id: "p-s62-dorian", name: "Dorian Hellmann" },
  { id: "p-s62-erika", name: "Erika Brandt" },
  { id: "p-s62-ionut", name: "Ionut Popa" },
  { id: "p-s62-kadir", name: "Kadir Yildiz" },
  { id: "p-s62-marek", name: "Marek Nowak" },
];
//  L annuaire tel que la maison le range : `state:dispoprofiles`, un objet
//  e-mail → fiche (nom, role). App.jsx le passe desormais au Brett.
const BUERO = {
  "nina@josan.de": { email: "nina@josan.de", drole: "einsatzleiter", name: "Nina Brandt" },
  "silke@josan.de": { email: "silke@josan.de", drole: "lohn", name: "Silke Arndt" },
};
const Q = { mitarbeiter: MA, droles: ["einsatzleiter", "lohn"],
  dispoProfile: BUERO, istSakra: () => false };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Nina", rolle: "einsatzleiter" });
  stand.liste = [];
  stand.offen = [];
});

const aushang = async (zielgruppe = "alle", titel = "P-S62 Pflichtunterweisung") => {
  const r = await anschlaegeRepository.erstellen({
    titel, text: "16.09.2026, 07:00, Betriebshof Hanau",
    zielgruppe, von: "Nina Brandt", vonRolle: "einsatzleiter",
  });
  return r.anschlag;
};
const lesungen = () => sGet(LESUNGEN_KEY, {});

// ------------------------------------------------------------
//  ① LA FONCTION DE RESOLUTION — UNE SEULE, ET ELLE CONNAIT LES DEUX FORMES
// ------------------------------------------------------------
describe("S62 ① · `leserAdresse` traduit une adresse en cles de signature", () => {
  it("UN OUVRIER : sa signature est rangee sous son id NU, jamais sous `ma:<id>`", () => {
    const p = leserAdresse("ma:p-s62-kadir", Q);
    expect(p.art).toBe("ma");
    expect(p.an, "l adresse de la cloche garde son prefixe").toBe("ma:p-s62-kadir");
    expect(p.schluessel, "la cle de lecture, elle, est l id nu").toEqual(["p-s62-kadir"]);
    expect(p.name).toBe("Kadir Yildiz");
  });

  it("UN PROFIL DE BUREAU : `d:<prenom>` (App.jsx) ET `drole:<role>` (les lectures d avant le n°54)", () => {
    const p = leserAdresse("dispo:einsatzleiter", Q);
    expect(p.art).toBe("dispo");
    expect(p.an).toBe("dispo:einsatzleiter");
    expect(p.drole).toBe("einsatzleiter");
    expect(p.schluessel, "la cle par role reste reconnue — une lecture ancienne n est pas perdue")
      .toContain("drole:einsatzleiter");
    expect(p.schluessel, "et la cle que l ecran ecrit aujourd hui").toContain("d:nina");
    expect(p.personen).toEqual(["Nina Brandt"]);
    expect(p.name, "le libelle ALLEMAND du profil, traduit chez le lecteur").toBe("Einsatzleitung");
  });

  it("SANS ANNUAIRE, la cle par role reste comprise — on ne perd pas ce qu on ne sait pas nommer", () => {
    const p = leserAdresse("dispo:lohn", { mitarbeiter: MA, droles: ["lohn"] });
    expect(p.schluessel).toEqual(["drole:lohn"]);
    expect(p.name).toBe("Lohnbuchhaltung");
    expect(p.personen).toEqual([]);
  });

  it("UNE ADRESSE D AUCUNE DES DEUX FORMES ne devient pas un destinataire invente", () => {
    expect(leserAdresse("bahnhof:ost", Q)).toBe(null);
    expect(leserAdresse("ma:", Q)).toBe(null);
    expect(leserAdresse("dispo:", Q)).toBe(null);
    expect(leserAdresse(null, Q)).toBe(null);
  });
});

// ------------------------------------------------------------
//  ② SIX OUVRIERS + DEUX BUREAUX = HUIT AU DENOMINATEUR, HUIT RELANCABLES
// ------------------------------------------------------------
describe("S62 ② · le denominateur et la relance comptent la MEME chose", () => {
  it("MESURE DU TORT : les deux populations sont bien visees des le depart", async () => {
    const a = await aushang();
    const adressen = anschlagEmpfaenger(a, Q);
    expect(adressen.filter((x) => x.startsWith("ma:")).length).toBe(6);
    expect(adressen.filter((x) => x.startsWith("dispo:")).length).toBe(2);
  });

  it("HUIT sans signature — six ouvriers, puis les deux profils de bureau", async () => {
    const a = await aushang();
    const offen = offeneLeser(a, await lesungen(), Q);
    expect(offen.length, "le denominateur « N ohne Lesebestätigung »").toBe(8);
    expect(offen.map((p) => p.art), "les ouvriers d abord, le bureau ensuite")
      .toEqual(["ma", "ma", "ma", "ma", "ma", "ma", "dispo", "dispo"]);
    expect(offen.map((p) => p.an).slice(6)).toEqual(["dispo:einsatzleiter", "dispo:lohn"]);
  });

  it("HUIT RELANCES, chacune a l adresse de son porteur", async () => {
    const a = await aushang();
    const notifs = erinnerungNotifs(a, offeneLeser(a, await lesungen(), Q));
    expect(notifs.length, "le compte rendu du toast est celui du denominateur").toBe(8);
    expect(notifs.map((n) => n.an).sort()).toEqual([
      "dispo:einsatzleiter", "dispo:lohn",
      "ma:p-s62-ayse", "ma:p-s62-dorian", "ma:p-s62-erika",
      "ma:p-s62-ionut", "ma:p-s62-kadir", "ma:p-s62-marek",
    ]);
    expect(notifs.every((n) => n.typ === "anschlag_erinnerung")).toBe(true);
    expect(notifs.every((n) => n.titel === "Lesebestätigung fehlt")).toBe(true);
  });

  it("LA CLOCHE MENE A UN ECRAN QUI EXISTE : l ouvrier a son onglet, le bureau son ecran", async () => {
    const a = await aushang();
    const notifs = erinnerungNotifs(a, offeneLeser(a, await lesungen(), Q));
    const parAdresse = Object.fromEntries(notifs.map((n) => [n.an, n]));
    expect(parAdresse["ma:p-s62-kadir"].ziel).toEqual({ tab: "chat" });
    expect(parAdresse["dispo:lohn"].ziel,
      "une relance de bureau ne renvoie plus vers un onglet d ouvrier").toEqual({ view: "msgs" });
  });

  it("L ID EST DETERMINISTE : un second rappel REMPLACE le premier, il n empile pas", async () => {
    const a = await aushang();
    const un = erinnerungNotifs(a, offeneLeser(a, await lesungen(), Q));
    const deux = erinnerungNotifs(a, offeneLeser(a, await lesungen(), Q));
    expect(un.map((n) => n.id)).toEqual(deux.map((n) => n.id));
    expect(new Set(un.map((n) => n.id)).size, "un id par personne, aucun doublon").toBe(8);
    expect(un.find((n) => n.an === "dispo:lohn").id)
      .toBe("anschlag_erinnerung:" + a.id + ":dispo:lohn");
  });
});

// ------------------------------------------------------------
//  ③ UNE SIGNATURE DE BUREAU RETIRE SON PORTEUR DE LA RELANCE
// ------------------------------------------------------------
describe("S62 ③ · qui a signe ne se fait plus rappeler", () => {
  it("Nina signe (`d:nina`) : sept restent, et ce n est plus l Einsatzleitung", async () => {
    const a = await aushang();
    await anschlaegeRepository.alsGelesen({ id: a.id, leserId: "d:nina" });
    const offen = offeneLeser(a, await lesungen(), Q);
    expect(offen.length).toBe(7);
    expect(offen.map((p) => p.an)).not.toContain("dispo:einsatzleiter");
    expect(offen.map((p) => p.an), "sa voisine du Lohn, elle, doit toujours lire")
      .toContain("dispo:lohn");
    expect(erinnerungNotifs(a, offen).map((n) => n.an)).not.toContain("dispo:einsatzleiter");
  });

  it("…et le rapport du n°54 ne s en trouve pas melange : deux colonnes, toujours", async () => {
    const a = await aushang();
    await anschlaegeRepository.alsGelesen({ id: a.id, leserId: "d:nina" });
    await anschlaegeRepository.alsGelesen({ id: a.id, leserId: "p-s62-kadir" });
    const b = lesungenBilanz(await lesungen(), a.id, 6, a);
    expect(b.gelesen, "un seul ouvrier a signe").toBe(1);
    expect(b.dispo, "un seul profil de bureau a signe").toBe(1);
    expect(offeneLeser(a, await lesungen(), Q).length, "huit moins deux").toBe(6);
  });

  it("UNE LECTURE ANCIENNE (`drole:<role>`) compte aussi — elle n a pas ete detruite", async () => {
    const a = await aushang();
    await anschlaegeRepository.alsGelesen({ id: a.id, leserId: "drole:lohn" });
    expect(offeneLeser(a, await lesungen(), Q).map((p) => p.an)).not.toContain("dispo:lohn");
  });

  it("S72 TIENT ENCORE : le fond change, la signature du bureau redevient caduque", async () => {
    const a = await aushang();
    await anschlaegeRepository.alsGelesen({ id: a.id, leserId: "d:nina" });
    const r = await anschlaegeRepository.aendern({
      id: a.id, text: "Verlegt auf den 23.09.2026",
      von: "Nina Brandt", vonRolle: "einsatzleiter", grund: "Datum korrigiert",
    });
    const offen = offeneLeser(r.anschlag, await lesungen(), Q);
    expect(offen.length, "les huit doivent relire").toBe(8);
    expect(offen.map((p) => p.an), "y compris celle qui avait signe l ancien texte")
      .toContain("dispo:einsatzleiter");
  });
});

// ------------------------------------------------------------
//  ④ AUCUNE RELANCE NE PART VERS UN PROFIL QUE L AVIS NE VISE PAS
// ------------------------------------------------------------
describe("S62 ④ · la regle du QUI EST VISE n a pas bouge d un mot", () => {
  it("UN AVIS AU SEUL LOHN ne relance que le Lohn — ni l Einsatzleitung, ni un ouvrier", async () => {
    const a = await aushang(["lohn"], "Nur fuer die Lohnbuchhaltung");
    const offen = offeneLeser(a, await lesungen(), Q);
    expect(offen.map((p) => p.an)).toEqual(["dispo:lohn"]);
    expect(erinnerungNotifs(a, offen).map((n) => n.an)).toEqual(["dispo:lohn"]);
  });

  it("UN AVIS AUX SEULS MITARBEITER ne reveille aucun bureau", async () => {
    const a = await aushang("mitarbeiter", "Nur fuer die Baustelle");
    const offen = offeneLeser(a, await lesungen(), Q);
    expect(offen.length).toBe(6);
    expect(offen.some((p) => p.art === "dispo"), "le bureau n est pas vise, donc pas relance").toBe(false);
  });

  it("UN AVIS AUX SEULS SAKRAS ne vise personne ici — et ne relance donc personne", async () => {
    const a = await aushang(["sakra"], "Nur fuer Sakras");
    const offen = offeneLeser(a, await lesungen(), Q);
    expect(offen).toEqual([]);
    expect(erinnerungNotifs(a, offen)).toEqual([]);
  });

  it("SANS PROFIL DE BUREAU DECLARE, rien ne s invente : six et six", async () => {
    const a = await aushang();
    const offen = offeneLeser(a, await lesungen(), { mitarbeiter: MA, droles: [] });
    expect(offen.length).toBe(6);
    expect(erinnerungNotifs(a, offen).length).toBe(6);
  });
});

// ------------------------------------------------------------
//  ⑤ L ECRAN — LE CHIFFRE AFFICHE EST CELUI QUE LE BOUTON RELANCE
// ------------------------------------------------------------
describe("S62 ⑤ · le Schwarzes Brett dit huit, et nomme les deux populations", () => {
  it("« 8 ohne Lesebestätigung », le bouton de rappel, et les deux noms", async () => {
    const a = await aushang();
    stand.liste = [a];
    stand.offen = offeneLeser(a, await lesungen(), Q);
    const html = renderToStaticMarkup(
      <SchwarzesBrett leser={{ istDispo: true, drole: "einsatzleiter", id: "d:nina", name: "Nina Brandt" }}
        darfVerwalten gesamtMitarbeiter={6} empfaengerQuellen={Q} />);
    expect(html, "le denominateur du rappel").toContain("8 ");
    expect(html).toContain("ohne Lesebestätigung");
    expect(html).toContain("Erinnern");
  });

  it("les noms deplies portent l ouvrier ET le libelle du bureau", async () => {
    const a = await aushang();
    stand.liste = [a];
    stand.offen = offeneLeser(a, await lesungen(), Q);
    //  Le panneau des noms ne s ouvre qu au clic ; sa composition est donc
    //  mesuree la ou elle est decidee — la meme liste que l ecran deplie.
    const noms = stand.offen.map((p) => p.name);
    expect(noms).toContain("Kadir Yildiz");
    expect(noms, "un profil de bureau se nomme par son metier, pas par un id")
      .toContain("Einsatzleitung");
    expect(noms).toContain("Lohnbuchhaltung");
  });
});
