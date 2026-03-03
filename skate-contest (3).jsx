import { useState, useEffect, useRef } from "react";

const DIVISIONS = ["Beginner", "Intermediate", "Advanced"];

const CRITERIA = [
  { id: "difficulty", label: "Difficulty", hint: "How hard were the tricks?" },
  { id: "execution",  label: "Execution",  hint: "How clean were the landings?" },
  { id: "variety",    label: "Variety",    hint: "Mix of tricks & terrain?" },
  { id: "flow",       label: "Flow",       hint: "Style & overall confidence?" },
];

const WEIGHTS = { difficulty: 0.30, execution: 0.35, variety: 0.20, flow: 0.15 };

function uid() { return Math.random().toString(36).slice(2, 9); }

function BubbleMeter({ value, onChange, accent = "#F0A500" }) {
  return (
    <div style={{ display: "flex", gap: 3, justifyContent: "space-between" }}>
      {[1,2,3,4,5,6,7,8,9,10].map(n => {
        const selected = n === value;
        return (
          <button
            key={n}
            onClick={() => onChange(n)}
            style={{
              flex: 1, aspectRatio: "1", borderRadius: "50%",
              border: selected ? `2.5px solid ${accent}` : "1.5px solid #2a2a2a",
              background: selected ? accent : "#141414",
              color: selected ? "#000" : "#555",
              fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800,
              fontSize: "clamp(10px, 2.8vw, 15px)", cursor: "pointer",
              transition: "all 0.12s", padding: 0, lineHeight: 1,
              transform: selected ? "scale(1.18)" : "scale(1)",
              boxShadow: selected ? `0 0 10px ${accent}66` : "none",
            }}
          >{n}</button>
        );
      })}
    </div>
  );
}

function CriteriaBlock({ label, hint, value, onChange, accent }) {
  return (
    <div style={{ background: "#0e0e0e", border: "1px solid #1a1a1a", borderRadius: 10, padding: "14px 14px 10px", marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
        <div>
          <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 13, letterSpacing: 1.5, textTransform: "uppercase", color: "#e0d8c8" }}>{label}</span>
          <span style={{ fontFamily: "monospace", fontSize: 10, color: "#444", marginLeft: 8 }}>{hint}</span>
        </div>
        <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 28, color: value ? accent : "#2a2a2a", lineHeight: 1, minWidth: 28, textAlign: "right" }}>
          {value ?? "–"}
        </span>
      </div>
      <BubbleMeter value={value} onChange={onChange} accent={accent} />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
        <span style={{ fontFamily: "monospace", fontSize: 9, color: "#333" }}>← poor</span>
        <span style={{ fontFamily: "monospace", fontSize: 9, color: "#333" }}>perfect →</span>
      </div>
    </div>
  );
}

function calcScore(scores) {
  if (!scores) return null;
  if (CRITERIA.some(c => scores[c.id] == null)) return null;
  return CRITERIA.reduce((s, c) => s + scores[c.id] * WEIGHTS[c.id], 0);
}

