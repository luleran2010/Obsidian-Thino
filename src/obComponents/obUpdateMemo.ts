import { moment, normalizePath, TFile } from 'obsidian';
import { getDailyNote } from 'obsidian-daily-notes-interface';
import dailyNotesService from '../services/dailyNotesService';
import appStore from '../stores/appStore';

export async function changeMemo(
  memoid: string,
  originalContent: string,
  content: string,
  memoType?: string,
  path?: string,
): Promise<Model.Memo> {
  const { dailyNotes } = dailyNotesService.getState();
  const { vault } = appStore.getState().dailyNotesState.app;
  const timeString = memoid.slice(0, 14);
  const idString = parseInt(memoid.slice(14));
  let changeDate: moment.Moment;
  if (/^\d{14}/g.test(content)) {
    changeDate = moment(content.slice(0, 14), 'YYYYMMDDHHmmss');
  } else {
    changeDate = moment(timeString, 'YYYYMMDDHHmmss');
  }

  const file =
    path !== undefined ? vault.getAbstractFileByPath(normalizePath(path)) : getDailyNote(changeDate, dailyNotes);
  if (!(file instanceof TFile)) {
    throw new Error('Memo file not found');
  }
  const removeEnter = content.replace(/\n/g, '<br>');
  await vault.process(file, (fileContent) => {
    const fileLines = getAllLinesFromFile(fileContent);
    const originalLine = fileLines[idString];
    if (originalLine === undefined) {
      return fileContent;
    }
    const newLine = originalLine.replace(originalContent, removeEnter);
    return fileContent.replace(originalLine, newLine);
  });
  return {
    id: memoid,
    content: removeEnter,
    deletedAt: '',
    createdAt: changeDate.format('YYYY/MM/DD HH:mm:ss'),
    updatedAt: changeDate.format('YYYY/MM/DD HH:mm:ss'),
    memoType: memoType,
    path: file.path,
  };
}

export function getFile(memoid: string): TFile {
  const { dailyNotes } = dailyNotesService.getState();
  const timeString = memoid.slice(0, 14);
  const changeDate = moment(timeString, 'YYYYMMDDHHmmSS');
  const dailyNote = getDailyNote(changeDate, dailyNotes);
  return dailyNote;
}

const getAllLinesFromFile = (cache: string) => cache.split(/\r?\n/);
