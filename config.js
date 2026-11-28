// Vul voor GitHub Pages de HTTPS-URL van de eigen Dobble-proxy in.
globalThis.DOBBLE_PROXY = ['localhost', '127.0.0.1'].includes(location.hostname) && location.port === '8080'
  ? 'http://127.0.0.1:8787' : 'https://dobble-workshop-proxy.onrender.com';
