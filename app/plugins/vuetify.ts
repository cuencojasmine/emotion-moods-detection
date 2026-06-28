// plugins/vuetify.ts
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

export default defineNuxtPlugin((app) => {
  const vuetify = createVuetify({
    components,
    directives,
    theme: {
      defaultTheme: 'moodTheme',
      themes: {
        moodTheme: {
          dark: false,
          colors: {
            // Core sage green palette
            primary: '#618764',
            'primary-dark': '#3D5C40',
            'primary-light': '#8FB892',
            accent: '#4A7C59',
            surface: '#F0F7F0',
            background: '#EAF2EA',
            'on-background': '#1B2E1C',
            secondary: '#8FB892',
            error: '#C0392B',
            warning: '#E67E22',
            info: '#2E86C1',
            success: '#27AE60',
          },
        },
      },
    },
    defaults: {
      VBtn: {
        rounded: 'lg',
        elevation: 0,
      },
      VCard: {
        rounded: 'xl',
        elevation: 0,
      },
    },
  })

  app.vueApp.use(vuetify)
})