// P75 D9 (T41 zone C-MA-b, M3.lnp3, recalé sur la prod le 22.11 par M8) — LES 3 ENDROITS DE MaPlan.jsx : l'import de
// `lnFotosAlsPdf` / `lnFotoPdfAn` / `LN_FOTO_ACCEPT` (src/lib/lnPapier.js), upLn qui convertit d'abord (fPdf) puis juge et
// prépare CE fichier, et l'input caché qui suit l'interrupteur ln:foto_pdf (AUS = PDF_ACCEPT, l'écran d'hier).
// Comme P18 / J1 / H1115 / NOMS-1 / ZED1118 / NUIT1121 / N72 / N97 / N198 / N148 : E1 ramène ces endroits, et SEULEMENT
// eux, à leur forme d'avant, puis juge le reste octet pour octet contre la fixture de la base — maplan-e1.json n'est PAS
// régénérée. Chacun doit se trouver exactement 1 fois.
export const P75_MAPLAN_TEXT = [
  { neu: " import { lnFotosAlsPdf, lnFotoPdfAn, LN_FOTO_ACCEPT } from \"../../lib/lnPapier.js\";   // P75 D9 : sous ln:foto_pdf AUS, la piece passe telle quelle",
    alt: "", anzahl: 1 },
  { neu: "try{const fPdf=await lnFotosAlsPdf(f);await nurPdfPruefen(fPdf); /* nur PDF : les octets tranchent, pas le nom */ const pf=await prepFile(fPdf,1600);",
    alt: "try{await nurPdfPruefen(f); /* nur PDF : les octets tranchent, pas le nom */ const pf=await prepFile(f,1600);", anzahl: 1 },
  { neu: "accept={lnFotoPdfAn() ? LN_FOTO_ACCEPT : PDF_ACCEPT}",
    alt: "accept={PDF_ACCEPT}", anzahl: 1 },
];
