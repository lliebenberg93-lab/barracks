import { defineConfig } from 'vite';

export default defineConfig({
  base: '/barracks/', // must match the repo name exactly, including the slashes
  build: {
    rolldownOptions: {
      input: ['index.html', 'cv.html'], // one entry for each page of the site
    },
  },
});
