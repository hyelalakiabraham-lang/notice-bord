import React, { useState, useEffect } from 'react';
import logo from './assets/logo.jpg';

function App() {
  const [updates, setUpdates] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [commentText, setCommentText] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');

  const ADMIN_PASSWORD = 'admin123';

  useEffect(() => {
    const saved = localStorage.getItem('schoolUpdates');
    if (saved) {
      setUpdates(JSON.parse(saved));
    }
    const adminStatus = localStorage.getItem('isAdminLoggedIn');
    if (adminStatus === 'true') {
      setIsAdmin(true);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('schoolUpdates', JSON.stringify(updates));
  }, [updates]);

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminPassword === ADMIN_PASSWORD) {
      setIsAdmin(true);
      localStorage.setItem('isAdminLoggedIn', 'true');
      setAdminPassword('');
    } else {
      alert('Incorrect password!');
      setAdminPassword('');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    localStorage.setItem('isAdminLoggedIn', 'false');
  };

  const addUpdate = (e) => {
    e.preventDefault();
    if (!title || !content) return alert('Fill title and content!');
    const newUpdate = {
      id: Date.now(),
      title,
      content,
      date: new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }),
      likes: 0,
      likedBy: [],
      comments: []
    };
    setUpdates([newUpdate, ...updates]);
    setTitle('');
    setContent('');
  };

  const toggleLike = (updateId) => {
    setUpdates(updates.map(update => {
      if (update.id === updateId) {
        const userId = 'user-' + Date.now();
        if (update.likedBy.includes(userId)) {
          return {
            ...update,
            likes: update.likes - 1,
            likedBy: update.likedBy.filter(id => id !== userId)
          };
        } else {
          return {
            ...update,
            likes: update.likes + 1,
            likedBy: [...update.likedBy, userId]
          };
        }
      }
      return update;
    }));
  };

  const addComment = (updateId) => {
    const comment = commentText[updateId]?.trim();
    if (!comment) return alert('Comment cannot be empty!');
    setUpdates(updates.map(update => {
      if (update.id === updateId) {
        return {
          ...update,
          comments: [
            ...update.comments,
            {
              id: Date.now(),
              text: comment,
              date: new Date().toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' })
            }
          ]
        };
      }
      return update;
    }));
    setCommentText({ ...commentText, [updateId]: '' });
  };

  const deleteComment = (updateId, commentId) => {
    setUpdates(updates.map(update => {
      if (update.id === updateId) {
        return {
          ...update,
          comments: update.comments.filter(c => c.id !== commentId)
        };
      }
      return update;
    }));
  };

  const startEdit = (update) => {
    setEditingId(update.id);
    setEditTitle(update.title);
    setEditContent(update.content);
  };

  const saveEdit = (updateId) => {
    if (!editTitle.trim() || !editContent.trim()) {
      return alert('Title and content cannot be empty!');
    }
    setUpdates(updates.map(update => {
      if (update.id === updateId) {
        return {
          ...update,
          title: editTitle,
          content: editContent,
          date: new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }),
          edited: true
        };
      }
      return update;
    }));
    setEditingId(null);
    setEditTitle('');
    setEditContent('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditContent('');
  };

  const deletePost = (updateId) => {
    if (window.confirm('Are you sure you want to delete this notice?')) {
      setUpdates(updates.filter(update => update.id !== updateId));
    }
  };

  return (
    <div className="App">
      <header className="header">
        <div className="header-content">
          <div>
            <h1>School Notice Board</h1>
            <p>Latest updates, exams, events & announcements</p>
          </div>
          <div className="header-auth">
            {isAdmin ? (
              <div className="admin-status">
                <span className="admin-badge">��� Admin</span>
                <button className="logout-btn" onClick={handleAdminLogout}>
                  Logout
                </button>
              </div>
            ) : (
              <span className="login-hint">Student Mode</span>
            )}
          </div>
        </div>
      </header>

      <main className="container">
        <div className="logo-section">
          <img src={logo} alt="School Logo" className="school-logo" />
        </div>

        {!isAdmin ? (
          <section className="login-section">
            <h2>Admin Login</h2>
            <form onSubmit={handleAdminLogin}>
              <input
                type="password"
                placeholder="Enter admin password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="input"
              />
              <button type="submit" className="btn">Login</button>
            </form>
          </section>
        ) : (
          <section className="add-section">
            <h2>Add New Notice (Admin)</h2>
            <form onSubmit={addUpdate}>
              <input
                type="text"
                placeholder="Title (e.g. Exam Timetable Out!)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input"
              />
              <textarea
                placeholder="Full details here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="textarea"
              />
              <button type="submit" className="btn">Post Notice</button>
            </form>
          </section>
        )}

        <section className="updates-section">
          <h2>Recent Notices</h2>
          {updates.length === 0 ? (
            <p className="empty">No notices yet — add one above!</p>
          ) : (
            <div className="updates-grid">
              {updates.map((update) => (
                <div key={update.id} className="notice-card">
                  {editingId === update.id ? (
                    <div className="edit-mode">
                      <h3>Edit Notice</h3>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="input"
                        placeholder="Title"
                      />
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="textarea"
                        placeholder="Content"
                      />
                      <div className="edit-buttons">
                        <button className="btn btn-save" onClick={() => saveEdit(update.id)}>
                          Save
                        </button>
                        <button className="btn btn-cancel" onClick={cancelEdit}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="post-header">
                        <div>
                          <h3>{update.title}</h3>
                          <small className="date">{update.date} {update.edited && <span className="edited-label">(edited)</span>}</small>
                        </div>
                        <div className="post-actions">
                          <button className="action-btn edit-btn" onClick={() => startEdit(update)} title="Edit">
                            ✏️
                          </button>
                          <button className="action-btn delete-btn" onClick={() => deletePost(update.id)} title="Delete">
                            ���️
                          </button>
                        </div>
                      </div>
                      <p>{update.content}</p>

                      <div className="like-section">
                        <button className="like-btn" onClick={() => toggleLike(update.id)}>
                          ��� Like
                        </button>
                        <span className="like-count">{update.likes} likes</span>
                      </div>

                      <div className="comments-section">
                        <h4>Comments ({update.comments?.length || 0})</h4>
                        <div className="comments-list">
                          {update.comments && update.comments.map((comment) => (
                            <div key={comment.id} className="comment-item">
                              <p className="comment-text">{comment.text}</p>
                              <div className="comment-meta">
                                <small>{comment.date}</small>
                                <button className="delete-comment-btn" onClick={() => deleteComment(update.id, comment.id)}>
                                  Delete
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="add-comment">
                          <input
                            type="text"
                            placeholder="Add a comment..."
                            value={commentText[update.id] || ''}
                            onChange={(e) => setCommentText({ ...commentText, [update.id]: e.target.value })}
                            className="comment-input"
                            onKeyPress={(e) => { if (e.key === 'Enter') addComment(update.id); }}
                          />
                          <button className="comment-btn" onClick={() => addComment(update.id)}>
                            Post
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer>
        <p>© {new Date().getFullYear()} School Notice Board • Built with React ���</p>
      </footer>
    </div>
  );
}

export default App;
