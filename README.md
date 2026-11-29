# devkit

Developer tools for datashell pages: a taskbar with actions, console history, a tabbed editor, a graph viewer and a docs window.

`lib/devkit.js` is the main module and its parts are in `lib/node_modules/`. `net` and `DOCS` come from datashell, like `STATE`. `web/page.js` is the demo page.

## Usage

```js
const devkit = require('devkit')

const el = await devkit({ ...sub }, io.invite('devkit', { up: id }))
```

devkit talks to its parent through `up`.

- sends `focused_app_changed` when another part of devkit gets focus. The parent answers with `update_actions_for_app`, `update_quick_actions_for_app` and `update_steps_wizard_for_app`
- sends `set_docs_mode`, `set_doc_display_handler`, `action_auto_completed` and `action_complete`
- inside a tile manager it also sends `link_tab_clicked`, `link_tab_close_clicked` and `tab_group_tile_clicked`, and expects `tile_focus_changed`, `show_collapsed_tab_group` and `hide_collapsed_tab_group`

The parent maps devkit's datasets, see `defaults()` in `web/page.js`.

## Run

```bash
npm install
npm start
npm run build
npm test
```
