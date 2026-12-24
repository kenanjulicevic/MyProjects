use rusqlite::Connection;
use crate::models::category::Category;

pub fn add_category(conn: &Connection, category_name: &str, category_color: &str) {
    conn.execute(
        "INSERT INTO categories (
            category_name, 
            category_color
        ) 
        VALUES (?1, ?2)",
        (category_name, category_color)
    ).expect("Failed to add category"); 
}

pub fn get_categories(conn: &Connection) -> Vec<Category> {
    let mut statement = conn.prepare(
        "SELECT category_id, category_name, category_color
         FROM categories"
    ).expect("Failed to prepare query");

    let categories = statement.query_map([], |row| {
        Ok(Category {
            category_id: row.get(0)?,
            category_name: row.get(1)?,
            category_color: row.get(2)?,
        })
    }).expect("Failed to get categories");

    categories.map(|category| category.unwrap()).collect()
}

pub fn delete_category(conn: &Connection, category_id: i32) -> rusqlite::Result<()> {
    // ukloni kategoriju sa taskova
    conn.execute(
        "UPDATE tasks SET category_id = NULL WHERE category_id = ?1",
        [category_id],
    )?;

    conn.execute(
        "DELETE FROM categories WHERE category_id = ?1",
        [category_id],
    )?;

    Ok(())
}