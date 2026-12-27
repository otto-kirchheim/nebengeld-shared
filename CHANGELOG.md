# Changelog (Shared)

Dieses Changelog fasst die Änderungen am Paket `@otto-kirchheim/nebengeld-shared` je Release zusammen. Unter
„Unveröffentlicht“ steht, was seit dem letzten Release dazugekommen ist (wird beim Commit gepflegt); die Einzelheiten
stehen in den Commit-Nachrichten.

## Unveröffentlicht

### Neu

- Feste Spalten-ID für Sonderzeilen: `Spalte.id` und `SonderZeileZelle.spaltenId` (`spaltenIndex` bleibt Rückfall für
  Vorlagen ohne ID), dazu `mitSpaltenIds()` und `spalteFuerZelle()`.
- `ADMIN_RECHTE_FELDER` (Typ `AdminRecht`): die Einzelrechte, die nur der Super-Admin vergibt, für Frontend und Backend.

### Änderungen

- Changelog je Release statt je Aufgabe: Änderungen werden beim Commit unter „Unveröffentlicht“ eingetragen, das Release stempelt den Abschnitt und legt das GitHub-Release an; `commit-msg`-Hook prüft Commit-Nachrichten.

## 0.10.0 (2026-12-20)

### Neu

- PDF-Formate als Muster: `Format` (Freitext) statt `FormatName`, geprüft mit `pruefeFormat`.
- Festwerte aus shared: Bundesland, Entgeltgruppen je Serie samt Vorschlag „Stufe davor“, Vorschläge für Gewerk und
  Grundtätigkeit.

### Behoben

- Die Format-Prüfung ist strenger (Tausenderpunkt in 3er-Gruppen, Stellenzahl, Token-Folgen wie `DDD`); alte Formatnamen
  gelten nur für eigene Einträge (`constructor` zählt nicht mehr als altes Format).

### Änderungen

- Bun 1.5, TypeScript 7.1, Lint, Format und CI; ein atomarer Push für `main` und `dev`, Dependabot.
- Kein `prepare`-Skript mehr: Git-Hooks für die Entwicklung einmalig per `bun run hooks` einrichten.

## 0.9.3 (2026-10-29)

### Neu

- Admin-Zeilen kennen das optionale Feld `adminForStuetzpunkte` (Stützpunkt-Einschränkung für Team-Admins, abgeglichen gegen `Pers.ErsteTkgSt`).

## 0.9.2 (2026-10-28)

### Neu

- `scripts/deploy.sh --force`: Ein Release ist auch ohne Änderung unter `src/` möglich (zum Beispiel für Abhängigkeits- und Skript-Updates), damit Frontend und Backend einen `main`-Stand statt eines dev-Pins nutzen.

### Änderungen

- Entwicklungsabhängigkeit `@types/bun` auf 1.4.4 aktualisiert.
