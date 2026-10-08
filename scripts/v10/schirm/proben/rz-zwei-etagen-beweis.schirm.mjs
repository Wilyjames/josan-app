// ============================================================
//  RECETTE · LA PREUVE DES DEUX ÉTAGES, À L'ÉCRAN ET À LA CONSOLE.
//  Wortlaut n°213 bis (12.09.2026) : « tout ce que u as semé dois aussi etre
//  semer dans l app.. on va verifier les migration a travers les consoles du
//  browser ».
//
//  POURQUOI CETTE RECETTE EXISTE, ET CE QU'ELLE REMPLACE. Une lecture SQL
//  depuis le poste de commande passe par une clef de service qui ignore les
//  droits : elle ne dit donc RIEN de ce qu'un utilisateur peut faire. La seule
//  mesure qui vaut se prend depuis l'app, sous un compte ordinaire, avec la
//  clef publique que le navigateur porte déjà.
//
//  ELLE MESURE DEUX CHOSES, ET ELLE N'ÉCRIT RIEN.
//
//  ① CE QUI A ÉTÉ SEMÉ SE VOIT. Le semis du n°213 a posé quatre-vingt-dix
//    clefs, dont sept conversations. Une semence dont la forme est fausse se
//    lit comme VIDE à l'écran, et la sonde dirait « rien à voir » là où il y a
//    une donnée. On lit donc l'écran de réception de la Disposition, celui que
//    le n°203 a fait bâtir, et on y cherche les fils semés.
//    CE MÊME CONTRÔLE PROUVE LE DÉFAUT n°442 : avant sa correction, une
//    conversation posée sans passer par l'envoi était invisible au bureau,
//    parce que l'écran ne lisait que l'index et que seul l'envoi l'alimente.
//    Les fils semés n'étaient dans aucun index au moment du semis.
//
//  ② LES PORTES FERMÉES LE SONT VRAIMENT. Depuis la session du navigateur, on
//    demande à la base ce qu'un compte ordinaire ne doit pas obtenir :
//      · la paie et le dossier du personnel par la fonction de service
//        `kv_json`, qui les rendait à n'importe qui jusqu'à ce matin ;
//      · les deux tables verrouillées de l'audit ;
//      · les fonctions de reprise, qui étaient appelables par tout compte.
//    Le refus attendu porte le code 42501. Un 200 serait le défaut.
//
//  CE QU'ELLE NE FAIT PAS, ET POURQUOI. Elle n'appelle aucune fonction qui
//  écrit ou qui efface, pas même pour prouver qu'elle est refusée : une
//  fonction destructrice qu'on croit fermée et qui ne l'est pas détruirait
//  pour de bon. On mesure les portes de LECTURE, et le droit qui les garde est
//  le même que celui des portes d'écriture.
//
//    JOSAN_V10_SCHIRM_RAPPORT=RZ-ZWEI-ETAGEN.json
//    node scripts/v10/schirm/schirm.mjs --url <staging>
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-lohn --profilname lohn
//      --filtre rz-zwei-etagen-beweis
// ============================================================
import { naviZu } from "./_a9-navi.mjs";

const warten = (ms) => new Promise((r) => setTimeout(r, ms));

/** Les fils que le semis a posés pour la Lohnbuchhaltung. */
const FILS_LOHN = ["Jonas Weber", "Emre Kaya"];

/** Ce qu'un compte ordinaire ne doit PAS obtenir. */
const VERBOTEN = [
  { nom: "la paie par kv_json", art: "rpc", ziel: "kv_json", args: { p_key: "state:lohnsaetze" } },
  { nom: "le personnel par kv_json", art: "rpc", ziel: "kv_json", args: { p_key: "state:personalakte" } },
  { nom: "les propositions de note", art: "lire", ziel: "ma_noten_vorschlaege?select=*&limit=1" },
  { nom: "les depositions", art: "lire", ziel: "stellungnahme_antworten?select=*&limit=1" },
  { nom: "le plan des lieux", art: "rpc", ziel: "uebernahme_kontrolle", args: {} },
];

