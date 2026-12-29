/* ==========================================================================
   GCET Jammu - Student Marks Calculator (js/calculator.js)
   Demonstrates: Operators, Conditionals, Range Validation (0-100), DOM output
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const calcForm = document.getElementById("marksCalculatorForm");
  const resultBox = document.getElementById("calculatorResult");
  const resetCalcBtn = document.getElementById("resetCalcBtn");

  if (!calcForm || !resultBox) return;

  const calculateGrade = (percentage) => {
    if (percentage >= 90) return "A+ (Outstanding)";
    if (percentage >= 80) return "A (Excellent)";
    if (percentage >= 70) return "B (Very Good)";
    if (percentage >= 60) return "C (Good)";
    if (percentage >= 50) return "D (Pass)";
    return "F (Needs Improvement)";
  };

  calcForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const inputIds = ["sub1", "sub2", "sub3", "sub4", "sub5"];
    const marks = [];

    for (const id of inputIds) {
      const rawValue = document.getElementById(id).value.trim();
      if (rawValue === "") {
        resultBox.textContent = "Please enter marks for all 5 subjects.";
        resultBox.className = "alert alert-error";
        return;
      }

      const num = Number(rawValue);
      if (Number.isNaN(num) || num < 0 || num > 100) {
        resultBox.textContent = "Each subject mark must be a number between 0 and 100.";
        resultBox.className = "alert alert-error";
        return;
      }
      marks.push(num);
    }

    const total = marks.reduce((sum, val) => sum + val, 0);
    const percentage = (total / 500) * 100;
    const grade = calculateGrade(percentage);

    resultBox.className = "alert alert-success";
    resultBox.innerHTML = `
      <strong>Calculated Result:</strong><br />
      Total Marks: <strong>${total} / 500</strong> &nbsp;|&nbsp;
      Percentage: <strong>${percentage.toFixed(2)}%</strong> &nbsp;|&nbsp;
      Grade: <strong>${grade}</strong>
    `;
  });

  if (resetCalcBtn) {
    resetCalcBtn.addEventListener("click", () => {
      resultBox.className = "alert hidden";
      resultBox.textContent = "";
    });
  }
});
