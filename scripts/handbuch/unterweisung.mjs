// ============================================================
//  Unterweisungen Josan Cockpit — construction.
//    node scripts/handbuch/unterweisung.mjs            (les seize)
//    node scripts/handbuch/unterweisung.mjs mitarbeiter (un seul)
//
//  Une Unterweisung par profil (seize), en allemand. Sortie :
//    docs/handbuch/unterweisung-<profil>.html
//    docs/handbuch/unterweisungen.html  (le sommaire des seize)
//
//  POURQUOI UN BATIMENT A PART, ET PAS UNE NOTICE DE PLUS. La notice
//  explique tout ce que l'application sait faire ; l'Unterweisung dit ce
//  qu'un homme DOIT faire, dans quel delai, et ce qu'un manquement coute.
//  Elle se signe et se date. Les seize sections d'une notice ne conviennent
//  pas : il faut un ordre court, des delais en tableau, des questions de
//  comprehension et une feuille de signatures.
//
//  La structure est IMPOSEE par ce fichier, jamais par la discipline de
//  celui qui redige : chaque profil fournit des donnees, le rendu est le
//  meme pour les seize. C'est ce qui garantit qu'aucun document n'oublie
//  ses delais ni son Nachweis.
// ============================================================
import { writeFileSync, mkdirSync, existsSync, copyFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  META, LIB, page, cover, sec, tableau, p, lead, pts, check, att, ok, info, bq,
  t, setLangue, bilderFehlen,
} from "./gabarit.mjs";
import { PROFILE_UNTERWEISUNG } from "./inhalt/unterweisung/register.mjs";
import { FERN_TEILNEHMER_FIKTIV } from "./inhalt/unterweisung/teilnehmer.mjs";
import { GEMEINSAM, HAUS, FRISTEN_STANDARD } from "./inhalt/unterweisung/gemeinsam.mjs";

setLangue("de");

// Le gabarit dit « Handbuch » partout : ici le document n'est pas un manuel,
// et le mot compte sur une piece qui se signe.
LIB.de.couvNotice = "Unterweisung";
LIB.de.piedNotice = "Unterweisung";
LIB.de.navToutes = "Alle Unterweisungen";
LIB.de.navGenerale = "Handbücher";

// La couverture porte la version du document, pas celle des notices.
META.notice = "1.0";
META.standDe = "September 2026";
META.standLangDe = "10. September 2026";
META.commit = process.env.JOSAN_COMMIT || "4a65a72a";

const ICI = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(ICI, "../../docs/handbuch");
mkdirSync(resolve(OUT, "bilder"), { recursive: true });
const logoSrc = resolve(ICI, "../../public/logo.png");
if (existsSync(logoSrc)) copyFileSync(logoSrc, resolve(OUT, "bilder/logo.png"));

const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ============================================================
   RENDU PROPRE A L'UNTERWEISUNG
   ============================================================ */

