// Main frontend script for Paradise Resort (rooms page)
document.addEventListener('DOMContentLoaded', () => {
  // Mobile nav toggle
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  navToggle && navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('show');
  });

  // Booking modal behavior with accessibility
  const bookingModal = document.getElementById('bookingModal');
  const modalRoomName = document.getElementById('modalRoomName');
  const formRoomType = document.getElementById('formRoomType');
  const confirmationEl = document.getElementById('confirmation');

  let lastFocused = null;

  function trapFocus(e) {
    const focusable = bookingModal.querySelectorAll('a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])');
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  function openModal(roomName) {
    lastFocused = document.activeElement;
    modalRoomName.textContent = roomName;
    formRoomType.value = roomName;
    bookingModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    // focus the first input
    const firstInput = bookingModal.querySelector('input, select, textarea, button');
    if (firstInput) firstInput.focus();
    document.addEventListener('keydown', onKeyDown);
  }

  function closeModal() {
    bookingModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKeyDown);
    if (lastFocused) lastFocused.focus();
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      closeModal();
    } else {
      trapFocus(e);
    }
  }

  document.querySelectorAll('.book-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const room = btn.getAttribute('data-room-name') || 'Room';
      openModal(room);
    });
  });

  document.querySelectorAll('.modal-close').forEach(el => el.addEventListener('click', closeModal));

  bookingModal.addEventListener('click', (e) => {
    if (e.target === bookingModal) closeModal();
  });

  // Handle booking form submission: POST to /api/bookings
  const bookingForm = document.getElementById('bookingForm');
  bookingForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const form = new FormData(this);
    const payload = {
      roomType: form.get('roomType'),
      name: form.get('name'),
      email: form.get('email'),
      checkin: form.get('checkin'),
      checkout: form.get('checkout'),
      guests: form.get('guests')
    };

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      // clear previous field errors
      clearFieldErrors(bookingForm);

      if (!res.ok) {
        if (json && json.errors) {
          showFieldErrors(json.errors);
          // focus first invalid field
          focusFirstError(json.errors);
          return;
        }
        throw new Error(json.error || 'Server error');
      }
      // show inline confirmation
      showConfirmation(`Thanks ${payload.name}! Booking received (id: ${json.id}). We'll contact you at ${payload.email}.`);
      closeModal();
      this.reset();
    } catch (err) {
      console.error(err);
      showConfirmation('Sorry, we could not complete your booking. Please try again later.', true);
    }
  });

  // Field error helpers
  function clearFieldErrors(formEl) {
    formEl.querySelectorAll('.field-error').forEach(el => el.remove());
    formEl.querySelectorAll('.error').forEach(inp => inp.classList.remove('error'));
  }

  function showFieldErrors(errors) {
    for (const [field, msg] of Object.entries(errors)) {
      const input = bookingForm.querySelector(`[name="${field}"]`);
      if (input) {
        input.classList.add('error');
        const err = document.createElement('div');
        err.className = 'field-error';
        err.textContent = msg;
        input.insertAdjacentElement('afterend', err);
      }
    }
  }

  function focusFirstError(errors) {
    for (const field of Object.keys(errors)) {
      const input = bookingForm.querySelector(`[name="${field}"]`);
      if (input) { input.focus(); break; }
    }
  }

  // Inline confirmation
  function showConfirmation(message, isError = false) {
    confirmationEl.textContent = message;
    confirmationEl.style.background = isError ? '#b00020' : '';
    confirmationEl.classList.add('show');
    setTimeout(() => confirmationEl.classList.remove('show'), 6000);
  }
});
