import React from 'react';
import { FaPlayCircle, FaCode, FaLaptopCode, FaYoutube } from 'react-icons/fa';
import '../../styles/EdTechColab.css';

// Pre-defined mock database of high-quality educational videos
const EDTECH_VIDEOS = [
  {
    id: 1,
    title: "Data Structures & Algorithms in Java",
    thumbnail: "https://img.youtube.com/vi/8hly31xKli0/maxresdefault.jpg",
    source: "GeeksforGeeks",
    duration: "4:32:15",
    description: "Learn Data Structures and Algorithms in Java from scratch with this comprehensive tutorial by GeeksforGeeks.",
    videoUrl: "https://www.youtube.com/watch?v=8hly31xKli0",
    views: "1.2M views"
  },
  {
    id: 2,
    title: "React JS Full Course 2024 | Build an App and Master React",
    thumbnail: "https://img.youtube.com/vi/bMknfKXIFA8/maxresdefault.jpg",
    source: "freeCodeCamp",
    duration: "10:15:30",
    description: "Learn React from the ground up in this comprehensive handbook. You will learn everything you need to know to get started.",
    videoUrl: "https://www.youtube.com/watch?v=bMknfKXIFA8",
    views: "3.5M views"
  },
  {
    id: 3,
    title: "Python for Beginners - Full Course",
    thumbnail: "https://img.youtube.com/vi/_uQrJ0TkZlc/maxresdefault.jpg",
    source: "Programming with Mosh",
    duration: "6:14:07",
    description: "Python tutorial for beginners - Learn Python for machine learning and web development.",
    videoUrl: "https://www.youtube.com/watch?v=_uQrJ0TkZlc",
    views: "34M views"
  },
  {
    id: 4,
    title: "System Design for Beginners Course",
    thumbnail: "https://img.youtube.com/vi/m8Icp_Cid5o/maxresdefault.jpg",
    source: "freeCodeCamp",
    duration: "1:25:20",
    description: "Learn how to design scalable computer systems in this beginner-friendly course. Perfect for interviews.",
    videoUrl: "https://www.youtube.com/watch?v=m8Icp_Cid5o",
    views: "850K views"
  },
  {
    id: 5,
    title: "Dynamic Programming - Learn to Solve Algorithmic Problems",
    thumbnail: "https://img.youtube.com/vi/oBt53YbR9Kk/maxresdefault.jpg",
    source: "GeeksforGeeks",
    duration: "5:10:45",
    description: "Master dynamic programming and solve complex coding interview questions with ease using this deep dive.",
    videoUrl: "https://www.youtube.com/watch?v=oBt53YbR9Kk",
    views: "2.1M views"
  },
  {
    id: 6,
    title: "Git and GitHub for Beginners - Crash Course",
    thumbnail: "https://img.youtube.com/vi/RGOj5yH7evk/maxresdefault.jpg",
    source: "freeCodeCamp",
    duration: "1:08:26",
    description: "Learn how to use Git and GitHub to manage your code, collaborate with others, and contribute to open source.",
    videoUrl: "https://www.youtube.com/watch?v=RGOj5yH7evk",
    views: "4.8M views"
  }
];

const EdTechColab = () => {
  return (
    <div className="edtech-section">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <FaLaptopCode style={{ fontSize: '1.75rem', color: 'var(--primary)' }} />
        <h3 className="section-header" style={{ margin: 0, borderBottom: 'none', padding: 0 }}>EdTech Colab</h3>
      </div>
      
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
        Curated educational resources and tutorials from top platforms like GeeksforGeeks and freeCodeCamp to accelerate your learning journey.
      </p>

      <div className="edtech-grid">
        {EDTECH_VIDEOS.map(video => (
          <div key={video.id} className="video-card">
            
            <div className="video-thumbnail-container">
              {/* Fallback pattern if thumbnail fails to load, though these are valid YT thumbs */}
              <img 
                src={video.thumbnail} 
                alt={video.title} 
                className="video-thumbnail" 
                onError={(e) => { e.target.src = 'https://via.placeholder.com/640x360.png?text=Video+Unavailable'; }}
              />
              <span className="video-duration">{video.duration}</span>
            </div>

            <div className="video-info">
              <h4 className="video-title" title={video.title}>{video.title}</h4>
              
              <div className="video-meta">
                <span className="video-source">
                  {video.source === 'GeeksforGeeks' ? <FaCode style={{marginRight: '4px'}}/> : ''}
                  {video.source}
                </span>
                <span className="video-views">{video.views}</span>
              </div>

              <p className="video-description">{video.description}</p>
              
              <a 
                href={video.videoUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn btn-primary video-watch-btn"
              >
                <FaPlayCircle /> Watch on YouTube
              </a>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
};

export default EdTechColab;
