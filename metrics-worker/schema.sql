-- One row per message. There is deliberately no column that could say who
-- the student is: no name, no ID, no IP address, no exact time.
CREATE TABLE IF NOT EXISTS events (
  day TEXT NOT NULL,              -- 2027-01-31
  event TEXT NOT NULL,            -- start or finish
  chapter TEXT NOT NULL,
  country TEXT NOT NULL,          -- two letters, XX when unknown
  before_score INTEGER,
  after_score INTEGER,
  out_of INTEGER,
  practice_right INTEGER,
  practice_total INTEGER,
  minutes INTEGER
);
CREATE INDEX IF NOT EXISTS events_by_chapter ON events (event, chapter);
