const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');
const { createBooking, listBookings } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// API to create a booking
app.post('/api/bookings', (req, res) => {
  try {
    const { roomType, name, email, checkin, checkout, guests } = req.body;
    const errors = {};
    if (!roomType || !roomType.trim()) errors.roomType = 'Room type is required.';
    if (!name || !name.trim()) errors.name = 'Full name is required.';
    if (!email || !email.trim()) errors.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Please enter a valid email address.';
    if (!checkin) errors.checkin = 'Check-in date is required.';
    if (!checkout) errors.checkout = 'Check-out date is required.';
    if (checkin && checkout && new Date(checkout) <= new Date(checkin)) errors.checkout = 'Check-out must be after check-in.';

    if (Object.keys(errors).length) {
      return res.status(400).json({ error: 'Validation failed', errors });
    }

    const id = createBooking({ roomType, name, email, checkin, checkout, guests });
    res.json({ success: true, id });
  } catch (err) {
    console.error('Error creating booking', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin: list bookings (simple, no auth) - for demo only
app.get('/api/bookings', (req, res) => {
  try {
    const rows = listBookings();
    res.json({ success: true, bookings: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
