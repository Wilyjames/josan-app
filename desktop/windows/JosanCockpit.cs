// =============================================================================
//  JOSAN COCKPIT POUR WINDOWS : installateur et lanceur dans UN SEUL fichier.
//
//  CE QUE C'EST. Josan Cockpit est une application web. Ce programme la pose
//  comme un logiciel Windows ordinaire : menu Démarrer, Bureau, entrée dans
//  Paramètres > Applications. Au lancement, il ouvre l'application dans sa
//  propre fenêtre, sans barre d'adresse (Microsoft Edge en mode application,
//  Chrome à défaut, le navigateur par défaut en dernier recours).
//
//  POURQUOI IL NE VIEILLIT JAMAIS. L'application elle-même est chargée depuis
//  josan-cockpit.de à chaque démarrage : chaque nouvelle version est là tout
//  de suite, sans rien télécharger. Le programme, lui, lit à chaque démarrage
//  /download/versionen.json et SE REMPLACE en arrière-plan dès qu'une version
//  plus récente y est annoncée. L'empreinte SHA-256 du fichier téléchargé est
//  comparée à celle du manifeste AVANT tout échange : un fichier tronqué ou
//  altéré n'entre jamais.
//
//  SANS DROITS D'ADMINISTRATEUR. Tout vit sous %LOCALAPPDATA%\Programs et sous
//  HKCU. Le manifeste Win32 déclare `asInvoker` : sans lui, Windows devinerait
//  un installateur au seul nom « Setup » et réclamerait l'élévation.
//
//  COMPILATION : desktop/windows/bauen.ps1 (csc.exe du .NET Framework 4, livré
//  avec Windows ; aucune dépendance à installer).
// =============================================================================
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Net;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Runtime.InteropServices.ComTypes;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("Josan Cockpit")]
[assembly: AssemblyDescription("Josan Cockpit für Windows")]
[assembly: AssemblyCompany("Josan GmbH")]
[assembly: AssemblyProduct("Josan Cockpit")]
[assembly: AssemblyCopyright("© 2026 · Entwickelt von Romuald le propriétaire")]
[assembly: AssemblyVersion(JosanCockpit.Programm.VERSION + ".0")]
[assembly: AssemblyFileVersion(JosanCockpit.Programm.VERSION + ".0")]
[assembly: AssemblyInformationalVersion(JosanCockpit.Programm.VERSION)]
[assembly: ComVisible(false)]

namespace JosanCockpit
{
    static class Programm
    {
        // La SEULE source du numéro de version : bauen.ps1 la relit pour écrire
        // versionen.json, et les attributs d'assemblage ci-dessus en dérivent.
        public const string VERSION = "1.0.1";

        const string NAME = "Josan Cockpit";
        const string EXE = "JosanCockpit.exe";
        const string APP_URL = "https://josan-cockpit.de/";
        const string INFO_URL = "https://josan-cockpit.de/download/versionen.json";
        const string SEITE_URL = "https://josan-cockpit.de/download";
        const string DEINSTALL_SCHLUESSEL = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\JosanCockpit";

        // Banc d'essai : `--testwurzel <dossier>` détourne TOUT ce que le
        // programme écrit (programme, raccourcis, registre) vers un dossier
        // jetable. C'est aussi la seule porte qui ouvre `--info-url`, et
        // seulement vers la boucle locale : personne ne détourne la mise à
        // jour d'un poste réel vers un autre serveur.
        static string testWurzel;
        static string infoUrl = INFO_URL;

