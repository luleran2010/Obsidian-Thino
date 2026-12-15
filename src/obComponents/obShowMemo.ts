import { normalizePath, Platform, TFile } from 'obsidian';
import dailyNotesService from '../services/dailyNotesService';

export const showMemoInDailyNotes = async (memoId: string, memoPath: string): Promise<any> => {
  const { app } = dailyNotesService.getState();

  const lineNum = parseInt(memoId.slice(14));
  const file = app.vault.getAbstractFileByPath(normalizePath(memoPath));
  if (!(file instanceof TFile)) {
    return;
  }
  if (!Platform.isMobile) {
    const leaf = app.workspace.getLeaf('split');
    leaf.openFile(file, { eState: { line: lineNum } });
  } else {
    const leaf = app.workspace.getLeaf(false);
    leaf.openFile(file, { eState: { line: lineNum } });
  }
  return;
};
