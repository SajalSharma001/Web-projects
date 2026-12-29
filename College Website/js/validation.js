/* ==========================================================================
   GCET Jammu - Admission Form Validation (js/validation.js)
   Demonstrates: Form submit event, Regex, Field validation, Reset handling
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const admissionForm = document.getElementById("admissionForm");
  const statusBanner = document.getElementById("admissionFormStatus");
  const resetBtn = document.getElementById("resetAdmissionBtn");

  if (!admissionForm) return;

  const setError = (id, message) => {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  };

  const clearAllErrors = () => {
    const errorIds = [
      "nameError",
      "rollError",
      "emailError",
      "dobError",
      "mobileError",
      "genderError",
      "courseError",
      "addressError",
      "declarationError"
    ];
    errorIds.forEach((id) => setError(id, ""));
    if (statusBanner) {
      statusBanner.className = "alert hidden";
      statusBanner.textContent = "";
    }
  };

  admissionForm.addEventListener("submit", (event) => {
    clearAllErrors();

    let isValid = true;

    const fullName = document.getElementById("name").value.trim();
    const rollNumber = document.getElementById("roll_number").value.trim();
    const email = document.getElementById("email").value.trim();
    const dob = document.getElementById("dob").value;
    const mobile = document.getElementById("mobile").value.trim();
    const genderSelected = document.querySelector('input[name="gender"]:checked');
    const course = document.getElementById("course").value;
    const address = document.getElementById("address").value.trim();
    const declaration = document.getElementById("declaration").checked;

    if (fullName.length < 3) {
      setError("nameError", "Please enter your full name (at least 3 characters).");
      isValid = false;
    }

    if (rollNumber === "") {
      setError("rollError", "Please enter your roll number.");
      isValid = false;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      setError("emailError", "Please enter a valid email address.");
      isValid = false;
    }

    if (!dob) {
      setError("dobError", "Please select your date of birth.");
      isValid = false;
    }

    const mobilePattern = /^[0-9]{10}$/;
    if (!mobilePattern.test(mobile)) {
      setError("mobileError", "Mobile number must contain exactly 10 digits.");
      isValid = false;
    }

    if (!genderSelected) {
      setError("genderError", "Please select a gender option.");
      isValid = false;
    }

    if (course === "") {
      setError("courseError", "Please select an engineering course.");
      isValid = false;
    }

    if (address.length < 10) {
      setError("addressError", "Please enter your complete address (at least 10 characters).");
      isValid = false;
    }

    if (!declaration) {
      setError("declarationError", "Please confirm the declaration checkbox.");
      isValid = false;
    }

    if (!isValid) {
      event.preventDefault();
      statusBanner.textContent = "Please fix the highlighted errors before submitting.";
      statusBanner.className = "alert alert-error";
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      clearAllErrors();
    });
  }
});
