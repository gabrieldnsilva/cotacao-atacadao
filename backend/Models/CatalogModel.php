<?php

namespace App\Models;

use PDO;

class CatalogModel {
    private PDO $db;

    public function __construct(PDO $db) {
        $this->db = $db;
    }

    /**
     * Search products by MERC or Description.
     *
     * @param string $query
     * @return array
     */
    public function search(string $query): array {
        $sql = "SELECT merc, digito, descricao, embalagem, preco_venda 
                FROM catalog 
                WHERE merc LIKE :query_merc OR descricao LIKE :query_desc 
                LIMIT 20";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([
            'query_merc' => "%$query%",
            'query_desc' => "%$query%"
        ]);
        
        return $stmt->fetchAll();
    }

    /**
     * Get catalog statistics (total items, last update, and whether it is from today).
     */
    public function getStats(): array {
        $sql = "SELECT COUNT(*) as total,
                       MAX(updated_at) as last_update,
                       CASE
                           WHEN MAX(updated_at) IS NOT NULL AND DATE(MAX(updated_at)) = CURDATE() THEN 1
                           ELSE 0
                       END as is_today
                FROM catalog";
        $stmt = $this->db->query($sql);
        return $stmt->fetch() ?: ['total' => 0, 'last_update' => null, 'is_today' => 0];
    }

    /**
     * Get a single product by MERC and Digito.
     */
    public function getByMerc(int $merc, int $digito): ?array {
        $sql = "SELECT merc, digito, descricao, embalagem, preco_venda 
                FROM catalog 
                WHERE merc = :merc AND digito = :digito";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute(['merc' => $merc, 'digito' => $digito]);
        
        $result = $stmt->fetch();
        return $result ?: null;
    }
}
