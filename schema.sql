create table categories(id int primary key);
insert into categories select generate_series(1,15);
create table nominees(id bigint generated always as identity primary key, category_id int not null references categories, name text not null, image_url text, unique(id,category_id));
create table allowed_emails(email text primary key);
create table votes(
  user_id uuid references auth.users on delete cascade,
  category_id int,
  nominee_id bigint not null,
  primary key(user_id,category_id),
  foreign key(nominee_id,category_id) references nominees(id,category_id));
alter table categories enable row level security;
alter table nominees enable row level security;
alter table allowed_emails enable row level security;
alter table votes enable row level security;
create function is_member() returns boolean language sql security definer set search_path=public as
$$ select exists(select 1 from allowed_emails where lower(email)=lower(auth.jwt()->>'email')) $$;
create policy n_read on nominees for select to authenticated using (is_member());
create policy v_read on votes for select to authenticated using (user_id=auth.uid());
create policy v_add on votes for insert to authenticated with check (user_id=auth.uid() and is_member());
create policy v_edit on votes for update to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid() and is_member());
