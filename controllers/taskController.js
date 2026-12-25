const Task = require('../models/Task');

const MAX_TAREAS = 200;

const fallo = (res, error) => {
  if (['ValidationError', 'CastError'].includes(error?.name)) {
    return res.status(400).json({ message: 'Invalid data' });
  }
  console.error(error); // el detalle, solo en el registro del servidor
  return res.status(500).json({ message: 'Something went wrong' });
};

const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find();

    res.json(tasks);
  } catch (error) {
    fallo(res, error);
  }
};

const createTask = async (req, res) => {
  try {
    const { title } = req.body || {};

    if (typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        message: 'Task title is required'
      });
    }

    if ((await Task.countDocuments()) >= MAX_TAREAS) {
      return res.status(409).json({ message: 'Demo is full: delete a task first' });
    }

    const task = await Task.create({
      title
    });

    res.status(201).json(task);
  } catch (error) {
    fallo(res, error);
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      // Solo estos campos; lo demás se ignora.
      Object.fromEntries(['title', 'completed'].filter((k) => req.body?.[k] !== undefined).map((k) => [k, req.body[k]])),
      {
        new: true,
        runValidators: true
      }
    );

    res.json(updatedTask);
  } catch (error) {
    fallo(res, error);
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: 'Task not found'
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Task deleted successfully'
    });
  } catch (error) {
    fallo(res, error);
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};