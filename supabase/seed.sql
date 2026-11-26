-- Local development data. Runs after migrations on `supabase start` and
-- `supabase db reset`; never applied to the hosted project.

-- ---------------------------------------------------------------------------
-- Test users (password for all: "password")
--   user@rgu.ac.uk   no role
--   tech@rgu.ac.uk   technician
--   admin@rgu.ac.uk  admin
-- ---------------------------------------------------------------------------
do $$
declare
  test_user record;
begin
  for test_user in
    select * from (values
      ('00000000-0000-4000-8000-000000000001'::uuid, 'user@rgu.ac.uk', null::public.user_role),
      ('00000000-0000-4000-8000-000000000002'::uuid, 'tech@rgu.ac.uk', 'technician'),
      ('00000000-0000-4000-8000-000000000003'::uuid, 'admin@rgu.ac.uk', 'admin')
    ) as t(id, email, role)
  loop
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', test_user.id,
      'authenticated', 'authenticated', test_user.email,
      extensions.crypt('password', extensions.gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}', '{}',
      now(), now(),
      '', '', '', ''
    );

    insert into auth.identities (
      id, user_id, provider_id, identity_data, provider,
      last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), test_user.id, test_user.id::text,
      jsonb_build_object(
        'sub', test_user.id::text,
        'email', test_user.email,
        'email_verified', true
      ),
      'email', now(), now(), now()
    );

    -- The profile row is created by the on_auth_user_created trigger.
    update public.profiles set role = test_user.role where id = test_user.id;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Robots: snapshot of the lab inventory (2026-11-06)
