; ============================================================
;  JDS Management – Inno Setup Script
;  Joel Digitals | https://joel-digitals.de
; Version 2.0.2
; Versionsnummer wird in CI per  iscc /DAppVersion=x.y.z  gesetzt.
; ============================================================

#ifndef AppVersion
  #define AppVersion "2.0.2"
#endif

[Setup]
AppName=JDS Management
AppVersion={#AppVersion}
AppVerName=JDS Management
AppPublisher=Joel Digitals
AppPublisherURL=https://joel-digitals.de
AppSupportURL=https://joel-digitals.de/kontakt/
AppUpdatesURL=https://jds-management.de/downloads/
AppCopyright=Copyright © 2026 Joel Digitals

; Installation-Pfad
DefaultDirName={autopf}\JDS Management
DefaultGroupName=JDS Management
DisableDirPage=no
DisableProgramGroupPage=yes

; Icons
SetupIconFile=icon.ico
UninstallDisplayIcon={app}\JDS Management.exe
UninstallDisplayName=JDS Management

; Wizard-Bilder (BMP: 164x314 groß, 55x58 klein)
WizardImageFile=wizard-large.bmp
WizardSmallImageFile=wizard-small.bmp
WizardStyle=modern
WizardImageStretch=no
WizardImageBackColor=$0E0F12

; Lizenz – wird im Installer angezeigt und muss bestätigt werden
LicenseFile=LICENSE

; Output
OutputDir=.
OutputBaseFilename=JDS_Management_Setup_v{#AppVersion}
Compression=lzma2/ultra64
SolidCompression=yes

; Mindest-Windows-Version: Windows 10
MinVersion=10.0

; Kein Admin-Rechte-Zwang, funktioniert auch ohne
PrivilegesRequired=lowest
PrivilegesRequiredOverridesAllowed=dialog

; Setup-Sprache
ShowLanguageDialog=no

; Installer-Metadaten
VersionInfoVersion={#AppVersion}
VersionInfoCompany=Joel Digitals
VersionInfoDescription=JDS Management Installer
VersionInfoCopyright=Copyright © 2026 Joel Digitals
VersionInfoProductName=JDS Management
VersionInfoProductVersion={#AppVersion}

[Languages]
Name: "german"; MessagesFile: "compiler:Languages\German.isl"

[Messages]
; Eigene Texte für den deutschen Installer
WelcomeLabel1=Willkommen beim Setup vom [bold]JDS Management[/bold]
WelcomeLabel2=Dieses Programm installiert das JDS Management in der Version {#AppVersion} auf Ihrem Computer.%n%nDas JDS Management ist ein Produkt von Joel Digitals.%n%nBitte schließen Sie alle anderen Programme, bevor Sie mit der Installation fortfahren.
FinishedLabel=Die Installation vom [name] wurde erfolgreich abgeschlossen.%n%nKlicken Sie auf [bold]Fertig stellen[/bold], um das Setup zu beenden.
ClickNext=Klicken Sie auf [bold]Weiter[/bold], um fortzufahren, oder auf [bold]Abbrechen[/bold], um das Setup zu beenden.

[Tasks]
Name: "desktopicon";    Description: "Desktop-Verknüpfung erstellen";    GroupDescription: "Zusätzliche Symbole:"; Flags: unchecked
Name: "startupicon";    Description: "Beim Windows-Start automatisch starten"; GroupDescription: "Autostart:";          Flags: unchecked

[Files]
; Haupt-App (Electron-Build)
; WICHTIG: Ordnername ggf. anpassen (Ergebnis von electron-packager / electron-builder)
Source: "JDS Management-win32-x64\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

; Lizenz & rechtliche Dokumente mitliefern
Source: "LICENSE"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
; Startmenü
Name: "{group}\JDS Management";           Filename: "{app}\JDS Management.exe"; Comment: "JDS Management von Joel Digitals"
Name: "{group}\JDS Management deinstallieren"; Filename: "{uninstallexe}"

; Desktop (optional)
Name: "{autodesktop}\JDS Management";     Filename: "{app}\JDS Management.exe"; Tasks: desktopicon; Comment: "JDS Management von Joel Digitals"

; Autostart (optional)
Name: "{userstartup}\JDS Management";     Filename: "{app}\JDS Management.exe"; Tasks: startupicon

[Registry]
; App in der Systemsteuerung (Programme & Features) sauber eintragen
Root: HKCU; Subkey: "Software\Joel Digitals\JDS Management"; ValueType: string; ValueName: "Version";      ValueData: "{#AppVersion}";              Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Joel Digitals\JDS Management"; ValueType: string; ValueName: "InstallPath";  ValueData: "{app}";                      Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Joel Digitals\JDS Management"; ValueType: string; ValueName: "Publisher";    ValueData: "Joel Digitals";               Flags: uninsdeletekey

; Deep-Link-Protokoll "jds://" registrieren, damit Links von der Webseite/App
; (z.B. jds://task/42/) diese Desktop-App direkt öffnen. Als HKCU (kein Admin
; nötig, passend zu PrivilegesRequired=lowest). Electron registriert das
; Protokoll zusätzlich zur Laufzeit selbst (app.setAsDefaultProtocolClient),
; dieser Eintrag greift aber bereits vor dem allerersten App-Start.
Root: HKCU; Subkey: "Software\Classes\jds";                     ValueType: string; ValueName: "";             ValueData: "URL:JDS Protocol";           Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\jds";                     ValueType: string; ValueName: "URL Protocol"; ValueData: "";                           Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\jds\DefaultIcon";         ValueType: string; ValueName: "";             ValueData: "{app}\JDS Management.exe,0"; Flags: uninsdeletekey
Root: HKCU; Subkey: "Software\Classes\jds\shell\open\command";  ValueType: string; ValueName: "";             ValueData: """{app}\JDS Management.exe"" ""%1"""; Flags: uninsdeletekey

[Run]
; Nach Installation: App direkt starten (optional)
Filename: "{app}\JDS Management.exe"; Description: "JDS Management jetzt starten"; Flags: nowait postinstall skipifsilent

; Lizenz im Browser öffnen (optional)
; Filename: "{app}\license.txt"; Description: "Lizenzvereinbarung anzeigen"; Flags: shellexec postinstall skipifsilent unchecked

[UninstallDelete]
; Beim Deinstallieren auch den App-Datenordner entfernen (Logs, Cache)
; Passkeys werden bewusst NICHT gelöscht (Nutzerdaten)
Type: filesandordirs; Name: "{app}"

[Code]
// Zeigt beim ersten Start nach der Installation einen Hinweis
procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssPostInstall then
  begin
    // Installationsdatum speichern
    RegWriteStringValue(HKEY_CURRENT_USER,
      'Software\Joel Digitals\JDS Management',
      'InstallDate',
      GetDateTimeString('dd.mm.yyyy', '-', ':'));
  end;
end;

// Prüft ob eine alte Version bereits installiert ist
function InitializeSetup(): Boolean;
var
  OldVersion: String;
begin
  Result := True;
  if RegQueryStringValue(HKEY_CURRENT_USER, 'Software\Joel Digitals\JDS Management', 'Version', OldVersion) then
  begin
    if OldVersion = '2.0.0' then
    begin
      if MsgBox('JDS Management 2.0.0 ist bereits installiert.' + #13#10 +
                'Möchten Sie die Installation trotzdem fortsetzen?',
                mbConfirmation, MB_YESNO) = IDNO then
        Result := False;
    end;
  end;
end;
