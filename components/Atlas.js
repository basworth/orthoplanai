"use client";

import { useState, useMemo } from "react";

/*
  PIVOT — Sports Medicine Decision Atlas (Knee & Shoulder)
  v1 architecture scaffold: Body part -> Condition -> Procedure/Tool.
  Includes 5 validated, citation-backed instruments + a full taxonomy skeleton
  showing where additional PDFs/papers plug in.

  NOTE: Rename "PIVOT" to whatever you like. This is decision support, not a
  substitute for clinical judgement.
*/

// (styles live in app/globals.css)


/* ---------- tiny anatomical marks (abstract, not derivative) ---------- */
const KneeMark = ({ c = "#0B6E6B" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round">
    <path d="M9 3v6.5l-3 3.5v7.5" /><path d="M9 9.5c0 2.2 1.5 3.5 4 3.5" />
    <path d="M15 3v8.5c0 2 1.5 3 3 3v6" /><circle cx="9" cy="9.6" r="1" fill={c} stroke="none" />
  </svg>
);
const ShoulderMark = ({ c = "#0B6E6B" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round">
    <path d="M4 8c3-2 6-2.5 9-2.5" /><path d="M13 5.5c3 0 5 1.5 6 4.5" />
    <circle cx="8" cy="12" r="4" /><path d="M8 16v5" />
  </svg>
);
const Logo = () => (
  <svg className="pv-mark" viewBox="0 0 34 34" fill="none">
    <rect x="1" y="1" width="32" height="32" rx="8" stroke="#0B6E6B" strokeWidth="1.5" />
    <circle cx="17" cy="17" r="4" fill="#0B6E6B" />
    <path d="M17 4v6M17 24v6M4 17h6M24 17h6" stroke="#0B6E6B" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/* ---------- shared UI bits ---------- */
function Seg({ value, onChange, options }) {
  return (
    <div className="pv-opts">
      {options.map((o) => (
        <button key={o.v} className="pv-opt" data-on={value === o.v}
          onClick={() => onChange(o.v)} type="button">{o.l}</button>
      ))}
    </div>
  );
}
function NumField({ label, hint, value, onChange, unit, step = "0.1", placeholder }) {
  return (
    <div className="pv-field">
      <div className="pv-label"><span>{label}</span>{hint && <span className="pv-hint">{hint}</span>}</div>
      <div style={{ display: "flex", alignItems: "center" }}>
        <input className="pv-num" type="number" inputMode="decimal" step={step}
          value={value} placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)} />
        {unit && <span className="pv-unit">{unit}</span>}
      </div>
    </div>
  );
}
function ChoiceField({ label, hint, value, onChange, options }) {
  return (
    <div className="pv-field">
      <div className="pv-label"><span>{label}</span>{hint && <span className="pv-hint">{hint}</span>}</div>
      <Seg value={value} onChange={onChange} options={options} />
    </div>
  );
}
function Band({ pct, stops }) {
  // stops: [{w, c}] widths sum to 100; pct = marker position 0..100
  return (
    <>
      <div className="pv-band">
        {stops.map((s, i) => <i key={i} style={{ width: s.w + "%", background: s.c }} />)}
      </div>
      <div className="pv-band-marker">
        <b style={{ left: Math.max(0, Math.min(100, pct)) + "%" }} />
      </div>
    </>
  );
}
function Readout({ label, value, unit, verdictColor, verdict, band, legend, interp }) {
  return (
    <div className="pv-readout">
      <div className="pv-ro-label">{label}</div>
      <div className="pv-ro-big">{value}{unit && <span className="pv-ro-unit">{unit}</span>}</div>
      <div className="pv-ro-verdict" style={{ color: verdictColor }}>{verdict}</div>
      {band}
      {legend && <div className="pv-band-legend">{legend.map((l, i) => <span key={i}>{l}</span>)}</div>}
      <div className="pv-interp">{interp}</div>
    </div>
  );
}
function Citation({ text, pmSearch, grade }) {
  const url = "https://pubmed.ncbi.nlm.nih.gov/?term=" + encodeURIComponent(pmSearch);
  return (
    <div className="pv-cite">
      <span className="pv-grade">{grade}</span>
      <span style={{ flex: 1, minWidth: 200 }}>{text}</span>
      <span className="pv-pdf">PDF slot</span>
      <a href={url} target="_blank" rel="noreferrer">Open in PubMed ↗</a>
    </div>
  );
}
const C = { good: "#4FB98A", warn: "#E0A33A", bad: "#E06A5C" };

/* ============================================================
   CALCULATOR 1 — ISIS (shoulder anterior instability)
   Balg & Boileau, JBJS Br 2007
   ============================================================ */
function ISIS() {
  const [age, setAge] = useState(null);
  const [comp, setComp] = useState(null);
  const [sport, setSport] = useState(null);
  const [lax, setLax] = useState(null);
  const [hs, setHs] = useState(null);
  const [gl, setGl] = useState(null);
  const items = [age, comp, sport, lax, hs, gl];
  const done = items.every((x) => x !== null);
  const score = items.reduce((a, b) => a + (b || 0), 0);
  const high = score > 6;
  const pct = (score / 10) * 100;
  return (
    <>
      <div className="pv-calc-body">
        <div className="pv-inputs">
          <ChoiceField label="Age at surgery" value={age} onChange={setAge}
            options={[{ l: "≤ 20 yr (+2)", v: 2 }, { l: "> 20 yr (0)", v: 0 }]} />
          <ChoiceField label="Degree of sport participation" value={comp} onChange={setComp}
            options={[{ l: "Competitive (+2)", v: 2 }, { l: "Recreational / none (0)", v: 0 }]} />
          <ChoiceField label="Type of sport" hint="contact or forced overhead" value={sport} onChange={setSport}
            options={[{ l: "Contact / overhead (+1)", v: 1 }, { l: "Other (0)", v: 0 }]} />
          <ChoiceField label="Shoulder hyperlaxity" hint="anterior or inferior" value={lax} onChange={setLax}
            options={[{ l: "Present (+1)", v: 1 }, { l: "Normal (0)", v: 0 }]} />
          <ChoiceField label="Hill–Sachs on AP radiograph (ER)" value={hs} onChange={setHs}
            options={[{ l: "Visible (+2)", v: 2 }, { l: "Not visible (0)", v: 0 }]} />
          <ChoiceField label="Glenoid loss of contour on AP radiograph" value={gl} onChange={setGl}
            options={[{ l: "Present (+2)", v: 2 }, { l: "No lesion (0)", v: 0 }]} />
        </div>
        <Readout
          label="ISIS score"
          value={done ? score : "—"} unit={done ? "/10" : ""}
          verdict={!done ? "Complete all 6 items" : high ? "High recurrence risk" : "Acceptable for arthroscopic Bankart"}
          verdictColor={!done ? "#8AA6A5" : high ? C.bad : C.good}
          band={<Band pct={pct} stops={[{ w: 60, c: C.good }, { w: 10, c: C.warn }, { w: 30, c: C.bad }]} />}
          legend={["0", "6", "10"]}
          interp={!done ? "Selecting each item builds the pre-operative score."
            : high ? <>Score <b>&gt; 6</b> was associated with ~<b>70%</b> recurrence after isolated arthroscopic Bankart. Consider a bony procedure (e.g. Latarjet).</>
              : <>Score <b>≤ 6</b>: isolated arthroscopic Bankart is a reasonable option with acceptable recurrence risk.</>}
        />
      </div>
      <Citation grade="Level II · validated"
        text="Balg F, Boileau P. The instability severity index score. J Bone Joint Surg Br. 2007;89(11):1470–7."
        pmSearch="instability severity index score Balg Boileau 2007" />
    </>
  );
}

/* ============================================================
   CALCULATOR 2 — Glenoid track / on-track vs off-track
   Di Giacomo, Itoi, Burkhart 2014 (concept: Yamamoto 2007)
   ============================================================ */
function GlenoidTrack() {
  const [D, setD] = useState("");
  const [d, setd] = useState("");
  const [hs, setHs] = useState("");
  const [bridge, setBridge] = useState("");
  const nD = parseFloat(D), nd = parseFloat(d) || 0, nHs = parseFloat(hs), nBr = parseFloat(bridge) || 0;
  const ok = nD > 0 && nHs >= 0 && hs !== "";
  const GT = ok ? 0.83 * nD - nd : null;         // glenoid track
  const HSI = ok ? nHs + nBr : null;             // Hill-Sachs interval
  const offTrack = ok ? HSI >= GT : false;
  const ratio = ok && GT > 0 ? Math.min(140, (HSI / GT) * 100) : 0;
  return (
    <>
      <div className="pv-calc-body">
        <div className="pv-inputs">
          <NumField label="Glenoid diameter (D)" hint="inferior glenoid, best-fit circle" unit="mm" value={D} onChange={setD} placeholder="e.g. 26" />
          <NumField label="Anterior glenoid bone loss width (d)" hint="0 if none" unit="mm" value={d} onChange={setd} placeholder="e.g. 3" />
          <NumField label="Hill–Sachs width" hint="on axial imaging" unit="mm" value={hs} onChange={setHs} placeholder="e.g. 15" />
          <NumField label="Bone bridge" hint="cuff footprint → medial HS margin" unit="mm" value={bridge} onChange={setBridge} placeholder="e.g. 5" />
          <div className="pv-note" style={{ marginTop: 4 }}>
            Track = 0.83·D − d &nbsp;·&nbsp; Hill–Sachs interval = HS width + bridge
          </div>
        </div>
        <Readout
          label={ok ? "Hill–Sachs interval vs track" : "Glenoid track"}
          value={ok ? HSI.toFixed(1) : "—"} unit={ok ? "mm" : ""}
          verdict={!ok ? "Enter D and Hill–Sachs width" : offTrack ? "OFF-TRACK (engaging)" : "ON-TRACK"}
          verdictColor={!ok ? "#8AA6A5" : offTrack ? C.bad : C.good}
          band={<Band pct={ratio / 1.4} stops={[{ w: 71, c: C.good }, { w: 4, c: C.warn }, { w: 25, c: C.bad }]} />}
          legend={ok ? ["HSI 0", "track " + GT.toFixed(1) + "mm", ""] : ["", "", ""]}
          interp={!ok ? "Uses the best-fit inferior glenoid circle for D."
            : offTrack ? <>HSI (<b>{HSI.toFixed(1)}mm</b>) ≥ track (<b>{GT.toFixed(1)}mm</b>): the lesion can engage. Isolated soft-tissue Bankart carries higher failure risk — consider adding bone/remplissage.</>
              : <>HSI (<b>{HSI.toFixed(1)}mm</b>) &lt; track (<b>{GT.toFixed(1)}mm</b>): lesion stays on the glenoid track. Bankart repair alone is generally appropriate for the bipolar bone status.</>}
        />
      </div>
      <Citation grade="Level III–IV · anatomic model"
        text="Di Giacomo G, Itoi E, Burkhart SS. Evolving concept of bipolar bone loss and the on-track/off-track lesion. Arthroscopy. 2014;30(1):90–8."
        pmSearch="on-track off-track glenoid track bipolar bone loss Di Giacomo Burkhart" />
    </>
  );
}

/* ============================================================
   CALCULATOR 3 — Patellar Instability Severity Score (PISS)
   Balcarek et al., AJSM 2014
   ============================================================ */
function PISS() {
  const [age, setAge] = useState(null);
  const [bilat, setBilat] = useState(null);
  const [troch, setTroch] = useState(null);
  const [alta, setAlta] = useState(null);
  const [ttg, setTtg] = useState(null);
  const [tilt, setTilt] = useState(null);
  const items = [age, bilat, troch, alta, ttg, tilt];
  const done = items.every((x) => x !== null);
  const score = items.reduce((a, b) => a + (b || 0), 0);
  const high = score >= 4;
  return (
    <>
      <div className="pv-calc-body">
        <div className="pv-inputs">
          <ChoiceField label="Age at first dislocation" value={age} onChange={setAge}
            options={[{ l: "≤ 16 yr (+1)", v: 1 }, { l: "> 16 yr (0)", v: 0 }]} />
          <ChoiceField label="Bilateral instability" value={bilat} onChange={setBilat}
            options={[{ l: "Yes (+1)", v: 1 }, { l: "No (0)", v: 0 }]} />
          <ChoiceField label="Trochlear dysplasia (Dejour)" hint="high grade = B/C/D" value={troch} onChange={setTroch}
            options={[{ l: "B–D (+2)", v: 2 }, { l: "None / A (0)", v: 0 }]} />
          <ChoiceField label="Patella alta" hint="Caton–Deschamps > 1.2" value={alta} onChange={setAlta}
            options={[{ l: "CDI > 1.2 (+1)", v: 1 }, { l: "≤ 1.2 (0)", v: 0 }]} />
          <ChoiceField label="TT–TG distance" value={ttg} onChange={setTtg}
            options={[{ l: "≥ 16 mm (+1)", v: 1 }, { l: "< 16 mm (0)", v: 0 }]} />
          <ChoiceField label="Patellar tilt" value={tilt} onChange={setTilt}
            options={[{ l: "> 20° (+1)", v: 1 }, { l: "≤ 20° (0)", v: 0 }]} />
        </div>
        <Readout
          label="PISS score"
          value={done ? score : "—"} unit={done ? "/7" : ""}
          verdict={!done ? "Complete all 6 items" : high ? "High recurrence risk" : "Lower recurrence risk"}
          verdictColor={!done ? "#8AA6A5" : high ? C.bad : C.good}
          band={<Band pct={(score / 7) * 100} stops={[{ w: 43, c: C.good }, { w: 14, c: C.warn }, { w: 43, c: C.bad }]} />}
          legend={["0", "4", "7"]}
          interp={!done ? "Combines demographics with your imaging measurements."
            : high ? <>Score <b>≥ 4</b>: substantially higher redislocation risk after first-time dislocation — supports considering stabilisation over conservative care.</>
              : <>Score <b>&lt; 4</b>: lower recurrence risk; a trial of non-operative management is often reasonable.</>}
        />
      </div>
      <Citation grade="Level II · validated"
        text="Balcarek P, et al. Which patellae are likely to redislocate? (Patellar Instability Severity Score). Am J Sports Med. 2014;42(11):2665–71."
        pmSearch="patellar instability severity score Balcarek which patellae redislocate" />
    </>
  );
}

/* ============================================================
   CALCULATOR 4 — Patellofemoral imaging worksheet
   TT-TG, Caton-Deschamps, Insall-Salvati, tilt thresholds
   ============================================================ */
function PFWorksheet() {
  const [ttg, setTtg] = useState("");
  const [pl, setPl] = useState("");   // patellar articular length (CDI numerator ref)
  const [ptt, setPtt] = useState(""); // patella-tibia distance (CDI)
  const [tilt, setTilt] = useState("");
  const nTtg = parseFloat(ttg);
  const cdi = parseFloat(ptt) > 0 && parseFloat(pl) > 0 ? parseFloat(ptt) / parseFloat(pl) : null;
  const nTilt = parseFloat(tilt);

  const rows = [
    { k: "TT–TG (CT/MRI)", v: isNaN(nTtg) ? null : nTtg.toFixed(1) + " mm",
      flag: isNaN(nTtg) ? "" : nTtg >= 20 ? "bad" : nTtg >= 15 ? "warn" : "good",
      note: "≥20 abnormal · 15–20 borderline · <15 normal" },
    { k: "Caton–Deschamps index", v: cdi ? cdi.toFixed(2) : null,
      flag: !cdi ? "" : cdi > 1.2 ? "bad" : cdi < 0.6 ? "warn" : "good",
      note: ">1.2 alta · 0.6–1.2 normal · <0.6 baja" },
    { k: "Patellar tilt", v: isNaN(nTilt) ? null : nTilt.toFixed(0) + "°",
      flag: isNaN(nTilt) ? "" : nTilt > 20 ? "bad" : "good",
      note: ">20° abnormal (lateral tilt)" },
  ];
  const flags = rows.filter((r) => r.flag === "bad").length;
  return (
    <>
      <div className="pv-calc-body">
        <div className="pv-inputs">
          <NumField label="TT–TG distance" unit="mm" value={ttg} onChange={setTtg} placeholder="e.g. 18" />
          <div className="pv-field">
            <div className="pv-label"><span>Caton–Deschamps</span><span className="pv-hint">ratio of two lengths</span></div>
            <div style={{ display: "flex", gap: 10 }}>
              <input className="pv-num" type="number" step="0.1" placeholder="patella–tibia (T)" value={ptt} onChange={(e) => setPtt(e.target.value)} />
              <input className="pv-num" type="number" step="0.1" placeholder="articular length (P)" value={pl} onChange={(e) => setPl(e.target.value)} />
            </div>
            <div className="pv-hint" style={{ marginTop: 6 }}>CDI = T / P (patella-to-tibia ÷ patellar articular length)</div>
          </div>
          <NumField label="Patellar tilt" unit="°" step="1" value={tilt} onChange={setTilt} placeholder="e.g. 22" />
        </div>
        <div className="pv-readout">
          <div className="pv-ro-label">Anatomic summary</div>
          <div style={{ marginTop: 12 }}>
            {rows.map((r) => (
              <div key={r.k} style={{ padding: "10px 0", borderBottom: "1px solid #253238" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
                  <span style={{ fontSize: 13, color: "#C6D2D3" }}>{r.k}</span>
                  <span className="pv-mono" style={{ fontSize: 16, fontWeight: 600,
                    color: r.flag === "bad" ? C.bad : r.flag === "warn" ? C.warn : r.flag === "good" ? C.good : "#4A5A60" }}>
                    {r.v || "—"}
                  </span>
                </div>
                <div style={{ fontSize: 10.5, color: "#6E858B", marginTop: 3 }}>{r.note}</div>
              </div>
            ))}
          </div>
          <div className="pv-interp" style={{ borderTop: "none", paddingTop: 12 }}>
            {flags === 0 ? "Enter measurements to flag correctable anatomic risk factors."
              : <><b>{flags}</b> abnormal factor{flags > 1 ? "s" : ""} flagged — each is a potential target at surgery (e.g. tubercle transfer for high TT–TG, distalisation for alta).</>}
          </div>
        </div>
      </div>
      <Citation grade="Reference thresholds"
        text="Thresholds per Dejour, Caton–Deschamps and Schoettle. Confirm modality (CT vs MRI shifts TT–TG cut-offs ~3–4 mm)."
        pmSearch="TT-TG distance Caton-Deschamps patellar tilt thresholds trochlear dysplasia" />
    </>
  );
}

/* ============================================================
   CALCULATOR 5 — ACL non-operative "coper" screening
   Fitzgerald/Hurd/Snyder-Mackler; Grindem (Delaware-Oslo)
   ============================================================ */
function CoperScreen() {
  const [quad, setQuad] = useState("");   // quad LSI %
  const [hop, setHop] = useState("");     // hop LSI %
  const [kos, setKos] = useState("");     // KOS-ADL %
  const [grs, setGrs] = useState("");     // global rating
  const [gw, setGw] = useState(null);     // giving way episodes
  const nQ = parseFloat(quad), nH = parseFloat(hop), nK = parseFloat(kos), nG = parseFloat(grs);
  const crit = [
    { k: "Quadriceps strength LSI", v: quad, unit: "%", pass: nQ >= 90, thr: "≥ 90%" },
    { k: "Single-leg hop LSI (mean of 4)", v: hop, unit: "%", pass: nH >= 90, thr: "≥ 90%" },
    { k: "KOS-ADL", v: kos, unit: "%", pass: nK >= 80, thr: "≥ 80%" },
    { k: "Global Rating of function", v: grs, unit: "%", pass: nG >= 60, thr: "≥ 60%" },
    { k: "Giving-way episodes", v: gw === null ? "" : gw, unit: "", pass: gw === 0, thr: "≤ 1", isChoice: true },
  ];
  const entered = crit.every((c) => c.v !== "" && c.v !== null);
  const passCount = crit.filter((c) => c.v !== "" && c.v !== null && c.pass).length;
  const isCoper = entered && crit.every((c) => c.pass);
  return (
    <>
      <div className="pv-calc-body">
        <div className="pv-inputs">
          <NumField label="Quadriceps strength LSI" hint="involved ÷ uninvolved" unit="%" step="1" value={quad} onChange={setQuad} placeholder="e.g. 92" />
          <NumField label="Single-leg hop LSI" hint="mean of 4 hop tests" unit="%" step="1" value={hop} onChange={setHop} placeholder="e.g. 90" />
          <NumField label="KOS-ADL score" unit="%" step="1" value={kos} onChange={setKos} placeholder="e.g. 85" />
          <NumField label="Global Rating Scale" unit="%" step="1" value={grs} onChange={setGrs} placeholder="e.g. 70" />
          <ChoiceField label="Giving-way episodes since injury" value={gw} onChange={setGw}
            options={[{ l: "0–1", v: 0 }, { l: "≥ 2", v: 2 }]} />
        </div>
        <div className="pv-readout">
          <div className="pv-ro-label">Coper classification</div>
          <div className="pv-ro-big" style={{ fontSize: 34, marginTop: 10 }}>
            {entered ? (isCoper ? "Potential coper" : "Non-coper") : "—"}
          </div>
          <div className="pv-ro-verdict" style={{ color: !entered ? "#8AA6A5" : isCoper ? C.good : C.bad }}>
            {entered ? `${passCount}/5 criteria met` : "Complete the battery"}
          </div>
          <div style={{ marginTop: 6 }}>
            {crit.map((c) => (
              <div key={c.k} style={{ display: "flex", justifyContent: "space-between", gap: 8,
                fontSize: 12, padding: "6px 0", borderBottom: "1px solid #253238", color: "#C6D2D3" }}>
                <span>{c.k} <span style={{ color: "#6E858B" }}>({c.thr})</span></span>
                <span className="pv-mono" style={{ color: (c.v === "" || c.v === null) ? "#4A5A60" : c.pass ? C.good : C.bad }}>
                  {(c.v === "" || c.v === null) ? "—" : (c.isChoice ? (c.pass ? "≤1" : "≥2") : c.v + c.unit)}
                </span>
              </div>
            ))}
          </div>
          <div className="pv-interp" style={{ borderTop: "none", paddingTop: 12 }}>
            {!entered ? "Screen after a short progressive rehab phase (perturbation training)."
              : isCoper ? <>Meets all criteria: a candidate for a monitored <b>non-operative</b> trial. Re-screen and counsel on activity.</>
                : <>Fails ≥1 criterion: higher likelihood of ongoing instability with non-operative care — discuss reconstruction.</>}
          </div>
        </div>
      </div>
      <Citation grade="Level II–III · prognostic"
        text="Grindem H, et al. (Delaware-Oslo) & Hurd/Fitzgerald/Snyder-Mackler screening for ACL non-operative candidacy."
        pmSearch="ACL coper screening quadriceps hop KOS-ADL global rating Grindem Delaware-Oslo" />
    </>
  );
}

/* ============================================================
   CALCULATOR 6 — ACL graft failure / second-injury risk profile
   Factor-weighted stratifier grounded in MOON (Kaeding 2015),
   Wiggins meta-analysis 2016, Webster & Feller.
   NOTE: this is a transparent factor profile, NOT a validated
   absolute-probability nomogram. Weights are placeholders until
   calibrated to an uploaded paper's published coefficients.
   ============================================================ */
function AclGraftFailure() {
  const [age, setAge] = useState("");
  const [graft, setGraft] = useState(null);   // relative weight
  const [rts, setRts] = useState(null);       // return to level 1 pivoting sport
  const [fhx, setFhx] = useState(null);       // family history
  const [contra, setContra] = useState(null); // prior contralateral ACL injury

  const nAge = parseFloat(age);
  const ageValid = nAge >= 10 && nAge <= 80;

  // Transparent additive point model → tiered risk.
  // Age is the dominant driver in the source cohorts.
  const agePts = !ageValid ? null : nAge < 20 ? 3 : nAge < 25 ? 2 : nAge < 30 ? 1 : 0;
  const parts = [agePts, graft, rts, fhx, contra];
  const done = parts.every((x) => x !== null && x !== undefined) && ageValid;
  const score = done ? parts.reduce((a, b) => a + b, 0) : null;

  // Tier + illustrative published rate ranges for context (young athletes returning to sport)
  let tier = "", tierColor = "#8AA6A5", ctx = null;
  if (done) {
    if (score >= 6) { tier = "High"; tierColor = C.bad;
      ctx = <>Multiple high-weight factors stacked. In young athletes returning to pivoting sport, published <b>second-ACL-injury rates approach ~20–23%</b> (either knee). Counsel heavily on graft choice, delayed return, and neuromuscular training.</>; }
    else if (score >= 3) { tier = "Moderate"; tierColor = C.warn;
      ctx = <>Mixed risk profile. Autograft over allograft in the young/active patient and objective return-to-sport criteria meaningfully lower the modifiable component of risk.</>; }
    else { tier = "Lower"; tierColor = C.good;
      ctx = <>Few high-weight factors. Re-rupture risk is closer to the <b>~3–6%</b> baseline reported for autograft in lower-demand or older patients, though no reconstruction is risk-free.</>; }
  }
  const maxScore = 8;
  return (
    <>
      <div className="pv-calc-body">
        <div className="pv-inputs">
          <NumField label="Age at reconstruction" hint="strongest single predictor" unit="yr" step="1"
            value={age} onChange={setAge} placeholder="e.g. 18" />
          <ChoiceField label="Graft choice" hint="allograft = higher risk in the young" value={graft} onChange={setGraft}
            options={[
              { l: "BPTB / quad autograft (0)", v: 0 },
              { l: "Hamstring autograft (+1)", v: 1 },
              { l: "Allograft (+2)", v: 2 },
            ]} />
          <ChoiceField label="Planned return to level 1 pivoting sport" value={rts} onChange={setRts}
            options={[{ l: "Yes (+2)", v: 2 }, { l: "No (0)", v: 0 }]} />
          <ChoiceField label="Family history of ACL injury" value={fhx} onChange={setFhx}
            options={[{ l: "Yes (+1)", v: 1 }, { l: "No (0)", v: 0 }]} />
          <ChoiceField label="Prior contralateral ACL injury" value={contra} onChange={setContra}
            options={[{ l: "Yes (+1)", v: 1 }, { l: "No (0)", v: 0 }]} />
          <div className="pv-note" style={{ marginTop: 4 }}>
            Factor-weighted profile — <b>not</b> a validated absolute-probability tool. Weights are
            placeholders pending calibration to your uploaded source paper.
          </div>
        </div>
        <Readout
          label="Composite risk score"
          value={done ? score : "—"} unit={done ? "/" + maxScore : ""}
          verdict={!done ? "Complete all fields" : tier + " risk tier"}
          verdictColor={tierColor}
          band={<Band pct={done ? (score / maxScore) * 100 : 0}
            stops={[{ w: 37, c: C.good }, { w: 38, c: C.warn }, { w: 25, c: C.bad }]} />}
          legend={["0", "moderate", String(maxScore)]}
          interp={!done ? "Age drives the score; graft choice and return-to-sport are the main modifiable levers."
            : ctx} />
      </div>
      <Citation grade="Level II · prognostic (uncalibrated)"
        text="Kaeding CC, et al. (MOON) Risk factors and predictors of subsequent ACL injury. Am J Sports Med 2015. + Wiggins AJ, et al. 2016 meta-analysis; Webster & Feller."
        pmSearch="Kaeding MOON risk factors subsequent ACL injury 2015 graft rupture" />
    </>
  );
}

/* ============================================================
   TAXONOMY
   ------------------------------------------------------------
   HOW TO ADD A PAPER / TOOL:
   1. Write a calculator component above (copy an existing one).
   2. In the relevant condition's `tools` array, replace the
      `soon: 1` stub with `comp: YourComponent`.
   3. Fill its <Citation> with the exact PMID once the PDF is in.
   ============================================================ */
const TAXONOMY = {
  knee: {
    label: "Knee", tagline: "All conditions except arthroplasty",
    Mark: KneeMark,
    conditions: [
      {
        id: "acl", name: "Anterior cruciate ligament", built: 1,
        desc: "Rupture and reconstruction pathway — from non-operative candidacy through graft selection and revision risk.",
        tools: [
          { id: "coper", t: "risk", name: "Non-operative coper screening", comp: CoperScreen,
            blurb: "Battery classifying potential copers for a non-operative trial." },
          { id: "graftfail", t: "outcome", name: "Graft failure / re-tear risk", comp: AclGraftFailure,
            blurb: "Age, graft choice, activity & history → stratified re-injury risk." },
        ],
      },
      {
        id: "pfj", name: "Patellofemoral instability", built: 1,
        desc: "First-time and recurrent dislocation — quantify anatomic risk and predict redislocation.",
        tools: [
          { id: "piss", t: "risk", name: "Patellar Instability Severity Score", comp: PISS,
            blurb: "6-item recurrence risk after a first dislocation." },
          { id: "pfimg", t: "measure", name: "PF imaging worksheet", comp: PFWorksheet,
            blurb: "TT–TG, Caton–Deschamps, tilt — flags surgical targets." },
        ],
      },
      { id: "meniscus", name: "Meniscus (tear · root · ramp)", desc: "Repair vs meniscectomy decision support and root-repair outcomes.",
        tools: [{ id: "m1", name: "Repair failure risk", soon: 1, t: "outcome", blurb: "Tear pattern, chronicity, alignment." }] },
      { id: "cartilage", name: "Cartilage / chondral", desc: "Defect size, containment and technique-specific outcomes.",
        tools: [{ id: "c1", name: "Cartilage outcome predictor", soon: 1, t: "outcome", blurb: "Lesion size/location, BMI, prior surgery." }] },
      { id: "osteotomy", name: "Osteotomy (HTO · DFO)", desc: "Correction planning and survivorship.",
        tools: [{ id: "o1", name: "Alignment / correction planner", soon: 1, t: "measure", blurb: "Weight-bearing line, wedge calculation." }] },
    ],
  },
  shoulder: {
    label: "Shoulder", tagline: "Fracture · arthroscopy · arthroplasty",
    Mark: ShoulderMark,
    conditions: [
      {
        id: "instability", name: "Anterior instability", built: 1,
        desc: "Recurrent dislocation — quantify bipolar bone loss and choose soft-tissue vs bony stabilisation.",
        tools: [
          { id: "isis", t: "risk", name: "Instability Severity Index (ISIS)", comp: ISIS,
            blurb: "Predicts recurrence after arthroscopic Bankart." },
          { id: "track", t: "measure", name: "Glenoid track (on/off-track)", comp: GlenoidTrack,
            blurb: "Bipolar bone loss model from imaging measurements." },
        ],
      },
      { id: "cuff", name: "Rotator cuff", desc: "Repair healing and non-operative outcomes.",
        tools: [
          { id: "rc1", name: "Repair healing / re-tear risk", soon: 1, t: "outcome", blurb: "Age, tear size, retraction, Goutallier." },
          { id: "rc2", name: "Non-operative outcome predictor", soon: 1, t: "risk", blurb: "MOON cuff cohort factors." },
        ] },
      { id: "fracture", name: "Proximal humerus fracture", desc: "Fixation vs arthroplasty and outcome prediction.",
        tools: [{ id: "ph1", name: "Head-preservation risk", soon: 1, t: "outcome", blurb: "Neer type, calcar, medial hinge." }] },
      { id: "arthroplasty", name: "Arthroplasty (anatomic · reverse)", desc: "Indication, glenoid morphology and outcome.",
        tools: [{ id: "ar1", name: "Walch glenoid classifier", soon: 1, t: "measure", blurb: "Retroversion, subluxation, wear pattern." }] },
      { id: "slap", name: "SLAP / biceps", desc: "Repair vs tenodesis by age and demand.",
        tools: [{ id: "s1", name: "Repair vs tenodesis guide", soon: 1, t: "risk", blurb: "Age, sport, tear type." }] },
    ],
  },
};

const KIND_LABEL = { risk: "Risk calculator", outcome: "Outcome predictor", measure: "Imaging measurement" };

/* ============================================================
   APP
   ============================================================ */
export default function App() {
  const [part, setPart] = useState("knee");
  const [condId, setCondId] = useState("acl");
  const [toolId, setToolId] = useState(null);

  const bodyData = TAXONOMY[part];
  const cond = useMemo(() => bodyData.conditions.find((c) => c.id === condId) || bodyData.conditions[0], [bodyData, condId]);
  const tool = cond.tools.find((t) => t.id === toolId) || null;

  const pickPart = (p) => { setPart(p); setCondId(TAXONOMY[p].conditions[0].id); setToolId(null); };
  const pickCond = (id) => { setCondId(id); setToolId(null); };

  return (
    <div className="pv-root">

      <header className="pv-head">
        <div className="pv-head-in">
          <Logo />
          <div>
            <div className="pv-title">PIVOT</div>
            <div className="pv-sub">Sports Medicine Decision Atlas · Knee &amp; Shoulder</div>
          </div>
          <span className="pv-badge">Evidence-graded · PubMed-linked</span>
        </div>
      </header>

      <div className="pv-parts">
        {Object.entries(TAXONOMY).map(([k, v]) => {
          const on = part === k; const M = v.Mark;
          return (
            <button key={k} className="pv-part" data-on={on} onClick={() => pickPart(k)} type="button">
              <M c={on ? "#0B6E6B" : "#5C6D74"} />
              <span style={{ textAlign: "left" }}>
                <b>{v.label}</b><span>{v.tagline}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="pv-grid">
        {/* condition spine */}
        <nav className="pv-index">
          <div className="pv-index-h">{bodyData.label} · conditions</div>
          {bodyData.conditions.map((c) => (
            <div key={c.id} className="pv-cond" data-on={c.id === condId}>
              <button className="pv-cond-b" onClick={() => pickCond(c.id)} type="button">
                <span>{c.name}</span>
                {c.built ? <small>LIVE</small> : <small style={{ color: "#B9C4C8" }}>SOON</small>}
              </button>
            </div>
          ))}
          <p className="pv-note">
            Structure: <b>body part → condition → procedure</b>. “SOON” nodes are scaffolded for
            the papers/PDFs you supply — each drops into the same instrument + citation frame.
          </p>
        </nav>

        {/* content */}
        <main>
          {!tool && (
            <>
              <div className="pv-crumb"><b>{bodyData.label}</b> › {cond.name}</div>
              <h2 className="pv-cond-title">{cond.name}</h2>
              <p className="pv-cond-desc">{cond.desc}</p>
              <div className="pv-tools">
                {cond.tools.map((t) => (
                  <button key={t.id} className="pv-tool" data-soon={!!t.soon} type="button"
                    onClick={() => !t.soon && t.comp && setToolId(t.id)}>
                    {t.soon && <span className="pv-soon">SOON</span>}
                    <span className="pv-kind" data-t={t.t}>{KIND_LABEL[t.t]}</span>
                    <h4>{t.name}</h4>
                    <p>{t.blurb}</p>
                  </button>
                ))}
              </div>
            </>
          )}

          {tool && tool.comp && (
            <>
              <button className="pv-back" onClick={() => setToolId(null)} type="button">← {cond.name}</button>
              <div className="pv-calc">
                <div className="pv-calc-h">
                  <span className="pv-kind" data-t={tool.t} style={{ display: "block", marginBottom: 4 }}>{KIND_LABEL[tool.t]}</span>
                  <h3>{tool.name}</h3>
                  <p>{tool.blurb}</p>
                </div>
                <tool.comp />
              </div>
            </>
          )}
        </main>
      </div>

      <p className="pv-disc">
        Decision support for clinicians — not a substitute for individual clinical judgement, and not patient-facing advice.
        Verify every threshold against the primary source and your imaging modality before applying it. Cut-offs shown reflect
        the cited literature; institutional protocols may differ.
      </p>
    </div>
  );
}