-- ---------------------------------------------------------------------------
INSERT INTO "public"."robots" ("id", "created_at", "name", "description", "approval_needed", "current_status", "desired_status", "home_location") VALUES ('055e0bb8-bbc3-4fc4-8a14-03c35963ba49', '2026-11-06 08:19:11.043164+00', 'Tinkerkit', 'Robot Arm Development Kit', null, null, null, '{"room":"N426","sublocation":"Middle shelf of back cabinet"}'), ('0c3aca99-64a2-4bbc-b8cf-e2ecf0b9cdc2', '2026-11-06 08:20:54.34557+00', 'Crazyfile 2.1 - Tiny Whoop Building Kit', 'Tiny Whoop Building Kit', null, null, null, '{"room":"N426","sublocation":"Middle shelf of back side cabinet"}'), ('0faef2a2-c7fe-42ba-ad17-a0498ea35f46', '2026-11-06 08:27:33.292496+00', 'Turtlebot 3', 'Turtlebot development platform', null, null, null, '{"room":"N426","sublocation":"Bottom shelf of back side cabinet"}'), ('2c493263-4477-4785-ad01-64d5fdd8adf1', '2026-11-06 08:27:33.292496+00', 'Turtlebot 3', 'Turtlebot development platform', null, null, null, '{"room":"N426","sublocation":"Bottom shelf of back side cabinet"}'), ('2de59796-c736-42fd-91fe-120f3603afed', '2026-11-06 08:17:32.680719+00', 'RV-M1 MovemasterEX', 'Hand Manipulator', null, null, null, '{"room":"N426","sublocation":"Room"}'), ('370112f3-9081-4477-bdc0-7591139da791', '2026-11-06 08:20:35.156381+00', 'Crazyfile 2.1 - Tiny Whoop Building Kit', 'Tiny Whoop Building Kit', null, null, null, '{"room":"N426","sublocation":"Middle shelf of back side cabinet"}'), ('38c176a3-0ae3-4625-b7a3-2a6a9c7c4d4c', '2026-11-06 08:27:33.292496+00', 'mBot mega development kit', 'Omnidirectional Car Development Kit', null, null, null, '{"room":"N426","sublocation":"side middle shelf of back cabinet"}'), ('39aeb5e0-389c-415e-836d-4be242de414e', '2026-11-06 08:21:43.924124+00', 'mBot mega development kit', 'Omnidirectional Car Development Kit', null, null, null, '{"room":"N426","sublocation":"side middle shelf of back cabinet"}'), ('3c3ee0dc-62eb-4bc0-861b-aff5c28e302c', '2026-11-06 08:19:05.148517+00', 'Tinkerkit', 'Robot Arm Development Kit', null, null, null, '{"room":"N426","sublocation":"Middle shelf of back cabinet"}'), ('4574e917-a330-48e8-8731-20e7750bfc53', '2026-11-06 08:18:56.877817+00', 'Tinkerkit', 'Robot Arm Development Kit', null, null, null, '{"room":"N426","sublocation":"Middle shelf of back cabinet"}'), ('4a8954a7-b005-4c8a-b75f-72eb718b8388', '2026-11-06 08:16:30.647227+00', 'Pepper', 'Largest Humanoid Robot', null, null, null, '{"room":"N426","sublocation":"On floor of room"}'), ('556a4d8b-642a-4df5-b397-1303a906d09c', '2026-11-06 08:16:52.382769+00', 'Nao Bot', 'Small Humanoid Robot', null, null, null, '{"room":"N426","sublocation":"Left Hand Round Table"}'), ('6b91572d-f619-462d-a3b5-3b311a6f0fea', '2026-11-06 08:27:33.292496+00', 'Turtlebot 3', 'Turtlebot development platform', null, null, null, '{"room":"N426","sublocation":"Bottom shelf of back side cabinet"}'), ('8bb73871-1371-411f-b930-123f584bebde', '2026-11-06 08:17:49.513185+00', 'Go2', 'Robot Dog', null, null, null, '{"room":"N426","sublocation":"Top of Filing Cabinet"}'), ('9ee4a091-6777-48d0-be25-809feacb9f6f', '2026-11-06 08:27:33.292496+00', 'Turtlebot 3', 'Turtlebot development platform', null, null, null, '{"room":"N426","sublocation":"Bottom shelf of back side cabinet"}'), ('aaed759c-57aa-44c8-aca8-24f1c6de7796', '2026-11-06 08:18:01.848961+00', 'Go2', 'Robot Dog', null, null, null, '{"room":"N426","sublocation":"Top of Filing Cabinet"}'), ('b4abd363-bf9a-4940-8be1-a86ee96b82b0', '2026-11-06 08:27:33.292496+00', 'mBot mega development kit', 'Omnidirectional Car Development Kit', null, null, null, '{"room":"N426","sublocation":"side middle shelf of back cabinet"}'), ('ba1a050b-3016-4b57-a1d0-3acdeb23a537', '2026-11-06 08:20:29.512058+00', 'Crazyfile 2.1 - Tiny Whoop Building Kit', 'Tiny Whoop Building Kit', null, null, null, '{"room":"N426","sublocation":"Middle shelf of back side cabinet"}'), ('c714c18b-9c1f-47c0-ac7c-6c8ff81f6e15', '2026-11-06 08:18:49.960488+00', 'Tinkerkit', 'Robot Arm Development Kit', null, null, null, '{"room":"N426","sublocation":"Middle shelf of back cabinet"}'), ('cf34a10e-00e1-43de-bd19-5fe46a224db5', '2026-11-06 08:22:06.929504+00', 'Turtlebot 3', 'Turtlebot development platform', null, null, null, '{"room":"N426","sublocation":"Bottom shelf of back side cabinet"}'), ('d51a2df6-c12d-4f88-ba5e-0ecf0a64be55', '2026-11-06 08:20:46.84321+00', 'Crazyfile 2.1 - Tiny Whoop Building Kit', 'Tiny Whoop Building Kit', null, null, null, '{"room":"N426","sublocation":"Middle shelf of back side cabinet"}'), ('e00bb30b-cbfb-4bf6-9b07-49add9ed703c', '2026-11-06 08:19:54.326941+00', 'Robot Arm', 'Black bodied robot arm', null, null, null, '{"room":"N426","sublocation":"Windowsill of lab"}'), ('f1b69e17-2f3c-447f-87d5-6d2d5478ef72', '2026-11-06 08:17:03.438432+00', 'Nao Bot', 'Small Humanoid Robot', null, null, null, '{"room":"N426","sublocation":"Left Hand Round Table"}'), ('f428d8e1-3e06-4982-9179-ed7f46ded6f5', '2026-11-06 08:20:41.178544+00', 'Crazyfile 2.1 - Tiny Whoop Building Kit', 'Tiny Whoop Building Kit', null, null, null, '{"room":"N426","sublocation":"Middle shelf of back side cabinet"}'), ('f5dae5a2-6645-452a-ad7d-3225f0676a60', '2026-11-06 08:18:08.042302+00', 'Go1', 'Robot Dog', null, null, null, '{"room":"N426","sublocation":"Top of Filing Cabinet"}');
