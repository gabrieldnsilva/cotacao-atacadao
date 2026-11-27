<?php

use PHPUnit\Framework\TestCase;
use App\Core\Database;
use App\Models\CatalogModel;
use App\Services\AuthService;
use App\Services\CsvImportService;
use App\Controllers\CatalogController;

class CatalogStatsTest extends TestCase {
    private PDO $db;
    private CatalogController $controller;

    protected function setUp(): void {
        $this->db = Database::getInstance();
        $authService = new AuthService($this->db);
        $csvService = new CsvImportService($this->db);
        $catalogModel = new CatalogModel($this->db);
        $this->controller = new CatalogController($csvService, $authService, $catalogModel);

        $this->db->exec("DELETE FROM catalog");
        $_SESSION = [];
    }

    private function captureStatsOutput(): array {
        ob_start();
        $this->controller->stats();
        $raw = ob_get_clean();
        $decoded = json_decode($raw, true);
        $this->assertIsArray($decoded, "stats() must return valid JSON, got: " . $raw);
        return $decoded;
    }

    public function testStatsIsPublicWithoutSession(): void {
        $_SESSION = [];
        $this->db->exec("INSERT INTO catalog (merc, digito, descricao, embalagem, preco_venda)
                         VALUES (10001, 2, 'ARROZ PUBLICO 5KG', 'FD 6', 25.90)");

        $payload = $this->captureStatsOutput();

        $this->assertSame('online', $payload['status']);
        $this->assertSame(1, $payload['total']);
        $this->assertArrayHasKey('last_update', $payload);
        $this->assertArrayHasKey('last_update_iso', $payload);
        $this->assertArrayHasKey('is_today', $payload);
    }

    public function testStatsReturnsIsTodayTrueForCurrentCatalog(): void {
        $this->db->exec("INSERT INTO catalog (merc, digito, descricao, embalagem, preco_venda)
                         VALUES (10002, 4, 'FEIJAO ATUAL 1KG', 'FD 10', 8.50)");

        $payload = $this->captureStatsOutput();

        $this->assertSame(1, $payload['total']);
        $this->assertTrue($payload['is_today']);
        $this->assertNotSame('Nunca', $payload['last_update']);
        $this->assertMatchesRegularExpression('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/', $payload['last_update_iso']);
    }

    public function testStatsReturnsIsTodayFalseForOutdatedCatalog(): void {
        $this->db->exec("INSERT INTO catalog (merc, digito, descricao, embalagem, preco_venda, created_at, updated_at)
                         VALUES (10003, 7, 'OLEO ANTIGO 900ML', 'CX 20', 6.20, DATE_SUB(NOW(), INTERVAL 2 DAY), DATE_SUB(NOW(), INTERVAL 2 DAY))");

        $payload = $this->captureStatsOutput();

        $this->assertSame(1, $payload['total']);
        $this->assertFalse($payload['is_today']);
        $this->assertNotNull($payload['last_update_iso']);
    }

    public function testStatsReturnsEmptyCatalogState(): void {
        $payload = $this->captureStatsOutput();

        $this->assertSame(0, $payload['total']);
        $this->assertSame('Nunca', $payload['last_update']);
        $this->assertNull($payload['last_update_iso']);
        $this->assertFalse($payload['is_today']);
        $this->assertSame('online', $payload['status']);
    }
}
