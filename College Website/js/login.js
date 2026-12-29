/* ==========================================================================
   GCET Jammu - Student Login Logic (js/login.js)
   Demonstrates: Arrays of Objects, Events, Operators, sessionStorage, Redirect
   ========================================================================== */

const students = [
  {
    roll: "CS101",
    password: "12345",
    name: "Aarav Sharma",
    branch: "Computer Science & Engineering",
    shortBranch: "CSE",
    semester: "3rd",
    dob: "14 March 2005",
    email: "aarav.cs101@gcetjammu.ac.in",
    phone: "+91 9876543210",
    address: "Akhnoor, Jammu, J&K",
    admissionDate: "2024",
    bloodGroup: "B+",
    attendance: "92%",
    sgpa: "8.2",
    cgpa: "7.90",
    overallPercent: "76.3%",
    courses: [
      { code: "BCS301", name: "Data Structures and Algorithms", credits: 4, internal: 18, external: 62 },
      { code: "BCS302", name: "Computer Organization", credits: 4, internal: 16, external: 58 },
      { code: "BCS303", name: "Operating Systems", credits: 4, internal: 17, external: 65 },
      { code: "BCS304", name: "Database Management Systems", credits: 4, internal: 19, external: 60 },
      { code: "BCS305", name: "Web Technology", credits: 3, internal: 18, external: 67 },
      { code: "BCS306", name: "Mathematics-III", credits: 4, internal: 15, external: 55 }
    ],
    semesterResults: [
      { semester: "3rd Semester", sgpa: "8.2", percentage: "78.5%", status: "Pass", details: "All 6 subjects cleared with distinction in Web Technology (85/100)." },
      { semester: "2nd Semester", sgpa: "7.9", percentage: "76.3%", status: "Pass", details: "All 6 subjects cleared. Top score in C Programming (84/100)." },
      { semester: "1st Semester", sgpa: "7.6", percentage: "74.1%", status: "Pass", details: "All 6 subjects cleared. Strong performance in Engineering Mathematics." }
    ]
  },
  {
    roll: "CS102",
    password: "23456",
    name: "Riya Gupta",
    branch: "Computer Science & Engineering",
    shortBranch: "CSE",
    semester: "3rd",
    dob: "22 July 2005",
    email: "riya.cs102@gcetjammu.ac.in",
    phone: "+91 9812345678",
    address: "Gandhi Nagar, Jammu, J&K",
    admissionDate: "2024",
    bloodGroup: "O+",
    attendance: "95%",
    sgpa: "8.7",
    cgpa: "8.45",
    overallPercent: "82.4%",
    courses: [
      { code: "BCS301", name: "Data Structures and Algorithms", credits: 4, internal: 19, external: 68 },
      { code: "BCS302", name: "Computer Organization", credits: 4, internal: 18, external: 64 },
      { code: "BCS303", name: "Operating Systems", credits: 4, internal: 19, external: 66 },
      { code: "BCS304", name: "Database Management Systems", credits: 4, internal: 18, external: 65 },
      { code: "BCS305", name: "Web Technology", credits: 3, internal: 20, external: 70 },
      { code: "BCS306", name: "Mathematics-III", credits: 4, internal: 17, external: 61 }
    ],
    semesterResults: [
      { semester: "3rd Semester", sgpa: "8.7", percentage: "84.2%", status: "Pass", details: "Merit List candidate. 90/100 in Web Technology." },
      { semester: "2nd Semester", sgpa: "8.4", percentage: "81.9%", status: "Pass", details: "All subjects cleared in first attempt." },
      { semester: "1st Semester", sgpa: "8.2", percentage: "81.0%", status: "Pass", details: "All subjects cleared in first attempt." }
    ]
  },
  {
    roll: "IT103",
    password: "34567",
    name: "Kabir Singh",
    branch: "Information Technology",
    shortBranch: "IT",
    semester: "3rd",
    dob: "09 November 2004",
    email: "kabir.it103@gcetjammu.ac.in",
    phone: "+91 9797654321",
    address: "Trikuta Nagar, Jammu, J&K",
    admissionDate: "2024",
    bloodGroup: "A+",
    attendance: "88%",
    sgpa: "7.8",
    cgpa: "7.55",
    overallPercent: "73.8%",
    courses: [
      { code: "BIT301", name: "Object Oriented Programming", credits: 4, internal: 16, external: 59 },
      { code: "BIT302", name: "Computer Networks", credits: 4, internal: 17, external: 61 },
      { code: "BIT303", name: "Operating Systems", credits: 4, internal: 15, external: 58 },
      { code: "BIT304", name: "Database Systems", credits: 4, internal: 17, external: 60 },
      { code: "BIT305", name: "Web Technology", credits: 3, internal: 18, external: 64 },
      { code: "BIT306", name: "Discrete Mathematics", credits: 4, internal: 14, external: 54 }
    ],
    semesterResults: [
      { semester: "3rd Semester", sgpa: "7.8", percentage: "75.4%", status: "Pass", details: "All 6 IT subjects cleared successfully." },
      { semester: "2nd Semester", sgpa: "7.5", percentage: "73.2%", status: "Pass", details: "Cleared all core and lab courses." },
      { semester: "1st Semester", sgpa: "7.3", percentage: "72.8%", status: "Pass", details: "Cleared all foundation engineering subjects." }
    ]
  }
];

