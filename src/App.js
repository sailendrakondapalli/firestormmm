// src/App.js
import { useState } from "react";
import axios from "axios";

function App() {
  const [url, setUrl] = useState("");
  const [issues, setIssues] = useState([]);
  const [screenshot, setScreenshot] = useState(null);
  const [loading, setLoading] = useState(false);

  // Generate realistic impact description
  const getRealImpact = (issueMessage, elementText = "") => {
    const text = elementText.toLowerCase();
    if (issueMessage.includes("Hidden")) return "Users cannot find important actions like canceling subscriptions or declining offers. They may get frustrated or trapped.";
    if (issueMessage.includes("Confirmshaming")) return "Users feel pressured or guilty, making them continue subscriptions or purchases unintentionally.";
    if (issueMessage.includes("Potential deceptive subscription")) return "Users may unknowingly enter paid subscriptions or auto-renewals without clear cancellation options.";
    if (issueMessage.includes("Pre-checked")) return "Optional paid items may be added automatically, causing accidental charges.";
    if (issueMessage.includes("Forced Continuity")) return "Trial ends and subscription starts automatically; canceling is difficult.";
    if (issueMessage.includes("Misleading Button")) return "Users click buttons thinking they are harmless, but may enroll in paid plans.";
    if (issueMessage.includes("Scarcity") || text.includes("only today") || text.includes("limited")) return "Artificial urgency may force users into impulsive decisions.";
    if (issueMessage.includes("Roach Motel")) return "Easy to sign up, but very hard to cancel — users may feel trapped.";
    if (issueMessage.includes("No dark UX")) return "✅ No major dark UX patterns found — page is safe for users.";
    return "This element could negatively impact user experience.";
  };

  // Rating calculation
  const calculateRating = () => {
    if (!issues || issues.length === 0) return null;

    const hasError = issues.some(issue => issue.message.includes("❌") || issue.message.includes("Invalid"));
    if (hasError) return 2;

    let score = 10;
    let serious = 0;
    let minor = 0;

    issues.forEach(issue => {
      if (issue.message.includes("✅")) return;
      if (["Hidden","Confirmshaming","Forced Continuity","Misleading Button","Potential deceptive subscription"].some(s => issue.message.includes(s))) serious++;
      else minor++;
    });

    score -= (serious * 2 + minor * 1);
    if (score < 1) score = 1;
    return score;
  };

  const getRatingColor = (rating) => {
    if (rating >= 8) return "#2ecc71";
    if (rating >= 5) return "#f1c40f";
    return "#e74c3c";
  };

  // Scan website
  const handleScan = async () => {
    if (!url) return alert("Enter a URL!");
    setLoading(true);
    setIssues([]);
    setScreenshot(null);

    try {
      const res = await axios.get(`https://firestorm-6y59.onrender.com/scan?url=${encodeURIComponent(url)}`);

      if (!res.data || !res.data.issues) {
        setIssues([{ message: "❌ Invalid or unreachable URL", snippet: "", link: "" }]);
      } else if (res.data.issues.length === 0) {
        setIssues([{ message: "✅ No dark UX detected", snippet: "", link: "" }]);
        setScreenshot(res.data.screenshot || null);
      } else {
        setIssues(res.data.issues);
        setScreenshot(res.data.screenshot || null);
      }
    } catch (err) {
      setIssues([{ message: "❌ Error scanning the site", snippet: "", link: "" }]);
      setScreenshot(null);
    } finally {
      setLoading(false);
    }
  };

  const rating = calculateRating();

  return (
    <div className="page-wrapper" 
style={{
    padding: "30px",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    backgroundImage: "url('/images/first.jpg')",
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    minHeight: "100vh"
  }}
>
      <header style={{ display: "flex", alignItems: "center", marginBottom: "40px" }}>
        <h1 style={{ fontSize: "2.5rem", color: "#2c3e50", fontWeight: "700",backgroundColor:'#e4e4e4ff'  }}>Dark UX Detector</h1>
      </header>

      <div style={{ display: "flex", alignItems: "center", marginBottom: "30px" }}>
        <input
          type="text"
          placeholder="Paste site URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") handleScan(); }}
          style={{
            flex: 1,
            padding: "15px",
            fontSize: "1rem",
            borderRadius: "10px",
            border: "1px solid #ccc",
            boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
            outline: "none",
            backgroundColor:'#e4e4e4ff' 
          }}
        />
        <button
          onClick={handleScan}
          style={{
            marginLeft: "15px",
            padding: "15px 25px",
            fontSize: "1rem",
            borderRadius: "10px",
            border: "none",
            background: "linear-gradient(90deg, #6a11cb 0%, #2575fc 100%)",
            color: "#fff",
            cursor: "pointer",
            fontWeight: "600",
            transition: "transform 0.2s, box-shadow 0.2s",
          }}
          onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
          onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
        >
          Scan
        </button>
      </div>

      {loading && <p style={{ color: "#2575fc", fontWeight: "bold", fontSize: "1.1rem"}}>Scanning... please wait ⏳</p>}
{rating !== null && (
            <p style={{ fontSize: "1.2rem", fontWeight: "600", color: getRatingColor(rating), marginTop: "0", marginBottom: "20px" }}>
              Rating: {rating}/10 
              <p style={{ fontSize: "1.4rem", fontWeight: "600", color: 'green', marginTop: "0", marginBottom: "20px" }}>
              “This rating has been generated based on the detected user experience patterns and design practices found on the site.”
              </p>
            </p>
          )}
      {issues.length > 0 && (
        <div style={{ marginTop: "30px" }}>
          <h2 style={{ marginBottom: "5px", color: "#050038ff",backgroundColor:'#e4e4e4ff' ,width:'200px' }}>Detected Issues</h2>
          
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "25px"
          }}>
            {issues.map((issue, i) => (
              <IssueCard key={i} issue={issue} getRealImpact={getRealImpact} allIssues={issues} />
            ))}
          </div>
        </div>
      )}

      {screenshot && (
        <div style={{ marginTop: "50px" }}>
          <h2 style={{ marginBottom: "20px", color: "#2c3e50" }}>Screenshot</h2>
          <div style={{
            borderRadius: "15px",
            overflow: "hidden",
            boxShadow: "0 10px 25px rgba(0,0,0,0.1)"
          }}>
            <img src={screenshot} alt="site screenshot" style={{ width: "100%", display: "block" }} />
          </div>
        </div>
      )}
    </div>
  );
}

