import { useState } from "react";

// ── Constants ─────────────────────────────────────────────────────────────────
const STYLES = [
  { id: "editorial",  label: "Editorial",   icon: "📰", desc: "Polished long-form article" },
  { id: "casual",     label: "Casual Blog", icon: "✍️",  desc: "Conversational & personal"  },
  { id: "newsletter", label: "Newsletter",  icon: "📬", desc: "Email-ready format"          },
  { id: "linkedin",   label: "LinkedIn",    icon: "💼", desc: "Professional post format"    },
];

const SAMPLE_THREAD = `1/ I've been building in public for 10 days straight. Here's everything I learned about shipping fast 🧵

2/ The biggest lie in tech is that you need to be "ready" before you ship. You don't. You need a working URL. That's it.

3/ Day 1 I couldn't even deploy. 4 failed builds. I almost gave up. But I pushed through and by Day 5 I was shipping calendar apps with live time tracking.

4/ The gap between Day 1 and Day 10 isn't talent. It's reps. Every single day you build, you get faster. Compounding is real.

5/ The best apps solve ONE problem clearly. Don't build features. Build solutions. Users don't care how complex your code is.

6/ Building in public is a cheat code. It forces you to ship even when you don't feel like it. Your audience becomes your accountability partner.

7/ The tools don't matter as much as you think. React, Vite, Vercel. Pick a stack and stick to it. Switching costs you more time than any framework saves.

8/ Design is not decoration. Every app I built had a completely different aesthetic. Design is how you communicate what the product IS before anyone reads a word.

9/ If I can go from "can't deploy" to "10 apps live" in 10 days, you can too. The only thing stopping you is starting.

10/ Follow along — 20 more apps to go. Every single one will be live, functional, and documented.`;

