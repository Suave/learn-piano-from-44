const { once } = require('node:events');

module.exports = async function openBook(page, book = 1) {
  const { preview } = await import('../scripts/preview.mjs');
  const server = preview(0);
  await once(server, 'listening');
  page.once('close', () => server.close());
  server.unref();
  await page.goto('http://127.0.0.1:' + server.address().port + '/piano/series/thompson/' + book + '/');
};
