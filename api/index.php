<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$DATA_FILE = __DIR__ . '/data/solutions.json';
$ADMIN_FILE = __DIR__ . '/data/admin.json';
$USERS_FILE = __DIR__ . '/data/users.json';
$JWT_SECRET = 'rKwvtj13EhoMZd2ypfGYUaCNzWmcxHk4Fu59iVROsl7BgQnILbDXq6ST0APeJ8';

function read_solutions($file) {
  if (!file_exists($file)) return [];
  $raw = file_get_contents($file);
  $data = json_decode($raw, true);
  return is_array($data) ? $data : [];
}

function write_solutions($file, $data) {
  file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
}

function send_json($code, $data) {
  http_response_code($code);
  echo json_encode($data, JSON_UNESCAPED_SLASHES);
  exit;
}

function get_body() {
  $raw = file_get_contents('php://input');
  $data = json_decode($raw, true);
  return is_array($data) ? $data : [];
}

function base64url_encode($s) { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function base64url_decode($s) { return base64_decode(strtr($s, '-_', '+/')); }

function make_jwt($payload, $secret) {
  $header = base64url_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
  $body = base64url_encode(json_encode($payload));
  $sig = base64url_encode(hash_hmac('sha256', "$header.$body", $secret, true));
  return "$header.$body.$sig";
}

function verify_jwt($token, $secret) {
  $parts = explode('.', $token);
  if (count($parts) !== 3) return false;
  [$h, $b, $s] = $parts;
  $expected = base64url_encode(hash_hmac('sha256', "$h.$b", $secret, true));
  if (!hash_equals($expected, $s)) return false;
  $payload = json_decode(base64url_decode($b), true);
  if (!is_array($payload)) return false;
  if (isset($payload['exp']) && time() > $payload['exp']) return false;
  return $payload;
}

function get_auth() {
  global $JWT_SECRET;
  $headers = getallheaders();
  $auth = isset($headers['Authorization']) ? $headers['Authorization'] : '';
  if (!$auth && isset($_SERVER['HTTP_AUTHORIZATION'])) $auth = $_SERVER['HTTP_AUTHORIZATION'];
  if (!$auth && isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) $auth = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
  if (!preg_match('/Bearer\s+(.+)/', $auth, $m)) return false;
  return verify_jwt($m[1], $JWT_SECRET);
}

function read_admins($file) {
  if (!file_exists($file)) return [];
  $raw = file_get_contents($file);
  $data = json_decode($raw, true);
  return is_array($data) ? $data : [];
}

function write_admins($file, $data) {
  file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
}

function read_users($file) {
  if (!file_exists($file)) return [];
  $raw = file_get_contents($file);
  $data = json_decode($raw, true);
  return is_array($data) ? $data : [];
}

function write_users($file, $data) {
  file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
}

function gen_uuid() {
  return sprintf('%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
    mt_rand(0,0xffff), mt_rand(0,0xffff),
    mt_rand(0,0xffff), mt_rand(0,0x0fff)|0x4000,
    mt_rand(0,0x3fff)|0x8000, mt_rand(0,0xffff), mt_rand(0,0xffff), mt_rand(0,0xffff)
  );
}

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$route = str_replace('/api', '', $path);

/* ---------- public ---------- */
if ($route === '/solutions' && $method === 'GET') {
  $solutions = read_solutions($DATA_FILE);
  usort($solutions, fn($a, $b) => $a['order'] - $b['order']);
  send_json(200, $solutions);
}

/* ---------- login ---------- */
if ($route === '/admin/login' && $method === 'POST') {
  $body = get_body();
  $email = isset($body['email']) ? trim(strtolower($body['email'])) : '';
  $password = isset($body['password']) ? $body['password'] : '';
  if (!$email || !$password) send_json(400, ['error' => 'Email and password required']);
  $admins = read_admins($ADMIN_FILE);
  $found = null;
  foreach ($admins as $a) {
    if (strtolower($a['email']) === $email) { $found = $a; break; }
  }
  if (!$found) send_json(401, ['error' => 'Invalid email or password']);
  if (!password_verify($password, $found['password_hash'])) send_json(401, ['error' => 'Invalid email or password']);
  $token = make_jwt(['role' => 'admin', 'email' => $found['email'], 'exp' => time() + 86400], $JWT_SECRET);
  send_json(200, ['token' => $token, 'email' => $found['email']]);
}

/* ---------- user login ---------- */
if ($route === '/users/login' && $method === 'POST') {
  $body = get_body();
  $email = isset($body['email']) ? trim(strtolower($body['email'])) : '';
  $password = isset($body['password']) ? $body['password'] : '';
  if (!$email || !$password) send_json(400, ['error' => 'Email and password required']);
  $users = read_users($USERS_FILE);
  $found = null;
  foreach ($users as $u) {
    if (strtolower($u['email']) === $email) { $found = $u; break; }
  }
  if (!$found) send_json(401, ['error' => 'Invalid email or password']);
  if (!password_verify($password, $found['password_hash'])) send_json(401, ['error' => 'Invalid email or password']);
  $token = make_jwt(['role' => 'user', 'email' => $found['email'], 'exp' => time() + 86400], $JWT_SECRET);
  send_json(200, ['token' => $token, 'email' => $found['email']]);
}

/* ---------- protected ---------- */
$isAdmin = preg_match('#^/admin#', $route) && $route !== '/admin/login';
if ($isAdmin) {
  $auth = get_auth();
  if (!$auth || !isset($auth['role']) || $auth['role'] !== 'admin') send_json(401, ['error' => 'Invalid or expired token']);
}

/* ---------- upload thumbnail ---------- */
if ($route === '/admin/upload' && $method === 'POST') {
  if (!isset($_FILES['thumbnail']) || $_FILES['thumbnail']['error'] !== UPLOAD_ERR_OK) {
    send_json(400, ['error' => 'No file uploaded or upload error']);
  }
  $file = $_FILES['thumbnail'];
  $allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!in_array($file['type'], $allowed)) {
    send_json(400, ['error' => 'Only JPG, PNG, WebP, and GIF images are allowed']);
  }
  if ($file['size'] > 5 * 1024 * 1024) {
    send_json(400, ['error' => 'Image must be under 5MB']);
  }
  $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
  $name = 'thumb_' . bin2hex(random_bytes(8)) . '.' . $ext;
  $uploadDir = __DIR__ . '/data/uploads/';
  if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);
  $dest = $uploadDir . $name;
  if (!move_uploaded_file($file['tmp_name'], $dest)) {
    send_json(500, ['error' => 'Failed to save uploaded file']);
  }
  send_json(200, ['url' => '/api/data/uploads/' . $name]);
}