// Individual issue card
function IssueCard({ issue, getRealImpact, allIssues }) {
  const [expanded, setExpanded] = useState(false);
  const isSafe = issue.message.includes("✅");
  const impactText = getRealImpact(issue.message, issue.snippet);
  const showSeeMore = impactText.length > 120 || (issue.snippet && issue.snippet.length > 120);

  return (
    
    <div
      style={{
        padding: "20px",
        borderRadius: "15px",
        background: isSafe ? "linear-gradient(145deg, #e6f9e6, #d4f0d4)" : "linear-gradient(145deg, #ffe6e6, #ffc6c6)",
        boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
        transition: "transform 0.2s, box-shadow 0.2s",
        display: "flex",
        flexDirection: "column",
        maxHeight: expanded ? "none" : "350px",
        overflow: "hidden"
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = "translateY(-5px)";
        e.currentTarget.style.boxShadow = "0 12px 25px rgba(0,0,0,0.15)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 8px 20px rgba(0,0,0,0.08)";
      }}
    >
      <div style={{ display: "flex", alignItems: "center", marginBottom: "12px" }}>
        <span style={{ fontSize: "1.6rem", marginRight: "12px" }}>{isSafe ? "✅" : "⚠️"}</span>
        <p style={{ fontWeight: "700", fontSize: "1.1rem", margin: 0, color: "#2c3e50" }}>{issue.message}</p>
      </div>

      <p style={{ fontSize: "0.95rem", color: "#34495e", marginBottom: "12px" }}>
        {expanded ? impactText : impactText.slice(0, 120) + (impactText.length > 120 ? "..." : "")}
      </p>

      {issue.snippet && (
        <pre style={{
          background: "#f4f6f8",
          padding: "10px",
          borderRadius: "8px",
          fontSize: "0.85rem",
          color: "#2c3e50",
          whiteSpace: "pre-wrap",
          wordWrap: "break-word",
          marginBottom: "12px",
        }}>
          {expanded ? issue.snippet : issue.snippet.slice(0, 120) + (issue.snippet.length > 120 ? "..." : "")}
        </pre>
      )}

      {showSeeMore && (
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            background: "none",
            border: "none",
            color: "#2575fc",
            fontWeight: "600",
            cursor: "pointer",
            marginBottom: "12px",
            alignSelf: "flex-start"
          }}
        >
          {expanded ? "See less" : "See more"}
        </button>
      )}

      {issue.link && (
        <a
          href={issue.link}
          target="_blank"
          rel="noreferrer"
          style={{
            textDecoration: "none",
            color: "#6a11cb",
            fontWeight: "600",
            fontSize: "0.95rem",
            alignSelf: "flex-start",
            transition: "color 0.2s"
          }}
          onMouseEnter={e => e.currentTarget.style.color = "#2575fc"}
          onMouseLeave={e => e.currentTarget.style.color = "#6a11cb"}
          onClick={async (e) => {
            e.preventDefault();
            const newWindow = window.open(issue.link, "_blank");

            newWindow.onload = () => {
              allIssues.forEach((iss, index) => {
                if (iss.selector) {
                  const el = newWindow.document.querySelector(iss.selector);
                  if (el) {
                    el.scrollIntoView({ behavior: "smooth", block: "center" });
                    el.style.outline = "3px solid red";
                    el.style.backgroundColor = "rgba(255,0,0,0.1)";

                    const rect = el.getBoundingClientRect();
                    const badge = newWindow.document.createElement("div");
                    badge.innerText = index + 1;
                    badge.style.position = "absolute";
                    badge.style.top = `${rect.top + newWindow.scrollY}px`;
                    badge.style.left = `${rect.left + newWindow.scrollX}px`;
                    badge.style.width = "25px";
                    badge.style.height = "25px";
                    badge.style.background = "red";
                    badge.style.color = "white";
                    badge.style.borderRadius = "50%";
                    badge.style.fontSize = "14px";
                    badge.style.fontWeight = "bold";
                    badge.style.display = "flex";
                    badge.style.alignItems = "center";
                    badge.style.justifyContent = "center";
                    badge.style.zIndex = "9999";
                    badge.style.pointerEvents = "none";
                    newWindow.document.body.appendChild(badge);
                  }
                }
              });
            };
          }}
        >
          🔗 View on page
        </a>
      )}

      
      
    </div>
  );
}

export default App;
