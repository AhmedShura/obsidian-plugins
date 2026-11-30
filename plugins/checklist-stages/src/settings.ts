import {ButtonComponent, PluginSettingTab, Setting, TextComponent, type App} from 'obsidian';
import {defaultOptInMarker, normalizeOptInMarker} from './opt-in-marker';
import type ChecklistStages from './main';

export class ChecklistStagesSettings extends PluginSettingTab {
  constructor(app: App, private stages: ChecklistStages) {
    super(app, stages);
  }

  display() {
    this.containerEl.empty();
    const form = this.containerEl.createEl('form');
    form.noValidate = true;
    const label = 'Checklist marker';
    const setting = new Setting(form)
      .setName(label)
      .setDesc('Put the exact marker on its own line above the checklist. You can use text such as Stages or a comment such as %% stages %%. A tag such as #check-stages can also go at the end of a heading.');
    setting.descEl.id = 'checklist-stages-marker-help';

    const input = new TextComponent(setting.controlEl)
      .setPlaceholder(defaultOptInMarker)
      .setValue(this.stages.optInMarker).inputEl;
    input.required = true;
    input.spellcheck = false;
    input.setAttribute('aria-label', label);
    input.setAttribute('aria-describedby', setting.descEl.id);

    const save = new ButtonComponent(setting.controlEl).setButtonText('Save').setCta();
    save.buttonEl.type = 'submit';
    const feedback = form.createDiv({cls: 'setting-item-description',
      attr: {id: 'checklist-stages-marker-feedback', role: 'status'}});

    input.addEventListener('input', () => {
      input.removeAttribute('aria-invalid');
      input.setAttribute('aria-describedby', setting.descEl.id);
      feedback.textContent = '';
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (save.buttonEl.disabled) return;
      const value = input.value;
      const marker = normalizeOptInMarker(value);
      if (!marker) {
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', `${setting.descEl.id} ${feedback.id}`);
        feedback.textContent = `Enter a marker on one line, such as ${defaultOptInMarker}.`;
        input.focus();
        return;
      }

      save.setDisabled(true);
      try {
        await this.stages.saveOptInMarker(marker);
        if (input.value === value) {
          input.value = marker;
          feedback.textContent = 'Marker saved.';
        }
      } catch (error) {
        console.error('Checklist Stages could not save the marker.', error);
        feedback.textContent = 'Could not save the marker. Try again.';
      } finally {
        save.setDisabled(false);
      }
    });
  }
}
