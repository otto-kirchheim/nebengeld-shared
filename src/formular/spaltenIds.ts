import type { SeitenDef, SonderZeileZelle, Spalte, TabellenDef } from './types';

/**
 * Spalte, die eine Sonderzeilen-Zelle meint. Mit `spaltenId` zählt allein die ID: führt die
 * Spaltenliste sie nicht (seiteneigene Spalten), wird die Zelle ausgelassen. Ohne ID gilt die
 * Position (`spaltenIndex`).
 *
 * @param spalten - Spalten der Tabelle bzw. des Seitenbereichs.
 * @param zelle - Sonderzeilen-Zelle.
 * @returns Die gemeinte Spalte, `undefined` wenn die Liste sie nicht führt.
 */
export function spalteFuerZelle(spalten: Spalte[], zelle: SonderZeileZelle): Spalte | undefined {
  return zelle.spaltenId ? spalten.find(spalte => spalte.id === zelle.spaltenId) : spalten[zelle.spaltenIndex];
}

/** Zufällig statt fortlaufend: die ID einer gelöschten Spalte wird nie neu vergeben. */
function zufallsId(): string {
  return Math.random().toString(36).slice(2, 10);
}

/**
 * Gibt jeder Spalte ohne ID (oder mit in derselben Liste doppelter ID) eine.
 *
 * @param spalten - Spaltenliste.
 * @param neueId - Erzeugt eine neue ID.
 * @param vorbild - Spalten, deren ID an gleicher Position übernommen wird.
 * @returns Die Liste; dieselbe Referenz, wenn nichts zu ändern war.
 */
function mitIds(spalten: Spalte[], neueId: () => string, vorbild: Spalte[] = []): Spalte[] {
  const vergeben = new Set<string>();
  let geaendert = false;
  const neu = spalten.map((spalte, index) => {
    if (spalte.id && !vergeben.has(spalte.id)) {
      vergeben.add(spalte.id);
      return spalte;
    }
    const alt = vorbild[index]?.id;
    const id = alt && !vergeben.has(alt) ? alt : neueId();
    vergeben.add(id);
    geaendert = true;
    return { ...spalte, id };
  });
  return geaendert ? neu : spalten;
}

/**
 * Trägt die Sonderzeilen-Zellen einer Tabelle nach: Zellen ohne `spaltenId` bekommen die ID der
 * Spalte an ihrer Position, bei allen anderen folgt `spaltenIndex` der ID. Zellen, die weder über
 * ID noch über Position eine Spalte treffen, bleiben unverändert.
 *
 * @param tabelle - Tabelle, deren Spalten bereits IDs tragen.
 * @returns Die Tabelle; dieselbe Referenz, wenn nichts zu ändern war.
 */
function mitZellenIds(tabelle: TabellenDef): TabellenDef {
  if (!tabelle.sonderzeilen) return tabelle;
  let geaendert = false;
  const sonderzeilen = Object.fromEntries(
    Object.entries(tabelle.sonderzeilen).map(([name, zeile]) => [
      name,
      {
        ...zeile,
        zellen: zeile.zellen.map(zelle => {
          if (zelle.spaltenId) {
            const spaltenIndex = tabelle.spalten.findIndex(spalte => spalte.id === zelle.spaltenId);
            if (spaltenIndex < 0 || spaltenIndex === zelle.spaltenIndex) return zelle;
            geaendert = true;
            return { ...zelle, spaltenIndex };
          }
          const spaltenId = tabelle.spalten[zelle.spaltenIndex]?.id;
          if (!spaltenId) return zelle;
          geaendert = true;
          return { ...zelle, spaltenId };
        }),
      },
    ]),
  );
  return geaendert ? { ...tabelle, sonderzeilen } : tabelle;
}

/**
 * Vergibt feste Spalten-IDs und verknüpft die Sonderzeilen damit. Idempotent.
 *
 * Seiteneigene Spalten übernehmen die ID der Tabellenspalte an gleicher Position NUR, wenn weder
 * die Tabelle noch die Seitenliste bisher eine ID trug (alte Vorlage: dort galt die Position, die
 * Ausgabe bleibt so gleich). Sonst bekommen neue Spalten eine eigene ID -- eine neu angelegte
 * Seitenspalte darf nicht die Summe einer fremden Tabellenspalte erben.
 *
 * @param konfig - Seiten und Tabellen einer Vorlagen-Version.
 * @param neueId - Erzeugt eine neue ID (Tests: fortlaufend).
 * @returns Die Konfiguration mit IDs; dieselbe Referenz, wenn nichts zu ändern war.
 */
export function mitSpaltenIds<K extends { seiten: SeitenDef[]; tabellen: Record<string, TabellenDef> }>(
  konfig: K,
  neueId: () => string = zufallsId,
): K {
  let geaendert = false;
  const ohneIds = new Set<string>();
  const tabellen = Object.fromEntries(
    Object.entries(konfig.tabellen).map(([name, tabelle]) => {
      if (!tabelle.spalten.some(spalte => spalte.id)) ohneIds.add(name);
      const spalten = mitIds(tabelle.spalten, neueId);
      const neu = mitZellenIds(spalten === tabelle.spalten ? tabelle : { ...tabelle, spalten });
      if (neu !== tabelle) geaendert = true;
      return [name, neu];
    }),
  );
  const seiten = konfig.seiten.map(seite => {
    let seiteGeaendert = false;
    const bereiche = seite.bereiche.map(bereich => {
      if (!bereich.spalten) return bereich;
      const alt = ohneIds.has(bereich.tabelle) && !bereich.spalten.some(spalte => spalte.id);
      const spalten = mitIds(bereich.spalten, neueId, alt ? tabellen[bereich.tabelle]?.spalten : undefined);
      if (spalten === bereich.spalten) return bereich;
      seiteGeaendert = true;
      return { ...bereich, spalten };
    });
    if (!seiteGeaendert) return seite;
    geaendert = true;
    return { ...seite, bereiche };
  });
  return geaendert ? { ...konfig, seiten, tabellen } : konfig;
}
