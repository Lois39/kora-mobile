module.exports = function (api) {
  api.cache(true);
  return {
    // Zustand's ESM build reads `import.meta.env`, which Metro's classic
    // (non-module) web bundle cannot execute; transform it at build time.
    presets: [['babel-preset-expo', { unstable_transformImportMeta: true }]],
  };
};
