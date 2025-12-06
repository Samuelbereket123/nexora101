-- Enable Row Level Security
alter table auth.users enable row level security;
-- Profiles Table
create table profiles (
    id uuid references auth.users on delete cascade not null primary key,
    phone_number text unique,
    email text not null,
    first_purchase_date timestamp with time zone,
    role text check (role in ('customer', 'business')) default 'customer',
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table profiles enable row level security;
create policy "Public profiles are viewable by everyone." on profiles for
select using (true);
create policy "Users can insert their own profile." on profiles for
insert with check (
        (
            select auth.uid()
        ) = id
    );
create policy "Users can update own profile." on profiles for
update using (
        (
            select auth.uid()
        ) = id
    );
-- Transactions Table
create table transactions (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references profiles(id) on delete cascade not null,
    amount decimal(10, 2) not null,
    item_details jsonb not null default '[]'::jsonb,
    timestamp timestamp with time zone default timezone('utc'::text, now()) not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table transactions enable row level security;
create policy "Business users can view all transactions." on transactions for
select using (
        exists (
            select 1
            from profiles
            where profiles.id = auth.uid()
                and profiles.role = 'business'
        )
    );
create policy "Users can view own transactions." on transactions for
select using (
        (
            select auth.uid()
        ) = user_id
    );
create policy "Business users can insert transactions." on transactions for
insert with check (
        exists (
            select 1
            from profiles
            where profiles.id = auth.uid()
                and profiles.role = 'business'
        )
    );
-- Rewards Table
create table rewards (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references profiles(id) on delete cascade not null,
    reward_type text not null,
    value text not null,
    description text not null,
    expiration_date timestamp with time zone not null,
    is_redeemed boolean default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table rewards enable row level security;
create policy "Users can view own rewards." on rewards for
select using (
        (
            select auth.uid()
        ) = user_id
    );
create policy "Business users can view all rewards." on rewards for
select using (
        exists (
            select 1
            from profiles
            where profiles.id = auth.uid()
                and profiles.role = 'business'
        )
    );
create policy "Business users/System can insert rewards." on rewards for
insert with check (true);
-- Simplified for demo, ideally restricted to business/service role
-- Demand Data Table (Aggregated)
create table demand_data (
    id uuid default gen_random_uuid() primary key,
    product_sku text not null,
    purchase_count int default 0,
    last_purchase_date timestamp with time zone not null,
    demand_score decimal(5, 2) default 0.0,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table demand_data enable row level security;
create policy "Business users can view demand data." on demand_data for
select using (
        exists (
            select 1
            from profiles
            where profiles.id = auth.uid()
                and profiles.role = 'business'
        )
    );
-- Marketing Assets Table
create table (
    id uuid default gen_random_uuid() primary key,
    title text not null,
    image_url text not null,
    prompt_used text nmarketing_assetsot null,
    generated_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table marketing_assets enable row level security;
create policy "Business users can view marketing assets." on marketing_assets for
select using (
        exists (
            select 1
            from profiles
            where profiles.id = auth.uid()
                and profiles.role = 'business'
        )
    );
-- Function to handle new user signup
create or replace function public.handle_new_user() returns trigger as $$ begin
insert into public.profiles (id, email, role)
values (new.id, new.email, 'business');
-- Defaulting to business for this hackathon demo flow
return new;
end;
$$ language plpgsql security definer;
-- Trigger for new user
create trigger on_auth_user_created
after
insert on auth.users for each row execute procedure public.handle_new_user();