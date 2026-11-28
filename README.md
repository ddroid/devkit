# devkit

Datashell devkit UI (originally `theme_widget` in `ui-components`): a taskbar, program container, action bar, console history, actions list, tabbed editor, graph viewer, and docs window built on STATE and `net_helper`.

## Contents

- `src/node_modules/theme_widget/` — entry component exported by `package.json` (`main`)
- `src/node_modules/` — internal UI components (`program_container`, `taskbar`, `tabsbar`, `tabs`, `task_manager`, `action_bar`, `quick_actions`, `action_executor`, `program`, `steps_wizard`, `form_input`, `input_test`, `form_tile_split_choice`, `form_click_rate_test`, `console_history`, `actions`, `tabbed_editor`, `graph_viewer`, `docs_window`) and helpers (`net_helper`, `DOCS`, `DEBUG`)
- `src/app.js` and `web/page.js` — standalone demo page
- `index.html` and `index.js` — datashell shim bootstrap

## Usage

```js
const devkit = require('devkit')
```

## Run locally

```bash
npm install
npm start
```

Build `bundle.js` without serving:

```bash
npm run build
```
