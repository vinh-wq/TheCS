CREATE TABLE "photo" (
	"id" text PRIMARY KEY NOT NULL,
	"full" "bytea" NOT NULL,
	"small" "bytea" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
