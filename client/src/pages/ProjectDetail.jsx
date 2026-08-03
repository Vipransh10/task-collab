import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";
import TaskForm from "../components/TaskForm";
import TaskCard from "../components/TaskCard";

const columns = [
  { key: "todo", label: "To Do" },
  { key: "in-progress", label: "In Progress" },
  { key: "done", label: "Done" },
];

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");

  const loadData = async () => {
    try {
      const [projectRes, tasksRes] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/tasks?project=${id}`),
      ]);
      setProject(projectRes.data);
      setTasks(tasksRes.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load project");
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleCreateTask = async (form) => {
    try {
      const res = await api.post("/tasks", { ...form, project: id });
      setTasks([res.data, ...tasks]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create task");
    }
  };

  const handleStatusChange = async (taskId, status) => {
    const res = await api.put(`/tasks/${taskId}`, { status });
    setTasks(tasks.map((t) => (t._id === taskId ? res.data : t)));
  };

  const handleAssigneeChange = async (taskId, assignedTo) => {
    const res = await api.put(`/tasks/${taskId}`, { assignedTo: assignedTo || null });
    setTasks(tasks.map((t) => (t._id === taskId ? res.data : t)));
  };

  const handleDelete = async (taskId) => {
    await api.delete(`/tasks/${taskId}`);
    setTasks(tasks.filter((t) => t._id !== taskId));
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(`/projects/${id}/members`, { email: inviteEmail });
      setProject(res.data);
      setInviteEmail("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add member");
    }
  };

  if (error) return <div className="container error-text">{error}</div>;
  if (!project) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <div className="project-header">
        <div>
          <h1>{project.name}</h1>
          <p>{project.description}</p>
        </div>
        <form className="invite-form" onSubmit={handleInvite}>
          <input
            type="email"
            placeholder="Invite by email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-secondary">
            Invite
          </button>
        </form>
      </div>

      <div className="members-list">
        Members: {project.members.map((m) => m.name).join(", ")}
      </div>

      <TaskForm members={project.members} onCreate={handleCreateTask} />

      <div className="board">
        {columns.map((col) => (
          <div className="board-column" key={col.key}>
            <h3>{col.label}</h3>
            {tasks
              .filter((t) => t.status === col.key)
              .map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  members={project.members}
                  onStatusChange={handleStatusChange}
                  onAssigneeChange={handleAssigneeChange}
                  onDelete={handleDelete}
                />
              ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProjectDetail;
