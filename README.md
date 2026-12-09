# devkit

Developer tools for datashell pages: a taskbar with actions, console history, a tabbed editor, a graph viewer and a docs window.

`lib/devkit.js` is the main module and its parts are in `lib/node_modules/`. `net` and `DOCS` come from datashell, like `STATE`. `web/page.js` is the demo page. Right now devkit mounts as a child component; later it boots as `sys_ui` over an `app_ui`.

## Usage

```js
const STATE = require('STATE')
const statedb = STATE(__filename)
statedb.admin()
const { id, sdb } = statedb(defaults)
const net = require('net')
const DOCS = require('DOCS')
const docs_admin = DOCS(__filename)().admin
const devkit = require('devkit')

page()

async function page () {
  const { io, _ } = net(id)
  io.on = { devkit: io_devkit() }
  const subs = await sdb.watch(onbatch)
  const sub = subs.find(sub => sub.type && sub.type.endsWith('>devkit'))
  const el = await devkit({ ...sub }, io.invite('devkit', { up: id }))
  document.body.append(el)

  function onbatch (batch) {}

  function io_devkit () {
    return onmessage_from_devkit

    function onmessage_from_devkit (msg) {
      const handlers = {
        set_docs_mode: handle_docs_mode,
        set_doc_display_handler: handle_doc_display,
        focused_app_changed: handle_focus
      }
      const handler = handlers[msg.type]
      if (handler) handler(msg)
    }

    function handle_docs_mode (msg) { docs_admin.set_docs_mode(msg.data.active) }
    function handle_doc_display (msg) { docs_admin.set_doc_display_handler(msg.data.callback) }
    function handle_focus (msg) {
      let actions = []
      try { actions = docs_admin.get_actions(msg.data.sid) } catch (e) {}
      const refs = msg.head ? { cause: msg.head } : {}
      _.devkit('update_actions_for_app', refs, actions)
      _.devkit('update_quick_actions_for_app', refs, actions)
      _.devkit('update_steps_wizard_for_app', refs, actions)
    }
  }
}

function defaults () {
  const datasets = [
    'style', 'commands', 'icons', 'scroll', 'actions', 'hardcons',
    'files', 'highlight', 'active_tab', 'entries', 'runtime', 'mode', 'flags',
    'keybinds', 'undo', 'focused', 'temp_actions', 'temp_quick_actions',
    'prefs', 'variables', 'data', 'docs_style', 'docs'
  ]
  const mapping = {}
  const drive = { 'count/': {} }
  for (const name of datasets) {
    mapping[name] = name
    drive[`${name}/`] = {}
  }
  return {
    _: {
      net: 0,
      DOCS: 0,
      devkit: { $: '', 0: '', mapping }
    },
    drive
  }
}
```

## Invite

Pass `io.invite('devkit', { up: id })` as the second argument. Devkit accepts one protocol, `up`, to talk to its host because devkit does not hold `DOCS` admin or tile manager state itself.

Focus and docs messages (temporary until focus and `DOCS.js` move into `STATE.js`):

- sends `focused_app_changed` `{ type, sid }` when focus moves to another devkit part; the host replies with `update_actions_for_app`, `update_quick_actions_for_app` and `update_steps_wizard_for_app` (`actions`)
- sends `set_docs_mode` `{ active }` when docs mode is toggled from the taskbar
- sends `set_doc_display_handler` `{ callback }` so `DOCS` can render docs inside `docs_window`
- sends `action_auto_completed` and `action_complete` when an action finishes

Tile manager messages (optional, only when hosted inside `tile_manager`):

- sends `link_tab_clicked`, `link_tab_close_clicked` and `tab_group_tile_clicked`
- receives `tile_focus_changed`, `show_collapsed_tab_group` and `hide_collapsed_tab_group`

## Drive

The host maps devkit's datasets in `defaults()` (see the snippet above and `web/page.js`), plus `count/` on the host drive for `task_manager`.
