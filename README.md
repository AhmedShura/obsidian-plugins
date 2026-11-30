# Obsidian Plugins

A collection of personal Obsidian plugins.

## Checklist Stages

To opt in a checklist, put `#check-stages` on its own line above the first task. An Obsidian tag can also go at the end of a Markdown heading directly above the checklist.

```markdown
### Launch tasks #check-stages
- [ ] Draft the announcement
- [ ] Review the release notes
```

To use a different marker, open **Settings → Checklist Stages**, enter one line in **Checklist marker**, and click **Save**. You can enter a tag such as `#work/review`, a comment such as `%% stages %%`, or plain text such as `Stages`. Include the `#` when you want a tag. Put comments and plain text on a line by themselves above the first task, matching the wording and case in Settings.

This checklist uses `Stages` as its configured marker.

```markdown
Stages
- [ ] Draft the announcement
- [ ] Review the release notes
```

Use the same indentation for the marker line and the first task. A blank line between them is fine. The marker applies to that checklist and its nested tasks. Unmarked checklists use Obsidian's normal behavior.

In Live Preview, click a marked checklist's checkboxes to cycle tasks through **New** `[ ]`, **In progress** `[/]`, and **Completed** `[x]`. Each click moves the task to the top of its destination section. The checklist shows in-progress tasks first, then new tasks, then completed tasks. Use Undo to restore the task's previous state and position.

Nested tasks and attached text move with their parent. Click any section heading to collapse or expand it. All sections start expanded. In Source mode, you can edit the Markdown marker directly.

Opening a note for editing groups its marked checklists and saves the new order. Use Undo to restore the previous order.

| All stages expanded | Completed collapsed |
| --- | --- |
| ![A workshop checklist grouped into In progress, New, and Completed, with two tasks in each section.](assets/checklist-stages/stages-expanded.png) | ![The same checklist with Completed collapsed and the In progress and New tasks still visible.](assets/checklist-stages/completed-collapsed.png) |

### Build from source

From `plugins/checklist-stages/`, run `npm ci`, `npm test`, and `npm run build`. Node.js 26 is compatible with the locked development dependencies. The build writes `main.js` next to the manifest and stylesheet.

### Install

Download and extract [Checklist Stages v0.3.0](https://github.com/AhmedShura/obsidian-plugins/releases/download/checklist-stages-v0.3.0/checklist-stages-0.3.0.zip) or build the plugin from source.

1. Create a `checklist-stages` folder inside your vault’s `.obsidian/plugins/` folder. If you use a custom configuration folder, use its `plugins/` folder.
2. Copy `main.js`, `manifest.json`, and `styles.css` into `checklist-stages`.
3. Restart Obsidian. In **Settings → Community plugins**, turn on community plugins if needed, then enable **Checklist Stages**.

For an iCloud vault shared with an iPhone or iPad, install the files on your Mac. Once the vault syncs, reopen Obsidian on the device and enable **Checklist Stages** under **Settings → Community plugins** if needed.

If you’re replacing [Checked to Bottom v0.1.1](https://github.com/AhmedShura/obsidian-plugins/releases/download/checked-to-bottom-v0.1.1/checked-to-bottom-0.1.1.zip), disable **Checked to Bottom** before enabling **Checklist Stages** so the two plugins don't handle the same checkbox. Verify the new plugin in Live Preview, then uninstall the old one. Your tasks stay in your Markdown notes.

## License

[MIT](LICENSE)
