import { describe, expect, it } from 'bun:test';
import {
  BUNDESLAENDER,
  BUNDESLAND_CODES,
  ENTGELTGRUPPEN,
  ENTGELTGRUPPEN_ALLE,
  ENTGELTGRUPPEN_ZWISCHENSTUFEN,
  entgeltgruppeDavor,
  entgeltgruppeSerie,
} from '../src/stammdaten';

describe('BUNDESLAENDER', () => {
  it('deckt genau die Codes von BUNDESLAND_CODES ab, in gleicher Reihenfolge', () => {
    expect(BUNDESLAENDER.map(b => b.value)).toEqual([...BUNDESLAND_CODES]);
  });
});

describe('ENTGELTGRUPPEN', () => {
  it.each(Object.entries(ENTGELTGRUPPEN))('Serie %s: erste Ziffer passt, keine Duplikate', (serie, liste) => {
    expect(liste.every(eg => eg.startsWith(serie))).toBe(true);
    expect(new Set(liste).size).toBe(liste.length);
    expect(liste.length).toBeGreaterThan(0);
  });

  it('enthält die Zwischengruppen an der fachlichen Stelle', () => {
    expect(ENTGELTGRUPPEN['2'].slice(5, 10)).toEqual(['206', '266', '277', '207', '288']);
    expect(ENTGELTGRUPPEN['3'].slice(3, 6)).toEqual(['304', '355', '305']);
    expect(ENTGELTGRUPPEN['5'].slice(6, 9)).toEqual(['507', '588', '508']);
  });
});

describe('entgeltgruppeSerie', () => {
  it.each([
    ['104', '1'],
    ['277', '2'],
    ['447', '4'],
    ['999', undefined],
    ['A8', undefined],
    ['EG 5', undefined],
    ['', undefined],
    [undefined, undefined],
  ])('%s -> %s', (eingabe, erwartet) => {
    expect(entgeltgruppeSerie(eingabe)).toBe(erwartet);
  });
});

describe('ENTGELTGRUPPEN_ZWISCHENSTUFEN', () => {
  it('sind alle in ENTGELTGRUPPEN enthalten', () => {
    for (const stufe of ENTGELTGRUPPEN_ZWISCHENSTUFEN) expect(ENTGELTGRUPPEN_ALLE).toContain(stufe);
  });
});

describe('entgeltgruppeDavor', () => {
  it.each([
    ['104', '103'],
    ['101', ''],
    ['207', '206'],
    ['208', '207'],
    ['288', '207'],
    ['266', '206'],
    ['277', '206'],
    ['209', '208'],
    ['305', '304'],
    ['355', '304'],
    ['306', '305'],
    ['508', '507'],
    ['588', '507'],
    ['443', '442'],
    ['442', ''],
    ['A8', ''],
    ['999', ''],
    ['', ''],
    [undefined, ''],
  ])('%s -> "%s"', (eingabe, erwartet) => {
    expect(entgeltgruppeDavor(eingabe)).toBe(erwartet);
  });
});
