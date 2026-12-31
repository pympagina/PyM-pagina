-- Espacio para las fotos de los productos. Ejecutar UNA vez en SQL Editor.
begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 1048576, array['image/jpeg']);

-- Cualquiera ve las fotos por su enlace; solo un admin sube o borra
create policy "admin ve fotos" on storage.objects for select to authenticated
  using (bucket_id = 'fotos' and exists (select 1 from public.admins where user_id = auth.uid()));
create policy "admin sube fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and exists (select 1 from public.admins where user_id = auth.uid()));
create policy "admin borra fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and exists (select 1 from public.admins where user_id = auth.uid()));

commit;
