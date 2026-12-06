// De demo en lokale previews werken zonder schoolopslag. De Windows-sandbox blijft gekoppeld.
if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
  if (location.port !== '8080') globalThis.DOBBLE_PROXY = '';
}
if (location.pathname.includes('/dobble-demo/') || globalThis.DOBBLE_BASIS_DEMO) globalThis.DOBBLE_PROXY = '';
