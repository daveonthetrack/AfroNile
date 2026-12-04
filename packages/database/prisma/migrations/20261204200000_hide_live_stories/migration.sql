-- Lets an admin take a paid story off the live screen. Null means visible.
ALTER TABLE "support_contributions" ADD COLUMN "hidden_at" TIMESTAMP(3);
