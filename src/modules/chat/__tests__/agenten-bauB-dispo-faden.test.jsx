// ============================================================
//  RONDE ABC · CONSTRUCTION — « LA DISPOSITION RÉPOND SUR LE FIL DU
//  CHANTIER » (liste A ①, S61) + « useMaSchichten : brancher ou retirer »
//  (liste B).
//
//  CE QUI ÉTAIT MESURÉ. Le chat par Baustelle n'existait que d'un côté :
//  `MaChatSchichten.jsx` ouvre le fil pour le salarié, et AUCUN écran ne
//  l'ouvrait pour l'einsatzleiter, le material ou le teamleiter. Une question
//  posée depuis le chantier n'avait pas de réponse écrite — seulement un coup
//  de téléphone que rien ne trace.
//
//  Les portes sont jouées sur le magasin en mémoire (MEM), le journal est
//  relu par `verlaufListe`, la cloche par `notificationsRepository.list`, et
//  les deux écrans sont rendus par react-dom/server.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { chatRepository, CHAT_KONV_KEY } from "../repository.js";
import { wochenFaeden, darfDispoChatSchreiben, maBaustellen, maSchichten,
  baustelleKonvId } from "../logic.js";
import { notificationsRepository } from "../../notifications/repository.js";
// RE-VISEE T11 : la clause ② lit la matrice elle-meme, pour montrer que le fil
// se deduit de `material` SEUL — `plan` restant ferme au Teamleiter.
import { darfSchreiben } from "../../../lib/roles.js";