// ── Helpers ───────────────────────────────────────────────────────────────────
const countTweets = (text) => {
  return text.split("\n").filter(l => /^\d+\//.test(l.trim())).length;
};

const estimateReadTime = (text) => {
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
};

// ── Tweet Preview ─────────────────────────────────────────────────────────────
function TweetPreview({ text }) {
  const lines = text.trim().split("\n");
  const tweets = [];
  let current = [];

  for (const line of lines) {
    if (/^\d+\//.test(line.trim()) && current.length > 0) {
      tweets.push(current.join("\n").trim());
      current = [line];
    } else {
      current.push(line);
    }
  }
  if (current.length > 0) tweets.push(current.join("\n").trim());

  if (tweets.length === 0) {
    return (
      <div style={{ color: "#92400e", fontSize: 13, textAlign: "center", padding: "40px 20px", opacity: 0.5 }}>
        Paste your thread above to preview tweets
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {tweets.slice(0, 6).map((tweet, i) => (
        <div key={i} style={{
          background: "#fffbf5", borderRadius: 12, padding: "12px 14px",
          border: "1px solid #fde68a", fontSize: 13, color: "#78350f",
          lineHeight: 1.6,
        }}>
          <div style={{ fontSize: 10, color: "#d97706", fontWeight: 800, marginBottom: 5, letterSpacing: "1px" }}>
            TWEET {i + 1}
          </div>
          {tweet.replace(/^\d+\/\s*/, "")}
        </div>
      ))}
      {tweets.length > 6 && (
        <div style={{ textAlign: "center", fontSize: 12, color: "#d97706", fontWeight: 600, padding: "6px 0" }}>
          +{tweets.length - 6} more tweets
        </div>
      )}
    </div>
  );
}

// ── Blog Renderer ─────────────────────────────────────────────────────────────
function BlogRenderer({ content, author, dark }) {
  const T = dark
    ? { bg: "#1a1208", border: "#2d1f0a", text: "#fef3c7", muted: "#92400e", heading: "#fbbf24", rule: "#2d1f0a" }
    : { bg: "#fffdf7", border: "#fde68a", text: "#1c1917", muted: "#92400e", heading: "#92400e", rule: "#fde68a" };

  // Simple markdown-like renderer
  const renderContent = (text) => {
    const lines = text.split("\n");
    const elements = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      if (!line.trim()) { i++; continue; }

      if (line.startsWith("# ")) {
        elements.push(
          <h1 key={i} style={{ fontSize: 28, fontWeight: 900, color: T.heading, fontFamily: "'Playfair Display', serif", letterSpacing: "-0.5px", marginBottom: 16, marginTop: 8, lineHeight: 1.25 }}>
            {line.replace("# ", "")}
          </h1>
        );
      } else if (line.startsWith("## ")) {
        elements.push(
          <h2 key={i} style={{ fontSize: 20, fontWeight: 800, color: T.heading, fontFamily: "'Playfair Display', serif", marginBottom: 12, marginTop: 28, lineHeight: 1.3 }}>
            {line.replace("## ", "")}
          </h2>
        );
      } else if (line.startsWith("### ")) {
        elements.push(
          <h3 key={i} style={{ fontSize: 16, fontWeight: 700, color: T.text, marginBottom: 8, marginTop: 20 }}>
            {line.replace("### ", "")}
          </h3>
        );
      } else if (line.startsWith("> ")) {
        elements.push(
          <blockquote key={i} style={{
            borderLeft: "3px solid #d97706", paddingLeft: 16, margin: "20px 0",
            color: T.muted, fontStyle: "italic", fontSize: 15, lineHeight: 1.7,
            fontFamily: "'Playfair Display', serif",
          }}>
            {line.replace("> ", "")}
          </blockquote>
        );
      } else if (line.startsWith("- ") || line.startsWith("• ")) {
        const items = [];
        while (i < lines.length && (lines[i].startsWith("- ") || lines[i].startsWith("• "))) {
          items.push(lines[i].replace(/^[-•]\s/, ""));
          i++;
        }
        elements.push(
          <ul key={`ul-${i}`} style={{ paddingLeft: 20, margin: "12px 0", display: "flex", flexDirection: "column", gap: 6 }}>
            {items.map((item, j) => (
              <li key={j} style={{ fontSize: 14, color: T.text, lineHeight: 1.7, listStyle: "none", display: "flex", gap: 8 }}>
                <span style={{ color: "#d97706", marginTop: 2, flexShrink: 0 }}>▸</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        );
        continue;
      } else if (line.startsWith("**") && line.endsWith("**")) {
        elements.push(
          <p key={i} style={{ fontSize: 14, color: T.text, fontWeight: 700, lineHeight: 1.8, marginBottom: 10 }}>
            {line.replace(/\*\*/g, "")}
          </p>
        );
      } else if (line === "---") {
        elements.push(<hr key={i} style={{ border: "none", borderTop: `1px solid ${T.rule}`, margin: "24px 0" }} />);
      } else {
        // Inline bold
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        elements.push(
          <p key={i} style={{ fontSize: 14, color: T.text, lineHeight: 1.85, marginBottom: 10 }}>
            {parts.map((p, j) =>
              p.startsWith("**") && p.endsWith("**")
                ? <strong key={j} style={{ color: T.heading, fontWeight: 700 }}>{p.replace(/\*\*/g, "")}</strong>
                : p
            )}
          </p>
        );
      }
      i++;
    }
    return elements;
  };

  return (
    <div style={{ background: T.bg, borderRadius: 20, border: `1px solid ${T.border}`, overflow: "hidden" }}>
      {/* Article header */}
      <div style={{ padding: "32px 36px 24px", borderBottom: `1px solid ${T.border}` }}>
        <div style={{ fontSize: 10, color: "#d97706", fontWeight: 800, letterSpacing: "3px", textTransform: "uppercase", marginBottom: 12 }}>
          ✦ BLOG POST
        </div>
        {author && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #d97706, #f59e0b)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 900, color: "#fff" }}>
              {author.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: T.text }}>{author}</div>
              <div style={{ fontSize: 11, color: T.muted }}>{new Date().toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric" })}</div>
            </div>
            <div style={{ marginLeft: "auto", fontSize: 11, color: T.muted, display: "flex", alignItems: "center", gap: 4 }}>
              ⏱ {estimateReadTime(content)} min read
            </div>
          </div>
        )}
      </div>

      {/* Article body */}
      <div style={{ padding: "28px 36px" }}>
        {renderContent(content)}
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function ThreadToBlog() {
  const [thread,  setThread]  = useState(SAMPLE_THREAD);
  const [author,  setAuthor]  = useState("");
  const [style,   setStyle]   = useState("editorial");
  const [dark,    setDark]    = useState(false);
  const [result,  setResult]  = useState("");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [copied,  setCopied]  = useState(false);
  const [tab,     setTab]     = useState("preview"); // preview | raw

  const tweetCount = countTweets(thread);
  const canGenerate = thread.trim().length > 50;
  const selectedStyle = STYLES.find(s => s.id === style);

  const generate = async () => {
    if (!canGenerate || loading) return;
    setLoading(true);
    setError("");
    setResult("");

    const prompt = `Convert this Twitter/X thread into a polished ${style} blog post.

THREAD:
${thread}

AUTHOR: ${author || "the author"}
OUTPUT STYLE: ${style}
${style === "editorial" ? "Write a formal, well-structured article with intro, sections with ## headings, quotes where appropriate, and a strong conclusion." : ""}
${style === "casual" ? "Write in a conversational, first-person tone. Keep it personal and relatable. Use short paragraphs." : ""}
${style === "newsletter" ? "Format for an email newsletter. Include a TL;DR section, key takeaways, and a sign-off." : ""}
${style === "linkedin" ? "Format for a LinkedIn article. Professional but personal. Use short punchy paragraphs. Add a call to action at the end." : ""}

RULES:
- Use markdown formatting: # for main title, ## for section headers, > for blockquotes, - for bullet lists, **bold** for emphasis
- Expand on the tweets — don't just copy them. Add transitions, depth, and narrative flow
- The post should feel like a real article, not a list of tweets
- Keep the author's voice and key insights
- Do NOT include any preamble or explanation. Output ONLY the blog post content starting with the title.`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map(b => b.text || "").join("") || "";
      if (!text) throw new Error("Empty response");
      setResult(text);
      setTab("preview");
    } catch (e) {
      setError("Failed to generate blog post. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const T = dark ? {
    bg: "#100e08", navBg: "#100e08", navBorder: "#1e1a0e",
    cardBg: "#161208", cardBorder: "#1e1a0e",
    text: "#fef3c7", muted: "#92400e", faint: "#1e1a0e",
    inputBg: "#1a1208", inputBorder: "#2d1f0a",
    placeholderColor: "#2d1f0a",
  } : {
    bg: "#fffbf2", navBg: "#fff", navBorder: "#fde68a",
    cardBg: "#fff", cardBorder: "#fde68a",
    text: "#1c1917", muted: "#92400e", faint: "#fef9ee",
    inputBg: "#fffdf7", inputBorder: "#fde68a",
    placeholderColor: "#d97706",
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800;900&family=Source+Sans+3:wght@400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { margin: 0; }
        button, input, textarea { font-family: inherit; cursor: pointer; }
        textarea { resize: vertical; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: ${dark ? "#2d1f0a" : "#fde68a"}; border-radius: 2px; }
        textarea::placeholder, input::placeholder { color: ${T.placeholderColor}; opacity: 0.6; }
        @keyframes fadeUp  { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer { 0%,100%{opacity:0.5} 50%{opacity:1} }
        .fade-up { animation: fadeUp 0.3s ease forwards; }
        .shimmer { animation: shimmer 1.5s ease infinite; }
        .blog-in { animation: fadeUp 0.4s ease forwards; }
      `}</style>

      <div style={{ minHeight: "100vh", background: T.bg, fontFamily: "'Source Sans 3', sans-serif", color: T.text, transition: "background 0.3s", paddingBottom: 60 }}>

        {/* ── Nav ── */}
        <nav style={{ background: T.navBg, borderBottom: `1px solid ${T.navBorder}`, padding: "0 32px", height: 58, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100, transition: "background 0.3s" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg, #d97706, #f59e0b)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>✦</div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 900, color: T.text, fontFamily: "'Playfair Display', serif", letterSpacing: "-0.3px" }}>ThreadCraft</div>
                <div style={{ fontSize: 9, color: "#d97706", letterSpacing: "2px", textTransform: "uppercase", marginTop: -2 }}>Thread to Blog Post</div>
              </div>
            </div>
            <span style={{ fontSize: 10, color: "#d97706", background: "#d9770612", border: "1px solid #d9770625", padding: "2px 8px", borderRadius: 20, fontWeight: 700, letterSpacing: "1px" }}>DAY 10</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 5px #22c55e" }} />
              <span style={{ fontSize: 11, color: T.muted, fontWeight: 600 }}></span>
            </div>
            {/* Dark toggle */}
            <button onClick={() => setDark(d => !d)} style={{ display: "flex", alignItems: "center", gap: 7, background: "none", border: "none", padding: 0 }}>
              <span style={{ fontSize: 14 }}>{dark ? "☀️" : "🌙"}</span>
              <div style={{ width: 38, height: 22, borderRadius: 11, background: dark ? "#d97706" : "#fde68a", position: "relative", transition: "background 0.3s", flexShrink: 0 }}>
                <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: dark ? 19 : 3, transition: "left 0.25s cubic-bezier(0.34,1.56,0.64,1)", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
              </div>
            </button>
          </div>
        </nav>

        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px 0", display: "grid", gridTemplateColumns: "400px 1fr", gap: 24, alignItems: "start" }}>

          {/* ── Left: Input ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Thread input */}
            <div style={{ background: T.cardBg, borderRadius: 20, border: `1px solid ${T.cardBorder}`, padding: "20px", transition: "background 0.3s" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: "#d97706", letterSpacing: "2px", textTransform: "uppercase" }}>
                  🐦 Twitter / X Thread
                </div>
                {tweetCount > 0 && (
                  <div style={{ fontSize: 11, color: "#d97706", background: "#d9770612", border: "1px solid #d9770625", padding: "2px 10px", borderRadius: 20, fontWeight: 700 }}>
                    {tweetCount} tweets detected
                  </div>
                )}
              </div>
              <textarea
                value={thread}
                onChange={e => setThread(e.target.value)}
                placeholder={"Paste your thread here...\n\n1/ First tweet\n\n2/ Second tweet\n\n3/ Third tweet"}
                rows={12}
                style={{
                  width: "100%", padding: "12px 14px", borderRadius: 12,
                  border: `1.5px solid ${T.inputBorder}`,
                  background: T.inputBg, color: T.text,
                  fontSize: 13, outline: "none", transition: "all 0.2s",
                  fontFamily: "'Source Sans 3', sans-serif", lineHeight: 1.7,
                  resize: "vertical",
                }}
                onFocus={e => e.target.style.border = "1.5px solid #d9770660"}
                onBlur={e => e.target.style.border = `1.5px solid ${T.inputBorder}`}
              />
              <div style={{ fontSize: 11, color: T.muted, marginTop: 6 }}>
                Tip: Start each tweet with its number, e.g. <span style={{ fontWeight: 700 }}>1/ 2/ 3/</span>
              </div>
            </div>

            {/* Author */}
            <div style={{ background: T.cardBg, borderRadius: 16, border: `1px solid ${T.cardBorder}`, padding: "16px 20px", transition: "background 0.3s" }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#d97706", letterSpacing: "2px", textTransform: "uppercase", marginBottom: 8 }}>Author Name</div>
              <input
                value={author}
                onChange={e => setAuthor(e.target.value)}
                placeholder="e.g. Alex Johnson"
                style={{ width: "100%", padding: "9px 13px", borderRadius: 10, border: `1.5px solid ${T.inputBorder}`, background: T.inputBg, color: T.text, fontSize: 13, outline: "none", transition: "all 0.2s" }}
                onFocus={e => e.target.style.border = "1.5px solid #d9770660"}
                onBlur={e => e.target.style.border = `1.5px solid ${T.inputBorder}`}
              />
            </div>

            {/* Style picker */}
            <div style={{ background: T.cardBg, borderRadius: 16, border: `1px solid ${T.cardBorder}`, padding: "16px 20px", transition: "background 0.3s" }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: "#d97706", letterSpacing: "2px", textTransform: "uppercase", marginBottom: 10 }}>Output Style</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {STYLES.map(s => (
                  <button key={s.id} onClick={() => setStyle(s.id)} style={{
                    padding: "10px 12px", borderRadius: 12, cursor: "pointer", textAlign: "left", transition: "all 0.15s",
                    border: `1.5px solid ${style === s.id ? "#d97706" : T.cardBorder}`,
                    background: style === s.id ? (dark ? "#1e1208" : "#fffbf0") : "transparent",
                  }}>
                    <div style={{ fontSize: 16, marginBottom: 3 }}>{s.icon}</div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: style === s.id ? "#d97706" : T.muted }}>{s.label}</div>
                    <div style={{ fontSize: 10, color: T.muted, opacity: 0.7, marginTop: 1 }}>{s.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Generate button */}
            <button onClick={generate} disabled={!canGenerate || loading} style={{
              width: "100%", padding: "14px", borderRadius: 14, border: "none",
              background: canGenerate ? "linear-gradient(135deg, #92400e, #d97706)" : (dark ? "#1e1a0e" : "#fde68a"),
              color: canGenerate ? "#fff" : T.muted,
              fontSize: 14, fontWeight: 800, cursor: canGenerate ? "pointer" : "not-allowed",
              transition: "all 0.2s", boxShadow: canGenerate ? "0 4px 20px #d9770640" : "none",
              fontFamily: "'Playfair Display', serif",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}
              onMouseEnter={e => { if(canGenerate) e.currentTarget.style.transform = "translateY(-1px)"; }}
              onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}
            >
              {loading
                ? <><span className="shimmer">✦</span> Writing your post...</>
                : <>✦ Convert to {selectedStyle?.label}</>
              }
            </button>

            {error && (
              <div style={{ padding: "10px 14px", borderRadius: 10, background: dark ? "#1a0505" : "#fef2f2", border: "1px solid #ef444430", color: "#ef4444", fontSize: 12 }}>
                {error}
              </div>
            )}

            {/* Tweet preview */}
            {!result && thread && (
              <div style={{ background: T.cardBg, borderRadius: 16, border: `1px solid ${T.cardBorder}`, padding: "16px 20px", transition: "background 0.3s" }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: "#d97706", letterSpacing: "2px", textTransform: "uppercase", marginBottom: 12 }}>Thread Preview</div>
                <TweetPreview text={thread} />
              </div>
            )}
          </div>

          {/* ── Right: Output ── */}
          <div>
            {!result && !loading && (
              <div style={{ background: T.cardBg, borderRadius: 20, border: `1px dashed ${T.cardBorder}`, padding: "80px 40px", textAlign: "center", transition: "background 0.3s" }}>
                <div style={{ fontSize: 52, marginBottom: 16, fontFamily: "'Playfair Display', serif" }}>✦</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: T.muted, fontFamily: "'Playfair Display', serif", marginBottom: 8 }}>Your blog post will appear here</div>
                <div style={{ fontSize: 13, color: T.muted, opacity: 0.6, maxWidth: 300, margin: "0 auto", lineHeight: 1.7 }}>
                  Paste your thread, pick a style, and let Claude transform it into a full article
                </div>
              </div>
            )}

            {loading && (
              <div style={{ background: T.cardBg, borderRadius: 20, border: `1px solid ${T.cardBorder}`, padding: "80px 40px", textAlign: "center", transition: "background 0.3s" }}>
                <div style={{ fontSize: 40, marginBottom: 20 }} className="shimmer">✦</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: "#d97706", fontFamily: "'Playfair Display', serif", marginBottom: 8 }}>
                  Claude is writing your article...
                </div>
                <div style={{ fontSize: 13, color: T.muted, marginBottom: 24 }}>
                  Converting {tweetCount} tweets into a {selectedStyle?.label}
                </div>
                <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                  {[0,1,2].map(i => (
                    <div key={i} className="shimmer" style={{ width: 8, height: 8, borderRadius: "50%", background: "#d97706", animationDelay: `${i * 0.25}s` }} />
                  ))}
                </div>
              </div>
            )}

            {result && !loading && (
              <div className="blog-in">
                {/* Toolbar */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <div style={{ display: "flex", gap: 2, background: dark ? "#1e1208" : "#fef9ee", borderRadius: 10, padding: 3 }}>
                    {[["preview","👁 Preview"],["raw","{ } Markdown"]].map(([t, label]) => (
                      <button key={t} onClick={() => setTab(t)} style={{
                        padding: "6px 14px", borderRadius: 8, border: "none",
                        background: tab === t ? (dark ? "#2d1f0a" : "#fff") : "transparent",
                        color: tab === t ? "#d97706" : T.muted,
                        fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.15s",
                        boxShadow: tab === t ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                      }}>{label}</button>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <div style={{ fontSize: 12, color: T.muted, display: "flex", alignItems: "center", gap: 4 }}>
                      ⏱ {estimateReadTime(result)} min read · ~{result.trim().split(/\s+/).length} words
                    </div>
                    <button onClick={() => copy(result)} style={{
                      padding: "7px 16px", borderRadius: 9, border: `1px solid ${T.cardBorder}`,
                      background: copied ? "#d97706" : T.cardBg,
                      color: copied ? "#fff" : T.muted,
                      fontSize: 12, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
                      display: "flex", alignItems: "center", gap: 6,
                    }}>
                      {copied ? "✓ Copied!" : "Copy Markdown"}
                    </button>
                  </div>
                </div>

                {tab === "preview"
                  ? <BlogRenderer content={result} author={author} dark={dark} />
                  : (
                    <div style={{ background: T.cardBg, borderRadius: 20, border: `1px solid ${T.cardBorder}`, padding: "28px 32px" }}>
                      <pre style={{ fontSize: 13, color: T.text, lineHeight: 1.8, whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "monospace" }}>
                        {result}
                      </pre>
                    </div>
                  )
                }

                <button onClick={generate} style={{
                  width: "100%", marginTop: 14, padding: "11px", borderRadius: 12,
                  border: `1px solid ${T.cardBorder}`, background: "transparent",
                  color: T.muted, fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = dark ? "#1e1208" : "#fffbf0"; e.currentTarget.style.color = "#d97706"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = T.muted; }}
                >↺ Regenerate</button>
              </div>
            )}
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 60, fontSize: 10, color: dark ? "#2d1f0a" : "#fde68a", letterSpacing: "2px", textTransform: "uppercase" }}>
          ThreadCraft · Day 10 of 30 · #VibeCoding
        </div>
      </div>
    </>
  );
}