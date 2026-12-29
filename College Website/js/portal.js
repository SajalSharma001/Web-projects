
const createAvatarDataUri = (fullName) => {
  const parts = fullName.trim().split(/\s+/);
  const initials = parts.map((p) => p[0]).join("").slice(0, 2).toUpperCase() || "ST";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="130" height="130"><rect width="130" height="130" fill="#087F8C"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="Arial" font-size="44" font-weight="bold">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const getActiveStudent = () => {
  const raw = sessionStorage.getItem("loggedInStudent");
  if (!raw) {
    window.location.href = "login.html";
    return null;
  }

  const student = JSON.parse(raw);
  const savedOverrides = localStorage.getItem(`profileOverrides_${student.roll}`);
  if (savedOverrides) {
    return { ...student, ...JSON.parse(savedOverrides) };
  }
  return student;
};

const renderCoursesTable = (courses, semNumber) => {
  const tbody = document.getElementById("coursesTableBody");
  const totalCreditsCell = document.getElementById("totalCreditsCell");
  const totalMarksCell = document.getElementById("totalMarksCell");
  const heading = document.getElementById("coursesHeading");

  if (!tbody) return;
  if (heading) heading.textContent = `My Courses (Semester ${semNumber})`;

  let totalCredits = 0;
  let totalMarks = 0;
  tbody.innerHTML = "";

  courses.forEach((course, index) => {
    const adjustment = semNumber === "3" ? 0 : semNumber === "2" ? -2 : -4;
    const internal = Math.max(10, course.internal + adjustment);
    const external = Math.max(40, course.external + adjustment);
    const sum = internal + external;

    totalCredits += course.credits;
    totalMarks += sum;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${course.code}</td>
      <td>${course.name}</td>
      <td>${course.credits}</td>
      <td>${internal}</td>
      <td>${external}</td>
      <td><strong>${sum}</strong></td>
    `;
    tbody.appendChild(row);
  });

  if (totalCreditsCell) totalCreditsCell.textContent = String(totalCredits);
  if (totalMarksCell) totalMarksCell.textContent = String(totalMarks);
};

document.addEventListener("DOMContentLoaded", () => {
  const student = getActiveStudent();
  if (!student) return;

  const avatarUri = student.photoDataUrl || createAvatarDataUri(student.name);

  const topbarName = document.getElementById("topbarStudentName");
  const topbarRoll = document.getElementById("topbarStudentRoll");
  const topbarAvatar = document.getElementById("topbarAvatar");
  if (topbarName) topbarName.textContent = student.name;
  if (topbarRoll) topbarRoll.textContent = `Roll No. ${student.roll}`;
  if (topbarAvatar) topbarAvatar.src = avatarUri;

  const portalMenuToggle = document.getElementById("portalMenuToggle");
  const portalSidebar = document.getElementById("portalSidebar");
  if (portalMenuToggle && portalSidebar) {
    portalMenuToggle.addEventListener("click", () => {
      portalSidebar.classList.toggle("open");
    });
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      const confirmed = confirm("Are you sure you want to logout from the Student Portal?");
      if (confirmed) {
        sessionStorage.removeItem("loggedInStudent");
        window.location.href = "login.html";
      }
    });
  }

  // Dashboard Page
  const welcomeHeading = document.getElementById("welcomeHeading");
  if (welcomeHeading) {
    welcomeHeading.textContent = `Welcome, ${student.name}`;
    document.getElementById("welcomeSubtext").textContent =
      `Roll No: ${student.roll} | Branch: ${student.branch} | Semester: ${student.semester}`;

    const totalMarks = student.courses.reduce((acc, c) => acc + c.internal + c.external, 0);
    const avgPercent = (totalMarks / student.courses.length).toFixed(1);

    document.getElementById("kpiCourses").textContent = String(student.courses.length);
    document.getElementById("kpiAvgMarks").textContent = `${avgPercent}%`;
    document.getElementById("kpiSgpa").textContent = student.sgpa;
    document.getElementById("kpiAttendance").textContent = student.attendance;

    document.getElementById("dashName").textContent = student.name;
    document.getElementById("dashRoll").textContent = student.roll;
    document.getElementById("dashBranch").textContent = student.branch;
    document.getElementById("dashSemester").textContent = student.semester;
    document.getElementById("dashEmail").textContent = student.email;
    document.getElementById("dashPhone").textContent = student.phone;
  }

  // Profile Page
  const profFullName = document.getElementById("profFullName");
  if (profFullName) {
    document.getElementById("profilePhoto").src = avatarUri;
    document.getElementById("profileCardName").textContent = student.name;
    document.getElementById("profileCardRoll").textContent = student.roll;
    document.getElementById("profileCardBranch").textContent = student.branch;

    profFullName.textContent = student.name;
    document.getElementById("profRoll").textContent = student.roll;
    document.getElementById("profBranch").textContent = student.branch;
    document.getElementById("profSemester").textContent = student.semester;
    document.getElementById("profDob").textContent = student.dob;
    document.getElementById("profEmail").textContent = student.email;
    document.getElementById("profPhone").textContent = student.phone;
    document.getElementById("profAddress").textContent = student.address;
    document.getElementById("profAdmission").textContent = student.admissionDate;
    document.getElementById("profBlood").textContent = student.bloodGroup;

    const editBtn = document.getElementById("editProfileBtn");
    const editForm = document.getElementById("editProfileForm");
    const cancelBtn = document.getElementById("cancelEditProfileBtn");
    const statusMsg = document.getElementById("profileStatusMsg");
    const uploadDemoBtn = document.getElementById("uploadPhotoDemoBtn");
    const photoFileInput = document.getElementById("photoFileInput");

    if (editBtn && editForm) {
      editBtn.addEventListener("click", () => {
        document.getElementById("editName").value = student.name;
        document.getElementById("editRoll").value = student.roll;
        document.getElementById("editBranch").value = student.branch;
        document.getElementById("editSemester").value = student.semester;
        document.getElementById("editDob").value = student.dob;
        document.getElementById("editBlood").value = student.bloodGroup;
        document.getElementById("editEmail").value = student.email;
        document.getElementById("editPhone").value = student.phone;
        document.getElementById("editAddress").value = student.address;
        editForm.classList.toggle("hidden");
      });

      cancelBtn.addEventListener("click", () => {
        editForm.classList.add("hidden");
      });

      editForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const oldRoll = student.roll;
        const updated = {
          name: document.getElementById("editName").value.trim(),
          roll: document.getElementById("editRoll").value.trim(),
          branch: document.getElementById("editBranch").value.trim(),
          semester: document.getElementById("editSemester").value.trim(),
          dob: document.getElementById("editDob").value.trim(),
          bloodGroup: document.getElementById("editBlood").value.trim(),
          email: document.getElementById("editEmail").value.trim(),
          phone: document.getElementById("editPhone").value.trim(),
          address: document.getElementById("editAddress").value.trim(),
          photoDataUrl: student.photoDataUrl || ""
        };

        Object.assign(student, updated);
        sessionStorage.setItem("loggedInStudent", JSON.stringify(student));
        localStorage.removeItem(`profileOverrides_${oldRoll}`);
        localStorage.setItem(`profileOverrides_${updated.roll}`, JSON.stringify(updated));

        document.getElementById("profileCardName").textContent = updated.name;
        document.getElementById("profileCardRoll").textContent = updated.roll;
        document.getElementById("profileCardBranch").textContent = updated.branch;
        if (topbarName) topbarName.textContent = updated.name;
        if (topbarRoll) topbarRoll.textContent = `Roll No. ${updated.roll}`;

        profFullName.textContent = updated.name;
        document.getElementById("profRoll").textContent = updated.roll;
        document.getElementById("profBranch").textContent = updated.branch;
        document.getElementById("profSemester").textContent = updated.semester;
        document.getElementById("profDob").textContent = updated.dob;
        document.getElementById("profBlood").textContent = updated.bloodGroup;
        document.getElementById("profEmail").textContent = updated.email;
        document.getElementById("profPhone").textContent = updated.phone;
        document.getElementById("profAddress").textContent = updated.address;

        editForm.classList.add("hidden");
        statusMsg.textContent = "Profile updated and saved!";
        statusMsg.className = "alert alert-success";
      });
    }

    if (uploadDemoBtn && photoFileInput && statusMsg) {
      uploadDemoBtn.addEventListener("click", () => {
        photoFileInput.click();
      });

      photoFileInput.addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = reader.result;
          student.photoDataUrl = dataUrl;
          document.getElementById("profilePhoto").src = dataUrl;
          if (topbarAvatar) topbarAvatar.src = dataUrl;

          sessionStorage.setItem("loggedInStudent", JSON.stringify(student));
          const existing = JSON.parse(localStorage.getItem(`profileOverrides_${student.roll}`) || "{}");
          existing.photoDataUrl = dataUrl;
          localStorage.setItem(`profileOverrides_${student.roll}`, JSON.stringify(existing));

          statusMsg.textContent = "Profile photo updated and saved!";
          statusMsg.className = "alert alert-success";
        };
        reader.readAsDataURL(file);
      });
    }
  }

  // Courses Page
  const semesterSelect = document.getElementById("semesterSelect");
  if (semesterSelect) {
    renderCoursesTable(student.courses, semesterSelect.value);
    semesterSelect.addEventListener("change", () => {
      renderCoursesTable(student.courses, semesterSelect.value);
    });
  }

  // Results Page
  const resultsContainer = document.getElementById("semesterResultsContainer");
  if (resultsContainer) {
    resultsContainer.innerHTML = "";
    student.semesterResults.forEach((res) => {
      const rowCard = document.createElement("div");
      rowCard.className = "result-row-card";
      rowCard.innerHTML = `
        <div>
          <strong style="font-size: 16px; color: var(--primary-navy);">${res.semester}</strong>
          <div style="font-size: 14px; color: var(--text-secondary); margin-top: 2px;">
            SGPA: <strong>${res.sgpa}</strong> &nbsp;|&nbsp; Percentage: <strong>${res.percentage}</strong>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 12px;">
          <span class="badge-pass">${res.status}</span>
          <button type="button" class="btn btn-primary view-details-btn">View Details</button>
        </div>
      `;

      rowCard.querySelector(".view-details-btn").addEventListener("click", () => {
        const detailsBox = document.getElementById("resultDetailsBox");
        detailsBox.innerHTML = `<strong>${res.semester} Details (${student.name}):</strong> ${res.details}`;
        detailsBox.classList.remove("hidden");
      });

      resultsContainer.appendChild(rowCard);
    });

    document.getElementById("resTotalSemesters").textContent = String(student.semesterResults.length);
    document.getElementById("resCurrentCgpa").textContent = student.cgpa;
    document.getElementById("resOverallPercent").textContent = student.overallPercent;
  }
});
