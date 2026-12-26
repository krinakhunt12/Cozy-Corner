-- What the Data API's web roles may do. Only the catalogue is readable, and nothing is writable.
GRANT USAGE ON SCHEMA public TO anonymous, authenticated;--> statement-breakpoint
GRANT SELECT ON public.products TO anonymous, authenticated;--> statement-breakpoint
-- Second lock on customer tables: no policies means no rows for web roles, even if someone grants access later.
-- The app connects as the table owner, which row level security does not restrict.
-- products has none on purpose: Neon Realtime cannot subscribe to a table with row level security.
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
