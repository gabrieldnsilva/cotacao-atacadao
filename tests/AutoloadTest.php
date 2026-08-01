<?php

use PHPUnit\Framework\TestCase;

class AutoloadTest extends TestCase {
    public function testDatabaseClassExists() {
        $this->assertTrue(class_exists('App\Core\Database'), 'Class App\Core\Database should be autoloadable');
    }
}
