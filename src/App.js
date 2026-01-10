import "./App.css";
import React, { useEffect, useRef, useState } from "react";
import Experience from "./experience";
import Home from "./mainPage";
import Skills from "./skills";
import SkillsBubbles from "./skillBubble";
import BookShowcase from "./BookShowcase";
import EducationSection from "./EducationSection";
import SkillsStatsSection from "./SkillsStatsSection";
import Footer from "./Footer";
import BlogsPage from "./BlogsPage";
import AdminBlogsPage from "./AdminBlogsPage";
import Loader from "./Loader";

function SkillsExperienceStack() {
  const containerRef = useRef(null);
  const [progress, setProgress] = useState(0); 

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const totalScrollable = rect.height - window.innerHeight;

      if (totalScrollable <= 0) {
        setProgress(0);
        return;
      }

      const scrolledInside =
        Math.min(Math.max(-rect.top, 0), totalScrollable) || 0;

      setProgress(scrolledInside / totalScrollable);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const translateY = (1 - progress) * 100; 

  return (
    <div ref={containerRef} className="relative h-[200vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="absolute inset-0">
          <Skills />
        </div>

        <div
          className="absolute inset-0 will-change-transform hidden min-[639px]:block"
          style={{
            transform: `translateY(${translateY}%)`,
            transition: "transform 0.15s linear",
          }}
        >
          <Experience />
        </div>
      </div>
    </div>
  );
}

function App() {
  const [showBlogs, setShowBlogs] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    // Check if user is already logged in
    const checkAuth = async () => {
      try {
        const storedUser = localStorage.getItem("user");
        const token = localStorage.getItem("token");

        if (storedUser && token) {
          const userData = JSON.parse(storedUser);
          setUser(userData);

          // Verify token with backend
          const response = await fetch("http://localhost:5000/api/auth/me", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            credentials: "include",
          });

          if (response.ok) {
            const data = await response.json();
            setUser(data.user || userData);
          } else {
            // Token invalid, clear storage
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            setUser(null);
          }
        }
      } catch (err) {
        console.error("Error checking auth:", err);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      } finally {
        setCheckingAuth(false);
      }
    };

    checkAuth();

    return () => clearTimeout(timer);
  }, []);

  const handleAuthSuccess = (userData) => {
    setUser(userData);
    setShowBlogs(true);
  };

  if (isLoading || checkingAuth) {
    return <Loader />;
  }

  return (
    <div>
      {!showBlogs ? (
        <>
          <Home onShowBlogs={() => setShowBlogs(true)} onAuthSuccess={handleAuthSuccess} />
          
            <div className="hidden min-[639px]:block">
              <SkillsExperienceStack />
              <SkillsBubbles/>
              <BookShowcase />
              <EducationSection />
              <SkillsStatsSection />
              <Footer />
            </div>
          
        </>
      ) : user?.isAdmin ? (
        <AdminBlogsPage onBack={() => setShowBlogs(false)} user={user} />
      ) : (
        <BlogsPage onBack={() => setShowBlogs(false)} user={user} />
      )}
    </div>
  );
}

export default App;
