import {MarkdownView, Plugin, editorInfoField} from 'obsidian';
import {taskStateExtension} from './sort';
import {taskSections} from './sections';
import {normalizeOnOpen} from './normalize-on-open';
import {defaultOptInMarker, normalizeOptInMarker, optInMarker} from './opt-in-marker';
import {ChecklistStagesSettings} from './settings';

export default class ChecklistStages extends Plugin {
  optInMarker = defaultOptInMarker;
  private markerExtension = [optInMarker.of(defaultOptInMarker)];

  async onload() {
    this.optInMarker = await this.readOptInMarker();
    this.markerExtension[0] = optInMarker.of(this.optInMarker);
    const normalize = normalizeOnOpen(view => {
      const info = view.state.field(editorInfoField, false);
      return info instanceof MarkdownView && info.getMode() === 'source' ? info.file : null;
    });
    this.registerEditorExtension([this.markerExtension, taskStateExtension, taskSections, normalize]);
    this.addSettingTab(new ChecklistStagesSettings(this.app, this));
  }

  async saveOptInMarker(marker: string) {
    if (marker === this.optInMarker) return;
    await this.saveData({optInMarker: marker});
    this.updateOptInMarker(marker);
  }

  async onExternalSettingsChange() {
    this.updateOptInMarker(await this.readOptInMarker());
  }

  private async readOptInMarker() {
    const data = await this.loadData();
    return normalizeOptInMarker(data?.optInMarker) ?? normalizeOptInMarker(data?.optInTag) ?? defaultOptInMarker;
  }

  private updateOptInMarker(marker: string) {
    if (marker === this.optInMarker) return;
    this.optInMarker = marker;
    this.markerExtension[0] = optInMarker.of(marker);
    this.app.workspace.updateOptions();
  }
}
