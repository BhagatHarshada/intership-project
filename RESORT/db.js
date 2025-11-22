const path = require('path');
const fs = require('fs');

// Try to use better-sqlite3 if available; otherwise fall back to a JSON file store.
let createBooking, listBookings;

try {
  const Database = require('better-sqlite3');
  const DB_PATH = path.join(__dirname, 'bookings.db');
  const db = new Database(DB_PATH);

  // Initialize table
  db.prepare(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      roomType TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      checkin TEXT NOT NULL,
      checkout TEXT NOT NULL,
      guests TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  createBooking = (booking) => {
    const stmt = db.prepare(`INSERT INTO bookings (roomType, name, email, checkin, checkout, guests) VALUES (?, ?, ?, ?, ?, ?)`);
    const info = stmt.run(booking.roomType, booking.name, booking.email, booking.checkin, booking.checkout, booking.guests);
    return info.lastInsertRowid;
  };

  listBookings = () => db.prepare('SELECT * FROM bookings ORDER BY created_at DESC').all();
  console.log('Using better-sqlite3 for bookings storage.');

} catch (err) {
  // fallback to JSON file store
  const JSON_PATH = path.join(__dirname, 'bookings.json');
  console.warn('better-sqlite3 not available, falling back to JSON store. To use SQLite, install better-sqlite3 or add build tools.');

  // ensure file exists
  if (!fs.existsSync(JSON_PATH)) fs.writeFileSync(JSON_PATH, JSON.stringify({ lastId: 0, bookings: [] }, null, 2));

  const read = () => JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
  const write = (data) => fs.writeFileSync(JSON_PATH, JSON.stringify(data, null, 2));

  createBooking = (booking) => {
    const db = read();
    const id = (db.lastId || 0) + 1;
    const entry = {
      id,
      roomType: booking.roomType,
      name: booking.name,
      email: booking.email,
      checkin: booking.checkin,
      checkout: booking.checkout,
      guests: booking.guests,
      created_at: new Date().toISOString()
    };
    db.bookings.unshift(entry);
    db.lastId = id;
    write(db);
    return id;
  };

  listBookings = () => {
    const db = read();
    return db.bookings;
  };
}

module.exports = { createBooking, listBookings };
