-- CivicTrace AI — Development Seed Data

INSERT INTO public.departments (name, code, active_workers, avg_resolution_hours)
VALUES
  ('Roads & Highways Division', 'RHD', 18, 38),
  ('Water Supply & Drainage', 'WSD', 14, 44),
  ('Streetlight & Electrical', 'SLE', 10, 22),
  ('Solid Waste & Sanitation', 'SWS', 22, 16)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.profiles (email, full_name, role, phone)
VALUES
  ('aarav.sharma@citizen.demo', 'Aarav Sharma', 'citizen', '+91 98765 43210'),
  ('priya.nair@municipal.demo', 'Priya Nair, IAS', 'admin', NULL),
  ('rajesh.kumar@field.demo', 'Rajesh Kumar', 'worker', '+91 98111 22334')
ON CONFLICT (email) DO NOTHING;
