CREATE TABLE "usuario" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nome" text NOT NULL,
	"email" varchar(150) NOT NULL,
	"login" varchar(50) NOT NULL,
	"senha_hash" text NOT NULL,
	"perfil" varchar(20) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "usuario_login_unique" UNIQUE("login"),
	CONSTRAINT "usuario_perfil_check" CHECK ("usuario"."perfil" IN ('administrador', 'operador', 'despachante')),
	CONSTRAINT "usuario_login_minusculo_check" CHECK ("usuario"."login" = lower("usuario"."login"))
);
--> statement-breakpoint
CREATE INDEX "usuario_perfil_idx" ON "usuario" USING btree ("perfil");