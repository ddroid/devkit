import { defineConfig } from 'vitest/config'

// tests live in the module they test (lib/node_modules/<module>/test/), vitest skips node_modules folders by default
export default defineConfig({
  test: {
    include: ['lib/node_modules/*/test/**/*.test.js'],
    exclude: ['node_modules/**']
  }
})