// Les captures du telephone font 430 x 900 : posees pleine largeur elles
// occuperaient trois pages. Elles vivent donc dans une grille qui les
// serre, et l'impression leur donne une hauteur maximale. Les captures de
// la Disposition, elles, sont larges : elles gardent la pleine largeur.
const STIL = `<style>
.uw-tel{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px;margin:16px 0 20px}
.uw-tel figure{margin:0;background:var(--card);border:1px solid var(--line);border-radius:14px;
  padding:10px;text-align:center;break-inside:avoid}
.uw-tel img{width:100%;max-width:230px;height:auto;border-radius:9px;display:inline-block}
.uw-tel figcaption{font-size:13px;color:var(--muted);margin-top:8px;text-align:left;line-height:1.45}
.uw-breit{margin:16px 0 20px;background:var(--card);border:1px solid var(--line);
  border-radius:14px;padding:10px;break-inside:avoid}
.uw-breit img{width:100%;height:auto;border-radius:9px;display:block}
.uw-breit figcaption{font-size:13px;color:var(--muted);margin-top:8px;line-height:1.45}
.uw-schritte{counter-reset:uws;list-style:none;margin:14px 0 18px;padding:0;display:grid;gap:10px}
.uw-schritte li{position:relative;padding-left:40px;break-inside:avoid}
.uw-schritte li::before{counter-increment:uws;content:counter(uws);position:absolute;left:0;top:0;
  width:26px;height:26px;border-radius:50%;background:var(--acc);color:#fff;font-weight:800;
  font-size:14px;display:grid;place-items:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.uw-schritte li b{display:block}
.uw-schritte li span{color:var(--muted);font-size:14.5px}
.uw-fragen{counter-reset:uwf;list-style:none;margin:14px 0 0;padding:0;display:grid;gap:16px}
.uw-fragen li{counter-increment:uwf;break-inside:avoid}
.uw-fragen li b{display:block;margin-bottom:7px}
.uw-fragen li b::before{content:counter(uwf) ". "}
.uw-linie{border-bottom:1px dotted var(--line-strong,#c9c2b4);height:19px}
.uw-linie + .uw-linie{margin-top:4px}
.uw-nachweis table{width:100%}
.uw-nachweis td{height:34px}
.uw-teil-kopf{display:flex;justify-content:space-between;align-items:baseline;
  margin:18px 0 8px;padding-bottom:6px;border-bottom:2px solid var(--acc)}
.uw-teil-kopf span{font-size:13px;color:var(--muted)}
.uw-teil{list-style:none;margin:0 0 16px;padding:0;
  display:grid;grid-template-columns:1fr;gap:0}
.uw-teil li{display:flex;align-items:center;gap:10px;padding:6px 8px;
  border-bottom:1px solid var(--line);break-inside:avoid;font-size:14.5px}
.uw-teil .nr{font-family:var(--jf-mono);font-size:12px;color:var(--muted);min-width:22px}
.uw-teil .nm{flex:1}
.uw-teil .hak{color:#3E7A4C;font-weight:800}
@media (min-width:700px){.uw-teil{grid-template-columns:1fr 1fr;column-gap:18px}}
.uw-kopf{display:flex;align-items:center;gap:14px;margin:0 0 18px;padding:0 0 14px;
  border-bottom:2px solid var(--acc)}
.uw-kopf img{height:46px;width:auto}
.uw-kopf b{font-size:17px;display:block}
.uw-kopf span{font-size:13px;color:var(--muted)}
/* Le gabarit colle la liste au paragraphe qui la suit dans un encadre. */
.bq ul.pts + p,.att ul.pts + p,.ok ul.pts + p,.info ul.pts + p{margin-top:11px}
/* La couverture d'un profil telephone porte une capture verticale : sans
   limite elle chasse le pied de couverture sur une deuxieme page. */
.cover-shot img{max-height:430px;width:auto;margin:0 auto;display:block}
@media print{
  .uw-teil{grid-template-columns:1fr 1fr;column-gap:16px}
  .uw-teil li{font-size:10pt;padding:4px 6px}
  .cover-shot img{max-height:105mm}
  .uw-tel img{max-height:118mm;width:auto;max-width:100%}
  .uw-tel figure{padding:6px}
  .uw-breit img{max-height:120mm;width:auto;max-width:100%;margin:0 auto}
  .uw-fragen li{break-inside:avoid}
  .uw-nachweis{break-inside:avoid}
}
</style>`;

/** Une capture de telephone, seule ou en paire. */
const tel = (...bilder) => `<div class="uw-tel">${bilder.map(([b, l]) =>
  `<figure><img src="bilder/${b}.webp" alt="${esc(l).replace(/<[^>]+>/g, "")}" loading="lazy">
   ${l ? `<figcaption>${t(l)}</figcaption>` : ""}</figure>`).join("")}</div>`;

/** Une capture large (ecran de la Disposition). */
const breit = (bild, legende) => `<figure class="uw-breit">
  <img src="bilder/${bild}.webp" alt="${esc(legende).replace(/<[^>]+>/g, "")}" loading="lazy">
  ${legende ? `<figcaption>${t(legende)}</figcaption>` : ""}</figure>`;

