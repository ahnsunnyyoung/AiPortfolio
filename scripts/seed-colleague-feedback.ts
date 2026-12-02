import 'dotenv/config';
import { sql } from 'drizzle-orm';
import { db, pool } from '../server/db';
import { colleagueFeedback, type InsertColleagueFeedback } from '../shared/schema';

// Anonymised and generalised from colleague feedback, curated for Forward Deployed Engineer roles.
// Do not add names or internal project details.
const feedback: InsertColleagueFeedback[] = [
  {
    theme: 'Ownership',
    relationship: 'Senior Frontend Engineer',
    context: 'Same team',
    content:
      'Sunny made an immediate and outsized impact since joining, stepping far beyond the boundaries of a traditional role. She owns the outcome rather than just the task, which lets the team move faster and with more confidence.',
  },
  {
    theme: 'Product & Customer Mindset',
    relationship: 'Product Designer',
    context: 'Cross-functional partner',
    content:
      "Sunny evaluates features not just as code to ship, but as real customer experiences. When she spots an opportunity, she doesn't rely on assumptions — she digs into the data, which makes her proposals grounded, credible, and actionable.",
  },
  {
    theme: 'Curiosity & Learning',
    relationship: 'Backend Engineer',
    context: 'Same team',
    content:
      "Sunny's eagerness to learn is a true superpower. She dives straight into the deep end, absorbs a massive amount of context in a very short time, and turns it into quick delivery.",
  },
  {
    theme: 'Communication',
    relationship: 'Backend Engineer',
    context: 'Same team',
    content:
      'Her contributions to team meetings are consistently insightful and constructive, which make us a better team overall. Her clear communication makes her work and its impact highly visible.',
  },
  {
    theme: 'Resilience',
    relationship: 'Senior iOS Engineer',
    context: 'Same team',
    content:
      'She navigated a high workload with impressive composure, stayed calm under tight deadlines, and delivered with a high degree of accuracy. She balances independence with humility, seeking guidance and applying feedback quickly.',
  },
];

async function seedColleagueFeedback() {
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS colleague_feedback (
        id serial PRIMARY KEY,
        relationship text NOT NULL,
        context text,
        theme text NOT NULL,
        content text NOT NULL,
        display_order integer NOT NULL DEFAULT 0,
        is_active boolean NOT NULL DEFAULT true,
        timestamp timestamp NOT NULL DEFAULT now()
      )
    `);

    const existing = await db.select({ id: colleagueFeedback.id }).from(colleagueFeedback).limit(1);
    if (existing.length > 0) {
      console.log('colleague_feedback already has data; skipping seed.');
      return;
    }

    await db
      .insert(colleagueFeedback)
      .values(feedback.map((item, index) => ({ ...item, displayOrder: index })));
    console.log(`Seeded ${feedback.length} colleague feedback entries.`);
  } catch (error) {
    console.error('Error seeding colleague feedback:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedColleagueFeedback();
