-- CreateTable
CREATE TABLE "roles" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "login" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role_id" INTEGER NOT NULL DEFAULT 2,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "manhwa" (
    "id" SERIAL NOT NULL,
    "title_romaji" TEXT NOT NULL,
    "title_english" TEXT,
    "description" TEXT NOT NULL DEFAULT '',
    "cover_image" TEXT,
    "genres" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "average_score" INTEGER,
    "episodes" INTEGER,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "manhwa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "collections" (
    "id" SERIAL NOT NULL,
    "manhwa_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "release_date" DATE NOT NULL,
    "cards_total" INTEGER NOT NULL,
    "image" TEXT,

    CONSTRAINT "collections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cards" (
    "id" SERIAL NOT NULL,
    "collection_id" INTEGER NOT NULL,
    "number" INTEGER NOT NULL,
    "image" TEXT NOT NULL,

    CONSTRAINT "cards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_cards" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "card_id" INTEGER NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "user_cards_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE UNIQUE INDEX "users_login_key" ON "users"("login");

-- CreateIndex
CREATE INDEX "collections_manhwa_id_idx" ON "collections"("manhwa_id");

-- CreateIndex
CREATE UNIQUE INDEX "cards_collection_id_number_key" ON "cards"("collection_id", "number");

-- CreateIndex
CREATE INDEX "user_cards_card_id_idx" ON "user_cards"("card_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_cards_user_id_card_id_key" ON "user_cards"("user_id", "card_id");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collections" ADD CONSTRAINT "collections_manhwa_id_fkey" FOREIGN KEY ("manhwa_id") REFERENCES "manhwa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cards" ADD CONSTRAINT "cards_collection_id_fkey" FOREIGN KEY ("collection_id") REFERENCES "collections"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_cards" ADD CONSTRAINT "user_cards_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_cards" ADD CONSTRAINT "user_cards_card_id_fkey" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


CREATE UNIQUE INDEX "manhwa_title_romaji_lower_uq" ON "manhwa" (lower("title_romaji"));

ALTER TABLE "manhwa"
  ADD CONSTRAINT "manhwa_average_score_range" CHECK ("average_score" BETWEEN 1 AND 100),
  ADD CONSTRAINT "manhwa_episodes_positive" CHECK ("episodes" >= 1);

ALTER TABLE "collections"
  ADD CONSTRAINT "collections_cards_total_range" CHECK ("cards_total" BETWEEN 1 AND 32);

ALTER TABLE "cards"
  ADD CONSTRAINT "cards_number_positive" CHECK ("number" >= 1);

ALTER TABLE "user_cards"
  ADD CONSTRAINT "user_cards_count_positive" CHECK ("count" > 0);