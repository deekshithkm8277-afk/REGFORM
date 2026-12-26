<?php
/**
 * Online Application Form - Server-Side Handler
 * Sanitizes, validates, and returns a styled HTML confirmation card.
 */

header('Content-Type: text/html; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo '<strong>Method Not Allowed (HTTP 405):</strong> Please submit the form using POST.';
    exit;
}

/**
 * Helper to sanitize strings for safe HTML output.
 */
function sanitize(string $value): string
{
    return htmlspecialchars(trim($value), ENT_QUOTES, 'UTF-8');
}

/**
 * Safely read a scalar string field from $_POST.
 */
function getPostString(string $key): string
{
    if (!isset($_POST[$key]) || is_array($_POST[$key])) {
        return '';
    }
    return (string) $_POST[$key];
}

try {
    // Collect raw inputs
    $rawFullName = getPostString('full_name');
    $rawEmail    = getPostString('email');
    $rawPhone    = getPostString('phone');
    $rawDob      = getPostString('dob');
    $rawGender   = getPostString('gender');
    $rawAddress  = getPostString('address');
    $rawCourse   = getPostString('course');
    $rawSkills   = $_POST['skills'] ?? [];
    $rawTerms    = getPostString('terms');

$errors = [];

// 1. Validate Full Name
$fullName = trim($rawFullName);
if (strlen($fullName) < 2) {
    $errors[] = 'Full Name must be at least 2 characters long.';
}

// 2. Validate Email
$email = trim($rawEmail);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Please provide a valid Email Address.';
}

// 3. Validate Phone Number (10 digits)
$phoneDigits = preg_replace('/\D+/', '', $rawPhone);
if (!preg_match('/^\d{10}$/', $phoneDigits)) {
    $errors[] = 'Phone Number must contain exactly 10 digits.';
}

// 4. Validate Date of Birth
$dob = trim($rawDob);
$dobDate = DateTime::createFromFormat('Y-m-d', $dob);
$today = new DateTime('today');
if (!$dobDate || $dobDate->format('Y-m-d') !== $dob || $dobDate > $today) {
    $errors[] = 'Please provide a valid Date of Birth in the past.';
}

// 5. Validate Gender
$allowedGenders = ['Male', 'Female', 'Other'];
$gender = trim($rawGender);
if (!in_array($gender, $allowedGenders, true)) {
    $errors[] = 'Please select a valid Gender option.';
}

// 6. Validate Address
$address = trim($rawAddress);
if (strlen($address) < 5) {
    $errors[] = 'Residential Address must be at least 5 characters long.';
}

// 7. Validate Course / Department / Position
$course = trim($rawCourse);
if ($course === '') {
    $errors[] = 'Please select a Course, Department, or Position.';
}

// 8. Validate Terms & Conditions
if ($rawTerms !== '1') {
    $errors[] = 'You must agree to the Terms & Conditions.';
}

// Return 422 with formatted error list if validation fails
if (!empty($errors)) {
    http_response_code(422);
    echo '<strong>Please fix the following errors:</strong><ul>';
    foreach ($errors as $error) {
        echo '<li>' . sanitize($error) . '</li>';
    }
    echo '</ul>';
    exit;
}

// Sanitize all validated fields for safe HTML output
$safeFullName = sanitize($fullName);
$safeEmail    = sanitize($email);
$safePhone    = sanitize($phoneDigits);
$safeDob      = sanitize($dobDate->format('F j, Y'));
$safeGender   = sanitize($gender);
$safeAddress  = nl2br(sanitize($address));
$safeCourse   = sanitize($course);

$safeSkills = [];
if (is_array($rawSkills)) {
    foreach ($rawSkills as $skill) {
        $cleanedSkill = sanitize((string) $skill);
        if ($cleanedSkill !== '') {
            $safeSkills[] = $cleanedSkill;
        }
    }
}

// Generate Application Reference ID and Timestamp
try {
    $randomCode = strtoupper(bin2hex(random_bytes(3)));
} catch (Exception $e) {
    $randomCode = strtoupper(substr(md5(uniqid('', true)), 0, 6));
}
$applicationId = 'APP-' . date('Ymd') . '-' . $randomCode;
$submittedAt   = date('M j, Y \a\t g:i A T');
} catch (Throwable $e) {
    http_response_code(500);
    echo '<strong>Server Error (HTTP 500):</strong> ' . sanitize($e->getMessage());
    exit;
}
?>
<div class="card confirmation-card">
    <div class="confirmation-header">
        <div class="success-badge">
            <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
            Application Submitted Successfully
        </div>
        <h2>Thank You, <?php echo $safeFullName; ?>!</h2>
        <p class="subtitle">Your application has been received and recorded. Please save your reference ID below.</p>

        <div class="confirmation-meta">
            <div class="meta-pill">
                Reference ID: <strong><?php echo sanitize($applicationId); ?></strong>
            </div>
            <div class="meta-pill">
                Submitted: <strong><?php echo sanitize($submittedAt); ?></strong>
            </div>
        </div>
    </div>

    <table class="summary-table" aria-label="Submitted Application Summary">
        <tbody>
            <tr>
                <th scope="row">Full Name</th>
                <td><?php echo $safeFullName; ?></td>
            </tr>
            <tr>
                <th scope="row">Email Address</th>
                <td><?php echo $safeEmail; ?></td>
            </tr>
            <tr>
                <th scope="row">Phone Number</th>
                <td><?php echo $safePhone; ?></td>
            </tr>
            <tr>
                <th scope="row">Date of Birth</th>
                <td><?php echo $safeDob; ?></td>
            </tr>
            <tr>
                <th scope="row">Gender</th>
                <td><?php echo $safeGender; ?></td>
            </tr>
            <tr>
                <th scope="row">Course / Position</th>
                <td><strong><?php echo $safeCourse; ?></strong></td>
            </tr>
            <tr>
                <th scope="row">Residential Address</th>
                <td><?php echo $safeAddress; ?></td>
            </tr>
            <tr>
                <th scope="row">Skills &amp; Interests</th>
                <td>
                    <?php if (!empty($safeSkills)): ?>
                        <div class="skill-tags">
                            <?php foreach ($safeSkills as $skill): ?>
                                <span class="skill-tag"><?php echo $skill; ?></span>
                            <?php endforeach; ?>
                        </div>
                    <?php else: ?>
                        <span style="color: #64748b;">None selected</span>
                    <?php endif; ?>
                </td>
            </tr>
        </tbody>
    </table>

    <div class="confirmation-actions no-print">
        <button type="button" id="btn-reset" class="btn btn-secondary">
            Submit Another Response
        </button>
        <button type="button" id="btn-print" class="btn btn-outline-primary">
            Print / Save as PDF
        </button>
    </div>
</div>