/* ---------- change password ---------- */
if ($route === '/admin/change-password' && $method === 'POST') {
  $auth = get_auth();
  if (!$auth) send_json(401, ['error' => 'Invalid or expired token']);
  $body = get_body();
  $current = isset($body['currentPassword']) ? $body['currentPassword'] : '';
  $new = isset($body['newPassword']) ? $body['newPassword'] : '';
  if (!$current || !$new) send_json(400, ['error' => 'Current and new password required']);
  if (strlen($new) < 6) send_json(400, ['error' => 'New password must be at least 6 characters']);
  $admins = read_admins($ADMIN_FILE);
  $email = isset($auth['email']) ? $auth['email'] : '';
  $idx = -1;
  foreach ($admins as $i => $a) {
    if (strtolower($a['email']) === strtolower($email)) { $idx = $i; break; }
  }
  if ($idx === -1) send_json(404, ['error' => 'Admin account not found']);
  if (!password_verify($current, $admins[$idx]['password_hash'])) send_json(401, ['error' => 'Current password is incorrect']);
  $admins[$idx]['password_hash'] = password_hash($new, PASSWORD_BCRYPT);
  write_admins($ADMIN_FILE, $admins);
  send_json(200, ['success' => true]);
}

if ($route === '/admin/solutions' && $method === 'POST') {
  $body = get_body();
  if (empty($body['name']) || empty($body['description']) || empty($body['status']))
    send_json(400, ['error' => 'name, description, and status are required']);
  $solutions = read_solutions($DATA_FILE);
  $new = [
    'id' => gen_uuid(),
    'name' => $body['name'],
    'description' => $body['description'],
    'status' => $body['status'],
    'url' => isset($body['url']) ? $body['url'] : '',
    'icon' => isset($body['icon']) ? $body['icon'] : 'info',
    'order' => count($solutions)
  ];
  $solutions[] = $new;
  write_solutions($DATA_FILE, $solutions);
  send_json(201, $new);
}

if (preg_match('#^/admin/solutions/([^/]+)$#', $route, $m) && $method === 'PUT') {
  $id = $m[1];
  $body = get_body();
  $solutions = read_solutions($DATA_FILE);
  $idx = array_search($id, array_column($solutions, 'id'));
  if ($idx === false) send_json(404, ['error' => 'Solution not found']);
  foreach (['name','description','status','url','icon','order'] as $f) {
    if (isset($body[$f])) $solutions[$idx][$f] = $body[$f];
  }
  write_solutions($DATA_FILE, $solutions);
  send_json(200, $solutions[$idx]);
}

if (preg_match('#^/admin/solutions/([^/]+)$#', $route, $m) && $method === 'DELETE') {
  $id = $m[1];
  $solutions = read_solutions($DATA_FILE);
  $filtered = array_values(array_filter($solutions, fn($s) => $s['id'] !== $id));
  if (count($filtered) === count($solutions)) send_json(404, ['error' => 'Solution not found']);
  write_solutions($DATA_FILE, $filtered);
  send_json(200, ['success' => true]);
}

