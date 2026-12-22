export default defineAppConfig({
  ui: {
    colors: {
      primary: 'purple',
      secondary: 'gray',
      success: 'green',
      info: 'blue',
      warning: 'yellow',
      error: 'red',
      neutral: 'neutral',
    },
  },
  toaster: {
    position: 'top-center' as const,
    expand: true,
    duration: 3000,
  }
});