        [STAThread]
        static int Main(string[] args)
        {
            bool still = false, nichtStarten = false, deinstallieren = false;
            string infoUrlWunsch = null, diagnose = null, dialogBild = null;
            for (int i = 0; i < args.Length; i++)
            {
                string a = args[i];
                if (a == "--deinstallieren" || a == "/uninstall") deinstallieren = true;
                else if (a == "--still") still = true;
                else if (a == "--nicht-starten") nichtStarten = true;
                else if (a == "--testwurzel" && i + 1 < args.Length) testWurzel = Path.GetFullPath(args[++i]);
                else if (a == "--info-url" && i + 1 < args.Length) infoUrlWunsch = args[++i];
                else if (a == "--diagnose" && i + 1 < args.Length) diagnose = args[++i];
                else if (a == "--dialog-bild" && i + 1 < args.Length) dialogBild = args[++i];
            }
            if (infoUrlWunsch != null && testWurzel != null && IstSchleife(infoUrlWunsch)) infoUrl = infoUrlWunsch;

            try
            {
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
            }
            catch { }

            if (diagnose != null) { DiagnoseSchreiben(diagnose); return 0; }
            if (dialogBild != null) { DialogAlsBild(dialogBild); return 0; }

            string ich = Assembly.GetExecutingAssembly().Location;
            string ziel = Path.Combine(ProgrammOrdner(), EXE);

            if (deinstallieren) return Deinstallieren(still);
            if (!GleicherPfad(ich, ziel)) return Installieren(ich, ziel, still, nichtStarten);

            // Lancement ordinaire, depuis le menu Démarrer ou le Bureau.
            AltesAufraeumen(ziel);
            if (!nichtStarten) AppStarten();
            Aktualisieren(ziel);
            return 0;
        }

        // ---------------------------------------------------------------------
        //  INSTALLATION
        // ---------------------------------------------------------------------
        static int Installieren(string quelle, string ziel, bool still, bool nichtStarten)
        {
            try
            {
                string ordner = Path.GetDirectoryName(ziel);
                Directory.CreateDirectory(ordner);
                string neu = ziel + ".neu";
                File.Copy(quelle, neu, true);
                Tauschen(neu, ziel);
                Verknuepfung(Path.Combine(StartmenueOrdner(), NAME + ".lnk"), ziel, ordner);
                Verknuepfung(Path.Combine(DesktopOrdner(), NAME + ".lnk"), ziel, ordner);
                Registrieren(ziel, VERSION);
            }
            catch (Exception e)
            {
                if (!still) Meldung(T("fehler") + "\n\n" + e.Message, MessageBoxIcon.Error);
                return 1;
            }
            if (still)
            {
                if (!nichtStarten) AppStarten();
                return 0;
            }
            if (FertigDialog() && !nichtStarten) AppStarten();
            return 0;
        }

        static void Registrieren(string ziel, string version)
        {
            using (RegistryKey k = Registry.CurrentUser.CreateSubKey(RegistrySchluessel()))
            {
                k.SetValue("DisplayName", NAME);
                k.SetValue("DisplayVersion", version);
                k.SetValue("Publisher", "Josan GmbH");
                k.SetValue("DisplayIcon", ziel + ",0");
                k.SetValue("InstallLocation", Path.GetDirectoryName(ziel));
                k.SetValue("UninstallString", "\"" + ziel + "\" --deinstallieren");
                k.SetValue("QuietUninstallString", "\"" + ziel + "\" --deinstallieren --still");
                k.SetValue("URLInfoAbout", SEITE_URL);
                k.SetValue("HelpLink", SEITE_URL);
                k.SetValue("InstallDate", DateTime.Now.ToString("yyyyMMdd", CultureInfo.InvariantCulture));
                k.SetValue("NoModify", 1, RegistryValueKind.DWord);
                k.SetValue("NoRepair", 1, RegistryValueKind.DWord);
                k.SetValue("EstimatedSize", (int)Math.Max(1, new FileInfo(ziel).Length / 1024), RegistryValueKind.DWord);
            }
        }

        // Un exécutable EN COURS ne peut pas être effacé, mais Windows permet de
        // le renommer : l'ancien part en « .alt », le neuf prend sa place, et le
        // démarrage suivant fait le ménage (AltesAufraeumen).
        static void Tauschen(string neu, string ziel)
        {
            if (File.Exists(ziel))
            {
                try { File.Delete(ziel); }
                catch
                {
                    string alt = ziel + ".alt";
                    try { if (File.Exists(alt)) File.Delete(alt); }
                    catch { alt = ziel + "." + DateTime.Now.Ticks.ToString(CultureInfo.InvariantCulture) + ".alt"; }
                    File.Move(ziel, alt);
                }
            }
            File.Move(neu, ziel);
        }

        static void AltesAufraeumen(string ziel)
        {
            try
            {
                foreach (string f in Directory.GetFiles(Path.GetDirectoryName(ziel), "*.alt"))
                {
                    try { File.Delete(f); } catch { }
                }
            }
            catch { }
        }