// ------------------------------------------------------------
//  Une semaine à VENIR (fil vivant) et une semaine PASSÉE (fil archivé),
//  bâties à partir d'aujourd'hui : le banc ne vieillit pas.
// ------------------------------------------------------------
const p2 = (n) => String(n).padStart(2, "0");
function wochenTag(montag) {
  const so = new Date(montag); so.setDate(so.getDate() + 6);
  return `${p2(montag.getDate())}.${p2(montag.getMonth() + 1)}`
    + `-${p2(so.getDate())}.${p2(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
}
function baueWoche(montag, namen = ["Dorian Hellmann", "Erika Bauer"]) {
  const tage = [0, 1, 2];
  const days = [];
  for (let d = 0; d < 7; d++) days.push(tage.includes(d) ? { uhrzeit: "07:00-16:00", kunde: "Kunde A" } : {});
  return {
    tag: wochenTag(montag), monday: montag,
    blocks: [{
      titles: ["Musterstraße 1"], addr: "Musterstraße 1", days,
      pers: namen.map((name) => ({
        perDay: [0, 1, 2, 3, 4, 5, 6].map((d) => (tage.includes(d) ? { gemeldet: name, funktion: "Monteur" } : {})),
      })),
    }],
  };
}
const inTagen = (n) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + n); return d; };

const WOCHE = baueWoche(inTagen(2));       // le dernier jour est demain+ → fil vivant
const ALT = baueWoche(inTagen(-30));       // toutes les journées sont passées → archivé
const DATA = { weeks: [WOCHE, ALT],
  stammdaten: { mitarbeiter: [
    { id: "dorian-hellmann", name: "Dorian Hellmann" },
    { id: "erika-bauer", name: "Erika Bauer" },
  ] } };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  setVerlaufAkteur({ name: "Sabine Einsatz", rolle: "einsatzleiter" });
});

const gesendete = async () => (await verlaufListe("chat")).filter((e) => e.aktion === "nachricht_gesendet");
const nachrichten = async (konvId) => ((await sGet(CHAT_KONV_KEY(konvId), { messages: [] })).messages || []);

// ------------------------------------------------------------
//  ① LA CLÉ DE FIL — celle du Mitarbeiter, PAS UNE SECONDE.
// ------------------------------------------------------------
describe("CHAT · ABC ① — le fil Dispo est le fil du Mitarbeiter", () => {
  it("wochenFaeden rend EXACTEMENT la clé que maBaustellen ouvre", () => {
    const [f] = wochenFaeden(WOCHE);
    const [b] = maBaustellen(DATA, "Dorian Hellmann");
    expect(f.id).toBe(b.id);
    // 12.10.2026 · n°485 (constat VT2609 n°27) — UN FIL PAR (SEMAINE,
    // CHANTIER). La règle n'est plus « par block » : deux Kästen du même nom
    // dans la même semaine partagent le fil du plus petit index, et c'est tout
    // le correctif du n°27 (deux coéquipiers qui ne se voyaient pas). Ce cas-ci
    // garde ce qu'il a toujours gardé — la Dispo et le Mitarbeiter ouvrent la
    // MÊME clef — et sa semaine n'a qu'un Kasten, donc le canonique est le 0.
    // Le regroupement lui-même est mesuré par
    // `src/modules/chat/__tests__/n485-ein-faden-pro-baustelle.test.js`.
    expect(f.id, "un fil par (semaine, chantier) — ici un seul Kasten, donc le 0")
      .toBe(baustelleKonvId(WOCHE.tag, 0));
  });

  it("elle rend TOUTE l'équipe — personne n'y est « moi »", () => {
    const [f] = wochenFaeden(WOCHE);
    expect(f.team.map((m) => m.name)).toEqual(["Dorian Hellmann", "Erika Bauer"]);
    // …là où la vue du salarié retire le lecteur de sa propre liste.
    expect(maBaustellen(DATA, "Dorian Hellmann")[0].teamOhneMich.map((m) => m.name))
      .toEqual(["Erika Bauer"]);
    expect(f.anzahlTage).toBe(3);
    expect(f.wochentage.length).toBe(3);
  });

  it("un chantier terminé est ARCHIVÉ des deux côtés, jamais d'un seul", () => {
    expect(wochenFaeden(ALT)[0].archiviert).toBe(true);
    expect(wochenFaeden(WOCHE)[0].archiviert).toBe(false);
  });

  it("une semaine sans personne planifié ne fabrique pas de fil fantôme", () => {
    expect(wochenFaeden({ tag: "01.01-07.01.27", monday: new Date(2027, 0, 1), blocks: [] })).toEqual([]);
    expect(wochenFaeden(null)).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ② LE DROIT — il vient de la matrice, et la porte le tient.
// ------------------------------------------------------------
describe("CHAT · ABC ② — qui écrit depuis la Disposition", () => {
  it("les profils nommés écrivent, la Geschäftsführung aussi", () => {
    for (const r of ["einsatzleiter", "material", "master", "chefin"])
      expect(darfDispoChatSchreiben(r), r).toBe(true);
  });

  // 24.10.2026, RE-VISEE T11 (Q1 du lot t10) : `material` est RENDU au Teamleiter
  // (roles.js l.930 — le Wortlaut du 19.07 le NOMME titulaire du geste, et un ordre
  // nomme bat la regle generale du 24.10). Clause re-visee 1:1.
  //
  // LA CONSEQUENCE DERIVEE SE RENVERSE, ET C EST MESURE. Ce droit n a pas de
  // domaine a lui : `darfDispoChatSchreiben` (logic.js l.419-423) le deduit de
  // l UNION de `DISPO_CHAT_BEREICHE` = ["plan", "material"] (l.417) — un
  // `.some`, pas un `.every`. Le hotfix du 24.10 lui retirait LES DEUX, et le
  // fil se fermait ; la re-visee lui rend `material`, donc UN des deux suffit
  // et le fil SE ROUVRE. On ne pose rien ici pour le refermer : il faudrait
  // soit passer l union en intersection (le profil `material`, qui n a PAS
  // `plan`, perdrait son propre fil), soit nommer le Teamleiter en exception
  // dans ce fichier — la seconde autorite sur la meme question que logic.js
  // l.401-407 interdit depuis le n°319, et contre le Wortlaut qui NOMME les
  // trois profils du fil (einsatzleiter, material, teamleiter). Le fil suit
  // donc la matrice, comme le fichier le dit. Porte a la coordination.
  it("le Teamleiter RETROUVE le fil de chantier — droit DERIVE de plan+material (union)", () => {
    expect(darfDispoChatSchreiben("teamleiter")).toBe(true);
    // ...par `material` SEUL : `plan` lui reste ferme, et un seul des deux suffit
    expect(darfSchreiben("material", "teamleiter")).toBe(true);
    expect(darfSchreiben("plan", "teamleiter")).toBe(false);
    // et il le reperd des que l Administrateur decoche les DEUX Bereiche
    expect(darfDispoChatSchreiben("teamleiter",
      { plan: ["master"], material: ["master"] })).toBe(false);
  });

  it("les autres ne écrivent PAS — et « aucun rôle » n'est pas un droit", () => {
    for (const r of ["lohn", "verwaltung", "statistiker", "mitarbeiter"])
      expect(darfDispoChatSchreiben(r), r).toBe(false);
    expect(darfDispoChatSchreiben(null)).toBe(false);
    expect(darfDispoChatSchreiben(undefined)).toBe(false);
  });

  it("LE DROIT SE RÈGLE : une surcharge de la matrice ferme la porte", () => {
    const rechte = { plan: ["master", "chefin"], material: ["master", "chefin"] };
    expect(darfDispoChatSchreiben("einsatzleiter", rechte)).toBe(false);
    expect(darfDispoChatSchreiben("master", rechte)).toBe(true);
  });

  it("LA PORTE REFUSE le profil sans droit — et n'écrit RIEN", async () => {
    const konvId = wochenFaeden(WOCHE)[0].id;
    const r = await chatRepository.dispoSenden(konvId, { text: "Zufahrt Ostseite", vonName: "Lohn" },
      { drole: "lohn" });
    expect(r).toEqual({ verboten: "keinRecht" });
    expect(await nachrichten(konvId), "un refus ne pose pas de message").toEqual([]);
    expect(await gesendete(), "ni une ligne de journal").toEqual([]);
  });

  it("LA PORTE REFUSE aussi quand la surcharge retire le droit à l'écran ouvert", async () => {
    const konvId = wochenFaeden(WOCHE)[0].id;
    const r = await chatRepository.dispoSenden(konvId, { text: "…" },
      { drole: "einsatzleiter", schreibRechte: { plan: ["master"], material: ["master"] } });
    expect(r).toEqual({ verboten: "keinRecht" });
    expect(await nachrichten(konvId)).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ③ L'ÉCRITURE — le message, la trace, la cloche.
// ------------------------------------------------------------
describe("CHAT · ABC ③ — la Disposition écrit sur le fil", () => {
  const schreibe = async (konvId, opt = {}) => chatRepository.dispoSenden(konvId,
    { text: "Schranke ist ab morgen zu — bitte Ostseite nehmen.", vonId: "sabine",
      vonName: "Sabine Einsatz", baustelle: "Musterstraße 1" },
    { drole: "einsatzleiter",
      empfaenger: [{ id: "dorian-hellmann" }, { id: "erika-bauer" }], ...opt });

  it("LE MESSAGE ARRIVE DANS LE FIL QUE LE SALARIÉ OUVRE", async () => {
    const konvId = wochenFaeden(WOCHE)[0].id;
    const r = await schreibe(konvId);
    expect(r.msg).toBeTruthy();
    const [m] = await nachrichten(konvId);
    expect(m.text).toContain("Ostseite");
    expect(m.vonName).toBe("Sabine Einsatz");
    expect(m.vonRolle, "on sait que c'est le bureau qui parle").toBe("einsatzleiter");
    // …et c'est bien le fil du Mitarbeiter, pas un second.
    expect(konvId).toBe(maBaustellen(DATA, "Dorian Hellmann")[0].id);
  });

  it("LA TRACE (n°158) nomme qui a parlé, dans quel fil, et à quel titre", async () => {
    const konvId = wochenFaeden(WOCHE)[0].id;
    await schreibe(konvId);
    const [e] = await gesendete();
    expect(e.ref).toBe(konvId);
    expect(e.akteur).toBe("Sabine Einsatz");
    expect(e.rolle).toBe("einsatzleiter");
    expect(e.details.konvId).toBe(konvId);
    expect(e.details.vonRolle).toBe("einsatzleiter");
    // LE TEXTE NE VA PAS AU JOURNAL (doctrine du module) : le fait, oui.
    expect(JSON.stringify(e)).not.toContain("Ostseite");
    expect(e.details.zeichen).toBeGreaterThan(0);
  });

  // ------------------------------------------------------------
  //  04.09.2026 (20 h 05) — CE BANC A ÉTÉ RÉÉCRIT, ET IL FAUT DIRE POURQUOI.
  //
  //  Il tenait deux affirmations qui ne sont plus la règle de la maison :
  //   · `typ:'chat_dispo'`, `titel:"Neue Nachricht von der Disposition"` — le
  //     payload était écrit à la main dans `dispoSenden`, en
  //     `prioritaet:'normal'` (un niveau qui n'existe pas : `istOffen` le
  //     lisait « ne bloque jamais », donc AUCUN badge ne bougeait). C'est
  //     exactement ce que Wilfrid a mesuré à l'écran le 04.09 à 20 h 05.
  //   · « un avis par fil, pas dix » — l'id était (fil × personne), donc le
  //     second message ÉCRASAIT le premier, y compris quand personne ne
  //     l'avait lu. L'ordre du 04.09 tranche l'inverse : un message = une
  //     cloche, l'id est (message × personne). Ce qui ne doit pas doubler,
  //     c'est le MÊME message — et le rejeu (même `sendeSchluessel`, donc même
  //     id de message) est vérifié plus bas.
  // ------------------------------------------------------------
  it("LA CLOCHE part à l'équipe ET au bureau, une fois par personne", async () => {
    const konvId = wochenFaeden(WOCHE)[0].id;
    await schreibe(konvId);
    const boite = (await notificationsRepository.list({ art: "ma", id: "dorian-hellmann" }))
      .filter((n) => n.typ === "chat_nachricht");
    expect(boite).toHaveLength(1);
    expect(boite[0].titel).toBe("Neue Nachricht: Musterstraße 1");
    expect(boite[0].prioritaet, "sinon aucun badge ne bouge").toBe("wichtig");
    expect(boite[0].ziel).toEqual({ tab: "chat" });
    expect((await notificationsRepository.list({ art: "ma", id: "erika-bauer" }))
      .filter((n) => n.typ === "chat_nachricht")).toHaveLength(1);
    // …et les AUTRES profils du bureau l'apprennent aussi — jamais l'émetteur.
    const teamleitung = (await notificationsRepository.list({ art: "dispo", drole: "teamleiter" }))
      .filter((n) => n.typ === "chat_nachricht");
    expect(teamleitung).toHaveLength(1);
    expect(teamleitung[0].ziel).toEqual({ view: "msgs", konvId });
    expect((await notificationsRepository.list({ art: "dispo", drole: "einsatzleiter" }))
      .filter((n) => n.typ === "chat_nachricht"), "jamais à l'émetteur").toHaveLength(0);
  });

  it("UN MESSAGE VIDE ne part pas, et n'invente pas de cloche", async () => {
    const konvId = wochenFaeden(WOCHE)[0].id;
    const r = await chatRepository.dispoSenden(konvId, { text: "   " }, { drole: "einsatzleiter" });
    expect(r).toEqual({ leer: true });
    expect(await nachrichten(konvId)).toEqual([]);
  });

  it("LE REJEU APRÈS COUPURE ne pose pas un second message", async () => {
    const konvId = wochenFaeden(WOCHE)[0].id;
    const msg = { text: "Treffpunkt 05:30", vonId: "sabine", vonName: "Sabine Einsatz",
      sendeSchluessel: "s_abc_einmal" };
    await chatRepository.dispoSenden(konvId, msg, { drole: "einsatzleiter" });
    const zweite = await chatRepository.dispoSenden(konvId, msg, { drole: "einsatzleiter" });
    expect(zweite.doppelt).toBe(true);
    expect(await nachrichten(konvId)).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ④ LE FIL FERMÉ — et ce que le mois clos y ajoute (rien, et on le dit).
// ------------------------------------------------------------
describe("CHAT · ABC ④ — un chantier terminé ne se réécrit pas", () => {
  it("LA DISPOSITION N'A AUCUN PRIVILÈGE sur un fil archivé", async () => {
    const konvId = wochenFaeden(ALT)[0].id;
    const r = await chatRepository.dispoSenden(konvId, { text: "zu spät", vonName: "Sabine Einsatz" },
      { drole: "master" });
    expect(r).toEqual({ verboten: "archiviert" });
    expect(await nachrichten(konvId)).toEqual([]);
    expect(await gesendete()).toEqual([]);
  });

  it("LE VERROU DU MOIS CLOS n'a rien à ajouter ICI — et c'est démontré, pas supposé", async () => {
    // Un jour d'un mois CLOS est forcément un jour PASSÉ ; un fil dont la
    // dernière journée est passée est déjà refusé ci-dessus. Le verrou du
    // mois serait donc, sur ce fil, une seconde porte plus LARGE que celle
    // qui tient déjà — et un message de chat ne rouvre aucun chiffre payé.
    const alt = wochenFaeden(ALT)[0];
    expect(alt.bis.getTime()).toBeLessThan(Date.now());
    expect(alt.archiviert).toBe(true);
    const heutigeWoche = wochenFaeden(WOCHE)[0];
    expect(heutigeWoche.bis.getTime(), "seul un fil à venir reste ouvert")
      .toBeGreaterThanOrEqual(new Date().setHours(0, 0, 0, 0));
  });
});

// ------------------------------------------------------------
//  LE RENDU — le bouton existe POUR CELUI QUI A LE DROIT, et pour lui seul.
// ------------------------------------------------------------
const konvMock = {
  list: [{ id: "m1", text: "Zufahrt ist die Ostseite", vonName: "Erika Bauer", vonId: "erika-bauer",
    ts: new Date().toISOString(), gelesenVon: [] }],
  laedt: false, fehler: null, refresh: () => {}, senden: async () => ({}),
  alsGelesen: async () => {}, bearbeiten: async () => ({}), zuruecknehmen: async () => ({}),
  alsUngelesen: async () => ({}),
};
const maSchichtenSpion = vi.fn((data, name) => maSchichten(data, name));
vi.mock("../hooks.js", async () => {
  const echt = await vi.importActual("../logic.js");
  return {
    useKonversation: () => konvMock,
    useSchichtUnread: () => ({}),
    useMaBaustellen: (data, name) => echt.maBaustellen(data, name),
    useMaSchichten: (...a) => maSchichtenSpion(...a),
    // 12.09.2026 : l'écran lit aussi les fils d'Abteilung (n°440). Ce banc-ci
    // mesure les JOURS du fil de chantier : il rend une liste vide, et dit
    // pourquoi plutôt que de laisser le mock diverger en silence.
    useMeineAbteilungsFaeden: () => [],
    useAbteilungPosteingang: () => [],
    chatBilanz: echt.chatBilanz,
  };
});

const { default: DispoChatFaeden } = await import("../components/DispoChatFaeden.jsx");
const { default: MaChatSchichten } = await import("../components/MaChatSchichten.jsx");

describe("CHAT · ABC — le rendu de l'écran Dispo", () => {
  const props = { data: DATA, week: WOCHE, me: { id: "sabine", name: "Sabine Einsatz" } };

  it("SANS LE DROIT : la liste se lit, la zone d'écriture ne se monte pas", () => {
    const html = renderToStaticMarkup(<DispoChatFaeden {...props} drole="lohn" />);
    expect(html).toContain("Musterstraße 1");
    expect(html, "aucun champ de saisie pour qui n'écrit pas").not.toContain("chat-ta");
    expect(html).toContain("fehlt dir das Recht");
  });

  it("AVEC LE DROIT : la liste des fils de la semaine, avec l'équipe", () => {
    const html = renderToStaticMarkup(<DispoChatFaeden {...props} drole="einsatzleiter" />);
    expect(html).toContain("Musterstraße 1");
    expect(html).toContain("Dorian");
    expect(html).toContain("Erika");
    expect(html).not.toContain("fehlt dir das Recht");
  });

  it("UNE SEMAINE VIDE le dit, au lieu d'une liste blanche", () => {
    const html = renderToStaticMarkup(
      <DispoChatFaeden {...props} week={{ tag: "01.01-07.01.27", monday: new Date(2027, 0, 1), blocks: [] }}
        drole="einsatzleiter" />);
    expect(html).toContain("niemand eingeplant");
  });
});

describe("CHAT · ABC — `useMaSchichten` a désormais un appelant (liste B)", () => {
  it("MaChatSchichten l'APPELLE, et l'écran nomme les JOURS du fil", () => {
    maSchichtenSpion.mockClear();
    const html = renderToStaticMarkup(
      <MaChatSchichten data={DATA} name="Dorian Hellmann" me={{ id: "dorian-hellmann" }} />);
    expect(maSchichtenSpion, "le hook n'est plus une porte sans appelant").toHaveBeenCalled();
    expect(maSchichtenSpion.mock.calls[0][1]).toBe("Dorian Hellmann");
    expect(html).toContain("Musterstraße 1");
    // Deux semaines au plan → DEUX cartes de fil (une par Baustelle-semaine),
    // et six journées au total : trois par carte, nommées.
    expect(maBaustellen(DATA, "Dorian Hellmann")).toHaveLength(2);
    expect(maSchichten(DATA, "Dorian Hellmann")).toHaveLength(6);
    expect(html).toContain("chat-tage-liste");
    for (const t of maSchichten(DATA, "Dorian Hellmann"))
      expect(html, "chaque journée du fil est nommée").toContain(t.wochentag);
  });
});
