/* Client-side PDF generation via jsPDF UMD */
(function () {
  RIQ.buildPdf = function (data) {
    if (!window.jspdf) {
      window.location.href = "/api/report/" + (data.history_id || "");
      return;
    }
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const W = doc.internal.pageSize.getWidth();
    let y = 40;

    // Header band
    doc.setFillColor(124, 92, 255);
    doc.rect(0, 0, W, 70, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("RecruitIQ", 40, 38);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Resume Intelligence Report", 40, 56);
    doc.text(new Date().toLocaleString(), W - 200, 56);

    y = 100;
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold"); doc.setFontSize(16);
    doc.text("Candidate: " + (data.candidate || "—"), 40, y); y += 18;
    doc.setFont("helvetica", "normal"); doc.setFontSize(11);
    doc.text("File: " + (data.filename || "—"), 40, y); y += 14;
    if (data.job_title) { doc.text("Job: " + data.job_title, 40, y); y += 14; }
    doc.text("Experience: " + (data.experience_level || "—") + " (" + (data.years_experience || 0) + " yrs)", 40, y); y += 24;

    // Scores box
    const s = data.scores;
    doc.setFont("helvetica", "bold"); doc.setFontSize(13);
    doc.text("Scores", 40, y); y += 8;
    doc.setDrawColor(220); doc.line(40, y, W - 40, y); y += 16;
    const scoreLines = [
      ["Overall", s.overall + " (" + s.grade + ")"],
      ["ATS Match", s.ats],
      ["Skills", s.skill],
      ["Experience", s.experience],
      ["Education", s.education],
    ];
    doc.setFont("helvetica", "normal"); doc.setFontSize(11);
    scoreLines.forEach(([k, v]) => {
      doc.text(k, 50, y); doc.text(String(v), 200, y);
      // bar
      const pct = typeof v === "number" ? v : parseFloat(String(v)) || 0;
      doc.setFillColor(230, 230, 245); doc.rect(280, y - 9, 240, 8, "F");
      doc.setFillColor(124, 92, 255); doc.rect(280, y - 9, 240 * Math.min(100, pct) / 100, 8, "F");
      y += 18;
    });
    y += 8;

    function section(title) {
      if (y > 740) { doc.addPage(); y = 50; }
      doc.setFont("helvetica", "bold"); doc.setFontSize(13);
      doc.text(title, 40, y); y += 6;
      doc.setDrawColor(220); doc.line(40, y, W - 40, y); y += 16;
      doc.setFont("helvetica", "normal"); doc.setFontSize(11);
    }
    function bullets(arr) {
      arr.forEach(t => {
        const lines = doc.splitTextToSize("• " + t, W - 90);
        lines.forEach(l => {
          if (y > 780) { doc.addPage(); y = 50; }
          doc.text(l, 50, y); y += 14;
        });
      });
      y += 6;
    }

    section("Matched skills");
    const matched = flatten(data.skills_matched);
    bullets(matched.length ? matched : ["None matched."]);

    section("Missing skills");
    const missing = flatten(data.skills_missing);
    bullets(missing.length ? missing : ["No gaps detected."]);

    section("Skill gap intelligence");
    (data.skill_gap || []).forEach(g => {
      bullets([`${g.skill} — ${g.priority} priority · ${g.learning_time} · ${g.difficulty}`]);
    });
    if (!data.skill_gap || !data.skill_gap.length) bullets(["No gaps detected."]);

    section("Improvement plan");
    bullets(data.improvement_plan || []);

    section("Recommended roles");
    bullets(data.recommended_roles || []);

    doc.save("RecruitIQ_Report.pdf");
  };

  function flatten(dict) {
    const out = [];
    Object.entries(dict || {}).forEach(([cat, arr]) => arr.forEach(s => out.push(`${s}  (${cat})`)));
    return out;
  }
})();
