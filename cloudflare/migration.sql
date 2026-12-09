CREATE TABLE IF NOT EXISTS miss_batches (
 user_id TEXT NOT NULL,
 batch_id TEXT NOT NULL,
 amount INTEGER NOT NULL,
 PRIMARY KEY (user_id,batch_id)
);
CREATE TRIGGER IF NOT EXISTS miss_batch_increment
AFTER INSERT ON miss_batches
BEGIN
 UPDATE users SET count=count+NEW.amount WHERE id=NEW.user_id;
END;