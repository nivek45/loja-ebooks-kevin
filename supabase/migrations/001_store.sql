BEGIN;
CREATE SCHEMA store;
REVOKE ALL ON SCHEMA store FROM PUBLIC;
SET LOCAL search_path = store;
CREATE TABLE "files" (
	"id" text PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"kind" text NOT NULL,
	"mime" text NOT NULL,
	"size" bigint NOT NULL,
	"sha256" text NOT NULL,
	"created_at" bigint NOT NULL
);


CREATE UNIQUE INDEX "files_key_unique" ON "files" ("key");

CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"price" bigint NOT NULL,
	"published" bigint DEFAULT 0 NOT NULL,
	"cover_id" text,
	"file_id" text,
	"updated_at" bigint NOT NULL,
	FOREIGN KEY ("cover_id") REFERENCES "files"("id") ON UPDATE no action ON DELETE no action,
	FOREIGN KEY ("file_id") REFERENCES "files"("id") ON UPDATE no action ON DELETE no action,
	CONSTRAINT "positive_price" CHECK("products"."price" BETWEEN 100 AND 1000000)
);


CREATE TABLE "admins" (
	"user_id" text PRIMARY KEY NOT NULL,
	"created_at" bigint NOT NULL,
	"created_by" text NOT NULL
);


CREATE TABLE "orders" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"idempotency_key" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"amount" bigint NOT NULL,
	"currency" text DEFAULT 'BRL' NOT NULL,
	"mode" text NOT NULL,
	"payment_id" text,
	"request_cipher" text NOT NULL,
	"qr_code" text,
	"qr_image" text,
	"expires_at" bigint NOT NULL,
	"created_at" bigint NOT NULL,
	"provider_updated" bigint DEFAULT 0 NOT NULL,
	"reconciled_at" bigint DEFAULT 0 NOT NULL
);


CREATE UNIQUE INDEX "orders_payment_id_unique" ON "orders" ("payment_id");

CREATE UNIQUE INDEX "orders_user_key" ON "orders" ("user_id","idempotency_key");

CREATE INDEX "orders_user_created" ON "orders" ("user_id","created_at");

CREATE INDEX "orders_reconcile" ON "orders" ("reconciled_at");

CREATE TABLE "order_items" (
	"order_id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"title" text NOT NULL,
	"price" bigint NOT NULL,
	"file_id" text NOT NULL,
	FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON UPDATE no action ON DELETE no action,
	FOREIGN KEY ("product_id") REFERENCES "products"("id") ON UPDATE no action ON DELETE no action,
	FOREIGN KEY ("file_id") REFERENCES "files"("id") ON UPDATE no action ON DELETE no action
);


CREATE TABLE "payment_events" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"status" text NOT NULL,
	"created_at" bigint NOT NULL,
	FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON UPDATE no action ON DELETE no action
);


CREATE TABLE "audit" (
	"id" text PRIMARY KEY NOT NULL,
	"actor" text NOT NULL,
	"action" text NOT NULL,
	"target" text NOT NULL,
	"detail" text NOT NULL,
	"created_at" bigint NOT NULL
);


CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"count" bigint NOT NULL,
	"expires_at" bigint NOT NULL
);


CREATE TABLE "download_tokens" (
	"hash" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"order_id" text NOT NULL,
	"expires_at" bigint NOT NULL,
	"used_at" bigint,
	FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON UPDATE no action ON DELETE no action
);


CREATE TABLE "alerts" (
	"id" text PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"target" text NOT NULL,
	"created_at" bigint NOT NULL,
	"sent_at" bigint
);


CREATE TABLE "privacy_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"kind" text NOT NULL,
	"created_at" bigint NOT NULL
);

REVOKE ALL ON ALL TABLES IN SCHEMA store FROM PUBLIC;
COMMIT;