function avgJudges(allScores, riderId, heat, judges) {
  const vals = judges.map(j => calcScore(allScores?.[riderId]?.[j.id]?.[heat])).filter(v => v != null);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

function bestHeat(allScores, riderId, judges) {
  const h1 = avgJudges(allScores, riderId, 1, judges);
  const h2 = avgJudges(allScores, riderId, 2, judges);
  if (h1 == null && h2 == null) return null;
  return Math.max(h1 ?? -1, h2 ?? -1);
}

function useAppState() {
  const blank = { screen: "home", riders: [], judges: [], scores: {}, division: "Beginner", currentRider: null, currentHeat: 1, currentJudge: null, numJudges: 2, jamEntries: [] };
  const [s, set] = useState(() => { try { const d = sessionStorage.getItem("ss5"); return d ? JSON.parse(d) : blank; } catch { return blank; } });
  useEffect(() => { try { sessionStorage.setItem("ss5", JSON.stringify(s)); } catch {} }, [s]);
  const patch = p => set(prev => ({ ...prev, ...p }));
  const resetScores = () => set(prev => {
    const fd = DIVISIONS.find(d => prev.riders.some(r => r.division === d));
    const fr = prev.riders.find(r => r.division === fd);
    return { ...prev, scores: {}, jamEntries: [], currentHeat: 1, currentRider: fr?.id ?? null, currentJudge: prev.judges[0]?.id ?? null, division: fd ?? "Beginner", screen: "judging" };
  });
  const resetAll = () => { try { sessionStorage.removeItem("ss5"); } catch {} set(blank); };
  return [s, patch, set, resetScores, resetAll];
}

// ── HOME ──────────────────────────────────────────────────────────────────────
function HomeScreen({ patch, resetAll }) {
  return (
    <div style={page()}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 25% 20%, #1a1400 0%, transparent 55%), radial-gradient(circle at 75% 80%, #100a00 0%, transparent 50%)" }} />
      <div style={{ position: "relative", padding: "48px 28px 32px", display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: 10, fontFamily: "monospace", letterSpacing: 5, color: "#F0A500", marginBottom: 10 }}>CONTEST SYSTEM</div>
          <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: "clamp(72px, 20vw, 110px)", lineHeight: 0.88, margin: "0 0 4px", letterSpacing: 2, color: "#fff" }}>
            SHRED<br /><span style={{ color: "#F0A500" }}>SCORE</span>
          </h1>
          <div style={{ width: 44, height: 3, background: "#F0A500", margin: "18px 0 18px" }} />
          <p style={{ color: "#555", fontFamily: "'Barlow', sans-serif", fontSize: 13, lineHeight: 1.7, margin: 0 }}>
            Tap a number. No math.<br />Built for your local kids.
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingBottom: 20 }}>
          <button onClick={() => patch({ screen: "setup" })} style={PB("#F0A500", "#000", { fontSize: 16, padding: "16px 0" })}>SET UP CONTEST</button>
          <button onClick={() => patch({ screen: "jam" })}   style={PB("transparent", "#F0A500", { fontSize: 14, padding: "13px 0", border: "1.5px solid #F0A500" })}>BEST TRICK JAM</button>
          <button onClick={() => { if(window.confirm("Wipe everything and start fresh?")) resetAll(); }} style={PB("transparent", "#3a3a3a", { fontSize: 12, padding: "10px 0", border: "1px solid #1e1e1e" })}>RESET & START OVER</button>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 16, borderTop: "1px solid #181818" }}>
          {[["1–3","Poor"],["4–5","OK"],["6–7","Good"],["8–9","Great"],["10","Perfect"]].map(([n,l]) => (
            <div key={n} style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 14, color: "#F0A500" }}>{n}</div>
              <div style={{ fontFamily: "monospace", fontSize: 9, color: "#3a3a3a" }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── SETUP ─────────────────────────────────────────────────────────────────────
function SetupScreen({ s, patch, set }) {
  const [name, setName] = useState("");
  const [div, setDiv] = useState("Beginner");
  const ref = useRef();
  const divRiders = s.riders.filter(r => r.division === div);

  const add = () => {
    const n = name.trim(); if (!n) return;
    set(p => ({ ...p, riders: [...p.riders, { id: uid(), name: n, division: div }] }));
    setName(""); ref.current?.focus();
  };

  const start = () => {
    if (!s.riders.length) return;
    const judges = Array.from({ length: s.numJudges }, (_, i) => ({ id: `j${i+1}`, name: `Judge ${i+1}` }));
    const fd = DIVISIONS.find(d => s.riders.some(r => r.division === d));
    const fr = s.riders.find(r => r.division === fd);
    set(p => ({ ...p, judges, screen: "judging", division: fd, currentRider: fr?.id, currentHeat: 1, currentJudge: judges[0].id }));
  };

  return (
    <div style={page()}>
      <div style={{ padding: "20px 20px 40px", maxWidth: 480, margin: "0 auto" }}>
        <button onClick={() => patch({ screen: "home" })} style={backBtn()}>← BACK</button>
        <h2 style={title()}>SETUP</h2>

        <div style={card()}>
          <div style={label()}>JUDGES</div>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            {[2,3].map(n => <button key={n} onClick={() => patch({ numJudges: n })} style={chip(s.numJudges === n)}>{n} JUDGES</button>)}
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
          {DIVISIONS.map(d => <button key={d} onClick={() => setDiv(d)} style={chip(div === d, { flex: 1 })}>{d.slice(0,3).toUpperCase()}</button>)}
        </div>

        <div style={card()}>
          <div style={label()}>{div.toUpperCase()} — {divRiders.length} RIDERS</div>
          <div style={{ display: "flex", gap: 8, margin: "10px 0" }}>
            <input ref={ref} value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} placeholder="Rider name..."
              style={inp()} />
            <button onClick={add} style={PB("#F0A500", "#000", { padding: "10px 16px", fontSize: 13 })}>ADD</button>
          </div>
          {divRiders.map((r, i) => (
            <div key={r.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #181818" }}>
              <span style={{ fontFamily: "monospace", fontSize: 13 }}><span style={{ color: "#F0A500", marginRight: 10 }}>#{i+1}</span>{r.name}</span>
              <button onClick={() => set(p => ({ ...p, riders: p.riders.filter(x => x.id !== r.id) }))} style={{ background: "none", border: "none", color: "#3a3a3a", cursor: "pointer", fontSize: 18 }}>×</button>
            </div>
          ))}
        </div>

        <button onClick={start} disabled={!s.riders.length} style={PB("#F0A500", "#000", { width: "100%", padding: "16px 0", fontSize: 17, opacity: s.riders.length ? 1 : 0.3 })}>
          START CONTEST →
        </button>
      </div>
    </div>
  );
}

// ── JUDGING ───────────────────────────────────────────────────────────────────
function JudgingScreen({ s, patch, set, resetScores, resetAll }) {
  const [showReset, setShowReset] = useState(false);
  const rider = s.riders.find(r => r.id === s.currentRider);
  const judge = s.judges.find(j => j.id === s.currentJudge);
  const divRiders = s.riders.filter(r => r.division === s.division);
  const accent = s.currentHeat === 1 ? "#F0A500" : "#55aaff";

  const scores = s.scores?.[s.currentRider]?.[s.currentJudge]?.[s.currentHeat] ?? {};
  const allFilled = CRITERIA.every(c => scores[c.id] != null);
  const heatScore = calcScore(scores);

  const setScore = (cid, val) => {
    set(p => {
      const sc = JSON.parse(JSON.stringify(p.scores || {}));
      sc[s.currentRider] = sc[s.currentRider] || {};
      sc[s.currentRider][s.currentJudge] = sc[s.currentRider][s.currentJudge] || {};
      sc[s.currentRider][s.currentJudge][s.currentHeat] = sc[s.currentRider][s.currentJudge][s.currentHeat] || {};
      sc[s.currentRider][s.currentJudge][s.currentHeat][cid] = val;
      return { ...p, scores: sc };
    });
  };

  const submit = () => {
    // Flow: all judges score rider1 H1 → rider2 H1 → ... → last rider H1
    //       → rider1 H2 → rider2 H2 → ... → last rider H2 → done

    const ji = s.judges.findIndex(j => j.id === s.currentJudge);
    const ri = divRiders.findIndex(r => r.id === s.currentRider);

    // More judges still to score this rider's current heat
    if (ji < s.judges.length - 1) {
      patch({ currentJudge: s.judges[ji + 1].id });
      return;
    }

    // All judges done for this rider — move to next rider in same heat
    if (ri < divRiders.length - 1) {
      patch({ currentRider: divRiders[ri + 1].id, currentJudge: s.judges[0].id });
      return;
    }

    // All riders done for this heat
    if (s.currentHeat === 1) {
      // Start heat 2 from rider 1
      patch({ currentHeat: 2, currentRider: divRiders[0].id, currentJudge: s.judges[0].id });
      return;
    }

    // Heat 2 fully done for this division — move to next division or scoreboard
    const di = DIVISIONS.indexOf(s.division);
    const nd = DIVISIONS.slice(di + 1).find(d => s.riders.some(r => r.division === d));
    if (nd) {
      const firstInNext = s.riders.filter(r => r.division === nd);
      patch({ division: nd, currentRider: firstInNext[0].id, currentHeat: 1, currentJudge: s.judges[0].id });
    } else {
      patch({ screen: "scoreboard" });
    }
  };

  if (!rider || !judge) return null;
  const rIdx = divRiders.findIndex(r => r.id === s.currentRider);

  return (
    <div style={page()}>
      {/* Header */}
      <div style={{ position: "sticky", top: 0, zIndex: 20, background: "#0c0c0c", borderBottom: `2px solid ${accent}` }}>
        <div style={{ padding: "10px 18px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 9, fontFamily: "monospace", color: accent, letterSpacing: 3 }}>{s.division.toUpperCase()} · HEAT {s.currentHeat} · {judge.name.toUpperCase()}</div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 26, color: "#fff", lineHeight: 1.1 }}>{rider.name}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 34, color: accent, lineHeight: 1 }}>HEAT {s.currentHeat}</div>
            <div style={{ fontSize: 9, fontFamily: "monospace", color: "#3a3a3a" }}>#{rIdx+1} of {divRiders.length}</div>
          </div>
        </div>
        {/* Progress bar — shows per-heat completion */}
        <div style={{ display: "flex", gap: 2, padding: "8px 18px 10px" }}>
          {divRiders.map((r) => {
            const heatDone = s.judges.every(j => CRITERIA.every(c => s.scores?.[r.id]?.[j.id]?.[s.currentHeat]?.[c.id] != null));
            const cur = r.id === s.currentRider;
            return <div key={r.id} style={{ height: 3, flex: cur ? 2 : 1, borderRadius: 2, background: heatDone ? accent : cur ? `${accent}66` : "#1e1e1e", transition: "all 0.2s" }} />;
          })}
        </div>
      </div>

      <div style={{ padding: "14px 18px 110px", maxWidth: 480, margin: "0 auto" }}>
        {/* Score badge */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, padding: "10px 16px", background: "#0e0e0e", borderRadius: 8, border: "1px solid #1a1a1a" }}>
          <span style={{ fontFamily: "monospace", fontSize: 10, color: "#444" }}>CURRENT SCORE</span>
          <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 44, color: heatScore != null ? accent : "#222", lineHeight: 1 }}>
            {heatScore != null ? heatScore.toFixed(1) : "—"}<span style={{ fontSize: 16, color: "#333" }}>/10</span>
          </span>
        </div>

        {CRITERIA.map(c => (
          <CriteriaBlock key={c.id} label={c.label} hint={c.hint} value={scores[c.id] ?? null} onChange={v => setScore(c.id, v)} accent={accent} />
        ))}

        {/* Heat 1 recap when on heat 2 */}
        {s.currentHeat === 2 && (
          <div style={{ background: "#0a0a0a", border: "1px solid #181818", borderRadius: 8, padding: "10px 14px", marginTop: 4 }}>
            <div style={{ fontSize: 9, fontFamily: "monospace", color: "#3a3a3a", marginBottom: 6, letterSpacing: 2 }}>HEAT 1 SCORES</div>
            {s.judges.map(j => {
              const sc = calcScore(s.scores?.[rider.id]?.[j.id]?.[1]);
              return (
                <div key={j.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ fontFamily: "monospace", fontSize: 11, color: "#555" }}>{j.name}</span>
                  <span style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 20, color: sc != null ? "#F0A500" : "#2a2a2a", lineHeight: 1 }}>{sc != null ? sc.toFixed(1) : "—"}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Submit bar */}
      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, padding: "10px 18px 22px", background: "linear-gradient(to top, #0a0a0a 65%, transparent)" }}>
        <div style={{ display: "flex", gap: 8, maxWidth: 480, margin: "0 auto" }}>
          <button onClick={() => patch({ screen: "scoreboard" })} style={PB("#111", "#555", { padding: "14px 14px", fontSize: 12, border: "1px solid #1e1e1e" })}>BOARD</button>
          <button onClick={submit} disabled={!allFilled} style={PB(accent, "#000", { flex: 1, padding: "16px 0", fontSize: 16, opacity: allFilled ? 1 : 0.3 })}>
            {allFilled ? "SUBMIT →" : `${CRITERIA.filter(c => scores[c.id] == null).length} MORE`}
          </button>
          <button onClick={() => setShowReset(true)} style={PB("#111", "#555", { padding: "14px 14px", fontSize: 12, border: "1px solid #1e1e1e" })}>⚙</button>
        </div>
      </div>
    </div>

      {/* Reset modal */}
      {showReset && (
        <div style={{ position: "fixed", inset: 0, background: "#000000cc", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <div style={{ width: "100%", background: "#111", borderTop: "2px solid #333", borderRadius: "16px 16px 0 0", padding: "24px 20px 36px" }}>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 20, color: "#fff", marginBottom: 6, letterSpacing: 1 }}>RESET OPTIONS</div>
            <div style={{ fontFamily: "monospace", fontSize: 11, color: "#555", marginBottom: 20 }}>Choose carefully — this cannot be undone.</div>
            <button onClick={() => { if(window.confirm("Reset all scores? Riders & judges stay, scoring restarts from heat 1.")) { resetScores(); setShowReset(false); } }}
              style={PB("#1a1a1a", "#F0A500", { width: "100%", padding: "14px 0", fontSize: 14, border: "1px solid #F0A500", marginBottom: 10 })}>
              RESET SCORES ONLY
              <div style={{ fontFamily: "monospace", fontSize: 9, color: "#666", fontWeight: 400, marginTop: 3, textTransform: "none", letterSpacing: 0 }}>Keeps riders & judges · restarts from Heat 1 Rider 1</div>
            </button>
            <button onClick={() => { if(window.confirm("Full reset? This wipes everything including riders and judges.")) { resetAll(); setShowReset(false); } }}
              style={PB("#1a1a1a", "#E05050", { width: "100%", padding: "14px 0", fontSize: 14, border: "1px solid #E05050", marginBottom: 16 })}>
              FULL RESET — WIPE EVERYTHING
              <div style={{ fontFamily: "monospace", fontSize: 9, color: "#666", fontWeight: 400, marginTop: 3, textTransform: "none", letterSpacing: 0 }}>Clears all riders, judges & scores · back to start</div>
            </button>
            <button onClick={() => setShowReset(false)} style={PB("#222", "#888", { width: "100%", padding: "12px 0", fontSize: 13 })}>CANCEL</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── SCOREBOARD ────────────────────────────────────────────────────────────────
function ScoreboardScreen({ s, patch, resetScores, resetAll }) {
  const [showReset, setShowReset] = useState(false);
  const [div, setDiv] = useState(s.division || "Beginner");
  const ranked = s.riders.filter(r => r.division === div)
    .map(r => ({ ...r, score: bestHeat(s.scores, r.id, s.judges) }))
    .sort((a, b) => (b.score ?? -1) - (a.score ?? -1));

  return (
    <div style={page()}>
      <div style={{ position: "sticky", top: 0, background: "#0c0c0c", borderBottom: "2px solid #F0A500", padding: "12px 18px", zIndex: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 26, color: "#fff", margin: 0, letterSpacing: 2 }}>SCOREBOARD</h2>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => patch({ screen: "judging" })} style={PB("#F0A500", "#000", { padding: "7px 14px", fontSize: 12 })}>← JUDGING</button>
            <button onClick={() => setShowReset(true)} style={PB("#1a1a1a", "#888", { padding: "7px 12px", fontSize: 14, border: "1px solid #333" })}>⚙</button>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {DIVISIONS.filter(d => s.riders.some(r => r.division === d)).map(d => (
            <button key={d} onClick={() => setDiv(d)} style={chip(div === d, { flex: 1 })}>{d.slice(0,3).toUpperCase()}</button>
          ))}
        </div>
      </div>
      <div style={{ padding: "16px 18px 32px", maxWidth: 480, margin: "0 auto" }}>
        {ranked.map((r, i) => (
          <div key={r.id} style={{ display: "flex", alignItems: "center", padding: "14px 16px", marginBottom: 8, borderRadius: 10, background: i === 0 ? "#130f00" : "#0e0e0e", border: `1px solid ${i === 0 ? "#F0A50022" : "#181818"}` }}>
            <div style={{ width: 32, fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 22, color: i < 3 ? "#F0A500" : "#2a2a2a", flexShrink: 0 }}>
              {["🥇","🥈","🥉"][i] ?? `${i+1}`}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: 17, color: "#e0d8c8" }}>{r.name}</div>
              <div style={{ display: "flex", gap: 10, marginTop: 2 }}>
                {[1,2].map(h => { const hs = avgJudges(s.scores, r.id, h, s.judges); return <span key={h} style={{ fontFamily: "monospace", fontSize: 10, color: "#444" }}>H{h}: {hs != null ? hs.toFixed(1) : "—"}</span>; })}
              </div>
            </div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 40, color: r.score != null ? "#F0A500" : "#2a2a2a", lineHeight: 1 }}>
              {r.score != null ? r.score.toFixed(1) : "—"}
            </div>
          </div>
        ))}
        {!ranked.length && <div style={{ textAlign: "center", padding: 48, color: "#2a2a2a", fontFamily: "monospace", fontSize: 12 }}>No scores yet for {div}</div>}
      </div>
    </div>

      {showReset && (
        <div style={{ position: "fixed", inset: 0, background: "#000000cc", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <div style={{ width: "100%", background: "#111", borderTop: "2px solid #333", borderRadius: "16px 16px 0 0", padding: "24px 20px 36px" }}>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 20, color: "#fff", marginBottom: 6, letterSpacing: 1 }}>RESET OPTIONS</div>
            <div style={{ fontFamily: "monospace", fontSize: 11, color: "#555", marginBottom: 20 }}>Choose carefully — this cannot be undone.</div>
            <button onClick={() => { if(window.confirm("Reset all scores? Riders & judges stay, scoring restarts from heat 1.")) { resetScores(); setShowReset(false); } }}
              style={PB("#1a1a1a", "#F0A500", { width: "100%", padding: "14px 0", fontSize: 14, border: "1px solid #F0A500", marginBottom: 10 })}>
              RESET SCORES ONLY
              <div style={{ fontFamily: "monospace", fontSize: 9, color: "#666", fontWeight: 400, marginTop: 3, textTransform: "none", letterSpacing: 0 }}>Keeps riders & judges · restarts from Heat 1 Rider 1</div>
            </button>
            <button onClick={() => { if(window.confirm("Full reset? This wipes everything including riders and judges.")) { resetAll(); setShowReset(false); } }}
              style={PB("#1a1a1a", "#E05050", { width: "100%", padding: "14px 0", fontSize: 14, border: "1px solid #E05050", marginBottom: 16 })}>
              FULL RESET — WIPE EVERYTHING
              <div style={{ fontFamily: "monospace", fontSize: 9, color: "#666", fontWeight: 400, marginTop: 3, textTransform: "none", letterSpacing: 0 }}>Clears all riders, judges & scores · back to start</div>
            </button>
            <button onClick={() => setShowReset(false)} style={PB("#222", "#888", { width: "100%", padding: "12px 0", fontSize: 13 })}>CANCEL</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── JAM ───────────────────────────────────────────────────────────────────────
function JamScreen({ s, patch, set }) {
  const [name, setName] = useState("");
  const [trick, setTrick] = useState("");
  const [score, setScore] = useState(null);
  const [division, setDiv] = useState("Open");
  const [secs, setSecs] = useState(600);
  const [running, setRunning] = useState(false);
  const tRef = useRef();

  useEffect(() => () => clearInterval(tRef.current), []);

  const startT = m => {
    clearInterval(tRef.current); setSecs(m*60); setRunning(true);
    tRef.current = setInterval(() => setSecs(t => { if (t<=1){ clearInterval(tRef.current); setRunning(false); return 0; } return t-1; }), 1000);
  };

  const log = () => {
    if (!name.trim() || !trick.trim() || score == null) return;
    set(p => ({ ...p, jamEntries: [...p.jamEntries, { id: uid(), name: name.trim(), trick: trick.trim(), score, division, t: new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) }] }));
    setTrick(""); setScore(null);
  };

  const ranked = [...s.jamEntries].sort((a,b) => b.score - a.score);
  const mm = String(Math.floor(secs/60)).padStart(2,"0");
  const ss2 = String(secs%60).padStart(2,"0");
  const urgent = secs < 60;

  return (
    <div style={page()}>
      <div style={{ position: "sticky", top: 0, background: "#0c0c0c", borderBottom: "2px solid #E05050", padding: "10px 18px", zIndex: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 9, fontFamily: "monospace", color: "#E05050", letterSpacing: 3 }}>BEST TRICK</div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 24, color: "#fff" }}>JAM SESSION</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: 42, lineHeight: 1, color: urgent ? "#E05050" : "#fff" }}>{mm}:{ss2}</div>
            <div style={{ display: "flex", gap: 4, marginTop: 3, justifyContent: "flex-end" }}>
              {[10,12,15].map(m => <button key={m} onClick={() => startT(m)} style={PB("#1a1a1a", "#E05050", { padding: "3px 8px", fontSize: 10, border: "1px solid #E05050" })}>{m}m</button>)}
              {running && <button onClick={() => { clearInterval(tRef.current); setRunning(false); }} style={PB("#E05050","#fff",{padding:"3px 8px",fontSize:10})}>■</button>}
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: "14px 18px 32px", maxWidth: 480, margin: "0 auto" }}>
        <div style={card()}>
          <div style={{ display: "flex", gap: 6, marginBottom: 10, flexWrap: "wrap" }}>
            {["Open",...DIVISIONS].map(d => <button key={d} onClick={() => setDiv(d)} style={chip(division===d,{fontSize:10})}>{d.slice(0,3).toUpperCase()}</button>)}
          </div>
          <input value={name} onChange={e=>setName(e.target.value)} placeholder="Rider name..." style={{...inp(),marginBottom:8}} />
          <input value={trick} onChange={e=>setTrick(e.target.value)} placeholder="Trick description..." onKeyDown={e=>e.key==="Enter"&&log()} style={{...inp(),marginBottom:12}} />
          <div style={{ marginBottom: 10 }}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
              <span style={{ fontFamily:"monospace", fontSize:10, color:"#444", letterSpacing:2 }}>TRICK SCORE</span>
              <span style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:30, color:score!=null?"#E05050":"#2a2a2a", lineHeight:1 }}>{score??'—'}</span>
            </div>
            <BubbleMeter value={score} onChange={setScore} accent="#E05050" />
          </div>
          <button onClick={log} disabled={!name.trim()||!trick.trim()||score==null} style={PB("#E05050","#fff",{width:"100%",padding:"13px 0",fontSize:15,opacity:(!name.trim()||!trick.trim()||score==null)?0.3:1})}>
            + LOG TRICK
          </button>
        </div>

        <div style={{ fontSize:9, fontFamily:"monospace", color:"#3a3a3a", letterSpacing:2, marginBottom:8 }}>LEADERBOARD — {ranked.length} TRICKS</div>
        {ranked.map((e,i)=>(
          <div key={e.id} style={{ display:"flex", alignItems:"center", padding:"10px 14px", background:"#0e0e0e", border:"1px solid #181818", borderRadius:8, marginBottom:6 }}>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:20, width:28, color:i===0?"#FFD700":"#333", flexShrink:0 }}>{i+1}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:700, fontSize:15, color:"#e0d8c8" }}>{e.name}</div>
              <div style={{ fontFamily:"monospace", fontSize:10, color:"#444" }}>{e.trick} · {e.division} · {e.t}</div>
            </div>
            <div style={{ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:32, color:"#E05050", lineHeight:1, marginRight:8 }}>{e.score}</div>
            <button onClick={()=>set(p=>({...p,jamEntries:p.jamEntries.filter(x=>x.id!==e.id)}))} style={{ background:"none",border:"none",color:"#2a2a2a",cursor:"pointer",fontSize:16 }}>×</button>
          </div>
        ))}
        <button onClick={()=>patch({screen:s.riders.length?"judging":"home"})} style={PB("#111","#555",{width:"100%",padding:13,marginTop:8,border:"1px solid #1e1e1e"})}>← BACK TO CONTEST</button>
      </div>
    </div>
  );
}

