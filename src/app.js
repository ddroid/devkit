const STATE = require('STATE')
const statedb = STATE(__filename)
const { get } = statedb(defaults)
const net = require('net_helper')
const DOCS = require('DOCS')
const docs_admin = DOCS(__filename)().admin
const devkit = require('./devkit')

module.exports = app

async function app (opts) {
  const { id, sdb } = await get(opts.sid)
  const { drive } = sdb
  const on = {
    style: inject
  }

  const el = document.createElement('div')
  const shadow = el.attachShadow({ mode: 'closed' })
  const sheet = new CSSStyleSheet()
  shadow.adoptedStyleSheets = [sheet]

  const { io, _ } = net(id)
  io.on = {
    devkit: io_devkit()
  }

  const subs = await sdb.watch(onbatch)
  const sub = find_sub('./devkit')
  if (sub) {
    const devkit_el = await devkit({ ...sub }, io.invite('devkit', { up: id }))
    shadow.append(devkit_el)
  } else {
    console.error('app: no sub found for "./devkit", devkit will not render')
  }

  return el

  function find_sub (name) { return subs.find(sub => sub.type && sub.type.endsWith(`>${name}`)) }

  async function onbatch (batch) {
    for (const { type, paths } of batch) {
      const data = await Promise.all(paths.map(load_path_raw))
      const handler = on[type] || fail
      handler(data, type)
    }

    function load_path_raw (path) { return drive.get(path).then(read_drive_file_raw) }
    function read_drive_file_raw (file) { return file.raw }
  }

  function inject (data) {
    sheet.replaceSync(data.join('\n'))
  }

  function fail (data, type) {
    console.warn('app: invalid batch', { cause: { data, type } })
  }

  function io_devkit () {
    return function onmessage_from_devkit (msg) {
      const action_handlers = {
        set_docs_mode: handle_set_docs_mode,
        set_doc_display_handler: handle_set_doc_display_handler,
        focused_app_changed: handle_focused_app_changed
      }
      const handler = action_handlers[msg.type] || handle_unknown
      handler(msg)
    }

    function handle_set_docs_mode (msg) { docs_admin.set_docs_mode(msg.data.active) }
    function handle_set_doc_display_handler (msg) { docs_admin.set_doc_display_handler(msg.data.callback) }
    function handle_focused_app_changed (msg) {
      const actions = get_actions(msg.data.sid)
      const refs = msg.head ? { cause: msg.head } : {}
      _.devkit('update_actions_for_app', refs, actions)
      _.devkit('update_quick_actions_for_app', refs, actions)
      _.devkit('update_steps_wizard_for_app', refs, actions)
    }
    function handle_unknown (msg) { console.warn('app: unhandled message from devkit', msg) }
  }

  function get_actions (sid) {
    try { return docs_admin.get_actions(sid) } catch (e) { return [] }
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
  const drive = {
    'count/': {}
  }
  for (const name of datasets) {
    mapping[name] = name
    drive[`${name}/`] = {}
  }
  drive['style/'] = {
    'app.css': {
      raw: ':host { display: block; width: 100vw; height: 100vh; }'
    }
  }
  return {
    api,
    _: {
      net_helper: { $: '' },
      DOCS: { $: '' },
      './devkit': { $: '' }
    },
    drive: {}
  }

  function api () {
    return {
      _: {
        net_helper: { 0: '' },
        DOCS: { 0: '' },
        './devkit': {
          $: '',
          0: '',
          mapping
        }
      },
      drive
    }
  }
}
