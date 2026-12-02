

import { useEffect, useState } from "react";
import API from "./api";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [task, setTask] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState(() => {
    return JSON.parse(localStorage.getItem("userProfile")) || {
      name: "My Workspace",
      email: "",
      phone: "",
      bio: "Making every day productive.",
      avatar: ""
    };
  });

  const [showProfile, setShowProfile] = useState(false);
  const [editProfile, setEditProfile] = useState(false);
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  const [profileForm, setProfileForm] = useState(profile);

  const fetchTasks = async () => {
    try {
      const response = await API.get("/tasks");
      setTasks(response.data);
      setError("");
    } catch {
      setError("Unable to connect to backend. Please start Flask.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();

    if (!task.trim()) return;

    try {
      await API.post("/tasks", {
        title: task.trim(),
        due_date: dueDate || null
      });
      setTask("");
      setDueDate("");
      fetchTasks();
    } catch {
      setError("Could not add task.");
    }
  };

  const toggleTask = async (id) => {
    try {
      await API.put(`/tasks/${id}`);
      fetchTasks();
    } catch {
      setError("Could not update task.");
    }
  };

  const deleteTask = async (id) => {
    try {
      await API.delete(`/tasks/${id}`);
      fetchTasks();
    } catch {
      setError("Could not delete task.");
    }
  };

  const completed = tasks.filter((t) => t.completed).length;
  const pending = tasks.length - completed;
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const now = new Date();
  const todayKey = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  const upcomingLimit = new Date(now);
  upcomingLimit.setDate(upcomingLimit.getDate() + 7);
  const upcomingLimitKey = new Date(
    upcomingLimit.getTime() - upcomingLimit.getTimezoneOffset() * 60000
  )
    .toISOString()
    .slice(0, 10);

  const filteredTasks = tasks.filter((t) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "active" && !t.completed) ||
      (filter === "completed" && t.completed) ||
      (filter === "upcoming" &&
        !t.completed &&
        t.due_date &&
        t.due_date >= todayKey &&
        t.due_date <= upcomingLimitKey);

    const matchesSearch = t.title
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });
  const formatTaskDate = (dateValue) =>
    new Date(`${dateValue}T00:00:00`).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });

  const openProfile = (edit = false) => {
    setProfileForm({ ...profile });
    setEditProfile(edit);
    setShowProfile(true);
    setShowAccountMenu(false);
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfileForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setProfileForm((prev) => ({
        ...prev,
        avatar: reader.result
      }));
    };

    reader.readAsDataURL(file);
  };

  const saveProfile = (e) => {
    e.preventDefault();

    if (!profileForm.name.trim()) {
      alert("Name is required.");
      return;
    }

    if (
      profileForm.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email)
    ) {
      alert("Please enter a valid email address.");
      return;
    }

    const updatedProfile = {
      ...profileForm,
      name: profileForm.name.trim()
    };

    setProfile(updatedProfile);
    localStorage.setItem(
      "userProfile",
      JSON.stringify(updatedProfile)
    );

    setShowProfile(false);
    setEditProfile(false);
  };

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✓</div>
          <span>TaskFlow</span>
        </div>

        <p className="side-label">WORKSPACE</p>

        <nav>
          <button className="nav-item active">
            <span>▦</span> Dashboard
          </button>

          <button
            className={`nav-item ${filter === "all" ? "nav-current" : ""}`}
            onClick={() => setFilter("all")}
          >
            <span>☷</span> All Tasks
            <small>{tasks.length}</small>
          </button>

          <button
            className={`nav-item ${filter === "active" ? "nav-current" : ""}`}
            onClick={() => setFilter("active")}
          >
            <span>◷</span> Pending
            <small>{pending}</small>
          </button>

          <button
            className={`nav-item ${filter === "completed" ? "nav-current" : ""}`}
            onClick={() => setFilter("completed")}
          >
            <span>✓</span> Completed
            <small>{completed}</small>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon">✦</div>
            <h4>Stay productive!</h4>
            <p>Small steps every day lead to big results.</p>
          </div>

          <button
            className="profile profile-button"
            onClick={() => setShowAccountMenu(!showAccountMenu)}
          >
            {profile.avatar ? (
              <img
                src={profile.avatar}
                className="avatar profile-photo"
                alt="Profile"
              />
            ) : (
              <div className="avatar">
                {profile.name.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="profile-info">
              <strong>{profile.name}</strong>
              <span>{profile.email || "Personal account"}</span>
            </div>

            <span className="profile-arrow">⌄</span>
          </button>

          {showAccountMenu && (
            <div className="account-menu">
              <button onClick={() => openProfile(false)}>
                View My Profile
              </button>

              <button onClick={() => openProfile(true)}>
                Edit Profile
              </button>

              <button onClick={() => openProfile(true)}>
                Account Settings
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        <header className="topbar">
          <div>
            <p className="date-text">{today}</p>
            <h1>My Dashboard</h1>
            <p className="subtitle">
              Manage your tasks and make every day count.
            </p>
          </div>

          <div className="topbar-badge">
            <span className="online-dot"></span>
            Your workspace
          </div>
        </header>

        {error && (
          <div className="error-message">
            {error}
            <button onClick={fetchTasks}>Retry</button>
          </div>
        )}

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-top">
              <span>Total Tasks</span>
              <div className="stat-icon purple">☷</div>
            </div>
            <h2>{tasks.length}</h2>
            <p>All your tasks</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Completed</span>
              <div className="stat-icon green">✓</div>
            </div>
            <h2>{completed}</h2>
            <p>Tasks finished</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Pending</span>
              <div className="stat-icon orange">◷</div>
            </div>
            <h2>{pending}</h2>
            <p>Tasks remaining</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Progress</span>
              <div className="stat-icon blue">↗</div>
            </div>
            <h2>{progress}%</h2>
            <p>Completion rate</p>
          </div>

        </section>

        {/* PROGRESS */}
        <section className="progress-card">
          <div className="progress-heading">
            <div>
              <h3>Your productivity</h3>
              <p>Keep moving forward. You're doing great!</p>
            </div>
            <strong>{progress}%</strong>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <div className="progress-footer">
            <span>{completed} completed</span>
            <span>{pending} remaining</span>
          </div>
        </section>

        {/* TASK SECTION */}
        <section className="tasks-section">

          <div className="section-heading">
            <div>
              <h2>My Tasks</h2>
              <p>Organize and track your daily activities.</p>
            </div>

            <span className="task-count">
              {filteredTasks.length} tasks
            </span>
          </div>

          {/* ADD TASK */}
          <form className="add-task-form" onSubmit={addTask}>
            <span className="plus-icon">+</span>

            <input
              type="text"
              placeholder="What do you need to get done?"
              value={task}
              onChange={(e) => setTask(e.target.value)}
            />

            <input
              className="due-date-input"
              type="date"
              aria-label="Optional due date"
              title="Optional due date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <button type="submit">Add Task</button>
          </form>

          {/* FILTER AND SEARCH */}
          <div className="task-toolbar">

            <div className="filter-tabs">
              {["all", "active", "upcoming", "completed"].map((item) => (
                <button
                  key={item}
                  className={filter === item ? "tab-active" : ""}
                  onClick={() => setFilter(item)}
                  type="button"
                >
                  {item.charAt(0).toUpperCase() + item.slice(1)}
                </button>
              ))}
            </div>

            <input
              className="search-input"
              type="search"
              placeholder="⌕ Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* TASK LIST */}
          <div className="task-list">

            {loading ? (
              <div className="empty-state">
                Loading your tasks...
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">☷</div>
                <h3>No tasks found</h3>
                <p>Add a new task or change your search/filter.</p>
              </div>
            ) : (
              filteredTasks.map((item) => (
                <div className="task-row" key={item.id}>

                  <label className="task-check">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => toggleTask(item.id)}
                    />
                    <span className="custom-check"></span>
                  </label>

                  <div className="task-details">
                    <h4 className={item.completed ? "task-done" : ""}>
                      {item.title}
                    </h4>
                    <span>
                      {item.completed
                        ? item.completed_at
                          ? `Completed on ${formatTaskDate(item.completed_at)}`
                          : "Completed"
                        : "In progress"}
                      {item.due_date && ` · Due ${formatTaskDate(item.due_date)}`}
                    </span>
                  </div>

                  <span
                    className={
                      item.completed
                        ? "status-badge finished"
                        : "status-badge pending-status"
                    }
                  >
                    {item.completed ? "Completed" : "Pending"}
                  </span>

                  <button
                    className="delete-button"
                    onClick={() => deleteTask(item.id)}
                    title="Delete task"
                    type="button"
                  >
                    ✕
                  </button>

                </div>
              ))
            )}

          </div>

        </section>

        <footer className="main-footer">
          Made for better productivity <span>✦</span>
        </footer>

      </main>

      {showProfile && (
        <div
          className="modal-overlay"
          onClick={() => setShowProfile(false)}
        >
          <div
            className="profile-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2>
                  {editProfile ? "Edit Profile" : "My Profile"}
                </h2>
                <p>Manage your personal information.</p>
              </div>

              <button
                className="modal-close"
                onClick={() => setShowProfile(false)}
                type="button"
              >
                ✕
              </button>
            </div>

            <div className="modal-avatar-section">
              {profileForm.avatar ? (
                <img
                  src={profileForm.avatar}
                  alt="Profile preview"
                  className="large-avatar"
                />
              ) : (
                <div className="large-avatar avatar-placeholder">
                  {profileForm.name.charAt(0).toUpperCase()}
                </div>
              )}

              {editProfile && (
                <label className="upload-photo">
                  Change Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    hidden
                  />
                </label>
              )}
            </div>

            {editProfile ? (
              <form onSubmit={saveProfile} className="profile-form">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={profileForm.name}
                  onChange={handleProfileChange}
                  placeholder="Enter your name"
                  required
                />

                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={profileForm.email}
                  onChange={handleProfileChange}
                  placeholder="Enter your email"
                />

                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={profileForm.phone}
                  onChange={handleProfileChange}
                  placeholder="Enter phone number"
                />

                <label>About Me</label>
                <textarea
                  name="bio"
                  value={profileForm.bio}
                  onChange={handleProfileChange}
                  placeholder="Write something about yourself"
                  rows="3"
                />

                <div className="modal-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => setShowProfile(false)}
                  >
                    Cancel
                  </button>

                  <button type="submit" className="save-btn">
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-information">
                <div>
                  <span>Full Name</span>
                  <strong>{profile.name}</strong>
                </div>

                <div>
                  <span>Email Address</span>
                  <strong>{profile.email || "Not provided"}</strong>
                </div>

                <div>
                  <span>Phone Number</span>
                  <strong>{profile.phone || "Not provided"}</strong>
                </div>

                <div>
                  <span>About Me</span>
                  <strong>{profile.bio || "No bio added"}</strong>
                </div>

                <button
                  className="save-btn full-btn"
                  onClick={() => openProfile(true)}
                >
                  Edit My Profile
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
