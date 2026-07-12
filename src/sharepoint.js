// Lecture d'un fichier Excel sur SharePoint via Microsoft Graph (login Microsoft).
// À CONFIGURER plus tard dans le fichier .env (rien de secret) :
//   VITE_MS_CLIENT_ID=...           (Application client ID de l'enregistrement Azure)
//   VITE_MS_TENANT_ID=...           (Directory tenant ID)
//   VITE_SHAREPOINT_FILE_URL=...    (optionnel : lien direct du fichier, sinon on le demande)
import { PublicClientApplication } from "@azure/msal-browser";

const CLIENT_ID = import.meta.env.VITE_MS_CLIENT_ID;
const TENANT_ID = import.meta.env.VITE_MS_TENANT_ID;
const FILE_URL = import.meta.env.VITE_SHAREPOINT_FILE_URL;

// Permissions Microsoft Graph demandées (déléguées)
const SCOPES = ["Files.Read.All", "Sites.Read.All"];

export const sharepointConfigured = () => !!(CLIENT_ID && TENANT_ID);

let msal = null;
async function getMsal() {
  if (!sharepointConfigured())
    throw new Error("SharePoint noch nicht konfiguriert (VITE_MS_CLIENT_ID / VITE_MS_TENANT_ID in .env fehlen).");
  if (!msal) {
    msal = new PublicClientApplication({
      auth: {
        clientId: CLIENT_ID,
        authority: "https://login.microsoftonline.com/" + TENANT_ID,
        redirectUri: window.location.origin, // s'adapte à localhost ET à l'URL en ligne
      },
      cache: { cacheLocation: "localStorage" },
    });
    await msal.initialize();
  }
  return msal;
}

// Récupère un jeton d'accès (login silencieux si possible, sinon popup Microsoft)
async function getToken() {
  const app = await getMsal();
  let account = app.getAllAccounts()[0];
  if (!account) {
    const res = await app.loginPopup({ scopes: SCOPES });
    account = res.account;
  }
  try {
    const res = await app.acquireTokenSilent({ scopes: SCOPES, account });
    return res.accessToken;
  } catch {
    const res = await app.acquireTokenPopup({ scopes: SCOPES });
    return res.accessToken;
  }
}

// Encode une URL de partage SharePoint pour l'API Graph /shares
function encodeShareUrl(url) {
  const b64 = btoa(unescape(encodeURIComponent(url)));
  return "u!" + b64.replace(/=+$/, "").replace(/\//g, "_").replace(/\+/g, "-");
}

// Télécharge le fichier Excel depuis SharePoint -> renvoie un ArrayBuffer
export async function downloadSharePointExcel(fileUrl) {
  const url = (fileUrl || FILE_URL || "").trim();
  if (!url) throw new Error("Bitte den SharePoint-Link zur Excel-Datei angeben.");
  const token = await getToken();
  const shareId = encodeShareUrl(url);
  const resp = await fetch(
    "https://graph.microsoft.com/v1.0/shares/" + shareId + "/driveItem/content",
    { headers: { Authorization: "Bearer " + token } }
  );
  if (!resp.ok) {
    const t = await resp.text();
    throw new Error("Microsoft Graph " + resp.status + ": " + t.slice(0, 200));
  }
  return await resp.arrayBuffer();
}
