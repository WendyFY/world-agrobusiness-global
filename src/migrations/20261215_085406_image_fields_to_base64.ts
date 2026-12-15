import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "media" CASCADE;
  ALTER TABLE "pages_blocks_hero" DROP CONSTRAINT IF EXISTS "pages_blocks_hero_image_id_media_id_fk";
  
  ALTER TABLE "pages_blocks_image" DROP CONSTRAINT IF EXISTS "pages_blocks_image_image_id_media_id_fk";
  
  ALTER TABLE "product_categories" DROP CONSTRAINT IF EXISTS "product_categories_image_id_media_id_fk";
  
  ALTER TABLE "products_gallery" DROP CONSTRAINT IF EXISTS "products_gallery_image_id_media_id_fk";
  
  ALTER TABLE "services_gallery" DROP CONSTRAINT IF EXISTS "services_gallery_image_id_media_id_fk";
  
  ALTER TABLE "blog" DROP CONSTRAINT IF EXISTS "blog_featured_image_id_media_id_fk";
  
  ALTER TABLE "testimonials" DROP CONSTRAINT IF EXISTS "testimonials_avatar_id_media_id_fk";
  
  ALTER TABLE "projects_gallery" DROP CONSTRAINT IF EXISTS "projects_gallery_image_id_media_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_media_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT IF EXISTS "site_settings_logo_id_media_id_fk";
  
  DROP INDEX IF EXISTS "pages_blocks_hero_image_idx";
  DROP INDEX IF EXISTS "pages_blocks_image_image_idx";
  DROP INDEX IF EXISTS "product_categories_image_idx";
  DROP INDEX IF EXISTS "products_gallery_image_idx";
  DROP INDEX IF EXISTS "services_gallery_image_idx";
  DROP INDEX IF EXISTS "blog_featured_image_idx";
  DROP INDEX IF EXISTS "testimonials_avatar_idx";
  DROP INDEX IF EXISTS "projects_gallery_image_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_media_id_idx";
  DROP INDEX IF EXISTS "site_settings_logo_idx";
  ALTER TABLE "pages_blocks_hero" ADD COLUMN "image" varchar;
  ALTER TABLE "pages_blocks_image" ADD COLUMN "image" varchar NOT NULL;
  ALTER TABLE "product_categories" ADD COLUMN "image" varchar;
  ALTER TABLE "products_gallery" ADD COLUMN "image" varchar NOT NULL;
  ALTER TABLE "services_gallery" ADD COLUMN "image" varchar NOT NULL;
  ALTER TABLE "blog" ADD COLUMN "featured_image" varchar;
  ALTER TABLE "testimonials" ADD COLUMN "avatar" varchar;
  ALTER TABLE "projects_gallery" ADD COLUMN "image" varchar NOT NULL;
  ALTER TABLE "site_settings" ADD COLUMN "logo" varchar;
  ALTER TABLE "pages_blocks_hero" DROP COLUMN "image_id";
  ALTER TABLE "pages_blocks_image" DROP COLUMN "image_id";
  ALTER TABLE "product_categories" DROP COLUMN "image_id";
  ALTER TABLE "products_gallery" DROP COLUMN "image_id";
  ALTER TABLE "services_gallery" DROP COLUMN "image_id";
  ALTER TABLE "blog" DROP COLUMN "featured_image_id";
  ALTER TABLE "testimonials" DROP COLUMN "avatar_id";
  ALTER TABLE "projects_gallery" DROP COLUMN "image_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "media_id";
  ALTER TABLE "site_settings" DROP COLUMN "logo_id";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"source_file" varchar,
  	"alt" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_tablet_url" varchar,
  	"sizes_tablet_width" numeric,
  	"sizes_tablet_height" numeric,
  	"sizes_tablet_mime_type" varchar,
  	"sizes_tablet_filesize" numeric,
  	"sizes_tablet_filename" varchar
  );
  
  ALTER TABLE "pages_blocks_hero" ADD COLUMN "image_id" integer;
  ALTER TABLE "pages_blocks_image" ADD COLUMN "image_id" integer NOT NULL;
  ALTER TABLE "product_categories" ADD COLUMN "image_id" integer;
  ALTER TABLE "products_gallery" ADD COLUMN "image_id" integer NOT NULL;
  ALTER TABLE "services_gallery" ADD COLUMN "image_id" integer NOT NULL;
  ALTER TABLE "blog" ADD COLUMN "featured_image_id" integer;
  ALTER TABLE "testimonials" ADD COLUMN "avatar_id" integer;
  ALTER TABLE "projects_gallery" ADD COLUMN "image_id" integer NOT NULL;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "logo_id" integer;
  CREATE INDEX "media_source_file_idx" ON "media" USING btree ("source_file");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_tablet_sizes_tablet_filename_idx" ON "media" USING btree ("sizes_tablet_filename");
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_image" ADD CONSTRAINT "pages_blocks_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "product_categories" ADD CONSTRAINT "product_categories_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_gallery" ADD CONSTRAINT "products_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "services_gallery" ADD CONSTRAINT "services_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "blog" ADD CONSTRAINT "blog_featured_image_id_media_id_fk" FOREIGN KEY ("featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_avatar_id_media_id_fk" FOREIGN KEY ("avatar_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_gallery" ADD CONSTRAINT "projects_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_image_idx" ON "pages_blocks_hero" USING btree ("image_id");
  CREATE INDEX "pages_blocks_image_image_idx" ON "pages_blocks_image" USING btree ("image_id");
  CREATE INDEX "product_categories_image_idx" ON "product_categories" USING btree ("image_id");
  CREATE INDEX "products_gallery_image_idx" ON "products_gallery" USING btree ("image_id");
  CREATE INDEX "services_gallery_image_idx" ON "services_gallery" USING btree ("image_id");
  CREATE INDEX "blog_featured_image_idx" ON "blog" USING btree ("featured_image_id");
  CREATE INDEX "testimonials_avatar_idx" ON "testimonials" USING btree ("avatar_id");
  CREATE INDEX "projects_gallery_image_idx" ON "projects_gallery" USING btree ("image_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");
  ALTER TABLE "pages_blocks_hero" DROP COLUMN "image";
  ALTER TABLE "pages_blocks_image" DROP COLUMN "image";
  ALTER TABLE "product_categories" DROP COLUMN "image";
  ALTER TABLE "products_gallery" DROP COLUMN "image";
  ALTER TABLE "services_gallery" DROP COLUMN "image";
  ALTER TABLE "blog" DROP COLUMN "featured_image";
  ALTER TABLE "testimonials" DROP COLUMN "avatar";
  ALTER TABLE "projects_gallery" DROP COLUMN "image";
  ALTER TABLE "site_settings" DROP COLUMN "logo";`)
}
