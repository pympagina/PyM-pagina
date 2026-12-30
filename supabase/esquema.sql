-- Tablas, permisos y datos de prueba de PyM.
-- Se ejecuta UNA sola vez en Supabase: SQL Editor > New query > Run.
-- No contiene claves ni contraseñas.
begin;

create table public.categorias (
  id text primary key default gen_random_uuid()::text,
  nombre text not null,
  foto text not null default '',
  extras text[] not null default '{}',
  orden int not null default 0
);

create table public.extras (
  id text primary key default gen_random_uuid()::text,
  nombre text not null,
  precio int not null default 0 check (precio >= 0)
);

create table public.productos (
  id text primary key default gen_random_uuid()::text,
  categoria text not null references public.categorias (id),
  nombre text not null,
  descripcion text not null default '',
  precio int check (precio >= 0),
  foto text not null default '',
  disponible boolean not null default true,
  orden int not null default 0
);

-- Quiénes pueden modificar la carta. Se cargan a mano desde Supabase.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.categorias enable row level security;
alter table public.extras enable row level security;
alter table public.productos enable row level security;
alter table public.admins enable row level security;

-- GRANT: quién puede acceder a cada tabla
grant select on public.categorias, public.extras, public.productos to anon, authenticated;
grant insert, update, delete on public.categorias, public.extras, public.productos to authenticated;
grant select on public.admins to authenticated;

-- RLS: qué filas puede ver o modificar
create policy "ver mi propio permiso" on public.admins
  for select to authenticated using (user_id = auth.uid());

create policy "lectura publica" on public.categorias
  for select to anon, authenticated using (true);
create policy "lectura publica" on public.extras
  for select to anon, authenticated using (true);
create policy "lectura publica" on public.productos
  for select to anon, authenticated using (disponible);

create policy "solo admin" on public.categorias for all to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()))
  with check (exists (select 1 from public.admins where user_id = auth.uid()));
create policy "solo admin" on public.extras for all to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()))
  with check (exists (select 1 from public.admins where user_id = auth.uid()));
create policy "solo admin" on public.productos for all to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()))
  with check (exists (select 1 from public.admins where user_id = auth.uid()));

-- Datos de prueba (precios inventados)
insert into public.extras (id, nombre, precio) values
  ('tomate', 'Tomate', 0),
  ('cebolla', 'Cebolla', 0),
  ('panceta', 'Panceta', 1500),
  ('lechuga', 'Lechuga', 0);

insert into public.categorias (id, nombre, foto, extras, orden) values
  ('hamburguesas', 'Hamburguesas', 'public/images/imgsCategoria/hamburguesa.PNG', '{tomate,cebolla,panceta,lechuga}', 1),
  ('lomitos', 'Lomitos', 'public/images/imgsCategoria/Lomito.png', '{tomate,cebolla,panceta,lechuga}', 2),
  ('panchos', 'Panchos', 'public/images/Logo.png', '{}', 3),
  ('pizzas', 'Pizzas', 'public/images/Logo.png', '{}', 4),
  ('sanguches', 'Sánguches', 'public/images/Logo.png', '{tomate,cebolla,panceta,lechuga}', 5),
  ('empanadas', 'Empanadas', 'public/images/imgsCategoria/Empanadas.png', '{}', 6),
  ('bebidas', 'Bebidas', 'public/images/imgsCategoria/CocaCola.png', '{}', 7);

insert into public.productos (id, categoria, nombre, descripcion, precio, foto, orden) values
  ('hamburguesa', 'hamburguesas', 'Hamburguesa', 'Descripción a completar', 9000, 'public/images/imgsCategoria/hamburguesa.PNG', 1),
  ('lomito', 'lomitos', 'Lomito', 'Descripción a completar', 12000, 'public/images/imgsCategoria/Lomito.png', 2),
  ('pancho', 'panchos', 'Pancho', 'Descripción a completar', 3500, '', 3),
  ('pizza', 'pizzas', 'Pizza', 'Descripción a completar', 11000, '', 4),
  ('milanesa', 'sanguches', 'Sánguche de milanesa', 'Descripción a completar', 10000, '', 5),
  ('empanada', 'empanadas', 'Empanada', 'Descripción a completar', 1500, 'public/images/imgsCategoria/Empanadas.png', 6),
  ('gaseosa', 'bebidas', 'Gaseosa', 'Descripción a completar', 3000, 'public/images/imgsCategoria/CocaCola.png', 7);

commit;