if ($route === '/admin/solutions/reorder' && $method === 'PUT') {
  $body = get_body();
  if (!isset($body['orderedIds']) || !is_array($body['orderedIds']))
    send_json(400, ['error' => 'orderedIds array required']);
  $solutions = read_solutions($DATA_FILE);
  $reordered = [];
  foreach ($body['orderedIds'] as $i => $id) {
    foreach ($solutions as $s) {
      if ($s['id'] === $id) { $s['order'] = $i; $reordered[] = $s; break; }
    }
  }
  write_solutions($DATA_FILE, $reordered);
  send_json(200, $reordered);
}

/* ---------- admin user management ---------- */

if ($route === '/admin/users' && $method === 'GET') {
  $users = read_users($USERS_FILE);
  $safe = array_map(fn($u) => ['id' => $u['id'], 'email' => $u['email'], 'name' => isset($u['name']) ? $u['name'] : ''], $users);
  send_json(200, $safe);
}

if ($route === '/admin/users' && $method === 'POST') {
  $body = get_body();
  $email = isset($body['email']) ? trim(strtolower($body['email'])) : '';
  $password = isset($body['password']) ? $body['password'] : '';
  $name = isset($body['name']) ? trim($body['name']) : '';
  if (!$email || !$password) send_json(400, ['error' => 'Email and password required']);
  if (strlen($password) < 6) send_json(400, ['error' => 'Password must be at least 6 characters']);
  $users = read_users($USERS_FILE);
  foreach ($users as $u) {
    if (strtolower($u['email']) === $email) send_json(409, ['error' => 'User with this email already exists']);
  }
  $newUser = [
    'id' => gen_uuid(),
    'email' => $email,
    'name' => $name,
    'password_hash' => password_hash($password, PASSWORD_BCRYPT)
  ];
  $users[] = $newUser;
  write_users($USERS_FILE, $users);
  send_json(201, ['id' => $newUser['id'], 'email' => $newUser['email'], 'name' => $newUser['name']]);
}

if (preg_match('#^/admin/users/([^/]+)$#', $route, $m) && $method === 'DELETE') {
  $id = $m[1];
  $users = read_users($USERS_FILE);
  $filtered = array_values(array_filter($users, fn($u) => $u['id'] !== $id));
  if (count($filtered) === count($users)) send_json(404, ['error' => 'User not found']);
  write_users($USERS_FILE, $filtered);
  send_json(200, ['success' => true]);
}

/* ---------- public contact form ---------- */
if ($route === '/contact' && $method === 'POST') {
  $body = get_body();
  $name = isset($body['name']) ? trim($body['name']) : '';
  $email = isset($body['email']) ? trim($body['email']) : '';
  $subject = isset($body['subject']) ? trim($body['subject']) : '';
  $message = isset($body['message']) ? trim($body['message']) : '';
  if (!$name || !$email || !$subject || !$message) send_json(400, ['error' => 'All fields are required']);
  if (!filter_var($email, FILTER_VALIDATE_EMAIL)) send_json(400, ['error' => 'Invalid email address']);

  $configFile = __DIR__ . '/mail.config.php';
  $useSMTP = file_exists($configFile) && is_array(($config = include $configFile)) && !empty($config['use_smtp']);

  $mailSubject = "Pisairtel Contact Form: $subject";
  $mailBody = "Name: $name\nEmail: $email\nSubject: $subject\n\nMessage:\n$message";
  $fromEmail = $useSMTP ? ($config['from_email'] ?? 'noreply@pisairtel.com') : $email;
  $fromName = $useSMTP ? ($config['from_name'] ?? 'Pisairtel Contact Form') : $name;
  $toEmail = $useSMTP ? ($config['to_email'] ?? 'info@pisairtel.com') : 'info@pisairtel.com';
  $toName = $useSMTP ? ($config['to_name'] ?? 'Pisairtel Team') : 'Pisairtel Team';

  $sent = false;

  if ($useSMTP) {
    require_once __DIR__ . '/PHPMailer/PHPMailer.php';
    require_once __DIR__ . '/PHPMailer/SMTP.php';
    require_once __DIR__ . '/PHPMailer/Exception.php';

    $mail = new PHPMailer\PHPMailer\PHPMailer(true);
    try {
      $mail->isSMTP();
      $mail->Host = $config['host'];
      $mail->SMTPAuth = true;
      $mail->Username = $config['username'];
      $mail->Password = $config['password'];
      $mail->SMTPSecure = $config['encryption'];
      $mail->Port = $config['port'];
      $mail->setFrom($fromEmail, $fromName);
      $mail->addReplyTo($email, $name);
      $mail->addAddress($toEmail, $toName);
      $mail->Subject = $mailSubject;
      $mail->Body = $mailBody;
      $mail->send();
      $sent = true;
    } catch (Exception $e) {
      error_log('PHPMailer error: ' . $mail->ErrorInfo);
      $sent = false;
    }
  }

  if (!$sent) {
    $headers = "From: $fromEmail\r\n";
    $headers .= "Reply-To: $email\r\n";
    $headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $sent = mail($toEmail, $mailSubject, $mailBody, $headers);
  }

  if (!$sent) send_json(500, ['error' => 'Failed to send email. Please try again later.']);
  send_json(200, ['success' => true]);
}

send_json(404, ['error' => 'Not found']);