/** Etapes numerotees. */
const schritte = (arr) => `<ol class="uw-schritte">${arr.map((s) =>
  `<li><b>${t(s.t)}</b>${s.d ? `<span>${t(s.d)}</span>` : ""}</li>`).join("")}</ol>`;

/** Questions de comprehension, avec deux lignes pour repondre. */
const frageBogen = (arr) => `<ol class="uw-fragen">${arr.map((q) =>
  `<li><b>${t(q)}</b><div class="uw-linie"></div><div class="uw-linie"></div></li>`).join("")}</ol>`;

/** Feuille de signatures. */
const nachweisBogen = (zeilen = 12) => {
  const rangs = Array.from({ length: zeilen }, () =>
    `<tr><td></td><td></td><td></td><td></td></tr>`).join("");
  return `<div class="uw-nachweis">
  <div class="tw"><table>
    <thead><tr><th style="width:34%">Name in Druckbuchstaben</th><th style="width:16%">Datum</th>
      <th style="width:28%">Unterschrift</th><th>Sprache der Erklärung</th></tr></thead>
    <tbody>${rangs}</tbody></table></div>
  ${tableau(["Unterweisung durchgeführt von", "Funktion", "Ort und Datum", "Unterschrift"],
    [[HAUS.unterweiser, "", "", ""]])}
</div>`;
};

/** Preuve d'une Fern-Unterweisung : la liste de ceux qui l'ont suivie.
 *  Personne ne signe ici. Ce qui fait foi, c'est le nom, la date, et
 *  l'attestation de celui qui a mene la seance. */
const fernBogen = (P) => {
  const N = P.teilnehmer.length;
  const zeilen = P.teilnehmer.map((nom, i) =>
    `<li><span class="nr">${String(i + 1).padStart(2, "0")}</span><span class="nm">${esc(nom)}</span><span class="hak">✓</span></li>`).join("");
  return `<div class="uw-nachweis">
  ${p(`Diese Unterweisung wurde am **${esc(P.unterweisungDatum)}** als **Fern-Unterweisung** durchgeführt. Die Teilnehmer haben ihre Teilnahme bestätigt; eine handschriftliche Unterschrift wird dabei nicht erhoben. Die nachstehende Liste ist der Nachweis der Teilnahme.`)}
  <div class="uw-teil-kopf"><b>Teilnehmerliste</b><span>${N} Teilnehmer · Stand ${esc(P.unterweisungDatum)}</span></div>
  <ol class="uw-teil">${zeilen}</ol>
  ${ok("Bestätigung", p(`Hiermit wird bestätigt, dass die vorstehend genannten **${N}** Mitarbeiter am **${esc(P.unterweisungDatum)}** an der Fern-Unterweisung zu Josan Cockpit teilgenommen und deren Inhalt zur Kenntnis genommen haben.`))}
  ${tableau(["Unterweisung durchgeführt von", "Funktion", "Ort und Datum", "Unterschrift"],
    [[HAUS.unterweiser, "", "", ""]])}
</div>`;
};

/** Bandeau de tete, avec le logo : le document circule hors de l'app. */
const kopf = (P) => `<div class="uw-kopf">
  <img src="bilder/logo.png" alt="${esc(HAUS.firma)}">
  <div><b>${esc(HAUS.firma)}</b><span>Unterweisung ${esc(P.titel)} · Version ${META.notice} · Stand ${META.standLangDe}</span></div>
</div>`;

/* ============================================================
   LE DOCUMENT
   ============================================================ */
