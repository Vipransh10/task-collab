import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import ProjectForm from "../components/ProjectForm";

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProjects = async () => {
    try {
      const res = await api.get("/projects");
      setProjects(res.data);
    } catch (err) {
      setError("Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleCreate = async (data) => {
    try {
      const res = await api.post("/projects", data);
      setProjects([res.data, ...projects]);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create project");
    }
  };

  return (
    <div className="container">
      <h1>Your Projects</h1>
      {error && <p className="error-text">{error}</p>}

      <ProjectForm onCreate={handleCreate} />

      {loading ? (
        <p>Loading...</p>
      ) : projects.length === 0 ? (
        <p>No projects yet. Create your first one above.</p>
      ) : (
        <div className="project-grid">
          {projects.map((p) => (
            <Link to={`/projects/${p._id}`} key={p._id} className="project-card">
              <h3>{p.name}</h3>
              <p>{p.description || "No description"}</p>
              <span className="project-meta">{p.members.length} member(s)</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
