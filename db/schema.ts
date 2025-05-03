import { integer, pgTable, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const profilesTable = pgTable("profiles", {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),

    name: text("name").notNull(),
    age: integer("age").notNull(),
    sex: text("sex").notNull(),
    email: text("email").unique(),
    phone: text("phone"),

    profession: text("profession"),
    organization: text("organization"),
    designation: text("designation"),
    yearsOfExperience: integer("years_of_experience"),

    city: text("city"),
    state: text("state"),
    country: text("country"),

    highestQualification: text("highest_qualification"),
    institution: text("institution"),
    specialization: text("specialization"),

    profile_picture_url: text("profile_picture_url"),
    profile_picture_type: text("profile_picture_type"),
    bio: text("bio"),
    interests: text("interests"),
    tags: text("tags"),

    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
    isActive: boolean("is_active").default(true),
    isVerified: boolean("is_verified").default(false),
});

export type Profile = typeof profilesTable.$inferSelect;
export type InsertProfile = typeof profilesTable.$inferInsert;
