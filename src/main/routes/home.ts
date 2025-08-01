import axios from 'axios';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { Application } from 'express';

dayjs.extend(utc);
dayjs.extend(timezone);

const API_BASE_URL = 'http://localhost:4000/task';

export default function (app: Application): void {
  // Home - list all tasks
  app.get('/', async (req, res) => {
    try {
      const { data: tasks } = await axios.get(`${API_BASE_URL}/getAllTasks`);
      res.render('home', { tasks });
    } catch (error) {
      console.error('Error fetching tasks:', error);
      res.render('home', { tasks: [] });
    }
  });

  // View a specific task
  app.get('/task/:id', async (req, res) => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/${req.params.id}`);
      res.render('view-task', { task: data });
    } catch (error) {
      console.error('Error fetching task:', error);
      res.render('home', { tasks: [] });
    }
  });


  // Render add task form
  app.get('/add-task', (req, res) => {
    res.render('add-task');
  });
  // Handle add task form submission
  app.post('/add-task', async (req, res) => {
    try {
      const { title, description, status, dueDate } = req.body;
      const createdDate = dayjs().tz('Europe/London').format('YYYY-MM-DDTHH:mm:ss');

      const response = await axios.post(`${API_BASE_URL}/addTask`, {
        title,
        description,
        status,
        dueDate,
        createdDate
      });

      if (response.status === 200) {
        return res.redirect('/');
      }

      res.status(response.status).send('Failed to add task.');
    } catch (error) {
      console.error('Error adding task:', error);
      res.status(500).send('An error occurred while adding the task.');
    }
  });

  // Show update task form
  app.get('/update-task/:id', async (req, res) => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/${req.params.id}`);
      res.render('update-task', { task: data });
    } catch (error) {
      console.error('Error fetching task for update:', error);
      res.render('home', { tasks: [] });
    }
  });
  // Handle update task form submission
  app.post('/update-task/:id', async (req, res) => {
    try {
      const { title, description, status, dueDate } = req.body;
      
      const response = await axios.put(`${API_BASE_URL}/${req.params.id}`, {
        title,
        description,
        status,
        dueDate
      });

      if (response.status === 200) {
        return res.redirect(`/task/${req.params.id}`);
      }

      res.status(response.status).send('Failed to update task.');
    } catch (error) {
      console.error('Error updating task:', error);
      res.status(500).send('An error occurred while updating the task.');
    }
  });

  // Show delete confirmation page
  app.get('/delete-task/:id', async (req, res) => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/${req.params.id}`);
      res.render('delete-task', { task: data });
    } catch (error) {
      console.error('Error fetching task for deletion:', error);
      res.render('home', { tasks: [] });
    }
  });

  // Handle task deletion
  app.post('/delete/:id', async (req, res) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/${req.params.id}`);
      if (response.status === 204) {
        return res.redirect('/');
      }

      res.status(response.status).send('Failed to delete task.');
    } catch (error) {
      console.error('Error deleting task:', error);
      res.status(500).send('An error occurred while deleting the task.');
    }
  });
}
