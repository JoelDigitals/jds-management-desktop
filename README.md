# JDS Management – Desktop-App

Desktop-Client (Electron) für [JDS Management](https://jds-management.de) von [Joel Digitals](https://joel-digitals.de).
Die App öffnet die Weboberfläche in einem eigenen Fenster und ergänzt sie um Tray-Symbol,
Ungelesen-Badge, `jds://`-Deep-Links und einen lokalen Passkey-Speicher.

Lizenz: [MIT](LICENSE)

## Download

Fertige, signierte Installer gibt es unter **Releases** in diesem Repository und im
[JDS AppStore](https://jds-appstore.de).

## Entwickeln

```powershell
npm ci
npm start              # App starten
npm run dist-win       # Windows-Build in "JDS Management-win32-x64/"
npm run dist-installer # Installer (benötigt Inno Setup 6, iscc im PATH)
npm run dist-linux     # Linux-AppImage
```

## Code signing policy

Free code signing provided by [SignPath.io](https://signpath.io), certificate by
[SignPath Foundation](https://signpath.org).

- Signiert werden ausschließlich Builds, die der GitHub-Actions-Workflow
  [`release.yml`](.github/workflows/release.yml) aus dem Quellcode dieses Repositorys erzeugt hat.
- Committers und Reviewers: [JoelDigitals](https://github.com/JoelDigitals)
- Approvers: [JoelDigitals](https://github.com/JoelDigitals)
- Jede Release-Signatur wird manuell von einem Approver freigegeben.

## Datenschutz

Die App verbindet sich nur mit dem JDS-Management-Dienst (`https://jds-management.de`) und lädt
Grafiken von `joel-digitals.de`. Es werden keine weiteren Informationen an andere Systeme im Netzwerk
übertragen, außer wenn der Nutzer es ausdrücklich veranlasst. Passkeys werden ausschließlich lokal
unter `%APPDATA%\jds-management\passkeys.json` gespeichert und mit Windows DPAPI (an dein Windows-Konto gebunden) verschlüsselt.
