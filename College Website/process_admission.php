<?php
require_once __DIR__ . '/config/db.php';

function sanitize_input($value) {
    return htmlspecialchars(trim($value), ENT_QUOTES, 'UTF-8');
}

$errors = [];
$submitted = false;
$student = [
    'student_name' => '',
    'roll_number'  => '',
    'email'        => '',
    'mobile'       => '',
    'course'       => '',
    'gender'       => ''
];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw_name   = trim($_POST['name'] ?? '');
    $raw_roll   = trim($_POST['roll_number'] ?? '');
    $raw_email  = trim($_POST['email'] ?? '');
    $raw_mobile = trim($_POST['mobile'] ?? '');
    $raw_course = trim($_POST['course'] ?? '');
    $raw_gender = trim($_POST['gender'] ?? '');

    // Server-side validation
    if ($raw_name === '' || strlen($raw_name) < 3) {
        $errors[] = 'Full Name is required (at least 3 characters).';
    }
    if ($raw_roll === '') {
        $errors[] = 'Roll Number is required.';
    }
    if (!filter_var($raw_email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Please enter a valid Email address.';
    }
    if (!preg_match('/^[0-9]{10}$/', $raw_mobile)) {
        $errors[] = 'Mobile Number must contain exactly 10 digits.';
    }
    if ($raw_course === '') {
        $errors[] = 'Please select a Course.';
    }
    if (!in_array($raw_gender, ['male', 'female', 'other'], true)) {
        $errors[] = 'Please select a valid Gender option.';
    }

    // Sanitize values for safe HTML output (prevents XSS)
    $student = [
        'student_name' => sanitize_input($raw_name),
        'roll_number'  => sanitize_input($raw_roll),
        'email'        => sanitize_input($raw_email),
        'mobile'       => sanitize_input($raw_mobile),
        'course'       => sanitize_input(strtoupper($raw_course)),
        'gender'       => sanitize_input(ucfirst($raw_gender))
    ];

    // Insert into MySQL using a prepared statement
    if (empty($errors)) {
        $stmt = $conn->prepare(
            'INSERT INTO admissions (student_name, roll_number, email, mobile, course, gender) VALUES (?, ?, ?, ?, ?, ?)'
        );

        if ($stmt) {
            $stmt->bind_param(
                'ssssss',
                $raw_name,
                $raw_roll,
                $raw_email,
                $raw_mobile,
                $raw_course,
                $raw_gender
            );

            if ($stmt->execute()) {
                $submitted = true;
            } else {
                $errors[] = 'Failed to save admission record: ' . sanitize_input($stmt->error);
            }
            $stmt->close();
        } else {
            $errors[] = 'Database prepare failed: ' . sanitize_input($conn->error);
        }
    }
} else {
    $errors[] = 'Please submit the form from the Admission page using POST.';
}
?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1200" />
    <title>GCET Jammu | Admission Submission</title>
    <link rel="stylesheet" href="css/style.css" />
  </head>

  <body>
    <header class="site-header">
      <div class="header-inner">
        <a href="index.html" class="brand-box">
          <img src="https://gcetj.ac.in/logo.jpg" alt="GCET Jammu Logo" class="brand-logo" />
          <div class="brand-text">
            <h1>Govt. College of Engineering and Technology, Jammu</h1>
            <p>(Autonomous College) &bull; Chak Bhalwal, Jammu, J&amp;K - 181122</p>
          </div>
        </a>
        <div class="header-actions">
          <button type="button" id="themeToggleBtn" class="theme-toggle-btn">Dark Mode</button>
        </div>
      </div>
    </header>

    <nav class="main-nav">
      <div class="nav-inner">
        <button type="button" id="mobileMenuBtn" class="mobile-menu-btn">Menu</button>
        <ul class="nav-links" id="mainNavLinks">
          <li><a href="index.html">Home</a></li>
          <li><a href="about.html">About</a></li>
          <li><a href="index.html#academics">Academics</a></li>
          <li><a href="admission.html" class="active">Admissions</a></li>
          <li class="dropdown">
            <a href="students.html" class="dropdown-toggle">Students &#9662;</a>
            <ul class="dropdown-menu">
              <li><a href="students.html">Student Information</a></li>
              <li><a href="login.html">Student Portal</a></li>
              <li><a href="admission.html">Admission Form</a></li>
              <li><a href="admin_admissions.php">Admin Admissions</a></li>
            </ul>
          </li>
          <li><a href="faculty.html">Faculty</a></li>
          <li><a href="gallery.html">Gallery</a></li>
          <li><a href="contact.html">Contact</a></li>
        </ul>
        <a href="login.html" class="nav-login-btn">Student Login</a>
      </div>
    </nav>

    <main>
      <section class="page-section container">
        <div class="section-header">
          <h2>Admission Form Status</h2>
          <p>Server-side PHP validation and MySQL database storage result.</p>
        </div>

        <div class="form-card">
          <?php if (!empty($errors)) : ?>
            <div class="alert alert-error">
              <strong>Submission Failed:</strong>
              <ul style="margin: 8px 0 0 18px; list-style: disc;">
                <?php foreach ($errors as $error) : ?>
                  <li><?php echo $error; ?></li>
                <?php endforeach; ?>
              </ul>
            </div>
            <a href="admission.html" class="btn btn-primary">Go Back to Admission Form</a>
          <?php elseif ($submitted) : ?>
            <div class="alert alert-success">
              Admission submitted successfully and saved to MySQL (<code>college_db.admissions</code>).
            </div>

            <div class="table-responsive" style="margin-bottom: 20px;">
              <table class="info-table">
                <tbody>
                  <tr><td>Student Name</td><td><?php echo $student['student_name']; ?></td></tr>
                  <tr><td>Roll Number</td><td><?php echo $student['roll_number']; ?></td></tr>
                  <tr><td>Email</td><td><?php echo $student['email']; ?></td></tr>
                  <tr><td>Mobile Number</td><td><?php echo $student['mobile']; ?></td></tr>
                  <tr><td>Course</td><td><?php echo $student['course']; ?></td></tr>
                  <tr><td>Gender</td><td><?php echo $student['gender']; ?></td></tr>
                </tbody>
              </table>
            </div>

            <div class="form-buttons">
              <a href="admin_admissions.php" class="btn btn-primary">View All Admissions (Admin)</a>
              <a href="admission.html" class="btn btn-secondary">Submit Another</a>
            </div>
          <?php endif; ?>
        </div>
      </section>
    </main>

    <button type="button" id="backToTopBtn" class="back-to-top" aria-label="Back to Top">&uarr;</button>

    <footer class="site-footer">
      <div class="footer-bottom">
        &copy; 2026 Government College of Engineering &amp; Technology, Jammu. All Rights Reserved.
      </div>
    </footer>

    <script src="js/script.js"></script>
  </body>
</html>
