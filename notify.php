<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

require_once __DIR__ . '/config.php';

function respond($status, $message) {
    http_response_code($status);
    echo json_encode(['ok' => $status >= 200 && $status < 300, 'message' => $message]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, 'Method not allowed');
}
if (!defined('TELEGRAM_BOT_TOKEN') || TELEGRAM_BOT_TOKEN === 'PASTE_YOUR_NEW_BOT_TOKEN_HERE') {
    respond(503, 'Telegram bot token has not been configured on the server.');
}
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) respond(400, 'Invalid request.');

$fields = ['name','phone','carType','car','pickup','return','location','details'];
foreach ($fields as $field) {
    if (!isset($data[$field]) || !is_scalar($data[$field])) $data[$field] = '';
    $data[$field] = trim((string)$data[$field]);
    $data[$field] = mb_substr($data[$field], 0, 500);
}
if ($data['name'] === '' || $data['phone'] === '' || $data['pickup'] === '' || $data['return'] === '') {
    respond(422, 'Please provide name, phone and travel dates.');
}

$text = "🚘 DARBAR CAR RENTAL - NEW BOOKING\n\n"
      . "Name: {$data['name']}\n"
      . "Phone: {$data['phone']}\n"
      . "Booking type: {$data['carType']}\n"
      . "Car: {$data['car']}\n"
      . "Pickup: {$data['pickup']}\n"
      . "Return: {$data['return']}\n"
      . "Pickup location: {$data['location']}\n"
      . "Trip details: {$data['details']}\n\n"
      . "Status: Enquiry received - confirmation pending.";

$url = 'https://api.telegram.org/bot' . TELEGRAM_BOT_TOKEN . '/sendMessage';
$payload = json_encode([
    'chat_id' => TELEGRAM_CHAT_ID,
    'text' => $text
]);

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => $payload,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 8,
    CURLOPT_TIMEOUT => 15
]);
$result = curl_exec($ch);
$curlError = curl_error($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($result === false) respond(502, 'Telegram connection failed: ' . $curlError);
$decoded = json_decode($result, true);
if ($httpCode !== 200 || empty($decoded['ok'])) respond(502, 'Telegram rejected the notification. Check the new bot token and chat ID.');
respond(200, 'Telegram notification sent.');
?>
