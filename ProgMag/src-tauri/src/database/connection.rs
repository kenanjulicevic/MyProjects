use rusqlite::Connection;

pub fn initialize_database() -> Connection {
    let conn = Connection::open("../../ProgMagDB/progmag.db")
        .expect("Failed to open database");

    conn.execute_batch(
        "
        CREATE TABLE IF NOT EXISTS categories (
            category_id INTEGER PRIMARY KEY AUTOINCREMENT,
            category_name TEXT NOT NULL,
            category_color TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS tasks (
            task_id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_name TEXT NOT NULL,
            task_description TEXT,
            category_id INTEGER,
            task_status TEXT NOT NULL,
            task_priority TEXT NOT NULL,
            task_deadline INTEGER,
            task_created_at INTEGER NOT NULL,

            FOREIGN KEY (category_id)
                REFERENCES categories(category_id)
                ON DELETE SET NULL
        );
        "
    ).expect("Failed to create database tables");

    conn
}