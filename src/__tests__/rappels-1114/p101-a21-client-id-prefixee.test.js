// ============================================================
//  P3 P101 (part CLIENT de P2 A21) · couloir RAPPELS, 14.11.2026 —
//  L'ID D'UNE ENTRÉE DU CHAT D'ÉQUIPE COMMENCE PAR L'ID DU COMPTE.
//
//  LE DÉFAUT, DIT PAR LE SERVEUR LUI-MÊME. La migration 20261113433740
//  (A21, A.mig) pose un déclencheur BEFORE INSERT sur
//  `team_gruppen_nachrichten` : sous `read_from["chat:teamchat_id_drossel"]
//  = "an"`, un id qui ne commence pas par `auth.uid()::text` est refusé
//  (42501, « die Nachrichten-Id muss mit der Konto-Id beginnen »), et plus de
//  N envois par minute aussi. Son en-tête nomme la part qui reste :
//    « RESTE AU CLIENT (avant l'allumage) : gruppen.js neueGruppenNachrichtId
//      doit préfixer l'id par l'id du compte (« <uuid>_<temps>_<hasard> »,
//      ≤ 80 signes) ; sans cela, AN refuse tous les envois du chat d'équipe. »
//  L'id d'aujourd'hui est « g_<temps>_<hasard> » dans un espace COMMUN à tous
//  les groupes : c'est la clause ⑤ qui le montre, en passant la forme
//  d'aujourd'hui dans la règle du serveur, écrite ici mot pour mot.
//
//  CE QUE CE BANC TIENT, ET CE QU'IL NE PEUT PAS TENIR. Il tient la forme de
//  l'id, les deux états de l'interrupteur, et le cas « aucune session ». Il ne
//  joue AUCUN serveur : la limite de débit (20 envois par minute) est entière
//  au serveur, et rien côté client ne doit la deviner.
//
//  SOUS AUS, LA FORME D'AUJOURD'HUI MOT POUR MOT. C'est la clause ①, et elle
//  n'est pas une politesse : les ids DÉJÀ en base commencent par « g_ », et
//  un client qui préfixerait sans que le serveur l'attende enverrait des ids
//  d'une autre forme pour rien. L'interrupteur est AUS aujourd'hui (la clé est
//  absente de read_from) : l'écran ne change donc pas d'un signe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { neueGruppenNachrichtId, TEAMCHAT_ID_SCHALTER, GRUPPE_NACHRICHT_ID_MAX }
  from "../../modules/chat/gruppen.js";

const UID = "7c9e6679-7425-40de-944b-e07fc1f90ae7";   // un uuid de décor, aucun compte réel
/** La règle du serveur, mot pour mot : left(id, length(uid)) is distinct from uid → 42501. */
const serveurAccepte = (id, uid) => String(id).slice(0, String(uid).length) === String(uid);

describe("P101 ① sous AUS, l'id est celui d'aujourd'hui, au signe près", () => {
  it("la forme est « g_<temps en base 36>_<huit signes> »", () => {
    for (let i = 0; i < 50; i++)
      expect(neueGruppenNachrichtId({ an: false })).toMatch(/^g_[0-9a-z]+_[0-9a-z]{8}$/);
  });

  it("l'id d'un compte connecté ne change PAS tant que l'interrupteur est AUS", () => {
    // Le compte est là, l'interrupteur non : les ids déjà en base gardent leur forme.
    const id = neueGruppenNachrichtId({ an: false, konto: UID });
    expect(id.startsWith("g_")).toBe(true);
    expect(id.startsWith(UID)).toBe(false);
  });

  it("deux appels ne rendent jamais le même id", () => {
    const vus = new Set();
    for (let i = 0; i < 200; i++) vus.add(neueGruppenNachrichtId({ an: false }));
    expect(vus.size).toBe(200);
  });
});

describe("P101 ② sous EIN, l'id commence par l'id du compte — la règle du serveur", () => {
  it("l'id est « <uuid>_<temps>_<hasard> », et le serveur l'accepte", () => {
    const id = neueGruppenNachrichtId({ an: true, konto: UID });
    expect(id).toMatch(new RegExp("^" + UID + "_[0-9a-z]+_[0-9a-z]{8}$"));
    expect(serveurAccepte(id, UID), id).toBe(true);
  });

  it("il tient dans les 80 signes que la colonne permet", () => {
    expect(GRUPPE_NACHRICHT_ID_MAX).toBe(80);
    for (let i = 0; i < 50; i++) {
      const id = neueGruppenNachrichtId({ an: true, konto: UID });
      expect(id.length, id).toBeLessThanOrEqual(GRUPPE_NACHRICHT_ID_MAX);
    }
  });

  it("deux appels d'un même compte restent deux ids — le préfixe n'écrase pas le hasard", () => {
    const vus = new Set();
    for (let i = 0; i < 200; i++) vus.add(neueGruppenNachrichtId({ an: true, konto: UID }));
    expect(vus.size).toBe(200);
  });

  it("l'id d'un AUTRE compte n'est pas accepté pour le mien : l'espace n'est plus commun", () => {
    const autre = "11111111-2222-3333-4444-555555555555";
    const id = neueGruppenNachrichtId({ an: true, konto: autre });
    expect(serveurAccepte(id, autre)).toBe(true);
    expect(serveurAccepte(id, UID), "un membre ne peut plus occuper d'avance l'id d'un autre").toBe(false);
  });
});

describe("P101 ③ sous EIN sans session, on n'invente aucun préfixe", () => {
  it("aucun compte connu : la forme d'aujourd'hui, comme le serveur quand auth.uid() est null", () => {
    // Le déclencheur rend `new` sans juger quand auth.uid() est null (ⓑ de la
    // migration) : un id « g_… » n'est donc refusé nulle part, et fabriquer
    // « null_… » ou « undefined_… » serait écrire un faux compte dans la clé.
    for (const konto of [null, undefined, "", 0, false])
      expect(neueGruppenNachrichtId({ an: true, konto }), String(konto)).toMatch(/^g_[0-9a-z]+_[0-9a-z]{8}$/);
  });
});

describe("P101 ④ l'interrupteur et la clé sont ceux de la migration, pas des voisins", () => {
  const SRC = readFileSync(new URL("../../modules/chat/gruppen.js", import.meta.url), "utf8");

  it("la clé est « chat:teamchat_id_drossel », celle du serveur", () => {
    expect(TEAMCHAT_ID_SCHALTER).toBe("chat:teamchat_id_drossel");
  });

  it("elle est déclarée UNE fois, lue par schalterAn, et par rien d'autre", () => {
    const code = SRC.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect((code.match(/"chat:teamchat_id_drossel"/g) || []).length).toBe(1);
    expect(code).toMatch(/schalterAn\(TEAMCHAT_ID_SCHALTER\)/);
  });

  it("le module ne lit ni n'écrit la limite de débit : elle est entière au serveur", () => {
    const code = SRC.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(code).not.toMatch(/teamchat_drossel_max|edge_drossel/);
  });
});

describe("P101 ⑤ TÉMOIN : la forme d'aujourd'hui est bien refusée par la règle du serveur", () => {
  it("« g_<temps>_<hasard> » ne commence pas par l'id du compte", () => {
    // Si un jour cette clause verdit à l'envers, c'est que la forme AUS a
    // changé : on la retourne alors, on ne la supprime pas.
    expect(serveurAccepte("g_m3j7k2_ab12cd34", UID)).toBe(false);
    expect(serveurAccepte(UID + "_m3j7k2_ab12cd34", UID)).toBe(true);
  });
});
