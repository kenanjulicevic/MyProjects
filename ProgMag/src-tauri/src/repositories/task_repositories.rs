use rusqlite::Connection;

pub fn add_task(
    conn: &Connection,
    task_name: &str,
    task_description: Option<&str>,
    category_id: Option<i32>,
    task_status: &str,
    task_priority: &str,
    task_deadline: Option<i64>,
    task_created_at: i64,
) {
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
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        (
            task_name,
            task_description,
            category_id,
            task_status,
            task_priority,
            task_deadline,
            task_created_at,
        ),
    )
    .expect("Failed to add task");
}

pub fn get_tasks(conn: &Connection) -> Vec<crate::models::task::Task> {
    let mut statement = conn.prepare(
        "SELECT
            task_id,
            task_name,
            task_description,
            category_id,
            task_status,
            task_priority,
            task_deadline,
            task_created_at
        FROM tasks"
    ).expect("Failed to prepare query");

    let tasks = statement.query_map([], |row| {
        Ok(crate::models::task::Task {
            task_id: row.get(0)?,
            task_name: row.get(1)?,
            task_description: row.get(2)?,
            category_id: row.get(3)?,
            task_status: match row.get::<_, String>(4)?.as_str() {
                "Pending" => crate::models::task::TaskStatus::Pending,
                "InProgress" => crate::models::task::TaskStatus::InProgress,
                "Completed" => crate::models::task::TaskStatus::Completed,
                _ => crate::models::task::TaskStatus::Pending,
            },
            task_priority: match row.get::<_, String>(5)?.as_str() {
                "Low" => crate::models::task::TaskPriority::Low,
                "Medium" => crate::models::task::TaskPriority::Medium,
                "High" => crate::models::task::TaskPriority::High,
                _ => crate::models::task::TaskPriority::Medium,
            },
            task_deadline: row.get(6)?,
            task_created_at: row.get(7)?,
        })
    }).expect("Failed to get tasks");

    tasks.map(|task| task.unwrap()).collect()
}

pub fn update_task_status(
    conn: &Connection,
    task_id: i32,
    task_status: &str,
) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE tasks SET task_status = ?1 WHERE task_id = ?2",
        (task_status, task_id),
    )?;

    Ok(())
}

pub fn delete_task(conn: &Connection, task_id: i32) -> rusqlite::Result<()> {
    conn.execute(
        "DELETE FROM tasks WHERE task_id = ?1",
        [task_id],
    )?;

    Ok(())
}

pub fn edit_task(conn: &Connection, task_id: i32, task_name: &str, task_description: Option<&str>, category_id: Option<i32>, task_status: &str, task_priority: &str, task_deadline: Option<i64>) -> rusqlite::Result<()> {
    conn.execute(
        "UPDATE tasks SET task_name = ?1, task_description = ?2, category_id = ?3, task_status = ?4, task_priority = ?5, task_deadline = ?6 WHERE task_id = ?7",
        (
            task_name,
            task_description,
            category_id,
            task_status,
            task_priority,
            task_deadline,
            task_id,
        ),
    )?;

    Ok(())
}