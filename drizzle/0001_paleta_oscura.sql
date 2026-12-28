ALTER TABLE "product" ALTER COLUMN "backdrop" SET DEFAULT '#23262c';--> statement-breakpoint
UPDATE "product" SET "backdrop" = '#322b1e' WHERE "slug" = 'nocturne-hoodie' AND "backdrop" = '#b9d4e6';
--> statement-breakpoint
UPDATE "product" SET "badge" = '' WHERE "slug" = 'nocturne-hoodie' AND "badge" = 'Drop 01';
--> statement-breakpoint
UPDATE "product" SET "backdrop" = '#23262c' WHERE "slug" = 'concrete-oversize-tee' AND "backdrop" = '#f3d36b';
--> statement-breakpoint
UPDATE "product" SET "badge" = '' WHERE "slug" = 'concrete-oversize-tee' AND "badge" = 'Nuevo';
--> statement-breakpoint
UPDATE "product" SET "backdrop" = '#2c2a26' WHERE "slug" = 'wide-leg-denim' AND "backdrop" = '#e3e7e2';
--> statement-breakpoint
UPDATE "product" SET "backdrop" = '#322b1e' WHERE "slug" = 'coach-jacket-01' AND "backdrop" = '#cfe0cf';
--> statement-breakpoint
UPDATE "product" SET "badge" = '' WHERE "slug" = 'coach-jacket-01' AND "badge" = 'Edición limitada';
--> statement-breakpoint
UPDATE "product" SET "backdrop" = '#1b2430' WHERE "slug" = 'court-low-sneaker' AND "backdrop" = '#0f3d2e';
--> statement-breakpoint
UPDATE "product" SET "badge" = '' WHERE "slug" = 'court-low-sneaker' AND "badge" = 'Nuevo';
--> statement-breakpoint
UPDATE "product" SET "backdrop" = '#2c2a26' WHERE "slug" = 'wool-cap' AND "backdrop" = '#b9d4e6';
--> statement-breakpoint
UPDATE "product" SET "backdrop" = '#1b2430' WHERE "slug" = 'heavyweight-tee-bone' AND "backdrop" = '#5b86ad';
--> statement-breakpoint
UPDATE "product" SET "backdrop" = '#23262c' WHERE "slug" = 'cargo-track-pant' AND "backdrop" = '#f3d36b';
--> statement-breakpoint
UPDATE "product" SET "badge" = '' WHERE "slug" = 'cargo-track-pant' AND "badge" = 'Drop 01';
