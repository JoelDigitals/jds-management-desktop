# SignPath Foundation – kostenlose Code-Signatur beantragen

Ziel: `JDS Management.exe`, alle DLLs und der Installer werden mit einem von Microsoft
vertrauten Zertifikat signiert. Dann blockt Smart App Control die App nicht mehr.
Alles kostenlos (nur für Open-Source-Projekte).

## 0. Vorher (einmalig)

1. **Öffentliches GitHub-Repository anlegen**, z. B. `jds-management-desktop`.
2. **Passkey-Speicher:** Ist ab 2.0.2 auf Windows DPAPI (`safeStorage`) umgestellt. Der alte feste AES-Schlüssel
   (`LEGACY_KEY` in `index.html`) wird nur noch zum Lesen und automatischen Migrieren alter Einträge genutzt.
   **Vor dem ersten Release auf einem echten Windows-Rechner testen** (siehe unten), denn das ließ sich
   bisher nicht automatisiert prüfen.
3. `*.pfx`, `zertifikat*` und `license.txt` sind in `.gitignore` – **nie committen**.
   Die privaten Schlüssel liegen aktuell in diesem Ordner.

## 1. Antrag stellen

Formular: <https://signpath.org/apply> (Anforderungen: <https://signpath.org/terms>)

Vorschläge für die Antworten:

| Feld | Inhalt |
|---|---|
| Projektname | JDS Management Desktop |
| Repository | URL des öffentlichen GitHub-Repos |
| Lizenz | MIT (OSI-genehmigt) |
| Beschreibung | Desktop-Client (Electron) für den JDS-Management-Dienst von Joel Digitals: eigenes Fenster, Tray, Badge, jds://-Links |
| Homepage | https://joel-digitals.de |
| Build-System | GitHub Actions (`.github/workflows/release.yml`), gehostete Runner |
| Code-Signing-Policy | Abschnitt „Code Signing Policy" in der README |
| Datenschutzerklärung | Abschnitt „Datenschutz" in der README |

## 2. Nach der Zusage in SignPath einrichten

1. Projekt mit dem Slug `jds-management-desktop` anlegen.
2. Zwei Artifact Configurations anlegen und den Inhalt einfügen:
   - Slug `app` → [`signpath/artifact-configuration-app.xml`](../signpath/artifact-configuration-app.xml)
   - Slug `installer` → [`signpath/artifact-configuration-installer.xml`](../signpath/artifact-configuration-installer.xml)
3. Signing Policies `test-signing` und `release-signing` (Letztere mit manueller Freigabe).
4. GitHub als Trusted Build System verbinden (SignPath-GitHub-App installieren).
5. In GitHub unter *Settings → Secrets and variables → Actions*:
   - Secret `SIGNPATH_API_TOKEN`
   - Variable `SIGNPATH_ORGANIZATION_ID`

## 3. Release auslösen

```powershell
git tag v2.0.2
git push origin v2.0.2
```

Der Workflow baut, lässt bei SignPath signieren (du gibst die Release-Signatur frei) und legt
Installer und Portable-ZIP im GitHub Release ab. Danach beide Dateien im JDS AppStore hochladen
(Plattform „Windows").

## Bekannte Einschränkung

Inno Setup erzeugt den Deinstaller (`unins000.exe`) beim Installieren aus dem Setup-Stub. Er ist bei
externer Signatur nicht signiert und kann von Smart App Control blockiert werden. Deshalb gibt es
zusätzlich das signierte Portable-ZIP; die Deinstallation geht notfalls durch Löschen des Ordners.

## Test vor dem Release (Passkey-Migration)

1. Version 2.0.1 mit einem gespeicherten Passkey installieren und starten.
2. 2.0.2 darüber installieren und starten: der Passkey muss weiter funktionieren.
3. `%APPDATA%\jds-management\passkeys.json` öffnen: jedes `password` beginnt mit `v2:`; die `.bak`-Datei ebenfalls.
