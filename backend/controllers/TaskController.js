const mongoose = require('mongoose')
const Task = require('../models/Task')

function handleError(response, error, action,next) {
  console.error(`${action}:`, error.message)
  const isInvalidData = error.name === 'ValidationError' || error.name === 'CastError'
  response.status(isInvalidData ? 400 : 500).json({
    error: isInvalidData ? error.message : 'Internal server error',
  })
}

function isValidTaskId(request, response) {
  if (!mongoose.isValidObjectId(request.params.id)) {
    response.status(400).json({ error: 'Invalid task ID' })
    return false
  }
  return true
}

async function createTask(request, response) {
  try {
    const { title, discription, status, priority } = request.body
    const task = await Task.create({ title, discription, status, priority })
    response.status(201).json({ msg: 'Task created successfully', data: task })
  } catch (error) {
    handleError(response, error, 'Error creating task')
  }
}

async function getAllTasks(_request, response) {
  try {
    const tasks = await Task.find()
    response.json({ data: tasks })
  } catch (error) {
    handleError(response, error, 'Error fetching tasks')
  }
}

async function getTaskById(request, response) {
  if (!isValidTaskId(request, response)) return

  try {
    const task = await Task.findById(request.params.id)
    if (!task) return response.status(404).json({ error: 'Task not found' })
    response.json({ data: task })
  } catch (error) {
    handleError(response, error, 'Error fetching task')
  }
}

async function updateTask(request, response) {
  if (!isValidTaskId(request, response)) return

  try {
    const { title, discription, status, priority } = request.body
    const task = await Task.findByIdAndUpdate(
      request.params.id,
      { title, discription, status, priority },
      { new: true, runValidators: true },
    )
    if (!task) return response.status(404).json({ error: 'Task not found' })
    response.json({ msg: 'Task updated successfully', data: task })
  } catch (error) {
    handleError(response, error, 'Error updating task')
  }
}

async function deleteTask(request, response) {
  if (!isValidTaskId(request, response)) return

  try {
    const task = await Task.findByIdAndDelete(request.params.id)
    if (!task) return response.status(404).json({ error: 'Task not found' })
    response.json({ msg: 'Task deleted successfully', data: task })
  } catch (error) {
    handleError(response, error, 'Error deleting task')
  }
}

module.exports = { createTask, getAllTasks, getTaskById, updateTask, deleteTask }