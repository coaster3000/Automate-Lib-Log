import { execSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

execSync('npm --prefix LogViewer run build', { stdio: 'inherit' });

mkdirSync('dist', { recursive: true });

// Copy LogViewer/dist/log-viewer.html -> dist/Viewer.html
copyFileSync(
	join('LogViewer', 'dist', 'log-viewer.html'),
	join('dist', 'Viewer.html')
);