function unterweisung(P) {
  const F = { ...FRISTEN_STANDARD, ...(P.fristenWerte || {}) };
  const G = GEMEINSAM(P, F, { p, lead, pts, check, att, ok, info, bq, tableau, tel, breit, schritte });
  const S = [];
  let n = 0;
  const ajouter = (titre, sub, inner) => { S.push(sec(++n, titre, sub, inner)); };

  ajouter("Zweck und Geltungsbereich", "warum du das hier liest", G.zweck);
  ajouter("Dein Zugang und dein Gerät", "anmelden, geheim halten, melden", G.zugang);
  ajouter("Daten: deine und die der anderen", "was gespeichert wird, was du damit nicht tun darfst", G.daten);

  for (const b of P.pflichten) {
    const teile = [];
    if (b.txt) teile.push(b.lead ? lead(b.txt) : p(b.txt));
    if (b.telBilder) teile.push(tel(...b.telBilder));
    if (b.breitBild) teile.push(breit(b.breitBild[0], b.breitBild[1]));
    if (b.tabelle) teile.push(tableau(b.tabelle.kopf, b.tabelle.zeilen));
    if (b.schritte) teile.push(schritte(b.schritte));
    if (b.punkte) teile.push(pts(b.punkte));
    if (b.telBilder2) teile.push(tel(...b.telBilder2));
    if (b.breitBild2) teile.push(breit(b.breitBild2[0], b.breitBild2[1]));
    if (b.frist) teile.push(att("Frist", p(b.frist)));
    if (b.wichtig) teile.push(att(b.wichtig[0], typeof b.wichtig[1] === "string" ? p(b.wichtig[1]) : pts(b.wichtig[1])));
    if (b.gut) teile.push(ok(b.gut[0], typeof b.gut[1] === "string" ? p(b.gut[1]) : pts(b.gut[1])));
    if (b.hinweis) teile.push(info(b.hinweis[0], typeof b.hinweis[1] === "string" ? p(b.hinweis[1]) : pts(b.hinweis[1])));
    ajouter(b.titel, b.sub || "", teile.join("\n"));
  }

  ajouter("Was nicht dein Teil ist", "die Grenze deines Profils", G.grenzen);
  ajouter("Reden, fragen, melden", "der kurze Weg ist der richtige", G.meldewege);
  ajouter(P.verantwortung === "ma" ? "Was ein Versäumnis kostet" : "Verantwortung für die Bewertung anderer",
    P.verantwortung === "ma" ? "die Zuverlässigkeit, offen erklärt" : "eine Note ist eine Entscheidung, kein Nebenprodukt",
    G.verantwortung);
  ajouter("Fristen auf einen Blick", "die Seite zum Aufhängen", G.fristen);
  ajouter("Verständnisfragen", "bitte vor der Unterschrift beantworten",
    p("Zehn kurze Fragen. Sie werden nicht benotet, sie zeigen nur, ob etwas unklar geblieben ist. Wer eine Frage nicht beantworten kann, fragt nach, dafür ist die Unterweisung da.") +
    frageBogen(P.fragen));
  if (P.fernUnterweisung && P.teilnehmer && P.teilnehmer.length) {
    //  NOMS-3e : la vraie liste vit dans privat/ ; sur la liste fictive, pas de heft (sauf essai).
    if (FERN_TEILNEHMER_FIKTIV && process.env.HANDBUCH_FIKTIV !== "1") {
      throw new Error("Fern-Unterweisung : privat/noms/fern-teilnehmer.json absent — le heft porterait des noms fictifs. Demande le fichier à M4 (ou HANDBUCH_FIKTIV=1 pour un essai).");
    }
    ajouter("Unterweisungsnachweis", "Fern-Unterweisung, Teilnehmer und Bestätigung", fernBogen(P));
  } else {
    ajouter("Unterweisungsnachweis", "Kenntnisnahme und Unterschrift",
      p("Mit meiner Unterschrift bestätige ich, dass ich diese Unterweisung erhalten habe, dass sie mir in einer Sprache erklärt wurde, die ich verstehe, dass ich Gelegenheit hatte, Fragen zu stellen, und dass ich die genannten Pflichten und Fristen einhalte.") +
      nachweisBogen(P.zeilen || 12));
  }

  return page({
    titre: "Unterweisung " + P.titel + " · Josan Cockpit",
    description: "Unterweisung für das Profil " + P.titel + " in Josan Cockpit: Pflichten, Fristen, Nachweis.",
    cover: cover({
      kicker: "Unterweisung",
      h1: `Unterweisung <em>${esc(P.titel)}</em>`,
      claim: "Josan Cockpit",
      sous: P.sous,
      bild: P.coverBild,
      legende: P.coverLegende || "",
    }),
    corps: STIL + kopf(P) + S.join("\n"),
    pied: "Unterweisung " + P.titel,
    actif: "unterweisungen",
    accent: P.farbe,
  });
}

