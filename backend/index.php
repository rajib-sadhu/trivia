<?php
declare(strict_types=1);

/**
 * Trivia Battle — PHP Backend Proxy
 *
 * Proxies all Firebase Realtime Database and OpenTDB API calls.
 * The frontend never talks to Firebase directly — all requests go through here.
 *
 * SETUP:
 * 1. Copy .env.example to .env
 * 2. Set FIREBASE_URL to your Firebase Realtime Database URL
 * 3. Set ALLOWED_ORIGIN to your frontend URL (or * for dev)
 * 4. Deploy to any PHP 7.4+ host with mod_rewrite enabled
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
$allowedOrigin = $_ENV['ALLOWED_ORIGIN'] ?? '*';

header("Access-Control-Allow-Origin: {$allowedOrigin}");
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri = '/' . trim($uri, '/');

$basePath = dirname($_SERVER['SCRIPT_NAME']);
if ($basePath !== '/' && $basePath !== '\\') {
    $uri = substr($uri, strlen($basePath));
    $uri = '/' . ltrim($uri, '/');
}

$method = $_SERVER['REQUEST_METHOD'];
$body = file_get_contents('php://input');

// --- Routes ---

if ($uri === '/api/health') {
    echo json_encode(['status' => 'ok', 'firebase' => !empty($firebaseUrl)]);
    exit;
}

// OpenTDB categories
if ($uri === '/api/categories') {
    $result = httpRequest('GET', 'https://opentdb.com/api_category.php');
    http_response_code($result['status']);
    echo $result['body'];
    exit;
}

// OpenTDB questions
if (preg_match('#^/api/questions$#', $uri)) {
    $params = $_GET;
    $query = http_build_query($params);
    $url = "https://opentdb.com/api.php?{$query}";
    $result = httpRequest('GET', $url);
    http_response_code($result['status']);
    echo $result['body'];
    exit;
}

// Firebase proxy: /api/db/{path}
if (preg_match('#^/api/db(/.*)?$#', $uri, $matches)) {
    if (empty($firebaseUrl)) {
        http_response_code(500);
        echo json_encode(['error' => 'FIREBASE_URL not configured']);
        exit;
    }

    $fbPath = $matches[1] ?? '/';
    $fbPath = rtrim($fbPath, '/');
    $fbUrl = "{$firebaseUrl}{$fbPath}.json";

    $queryString = $_SERVER['QUERY_STRING'] ?? '';
    if ($queryString) {
        $fbUrl .= "?{$queryString}";
    }

    $result = httpRequest($method, $fbUrl, $body ?: null);
    http_response_code($result['status']);
    echo $result['body'];
    exit;
}

http_response_code(404);
echo json_encode(['error' => 'Not found']);

// --- HTTP helper ---

function httpRequest(string $method, string $url, ?string $body = null): array
{
    $opts = [
        'http' => [
            'method' => $method,
            'header' => "Content-Type: application/json\r\n",
            'ignore_errors' => true,
            'timeout' => 10,
        ],
    ];

    if ($body !== null && in_array($method, ['POST', 'PUT', 'PATCH'])) {
        $opts['http']['content'] = $body;
    }

    $context = stream_context_create($opts);
    $response = @file_get_contents($url, false, $context);

    $status = 200;
    if (isset($http_response_header[0])) {
        preg_match('#HTTP/\S+\s+(\d+)#', $http_response_header[0], $m);
        $status = (int)($m[1] ?? 200);
    }

    if ($response === false) {
        return ['status' => 502, 'body' => json_encode(['error' => 'Upstream request failed'])];
    }

    return ['status' => $status, 'body' => $response];
}
