import React, { useCallback, useContext, useEffect, useState } from 'react';
import appContext from '../stores/appContext';
import useLoading from '../hooks/useLoading';
import { locationService, memoService } from '../services';
import { IMAGE_URL_REG, LINK_REG, MEMO_LINK_REG } from '../helpers/consts';
import utils from '../helpers/utils';
import DeletedMemo from '../components/DeletedMemo';
import MemoFilter from '../components/MemoFilter';
import '../less/memo-trash.less';
import ArrowLeft from '../icons/arrow-left.svg?component';
import { Notice } from 'obsidian';
import { t } from '../translations/helper';

interface Props {}

const MemoTrash: React.FC<Props> = () => {
  const {
    locationState: { query },
  } = useContext(appContext);
  const loadingState = useLoading();
  const [deletedMemos, setDeletedMemos] = useState<Model.Memo[]>([]);

  const { duration, type: memoType, text: textQuery } = query;
  const showMemoFilter = Boolean((duration && duration.from < duration.to) || memoType || textQuery);

  const shownMemos = showMemoFilter
    ? deletedMemos.filter((memo) => {
        let shouldShow = true;

        if (
          duration &&
          duration.from < duration.to &&
          (utils.getTimeStampByDate(memo.createdAt) < duration.from ||
            utils.getTimeStampByDate(memo.createdAt) > duration.to)
        ) {
          shouldShow = false;
        }
        if (memoType) {
          if (memoType === 'LINKED' && memo.content.match(LINK_REG) === null) {
            shouldShow = false;
          } else if (memoType === 'IMAGED' && memo.content.match(IMAGE_URL_REG) === null) {
            shouldShow = false;
          } else if (memoType === 'CONNECTED' && memo.content.match(MEMO_LINK_REG) === null) {
            shouldShow = false;
          }
        }
        if (textQuery && !memo.content.includes(textQuery)) {
          shouldShow = false;
        }

        return shouldShow;
      })
    : deletedMemos;

  useEffect(() => {
    memoService.fetchAllMemos();
    memoService
      .fetchDeletedMemos()
      .then((result) => {
        if (result.length !== 0) {
          setDeletedMemos(result);
        }
      })
      .catch((error) => {
        new Notice(t('Failed to fetch deleted memos: ') + error);
      })
      .finally(() => {
        loadingState.setFinish();
      });
    locationService.clearQuery();
  }, []);

  const handleDeletedMemoAction = useCallback((memoId: string) => {
    setDeletedMemos((deletedMemos) => deletedMemos.filter((memo) => memo.id !== memoId));
  }, []);

  const handleBackBtnClick = useCallback(() => {
    locationService.pushHistory('/');
  }, []);

  return (
    <div className="memo-trash-wrapper">
      <div className="section-header-container">
        <div className="title-text">
          <button className="action-btn" onClick={handleBackBtnClick}>
            <ArrowLeft className="icon-img" />
          </button>
          <span className="normal-text">{t('Recycle bin')}</span>
        </div>
      </div>
      <MemoFilter />
      {loadingState.isLoading ? (
        <div className="tip-text-container">
          <p className="tip-text">{t('Fetching data...')}</p>
        </div>
      ) : deletedMemos.length === 0 ? (
        <div className="tip-text-container">
          <p className="tip-text">{t('Here is No Zettels.')}</p>
        </div>
      ) : (
        <div className="deleted-memos-container">
          {shownMemos.map((memo) => (
            <DeletedMemo
              key={`${memo.id}-${memo.updatedAt}`}
              memo={memo}
              handleDeletedMemoAction={handleDeletedMemoAction}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MemoTrash;
