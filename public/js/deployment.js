const button = document.querySelector('#check-server');
const status = document.querySelector('#server-status');

button.addEventListener('click', async () => {
  button.disabled = true;
  status.textContent = 'Checking the connection…';
  try {
    const response = await fetch('/api/health', {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error('Server unavailable');
    const data = await response.json();
    if (data.status !== 'ok') throw new Error('Unexpected response');
    status.textContent = 'Connected. The server is responding.';
  } catch {
    status.textContent = 'Could not reach the server. Check your connection and try again.';
  } finally {
    button.disabled = false;
  }
});