        // ---------------------------------------------------------------------
        //  DÉSINSTALLATION (Paramètres > Applications, ou --deinstallieren)
        // ---------------------------------------------------------------------
        static int Deinstallieren(bool still)
        {
            if (!still && MessageBox.Show(T("frage_entfernen"), NAME, MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes)
                return 0;
            LoeschenVersuchen(Path.Combine(StartmenueOrdner(), NAME + ".lnk"));
            LoeschenVersuchen(Path.Combine(DesktopOrdner(), NAME + ".lnk"));
            try { Registry.CurrentUser.DeleteSubKeyTree(RegistrySchluessel(), false); } catch { }

            // Le dossier porte l'exécutable qui tourne en ce moment : cmd l'efface
            // deux secondes après notre sortie. Garde-fou : on n'efface JAMAIS un
            // dossier qui ne s'appelle pas exactement « Josan Cockpit ».
            string ordner = ProgrammOrdner();
            if (string.Equals(Path.GetFileName(ordner), NAME, StringComparison.OrdinalIgnoreCase) && Directory.Exists(ordner))
            {
                try
                {
                    ProcessStartInfo psi = new ProcessStartInfo("cmd.exe", "/c ping -n 3 127.0.0.1 >NUL & rmdir /s /q \"" + ordner + "\"");
                    psi.CreateNoWindow = true;
                    psi.UseShellExecute = false;
                    psi.WindowStyle = ProcessWindowStyle.Hidden;
                    Process.Start(psi);
                }
                catch { }
            }
            if (!still) Meldung(T("entfernt"), MessageBoxIcon.Information);
            return 0;
        }

        // ---------------------------------------------------------------------
        //  LANCEMENT : la fenêtre d'application, sans barre d'adresse
        // ---------------------------------------------------------------------
        static void AppStarten()
        {
            string browser = BrowserFinden();
            if (browser != null)
            {
                try
                {
                    ProcessStartInfo psi = new ProcessStartInfo(browser, "--app=" + APP_URL);
                    psi.UseShellExecute = false;
                    Process.Start(psi);
                    return;
                }
                catch { }
            }
            try { Process.Start(APP_URL); } catch { }
        }

        static string BrowserFinden()
        {
            foreach (string exe in new string[] { "msedge.exe", "chrome.exe" })
            {
                string p = AppPfad(exe);
                if (p != null) return p;
            }
            string pf86 = Environment.GetEnvironmentVariable("ProgramFiles(x86)") ?? "";
            string pf = Environment.GetEnvironmentVariable("ProgramFiles") ?? "";
            string lokal = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            string[] kandidaten = {
                Path.Combine(pf86, @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(pf, @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(lokal, @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(pf, @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(pf86, @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(lokal, @"Google\Chrome\Application\chrome.exe"),
            };
            foreach (string k in kandidaten)
            {
                if (File.Exists(k)) return k;
            }
            return null;
        }

        static string AppPfad(string exe)
        {
            string sub = @"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\" + exe;
            foreach (RegistryKey wurzel in new RegistryKey[] { Registry.CurrentUser, Registry.LocalMachine })
            {
                try
                {
                    using (RegistryKey k = wurzel.OpenSubKey(sub))
                    {
                        if (k == null) continue;
                        string v = k.GetValue("") as string;
                        if (string.IsNullOrEmpty(v)) continue;
                        v = v.Trim('"');
                        if (File.Exists(v)) return v;
                    }
                }
                catch { }
            }
            return null;
        }

        // ---------------------------------------------------------------------
        //  MISE À JOUR AUTOMATIQUE DU PROGRAMME LUI-MÊME
        // ---------------------------------------------------------------------
        static void Aktualisieren(string ziel)
        {
            Mutex sperre = null;
            string neu = ziel + ".neu";
            try
            {
                bool erster;
                sperre = new Mutex(true, @"Local\JosanCockpit-Aktualisierung", out erster);
                if (!erster) { sperre.Dispose(); sperre = null; return; }

                Dictionary<string, string> info = VersionLesen();
                if (info == null) return;
                if (new Version(info["version"]) <= new Version(VERSION)) return;

                Uri datei = new Uri(new Uri(infoUrl), info["datei"]);
                if (!ErlaubteQuelle(datei)) return;
                using (Client c = new Client()) c.DownloadFile(datei, neu);
                if (!string.Equals(Sha256(neu), info["sha256"], StringComparison.OrdinalIgnoreCase))
                {
                    LoeschenVersuchen(neu);
                    return;
                }
                Tauschen(neu, ziel);
                using (RegistryKey k = Registry.CurrentUser.OpenSubKey(RegistrySchluessel(), true))
                {
                    if (k != null) k.SetValue("DisplayVersion", info["version"]);
                }
            }
            catch
            {
                // Pas de réseau, serveur muet, disque plein : on réessaiera au
                // prochain démarrage. L'application, elle, tourne déjà.
                LoeschenVersuchen(neu);
            }
            finally
            {
                if (sperre != null)
                {
                    try { sperre.ReleaseMutex(); } catch { }
                    sperre.Dispose();
                }
            }
        }

        static Dictionary<string, string> VersionLesen()
        {
            string json;
            using (Client c = new Client())
            {
                c.Encoding = Encoding.UTF8;
                json = c.DownloadString(infoUrl + (infoUrl.Contains("?") ? "&" : "?") + "von=" + VERSION);
            }
            Dictionary<string, object> alles = new JavaScriptSerializer().DeserializeObject(json) as Dictionary<string, object>;
            if (alles == null || !alles.ContainsKey("windows")) return null;
            Dictionary<string, object> w = alles["windows"] as Dictionary<string, object>;
            if (w == null) return null;
            Dictionary<string, string> r = new Dictionary<string, string>();
            foreach (string feld in new string[] { "version", "datei", "sha256" })
            {
                object v;
                if (!w.TryGetValue(feld, out v) || !(v is string) || ((string)v).Length == 0) return null;
                r[feld] = (string)v;
            }
            return r;
        }

        static bool ErlaubteQuelle(Uri u)
        {
            if (u.Scheme == Uri.UriSchemeHttps && string.Equals(u.Host, "josan-cockpit.de", StringComparison.OrdinalIgnoreCase)) return true;
            return testWurzel != null && IstSchleife(u.ToString());
        }

        static bool IstSchleife(string url)
        {
            Uri u;
            if (!Uri.TryCreate(url, UriKind.Absolute, out u)) return false;
            return u.Scheme == Uri.UriSchemeHttp && (u.Host == "127.0.0.1" || u.Host == "localhost");
        }

        static string Sha256(string pfad)
        {
            using (FileStream s = File.OpenRead(pfad))
            using (SHA256 h = SHA256.Create())
            {
                StringBuilder sb = new StringBuilder();
                foreach (byte b in h.ComputeHash(s)) sb.Append(b.ToString("x2", CultureInfo.InvariantCulture));
                return sb.ToString();
            }
        }

        class Client : WebClient
        {
            public Client()
            {
                // .NET Framework n'active pas TLS 1.2 de lui-même pour un
                // exécutable compilé sans cible : on le demande.
                ServicePointManager.SecurityProtocol |= (SecurityProtocolType)3072;
                Headers[HttpRequestHeader.UserAgent] = "JosanCockpit-Windows/" + VERSION;
                Headers[HttpRequestHeader.CacheControl] = "no-cache";
            }

            protected override WebRequest GetWebRequest(Uri adresse)
            {
                WebRequest r = base.GetWebRequest(adresse);
                r.Timeout = 20000;
                HttpWebRequest h = r as HttpWebRequest;
                if (h != null) h.ReadWriteTimeout = 20000;
                return r;
            }
        }

        // ---------------------------------------------------------------------
        //  CHEMINS (détournés vers le dossier d'essai sous --testwurzel)
        // ---------------------------------------------------------------------
        static string ProgrammOrdner()
        {
            if (testWurzel != null) return Path.Combine(testWurzel, @"Programs\" + NAME);
            return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Programs\" + NAME);
        }

        static string DesktopOrdner()
        {
            if (testWurzel != null) return Path.Combine(testWurzel, "Desktop");
            return Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
        }

        static string StartmenueOrdner()
        {
            if (testWurzel != null) return Path.Combine(testWurzel, "Startmenue");
            return Environment.GetFolderPath(Environment.SpecialFolder.Programs);
        }

        static string RegistrySchluessel()
        {
            return testWurzel != null ? @"Software\JosanCockpitTest\Uninstall\JosanCockpit" : DEINSTALL_SCHLUESSEL;
        }

        static bool GleicherPfad(string a, string b)
        {
            try { return string.Equals(Path.GetFullPath(a), Path.GetFullPath(b), StringComparison.OrdinalIgnoreCase); }
            catch { return false; }
        }

        static void LoeschenVersuchen(string pfad)
        {
            try { if (File.Exists(pfad)) File.Delete(pfad); } catch { }
        }

        // ---------------------------------------------------------------------
        //  RACCOURCIS (IShellLink, sans passer par Windows Script Host, que
        //  certaines stratégies d'entreprise désactivent)
        // ---------------------------------------------------------------------
        [ComImport, Guid("00021401-0000-0000-C000-000000000046")]
        class ShellLink { }

        [ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("000214F9-0000-0000-C000-000000000046")]
        interface IShellLinkW
        {
            void GetPath([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder pszFile, int cch, IntPtr pfd, uint fFlags);
            void GetIDList(out IntPtr ppidl);
            void SetIDList(IntPtr pidl);
            void GetDescription([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder pszName, int cch);
            void SetDescription([MarshalAs(UnmanagedType.LPWStr)] string pszName);
            void GetWorkingDirectory([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder pszDir, int cch);
            void SetWorkingDirectory([MarshalAs(UnmanagedType.LPWStr)] string pszDir);
            void GetArguments([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder pszArgs, int cch);
            void SetArguments([MarshalAs(UnmanagedType.LPWStr)] string pszArgs);
            void GetHotkey(out short pwHotkey);
            void SetHotkey(short wHotkey);
            void GetShowCmd(out int piShowCmd);
            void SetShowCmd(int iShowCmd);
            void GetIconLocation([Out, MarshalAs(UnmanagedType.LPWStr)] StringBuilder pszIconPath, int cch, out int piIcon);
            void SetIconLocation([MarshalAs(UnmanagedType.LPWStr)] string pszIconPath, int iIcon);
            void SetRelativePath([MarshalAs(UnmanagedType.LPWStr)] string pszPathRel, uint dwReserved);
            void Resolve(IntPtr hwnd, uint fFlags);
            void SetPath([MarshalAs(UnmanagedType.LPWStr)] string pszFile);
        }

        static void Verknuepfung(string lnk, string ziel, string ordner)
        {
            Directory.CreateDirectory(Path.GetDirectoryName(lnk));
            IShellLinkW link = (IShellLinkW)new ShellLink();
            try
            {
                link.SetPath(ziel);
                link.SetWorkingDirectory(ordner);
                link.SetDescription(NAME);
                link.SetIconLocation(ziel, 0);
                ((IPersistFile)link).Save(lnk, true);
            }
            finally
            {
                Marshal.ReleaseComObject(link);
            }
        }

        // ---------------------------------------------------------------------
        //  FENÊTRE DE FIN D'INSTALLATION
        // ---------------------------------------------------------------------
        static readonly Color NAVY = Color.FromArgb(10, 21, 35);
        static readonly Color GOLD = Color.FromArgb(212, 188, 133);
        static readonly Color TINTE = Color.FromArgb(18, 37, 61);
        static readonly Color GRAU = Color.FromArgb(199, 208, 219);

        static Form DialogBauen()
        {
            Form f = new Form();
            f.Text = NAME;
            f.AutoScaleMode = AutoScaleMode.Dpi;
            f.AutoScaleDimensions = new SizeF(96F, 96F);
            f.FormBorderStyle = FormBorderStyle.FixedDialog;
            f.MaximizeBox = false;
            f.MinimizeBox = false;
            f.StartPosition = FormStartPosition.CenterScreen;
            f.ClientSize = new Size(540, 282);
            f.BackColor = NAVY;
            f.Font = new Font("Segoe UI", 10F);
            try { f.Icon = Icon.ExtractAssociatedIcon(Assembly.GetExecutingAssembly().Location); } catch { }

            PictureBox bild = new PictureBox();
            bild.Location = new Point(32, 36);
            bild.Size = new Size(104, 104);
            bild.SizeMode = PictureBoxSizeMode.Zoom;
            bild.BackColor = NAVY;
            bild.Image = Kachel();

            Label marke = new Label();
            marke.Text = "JOSAN COCKPIT";
            marke.Font = new Font("Segoe UI Semibold", 8.5F);
            marke.ForeColor = GOLD;
            marke.Location = new Point(160, 34);
            marke.Size = new Size(350, 20);

            Label titel = new Label();
            titel.Text = T("fertig_titel");
            titel.Font = new Font("Segoe UI Semibold", 15F);
            titel.ForeColor = Color.White;
            titel.Location = new Point(158, 56);
            titel.Size = new Size(360, 36);

            Label text = new Label();
            text.Text = T("fertig_text");
            text.ForeColor = GRAU;
            text.Location = new Point(160, 98);
            text.Size = new Size(350, 100);

            Button oeffnen = new Button();
            oeffnen.Text = T("oeffnen");
            oeffnen.FlatStyle = FlatStyle.Flat;
            oeffnen.FlatAppearance.BorderSize = 0;
            oeffnen.BackColor = GOLD;
            oeffnen.ForeColor = TINTE;
            oeffnen.Font = new Font("Segoe UI Semibold", 10.5F);
            oeffnen.Location = new Point(160, 212);
            oeffnen.Size = new Size(190, 42);
            oeffnen.Cursor = Cursors.Hand;
            oeffnen.DialogResult = DialogResult.OK;

            Button schliessen = new Button();
            schliessen.Text = T("schliessen");
            schliessen.FlatStyle = FlatStyle.Flat;
            schliessen.FlatAppearance.BorderColor = Color.FromArgb(58, 71, 89);
            schliessen.BackColor = NAVY;
            schliessen.ForeColor = GRAU;
            schliessen.Location = new Point(362, 212);
            schliessen.Size = new Size(140, 42);
            schliessen.Cursor = Cursors.Hand;
            schliessen.DialogResult = DialogResult.Cancel;

            f.Controls.AddRange(new Control[] { bild, marke, titel, text, oeffnen, schliessen });
            f.AcceptButton = oeffnen;
            f.CancelButton = schliessen;
            f.HandleCreated += delegate { DunklerRahmen(f.Handle); };
            return f;
        }

        static bool FertigDialog()
        {
            using (Form f = DialogBauen())
            {
                return f.ShowDialog() == DialogResult.OK;
            }
        }

        static Image Kachel()
        {
            try
            {
                using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("kachel.png"))
                {
                    if (s == null) return null;
                    using (Image i = Image.FromStream(s)) return new Bitmap(i);
                }
            }
            catch { return null; }
        }

        [DllImport("dwmapi.dll")]
        static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int wert, int groesse);

        // Barre de titre sombre et teintée marine (Windows 11). Sans effet et sans
        // erreur ailleurs : l'attribut inconnu est simplement refusé.
        static void DunklerRahmen(IntPtr h)
        {
            try
            {
                int an = 1;
                DwmSetWindowAttribute(h, 20, ref an, 4);
                int farbe = 0x0023150A;
                DwmSetWindowAttribute(h, 35, ref farbe, 4);
            }
            catch { }
        }

        static void Meldung(string text, MessageBoxIcon icon)
        {
            MessageBox.Show(text, NAME, MessageBoxButtons.OK, icon);
        }

        // ---------------------------------------------------------------------
        //  BANC : diagnostic et rendu hors écran de la fenêtre de fin
        // ---------------------------------------------------------------------
        static void DiagnoseSchreiben(string pfad)
        {
            StringBuilder sb = new StringBuilder();
            sb.AppendLine("version=" + VERSION);
            sb.AppendLine("sprache=" + Sprache());
            sb.AppendLine("browser=" + (BrowserFinden() ?? "(aucun)"));
            sb.AppendLine("programm=" + Path.Combine(ProgrammOrdner(), EXE));
            sb.AppendLine("desktop=" + DesktopOrdner());
            sb.AppendLine("startmenue=" + StartmenueOrdner());
            sb.AppendLine("registry=HKCU\\" + RegistrySchluessel());
            sb.AppendLine("info=" + infoUrl);
            File.WriteAllText(pfad, sb.ToString(), new UTF8Encoding(false));
        }

        static void DialogAlsBild(string pfad)
        {
            using (Form f = DialogBauen())
            {
                f.StartPosition = FormStartPosition.Manual;
                f.Location = new Point(-20000, -20000);
                f.ShowInTaskbar = false;
                f.Show();
                Application.DoEvents();
                using (Bitmap b = new Bitmap(f.Width, f.Height))
                {
                    f.DrawToBitmap(b, new Rectangle(0, 0, f.Width, f.Height));
                    b.Save(pfad, System.Drawing.Imaging.ImageFormat.Png);
                }
                f.Close();
            }
        }

        // ---------------------------------------------------------------------
        //  TEXTES : la langue de Windows, l'allemand par défaut
        // ---------------------------------------------------------------------
        static string Sprache()
        {
            string l = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName;
            return (l == "fr" || l == "en" || l == "tr" || l == "pl" || l == "ro") ? l : "de";
        }

        static readonly string[] SPRACHEN = { "de", "fr", "en", "tr", "pl", "ro" };

        static readonly Dictionary<string, string[]> TEXTE = new Dictionary<string, string[]>
        {
            { "fertig_titel", new string[] {
                "Josan Cockpit ist installiert",
                "Josan Cockpit est installé",
                "Josan Cockpit is installed",
                "Josan Cockpit yüklendi",
                "Josan Cockpit jest zainstalowany",
                "Josan Cockpit este instalat" } },
            { "fertig_text", new string[] {
                "Du findest die App im Startmenü und auf dem Desktop. Updates kommen automatisch, du musst nie etwas herunterladen.",
                "Tu trouves l'app dans le menu Démarrer et sur le Bureau. Les mises à jour arrivent toutes seules, tu n'as jamais rien à télécharger.",
                "You will find the app in the Start menu and on the desktop. Updates arrive automatically, you never have to download anything.",
                "Uygulamayı Başlat menüsünde ve masaüstünde bulursun. Güncellemeler otomatik gelir, hiçbir şey indirmen gerekmez.",
                "Aplikację znajdziesz w menu Start i na pulpicie. Aktualizacje przychodzą automatycznie, nie musisz niczego pobierać.",
                "Găsești aplicația în meniul Start și pe desktop. Actualizările vin automat, nu trebuie să descarci nimic." } },
            { "oeffnen", new string[] {
                "App öffnen", "Ouvrir l'app", "Open app", "Uygulamayı aç", "Otwórz aplikację", "Deschide aplicația" } },
            { "schliessen", new string[] {
                "Schließen", "Fermer", "Close", "Kapat", "Zamknij", "Închide" } },
            { "frage_entfernen", new string[] {
                "Josan Cockpit von diesem Computer entfernen?",
                "Supprimer Josan Cockpit de cet ordinateur ?",
                "Remove Josan Cockpit from this computer?",
                "Josan Cockpit bu bilgisayardan kaldırılsın mı?",
                "Usunąć Josan Cockpit z tego komputera?",
                "Elimini Josan Cockpit de pe acest computer?" } },
            { "entfernt", new string[] {
                "Josan Cockpit wurde entfernt. Dein Konto und deine Daten bleiben erhalten.",
                "Josan Cockpit a été supprimé. Ton compte et tes données sont conservés.",
                "Josan Cockpit has been removed. Your account and your data are kept.",
                "Josan Cockpit kaldırıldı. Hesabın ve verilerin korunuyor.",
                "Josan Cockpit został usunięty. Twoje konto i dane pozostają zachowane.",
                "Josan Cockpit a fost eliminat. Contul și datele tale rămân păstrate." } },
            { "fehler", new string[] {
                "Die Installation ist fehlgeschlagen.",
                "L'installation a échoué.",
                "The installation failed.",
                "Kurulum başarısız oldu.",
                "Instalacja nie powiodła się.",
                "Instalarea a eșuat." } },
        };

        static string T(string schluessel)
        {
            string[] w;
            if (!TEXTE.TryGetValue(schluessel, out w)) return schluessel;
            int i = Array.IndexOf(SPRACHEN, Sprache());
            return w[i < 0 ? 0 : i];
        }
    }
}
