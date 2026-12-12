import { execSync } from 'node:child_process';

execSync('npm --prefix LogViewer run build', { stdio: 'inherit' });
//TODO: Add build steps for other components.
//TODO: Copy files to the appropriate locations in the build output directory.