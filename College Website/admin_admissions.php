<?php
require_once __DIR__ . '/config/db.php';

function clean_text($value) {
    return htmlspecialchars(trim((string) $value), ENT_QUOTES, 'UTF-8');
}

$status_msg = '';
$status_type = '';

// =========================================================================
// PART 1: ADMISSIONS CRUD (admissions table)
// =========================================================================
if (isset($_GET['delete_id']) && ctype_digit($_GET['delete_id'])) {
    $delete_id = (int) $_GET['delete_id'];
    $stmt = $conn->prepare('DELETE FROM admissions WHERE id = ?');
    if ($stmt) {
        $stmt->bind_param('i', $delete_id);
        if ($stmt->execute()) {
            $status_msg = 'Admission record deleted successfully.';
            $status_type = 'success';
        }
        $stmt->close();
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['update_id'])) {
    $update_id  = (int) $_POST['update_id'];
    $raw_name   = trim($_POST['student_name'] ?? '');
    $raw_roll   = trim($_POST['roll_number'] ?? '');
    $raw_email  = trim($_POST['email'] ?? '');
    $raw_mobile = trim($_POST['mobile'] ?? '');
    $raw_course = trim($_POST['course'] ?? '');
    $raw_gender = trim($_POST['gender'] ?? '');

    if (
        $raw_name === '' ||
        $raw_roll === '' ||
        !filter_var($raw_email, FILTER_VALIDATE_EMAIL) ||
        !preg_match('/^[0-9]{10}$/', $raw_mobile) ||
        $raw_course === '' ||
        !in_array($raw_gender, ['male', 'female', 'other'], true)
    ) {
        $status_msg = 'Invalid admission input: check all fields, email, and 10-digit mobile number.';
        $status_type = 'error';
    } else {
        $stmt = $conn->prepare(
            'UPDATE admissions SET student_name = ?, roll_number = ?, email = ?, mobile = ?, course = ?, gender = ? WHERE id = ?'
        );
        if ($stmt) {
            $stmt->bind_param('ssssssi', $raw_name, $raw_roll, $raw_email, $raw_mobile, $raw_course, $raw_gender, $update_id);
            if ($stmt->execute()) {
                $status_msg = 'Student admission record updated successfully.';
                $status_type = 'success';
            }
            $stmt->close();
        }
    }
}

$edit_record = null;
if (isset($_GET['edit_id']) && ctype_digit($_GET['edit_id'])) {
    $edit_id = (int) $_GET['edit_id'];
    $stmt = $conn->prepare('SELECT id, student_name, roll_number, email, mobile, course, gender FROM admissions WHERE id = ?');
    if ($stmt) {
        $stmt->bind_param('i', $edit_id);
        $stmt->execute();
        $edit_record = $stmt->get_result()->fetch_assoc();
        $stmt->close();
    }
}

// =========================================================================
// PART 2: STUDENT MARKS, SUBJECTS & CGPA CRUD (student_records table)
// =========================================================================
if (isset($_GET['delete_mark_id']) && ctype_digit($_GET['delete_mark_id'])) {
    $del_mark_id = (int) $_GET['delete_mark_id'];
    $stmt = $conn->prepare('DELETE FROM student_records WHERE id = ?');
    if ($stmt) {
        $stmt->bind_param('i', $del_mark_id);
        if ($stmt->execute()) {
            $status_msg = 'Student subject/marks record deleted successfully.';
            $status_type = 'success';
        }
        $stmt->close();
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['save_mark_record'])) {
    $mark_id     = isset($_POST['mark_id']) && ctype_digit($_POST['mark_id']) ? (int) $_POST['mark_id'] : 0;
    $roll_no     = trim($_POST['mark_roll'] ?? '');
    $stu_name    = trim($_POST['mark_name'] ?? '');
    $branch      = trim($_POST['mark_branch'] ?? '');
    $semester    = trim($_POST['mark_semester'] ?? '');
    $sub_code    = trim($_POST['subject_code'] ?? '');
    $sub_name    = trim($_POST['subject_name'] ?? '');
    $internal    = (int) ($_POST['internal_marks'] ?? 0);
    $external    = (int) ($_POST['external_marks'] ?? 0);
    $total       = $internal + $external;
    $cgpa        = (float) ($_POST['cgpa'] ?? 0);
    $attendance  = trim($_POST['attendance'] ?? '90%');

    if ($roll_no === '' || $stu_name === '' || $sub_code === '' || $sub_name === '') {
        $status_msg = 'Please fill Roll Number, Student Name, Subject Code, and Subject Name.';
        $status_type = 'error';
    } elseif ($internal < 0 || $internal > 100 || $external < 0 || $external > 100) {
        $status_msg = 'Internal and External marks must be between 0 and 100.';
        $status_type = 'error';
    } else {
        if ($mark_id > 0) {
            $stmt = $conn->prepare(
                'UPDATE student_records SET roll_number=?, student_name=?, branch=?, semester=?, subject_code=?, subject_name=?, internal_marks=?, external_marks=?, total_marks=?, cgpa=?, attendance=? WHERE id=?'
            );
            if ($stmt) {
                $stmt->bind_param(
                    'ssssssiiidsi',
                    $roll_no, $stu_name, $branch, $semester, $sub_code, $sub_name,
                    $internal, $external, $total, $cgpa, $attendance, $mark_id
                );
                if ($stmt->execute()) {
                    $status_msg = 'Student marks, subject & CGPA updated successfully.';
                    $status_type = 'success';
                }
                $stmt->close();
            }
        } else {
            $stmt = $conn->prepare(
                'INSERT INTO student_records (roll_number, student_name, branch, semester, subject_code, subject_name, internal_marks, external_marks, total_marks, cgpa, attendance) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            if ($stmt) {
                $stmt->bind_param(
                    'ssssssiiids',
                    $roll_no, $stu_name, $branch, $semester, $sub_code, $sub_name,
                    $internal, $external, $total, $cgpa, $attendance
                );
                if ($stmt->execute()) {
                    $status_msg = 'New student subject/marks record added to database.';
                    $status_type = 'success';
                }
                $stmt->close();
            }
        }
    }
}

