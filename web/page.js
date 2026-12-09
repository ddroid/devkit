const STATE = require('STATE')
const statedb = STATE(__filename)
const admin = statedb.admin()
const { id, sdb } = statedb(defaults)
const { drive } = sdb
const net = require('net')
const DOCS = require('DOCS')
const docs_admin = DOCS(__filename)().admin
const devkit = require('..')
const sheet = new CSSStyleSheet()
config().then(boot)

async function config () {
  const html = document.documentElement
  const meta = document.createElement('meta')
  const font = 'https://fonts.googleapis.com/css?family=Nunito:300,400,700,900|Slackey&display=swap'
  const loadFont = `<link href=${font} rel='stylesheet' type='text/css'>`
  html.setAttribute('lang', 'en')
  meta.setAttribute('name', 'viewport')
  meta.setAttribute('content', 'width=device-width,initial-scale=1.0')
  document.head.append(meta)
  document.head.insertAdjacentHTML('beforeend', loadFont)
  document.body.style.margin = 0
  await document.fonts.ready
}

async function boot () {
  const on = {
    style: inject
  }
  const { io, _ } = net(id)
  io.on = {
    devkit: io_devkit()
  }

  const subs = await sdb.watch(onbatch)
  const sub = subs.find(sub => sub.type && sub.type.endsWith('>..'))
  if (!sub) return console.error('page: no sub found for "..", devkit will not render')
  const shadow = document.body.attachShadow({ mode: 'closed' })
  shadow.adoptedStyleSheets = [sheet]
  shadow.append(await devkit({ ...sub }, io.invite('devkit', { up: id })))
  send_state_entries()
  admin.on(send_state_entries)

  // the whole tree (devkit > program_container > graph_viewer) has accepted its invites once devkit resolves
  function send_state_entries () { _.devkit('state_entries', {}, { root: id, entries: sdb.admin.get_all() }) }

  async function onbatch (batch) {
    for (const { type, paths } of batch) {
      const data = await Promise.all(paths.map(path => drive.get(path).then(file => file.raw)))
      const handler = on[type] || fail
      handler(data, type)
    }
  }
  function inject (data) { sheet.replaceSync(data.join('\n')) }
  function fail (data, type) { console.warn('page: invalid batch', { cause: { data, type } }) }

  function io_devkit () {
    return function onmessage_from_devkit (msg) {
      const action_handlers = {
        set_docs_mode: handle_set_docs_mode,
        set_doc_display_handler: handle_set_doc_display_handler,
        focused_app_changed: handle_focused_app_changed,
        admin_put: handle_admin_put,
        admin_register_dataset: handle_admin_register_dataset,
        admin_switch_dataset: handle_admin_switch_dataset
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
    async function handle_admin_put (msg) {
      const { path, value } = msg.data || {}
      if (!path) return
      try {
        await sdb.admin.drive.put(path, value)
      } catch (err) {
        console.error('page: admin_put failed', err)
      }
    }
    function handle_admin_register_dataset (msg) {
      const { type, name, dataset } = msg.data || {}
      if (!type || !name || !dataset) return
      sdb.admin.register({ type, name, dataset })
      send_state_entries()
    }
    function handle_admin_switch_dataset (msg) {
      const { type, name } = msg.data || {}
      if (!type) return
      sdb.admin.swtch({ type, name })
      send_state_entries()
    }
    function handle_unknown (msg) { console.warn('page: unhandled message from devkit', msg) }
  }

  function get_actions (sid) {
    try { return docs_admin.get_actions(sid) } catch (e) { return [] }
  }
}

function defaults () {
  // every dataset of devkit is mapped to a dataset of the page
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
    'page.css': {
      raw: ':host { display: block; width: 100vw; height: 100vh; }'
    }
  }
  return {
    _: {
      net: 0,
      DOCS: 0,
      '..': { $: '', 0: '', mapping }
    },
    drive
  }
}
