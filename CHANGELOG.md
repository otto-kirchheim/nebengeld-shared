# Changelog (Shared)

Dieses Changelog dokumentiert Aenderungen am Shared-Paket `@otto-kirchheim/nebengeld-shared`.

## 2026-12-26 (1)

### feat (feste Spalten-ID für Sonderzeilen)

- Neu `Spalte.id` und `SonderZeileZelle.spaltenId`; `spaltenIndex` bleibt Rückfall für Vorlagen ohne ID.
- Neu `formular/spaltenIds.ts`: `mitSpaltenIds()` vergibt IDs (alte Vorlagen nach Position, Ausgabe bleibt gleich),
  `spalteFuerZelle()` löst eine Zelle auf.

## 2026-12-20 (2)

### chore (atomarer Push, Dependabot)

- `scripts/deploy.sh` veroeffentlicht `main` und `dev` mit einem `git push --atomic`.
- Dependabot (bun, GitHub Actions) gegen `dev`.

## 2026-12-20 (1)

### chore (Bun 1.5, TypeScript 7.1, Lint, Format, CI)

- Bun 1.5.0 (`.bun-version`, `@types/bun` 1.5), `typescript` 7.1 (vorher 6.0; `bun check` ist eingebaut und braucht das Paket nicht).
- Neu `bun run lint` (`bun lint`, Standardregeln), `format` und `format:check` mit `.prettierrc` im Frontend-Stil;
  nur zwei Testdateien umformatiert, `src/` unveraendert.
- Pre-Commit formatiert die gestagten Dateien unter `src/` und `tests/`, lintet die gestagten Dateien, danach `typecheck`. Muss eine teilweise gestagte Datei
  formatiert werden, bricht der Commit ab.
- `bunfig.toml`: `minimumReleaseAge` 3 Tage.
- Neu `.github/workflows/ci.yml`: typecheck, lint, format:check, test auf `dev`, `main` und Pull Requests.

## 2026-12-15 (8)

### fix (alte Formatnamen: nur eigene Eintraege)

- Neu `alterFormatErsatz(name)`: Ersatzmuster eines alten Formatnamens, geprueft mit `Object.hasOwn`. `pruefeFormat` nutzt es
  statt `ALTE_FORMATE[muster]`; ein Name wie `constructor` oder `toString` (Eigenschaft von `Object.prototype`) galt
  bisher als "altes Format". Die Migration `migrate-format-muster.ts` (backend) nutzt dieselbe Funktion.

## 2026-12-15 (7)

### chore (kein `prepare`-Skript mehr)

- `"prepare": "husky"` entfaellt: bei einer Git-Abhaengigkeit lief es beim Installieren im Konsumenten (ohne husky, ohne Hooks)
  und wurde dort von Bun als blockiertes Postinstall gemeldet bzw. ueber `trustedDependencies` sinnlos ausgefuehrt.
- Git-Hooks fuer die Entwicklung in diesem Paket einmalig per `bun run hooks` (= `husky`) einrichten, z. B. nach einem frischen Klon.

## 2026-12-15 (6)

### fix (Format-Pruefung strenger), feat (Taetigkeits-Vorschlaege)

- `pruefeFormat`: Punkt als Tausendertrenner muss 3er-Gruppen bilden (Dezimaltrenner ist das Komma); Ziffern
  1-9 ausserhalb des Zahlenmusters und ein `-` im Praefix sind Fehler (das Vorzeichen setzt das Format
  selbst); hoechstens 21 Stellen vor und 100 nach dem Komma; Token-Folgen wie `DDD`, `MMMMM`, `HHH` sind kein Token.
- Alle Vorschlaege (`FORMAT_VORSCHLAEGE`) und die migrierten Produktionsvorlagen bleiben gueltig.
- `GRUNDTAETIGKEIT_VORSCHLAEGE` um `LST-Elektroniker` und `Werkmeister` ergaenzt.

## 2026-12-15 (5)

### feat (Festwerte: Bundesland, Entgeltgruppe, Vorschlagslisten)

- Neu `stammdaten.ts`: `BUNDESLAND_CODES`/`BUNDESLAENDER` (eine Quelle statt vier Kopien im Frontend und
  Backend), `ENTGELTGRUPPEN` je Serie (erste Ziffer: 101-113, 201-213 mit 266/277/288, 301-313 mit 355,
  442-447, 501-513 mit 588, 601-613; Reihenfolge = fachliche Rangfolge, Zwischenstufen sind die Werte ueber x13 ausser Serie 4), `ENTGELTGRUPPEN_ALLE`,
  `ENTGELTGRUPPEN_ZWISCHENSTUFEN` (266, 277, 288, 355, 588), `entgeltgruppeSerie`, `entgeltgruppeDavor`
  (Vorschlag fuer EA: regulaere Stufe davor in der Serie, Zwischenstufen uebersprungen: 208 und 288 -> 207),
  `GEWERK_VORSCHLAEGE` (LST, FB, OL, 50Hz) und `GRUNDTAETIGKEIT_VORSCHLAEGE`.
- Bewusst keine Admin-Pflege: Aenderung = Release dieses Pakets. `Pers.Entgeltgruppe` wird nicht hart
  validiert (Bestandswerte wie "EG 5" duerfen das Speichern nicht blockieren).

## 2026-10-29 (4)

### feat (PDF-Formate als Muster)

- `FormatName` entfaellt; `Feld`/`Spalte`/`SonderZeileZelle.format` sind jetzt `Format` (Freitext).
- Neu `formular/format.ts`: `pruefeFormat` (Art `schluessel`/`zahl`/`datum` oder Fehlermeldung),
  `zerlegeZahlenmuster` (Tausendertrenner `.` oder Leerzeichen, Gruppengroesse aus dem Muster), `datumTokens`, `findeFormatPlatzhalter`, `sammleFormatFehler`,
  `FORMAT_SCHLUESSEL` (`@liste`, `@grossbuchstaben`, `@jaNein`, `@oe`) und `ALTE_FORMATE`
  (alter Name -> Muster, fuer Migration und Fehlermeldung).

## 2026-10-28 (3)

### feat (`IUserAdminRow.adminForStuetzpunkte`)

- Neues optionales Feld `adminForStuetzpunkte?: string[]` im Admin-Wire-Typ: zusaetzliche
  Stuetzpunkt-Einschraenkung (Abgleich gegen `Pers.ErsteTkgSt`) fuer Team-Admins und den
  Team-Bereich von Org-Admins.

## 2026-10-27 (2)

### feat (`scripts/deploy.sh --force`)

- Neue Option `--force`: releast auch ohne Aenderung unter `src/` (z. B. Dependency-/Skript-Updates), damit frontend/backend einen `main`-Stand statt eines dev-Pins nutzen. Ohne `--force` unveraendert: kein Release ohne `src/`-Aenderung. Root-`release.sh` fragt in Schritt 2 danach.

## 2026-10-27 (1)

### chore (Dependency-Update)

- `@types/bun` 1.4.0 -> 1.4.4 (nur devDependency, `bun.lock` aktualisiert).
- Verifiziert: `typecheck` und `test` (11 pass) gruen.