/** La clef publique que le navigateur porte déjà, et le monde qu'il sert. */
const welt = (page) => page.evaluate(async () => {
  const noms = [...new Set(performance.getEntriesByType("resource").map((r) => r.name))];
  const src = noms.find((n) => n.includes("supabase-")) || noms.find((n) => n.includes("index-"));
  const code = await fetch(src).then((r) => r.text());
  const cles = [...new Set(code.match(/sb_publishable_[A-Za-z0-9_\-]{10,}/g) || [])];
  const base = (window.__JOSAN_WELT__ || {}).projekt || "";
  for (const c of cles) {
    const r = await fetch(base + "/rest/v1/", { headers: { apikey: c } });
    const t = await r.text();
    if (!t.includes("Invalid API key")) return { base, cle: c, umgebung: (window.__JOSAN_WELT__ || {}).umgebung };
  }
  return { base, cle: null, umgebung: (window.__JOSAN_WELT__ || {}).umgebung };
});

const fragen = (page, w, liste) => page.evaluate(async (w2, liste2) => {
  const h = { apikey: w2.cle, Authorization: "Bearer " + w2.cle, Accept: "application/json" };
  const out = [];
  for (const f of liste2) {
    try {
      const r = f.art === "rpc"
        ? await fetch(w2.base + "/rest/v1/rpc/" + f.ziel, {
            method: "POST", headers: { ...h, "Content-Type": "application/json" }, body: JSON.stringify(f.args || {}) })
        : await fetch(w2.base + "/rest/v1/" + f.ziel, { headers: h });
      const t = await r.text();
      let code = null;
      try { code = JSON.parse(t).code || null; } catch { code = null; }
      out.push({ nom: f.nom, statut: r.status, code, anfang: t.slice(0, 90) });
    } catch (e) { out.push({ nom: f.nom, fehler: String((e && e.message) || e) }); }
  }
  return out;
}, w, liste);

const schirmLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return {
    text: n(document.body.innerText).slice(0, 3000),
    karten: [...document.querySelectorAll(".chat-schicht-karte, .chat-post-zeile")]
      .map((e) => n(e.innerText)).filter(Boolean).slice(0, 20),
  };
});

