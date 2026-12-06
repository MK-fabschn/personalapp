CREATE TABLE "medat_uebung_logs" (
	"uebung" text NOT NULL,
	"date" date NOT NULL,
	CONSTRAINT "medat_uebung_logs_uebung_date_pk" PRIMARY KEY("uebung","date")
);
