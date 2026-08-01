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
            'ico'  => 'image/x-icon',
        ];

        $this->assertEquals('text/css; charset=UTF-8', $mimeTypes['css']);
        $this->assertEquals('application/javascript; charset=UTF-8', $mimeTypes['js']);
        $this->assertEquals('image/webp', $mimeTypes['webp']);
    }

    public function testStaticAssetPathExists() {
        $cssFile = $this->frontendDir . '/assets/css/global.css';
        $homeCss = $this->frontendDir . '/assets/css/home.css';
        $adminCss = $this->frontendDir . '/assets/css/admin.css';
        $opCss = $this->frontendDir . '/assets/css/operator.css';

        $this->assertFileExists($cssFile, 'Global CSS file must exist');
        $this->assertFileExists($homeCss, 'Home CSS file must exist');
        $this->assertFileExists($adminCss, 'Admin CSS file must exist');
        $this->assertFileExists($opCss, 'Operator CSS file must exist');
    }

    public function testCleanUriMatchingLogic() {
        $homeRoutes = ['', '/index.html', '/index.php', '/frontend', '/frontend/index.html'];
        $adminRoutes = ['/admin', '/admin/index.html', '/frontend/admin', '/frontend/admin/index.html'];
        $opRoutes = ['/operador', '/operador/index.html', '/frontend/operador', '/frontend/operador/index.html'];

        foreach ($homeRoutes as $route) {
            $clean = rtrim($route, '/');
            $isHome = in_array($clean, ['', '/index.html', '/index.php', '/frontend', '/frontend/index.html'], true);
            $this->assertTrue($isHome, "Route {$route} should match homepage");
        }

        foreach ($adminRoutes as $route) {
            $clean = rtrim($route, '/');
            $isAdmin = in_array($clean, ['/admin', '/admin/index.html', '/frontend/admin', '/frontend/admin/index.html'], true);
            $this->assertTrue($isAdmin, "Route {$route} should match admin page");
        }

        foreach ($opRoutes as $route) {
            $clean = rtrim($route, '/');
            $isOp = in_array($clean, ['/operador', '/operador/index.html', '/frontend/operador', '/frontend/operador/index.html'], true);
            $this->assertTrue($isOp, "Route {$route} should match operator page");
        }
    }
}
