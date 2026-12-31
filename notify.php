<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
if (!$data) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Invalid JSON']);
    exit;
}

$name = $data['name'] ?? '-';
$phone = $data['phone'] ?? '-';
$carType = $data['carType'] ?? '-';
$car = $data['car'] ?? '-';
$pickup = $data['pickup'] ?? '-';
$return = $data['return'] ?? '-';
$location = $data['location'] ?? '-';
$details = $data['details'] ?? '-';

$message = "🚗 *DARBAR CAR RENTAL — NEW BOOKING*\n\n";
$message .= "👤 *Name:* $name\n";
$message .= "📞 *Phone:* $phone\n";
$message .= "🎫 *Type:* $carType\n";
$message .= "🚘 *Car:* $car\n";
$message .= "📅 *Pickup:* $pickup\n";
$message .= "📅 *Return:* $return\n";
$message .= "📍 *Location:* $location\n";
$message .= "📝 *Details:* $details\n";

$url = "https://api.telegram.org/bot" . TELEGRAM_BOT_TOKEN . "/sendMessage";
$postData = [
    'chat_id' => TELEGRAM_CHAT_ID,
    'text' => $message,
    'parse_mode' => 'Markdown'
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $url);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, http_build_query($postData));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_TIMEOUT, 10);
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($httpCode === 200) {
    echo json_encode(['ok' => true, 'message' => 'Sent']);
} else {
    echo json_encode(['ok' => false, 'message' => 'Telegram API error', 'response' => $response]);
}
?>
