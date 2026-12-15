import { t } from '../translations/helper';

export const memoSpecialTypes = [
  {
    value: 'CONNECTED',
    text: t('LINKED'),
  },
  {
    value: 'LINKED',
    text: t('HAS LINKS'),
  },
  {
    value: 'IMAGED',
    text: t('HAS IMAGES'),
  },
];

export const getTextWithMemoType = (type: string): string => {
  for (const item of memoSpecialTypes) {
    if (item.value === type) {
      return item.text;
    }
  }
  return '';
};
