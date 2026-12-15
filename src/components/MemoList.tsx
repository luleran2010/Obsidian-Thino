import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import appContext from '../stores/appContext';
import { memoService } from '../services';
import { IMAGE_URL_REG, LINK_REG, MEMO_LINK_REG } from '../helpers/consts';
import utils from '../helpers/utils';
import Memo from './Memo';
// import toastHelper from "./Toast";
import '../less/memolist.less';
import dailyNotesService from '../services/dailyNotesService';
import appStore from '../stores/appStore';
import { Notice, Platform } from 'obsidian';
import { HideDoneTasks } from '../memos';
// import {moment} from 'obsidian';
import { t } from '../translations/helper';

// import { DefaultEditorLocation } from '../memos';

interface Props {}

export let copyShownMemos: Model.Memo[];

const MemoList: React.FC<Props> = () => {
  const {
    locationState: { query },
    memoState: { memos },
  } = useContext(appContext);
  // let reverseMemos: Model.Memo[];
  // if(DefaultEditorLocation === "Bottom" && window.innerWidth < 875 && Platform.isMobile){
  //   reverseMemos = memos.reverse();
  // }
  const [isFetching, setFetchStatus] = useState(true);
  const wrapperElement = useRef<HTMLDivElement>(null);
  const { duration, type: memoContentType, text: textQuery } = query;
  const showMemoFilter = Boolean((duration && duration.from < duration.to) || memoContentType || textQuery);

  const shownMemos =
    showMemoFilter || HideDoneTasks
      ? memos.filter((memo) => {
          let shouldShow = true;

          if (memo.memoType !== undefined) {
            if (HideDoneTasks && memo.memoType === 'TASK-DONE') {
              shouldShow = false;
            }
          }

          if (memo.content.contains('comment:')) {
            shouldShow = false;
          }

          if (
            duration &&
            duration.from < duration.to &&
            (utils.getTimeStampByDate(memo.createdAt) < duration.from ||
              utils.getTimeStampByDate(memo.createdAt) > duration.to)
          ) {
            shouldShow = false;
          }
          if (memoContentType) {
            if (memoContentType === 'LINKED' && memo.content.match(LINK_REG) === null) {
              shouldShow = false;
            } else if (memoContentType === 'IMAGED' && memo.content.match(IMAGE_URL_REG) === null) {
              shouldShow = false;
            } else if (memoContentType === 'CONNECTED' && memo.content.match(MEMO_LINK_REG) === null) {
              shouldShow = false;
            }
          }
          if (textQuery && !memo.content.includes(textQuery)) {
            shouldShow = false;
          }

          return shouldShow;
        })
      : memos.filter((memo) => {
          return !memo.content.contains('comment:');
        });

  copyShownMemos = shownMemos;

  useEffect(() => {
    setTimeout(() => {
      memoService
        .fetchAllMemos()
        .then(() => {
          setFetchStatus(false);
        })
        .catch(() => {
          new Notice(t('Fetch Error'));
        });
    }, 400);
    dailyNotesService
      .getMyAllDailyNotes()
      .then(() => {
        setFetchStatus(false);
      })
      .catch(() => {
        new Notice('😭 Fetch DailyNotes Error');
      });
    dailyNotesService.getState();
    memoService.getState();
  }, []);

  useEffect(() => {
    wrapperElement.current?.scrollTo({ top: 0 });
  }, [query]);

  const handleMemoListClick = useCallback((event: React.MouseEvent) => {
    const { workspace } = appStore.getState().dailyNotesState.app;

    const targetEl = event.target as HTMLElement;
    if (targetEl.tagName === 'A' && targetEl.className === 'internal-link') {
      const sourcePath = targetEl.getAttribute('data-filepath');
      if (Platform.isMobile) {
        workspace.openLinkText(sourcePath, sourcePath, false);
      } else {
        workspace.openLinkText(sourcePath, sourcePath, true);
      }
    }
  }, []);

  return (
    <div
      className={`memolist-wrapper ${isFetching ? '' : 'completed'}`}
      onClick={handleMemoListClick}
      ref={wrapperElement}
    >
      {shownMemos.map((memo) => (
        <Memo key={`${memo.id}-${memo.updatedAt}`} memo={memo} />
      ))}
      <div className="status-text-container">
        <p className="status-text">
          {isFetching
            ? t('Fetching data...')
            : shownMemos.length === 0
            ? t('Noooop!')
            : showMemoFilter
            ? ''
            : t('All Data is Loaded 🎉')}
        </p>
      </div>
    </div>
  );
};

export default MemoList;