// ── Shared utils ──────────────────────────────────────────────────────────────
const page  = () => ({ minHeight:"100vh", background:"#0a0a0a", color:"#e8e0d0", fontFamily:"'Barlow',sans-serif", position:"relative" });
const PB    = (bg,color,ex={}) => ({ background:bg, color, border:"none", borderRadius:7, cursor:"pointer", fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, letterSpacing:1.5, textTransform:"uppercase", transition:"opacity 0.12s", display:"block", ...ex });
const chip  = (on,ex={}) => ({ background:on?"#F0A500":"#141414", color:on?"#000":"#555", border:`1px solid ${on?"#F0A500":"#222"}`, borderRadius:5, padding:"7px 12px", fontSize:11, fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, letterSpacing:1, cursor:"pointer", ...ex });
const card  = () => ({ background:"#0e0e0e", border:"1px solid #1a1a1a", borderRadius:10, padding:"16px 14px", marginBottom:14 });
const title = () => ({ fontFamily:"'Barlow Condensed',sans-serif", fontWeight:800, fontSize:32, letterSpacing:2, color:"#fff", margin:"0 0 16px" });
const label = () => ({ fontSize:9, fontFamily:"monospace", color:"#F0A500", letterSpacing:3, textTransform:"uppercase" });
const backBtn=()=>({ background:"none", border:"none", color:"#F0A500", fontFamily:"monospace", fontSize:11, cursor:"pointer", padding:"0 0 14px", letterSpacing:2, display:"block" });
const inp   = () => ({ width:"100%", background:"#141414", border:"1px solid #222", borderRadius:6, padding:"10px 12px", color:"#fff", fontFamily:"monospace", fontSize:13, outline:"none", boxSizing:"border-box" });

export default function App() {
  const [s, patch, set, resetScores, resetAll] = useAppState();
  useEffect(() => {
    const l = document.createElement("link"); l.rel="stylesheet";
    l.href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;600&family=Barlow+Condensed:wght@700;800&display=swap";
    document.head.appendChild(l);
  }, []);
  if (s.screen==="home")       return <HomeScreen patch={patch} resetAll={resetAll} />;
  if (s.screen==="setup")      return <SetupScreen s={s} patch={patch} set={set} />;
  if (s.screen==="judging")    return <JudgingScreen s={s} patch={patch} set={set} resetScores={resetScores} resetAll={resetAll} />;
  if (s.screen==="scoreboard") return <ScoreboardScreen s={s} patch={patch} resetScores={resetScores} resetAll={resetAll} />;
  if (s.screen==="jam")        return <JamScreen s={s} patch={patch} set={set} />;
  return null;
}
