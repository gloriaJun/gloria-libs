import { isNullOrUndefined } from '../object/isNullOrUndefined';

export const isEmptyString = (v: string | null | undefined) => {
  return isNullOrUndefined(v) || v.trim() === '';
};
