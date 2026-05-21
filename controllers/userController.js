const { pool } = require('../config/db');

// GET /api/users
const getAllUsers = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM users ORDER BY id ASC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/users
const createUser = async (req, res) => {
  const { name, email, age } = req.body;
  if (!name || !email) {
    return res.status(400).json({ success: false, message: 'Name and email are required' });
  }
  try {
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, age) VALUES (?, ?, ?)',
      [name, email, age ?? null]
    );
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Email already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/:id
const updateUser = async (req, res) => {
  const { name, email, age } = req.body;
  if (!name && !email && age === undefined) {
    return res.status(400).json({ success: false, message: 'Provide at least one field to update' });
  }
  try {
    const [check] = await pool.execute('SELECT id FROM users WHERE id = ?', [req.params.id]);
    if (!check.length) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const fields = [];
    const values = [];
    if (name)  { fields.push('name = ?');  values.push(name); }
    if (email) { fields.push('email = ?'); values.push(email); }
    if (age !== undefined) { fields.push('age = ?'); values.push(age); }
    values.push(req.params.id);

    await pool.execute(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, values);
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Email already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/users/:id
const deleteUser = async (req, res) => {
  try {
    const [check] = await pool.execute('SELECT id FROM users WHERE id = ?', [req.params.id]);
    if (!check.length) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    await pool.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: `User ${req.params.id} deleted` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser };