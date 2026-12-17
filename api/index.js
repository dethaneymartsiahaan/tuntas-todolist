module.exports = async function handler(req, res) {
  const mod = await import('../server/src/app.js');
  const app = mod.default || mod.app;
  return app(req, res);
};
