use rusqlite::Connection;

pub fn add_task(conn: &Connection){
    conn.execute(
        "INSERT INTO tasks (
            task_name, 
            task_description, 
            category_id, 
            task_status, 
            task_priority, 
            task_deadline, 
            task_created_at
            ) 
            VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).expect("Failed to add task"); 
}