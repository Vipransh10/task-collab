const statusLabels = {
  todo: "To Do",
  "in-progress": "In Progress",
  done: "Done",
};

const TaskCard = ({ task, members, onStatusChange, onAssigneeChange, onDelete }) => {
  return (
    <div className={`task-card priority-${task.priority}`}>
      <div className="task-card-header">
        <h4>{task.title}</h4>
        <button className="icon-btn" onClick={() => onDelete(task._id)} title="Delete task">
          ✕
        </button>
      </div>

      {task.description && <p className="task-desc">{task.description}</p>}

      <div className="task-meta">
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
        {task.dueDate && (
          <span className="task-due">Due {new Date(task.dueDate).toLocaleDateString()}</span>
        )}
      </div>

      <div className="task-controls">
        <select value={task.status} onChange={(e) => onStatusChange(task._id, e.target.value)}>
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>

        <select
          value={task.assignedTo?._id || ""}
          onChange={(e) => onAssigneeChange(task._id, e.target.value)}
        >
          <option value="">Unassigned</option>
          {members.map((m) => (
            <option key={m._id} value={m._id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default TaskCard;
