import { useState, useEffect } from "react";

const emptyForm = {
  title: "",
  description: "",
  status: "Pending",
  due_date: "",
};

// Used for both adding and editing a task
export default function TaskForm({ editingTask, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  // When "Edit" is clicked, fill the form with that task
  useEffect(() => {
    if (editingTask) {
      setForm({
        title: editingTask.title,
        description: editingTask.description || "",
        status: editingTask.status,
        due_date: editingTask.due_date ? editingTask.due_date.slice(0, 10) : "",
      });
    } else {
      setForm(emptyForm);
    }
  }, [editingTask]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Frontend validation
    if (!form.title.trim()) return setError("Title is required");
    if (form.title.length > 200)
      return setError("Title must be under 200 characters");

    const ok = await onSubmit(form);
    if (ok) setForm(emptyForm);
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h3>{editingTask ? "Edit Task" : "Add Task"}</h3>
      {error && <p className="error">{error}</p>}
      <input
        name="title"
        placeholder="Title"
        value={form.title}
        onChange={handleChange}
      />
      <textarea
        name="description"
        placeholder="Description"
        value={form.description}
        onChange={handleChange}
      />
      <select name="status" value={form.status} onChange={handleChange}>
        <option>Pending</option>
        <option>In Progress</option>
        <option>Completed</option>
      </select>
      <input
        name="due_date"
        type="date"
        value={form.due_date}
        onChange={handleChange}
      />
      <button type="submit">{editingTask ? "Update" : "Add"}</button>
      {editingTask && (
        <button type="button" className="secondary" onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}
