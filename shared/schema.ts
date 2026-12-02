import { pgTable, text, serial, timestamp, boolean, integer, index, primaryKey, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const trainingData = pgTable("training_data", {
  id: serial("id").primaryKey(),
  question: text("question"),
  responseType: text("response_type"),
  content: text("content").notNull(),
  isActive: boolean("is_active").default(true),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sessionId: text("session_id"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  period: text("period").notNull(),
  startYear: integer("start_year"),
  startMonth: integer("start_month"),
  endYear: integer("end_year"),
  endMonth: integer("end_month"),
  endPresent: boolean("end_present").default(false),
  subtitle: text("subtitle").notNull(),
  summary: text("summary").notNull(),
  contents: text("contents").array().notNull(),
  tech: text("tech").notNull(),
  img: text("img").notNull(),
  imgAlt: text("img_alt").notNull(),
  moreLink: text("more_link"),
  width: text("width").notNull(),
  detailedContent: text("detailed_content"),
  aiSummary: text("ai_summary"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const experiences = pgTable("experiences", {
  id: serial("id").primaryKey(),
  company: text("company").notNull(),
  position: text("position").notNull(),
  period: text("period").notNull(),
  startYear: integer("start_year"),
  startMonth: integer("start_month"),
  endYear: integer("end_year"),
  endMonth: integer("end_month"),
  endPresent: boolean("end_present").default(false),
  location: text("location").notNull(),
  description: text("description"),
  responsibilities: text("responsibilities").array(),
  skills: text("skills"),
  website: text("website"),
  img: text("img"),
  detailedContent: text("detailed_content"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const promptExamples = pgTable("prompt_examples", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  responseType: text("response_type").default("ai").notNull(), // "ai", "projects", "experiences", "contacts", "skills"
  isActive: boolean("is_active").default(true).notNull(),
  displayOrder: serial("display_order").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const contacts = pgTable("contacts", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  linkedin: text("linkedin"),
  github: text("github"),
  website: text("website"),
  phone: text("phone"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const skillCategories = pgTable("skill_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  displayOrder: serial("display_order").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const skills = pgTable("skills", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  categoryId: integer("category_id").references(() => skillCategories.id).notNull(),
  proficiency: text("proficiency").default("intermediate").notNull(), // "beginner", "intermediate", "advanced", "expert"
  displayOrder: serial("display_order").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const introduction = pgTable("introduction", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  img: text("img"),
  name: text("name"),
  title: text("title"),
  company: text("company"),
  companyWebsite: text("company_website"),
  location: text("location"),
  experience: text("experience"),
  technologies: text("technologies"),
  isActive: boolean("is_active").default(true).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

// Anonymous colleague feedback shown with the introduction. Contributors are identified only by their relationship to me.
export const colleagueFeedback = pgTable("colleague_feedback", {
  id: serial("id").primaryKey(),
  relationship: text("relationship").notNull(), // e.g. "Senior Web Engineer"
  context: text("context"), // e.g. "Same team"
  theme: text("theme").notNull(), // e.g. "Ownership"
  content: text("content").notNull(),
  displayOrder: integer("display_order").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const translations = pgTable("translations", {
  id: serial("id").primaryKey(),
  originalText: text("original_text").notNull(),
  translatedText: text("translated_text").notNull(),
  language: text("language").notNull(),
  context: text("context"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const knowledgeSummaries = pgTable("knowledge_summaries", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  generatedAt: timestamp("generated_at").defaultNow().notNull(),
});

export const adminSessions = pgTable("admin_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
}, (table) => [index("admin_sessions_expires_at_idx").on(table.expiresAt)]);

export const rateLimits = pgTable("rate_limits", {
  scope: text("scope").notNull(),
  key: text("key").notNull(),
  count: integer("count").notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
}, (table) => [
  primaryKey({ name: "rate_limits_pkey", columns: [table.scope, table.key] }),
  index("rate_limits_reset_at_idx").on(table.resetAt),
]);

export const insertTrainingDataSchema = createInsertSchema(trainingData);
export const insertConversationSchema = createInsertSchema(conversations);

export const insertProjectSchema = createInsertSchema(projects).pick({
  title: true,
  period: true,
  startYear: true,
  startMonth: true,
  endYear: true,
  endMonth: true,
  endPresent: true,
  subtitle: true,
  summary: true,
  contents: true,
  tech: true,
  img: true,
  imgAlt: true,
  moreLink: true,
  width: true,
  detailedContent: true,
  aiSummary: true,
});

export const insertExperienceSchema = createInsertSchema(experiences).pick({
  company: true,
  position: true,
  period: true,
  startYear: true,
  startMonth: true,
  endYear: true,
  endMonth: true,
  endPresent: true,
  location: true,
  description: true,
  responsibilities: true,
  skills: true,
  website: true,
  detailedContent: true,
});

export const insertPromptExampleSchema = createInsertSchema(promptExamples).pick({
  question: true,
  responseType: true,
  isActive: true,
  displayOrder: true,
});

export const insertContactSchema = createInsertSchema(contacts).pick({
  email: true,
  linkedin: true,
  github: true,
  website: true,
  phone: true,
});

export const insertSkillCategorySchema = createInsertSchema(skillCategories).pick({
  name: true,
  icon: true,
  color: true,
  displayOrder: true,
});

export const insertSkillSchema = createInsertSchema(skills).pick({
  name: true,
  categoryId: true,
  proficiency: true,
  displayOrder: true,
});

export const insertIntroductionSchema = createInsertSchema(introduction).pick({
  content: true,
  img: true,
  name: true,
  title: true,
  company: true,
  companyWebsite: true,
  location: true,
  experience: true,
  technologies: true,
  isActive: true,
});

export const insertColleagueFeedbackSchema = createInsertSchema(colleagueFeedback).pick({
  relationship: true,
  context: true,
  theme: true,
  content: true,
  displayOrder: true,
  isActive: true,
});

export const insertTranslationSchema = createInsertSchema(translations).pick({
  originalText: true,
  translatedText: true,
  language: true,
  context: true,
});

export type InsertTrainingData = z.infer<typeof insertTrainingDataSchema>;
export type TrainingData = typeof trainingData.$inferSelect;
export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type Experience = typeof experiences.$inferSelect;
export type InsertExperience = z.infer<typeof insertExperienceSchema>;
export type PromptExample = typeof promptExamples.$inferSelect;
export type InsertPromptExample = z.infer<typeof insertPromptExampleSchema>;
export type Contact = typeof contacts.$inferSelect;
export type InsertContact = z.infer<typeof insertContactSchema>;
export type SkillCategory = typeof skillCategories.$inferSelect;
export type InsertSkillCategory = z.infer<typeof insertSkillCategorySchema>;
export type Skill = typeof skills.$inferSelect;
export type InsertSkill = z.infer<typeof insertSkillSchema>;
export type Introduction = typeof introduction.$inferSelect;
export type InsertIntroduction = z.infer<typeof insertIntroductionSchema>;
export type ColleagueFeedback = typeof colleagueFeedback.$inferSelect;
export type InsertColleagueFeedback = z.infer<typeof insertColleagueFeedbackSchema>;
export type Translation = typeof translations.$inferSelect;
export type InsertTranslation = z.infer<typeof insertTranslationSchema>;
export type KnowledgeSummary = typeof knowledgeSummaries.$inferSelect;