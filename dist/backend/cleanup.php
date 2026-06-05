<?php
declare(strict_types=1);

/**
 * Cleanup abandoned rooms from Firebase.
 * Run via cron every 30 minutes:
 *   */30 * * * * php /path/to/cleanup.php
 *
 * Deletes rooms older than 2 hours OR rooms with status "finished".
 */

$envFile = __DIR__ . '/.env';
if (file_exists($envFile)) {
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || $line[0] === '#') continue;
        [$key, $value] = array_map('trim', explode('=', $line, 2));
        $_ENV[$key] = $value;
    }
}

$firebaseUrl = rtrim($_ENV['FIREBASE_URL'] ?? '', '/');
if (empty($firebaseUrl)) {
    echo "FIREBASE_URL not set\n";
    exit(1);
}

$maxAgeMs = 2 * 60 * 60 * 1000; // 2 hours
$now = (int)(microtime(true) * 1000);

$rooms = httpGet("{$firebaseUrl}/rooms.json");
if (!$rooms || !is_array($rooms)) {
    echo "No rooms found or error fetching.\n";
    exit(0);
}

$deleted = 0;
foreach ($rooms as $code => $room) {
    $shouldDelete = false;
    $reason = '';

    if (!is_array($room)) {
        $shouldDelete = true;
        $reason = 'invalid data';
    } elseif (isset($room['status']) && $room['status'] === 'finished') {
        $shouldDelete = true;
        $reason = 'game finished';
    } elseif (isset($room['createdAt']) && ($now - (int)$room['createdAt']) > $maxAgeMs) {
        $shouldDelete = true;
        $reason = 'expired (>2h old)';
    } elseif (!isset($room['createdAt'])) {
        $shouldDelete = true;
        $reason = 'no timestamp (legacy)';
    }

    if ($shouldDelete) {
        $result = httpDelete("{$firebaseUrl}/rooms/{$code}.json");
        echo "Deleted room {$code}: {$reason}\n";
        $deleted++;
    }
}

echo "Done. Deleted {$deleted} room(s), " . (count($rooms) - $deleted) . " active.\n";

function httpGet(string $url): mixed
{
    $ctx = stream_context_create(['http' => [
        'method' => 'GET',
        'timeout' => 10,
        'ignore_errors' => true,
    ]]);
    $body = @file_get_contents($url, false, $ctx);
    return $body ? json_decode($body, true) : null;
}

function httpDelete(string $url): bool
{
    $ctx = stream_context_create(['http' => [
        'method' => 'DELETE',
        'timeout' => 10,
        'ignore_errors' => true,
    ]]);
    @file_get_contents($url, false, $ctx);
    return true;
}
