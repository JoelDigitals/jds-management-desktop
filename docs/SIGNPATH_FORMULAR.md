# SignPath-Formular – Antworten zum Einfügen

Formular: <https://signpath.org/apply> · Bedingungen: <https://signpath.org/terms>
**Nicht abgeschickt.** Felder in `[eckigen Klammern]` musst du mit echten Angaben füllen.

| Feld | Antwort |
|---|---|
| Project Name | JDS Management Desktop |
| Repository URL | https://github.com/JoelDigitals/jds-management-desktop |
| Homepage URL | https://github.com/JoelDigitals/jds-management-desktop |
| Download URL | https://github.com/JoelDigitals/jds-management-desktop/releases (erst eintragen, wenn dort ein Release liegt; die README nennt SignPath bereits) |
| Privacy Policy URL | https://github.com/JoelDigitals/jds-management-desktop#datenschutz |
| Wikipedia URL | leer lassen |
| Tagline | Desktop client for the JDS Management business platform by Joel Digitals. |
| Category | Business / Productivity (nächstpassende Auswahl im Dropdown) |
| Description | JDS Management Desktop is an Electron-based desktop client for the JDS Management web platform (jds-management.de). It provides a dedicated app window, system tray access, unread badges, jds:// deep links and a locally encrypted password store. |
| Reputation | siehe unten |
| Maintainer Type | Individual |
| Build System | GitHub Actions |
| First / Last Name | Joel / Nicolay |
| Email | [E-Mail für das SignPath-Konto, z. B. support@joel-digitals.com] |
| Company Name | Joel Digitals |
| Discovery Channel | [wahrheitsgemäß auswählen] |

## Reputation (Entwurf, nur Wahres eintragen)

> The project is the official desktop client of the JDS Management platform, which is operated by Joel Digitals (https://joel-digitals.de) and publicly available at https://jds-management.de. The client has been distributed since version 2.0.0 and is also offered in the JDS AppStore (https://jds-appstore.de). [Ergänzen: Anzahl Nutzer/Downloads, AppStore-Link zum Eintrag, Presse/Blog, Kundenreferenzen.]

## Ehrliche Einschätzung

SignPath schreibt: Programme, die man herunterladen und ausführen kann, brauchen eine
**„certain verifiable reputation"**, und sie signieren keinen Code, „that nobody knows". Das Repo ist neu
(0 Sterne, keine Releases). Die Chance steigt, wenn du vor dem Antrag:

1. **mindestens ein GitHub-Release** hast (die Bedingung „Released" verlangt die Form, die signiert werden soll),
2. den **AppStore-Eintrag** mit Funktionsbeschreibung verlinkst (Bedingung „Documented"),
3. belegbare Nutzung nennst (Downloads, Kunden, Verlinkungen),
4. **Zwei-Faktor-Authentifizierung** für GitHub aktiviert hast (Pflicht; für SignPath später ebenfalls).

Wird der Antrag abgelehnt, bleibt der Weg über den Microsoft Store (kostenlos, Microsoft signiert).

## Hinweis zum Umfang der Signatur

Die Foundation-Bedingungen verbieten, Upstream-Binaries (hier Chromium/Electron-DLLs) mit dem
Projektzertifikat zu signieren. Die Artifact-Konfiguration signiert deshalb nur `JDS Management.exe`
und den Installer. Ob Smart App Control die unsignierten, aber weit verbreiteten Electron-DLLs
durchlässt, ist nicht geprüft; das zeigt sich erst beim ersten signierten Test-Build.
