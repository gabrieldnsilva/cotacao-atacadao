<?php
/**
 * Standalone Public API Entrypoint for Catalog Stats (No session lock)
 */
error_reporting(E_ALL & ~E_NOTICE & ~E_DEPRECATED);
ini_set('display_errors', 0);
ob_start();

require_once __DIR__ . '/../../../backend/Core/Database.php';
require_once __DIR__ . '/../../../backend/Services/AuthService.php';
require_once __DIR__ . '/../../../backend/Services/CsvImportService.php';
require_once __DIR__ . '/../../../backend/Models/CatalogModel.php';
require_once __DIR__ . '/../../../backend/Controllers/CatalogController.php';

use App\Core\Database;
use App\Services\AuthService;
use App\Services\CsvImportService;
use App\Models\CatalogModel;
use App\Controllers\CatalogController;

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store, no-cache, must-revalidate");

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Método não permitido']);
    exit();
}

$db = Database::getInstance();
$authService = new AuthService($db);
$csvService = new CsvImportService($db);
$catalogModel = new CatalogModel($db);
$catalogController = new CatalogController($csvService, $authService, $catalogModel);

$catalogController->stats();
