# Tejer · Aprende crochet, reto a reto

Página web gamificada para aprender crochet desde cero (niveles, retos e insignias),
pensada para usarse desde el celular. Sitio estático, sin build. Pensado para **GitHub Pages**.

## Archivos
- `index.html` — la app de aprendizaje (la estrella).
- `styles.css` — sistema visual (paleta cálida, mobile-first).
- `app.js` — gamificación: progreso, XP, insignias y racha, guardados en `localStorage`.
- `data.js` — el currículo (niveles, lecciones, retos, recursos de Medellín).
- `panel.html` — panel de tendencias de crochet + oportunidades ambientales en vivo (SECOP).

## Probar en local
Abre `index.html` en el navegador (doble clic). El progreso se guarda en el mismo dispositivo.

## Publicar en GitHub Pages

> El proyecto todavía **no es un repositorio git**. Necesitas una cuenta de GitHub.
> Si tienes el CLI `gh` autenticado, es más rápido.

### Opción A — con `gh` (recomendada)
```bash
cd /Users/juanpablocastanouribe/proyecto-meli
git init
git add .
git commit -m "Página de aprendizaje de crochet + panel"
gh repo create tejer-crochet --public --source=. --push
# Activar Pages (rama main, carpeta raíz):
gh api -X POST repos/:owner/tejer-crochet/pages -f "source[branch]=main" -f "source[path]=/"
```
La URL queda como: `https://<tu-usuario>.github.io/tejer-crochet/`

### Opción B — manual
1. Crea un repo nuevo en github.com (ej. `tejer-crochet`), público.
2. En la carpeta del proyecto:
   ```bash
   git init
   git add .
   git commit -m "Página de aprendizaje de crochet + panel"
   git branch -M main
   git remote add origin https://github.com/<tu-usuario>/tejer-crochet.git
   git push -u origin main
   ```
3. En el repo → **Settings → Pages** → *Source*: `Deploy from a branch` → rama `main`, carpeta `/root` → Save.
4. Espera 1-2 min. La página queda en `https://<tu-usuario>.github.io/tejer-crochet/`.

## Guardado en la nube (opcional pero recomendado) — Supabase

Sin esto, el progreso se guarda solo en el dispositivo. Con esto, cada persona
inicia sesión con **correo + contraseña** y su progreso la sigue en el celular
y el PC, y se sincroniza. Es multiusuario (sirve para compartir/vender la página).

### Pasos (una sola vez, ~5 min)
1. Crea una cuenta gratis en **https://supabase.com** → **New project** (elige región cercana, ej. São Paulo).
2. En el panel del proyecto → **SQL Editor** → pega y ejecuta:
   ```sql
   create table if not exists public.progress (
     user_id uuid primary key references auth.users(id) on delete cascade,
     data jsonb not null default '{}'::jsonb,
     updated_at timestamptz default now()
   );
   alter table public.progress enable row level security;
   create policy "own progress" on public.progress
     for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
   -- (opcional) sincronización en vivo entre dispositivos:
   alter publication supabase_realtime add table public.progress;
   ```
3. **Project Settings → API**: copia **Project URL** y la clave **anon public**,
   y pégalas en `config.js` (`url` y `anon`).
4. **Authentication → Sign In / Providers → Email**: **desactiva "Confirm email"**
   (Confirm email = OFF). Así crear cuenta y entrar es instantáneo, sin depender
   de que llegue ningún correo. (Si lo dejas activado, cada cuenta nueva tendría
   que confirmarse por email primero.)
5. Listo. Al abrir la página aparece el botón ☁︎ arriba a la derecha: crear cuenta / entrar.

> La clave `anon` es pública por diseño (protegida por las políticas RLS de arriba):
> no hay problema en que quede en el sitio.

## Notas
- `index.html` funciona 100% offline si no configuras Supabase (guarda solo local).
  GSAP y Supabase se cargan por CDN; si no cargan, la página igual funciona.
- `panel.html` sí necesita internet: consulta la API pública de SECOP en vivo.
- El progreso guarda solo qué lecciones/retos se completaron (nada sensible).
