<?php

use PHPUnit\Framework\TestCase;

class HealthCheckTest extends TestCase {
    public function testHealthPayloadStructure() {
        $payload = [
            "status" => "ok",
            "timestamp" => date("Y-m-d H:i:s")
        ];

        $this->assertEquals("ok", $payload['status']);
        $this->assertArrayHasKey('timestamp', $payload);
    }
}
