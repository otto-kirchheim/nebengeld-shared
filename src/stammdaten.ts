// ─── Festwerte für Auswahlfelder (Einstellungen, EA) ──────
// Eine Quelle für Oberfläche, Zod und Mongoose. Keine Admin-Pflege: Änderung = Release dieses Pakets.

// ─── Bundesland (Feiertagsregion) ────────────────────────
/**
 * Kürzel der Bundesländer als Feiertagsregion (`Pers.Bundesland`). Entspricht den Codes von
 * `Region` aus `feiertagejs`, aber ohne `BUND`/`ALL`/`AUGSBURG`. Das Frontend prüft die
 * Übereinstimmung per `satisfies Region` (dieses Paket kennt `feiertagejs` nicht).
 */
export const BUNDESLAND_CODES = [
  'BW',
  'BY',
  'BE',
  'BB',
  'HB',
  'HH',
  'HE',
  'MV',
  'NI',
  'NW',
  'RP',
  'SL',
  'SN',
  'ST',
  'SH',
  'TH',
] as const;

export type BundeslandCode = (typeof BUNDESLAND_CODES)[number];

/** Anzeigenamen, Reihenfolge wie in `BUNDESLAND_CODES` (alphabetisch nach Name). */
export const BUNDESLAENDER: readonly {
  value: BundeslandCode;
  label: string;
}[] = [
  { value: 'BW', label: 'Baden-Württemberg' },
  { value: 'BY', label: 'Bayern' },
  { value: 'BE', label: 'Berlin' },
  { value: 'BB', label: 'Brandenburg' },
  { value: 'HB', label: 'Bremen' },
  { value: 'HH', label: 'Hamburg' },
  { value: 'HE', label: 'Hessen' },
  { value: 'MV', label: 'Mecklenburg-Vorpommern' },
  { value: 'NI', label: 'Niedersachsen' },
  { value: 'NW', label: 'Nordrhein-Westfalen' },
  { value: 'RP', label: 'Rheinland-Pfalz' },
  { value: 'SL', label: 'Saarland' },
  { value: 'SN', label: 'Sachsen' },
  { value: 'ST', label: 'Sachsen-Anhalt' },
  { value: 'SH', label: 'Schleswig-Holstein' },
  { value: 'TH', label: 'Thüringen' },
];

// ─── Entgeltgruppe ───────────────────────────────────────
/**
 * Entgeltgruppen je Serie. Schlüssel ist die erste Ziffer: sie bleibt je Mitarbeiter gleich, ein
 * Nutzer wechselt also nur innerhalb seiner Serie. Die Reihenfolge ist die fachliche Rangfolge
 * (z. B. 266 und 277 liegen zwischen 206 und 207).
 */
export const ENTGELTGRUPPEN: Readonly<Record<string, readonly string[]>> = {
  '1': ['101', '102', '103', '104', '105', '106', '107', '108', '109', '110', '111', '112', '113'],
  '2': ['201', '202', '203', '204', '205', '206', '266', '277', '207', '288', '208', '209', '210', '211', '212', '213'],
  '3': ['301', '302', '303', '304', '355', '305', '306', '307', '308', '309', '310', '311', '312', '313'],
  '4': ['442', '443', '444', '445', '446', '447'],
  '5': ['501', '502', '503', '504', '505', '506', '507', '588', '508', '509', '510', '511', '512', '513'],
  '6': ['601', '602', '603', '604', '605', '606', '607', '608', '609', '610', '611', '612', '613'],
};

/**
 * Zwischenstufen: wählbar, aber keine eigene Stufe der Rangfolge. Beim Vorschlag für höherwertige Arbeit
 * (`entgeltgruppeDavor`) werden sie übersprungen, vor 208 und 288 steht also jeweils 207.
 */
export const ENTGELTGRUPPEN_ZWISCHENSTUFEN: readonly string[] = ['266', '277', '288', '355', '588'];

/** Alle Entgeltgruppen in der Reihenfolge von `ENTGELTGRUPPEN` (flach, z. B. für Admin-Auswahlfelder ohne Serien-Bezug). */
export const ENTGELTGRUPPEN_ALLE: readonly string[] = Object.values(ENTGELTGRUPPEN).flat();

/**
 * Serie (erste Ziffer) einer gelisteten Entgeltgruppe.
 *
 * @param entgeltgruppe - Entgeltgruppe, z. B. `"207"`.
 * @returns Serien-Schlüssel (`"2"`) oder `undefined`, wenn der Wert nicht in `ENTGELTGRUPPEN` steht.
 */
export function entgeltgruppeSerie(entgeltgruppe: string | undefined): string | undefined {
  if (!entgeltgruppe) return undefined;
  const serie = entgeltgruppe.charAt(0);
  return ENTGELTGRUPPEN[serie]?.includes(entgeltgruppe) ? serie : undefined;
}

/**
 * Entgeltgruppe vor der angegebenen in derselben Serie (Vorschlag für höherwertige Arbeit). Zwischenstufen
 * (`ENTGELTGRUPPEN_ZWISCHENSTUFEN`) werden übersprungen.
 *
 * @param entgeltgruppe - Grund-Entgeltgruppe des Nutzers (auch eine Zwischenstufe).
 * @returns Vorgänger in der Serie (`"208"` → `"207"`, `"288"` → `"207"`); leer, wenn der Wert nicht gelistet ist oder kein regulärer Vorgänger existiert.
 */
export function entgeltgruppeDavor(entgeltgruppe: string | undefined): string {
  const serie = entgeltgruppeSerie(entgeltgruppe);
  if (!serie) return '';
  const liste = ENTGELTGRUPPEN[serie];
  for (let index = liste.indexOf(entgeltgruppe as string) - 1; index >= 0; index--) {
    if (!ENTGELTGRUPPEN_ZWISCHENSTUFEN.includes(liste[index])) return liste[index];
  }
  return '';
}

// ─── Vorschlagslisten (datalist, Freitext bleibt erlaubt) ─
/** Vorschläge für `Pers.Gewerk`. */
export const GEWERK_VORSCHLAEGE: readonly string[] = ['LST', 'FB', 'OL', '50Hz'];

/**
 * Vorschläge für die Grundtätigkeit (`Pers.Taetigkeit`). Bewusst getrennt von den Vorschlägen für die
 * höherwertige Tagestätigkeit im Entgeltausgleich (`IEntgeltausgleich.Taetigkeit`).
 */
export const GRUNDTAETIGKEIT_VORSCHLAEGE: readonly string[] = [
  'Arbeiter',
  'Facharbeiter',
  'Weichenmechaniker',
  'LST-Elektroniker',
  'Signalmechaniker',
  'Signalmechaniker RBEG',
  'Werkmeister',
  'Meister',
];
