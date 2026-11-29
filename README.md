# devkit

Datashell devkit UI (originally `theme_widget` in `ui-components`): a taskbar, program container, action bar, console history, actions list, tabbed editor, graph viewer, and docs window built on STATE and `net_helper`.

## Contents

- `src/node_modules/theme_widget/`: entry component exported by `package.json` (`main`)
- `src/node_modules/`: internal UI components (`program_container`, `taskbar`, `tabsbar`, `tabs`, `task_manager`, `action_bar`, `quick_actions`, `action_executor`, `program`, `steps_wizard`, `form_input`, `input_test`, `form_tile_split_choice`, `form_click_rate_test`, `console_history`, `actions`, `tabbed_editor`, `graph_viewer`, `docs_window`) and helpers (`net_helper`, `DOCS`, `DEBUG`)
- `src/app.js` and `web/page.js`: standalone demo page
- `index.html` and `index.js`: datashell shim bootstrap

## Usage

```js
const devkit = require('devkit')

const { io, _ } = net(id)
io.on = { devkit: io_devkit() }

const subs = await sdb.watch(onbatch)
const sub = subs.find(sub => sub.type && sub.type.endsWith('>devkit'))
const el = await devkit({ ...sub }, io.invite('devkit', { up: id }))
```

See `src/app.js` and `web/page.js` for a complete working example.

## Invite

Expects one protocol in its invite: `up`, the parent module hosting devkit.

Sends to `up`:

- `focused_app_changed` with `{ type, sid }`: focus moved to a different devkit child component
- `set_docs_mode` with `{ active }`: docs mode toggled from the taskbar
- `set_doc_display_handler` with `{ callback }`: `program_container` registered the callback that renders docs in `docs_window`
- `action_auto_completed` and `action_complete`: forwarded from `taskbar` / `program_container` when an action finishes
- `link_tab_clicked`, `link_tab_close_clicked`, and `tab_group_tile_clicked`: forwarded from `taskbar` when used inside a tile manager

Receives from `up`:

- `update_actions_for_app` with `actions`: updates the actions list in `program_container`
- `update_quick_actions_for_app` with `actions`: updates quick actions in `taskbar`
- `update_steps_wizard_for_app` with `actions`: updates the steps wizard in `taskbar`
- `tile_focus_changed`, `show_collapsed_tab_group`, and `hide_collapsed_tab_group`: forwarded to `taskbar`

## Drive

The host maps devkit's datasets in `defaults()` (see `src/app.js`): `style`, `commands`, `icons`, `scroll`, `actions`, `hardcons`, `files`, `highlight`, `active_tab`, `entries`, `runtime`, `mode`, `flags`, `keybinds`, `undo`, `focused`, `temp_actions`, `temp_quick_actions`, `prefs`, `variables`, `data`, `docs_style`, `docs`, plus `count/` for the tab count that `task_manager` shows.

## Run locally

```bash
npm install
npm start
```

Build `bundle.js` without serving:

```bash
npm run build
```
