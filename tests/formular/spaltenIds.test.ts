import { describe, expect, it } from 'bun:test';
import { mitSpaltenIds, spalteFuerZelle } from '../../src/formular/spaltenIds';
import type { SeitenDef, Spalte, TabellenDef } from '../../src/formular/types';

const spalte = (key: string, id?: string): Spalte => ({ key, x: 0, size: 9, ...(id && { id }) });

const tabelle = (spalten: Spalte[], zellen: number[] = []): TabellenDef => ({
  quelle: 'Daten.BE',
  startY: 0,
  maxZeilen: 1,
  hoehe: 1,
  spalten,
  sonderzeilen: { summe: { zellen: zellen.map(spaltenIndex => ({ spaltenIndex, art: 'summe' })) } },
});

const seite = (spalten?: Spalte[]): SeitenDef => ({
  quelle: 0,
  felder: {},
  bereiche: [{ tabelle: 'haupt', ...(spalten && { spalten }) }],
});

const zaehler = () => {
  let n = 0;
  return () => `id${++n}`;
};

const ids = (spalten: Spalte[]) => spalten.map(s => s.id);

describe('mitSpaltenIds', () => {
  it('vergibt bei alten Vorlagen nach Position: Tabelle, Zellen und Seitenspalten', () => {
    const alt = {
      seiten: [seite([spalte('a'), spalte('b'), spalte('extra')])],
      tabellen: { haupt: tabelle([spalte('a'), spalte('b')], [1, 9]) },
    };
    const neu = mitSpaltenIds(alt, zaehler());
    expect(ids(neu.tabellen.haupt.spalten)).toEqual(['id1', 'id2']);
    expect(neu.tabellen.haupt.sonderzeilen!.summe!.zellen).toStrictEqual([
      { spaltenIndex: 1, art: 'summe', spaltenId: 'id2' },
      // Index ins Leere: keine ID, Rückfall bleibt
      { spaltenIndex: 9, art: 'summe' },
    ]);
    expect(ids(neu.seiten[0]!.bereiche[0]!.spalten!)).toEqual(['id1', 'id2', 'id3']);
    expect(alt.tabellen.haupt.spalten[0]!.id).toBeUndefined();
  });

  it('gibt ohne Änderung dieselbe Referenz zurück', () => {
    const fertig = mitSpaltenIds(
      { seiten: [seite([spalte('a')])], tabellen: { haupt: tabelle([spalte('a')], [0]) } },
      zaehler(),
    );
    expect(mitSpaltenIds(fertig, zaehler())).toBe(fertig);
    const ohneAlles = { seiten: [seite()], tabellen: {} };
    expect(mitSpaltenIds(ohneAlles)).toBe(ohneAlles);
  });

  it('erbt in eine geleerte Seitenliste keine Tabellen-ID', () => {
    const neu = mitSpaltenIds(
      { seiten: [seite([spalte('neu')])], tabellen: { haupt: tabelle([spalte('a', 'alpha')], [0]) } },
      zaehler(),
    );
    expect(ids(neu.seiten[0]!.bereiche[0]!.spalten!)).toEqual(['id1']);
  });

  it('erbt in eine Seitenliste mit IDs nichts an neue Spalten', () => {
    const neu = mitSpaltenIds(
      { seiten: [seite([spalte('neu'), spalte('a', 'seitig')])], tabellen: { haupt: tabelle([spalte('a')]) } },
      zaehler(),
    );
    expect(ids(neu.seiten[0]!.bereiche[0]!.spalten!)).toEqual(['id2', 'seitig']);
  });

  it('ersetzt in einer Liste doppelte IDs', () => {
    const neu = mitSpaltenIds(
      { seiten: [], tabellen: { haupt: tabelle([spalte('a', 'x'), spalte('b', 'x')]) } },
      zaehler(),
    );
    expect(ids(neu.tabellen.haupt.spalten)).toEqual(['x', 'id1']);
  });

  it('zieht spaltenIndex der ID nach und lässt verwaiste Zellen stehen', () => {
    const haupt = tabelle([spalte('a', 'alpha'), spalte('b', 'beta')]);
    haupt.sonderzeilen = {
      summe: {
        zellen: [
          { spaltenIndex: 0, spaltenId: 'beta', art: 'summe' },
          { spaltenIndex: 0, spaltenId: 'weg', art: 'kopf' },
        ],
      },
    };
    const neu = mitSpaltenIds({ seiten: [], tabellen: { haupt } });
    expect(neu.tabellen.haupt.sonderzeilen!.summe!.zellen.map(z => z.spaltenIndex)).toEqual([1, 0]);
  });

  it('vergibt ohne eigenen Erzeuger verschiedene IDs', () => {
    const neu = mitSpaltenIds({ seiten: [], tabellen: { haupt: tabelle([spalte('a'), spalte('b')]) } });
    const [a, b] = ids(neu.tabellen.haupt.spalten);
    expect(a).toBeTruthy();
    expect(a).not.toBe(b);
  });
});

describe('spalteFuerZelle', () => {
  const spalten = [spalte('a', 'alpha'), spalte('b', 'beta')];

  it('sucht mit spaltenId nur nach der ID', () => {
    expect(spalteFuerZelle(spalten, { spaltenIndex: 0, spaltenId: 'beta', art: 'summe' })).toBe(spalten[1]);
    expect(spalteFuerZelle(spalten, { spaltenIndex: 0, spaltenId: 'weg', art: 'summe' })).toBeUndefined();
  });

  it('nimmt ohne spaltenId die Position', () => {
    expect(spalteFuerZelle(spalten, { spaltenIndex: 1, art: 'summe' })).toBe(spalten[1]);
    expect(spalteFuerZelle(spalten, { spaltenIndex: 9, art: 'summe' })).toBeUndefined();
  });
});
