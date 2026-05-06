const pluralRules = new Intl.PluralRules('uk-UA');

const NIGHT_FORMS: Record<Intl.LDMLPluralRule, string> = {
  zero: 'ночей',
  one: 'ніч',
  two: 'ночі',
  few: 'ночі',
  many: 'ночей',
  other: 'ночей',
};

export const formatDuration = (startISO: string, endISO: string): string => {
  const startMs = new Date(startISO).getTime();
  const endMs = new Date(endISO).getTime();
  const nights = Math.max(0, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24)));
  const form = pluralRules.select(nights);
  return `${nights} ${NIGHT_FORMS[form]}`;
};
