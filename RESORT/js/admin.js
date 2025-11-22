document.addEventListener('DOMContentLoaded', async () => {
  const status = document.getElementById('status');
  const wrap = document.getElementById('table-wrap');
  try {
    const res = await fetch('/api/bookings');
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || 'Failed to fetch bookings');
    const bookings = json.bookings || [];
    if (!bookings.length) {
      status.textContent = 'No bookings yet.';
      return;
    }
    status.textContent = '';
    const table = document.createElement('table');
    const thead = document.createElement('thead');
    thead.innerHTML = '<tr><th>ID</th><th>Room</th><th>Name</th><th>Email</th><th>Check-in</th><th>Check-out</th><th>Guests</th><th>Created</th></tr>';
    table.appendChild(thead);
    const tbody = document.createElement('tbody');
    bookings.forEach(b => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${b.id}</td>
        <td>${escapeHtml(b.roomType)}</td>
        <td>${escapeHtml(b.name)}</td>
        <td>${escapeHtml(b.email)}</td>
        <td>${escapeHtml(b.checkin)}</td>
        <td>${escapeHtml(b.checkout)}</td>
        <td>${escapeHtml(b.guests || '')}</td>
        <td>${escapeHtml(b.created_at || '')}</td>
      `;
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
  } catch (err) {
    status.textContent = 'Error loading bookings: ' + err.message;
    console.error(err);
  }
});

function escapeHtml(s) {
  if (!s) return '';
  return String(s).replace(/[&<>"']/g, ch => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"
  }[ch]));
}