/* ============================================================
   SOMMAIRE
   ============================================================ */
function portail(liste) {
  const cartes = liste.map((x) => `<div class="tuile-g" style="--acc:${x.farbe}">
    <span class="ic">${x.ic}</span>
    <a href="unterweisung-${x.rolle}.html" class="titre"><b>${esc(x.titel)}</b></a>
    <p>${t(x.mission)}</p>
    <span class="liens"><a href="unterweisung-${x.rolle}.html">Unterweisung</a><a href="pdf/unterweisung-${x.rolle}.pdf">PDF</a></span>
  </div>`).join("");
  return page({
    titre: "Unterweisungen · Josan Cockpit",
    description: "Sechzehn Unterweisungen, eine je Profil, mit Fristen, Verständnisfragen und Unterschriftenliste.",
    cover: cover({
      kicker: "Unterweisungen",
      h1: `Unterweisungen <em>je Profil</em>`,
      claim: "Josan Cockpit",
      sous: "Sechzehn Hefte. Jedes nennt die Pflichten eines Profils, seine Fristen und seinen Nachweis.",
      bild: "uw__login",
      legende: "Ein Zugang, sechzehn Verantwortungen.",
    }),
    corps: STIL + [
      sec(1, "Wozu diese Hefte", "und wie sie sich von den Handbüchern unterscheiden",
        p("Ein **Handbuch** erklärt, was die App kann. Eine **Unterweisung** sagt, was ein Mensch tun muss, bis wann, und was passiert, wenn es ausbleibt. Sie wird unterschrieben, sie wird datiert, sie wird einmal im Jahr wiederholt.") +
        tableau(["Teil", "Inhalt"], [
          ["**Zweck und Geltungsbereich**", "für wen das Heft gilt, ab wann, wie oft es wiederholt wird."],
          ["**Zugang und Gerät**", "Anmeldung, Passwort, Verlust des Geräts."],
          ["**Daten**", "was die App speichert, was damit nicht getan werden darf."],
          ["**Pflichten des Profils**", "die Handgriffe, die dieses Profil schuldet, mit Bildschirmen und Fristen."],
          ["**Grenzen**", "was einem anderen Profil gehört."],
          ["**Meldewege**", "wohin ein Anliegen geht, und wann telefoniert wird."],
          ["**Verantwortung**", "die Zuverlässigkeit, offen erklärt, mit dem Barem des Betriebs."],
          ["**Fristen**", "eine Seite, zum Aufhängen."],
          ["**Verständnisfragen**", "zehn Fragen vor der Unterschrift."],
          ["**Unterweisungsnachweis**", "die Unterschriftenliste."],
        ])),
      sec(2, "Die sechzehn Hefte", "ein Heft je Profil", `<div class="portail">${cartes}</div>`),
    ].join("\n"),
    pied: "Unterweisungen",
    actif: "unterweisungen",
  });
}

/* ============================================================
   ECRITURE
   ============================================================ */
const filtre = process.argv[2];
const liste = filtre ? PROFILE_UNTERWEISUNG.filter((x) => x.rolle === filtre || x.id === filtre)
  : PROFILE_UNTERWEISUNG;
if (!liste.length) { console.error("Profil inconnu : " + filtre); process.exit(1); }

let n = 0;
for (const P of liste) {
  const f = `unterweisung-${P.rolle}.html`;
  writeFileSync(resolve(OUT, f), unterweisung(P), "utf8");
  n++;
  console.log("  · " + f);
}
if (!filtre) {
  writeFileSync(resolve(OUT, "unterweisungen.html"), portail(PROFILE_UNTERWEISUNG), "utf8");
  n++;
  console.log("  · unterweisungen.html");
}
const fehlen = bilderFehlen();
if (fehlen.length) console.log("\n  captures introuvables : " + fehlen.join(", "));
console.log(`\n${n} Seite(n) in docs/handbuch`);
