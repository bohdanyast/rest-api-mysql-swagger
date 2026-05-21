const { pool } = require('../config/db');

const getAllUsers = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM users ORDER BY id ASC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [req.params.id]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createUser = async (req, res) => {
  const { name, email, age } = req.body;
  if (!name || !email) {
    return res.status(400).json({ success: false, message: 'Name and email are required' });
  }
  try {
    const { rows } = await pool.query(
      'INSERT INTO users (name, email, age) VALUES ($1, $2, $3) RETURNING *',
      [name, email, age ?? null]
    );
    res.status(201).json({ success: true, data: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Email already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateUser = async (req, res) => {
  const { name, email, age } = req.body;
  if (!name && !email && age === undefined) {
    return res.status(400).json({ success: false, message: 'Provide at least one field to update' });
  }
  try {
    const check = await pool.query('SELECT id FROM users WHERE id = $1', [req.params.id]);
    if (!check.rows.length) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const fields = [];
    const values = [];
    let i = 1;
    if (name)  { fields.push(`name = $${i++}`);  values.push(name); }
    if (email) { fields.push(`email = $${i++}`); values.push(email); }
    if (age !== undefined) { fields.push(`age = $${i++}`); values.push(age); }
    values.push(req.params.id);

    const { rows } = await pool.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${i} RETURNING *`,
      values
    );
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ success: false, message: 'Email already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const check = await pool.query('SELECT id FROM users WHERE id = $1', [req.params.id]);
    if (!check.rows.length) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: `User ${req.params.id} deleted` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser };