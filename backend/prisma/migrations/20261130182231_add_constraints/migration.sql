-- This is an empty migration.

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