const pool = require('../config/db');

const VALID_STATUS = ['Pending', 'In Progress', 'Completed'];
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

// Shared validation for create and update
const validateTask = ({ title, status, due_date }) => {
  if (!title || !title.trim()) return 'Title is required';
  if (title.length > 200) return 'Title must be under 200 characters';
  if (status && !VALID_STATUS.includes(status)) return 'Invalid status';
  if (due_date && !dateRegex.test(due_date)) return 'Due date must be YYYY-MM-DD';
  return null;
};

// GET /api/tasks?status=Pending
exports.getTasks = async (req, res) => {
  try {
    const { status } = req.query;
    let sql = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [req.userId];

    if (status) {
      if (!VALID_STATUS.includes(status)) {
        return res.status(400).json({ message: 'Invalid status filter' });
      }
      sql += ' AND status = ?';
      params.push(status);
    }
    sql += ' ORDER BY created_at DESC';

    const [tasks] = await pool.query(sql, params);
    res.status(200).json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/tasks
exports.createTask = async (req, res) => {
  try {
    const error = validateTask(req.body);
    if (error) return res.status(400).json({ message: error });

    const { title, description, status, due_date } = req.body;
    const [result] = await pool.query(
      'INSERT INTO tasks (user_id, title, description, status, due_date) VALUES (?, ?, ?, ?, ?)',
      [req.userId, title.trim(), description || null, status || 'Pending', due_date || null]
    );
    res.status(201).json({ message: 'Task created', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /api/tasks/:id
exports.updateTask = async (req, res) => {
  try {
    const error = validateTask(req.body);
    if (error) return res.status(400).json({ message: error });

    const { title, description, status, due_date } = req.body;
    // user_id in WHERE stops users editing other people's tasks
    const [result] = await pool.query(
      'UPDATE tasks SET title = ?, description = ?, status = ?, due_date = ? WHERE id = ? AND user_id = ?',
      [title.trim(), description || null, status || 'Pending', due_date || null, req.params.id, req.userId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(200).json({ message: 'Task updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM tasks WHERE id = ? AND user_id = ?',
      [req.params.id, req.userId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(200).json({ message: 'Task deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};