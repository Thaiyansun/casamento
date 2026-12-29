-- Site de casamento Bruna & Thaiyan: rodar uma vez no Supabase (SQL Editor > New query > Run).

create table if not exists admins (email text primary key);

create table if not exists conteudo (
  id int primary key default 1 check (id = 1),
  dados jsonb not null,
  atualizado timestamptz not null default now()
);

create table if not exists privado (
  id int primary key default 1 check (id = 1),
  dados jsonb not null,
  atualizado timestamptz not null default now()
);

create table if not exists confirmacoes (
  id uuid primary key default gen_random_uuid(),
  criado timestamptz not null default now(),
  nome text not null check (char_length(nome) between 3 and 120),
  vai text not null check (vai in ('sim','nao')),
  qtd int not null default 0 check (qtd between 0 and 6),
  tel text check (char_length(tel) <= 40),
  acomp text check (char_length(acomp) <= 400),
  rest text check (char_length(rest) <= 300),
  msg text check (char_length(msg) <= 1500)
);

create or replace function eh_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

alter table admins enable row level security;
alter table conteudo enable row level security;
alter table privado enable row level security;
alter table confirmacoes enable row level security;

-- admins: cada noivo só enxerga o próprio e-mail (usado para saber se tem acesso)
create policy "admin ve a si" on admins for select using (lower(email) = lower(auth.jwt() ->> 'email'));

-- conteudo: todos leem, só os noivos alteram
create policy "todos leem conteudo" on conteudo for select using (true);
create policy "noivos inserem conteudo" on conteudo for insert with check (eh_admin());
create policy "noivos alteram conteudo" on conteudo for update using (eh_admin()) with check (eh_admin());

-- privado (lista de convidados): só os noivos
create policy "noivos privado" on privado for all using (eh_admin()) with check (eh_admin());

-- confirmacoes: qualquer pessoa envia, só os noivos leem e apagam
create policy "convidado confirma" on confirmacoes for insert with check (true);
create policy "noivos leem confirmacoes" on confirmacoes for select using (eh_admin());
create policy "noivos apagam confirmacoes" on confirmacoes for delete using (eh_admin());

-- e-mails dos noivos (para adicionar outro: insert into admins (email) values ('email@exemplo.com');)
insert into admins (email) values ('thaiyansz@gmail.com') on conflict do nothing;

-- permissões da API (as regras acima continuam valendo)
grant usage on schema public to anon, authenticated;
grant select on conteudo to anon, authenticated;
grant insert, update on conteudo to authenticated;
grant select, insert, update, delete on privado to authenticated;
grant insert on confirmacoes to anon, authenticated;
grant select, delete on confirmacoes to authenticated;
grant select on admins to authenticated;
grant execute on function eh_admin() to anon, authenticated;

-- Estoque dos presentes: convidado avisa que presenteou; todos veem só a contagem
create table if not exists presenteados (
  id bigint generated always as identity primary key,
  presente_id text not null check (length(presente_id) <= 40),
  nome text not null check (length(nome) between 1 and 120),
  mensagem text check (length(mensagem) <= 1000),
  criado_em timestamptz not null default now()
);
alter table presenteados enable row level security;
create policy "convidado registra presente" on presenteados for insert to anon, authenticated with check (true);
create policy "noivos leem presenteados" on presenteados for select to authenticated using (public.eh_admin());
create policy "noivos apagam presenteados" on presenteados for delete to authenticated using (public.eh_admin());
grant insert on presenteados to anon, authenticated;
grant select, delete on presenteados to authenticated;
create or replace function public.contagem_presentes()
returns table(presente_id text, qtd bigint)
language sql security definer set search_path = '' stable
as $$ select presente_id, count(*) from public.presenteados group by presente_id $$;
grant execute on function public.contagem_presentes() to anon, authenticated;
-- Convite pessoal: cada convidado da lista tem um código; só quem está na lista confirma
alter table public.confirmacoes add column if not exists convite text check (char_length(convite) <= 20);
alter table public.confirmacoes drop constraint if exists confirmacoes_qtd_check;
alter table public.confirmacoes add constraint confirmacoes_qtd_check check (qtd between 0 and 20);

create or replace function public.norm_nome(t text) returns text
language sql immutable set search_path = '' as $$
  select lower(translate(coalesce(t, ''), 'ÁÀÂÃÄáàâãäÉÈÊËéèêëÍÌÎÏíìîïÓÒÔÕÖóòôõöÚÙÛÜúùûüÇçÑñ', 'AAAAAaaaaaEEEEeeeeIIIIiiiiOOOOOoooooUUUUuuuuCcNn'))
$$;

-- Busca o convite pelo código do link ou pelo nome digitado. Devolve só nome e lugares.
create or replace function public.buscar_convite(cod text default null, nome text default null)
returns json language plpgsql stable security definer set search_path = '' as $$
declare r json; n int; pal text[];
begin
  if cod is not null then
    if char_length(cod) not between 4 and 20 then return null; end if;
    select json_build_object('codigo', c->>'codigo', 'nome', c->>'nome',
      'qtd', case when c->>'qtd' ~ '^\d+$' then (c->>'qtd')::int else 1 end)
      into r from public.privado p, jsonb_array_elements(p.dados->'convidados') c
      where p.id = 1 and c->>'codigo' = cod limit 1;
    return r;
  end if;
  pal := array(select w from regexp_split_to_table(public.norm_nome(nome), '[^a-z]+') w where char_length(w) >= 2);
  if coalesce(array_length(pal, 1), 0) < 2 or char_length(nome) > 120 then return null; end if;
  select count(*), min(x::text)::json into n, r from (
    select json_build_object('codigo', c->>'codigo', 'nome', c->>'nome',
      'qtd', case when c->>'qtd' ~ '^\d+$' then (c->>'qtd')::int else 1 end) x
    from public.privado p, jsonb_array_elements(p.dados->'convidados') c
    where p.id = 1 and c->>'codigo' is not null
      and pal <@ array(select w from regexp_split_to_table(public.norm_nome(concat_ws(' ', c->>'nome', c->>'nomes')), '[^a-z]+') w)
  ) s;
  if n = 1 then return r; end if;
  if n > 1 then return json_build_object('varios', true); end if;
  return null;
end $$;

create or replace function public.convite_ok(cod text, q int) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.privado p, jsonb_array_elements(p.dados->'convidados') c
    where p.id = 1 and c->>'codigo' = cod
      and q <= case when c->>'qtd' ~ '^\d+$' then (c->>'qtd')::int else 1 end)
$$;

drop policy if exists "convidado confirma" on public.confirmacoes;
create policy "convidado confirma" on public.confirmacoes for insert with check (public.convite_ok(convite, qtd));
revoke execute on function public.convite_ok(text, int) from public;
revoke execute on function public.buscar_convite(text, text) from public;
grant execute on function public.convite_ok(text, int) to anon, authenticated;
grant execute on function public.buscar_convite(text, text) to anon, authenticated;
