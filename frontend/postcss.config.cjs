// postcss.config.cjs
// 🚨 CRITICAL FIX: Using CommonJS syntax (module.exports) for stability

module.exports = {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
};