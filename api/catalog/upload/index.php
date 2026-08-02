<?php
/**
 * Standalone API Entrypoint for Catalog Upload
 */
error_reporting(E_ALL & ~E_NOTICE & ~E_DEPRECATED);
ini_set('display_errors', 0);
ob_start();
session_start();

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
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$db = Database::getInstance();
$authService = new AuthService($db);
$csvService = new CsvImportService($db);
$catalogModel = new CatalogModel($db);
$catalogController = new CatalogController($csvService, $authService, $catalogModel);

$catalogController->upload();
