import { debounce, HoverPopover, ItemView, Platform, TFile, WorkspaceLeaf } from 'obsidian';
import { MEMOS_VIEW_TYPE } from './constants';
import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';
import type MemosPlugin from './index';
import type { MemosSettings } from './setting';
import { dailyNotesService, globalStateService, memoService } from './services';
import { getDateFromFile } from 'obsidian-daily-notes-interface';

export class Memos extends ItemView {
  plugin: MemosPlugin;
  hoverPopover: HoverPopover | null;
  private memosComponent: React.ReactElement;

  constructor(leaf: WorkspaceLeaf, plugin: MemosPlugin) {
    super(leaf);
    this.plugin = plugin;
  }

  getDisplayText(): string {
    // TODO: Make this interactive: Either the active workspace or the local graph
    return 'Memos';
  }

  getIcon(): string {
    return 'Memos';
  }

  getViewType(): string {
    return MEMOS_VIEW_TYPE;
  }

  private onMemosSettingsUpdate(): void {
    memoService.clearMemos();
    memoService.fetchAllMemos();
  }

  private async onFileDeleted(file: TFile): Promise<void> {
    if (getDateFromFile(file, 'day')) {
      await dailyNotesService.getMyAllDailyNotes();
      memoService.clearMemos();
      memoService.fetchAllMemos();
    }
  }

  private async onFileModified(file: TFile): Promise<void> {
    const date = getDateFromFile(file, 'day');
    console.log('debounce');
    if (globalStateService.getState().changedByMemos) {
      globalStateService.setChangedByMemos(false);
      return;
    }
    if (date && this.memosComponent) {
      // memoService.clearMemos();

      memoService.fetchAllMemos();
    }
  }

  private onFileCreated(file: TFile): void {
    if (this.app.workspace.layoutReady && this.memosComponent) {
      if (getDateFromFile(file, 'day')) {
        dailyNotesService.getMyAllDailyNotes();
        // memoService.clearMemos();
        memoService.fetchAllMemos();
      }
    }
  }

  async handleResize() {
    const leaves = this.app.workspace.getLeavesOfType(MEMOS_VIEW_TYPE);
    if (leaves.length > 0) {
      const leaf = leaves[0];
      const leafWidth = leaf.view.containerEl.clientWidth;
      const isCompact = Platform.isMobile || leafWidth <= 875;
      globalStateService.setIsMobileView(isCompact);
      if (isCompact) {
        leaf.view.containerEl.classList.add('mobile-view');
      } else {
        leaf.view.containerEl.classList.remove('mobile-view');
      }
    }
  }

  async onOpen(): Promise<void> {
    this.onMemosSettingsUpdate = this.onMemosSettingsUpdate.bind(this);
    this.onFileCreated = this.onFileCreated.bind(this);
    this.onFileDeleted = this.onFileDeleted.bind(this);
    this.onFileModified = this.onFileModified.bind(this);

    this.registerEvent(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (<any>this.app.workspace).on('obsidian-memos:settings-updated', this.onMemosSettingsUpdate),
    );

    this.registerEvent(this.app.vault.on('create', this.onFileCreated));
    this.registerEvent(this.app.vault.on('delete', this.onFileDeleted));
    this.registerEvent(this.app.vault.on('modify', debounce(this.onFileModified, 2000, true)));
    this.registerEvent(
      this.app.workspace.on('resize', () => {
        this.handleResize();
      }),
    );
    this.registerEvent(
      this.app.metadataCache.on('dataview:api-ready', () => {
        console.log('Dataview API ready');
      }),
    );
    // this.registerEvent(
    //   this.app.metadataCache.on('dataview:metadata-change', (_, file) => {
    //     if (!(file instanceof TFile)) {
    //       return;
    //     }
    //     const dataviewAPI = getAPI();
    //     if (getDateFromFile(file, 'day') === undefined || dataviewAPI.page(file.path) === undefined) {
    //       return;
    //     }
    //     getAPI().index.reload(file);
    //     memoService.fetchAllMemos();
    //   }),
    // );

    dailyNotesService.getApp(this.app);

    syncMemosSettings(this.plugin.settings);

    this.memosComponent = React.createElement(App);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ReactDOM.render(this.memosComponent, (this as any).contentEl);
  }

  async onClose() {
    ReactDOM.unmountComponentAtNode(this.contentEl);
  }
}

export function syncMemosSettings(settings: MemosSettings): void {
  InsertAfter = settings.InsertAfter;
  UserName = settings.UserName;
  ProcessEntriesBelow = settings.ProcessEntriesBelow;
  SaveMemoButtonLabel = settings.SaveMemoButtonLabel;
  SaveMemoButtonIcon = settings.SaveMemoButtonIcon;
  DefaultPrefix = settings.DefaultPrefix;
  InsertDateFormat = settings.InsertDateFormat;
  DefaultEditorLocation = settings.DefaultEditorLocation;
  UseButtonToShowEditor = settings.UseButtonToShowEditor;
  FocusOnEditor = settings.FocusOnEditor;
  OpenDailyMemosWithMemos = settings.OpenDailyMemosWithMemos;
  HideDoneTasks = settings.HideDoneTasks;
  ShareFooterStart = settings.ShareFooterStart;
  ShareFooterEnd = settings.ShareFooterEnd;
  OpenMemosAutomatically = settings.OpenMemosAutomatically;
  ShowTime = settings.ShowTime;
  ShowDate = settings.ShowDate;
  AddBlankLineWhenDate = settings.AddBlankLineWhenDate;
  AutoSaveWhenOnMobile = settings.AutoSaveWhenOnMobile;
  DeleteFileName = settings.DeleteFileName;
  DefaultDarkBackgroundImage = settings.DefaultDarkBackgroundImage;
  DefaultLightBackgroundImage = settings.DefaultLightBackgroundImage;
  DefaultMemoComposition = settings.DefaultMemoComposition;
  ShowTaskLabel = settings.ShowTaskLabel;
  CommentOnMemos = settings.CommentOnMemos;
  CommentsInOriginalNotes = settings.CommentsInOriginalNotes;
  FetchMemosMark = settings.FetchMemosMark;
  FetchMemosFromNote = settings.FetchMemosFromNote;
  ShowCommentOnMemos = settings.ShowCommentOnMemos;
  UseDailyOrPeriodic = settings.UseDailyOrPeriodic;
}

export let InsertAfter: string;
export let UserName: string;
export let ProcessEntriesBelow: string;
export let SaveMemoButtonLabel: string;
export let SaveMemoButtonIcon: string;
export let DefaultPrefix: string;
export let InsertDateFormat: string;
export let DefaultEditorLocation: string;
export let UseButtonToShowEditor: boolean;
export let FocusOnEditor: boolean;
export let OpenDailyMemosWithMemos: boolean;
export let HideDoneTasks: boolean;
export let ShareFooterStart: string;
export let ShareFooterEnd: string;
export let OpenMemosAutomatically: boolean;
// export let EditorMaxHeight: string;
export let ShowTime: boolean;
export let ShowDate: boolean;
export let AddBlankLineWhenDate: boolean;
export let AutoSaveWhenOnMobile: boolean;
export let DeleteFileName: string;
export let DefaultDarkBackgroundImage: string;
export let DefaultLightBackgroundImage: string;
export let DefaultMemoComposition: string;
export let ShowTaskLabel: boolean;
export let CommentOnMemos: boolean;
export let CommentsInOriginalNotes: boolean;
export let FetchMemosMark: string;
export let FetchMemosFromNote: boolean;
export let ShowCommentOnMemos: boolean;
export let UseDailyOrPeriodic: string;
