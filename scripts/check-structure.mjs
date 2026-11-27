import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
const root = process.cwd();
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const requiredDeps = ['@angular/core','@angular/router','@angular/forms','bootstrap','tailwindcss','@tailwindcss/postcss'];
const missingDeps = requiredDeps.filter(name => !pkg.dependencies?.[name] && !pkg.devDependencies?.[name]);
const requiredFiles = [
  'src/main.ts','src/app/app.config.ts','src/app/app.routes.ts',
  'src/app/core/services/auth.service.ts','src/app/core/interceptors/auth.interceptor.ts',
  'src/app/core/guards/auth.guard.ts','src/app/core/guards/role.guard.ts',
  'src/app/features/auth/login/login.component.ts',
  'src/app/features/public/home/home.component.ts',
  ...['admin','cliente','equipe','participante'].map(role => `src/app/features/dashboard/${role}/${role}.component.ts`)
];
const missingFiles = requiredFiles.filter(path => !existsSync(resolve(root, path)));
if (missingDeps.length || missingFiles.length) {
  console.error('Dependências ausentes:', missingDeps);
  console.error('Arquivos ausentes:', missingFiles);
  process.exitCode = 1;
} else {
  console.log('Estrutura verificada: bibliotecas declaradas, rotas e componentes essenciais presentes.');
  console.log('Este teste não substitui npm install e npm run build.');
}
