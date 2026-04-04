-- Make user_id nullable (no login required)
alter table recommendations alter column user_id drop not null;

-- Allow anyone to read recommendations (for sharing)
drop policy if exists "Users can read own recommendations" on recommendations;
create policy "Anyone can read recommendations"
  on recommendations for select using (true);

-- Allow anonymous inserts (no login required)
drop policy if exists "Users can insert own recommendations" on recommendations;
create policy "Anyone can insert recommendations"
  on recommendations for insert with check (true);
