import React, { useEffect, useState } from "react";
import axios from "axios";

// --- Styling Constants for Dark Theme ---
const COLORS = {
  BACKGROUND: '#0F172A',     // Deep Navy/Slate
  CARD_BACKGROUND: '#1E293B',// Slightly Lighter Navy
  TEXT_LIGHT: '#F1F5F9',     // Light Gray/Off-White
  TEXT_MUTED: '#94A3B8',     // Muted Blue-Gray
  PRIMARY_BLUE: '#3B82F6',   // Bright Blue for accent/buttons
  ACCENT_GREEN: '#10B981',   // Accent for 'Enter Edit Mode'
  ERROR_RED: '#EF4444',
  BORDER: '#334155',
};

// 1. Define the API instance
const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// 2. Define the hardcoded default profile data
const HARDCODED_PROFILE = {
    name: "Akshay Meena",
    title: "Full Stack Developer",
    about: "I love creating robust and scalable MERN stack websites. I am constantly learning new technologies to build professional and engaging user experiences.",
    skills: ["React", "Node", "MongoDB", "Express", "JavaScript", "HTML/CSS"],
    projects: [],
    // 🌟 YOUR HARDCODED LINKS ARE HERE 🌟
    social: { 
        linkedin: "https://www.linkedin.com/in/akshay-meena-bb822b2ab/", 
        github: "https://github.com/akshaymeena1916?tab=repositories" 
    }
};

// --- Utility Components for Input Forms (Modals) ---

const Modal = ({ children, onClose, title }) => (
  <div style={{
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000,
  }} onClick={onClose}>
    <div style={{
      backgroundColor: COLORS.CARD_BACKGROUND, padding: '2rem', borderRadius: '0.75rem',
      maxWidth: '30rem', width: '90%', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
      position: 'relative',
    }} onClick={(e) => e.stopPropagation()}>
      <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem', color: COLORS.TEXT_LIGHT }}>{title}</h3>
      {children}
      <button
        onClick={onClose}
        style={{
          position: 'absolute', top: '1rem', right: '1rem', border: 'none',
          background: 'none', cursor: 'pointer', fontSize: '1.5rem', color: COLORS.TEXT_MUTED,
        }}
      >
        &times;
      </button>
    </div>
  </div>
);

const Input = ({ label, value, onChange, placeholder = "", type = "text" }) => (
  <div style={{ marginBottom: '1rem' }}>
    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', color: COLORS.TEXT_MUTED, marginBottom: '0.25rem' }}>{label}</label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      style={{
        width: '100%', padding: '0.5rem', border: `1px solid ${COLORS.BORDER}`, borderRadius: '0.5rem',
        fontSize: '1rem', outline: 'none', transition: 'border-color 0.15s ease',
        backgroundColor: COLORS.CARD_BACKGROUND, color: COLORS.TEXT_LIGHT
      }}
    />
  </div>
);

// --- Component for a single project card ---
const ProjectCard = ({ project, onDelete, onEdit, editMode }) => (
  <div style={{
    backgroundColor: COLORS.CARD_BACKGROUND, padding: '1.75rem',
    boxShadow: '0 5px 15px rgba(0, 0, 0, 0.4)', borderRadius: '1rem',
    border: `1px solid ${COLORS.BORDER}`, display: 'flex', flexDirection: 'column',
    justifyContent: 'space-between', height: '100%'
  }}>
    <div>
      <h3 style={{ fontSize: '1.25rem', fontWeight: '700', color: COLORS.TEXT_LIGHT, marginBottom: '0.5rem' }}>{project.title}</h3>
      <p style={{ color: COLORS.TEXT_MUTED, marginBottom: '1rem', fontSize: '0.875rem', lineHeight: '1.625' }}>{project.description}</p>
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem' }}>
      {project.link && (
        <a
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: COLORS.PRIMARY_BLUE, fontWeight: '600', transition: 'color 0.15s' }}
        >
          View Project
        </a>
      )}
      {editMode && (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => onEdit(project)}
            style={{ padding: '0.25rem 0.5rem', backgroundColor: COLORS.PRIMARY_BLUE, color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}
          >
            Edit
          </button>
          <button
            onClick={() => onDelete(project)}
            style={{ padding: '0.25rem 0.5rem', backgroundColor: COLORS.ERROR_RED, color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}
          >
            Delete
          </button>
        </div>
      )}
    </div>
  </div>
);

