const toSnakeCase = (val: string) => {
  const re = new RegExp(
    // eslint-disable-next-line no-control-regex -- The acronym alternative matches a literal backspace.
    '[A-Z]{2,}(?=[A-Z][a-z]+[0-9]*|\b)|[A-Z]?[a-z]+[0-9]*|[A-Z]|[0-9]+',
    'g',
  );

  return val?.match(re)?.join('_') || '';
};

export const toUpperSnakeCase = (val: string) => {
  return toSnakeCase(val).toUpperCase();
};
