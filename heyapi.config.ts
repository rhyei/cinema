import { defineConfig } from '@hey-api/openapi-ts'

export default defineConfig({
  input: 'http://127.0.0.1:3001/api/rest.json',
  output: 'generated/api',
  plugins: ['@hey-api/client-ofetch'],
})
