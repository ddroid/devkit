const STATE = require('STATE')
const statedb = STATE(__filename)
statedb.admin()
const { sdb } = statedb(defaults)
const app = require('../src/app')
config().then(boot_default_page)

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

async function boot_default_page () {
  const subs = await sdb.watch(onbatch)
  const opts = subs.find(sub => sub.type && sub.type.endsWith('>../src/app'))
  if (!opts) return console.error('page: no sub found for "../src/app", app will not render')
  document.body.append(await app(opts))
}

function onbatch (batch) {}

function defaults () {
  const datasets = [
    'style', 'count', 'commands', 'icons', 'scroll', 'actions', 'hardcons',
    'files', 'highlight', 'active_tab', 'entries', 'runtime', 'mode', 'flags',
    'keybinds', 'undo', 'focused', 'temp_actions', 'temp_quick_actions',
    'prefs', 'variables', 'data', 'docs_style', 'docs'
  ]
  const mapping = {}
  const drive = {}
  for (const name of datasets) {
    mapping[name] = name
    drive[`${name}/`] = {}
  }
  return {
    _: {
      '../src/app': { $: '', 0: '', mapping }
    },
    drive
  }
}