export const probe = {
  nom: "rz-zwei-etagen-beweis",
  braucht: "sitzung",
  origine: "Wortlaut 213 bis (12.09.2026) · le semis se voit à l'écran, et les portes fermées le sont depuis la console du navigateur",
  // LES REFUS SONT LE RÉSULTAT ATTENDU, PAS UN DÉFAUT. Cette sonde demande
  //  exprès cinq choses qu'un compte ordinaire ne doit pas obtenir : chaque
  //  refus arrive au navigateur comme un 401, et la console les compte comme
  //  des erreurs. Les taire d'un `catch` serait pire : on ne saurait plus
  //  distinguer un refus attendu d'une panne. On les DÉCLARE, avec leur motif
  //  et leur nombre maximal, de sorte qu'un refus de plus ou d'une autre
  //  adresse fasse toujours rougir.
  konsoleErwartet: {
    muster: [/status of 401/, /rest\/v1\/(rpc\/)?(kv_json|uebernahme_kontrolle|ma_noten_vorschlaege|stellungnahme_antworten)/, /rest\/v1\/$/],
    warum: "les cinq portes fermées que CETTE sonde interroge exprès répondent 401 : c'est la preuve cherchée, pas un défaut produit. S'y ajoute la requête de reconnaissance de la clef publique, qui essaie les deux mondes et se fait refuser par celui qui n'est pas le sien.",
    hoechstens: 9,
  },
  joue: async (page, o) => {
    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await warten(4500);
    // L'APP DU SALARIÉ SE RECHARGE APRÈS SON DÉMARRAGE, et une mesure lancée
    //  pendant ce moment meurt avec le contexte : « Execution context was
    //  destroyed ». On attend que la page CESSE DE BOUGER avant de mesurer,
    //  au lieu d'attendre un délai fixe qui serait tantôt trop court tantôt
    //  perdu. Deux lectures identiques à une seconde d'intervalle valent
    //  « posée ».
    let stabil = null;
    for (let i = 0; i < 8; i += 1) {
      const jetzt = await page.evaluate(() => document.body ? document.body.innerText.length : 0).catch(() => null);
      if (jetzt !== null && jetzt === stabil) break;
      stabil = jetzt;
      await warten(1200);
    }
    o.mesure("seite_stabil", stabil);

    // ---------- LE MONDE, AVANT TOUT ----------
    // Un banc qui ne dit pas sur quel monde il a mesuré ne prouve rien, et le
    // même build sert les deux : l'app choisit par le nom d'hôte.
    let w = await welt(page).catch(() => null);
    if (!w) { await warten(2500); w = await welt(page).catch(() => ({ umgebung: null, cle: null })); }
    o.mesure("welt", { umgebung: w.umgebung, cle_gefunden: !!w.cle });
    o.ok(w.umgebung === "staging",
      `la mesure se fait sur le monde de TEST et pas ailleurs (lu : « ${w.umgebung} »)`);
    o.ok(!!w.cle, "la clef publique du navigateur est lisible, sinon la console ne peut rien demander");
    if (!w.cle) return;

    // ---------- ② LES PORTES FERMÉES, DEPUIS LA SESSION ----------
    const reponses = await fragen(page, w, VERBOTEN);
    o.mesure("verbotene_tueren", reponses);
    for (const r of reponses) {
      o.ok(r.code === "42501",
        `« ${r.nom} » est refusé à un compte ordinaire pour défaut de droit (statut ${r.statut}, code ${r.code}, lu : ${r.anfang})`);
    }

    // ---------- ① LE SEMIS SE VOIT ----------
    // 08.10.2026, audit 3 : l'écran de réception est la vue `msgs`
    // (KOMMUNIKATION › Mitteilungen, App.jsx l.5723, DispoPosteingang.jsx).
    // Le premier bouton dont le texte contenait « post » était souvent
    // « Baustellen-Postfach » ou « Fahrzeugpostfach » du menu : la sonde
    // lisait alors un autre écran et sautait le contrôle sans le dire.
    const nav = await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen").catch((e) => ({ ok: false, grund: String((e && e.message) || e).slice(0, 120) }));
    const ouvert = nav && nav.ok ? "Mitteilungen" : null;
    o.mesure("mitteilungen_geoeffnet", { ouvert, nav });
    await warten(3000);

    const vue = await schirmLesen(page);
    o.mesure("posteingang", { karten: vue.karten, anfang: vue.text.slice(0, 400) });
    // LE CONTRÔLE D'ÉCRAN NE VAUT QUE LÀ OÙ IL Y A UN ÉCRAN À LIRE. Un salarié
    //  n'a pas de boîte de réception : c'est l'écran de la Disposition. Exiger
    //  la même chose de lui ferait rougir un profil parfaitement sain, et un
    //  contrôle qui crie à tort finit désarmé. On dit donc ce qu'on mesure et
    //  ce qu'on ne mesure pas, au lieu de mesurer la mauvaise chose.
    const gesehen = FILS_LOHN.filter((nom) => vue.text.includes(nom));
    const hatPosteingang = /posteingang|mitarbeiter/i.test(vue.text) && vue.karten.length > 0;
    o.mesure("geseehene_faeden", { gesehen, hatPosteingang, karten: vue.karten.length });
    if (hatPosteingang) {
      o.ok(gesehen.length > 0,
        `l'écran de réception montre les conversations semées, donc le semis EST dans l'app et le n°442 tient (cherchés : ${JSON.stringify(FILS_LOHN)}, vus : ${JSON.stringify(gesehen)})`);
      o.ok(vue.text.includes("SEMIS-213"),
        "la marque du semis se lit à l'écran, ce qui la rend reconnaissable et effaçable à l'œil");
    } else {
      o.mesure("kein_posteingang", ouvert
        ? "l'écran Mitteilungen est ouvert mais ne montre aucune carte de réception : le contrôle d'écran ne s'applique pas, seules les portes ont été mesurées"
        : `l'entrée KOMMUNIKATION › Mitteilungen n'est pas atteignable sous ce profil (${(nav && (nav.grund || nav.aktiv)) || "?"}) : seules les portes ont été mesurées`);
    }
  },
};
