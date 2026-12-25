
import { useState, useEffect } from "react";
import Register from "./pages/Register";
import Login from "./pages/Login";

import {
  LayoutDashboard,
  CheckSquare,
  UserRound,
  Search,
  Bell,
  Plus,
  Clock,
  CheckCircle2,
  Target,
  Flame,
  Trash2,
  GraduationCap,
  Menu,
  X,
  Pencil,
  Save
} from "lucide-react";

import "./App.css";

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

function App() {
  const [isRegister, setIsRegister] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(localStorage.getItem("token"))
  );

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState("Medium");
  const [newTaskCategory, setNewTaskCategory] = useState("Study");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [showInput, setShowInput] = useState(false);
  const [taskError, setTaskError] = useState("");
  const [isSavingTask, setIsSavingTask] = useState(false);

  const [filter, setFilter] = useState("All");
  const [activePage, setActivePage] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  // Change password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordMessageType, setPasswordMessageType] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Edit task states
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingDescription, setEditingDescription] = useState("");
  const [editingPriority, setEditingPriority] = useState("Medium");
  const [editingCategory, setEditingCategory] = useState("Study");
  const [editingDueDate, setEditingDueDate] = useState("");
  const [editError, setEditError] = useState("");
  const [isUpdatingTask, setIsUpdatingTask] = useState(false);

  // Fetch tasks
  useEffect(() => {
    if (!isLoggedIn) return;

    async function fetchTasks() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/tasks`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        });

        const data = await response.json();

        if (response.ok) {
          setTasks(data);
        } else if (response.status === 401) {
          logout();
          alert(data.message || "Please login again.");
        } else {
          console.error("Fetch tasks failed:", data);
        }
      } catch (error) {
        console.error("Fetch tasks error:", error);
        alert("Unable to load tasks. Check your backend connection.");
      }
    }

    fetchTasks();
  }, [isLoggedIn]);

  const completed = tasks.filter(task => task.completed).length;
  const pending = tasks.length - completed;

  // Add task
  async function addTask() {
    if (!newTask.trim() || isSavingTask) return;

    setTaskError("");
    setIsSavingTask(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          title: newTask.trim(),
          description: "",
          priority: newTaskPriority,
          category: newTaskCategory,
          dueDate: newTaskDueDate || null
        })
      });

      const data = await response.json();

      if (response.ok) {
        setTasks(prev => [...prev, data]);
        setNewTask("");
        setNewTaskPriority("Medium");
        setNewTaskCategory("Study");
        setNewTaskDueDate("");
        setShowInput(false);
      } else if (response.status === 401) {
        logout();
        setTaskError("Session expired. Please login again.");
      } else {
        setTaskError(data.message || "Unable to save task.");
      }
    } catch (error) {
      console.error(error);
      setTaskError("Unable to connect to the backend.");
    } finally {
      setIsSavingTask(false);
    }
  }

  // Complete or reopen task
  async function toggleTask(id) {
    const task = tasks.find(item => item._id === id);
    if (!task) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          title: task.title,
          description: task.description || "",
          completed: !task.completed
        })
      });

      const data = await response.json();

      if (response.ok) {
        setTasks(prev =>
          prev.map(item => item._id === id ? data : item)
        );
      } else if (response.status === 401) {
        logout();
        alert("Session expired. Please login again.");
      } else {
        alert(data.message || "Unable to update task.");
      }
    } catch (error) {
      console.error(error);
      alert("Unable to update task.");
    }
  }

  // Start editing
  function startEditing(task) {
    setEditingTaskId(task._id);
    setEditingTitle(task.title);
    setEditingDescription(task.description || "");
    setEditingPriority(task.priority || "Medium");
    setEditingCategory(task.category || "Study");
    setEditingDueDate(task.dueDate ? String(task.dueDate).slice(0, 10) : "");
    setEditError("");
  }

  // Cancel editing
  function cancelEditing() {
    setEditingTaskId(null);
    setEditingTitle("");
    setEditingDescription("");
    setEditingPriority("Medium");
    setEditingCategory("Study");
    setEditingDueDate("");
    setEditError("");
  }

  // Save edited task
  async function saveEditedTask(id) {
    if (!editingTitle.trim()) {
      setEditError("Task title cannot be empty.");
      return;
    }

    if (isUpdatingTask) return;

    setIsUpdatingTask(true);
    setEditError("");

    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          title: editingTitle.trim(),
          description: editingDescription.trim(),
          priority: editingPriority,
          category: editingCategory,
          dueDate: editingDueDate || null
        })
      });

      const data = await response.json();

      if (response.ok) {
        setTasks(prev =>
          prev.map(task => task._id === id ? data : task)
        );
        cancelEditing();
      } else if (response.status === 401) {
        logout();
        setEditError("Session expired. Please login again.");
      } else {
        setEditError(data.message || "Unable to edit task.");
      }
    } catch (error) {
      console.error(error);
      setEditError("Unable to connect to the server.");
    } finally {
      setIsUpdatingTask(false);
    }
  }

  // Delete task
  async function deleteTask(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/tasks/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });

      const data = await response.json();

      if (response.ok) {
        setTasks(prev => prev.filter(task => task._id !== id));
      } else if (response.status === 401) {
        logout();
        alert("Session expired. Please login again.");
      } else {
        alert(data.message || "Unable to delete task.");
      }
    } catch (error) {
      console.error(error);
      alert("Unable to delete task.");
    }
  }

  const filteredTasks = tasks.filter(task => {
    if (filter === "Completed") return task.completed;
    if (filter === "Pending") return !task.completed;
    return true;
  });

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Tasks", icon: CheckSquare },
    { name: "Profile", icon: UserRound }
  ];

  // Logout
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setCurrentUser(null);
    setTasks([]);
    setIsLoggedIn(false);
    setActivePage("Dashboard");
  }

  // Change password
  async function changePassword(e) {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordMessageType("");

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setPasswordMessage("Please fill all password fields.");
      setPasswordMessageType("error");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMessage("New password must be at least 6 characters.");
      setPasswordMessageType("error");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordMessage("New passwords do not match.");
      setPasswordMessageType("error");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordMessage("New password must be different from current password.");
      setPasswordMessageType("error");
      return;
    }

    setIsChangingPassword(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/change-password`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`
          },
          body: JSON.stringify({
            currentPassword,
            newPassword
          })
        }
      );

      const data = await response.json();

      if (response.ok) {
        setPasswordMessage("Password changed successfully!");
        setPasswordMessageType("success");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
      } else {
        setPasswordMessage(data.message || "Unable to change password.");
        setPasswordMessageType("error");
      }
    } catch (error) {
      console.error(error);
      setPasswordMessage("Unable to connect to the server.");
      setPasswordMessageType("error");
    } finally {
      setIsChangingPassword(false);
    }
  }

  // Login and registration
  if (!isLoggedIn) {
    if (isRegister) {
      return <Register onRegister={() => setIsRegister(false)} />;
    }

    return (
      <Login
        onLogin={() => {
          try {
            setCurrentUser(JSON.parse(localStorage.getItem("user")));
          } catch {
            setCurrentUser(null);
          }
          setIsLoggedIn(true);
        }}
        onRegister={() => setIsRegister(true)}
      />
    );
  }

  // Task list
  const taskSection = (
    <section className="tasks-section">
      <div className="section-header">
        <div>
          <h2>My Tasks</h2>
          <p>Organise your work and stay on track.</p>
        </div>

        <button
          className="add-button"
          onClick={() => {
            setTaskError("");
            setShowInput(!showInput);
          }}
        >
          <Plus size={18} /> Add Task
        </button>
      </div>

      {showInput && (
        <div className="add-task-form">
          <input
            value={newTask}
            onChange={e => setNewTask(e.target.value)}
            onKeyDown={e => e.key === "Enter" && addTask()}
            placeholder="Enter your task..."
            autoFocus
          />

          <select
            value={newTaskPriority}
            onChange={e => setNewTaskPriority(e.target.value)}
            aria-label="Task priority"
          >
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
          </select>

          <select
            value={newTaskCategory}
            onChange={e => setNewTaskCategory(e.target.value)}
            aria-label="Task category"
          >
            <option value="Study">Study</option>
            <option value="Assignment">Assignment</option>
            <option value="Personal">Personal</option>
            <option value="Project">Project</option>
            <option value="Other">Other</option>
          </select>

          <input
            type="date"
            value={newTaskDueDate}
            onChange={e => setNewTaskDueDate(e.target.value)}
            aria-label="Task due date"
          />

          <button onClick={addTask} disabled={isSavingTask}>
            {isSavingTask ? "Saving..." : "Save"}
          </button>

          <button
            className="cancel-button"
            onClick={() => {
              setShowInput(false);
              setTaskError("");
            }}
          >
            Cancel
          </button>

          {taskError && (
            <p className="task-error" role="alert">
              {taskError}
            </p>
          )}
        </div>
      )}

      <div className="filter-tabs">
        {["All", "Pending", "Completed"].map(tab => (
          <button
            key={tab}
            className={filter === tab ? "selected" : ""}
            onClick={() => setFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="task-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            No tasks here. Add a new task to get started!
          </div>
        ) : (
          filteredTasks.map(task => (
            <div
              className={`task-item ${task.completed ? "task-done" : ""}`}
              key={task._id}
            >
              <button
                className={`task-check ${task.completed ? "checked" : ""}`}
                onClick={() => toggleTask(task._id)}
                disabled={editingTaskId === task._id}
              >
                {task.completed && <CheckCircle2 size={19} />}
              </button>

              {editingTaskId === task._id ? (
                <div className="task-info" style={{ flex: 1 }}>
                  <input
                    value={editingTitle}
                    onChange={e => setEditingTitle(e.target.value)}
                    placeholder="Task title"
                    autoFocus
                  />

                  <input
                    value={editingDescription}
                    onChange={e => setEditingDescription(e.target.value)}
                    placeholder="Task description (optional)"
                  />

                  <select
                    value={editingPriority}
                    onChange={e => setEditingPriority(e.target.value)}
                    aria-label="Edit task priority"
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                  </select>

                  <select
                    value={editingCategory}
                    onChange={e => setEditingCategory(e.target.value)}
                    aria-label="Edit task category"
                  >
                    <option value="Study">Study</option>
                    <option value="Assignment">Assignment</option>
                    <option value="Personal">Personal</option>
                    <option value="Project">Project</option>
                    <option value="Other">Other</option>
                  </select>

                  <input
                    type="date"
                    value={editingDueDate}
                    onChange={e => setEditingDueDate(e.target.value)}
                    aria-label="Edit task due date"
                  />

                  {editError && (
                    <p role="alert" style={{ color: "red" }}>
                      {editError}
                    </p>
                  )}

                  <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                    <button
                      onClick={() => saveEditedTask(task._id)}
                      disabled={isUpdatingTask}
                    >
                      <Save size={16} />
                      {isUpdatingTask ? "Saving..." : "Save"}
                    </button>

                    <button
                      className="cancel-button"
                      onClick={cancelEditing}
                      disabled={isUpdatingTask}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="task-info">
                    <h3>{task.title}</h3>
                    <p>
                      {task.description || "Personal Study"} · {
                        task.createdAt
                          ? new Date(task.createdAt).toLocaleDateString()
                          : "Today"
                      }
                    </p>

                    <span
                      style={{
                        display: "inline-block",
                        marginTop: "6px",
                        padding: "3px 9px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: 600,
                        backgroundColor:
                          (task.priority || "Medium") === "High"
                            ? "#fee2e2"
                            : (task.priority || "Medium") === "Low"
                              ? "#dcfce7"
                              : "#fef3c7",
                        color:
                          (task.priority || "Medium") === "High"
                            ? "#b91c1c"
                            : (task.priority || "Medium") === "Low"
                              ? "#166534"
                              : "#92400e"
                      }}
                    >
                      {task.priority || "Medium"} Priority
                    </span>

                    <span
                      style={{
                        display: "inline-block",
                        marginTop: "6px",
                        marginLeft: "6px",
                        padding: "3px 9px",
                        borderRadius: "12px",
                        fontSize: "12px",
                        fontWeight: 600,
                        backgroundColor: "#ede9fe",
                        color: "#5b21b6"
                      }}
                    >
                      {task.category || "Study"}
                    </span>

                    {task.dueDate && (
                      <p style={{ marginTop: "6px", fontSize: "13px" }}>
                        Due: {new Date(`${String(task.dueDate).slice(0, 10)}T00:00:00`).toLocaleDateString()}
                        {!task.completed &&
                          String(task.dueDate).slice(0, 10) <
                            (() => {
                              const today = new Date();
                              return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
                            })() && (
                            <strong style={{ color: "#dc2626", marginLeft: "8px" }}>
                              Overdue
                            </strong>
                          )}
                      </p>
                    )}
                  </div>

                  <span
                    className={`task-status ${
                      task.completed ? "status-done" : "status-pending"
                    }`}
                  >
                    {task.completed ? "Completed" : "Pending"}
                  </span>

                  <button
                    className="edit-button"
                    onClick={() => startEditing(task)}
                    title="Edit task"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    className="delete-button"
                    onClick={() => deleteTask(task._id)}
                    title="Delete task"
                  >
                    <Trash2 size={17} />
                  </button>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <GraduationCap size={25} />
          </div>

          <h2>
            Study<span>Sphere</span>
          </h2>

          <button
            className="close-menu"
            onClick={() => setMenuOpen(false)}
          >
            <X />
          </button>
        </div>

        <p className="nav-heading">MENU</p>

        <nav>
          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <Target size={25} />
            <h3>Stay focused!</h3>
            <p>Small steps every day lead to big achievements.</p>
          </div>

          <div className="profile">
            <div className="avatar">
              {currentUser?.name?.charAt(0)?.toUpperCase() || "S"}
            </div>

            <div className="profile-info">
              <strong>{currentUser?.name || "Student"}</strong>
              <p>Free Account</p>
            </div>

            <button
              type="button"
              className="logout-button"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        <header className="topbar">
          <button
            className="menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            My Workspace / <strong>{activePage}</strong>
          </div>

          <div className="top-actions">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search anything..." />
            </div>

            <button className="notification">
              <Bell size={20} />
            </button>

            <div className="avatar small-avatar">
              {currentUser?.name?.charAt(0)?.toUpperCase() || "S"}
            </div>
          </div>
        </header>

        {/* Dashboard */}
        {activePage === "Dashboard" && (
          <section className="dashboard">
            <div className="welcome-section">
              <div>
                <p className="date-label">YOUR PERSONAL STUDY SPACE</p>
                <h1>
                  Welcome back, {currentUser?.name || "Student"}! 👋
                </h1>
                <p className="welcome-subtitle">
                  Ready to make today productive? Let's get things done.
                </p>
              </div>

              <div className="welcome-icon">📚</div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon purple">
                  <CheckSquare />
                </div>
                <div>
                  <p>Total Tasks</p>
                  <h2>{tasks.length}</h2>
                  <span>All your study tasks</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">
                  <CheckCircle2 />
                </div>
                <div>
                  <p>Completed</p>
                  <h2>{completed}</h2>
                  <span>Tasks finished</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">
                  <Clock />
                </div>
                <div>
                  <p>Pending</p>
                  <h2>{pending}</h2>
                  <span>Tasks to complete</span>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon pink">
                  <Flame />
                </div>
                <div>
                  <p>Study Streak</p>
                  <h2>5 Days</h2>
                  <span>Keep it going!</span>
                </div>
              </div>
            </div>

            <div className="content-grid">
              {taskSection}

              <aside className="progress-section">
                <h2>Study Progress</h2>
                <p>Your productivity overview</p>

                <div
                  className="progress-circle"
                  style={{
                    "--progress": `${
                      tasks.length
                        ? completed / tasks.length * 100
                        : 0
                    }%`
                  }}
                >
                  <div className="progress-inner">
                    <h2>
                      {tasks.length
                        ? Math.round(completed / tasks.length * 100)
                        : 0}%
                    </h2>
                    <span>Completed</span>
                  </div>
                </div>

                <div className="progress-details">
                  <div>
                    <span className="dot purple-dot"></span>
                    Completed
                    <strong>{completed}</strong>
                  </div>

                  <div>
                    <span className="dot orange-dot"></span>
                    Pending
                    <strong>{pending}</strong>
                  </div>
                </div>

                <div className="motivation">
                  <span>💡</span>
                  <p>
                    Consistency is more important than perfection.
                    Keep going!
                  </p>
                </div>
              </aside>
            </div>

            <footer>
              <p>© 2026 StudySphere. Made for students, with care. 💜</p>
            </footer>
          </section>
        )}

        {/* My Tasks */}
        {activePage === "My Tasks" && (
          <section className="dashboard">
            <div className="welcome-section">
              <div>
                <p className="date-label">YOUR PERSONAL STUDY SPACE</p>
                <h1>My Tasks</h1>
                <p className="welcome-subtitle">
                  Manage your pending and completed tasks.
                </p>
              </div>
              <div className="welcome-icon">📝</div>
            </div>

            {taskSection}
          </section>
        )}

        {/* Profile */}
        {activePage === "Profile" && (
          <section className="dashboard">
            <div className="welcome-section">
              <div>
                <p className="date-label">YOUR ACCOUNT</p>
                <h1>My Profile</h1>
                <p className="welcome-subtitle">
                  Your StudySphere account information.
                </p>
              </div>
              <div className="welcome-icon">👤</div>
            </div>

            <div className="tasks-section">
              <div className="section-header">
                <div>
                  <h2>Personal Information</h2>
                  <p>Your registered account details.</p>
                </div>
              </div>

              <div className="task-list">
                <div className="task-item">
                  <div className="avatar">
                    {currentUser?.name?.charAt(0)?.toUpperCase() || "S"}
                  </div>
                  <div className="task-info">
                    <h3>{currentUser?.name || "Student"}</h3>
                    <p>Account Name</p>
                  </div>
                </div>

                <div className="task-item">
                  <div className="task-info">
                    <h3>{currentUser?.email || "Email unavailable"}</h3>
                    <p>Email Address</p>
                  </div>
                </div>

                <div className="task-item">
                  <div className="task-info">
                    <h3>{tasks.length}</h3>
                    <p>Total Tasks Created</p>
                  </div>
                </div>
              </div>

              {/* Change Password */}
              <div className="tasks-section" style={{ marginTop: "25px" }}>
                <div className="section-header">
                  <div>
                    <h2>Change Password</h2>
                    <p>Update your account password securely.</p>
                  </div>
                </div>

                <form
                  className="add-task-form"
                  onSubmit={changePassword}
                >
                  <input
                    type="password"
                    placeholder="Current password"
                    value={currentPassword}
                    onChange={e => setCurrentPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <input
                    type="password"
                    placeholder="New password (minimum 6 characters)"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />

                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmNewPassword}
                    onChange={e => setConfirmNewPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="submit"
                    disabled={isChangingPassword}
                  >
                    {isChangingPassword
                      ? "Changing..."
                      : "Change Password"}
                  </button>

                  {passwordMessage && (
                    <p
                      role="alert"
                      style={{
                        color:
                          passwordMessageType === "success"
                            ? "green"
                            : "red",
                        marginTop: "10px"
                      }}
                    >
                      {passwordMessage}
                    </p>
                  )}
                </form>
              </div>
            </div>
          </section>
        )}

      </main>
    </div>
  );
}

export default App;