$edit_mark = null;
if (isset($_GET['edit_mark_id']) && ctype_digit($_GET['edit_mark_id'])) {
    $edit_mark_id = (int) $_GET['edit_mark_id'];
    $stmt = $conn->prepare('SELECT * FROM student_records WHERE id = ?');
    if ($stmt) {
        $stmt->bind_param('i', $edit_mark_id);
        $stmt->execute();
        $edit_mark = $stmt->get_result()->fetch_assoc();
        $stmt->close();
    }
}

$records = [];
$res = $conn->query('SELECT id, student_name, roll_number, email, mobile, course, gender FROM admissions ORDER BY id DESC');
if ($res) {
    while ($row = $res->fetch_assoc()) {
        $records[] = $row;
    }
}

$mark_records = [];
$res_marks = $conn->query('SELECT * FROM student_records ORDER BY id DESC');
if ($res_marks) {
    while ($row = $res_marks->fetch_assoc()) {
        $mark_records[] = $row;
    }
}
?>
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1200" />
    <title>GCET Jammu | Admin Management</title>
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
        <ul class="nav-links" id="mainNavLinks">
          <li><a href="index.html">Home</a></li>
          <li><a href="about.html">About</a></li>
          <li><a href="index.html#academics">Academics</a></li>
          <li><a href="admission.html">Admissions</a></li>
          <li><a href="students.html">Students</a></li>
          <li><a href="faculty.html">Faculty</a></li>
          <li><a href="gallery.html">Gallery</a></li>
          <li><a href="admin_admissions.php" class="active">Admin Panel</a></li>
        </ul>
        <a href="login.html" class="nav-login-btn">Student Login</a>
      </div>
    </nav>

    <main>
      <section class="page-section container">
        <div class="section-header">
          <h2>Admin &ndash; Database Management</h2>
          <p>Manage student admissions, subjects, marks, CGPA, and attendance in MySQL (<code>college_db</code>).</p>
        </div>

        <?php if ($status_msg !== '') : ?>
          <div class="alert <?php echo $status_type === 'success' ? 'alert-success' : 'alert-error'; ?>">
            <?php echo clean_text($status_msg); ?>
          </div>
        <?php endif; ?>

        <?php if ($edit_record) : ?>
          <div class="form-card" style="margin-bottom: 28px;">
            <h3 style="margin-bottom: 16px; color: var(--primary-navy);">
              Edit Admission Record (#<?php echo (int) $edit_record['id']; ?>)
            </h3>
            <form action="admin_admissions.php" method="POST">
              <input type="hidden" name="update_id" value="<?php echo (int) $edit_record['id']; ?>" />
              <div class="cards-grid-2">
                <div class="form-group">
                  <label for="student_name">Student Name</label>
                  <input type="text" id="student_name" name="student_name" class="form-control" value="<?php echo clean_text($edit_record['student_name']); ?>" required />
                </div>
                <div class="form-group">
                  <label for="roll_number">Roll Number</label>
                  <input type="text" id="roll_number" name="roll_number" class="form-control" value="<?php echo clean_text($edit_record['roll_number']); ?>" required />
                </div>
                <div class="form-group">
                  <label for="email">Email</label>
                  <input type="email" id="email" name="email" class="form-control" value="<?php echo clean_text($edit_record['email']); ?>" required />
                </div>
                <div class="form-group">
                  <label for="mobile">Mobile Number</label>
                  <input type="tel" id="mobile" name="mobile" class="form-control" value="<?php echo clean_text($edit_record['mobile']); ?>" required />
                </div>
                <div class="form-group">
                  <label for="course">Course</label>
                  <select id="course" name="course" class="form-control" required>
                    <?php
                      $courses = [
                          'cse'        => 'Computer Science & Engineering',
                          'ece'        => 'Electronics & Communication Engineering',
                          'civil'      => 'Civil Engineering',
                          'mechanical' => 'Mechanical Engineering',
                          'electrical' => 'Electrical Engineering'
                      ];
                      foreach ($courses as $code => $label) :
                          $selected = ($edit_record['course'] === $code) ? 'selected' : '';
                    ?>
                      <option value="<?php echo $code; ?>" <?php echo $selected; ?>><?php echo $label; ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>
                <div class="form-group">
                  <label for="gender">Gender</label>
                  <select id="gender" name="gender" class="form-control" required>
                    <option value="male" <?php echo $edit_record['gender'] === 'male' ? 'selected' : ''; ?>>Male</option>
                    <option value="female" <?php echo $edit_record['gender'] === 'female' ? 'selected' : ''; ?>>Female</option>
                    <option value="other" <?php echo $edit_record['gender'] === 'other' ? 'selected' : ''; ?>>Other</option>
                  </select>
                </div>
              </div>
              <div class="form-buttons">
                <button type="submit" class="btn btn-primary">Save Changes</button>
                <a href="admin_admissions.php" class="btn btn-secondary">Cancel</a>
              </div>
            </form>
          </div>
        <?php endif; ?>

        <!-- Admissions Table -->
        <div class="card" style="margin-bottom: 32px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 12px;">
            <h3>Student Admissions (<?php echo count($records); ?>)</h3>
            <a href="admission.html" class="btn btn-primary">+ Add New Admission</a>
          </div>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Student Name</th>
                  <th>Roll Number</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Course</th>
                  <th>Gender</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <?php if (empty($records)) : ?>
                  <tr><td colspan="8" style="text-align: center; color: var(--text-secondary);">No admission records found.</td></tr>
                <?php else : ?>
                  <?php foreach ($records as $row) : ?>
                    <tr>
                      <td><?php echo (int) $row['id']; ?></td>
                      <td><?php echo clean_text($row['student_name']); ?></td>
                      <td><?php echo clean_text($row['roll_number']); ?></td>
                      <td><?php echo clean_text($row['email']); ?></td>
                      <td><?php echo clean_text($row['mobile']); ?></td>
                      <td><?php echo clean_text(strtoupper($row['course'])); ?></td>
                      <td><?php echo clean_text(ucfirst($row['gender'])); ?></td>
                      <td style="white-space: nowrap;">
                        <a href="admin_admissions.php?edit_id=<?php echo (int) $row['id']; ?>" class="btn btn-secondary" style="padding: 5px 12px; font-size: 12.5px;">Edit</a>
                        <a href="admin_admissions.php?delete_id=<?php echo (int) $row['id']; ?>" class="btn" style="padding: 5px 12px; font-size: 12.5px; background-color: #DC2626; color: #FFFFFF;" onclick="return confirm('Are you sure you want to delete this admission record?');">Delete</a>
                      </td>
                    </tr>
                  <?php endforeach; ?>
                <?php endif; ?>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Student Marks, Subjects & CGPA Form (Add or Edit) -->
        <div class="card" style="margin-bottom: 24px;" id="marks-admin">
          <h3 style="margin-bottom: 14px;">
            <?php echo $edit_mark ? 'Edit Student Marks / Subject / CGPA (#' . (int) $edit_mark['id'] . ')' : 'Add Student Marks, Subject & CGPA'; ?>
          </h3>
          <form action="admin_admissions.php#marks-admin" method="POST">
            <input type="hidden" name="save_mark_record" value="1" />
            <?php if ($edit_mark) : ?>
              <input type="hidden" name="mark_id" value="<?php echo (int) $edit_mark['id']; ?>" />
            <?php endif; ?>

            <div class="cards-grid-3">
              <div class="form-group">
                <label for="mark_roll">Roll Number *</label>
                <input type="text" id="mark_roll" name="mark_roll" class="form-control" value="<?php echo clean_text($edit_mark['roll_number'] ?? ''); ?>" placeholder="e.g. CS101" required />
              </div>
              <div class="form-group">
                <label for="mark_name">Student Name *</label>
                <input type="text" id="mark_name" name="mark_name" class="form-control" value="<?php echo clean_text($edit_mark['student_name'] ?? ''); ?>" placeholder="e.g. Aarav Sharma" required />
              </div>
              <div class="form-group">
                <label for="mark_branch">Branch *</label>
                <input type="text" id="mark_branch" name="mark_branch" class="form-control" value="<?php echo clean_text($edit_mark['branch'] ?? 'Computer Science & Engineering'); ?>" required />
              </div>
              <div class="form-group">
                <label for="mark_semester">Semester *</label>
                <input type="text" id="mark_semester" name="mark_semester" class="form-control" value="<?php echo clean_text($edit_mark['semester'] ?? '3rd'); ?>" required />
              </div>
              <div class="form-group">
                <label for="subject_code">Subject Code *</label>
                <input type="text" id="subject_code" name="subject_code" class="form-control" value="<?php echo clean_text($edit_mark['subject_code'] ?? ''); ?>" placeholder="e.g. BCS305" required />
              </div>
              <div class="form-group">
                <label for="subject_name">Subject Name *</label>
                <input type="text" id="subject_name" name="subject_name" class="form-control" value="<?php echo clean_text($edit_mark['subject_name'] ?? ''); ?>" placeholder="e.g. Web Technology" required />
              </div>
              <div class="form-group">
                <label for="internal_marks">Internal Marks *</label>
                <input type="number" id="internal_marks" name="internal_marks" class="form-control" min="0" max="100" value="<?php echo clean_text($edit_mark['internal_marks'] ?? '0'); ?>" required />
              </div>
              <div class="form-group">
                <label for="external_marks">External Marks *</label>
                <input type="number" id="external_marks" name="external_marks" class="form-control" min="0" max="100" value="<?php echo clean_text($edit_mark['external_marks'] ?? '0'); ?>" required />
              </div>
              <div class="form-group">
                <label for="cgpa">CGPA *</label>
                <input type="number" step="0.01" id="cgpa" name="cgpa" class="form-control" min="0" max="10" value="<?php echo clean_text($edit_mark['cgpa'] ?? '8.00'); ?>" required />
              </div>
              <div class="form-group">
                <label for="attendance">Attendance *</label>
                <input type="text" id="attendance" name="attendance" class="form-control" value="<?php echo clean_text($edit_mark['attendance'] ?? '92%'); ?>" required />
              </div>
            </div>

            <div class="form-buttons">
              <button type="submit" class="btn btn-primary"><?php echo $edit_mark ? 'Update Record' : 'Add Record'; ?></button>
              <?php if ($edit_mark) : ?>
                <a href="admin_admissions.php#marks-admin" class="btn btn-secondary">Cancel Edit</a>
              <?php endif; ?>
            </div>
          </form>
        </div>

        <!-- Student Marks, Subjects & CGPA Table -->
        <div class="card">
          <h3 style="margin-bottom: 16px;">Student Marks, Subjects &amp; CGPA Records (<?php echo count($mark_records); ?>)</h3>
          <div class="table-responsive">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Roll No.</th>
                  <th>Student Name</th>
                  <th>Sem</th>
                  <th>Code</th>
                  <th>Subject</th>
                  <th>Internal</th>
                  <th>External</th>
                  <th>Total</th>
                  <th>CGPA</th>
                  <th>Attendance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <?php if (empty($mark_records)) : ?>
                  <tr><td colspan="11" style="text-align: center; color: var(--text-secondary);">No student marks records found.</td></tr>
                <?php else : ?>
                  <?php foreach ($mark_records as $m) : ?>
                    <tr>
                      <td><?php echo clean_text($m['roll_number']); ?></td>
                      <td><?php echo clean_text($m['student_name']); ?></td>
                      <td><?php echo clean_text($m['semester']); ?></td>
                      <td><?php echo clean_text($m['subject_code']); ?></td>
                      <td><?php echo clean_text($m['subject_name']); ?></td>
                      <td><?php echo (int) $m['internal_marks']; ?></td>
                      <td><?php echo (int) $m['external_marks']; ?></td>
                      <td><strong><?php echo (int) $m['total_marks']; ?></strong></td>
                      <td><strong><?php echo clean_text($m['cgpa']); ?></strong></td>
                      <td><?php echo clean_text($m['attendance']); ?></td>
                      <td style="white-space: nowrap;">
                        <a href="admin_admissions.php?edit_mark_id=<?php echo (int) $m['id']; ?>#marks-admin" class="btn btn-secondary" style="padding: 5px 12px; font-size: 12.5px;">Edit</a>
                        <a href="admin_admissions.php?delete_mark_id=<?php echo (int) $m['id']; ?>#marks-admin" class="btn" style="padding: 5px 12px; font-size: 12.5px; background-color: #DC2626; color: #FFFFFF;" onclick="return confirm('Delete this subject/marks record?');">Delete</a>
                      </td>
                    </tr>
                  <?php endforeach; ?>
                <?php endif; ?>
              </tbody>
            </table>
          </div>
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
