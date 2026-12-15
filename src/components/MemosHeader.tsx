import React, { useCallback, useState } from 'react';
import SearchBar from './SearchBar';
import MenuBtnsPopup from './MenuBtnsPopup';
import { locationService, memoService } from '../services';
import '../less/memos-header.less';
import More from '../icons/more.svg?component';

interface Props {}

const MemosHeader: React.FC<Props> = () => {
  const [shouldShowPopupBtns, setShouldShowPopupBtns] = useState(false);

  const handleMemoTextClick = useCallback(() => {
    locationService.clearQuery();
    memoService.fetchAllMemos().catch(() => {
      // do nth
    });
  }, []);

  const handlePopupBtnClick = useCallback((event: React.MouseEvent) => {
    event.stopPropagation();
    setShouldShowPopupBtns((prev) => !prev);
  }, []);

  return (
    <div className="section-header-container memos-header-container">
      <div className="title-text" onClick={handleMemoTextClick}>
        <span className="normal-text">MEMOS</span>
      </div>
      <SearchBar />
      <div className="header-actions">
        <span className="action-btn menu-popup-btn" onClick={handlePopupBtnClick}>
          <More className="icon-img" />
        </span>
        <MenuBtnsPopup shownStatus={shouldShowPopupBtns} setShownStatus={setShouldShowPopupBtns} />
      </div>
    </div>
  );
};

export default MemosHeader;