const formatDisplayName = (input) => {
  const base = input.includes("@") ? input.split("@")[0] : input;
  return base
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
};

const buildGuestStudent = (usernameInput) => {
  const cleanName = formatDisplayName(usernameInput);
  const cleanHandle = usernameInput.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "student";
  const rollLabel = /\d/.test(usernameInput) ? usernameInput.toUpperCase() : "22CSE101";

  return {
    ...students[0],
    roll: rollLabel,
    name: cleanName,
    email: usernameInput.includes("@") ? usernameInput : `${cleanHandle}@gcetjammu.ac.in`
  };
};

const showLoginMessage = (text, type) => {
  const msgBox = document.getElementById("loginMessage");
  if (!msgBox) return;
  msgBox.textContent = text;
  msgBox.className = `alert ${type === "success" ? "alert-success" : "alert-error"}`;
};

const handleStudentLogin = () => {
  const usernameInput = document.getElementById("username").value.trim();
  const passwordInput = document.getElementById("password").value.trim();

  if (usernameInput === "" || passwordInput === "") {
    showLoginMessage("Please enter both Roll Number / Name and Password.", "error");
    return;
  }

  // Match predefined student first; otherwise create a demo session for the entered name/roll
  const predefined = students.find(
    (s) =>
      (s.roll.toLowerCase() === usernameInput.toLowerCase() ||
        s.email.toLowerCase() === usernameInput.toLowerCase() ||
        s.name.toLowerCase() === usernameInput.toLowerCase()) &&
      s.password === passwordInput
  );

  const activeStudent = predefined || buildGuestStudent(usernameInput);

  sessionStorage.setItem("loggedInStudent", JSON.stringify(activeStudent));

  const rememberBox = document.getElementById("rememberMe");
  if (rememberBox && rememberBox.checked) {
    localStorage.setItem("rememberedRoll", usernameInput);
  } else {
    localStorage.removeItem("rememberedRoll");
  }

  window.location.href = "student-portal.html";
};

document.addEventListener("DOMContentLoaded", () => {
  const loginBtn = document.getElementById("loginBtn");
  const passwordField = document.getElementById("password");
  const togglePasswordBtn = document.getElementById("togglePasswordBtn");
  const forgotLink = document.getElementById("forgotPasswordLink");
  const collegeEmailBtn = document.getElementById("collegeEmailBtn");

  const savedRoll = localStorage.getItem("rememberedRoll");
  if (savedRoll) {
    document.getElementById("username").value = savedRoll;
    const rememberBox = document.getElementById("rememberMe");
    if (rememberBox) rememberBox.checked = true;
  }

  if (loginBtn) {
    loginBtn.addEventListener("click", handleStudentLogin);
  }

  if (passwordField) {
    passwordField.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        handleStudentLogin();
      }
    });
  }

  if (togglePasswordBtn && passwordField) {
    togglePasswordBtn.addEventListener("click", () => {
      const isPassword = passwordField.type === "password";
      passwordField.type = isPassword ? "text" : "password";
      togglePasswordBtn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
    });
  }

  if (forgotLink) {
    forgotLink.addEventListener("click", (event) => {
      event.preventDefault();
      showLoginMessage("Demo Mode: Enter your name or roll number with any password to sign in.", "success");
    });
  }

  if (collegeEmailBtn) {
    collegeEmailBtn.addEventListener("click", () => {
      document.getElementById("username").focus();
      showLoginMessage("Enter your college email (e.g. name@gcetjammu.ac.in) and password above.", "success");
    });
  }
});
