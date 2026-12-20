import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import TaskForm from "../components/TaskForm";

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Load tasks (with status filter if selected)
  const fetchTasks = async () => {
    try {
      const res = await api.get("/tasks", {
        params: filter ? { status: filter } : {},
      });
      setTasks(res.data);
    } catch (err) {
      // Expired or invalid token: send user back to login
      if (err.response?.status === 401) return logout();
      setError(err.response?.data?.message || "Could not load tasks");
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  // Shows a message for 3 seconds
  const showMessage = (setter, text) => {
    setter(text);
    setTimeout(() => setter(""), 3000);
  };

  // Create or update, returns true on success
  const handleSubmit = async (form) => {
    setError("");
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask.id}`, form);
        showMessage(setSuccess, "Task updated");
        setEditingTask(null);
      } else {
        await api.post("/tasks", form);
        showMessage(setSuccess, "Task created");
      }
      fetchTasks();
      return true;
    } catch (err) {
      showMessage(
        setError,
        err.response?.data?.message || "Something went wrong",
      );
      return false;
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      showMessage(setSuccess, "Task deleted");
      fetchTasks();
    } catch (err) {
      showMessage(
        setError,
        err.response?.data?.message || "Could not delete task",
      );
    }
  };

  // Logout clears the session on the client
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="dashboard">
      <div className="topbar">
        <h2>Welcome, {user.name}</h2>
        <button onClick={logout}>Logout</button>
      </div>

      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}

      <TaskForm
        editingTask={editingTask}
        onSubmit={handleSubmit}
        onCancel={() => setEditingTask(null)}
      />

      <div className="filter">
        <label>Filter by status: </label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All</option>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>
      </div>

      {tasks.length === 0 && <p>No tasks found.</p>}
      {tasks.map((task) => (
        <div className="task-card" key={task.id}>
          <div>
            <strong>{task.title}</strong>
            <span className={`badge ${task.status.replace(" ", "-")}`}>
              {task.status}
            </span>
            <p>{task.description}</p>
            {task.due_date && <small>Due: {task.due_date.slice(0, 10)}</small>}
          </div>
          <div>
            <button onClick={() => setEditingTask(task)}>Edit</button>
            <button className="danger" onClick={() => handleDelete(task.id)}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
