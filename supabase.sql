-- Sorteio global e atômico: cada mulher só pode ser atribuída uma vez.
-- Usuários anônimos do Supabase mantêm o próprio resultado ao recarregar o mesmo navegador.
create schema if not exists private;

create table if not exists private.biblical_women (
  id integer generated always as identity primary key,
  name text not null unique
);

create table if not exists private.draw_assignments (
  id bigint generated always as identity primary key,
  user_id uuid not null unique references auth.users (id) on delete cascade,
  participant_name text not null check (char_length(participant_name) between 1 and 60),
  woman_id integer not null unique references private.biblical_women (id),
  assigned_at timestamptz not null default now()
);

alter table private.biblical_women enable row level security;
alter table private.draw_assignments enable row level security;

insert into private.biblical_women (name) values
  ('Abigail'), ('Ana'), ('Bate-Seba'), ('Débora'), ('Ester'),
  ('Eva'), ('Febe'), ('Hagar'), ('Isabel'), ('Joquebede'),
  ('Lia'), ('Lídia'), ('Loide'), ('Marta'), ('Maria'),
  ('Maria Madalena'), ('Miriã'), ('Noemi'), ('Priscila'), ('Raquel'),
  ('Rebeca'), ('Rute'), ('Salomé'), ('Sara'), ('Susana'),
  ('Tabita'), ('Zípora'), ('Eunice'), ('Hulda'), ('Jael')
on conflict (name) do nothing;

create or replace function public.draw_biblical_woman(participant_name text)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, private, public, auth
as $$
declare
  current_user_id uuid := auth.uid();
  clean_name text := btrim(participant_name);
  chosen record;
begin
  if current_user_id is null then
    raise exception 'É necessário iniciar uma sessão anônima para sortear.';
  end if;
  if clean_name is null or char_length(clean_name) < 1 or char_length(clean_name) > 60 then
    raise exception 'Informe um nome de 1 a 60 caracteres.';
  end if;

  select a.participant_name, w.name into chosen
  from private.draw_assignments a
  join private.biblical_women w on w.id = a.woman_id
  where a.user_id = current_user_id;
  if found then
    return jsonb_build_object('name', chosen.name, 'participant_name', chosen.participant_name, 'already_assigned', true);
  end if;

  select w.id, w.name into chosen
  from private.biblical_women w
  where not exists (select 1 from private.draw_assignments a where a.woman_id = w.id)
  order by random()
  for update of w skip locked
  limit 1;

  if not found then
    return jsonb_build_object('name', null, 'remaining', 0);
  end if;

  insert into private.draw_assignments (user_id, participant_name, woman_id)
  values (current_user_id, clean_name, chosen.id)
  on conflict (user_id) do nothing;

  -- If two requests from the same session race, return its one persisted assignment.
  select a.participant_name, w.name into chosen
  from private.draw_assignments a
  join private.biblical_women w on w.id = a.woman_id
  where a.user_id = current_user_id;
  return jsonb_build_object('name', chosen.name, 'participant_name', chosen.participant_name, 'already_assigned', false);
end;
$$;

create or replace function public.names_remaining()
returns integer
language sql
security definer
set search_path = pg_catalog, private, auth
as $$
  select case
    when auth.uid() is null then null
    else (
      select count(*)::integer
      from private.biblical_women w
      where not exists (select 1 from private.draw_assignments a where a.woman_id = w.id)
    )
  end;
$$;

revoke all on function public.draw_biblical_woman(text) from public, anon;
revoke all on function public.names_remaining() from public, anon;
grant execute on function public.draw_biblical_woman(text) to authenticated;
grant execute on function public.names_remaining() to authenticated;

