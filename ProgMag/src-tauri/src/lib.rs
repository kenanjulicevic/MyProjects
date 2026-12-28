use tauri::Manager;

pub mod models;
pub mod database;
pub mod repositories;

#[tauri::command]
fn add_category(
    category_name: String,
    category_color: String,
    db: tauri::State<'_, std::sync::Mutex<rusqlite::Connection>>,
) {
    let conn = db.lock().unwrap();

    repositories::category::add_category(&conn, &category_name, &category_color);
}

#[tauri::command]
fn get_categories(
    db: tauri::State<'_, std::sync::Mutex<rusqlite::Connection>>,
) -> Vec<models::category::Category> {
    let conn = db.lock().unwrap();

    repositories::category::get_categories(&conn)
}

#[tauri::command]
fn delete_category(
    category_id: i32,
    db: tauri::State<'_, std::sync::Mutex<rusqlite::Connection>>,
) -> Result<(), String> {
    let conn = db.lock().map_err(|e| e.to_string())?;

    repositories::category::delete_category(&conn, category_id)
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn add_task(
    task_name: String,
    task_description: Option<String>,
    category_id: Option<i32>,
    task_status: String,
    task_priority: String,
    task_deadline: Option<i64>,
    task_created_at: i64,
    db: tauri::State<'_, std::sync::Mutex<rusqlite::Connection>>,
) {
    let conn = db.lock().unwrap();

    repositories::task_repositories::add_task(
        &conn,
        &task_name,
        task_description.as_deref(),
        category_id,
        &task_status,
        &task_priority,
        task_deadline,
        task_created_at,
    );
}

#[tauri::command]
fn get_tasks(
    db: tauri::State<'_, std::sync::Mutex<rusqlite::Connection>>,
) -> Vec<models::task::Task> {
    let conn = db.lock().unwrap();

    repositories::task_repositories::get_tasks(&conn)
}

#[tauri::command]
fn update_task_status(
    task_id: i32,
    task_status: String,
    db: tauri::State<'_, std::sync::Mutex<rusqlite::Connection>>,
) -> Result<(), String> {
    let conn = db.lock().map_err(|e| e.to_string())?;

    repositories::task_repositories::update_task_status(&conn, task_id, &task_status)
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn delete_task(
    task_id: i32,
    db: tauri::State<'_, std::sync::Mutex<rusqlite::Connection>>,
) -> Result<(), String> {
    let conn = db.lock().map_err(|e| e.to_string())?;

    repositories::task_repositories::delete_task(&conn, task_id)
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn edit_task(
    task_id: i32,
    task_name: String,
    task_description: Option<String>,
    category_id: Option<i32>,
    task_status: String,
    task_priority: String,
    task_deadline: Option<i64>,
    db: tauri::State<'_, std::sync::Mutex<rusqlite::Connection>>,
) -> Result<(), String> {
    let conn = db.lock().map_err(|e| e.to_string())?;

    conn.execute(
        "UPDATE tasks SET
            task_name = ?1,
            task_description = ?2,
            category_id = ?3,
            task_status = ?4,
            task_priority = ?5,
            task_deadline = ?6
        WHERE task_id = ?7",
        (
            task_name,
            task_description,
            category_id,
            task_status,
            task_priority,
            task_deadline,
            task_id,
        ),
    )
    .map_err(|e| e.to_string())?;

    Ok(())
}



#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            add_category,
            get_categories,
            delete_category,
            add_task,
            get_tasks,
            update_task_status,
            delete_task,
            edit_task
        ])
        .setup(|app| {
            let db = database::connection::initialize_database();
            app.manage(std::sync::Mutex::new(db));

            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while building tauri application");
}