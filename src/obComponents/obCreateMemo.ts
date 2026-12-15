import { moment } from 'obsidian';
import { getAllDailyNotes, getDailyNote } from 'obsidian-daily-notes-interface';
import appStore from '../stores/appStore';
import { DefaultMemoComposition, InsertAfter } from '../memos';
import { dailyNotesService } from '../services';
import utils from '../helpers/utils';

interface MContent {
  content: string;
  posNum?: number;
}

// https://stackoverflow.com/questions/3115150/how-to-escape-regular-expression-special-characters-using-javascript
export function escapeRegExp(text: string): string {
  return text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
}

//credit to chhoumann, original code from: https://github.com/chhoumann/quickadd/blob/7536a120701a626ef010db567cea7cf3018e6c82/src/utility.ts#L130
export function getLinesInString(input: string) {
  const lines: string[] = [];
  let tempString = input;

  while (tempString.contains('\n')) {
    const lineEndIndex = tempString.indexOf('\n');
    lines.push(tempString.slice(0, lineEndIndex));
    tempString = tempString.slice(lineEndIndex + 1);
  }

  lines.push(tempString);

  return lines;
}

export async function waitForInsert(MemoContent: string, isTASK: boolean, insertDate?: any): Promise<Model.Memo> {
  const { vault } = appStore.getState().dailyNotesState.app;
  const removeEnter = MemoContent.replace(/\n/g, '<br>');
  const date = insertDate !== undefined ? insertDate : moment();

  const timeHour = date.format('HH');
  const timeMinute = date.format('mm');

  let newEvent = '';
  let lineNum;
  const timeText = String(timeHour) + `:` + String(timeMinute);

  if (isTASK && DefaultMemoComposition === '') {
    newEvent = `- [ ] ` + String(timeHour) + `:` + String(timeMinute) + ` ` + removeEnter;
  } else if (!isTASK && DefaultMemoComposition === '') {
    newEvent = `- ` + String(timeHour) + `:` + String(timeMinute) + ` ` + removeEnter;
  }

  if (isTASK && DefaultMemoComposition != '') {
    newEvent = `- [ ] ` + DefaultMemoComposition.replace(/{TIME}/g, timeText).replace(/{CONTENT}/g, removeEnter);
  } else if (!isTASK && DefaultMemoComposition != '') {
    newEvent = `- ` + DefaultMemoComposition.replace(/{TIME}/g, timeText).replace(/{CONTENT}/g, removeEnter);
  }

  const dailyNotes = await getAllDailyNotes();
  let targetFile = getDailyNote(date, dailyNotes);
  if (!targetFile) {
    targetFile = await utils.createDailyNoteCheck(date);
    await dailyNotesService.getMyAllDailyNotes();
  }

  let posNum = -1;
  let updatedContent = '';
  await vault.process(targetFile, (fileContents) => {
    const newFileContent = insertAfterHandler(InsertAfter, newEvent, fileContents);
    posNum = newFileContent.posNum;
    updatedContent = newFileContent.content;
    return updatedContent;
  });

  if (posNum === -1) {
    const allLines = getAllLinesFromFile(updatedContent);
    lineNum = allLines.length + 1;
  } else {
    lineNum = posNum + 1;
  }

  return {
    id: date.format('YYYYMMDDHHmm') + '00' + lineNum,
    content: MemoContent,
    deletedAt: '',
    createdAt: date.format('YYYY/MM/DD HH:mm:ss'),
    updatedAt: date.format('YYYY/MM/DD HH:mm:ss'),
    memoType: isTASK ? 'TASK-TODO' : 'JOURNAL',
    path: targetFile.path,
    hasId: '',
    linkId: '',
  };
}

//credit to chhoumann, original code from: https://github.com/chhoumann/quickadd
export function insertAfterHandler(targetString: string, formatted: string, fileContent: string): MContent {
  //eslint-disable-next-line
  const targetRegex = new RegExp(`\s*${escapeRegExp(targetString)}\s*`);
  const fileContentLines: string[] = getLinesInString(fileContent);

  const targetPosition = fileContentLines.findIndex((line) => targetRegex.test(line));
  const targetNotFound = targetPosition === -1;
  if (targetNotFound) {
    console.log('unable to find insert after line in file.');
  }

  const nextHeaderPositionAfterTargetPosition = fileContentLines
    .slice(targetPosition + 1)
    .findIndex((line) => /^#+ |---/.test(line));
  const foundNextHeader = nextHeaderPositionAfterTargetPosition !== -1;

  if (foundNextHeader) {
    let endOfSectionIndex: number;

    for (let i = nextHeaderPositionAfterTargetPosition + targetPosition; i > targetPosition; i--) {
      const lineIsNewline: boolean = /^[\s\n ]*$/.test(fileContentLines[i]);
      if (!lineIsNewline) {
        endOfSectionIndex = i;
        break;
      }
    }

    if (!endOfSectionIndex) endOfSectionIndex = targetPosition;

    return insertTextAfterPositionInBody(formatted, fileContent, endOfSectionIndex, foundNextHeader);
  } else {
    return insertTextAfterPositionInBody(formatted, fileContent, fileContentLines.length - 1, foundNextHeader);
  }
}

export function insertTextAfterPositionInBody(
  text: string,
  body: string,
  pos: number,
  found?: boolean,
): MContent {
  if (pos === -1) {
    return {
      content: `${body}\n${text}`,
      posNum: -1,
    };
  }

  const splitContent = body.split('\n');

  if (found) {
    const pre = splitContent.slice(0, pos + 1).join('\n');
    const post = splitContent.slice(pos + 1).join('\n');
    // return `${pre}\n${text}\n${post}`;
    return {
      content: `${pre}\n${text}\n${post}`,
      posNum: pos,
    };
  } else {
    const pre = splitContent.slice(0, pos + 1).join('\n');
    const post = splitContent.slice(pos + 1).join('\n');
    if (/[\s\S]*?/g.test(post)) {
      return {
        content: `${pre}\n${text}`,
        posNum: pos,
      };
    } else {
      return {
        content: `${pre}${text}\n${post}`,
        posNum: pos,
      };
    }
    // return `${pre}${text}\n${post}`;
  }
}

const getAllLinesFromFile = (cache: string) => cache.split(/\r?\n/);
