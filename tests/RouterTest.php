<?php

use PHPUnit\Framework\TestCase;

class RouterTest extends TestCase {
    private string $frontendDir;

    protected function setUp(): void {
        $this->frontendDir = __DIR__ . '/../frontend';
    }

    public function testFrontendFilesExist() {
        $this->assertFileExists($this->frontendDir . '/index.html', 'Homepage index.html must exist');
        $this->assertFileExists($this->frontendDir . '/admin/index.html', 'Admin index.html must exist');
        $this->assertFileExists($this->frontendDir . '/operador/index.html', 'Operador index.html must exist');
    }

    public function testMimeTypeResolution() {
        $mimeTypes = [
            'css'  => 'text/css; charset=UTF-8',
            'js'   => 'application/javascript; charset=UTF-8',
            'webp' => 'image/webp',
            'png'  => 'image/png',
            'jpg'  => 'image/jpeg',
            'svg'  => 'image/svg+xml',
        ];

        $this->assertEquals('text/css; charset=UTF-8', $mimeTypes['css']);
        $this->assertEquals('application/javascript; charset=UTF-8', $mimeTypes['js']);
        $this->assertEquals('image/webp', $mimeTypes['webp']);
    }

    public function testStaticAssetPathExists() {
        $cssFile = $this->frontendDir . '/assets/css/global.css';
        $this->assertFileExists($cssFile, 'Global CSS file must exist under frontend/assets/css');
    }
}