const IconLink = ({ href, children }) => {
    // Check if href is a non-empty string that looks like a URL
    const isValidUrl = typeof href === 'string' && (href.startsWith('http') || href.startsWith('//'));

    return (
        <span style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem', 
            // Only show the link visually if a valid URL is present
            opacity: isValidUrl ? 1 : 0.5, 
            pointerEvents: isValidUrl ? 'auto' : 'none' 
        }}>
            {isValidUrl ? (
                <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: COLORS.TEXT_LIGHT, transition: 'color 0.2s', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {children}
                </a>
            ) : (
                // Display icon/text but disabled style if no valid link is set
                <span style={{ color: COLORS.TEXT_MUTED, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {children}
                </span>
            )}
        </span>
    );
};


// --- Main Application Component ---
export default function App() {
  // 🌟 INITIAL STATE: Start with hardcoded data
  const [profile, setProfile] = useState(HARDCODED_PROFILE);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [error, setError] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showFullEditModal, setShowFullEditModal] = useState(false);
  const [currentSkill, setCurrentSkill] = useState('');
  const [currentProject, setCurrentProject] = useState(null);
  const [currentProfileData, setCurrentProfileData] = useState(HARDCODED_PROFILE);

  // --- Core Functions ---

  const fetchProfile = async () => {
    try {
      const res = await API.get("/profile");
      
      // ✅ FIX: Robust Merge Strategy on Fetch
      const fetchedProfileData = {
          ...HARDCODED_PROFILE, 
          ...res.data,         
          // We MUST ensure social fields are not overwritten by empty strings from the DB 
          // if the DB doesn't know about them yet or if they were saved as null/undefined.
          social: {
              // Start with hardcoded defaults
              ...HARDCODED_PROFILE.social,
              // Overwrite only if the fetched value is meaningful (non-null/non-empty string)
              linkedin: res.data.social?.linkedin || HARDCODED_PROFILE.social.linkedin,
              github: res.data.social?.github || HARDCODED_PROFILE.social.github,
          },
      };

      setProfile(fetchedProfileData);
      setCurrentProfileData(fetchedProfileData); 
      setError(null);
    } catch (err) {
      if (err.response && err.response.status === 404) {
        // If 404, we keep the HARDCODED_PROFILE and show the "Create" message
        setError("Persistent profile not found. Save the default data below to MongoDB.");
      } else {
        console.error("Error fetching profile:", err);
        setError("Failed to communicate with the server.");
      }
    } finally {
      setIsDataLoaded(true);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  /**
   * Universal PUT handler for the entire profile object.
   */
  const handleUpdateProfile = async (updatedData) => {
    try {
      if (!isDataLoaded && !error) {
        alert("Please wait for the initial data check to complete.");
        return;
      }
      
      const res = await API.put("/profile", updatedData);
      
      // ✅ FIX: Robust Merge Strategy on Update Success
      const updatedProfileData = {
          ...HARDCODED_PROFILE,
          ...res.data,
          social: {
              ...HARDCODED_PROFILE.social,
              // Use the freshly saved data, as it is the most up-to-date
              linkedin: res.data.social?.linkedin || '',
              github: res.data.social?.github || '',
          },
      };

      setProfile(updatedProfileData);
      setCurrentProfileData(updatedProfileData);
      alert("Profile updated successfully!");
      setError(null);
    } catch (err) {
      console.error("Update error:", err);
      alert("Failed to update profile. Check console for details: " + (err.response?.data?.message || err.message));
    }
  };

  // CREATE PROFILE (Used when 404 error exists)
  const handleCreateProfile = async () => {
    try {
        // Uses the current hardcoded profile data for creation
        const initialData = HARDCODED_PROFILE; 
        
        await API.post("/profile", initialData);
        alert("Profile successfully created and saved to the database!");
        fetchProfile(); 
    } catch (err) {
        alert("Failed to create profile: " + (err.response?.data?.message || err.message));
    }
  };

  // --- CRUD Handlers (Rest remain the same) ---

  const handleDeleteProfile = async () => {
    if (!window.confirm("Are you sure you want to delete the entire profile? This cannot be undone.")) return;
    try {
      await API.delete("/profile");
      alert("Profile successfully deleted.");
      fetchProfile();
    } catch (err) {
      alert("Failed to delete profile.");
    }
  };
  
  const handleAddSkill = () => {
    if (!currentSkill.trim()) return;
    const newSkills = [...profile.skills, currentSkill.trim()];
    handleUpdateProfile({ ...profile, skills: newSkills });
    setCurrentSkill('');
    setShowSkillModal(false);
  };

  const handleDeleteSkill = (skillToDelete) => {
    if (!window.confirm(`Delete skill: ${skillToDelete}?`)) return;
    const newSkills = profile.skills.filter(s => s !== skillToDelete);
    handleUpdateProfile({ ...profile, skills: newSkills });
  };

  const openProjectModal = (project = { title: '', description: '', link: '' }) => {
    setCurrentProject(project);
    setShowProjectModal(true);
  };

  const handleSaveProject = () => {
    if (!currentProject.title || !currentProject.description) {
      alert("Title and Description are required.");
      return;
    }
    
    let newProjects;
    const isNew = currentProject._id === undefined;

    if (isNew) {
      newProjects = [...profile.projects, currentProject];
    } else {
      newProjects = profile.projects.map(p => 
        p._id === currentProject._id ? currentProject : p
      );
    }

    handleUpdateProfile({ ...profile, projects: newProjects });
    setShowProjectModal(false);
    setCurrentProject(null);
  };

  const handleDeleteProject = (projectToDelete) => {
    if (!window.confirm(`Delete project: ${projectToDelete.title}?`)) return;
    const newProjects = profile.projects.filter(p => p._id !== projectToDelete._id);
    handleUpdateProfile({ ...profile, projects: newProjects });
  };


  // --- Full Profile Edit Handlers ---
  const handleSaveFullProfile = () => {
      handleUpdateProfile(currentProfileData);
      setShowFullEditModal(false);
  };

  // --- Render States ---

  // Show a simple loading state only while checking for persistence initially
  if (!isDataLoaded) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', backgroundColor: COLORS.BACKGROUND }}>
        <div style={{ fontSize: '1.25rem', fontWeight: '500', color: COLORS.PRIMARY_BLUE, animation: 'pulse 2s infinite' }}>Checking database status...</div>
      </div>
    );
  }

  // Destructure the profile object for rendering
  const { name, title, about, skills = [], projects = [], social = {} } = profile;
  const initials = name ? name.split(' ').map(n => n[0]).join('') : 'AK';

  // --- Main Content Render ---
  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: COLORS.BACKGROUND, 
      color: COLORS.TEXT_LIGHT, 
      fontFamily: 'sans-serif', 
      padding: '1rem' 
    }}>
      <div style={{ maxWidth: '56rem', margin: '0 auto', paddingTop: '2rem', paddingBottom: '2rem' }}>

        {/* --- Management Toolbar --- */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {error && error.includes("Persistent profile not found") ? (
                // Show 'Create' button if 404 error exists
                <button
                    onClick={handleCreateProfile}
                    style={{ padding: '0.5rem 1rem', backgroundColor: COLORS.PRIMARY_BLUE, color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600' }}
                >
                    Create Default Profile
                </button>
            ) : (
                // Show 'Edit Mode' toggle if profile is found (or defaults were used)
                <button
                    onClick={() => setEditMode(prev => !prev)}
                    style={{ padding: '0.5rem 1rem', backgroundColor: editMode ? COLORS.ERROR_RED : COLORS.ACCENT_GREEN, color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600' }}
                >
                    {editMode ? 'Exit Edit Mode' : 'Enter Edit Mode'}
                </button>
            )}
            
          {editMode && (
            <button
              onClick={handleDeleteProfile}
              style={{ padding: '0.5rem 1rem', backgroundColor: COLORS.ERROR_RED, color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600' }}
            >
              Delete Profile
            </button>
          )}
        </div>

        {/* Header & About Section */}
        <header style={{ 
          backgroundColor: COLORS.CARD_BACKGROUND, 
          padding: '2rem', 
          boxShadow: '0 5px 15px rgba(0, 0, 0, 0.4)', 
          borderRadius: '1rem', 
          marginBottom: '3rem', 
          border: `1px solid ${COLORS.BORDER}` 
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1.5rem' }}>
            {/* Avatar Placeholder */}
            <div style={{ width: '5rem', height: '5rem', backgroundColor: COLORS.PRIMARY_BLUE, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '9999px', fontSize: '1.875rem', fontWeight: '800', boxShadow: '0 5px 10px rgba(0, 0, 0, 0.3)', flexShrink: 0 }}>
              {initials}
            </div>
            <div>
              <h1 style={{ fontSize: '2.25rem', fontWeight: '800', color: COLORS.TEXT_LIGHT, lineHeight: '1.25' }}>{name}</h1>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '500', color: COLORS.PRIMARY_BLUE, marginTop: '0.25rem' }}>{title}</h2>
            </div>
          </div>

          {/* Social Links */}
          {(social.linkedin || social.github) && (
            <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1.5rem' }}>
                {social.linkedin && (
                    <IconLink href={social.linkedin}>
                        {/* LinkedIn SVG */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
                        LinkedIn
                    </IconLink>
                )}
                {social.github && (
                    <IconLink href={social.github}>
                        {/* GitHub SVG */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 3 5 5 0 0 0 17 5.27v14.46a3.37 3.37 0 0 0 .94 2.61c-1.59 1.5-3.6 1.87-4.95 1.87-1.35 0-3.36-.37-4.95-1.87A3.37 3.37 0 0 0 7 17.13v-3.87"/><path d="M12 17l4-4 4 4"/></svg>
                        GitHub
                    </IconLink>
                )}
            </div>
          )}


          <p style={{ marginTop: '2rem', fontSize: '1.125rem', color: COLORS.TEXT_MUTED, paddingTop: '1.5rem', borderTop: `1px solid ${COLORS.BORDER}`, lineHeight: '1.625' }}>
            {about}
          </p>
          {editMode && !error && (
             <button
                onClick={() => setShowFullEditModal(true)}
                style={{ marginTop: '1rem', padding: '0.5rem 1rem', backgroundColor: COLORS.PRIMARY_BLUE, color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600' }}
            >
                Edit Profile Details & Links
            </button>
          )}
        </header>

        {/* Skills Section */}
        <section style={{ marginBottom: '3rem', backgroundColor: COLORS.CARD_BACKGROUND, padding: '1.5rem', borderRadius: '1rem', boxShadow: '0 5px 15px rgba(0, 0, 0, 0.4)', border: `1px solid ${COLORS.BORDER}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `2px solid ${COLORS.PRIMARY_BLUE}`, paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.TEXT_LIGHT }}>Key Skills</h2>
            {editMode && (
              <button
                onClick={() => setShowSkillModal(true)}
                style={{ padding: '0.5rem 1rem', backgroundColor: COLORS.ACCENT_GREEN, color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}
              >
                + Add Skill
              </button>
            )}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {skills.length > 0 ? (
                skills.map((s, index) => (
                    <span key={index} style={{
                        padding: '0.5rem 1rem', backgroundColor: COLORS.PRIMARY_BLUE, color: 'white', fontSize: '0.875rem', fontWeight: '600', borderRadius: '9999px',
                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                    }}>
                        {s}
                        {editMode && (
                            <button
                                onClick={() => handleDeleteSkill(s)}
                                style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', padding: 0 }}
                            >
                                &times;
                            </button>
                        )}
                    </span>
                ))
            ) : <p style={{ color: COLORS.TEXT_MUTED }}>No skills added yet.</p>}
          </div>
        </section>

        {/* Projects Section */}
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.CARD_BACKGROUND, padding: '1.5rem', borderTopLeftRadius: '1rem', borderTopRightRadius: '1rem', boxShadow: '0 5px 15px rgba(0, 0, 0, 0.4)', borderBottom: `2px solid ${COLORS.PRIMARY_BLUE}` }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: COLORS.TEXT_LIGHT }}>Projects ({projects.length})</h2>
            {editMode && (
              <button
                onClick={() => openProjectModal()}
                style={{ padding: '0.5rem 1rem', backgroundColor: COLORS.ACCENT_GREEN, color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' }}
              >
                + Add Project
              </button>
            )}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(1, minmax(0, 1fr))', '@media (min-width: 768px)': { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }, gap: '2rem', padding: '1.5rem', backgroundColor: COLORS.CARD_BACKGROUND, borderBottomLeftRadius: '1rem', borderBottomRightRadius: '1rem', boxShadow: '0 5px 15px rgba(0, 0, 0, 0.4)' }}>
            {projects.length > 0 ? (
                projects.map((p) => (
                    <ProjectCard
                        key={p._id || p.title}
                        project={p}
                        editMode={editMode}
                        onDelete={handleDeleteProject}
                        onEdit={openProjectModal}
                    />
                ))
            ) : <p style={{ padding: '1rem', color: COLORS.TEXT_MUTED }}>No projects added yet.</p>}
          </div>
        </section>

      </div>

      {/* --- Modals for CRUD Operations --- */}

      {/* 1. Add Skill Modal */}
      {showSkillModal && (
        <Modal title="Add New Skill" onClose={() => setShowSkillModal(false)}>
          <Input 
            label="Skill Name" 
            value={currentSkill} 
            onChange={(e) => setCurrentSkill(e.target.value)} 
            placeholder="e.g., MongoDB, Next.js"
          />
          <button
            onClick={handleAddSkill}
            style={{ width: '100%', padding: '0.75rem', backgroundColor: COLORS.PRIMARY_BLUE, color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600', marginTop: '0.5rem' }}
          >
            Save Skill
          </button>
        </Modal>
      )}

      {/* 2. Add/Edit Project Modal */}
      {showProjectModal && currentProject && (
        <Modal title={currentProject._id ? "Edit Project" : "Add New Project"} onClose={() => setShowProjectModal(false)}>
          <Input 
            label="Title" 
            value={currentProject.title} 
            onChange={(e) => setCurrentProject({ ...currentProject, title: e.target.value })}
          />
          <Input 
            label="Description" 
            value={currentProject.description} 
            onChange={(e) => setCurrentProject({ ...currentProject, description: e.target.value })}
          />
          <Input 
            label="Link (URL)" 
            value={currentProject.link} 
            onChange={(e) => setCurrentProject({ ...currentProject, link: e.target.value })}
          />
          <button
            onClick={handleSaveProject}
            style={{ width: '100%', padding: '0.75rem', backgroundColor: COLORS.PRIMARY_BLUE, color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600', marginTop: '0.5rem' }}
          >
            {currentProject._id ? "Update Project" : "Create Project"}
          </button>
        </Modal>
      )}

      {/* 3. Full Profile Edit Modal */}
      {showFullEditModal && (
        <Modal title="Edit Profile Details" onClose={() => setShowFullEditModal(false)}>
          <Input 
            label="Name" 
            value={currentProfileData.name} 
            onChange={(e) => setCurrentProfileData({ ...currentProfileData, name: e.target.value })}
          />
          <Input 
            label="Title" 
            value={currentProfileData.title} 
            onChange={(e) => setCurrentProfileData({ ...currentProfileData, title: e.target.value })}
          />
          <Input 
            label="About" 
            value={currentProfileData.about} 
            onChange={(e) => setCurrentProfileData({ ...currentProfileData, about: e.target.value })}
          />
          <h4 style={{ fontSize: '1.1rem', fontWeight: '600', color: COLORS.TEXT_LIGHT, marginTop: '1.5rem', marginBottom: '0.5rem', borderTop: `1px solid ${COLORS.BORDER}`, paddingTop: '1rem' }}>Social Links</h4>
          <Input 
            label="LinkedIn URL" 
            value={currentProfileData.social.linkedin || ''} 
            onChange={(e) => setCurrentProfileData({ ...currentProfileData, social: { ...currentProfileData.social, linkedin: e.target.value } })}
            placeholder="e.g., https://linkedin.com/in/user"
          />
          <Input 
            label="GitHub URL" 
            value={currentProfileData.social.github || ''} 
            onChange={(e) => setCurrentProfileData({ ...currentProfileData, social: { ...currentProfileData.social, github: e.target.value } })}
            placeholder="e.g., https://github.com/user"
          />
          <button
            onClick={handleSaveFullProfile}
            style={{ width: '100%', padding: '0.75rem', backgroundColor: COLORS.PRIMARY_BLUE, color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: '600', marginTop: '1rem' }}
          >
            Save Profile
          </button>
        </Modal>
      )}
    </div>
  );
}
