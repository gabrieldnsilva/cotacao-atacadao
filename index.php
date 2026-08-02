<?php
/**
 * Front Controller - Cotação Online Atacadão
 */

// Production settings: hide notices and warnings from output
error_reporting(E_ALL & ~E_NOTICE & ~E_DEPRECATED);
ini_set('display_errors', 0);

// Start output buffering to prevent header issues and clean output
ob_start();

// Start native PHP session
session_start();

// Autoloader for App namespace
spl_autoload_register(function ($class) {
    $prefix = 'App\\';
    $base_dir = __DIR__ . '/backend/';

    $len = strlen($prefix);
    if (strncmp($prefix, $class, $len) !== 0) {
        return;
    }

    $relative_class = substr($class, $len);
    $file = $base_dir . str_replace('\\', '/', $relative_class) . '.php';

    if (file_exists($file)) {
        require $file;
    }
});

use App\Core\Database;
use App\Services\AuthService;
use App\Services\CsvImportService;
use App\Models\CatalogModel;
use App\Controllers\AuthController;
use App\Controllers\CatalogController;

// Basic CORS Headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Dynamic Base Path Detection (ignoring /api/* subfolders in SCRIPT_NAME)
$scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/index.php'));
if (($apiPos = strpos($scriptDir, '/api')) !== false) {
    $scriptDir = substr($scriptDir, 0, $apiPos);
}
$basePath = ($scriptDir === '/' || $scriptDir === '') ? '' : rtrim($scriptDir, '/');

$rawUri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);

if ($basePath !== '' && str_starts_with($rawUri, $basePath)) {
    $uri = substr($rawUri, strlen($basePath));
} else {
    $uri = $rawUri;
}
if ($uri === '' || $uri === false) {
    $uri = '/';
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$cleanUri = rtrim($uri, '/');

// --- 1. Static Asset Handling (CSS, JS, WebP, PNG, SVG, etc.) ---
$relativeUri = $uri;
if (str_starts_with($relativeUri, '/frontend/')) {
    $relativeUri = substr($relativeUri, 9);
}

if (str_starts_with($relativeUri, '/admin/assets/')) {
    $relativeUri = substr($relativeUri, 6);
} elseif (str_starts_with($relativeUri, '/operador/assets/')) {
    $relativeUri = substr($relativeUri, 9);
}

$staticFile = __DIR__ . '/frontend' . $relativeUri;

if ($relativeUri !== '/' && $relativeUri !== '' && file_exists($staticFile) && !is_dir($staticFile)) {
    if (php_sapi_name() === 'cli-server' && file_exists(__DIR__ . $uri) && !is_dir(__DIR__ . $uri)) {
        return false;
    }
    
    $ext = pathinfo($staticFile, PATHINFO_EXTENSION);
    $mimeTypes = [
        'css'  => 'text/css; charset=UTF-8',
        'js'   => 'application/javascript; charset=UTF-8',
        'webp' => 'image/webp',
        'png'  => 'image/png',
        'jpg'  => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'svg'  => 'image/svg+xml',
        'ico'  => 'image/x-icon',
    ];
    
    header('Content-Type: ' . ($mimeTypes[$ext] ?? 'application/octet-stream'));
    readfile($staticFile);
    exit();
}

// --- 2. API Routing (/api/*) ---
if (str_starts_with($cleanUri, '/api')) {
    header("Content-Type: application/json; charset=UTF-8");

    // Initialize Core Dependencies
    $db = Database::getInstance();
    $authService = new AuthService($db);
    $csvService = new CsvImportService($db);
    $catalogModel = new CatalogModel($db);

    // Health Check
    if ($method === 'GET' && ($cleanUri === '/api/health' || $cleanUri === '/api')) {
        echo json_encode([
            "status" => "ok",
            "timestamp" => date("Y-m-d H:i:s")
        ]);
        exit();
    }

    // Authentication Routes
    $authController = new AuthController($authService);

    if ($method === 'POST' && $cleanUri === '/api/login') {
        $authController->login();
        exit();
    }

    if ($method === 'POST' && $cleanUri === '/api/logout') {
        $authController->logout();
        exit();
    }

    if ($method === 'GET' && $cleanUri === '/api/auth/status') {
        $authController->status();
        exit();
    }

    // Catalog Routes
    $catalogController = new CatalogController($csvService, $authService, $catalogModel);

    if ($method === 'GET' && $cleanUri === '/api/catalog') {
        $catalogController->search();
        exit();
    }

    if ($method === 'GET' && $cleanUri === '/api/catalog/stats') {
        $catalogController->stats();
        exit();
    }

    if ($method === 'POST' && $cleanUri === '/api/catalog/upload') {
        $catalogController->upload();
        exit();
    }

    // API 404 Not Found
    http_response_code(404);
    echo json_encode(["error" => "Endpoint não encontrado"]);
    exit();
}

// --- 3. Frontend Pages Routing ---

// Landing Page (Homepage)
if (in_array($cleanUri, ['', '/index.html', '/index.php', '/frontend', '/frontend/index.html'], true)) {
    header("Content-Type: text/html; charset=UTF-8");
    readfile(__DIR__ . '/frontend/index.html');
    exit();
}

// Admin Dashboard
if (in_array($cleanUri, ['/admin', '/admin/index.html', '/frontend/admin', '/frontend/admin/index.html'], true)) {
    header("Content-Type: text/html; charset=UTF-8");
    readfile(__DIR__ . '/frontend/admin/index.html');
    exit();
}

// Operator Module
if (in_array($cleanUri, ['/operador', '/operador/index.html', '/frontend/operador', '/frontend/operador/index.html'], true)) {
    header("Content-Type: text/html; charset=UTF-8");
    readfile(__DIR__ . '/frontend/operador/index.html');
    exit();
}

// --- 4. Page 404 Not Found ---
http_response_code(404);
header("Content-Type: text/html; charset=UTF-8");
echo "<!DOCTYPE html><html lang='pt-BR'><head><meta charset='UTF-8'><title>404 - Não Encontrado</title></head><body style='font-family:sans-serif;text-align:center;padding:50px;'><h1>404 - Página Não Encontrada</h1><p><a href='/'>Voltar para a Página Inicial</a></p></body></html>";
exit();
